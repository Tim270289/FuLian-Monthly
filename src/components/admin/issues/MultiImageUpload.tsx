"use client";

import { useState } from "react";
import { uploadIssueImage } from "@/app/admin/issues/actions";
import { prepareUpload } from "@/magazine/capture";
import { secondaryButton } from "../ui";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;

/** 上傳多張圖（可一次選多張，最多 max 張）：縮圖可左右移動順序、移除 */
export default function MultiImageUpload({ issueId, value, onChange, label, max }: { issueId: string; value: string[]; onChange: (urls: string[]) => void; label: string; max: number }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function upload(files: File[]) {
    const room = max - value.length;
    const list = files.slice(0, room);
    if (list.length === 0) return;
    setError(files.length > room ? `最多 ${max} 張，多的沒有上傳` : null);
    const urls: string[] = [];
    try {
      for (const [i, file] of list.entries()) {
        setBusy(`上傳中 ${i + 1}/${list.length}…`);
        const fd = new FormData();
        fd.set("issueId", issueId);
        fd.set("file", await prepareUpload(file));
        const result = await uploadIssueImage(fd);
        if (result.error || !result.url) throw new Error(result.error ?? "上傳失敗");
        urls.push(result.url);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "上傳失敗");
    }
    if (urls.length) onChange([...value, ...urls]);
    setBusy(null);
  }
  const move = (i: number, d: -1 | 1) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((src, i) => (
            <div key={src + i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- 後台縮圖 */}
              <img src={src} alt="" className="h-16 w-16 rounded object-cover ring-1 ring-stone-200" />
              <div className="mt-1 flex justify-center gap-1 text-xs">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="px-1 text-stone-500 disabled:opacity-30" aria-label="往前">
                  ←
                </button>
                <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="px-1 text-red-600" aria-label="移除">
                  ✕
                </button>
                <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="px-1 text-stone-500 disabled:opacity-30" aria-label="往後">
                  →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        {value.length < max && (
          <label className={`${small} cursor-pointer`}>
            {busy ?? `上傳${label}（可多選，最多 ${max} 張）`}
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/*"
              className="sr-only"
              disabled={!!busy}
              onChange={(e) => {
                upload([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
          </label>
        )}
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    </div>
  );
}
