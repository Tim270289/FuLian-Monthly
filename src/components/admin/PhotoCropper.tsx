"use client";

import { useRef, useState, type PointerEvent } from "react";
import { saveCrop } from "@/app/admin/members/actions";
import { autoCrop, CHIN_GUIDE, cropImageStyle, DEFAULT_CROP, PHOTO_RATIO, type PhotoCrop } from "@/lib/member-photo";
import type { Member } from "@/lib/members";
import { primaryButton, secondaryButton } from "./ui";

const FRAME_W = 300;
const FRAME_H = FRAME_W / PHOTO_RATIO; // 320
/** 取景框外圍留白，讓框外的照片也看得到（半透明） */
const PAD = 70;

/** 讀照片的透明背景，找出頭頂與上半身肩寬，算出自動取景 */
async function detectCrop(src: string): Promise<PhotoCrop> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  const w = 240;
  const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const solid = (x: number, y: number) => data[(y * w + x) * 4 + 3] > 40;
  const rowSpan = (y: number) => {
    let l = -1;
    let r = -1;
    for (let x = 0; x < w; x++) {
      if (!solid(x, y)) continue;
      if (l < 0) l = x;
      r = x;
    }
    return l < 0 ? null : { l, r };
  };
  let top = 0;
  while (top < h && (rowSpan(top)?.r ?? -1) - (rowSpan(top)?.l ?? 0) < 3) top++;
  let bottom = h - 1;
  while (bottom > top && !rowSpan(bottom)) bottom--;
  if (top >= h) throw new Error("照片沒有透明背景");
  // 肩寬：頭頂往下、高度約 1.2 倍人寬的範圍內最大寬度
  // （用人寬而不是身高當基準：只拍到胸口的半身照，身高很短，用身高比例會只量到頭）
  let personLeft = w;
  let personRight = 0;
  for (let y = top; y <= bottom; y++) {
    const span = rowSpan(y);
    if (!span) continue;
    personLeft = Math.min(personLeft, span.l);
    personRight = Math.max(personRight, span.r);
  }
  const bandEnd = Math.min(bottom, top + Math.round((personRight - personLeft) * 1.2));
  let left = w;
  let right = 0;
  for (let y = top; y <= bandEnd; y++) {
    const span = rowSpan(y);
    if (!span) continue;
    left = Math.min(left, span.l);
    right = Math.max(right, span.r);
  }
  return autoCrop({ top: top / h }, { left: left / w, right: (right + 1) / w }, h / w);
}

export default function PhotoCropper({ member, color, onClose }: { member: Member; color: string; onClose: () => void }) {
  const [crop, setCrop] = useState<PhotoCrop>(member.crop ?? DEFAULT_CROP);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number; crop: PhotoCrop } | null>(null);

  const zoomTo = (s: number) =>
    setCrop((c) => {
      const next = Math.min(6, Math.max(0.2, s));
      const k = next / c.s;
      return { s: next, x: 0.5 - (0.5 - c.x) * k, y: 0.5 - (0.5 - c.y) * k };
    });

  const onPointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, crop };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setCrop({ ...d.crop, x: d.crop.x + (e.clientX - d.x) / FRAME_W, y: d.crop.y + (e.clientY - d.y) / FRAME_H });
  };

  async function auto() {
    setError(null);
    try {
      setCrop(await detectCrop(member.photo!));
    } catch {
      setError("這張照片無法自動對齊（需要去背的 PNG），請手動調整");
    }
  }

  async function save(value: PhotoCrop | null) {
    setBusy(true);
    const result = await saveCrop(member.id, value).catch((e: Error) => ({ error: e.message }));
    setBusy(false);
    if (result.error) setError(result.error);
    else onClose();
  }

  // 照片在「外圍區域」裡的位置：取景框左上角在 (PAD, PAD)
  const outer = { left: PAD + crop.x * FRAME_W, top: PAD + crop.y * FRAME_H, width: crop.s * FRAME_W };

  return (
    <div role="dialog" aria-modal="true" aria-label={`${member.name} 照片取景`} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="max-h-full overflow-auto rounded-xl bg-white p-5 shadow-2xl dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">{member.name}・照片取景</h2>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          拖曳移動、滑桿或滾輪縮放。頭頂對齊上方虛線，下巴大約在第二條線，月刊裡每個人的大小就會一致。原始照片不會被裁掉。
        </p>

        <div
          className="relative mx-auto mt-4 cursor-grab touch-none select-none overflow-hidden rounded-lg bg-stone-200 active:cursor-grabbing dark:bg-stone-800"
          style={{ width: FRAME_W + PAD * 2, height: FRAME_H + PAD * 2 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onWheel={(e) => zoomTo(crop.s * Math.exp(-e.deltaY * 0.0015))}
        >
          {/* 框外的部分半透明顯示 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={member.photo} alt="" draggable={false} className="pointer-events-none absolute max-w-none opacity-30" style={{ ...outer, height: "auto" }} />
          {/* 取景框：月刊名冊的圓框樣式 */}
          <div className="pointer-events-none absolute overflow-hidden bg-white dark:bg-stone-950" style={{ left: PAD, top: PAD, width: FRAME_W, height: FRAME_H }}>
            <div className="absolute inset-x-0 bottom-0 aspect-square rounded-full" style={{ background: color }} />
            <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: "0 0 50% 50% / 0 0 46.875% 46.875%" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={member.photo} alt="" draggable={false} style={cropImageStyle(crop)} />
            </div>
          </div>
          {/* 參考線 */}
          <div className="pointer-events-none absolute border-2 border-[#b8913f]" style={{ left: PAD - 2, top: PAD - 2, width: FRAME_W + 4, height: FRAME_H + 4 }} />
          {[
            { y: 0.015, label: "頭頂" },
            { y: CHIN_GUIDE, label: "下巴" },
          ].map((g) => (
            <div key={g.label} className="pointer-events-none absolute flex items-center" style={{ left: PAD, width: FRAME_W, top: PAD + g.y * FRAME_H }}>
              <div className="h-0 flex-1 border-t-2 border-dashed border-rose-500/80" />
              <span className="ml-1 rounded bg-rose-500 px-1 text-[10px] text-white">{g.label}</span>
            </div>
          ))}
        </div>

        <label className="mt-4 flex items-center gap-3 text-sm text-stone-600 dark:text-stone-300">
          縮放
          <input type="range" min={0.2} max={6} step={0.01} value={crop.s} onChange={(e) => zoomTo(Number(e.target.value))} className="flex-1 accent-[#b8913f]" />
        </label>
        {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={auto} className={secondaryButton}>
            自動對齊
          </button>
          <button type="button" onClick={() => setCrop(DEFAULT_CROP)} className={secondaryButton}>
            恢復預設
          </button>
          <span className="flex-1" />
          <button type="button" onClick={onClose} className={secondaryButton}>
            取消
          </button>
          <button type="button" disabled={busy} onClick={() => save(crop)} className={primaryButton}>
            {busy ? "儲存中…" : "儲存取景"}
          </button>
        </div>
      </div>
    </div>
  );
}
