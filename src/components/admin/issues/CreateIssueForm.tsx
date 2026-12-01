"use client";

import { useState } from "react";
import { createIssue } from "@/app/admin/issues/actions";
import { inputClass, primaryButton } from "../ui";

export default function CreateIssueForm({ suggestedId, suggestedTitle }: { suggestedId: string; suggestedTitle: string }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      action={async (fd) => {
        setBusy(true);
        setError(null);
        const result = await createIssue(fd).catch((e: Error) => ({ error: e.message }));
        // 成功時伺服器會直接跳到編輯頁
        if (result?.error) setError(result.error);
        setBusy(false);
      }}
      className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end"
    >
      <label className="block">
        <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">期別代號（網址）</span>
        <input name="id" required defaultValue={suggestedId} pattern="\d{4}-\d{2}-\d{3}" className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">刊名（「/」後面會換行顯示）</span>
        <input name="title" required defaultValue={suggestedTitle} className={inputClass} />
      </label>
      <button type="submit" disabled={busy} className={primaryButton}>
        {busy ? "建立中…" : "建立這一期"}
      </button>
      {error && <p className="text-sm text-red-600 sm:col-span-3">{error}</p>}
    </form>
  );
}
