"use client";

import { useState } from "react";
import { importProfiles001 } from "@/app/admin/members/actions";
import { secondaryButton } from "./ui";

/** 從 001 期月刊帶入幹部與畢業導生的公司與職稱、介紹（只補空白欄位） */
export default function ImportProfilesButton() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setMsg(null);
    const r = await importProfiles001().catch((e: Error) => ({ error: e.message, filled: 0, names: [] as string[], missing: [] as string[] }));
    setBusy(false);
    if (r.error) return setMsg(r.error);
    const done = r.filled ? `已帶入 ${r.filled} 位：${r.names?.join("、")}` : "沒有需要補的（都已經填過了）";
    const miss = "missing" in r && r.missing?.length ? `\n找不到同名會員（請檢查姓名或手動填）：${r.missing.join("、")}` : "";
    setMsg(done + miss);
  }

  return (
    <div className="mt-5 border-t border-stone-200 pt-4 dark:border-stone-700">
      <h3 className="mb-1 text-sm font-semibold text-stone-900 dark:text-stone-100">公司與職稱、介紹、理想合作對象</h3>
      <p className="mb-2 text-xs text-stone-500 dark:text-stone-400">從 001 期月刊帶入 9 位（領導團隊 8 位＋畢業導生）。只補空白的欄位，已填過的不會被蓋掉。</p>
      <button type="button" onClick={run} disabled={busy} className={secondaryButton}>
        {busy ? "帶入中…" : "從 001 期帶入"}
      </button>
      {msg && <p className="mt-2 whitespace-pre-line text-xs text-stone-600 dark:text-stone-300">{msg}</p>}
    </div>
  );
}
