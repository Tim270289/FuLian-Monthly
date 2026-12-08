"use client";

import { useRef, useState } from "react";
import { saveMember } from "@/app/admin/members/actions";
import type { Member } from "@/lib/members";
import { checkerStyle, inputClass, primaryButton, secondaryButton } from "./ui";

/** 照片最長邊上限：月刊頁面最大約 1000 px，留一點餘裕 */
const MAX_SIDE = 1400;
const MAX_BYTES = 3.8 * 1024 * 1024;

/** 在瀏覽器裡縮小並轉成 PNG（保留透明背景），避免上傳太大的原始檔 */
async function toPng(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  for (let side = MAX_SIDE; ; side = Math.round(side * 0.8)) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("照片轉檔失敗");
    if (blob.size <= MAX_BYTES || side < 400) return new File([blob], "photo.png", { type: "image/png" });
  }
}

export default function MemberForm({ chains, member, onDone }: { chains: string[]; member?: Member; onDone?: () => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | undefined>(member?.photo);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);

  async function pickPhoto(file?: File) {
    if (!file) return;
    setError(null);
    setPreparing(true);
    try {
      const png = await toPng(file);
      setPhoto(png);
      setPreview(URL.createObjectURL(png));
    } catch {
      setError("這個檔案無法讀取，請換一張圖片");
    } finally {
      setPreparing(false);
    }
  }

  async function submit(fd: FormData) {
    setError(null);
    setBusy(true);
    if (photo) fd.set("photo", photo);
    const result = await saveMember(fd).catch((e: Error) => ({ error: e.message }));
    setBusy(false);
    if (result.error) return setError(result.error);
    if (member) return onDone?.();
    // 新增成功：清空表單，方便連續新增
    formRef.current?.reset();
    setPhoto(null);
    setPreview(undefined);
  }

  return (
    <form ref={formRef} action={submit} className="grid gap-4 sm:grid-cols-[160px_1fr]">
      {member && <input type="hidden" name="id" value={member.id} />}
      <label className="group relative flex aspect-[3/4] cursor-pointer items-center justify-center overflow-hidden rounded-lg ring-1 ring-stone-300 dark:ring-stone-600" style={checkerStyle}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 預覽本機選的照片 */}
        {preview && <img src={preview} alt="照片預覽" className="h-full w-full object-contain" />}
        <span
          className={`absolute inset-x-2 bottom-2 rounded bg-black/60 px-2 py-1 text-center text-xs text-white ${preview ? "opacity-0 group-hover:opacity-100" : ""}`}
        >
          {preparing ? "處理中…" : preview ? "更換照片" : "上傳去背 PNG"}
        </span>
        <input type="file" accept="image/png,image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
      </label>

      <div className="flex flex-col gap-3">
        <label className="block">
          <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">姓名</span>
          <input name="name" required maxLength={20} defaultValue={member?.name} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">專業別</span>
          <input name="profession" maxLength={40} defaultValue={member?.profession} placeholder="例如 社群經營" className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">產業鏈</span>
          <select name="chain" required defaultValue={member?.chain ?? ""} className={inputClass}>
            <option value="" disabled>
              請選擇
            </option>
            {chains.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">公司與職稱</span>
          <input name="company" maxLength={60} defaultValue={member?.company} placeholder="例如 蜂電綠能有限公司 負責人" className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">介紹（可換行）</span>
          <textarea name="intro" rows={3} maxLength={400} defaultValue={member?.intro} placeholder="一兩句介紹或品牌簡介，領導團隊、畢業導生頁面會自動帶出" className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">理想合作對象</span>
          <input name="partners" maxLength={60} defaultValue={member?.partners} placeholder="例如 家事律師 企業顧問 勞資顧問" className={inputClass} />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="mt-auto flex gap-2">
          <button type="submit" disabled={busy || preparing} className={primaryButton}>
            {busy ? "儲存中…" : member ? "儲存修改" : "新增會員"}
          </button>
          {member && (
            <button type="button" onClick={onDone} className={secondaryButton}>
              取消
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
