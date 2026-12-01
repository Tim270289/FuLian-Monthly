"use client";

import { useState } from "react";
import { uploadIssueImage } from "@/app/admin/issues/actions";
import { prepareUpload } from "@/magazine/capture";
import { secondaryButton } from "../ui";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;

/** 上傳一張圖（自動縮到寬 1600、轉 JPEG），回傳網址 */
export default function ImageUpload({ issueId, value, onChange, label, removable = true }: { issueId: string; value?: string; onChange: (url: string | undefined) => void; label: string; removable?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.set("issueId", issueId);
      fd.set("file", await prepareUpload(file));
      const result = await uploadIssueImage(fd);
      if (result.error || !result.url) throw new Error(result.error ?? "上傳失敗");
      onChange(result.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "上傳失敗");
    }
    setBusy(false);
  }
  return (
    <div className="flex items-center gap-2">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element -- 後台縮圖
        <img src={value} alt="" className="h-12 w-12 rounded object-cover ring-1 ring-stone-200" />
      )}
      <label className={`${small} cursor-pointer`}>
        {busy ? "上傳中…" : value ? `更換${label}` : `上傳${label}`}
        <input type="file" accept="image/png,image/jpeg,image/*" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
      </label>
      {value && removable && (
        <button type="button" className={small} onClick={() => onChange(undefined)}>
          移除
        </button>
      )}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
