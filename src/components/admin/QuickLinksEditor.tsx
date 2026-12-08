"use client";

import { useState } from "react";
import { saveLinks } from "@/app/admin/settings/actions";
import type { QuickLink } from "@/lib/quick-links";
import { inputClass, primaryButton, secondaryButton } from "./ui";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;

/** 編輯常用連結：標題＋超連結，按儲存才寫入 */
export default function QuickLinksEditor({ initial }: { initial: QuickLink[] }) {
  const [links, setLinks] = useState<QuickLink[]>(initial.length ? initial : [{ title: "", url: "" }]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);

  const update = (next: QuickLink[]) => {
    setLinks(next);
    setDirty(true);
    setMsg(null);
  };
  const up = (i: number, patch: Partial<QuickLink>) => update(links.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...links];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    update(next);
  };

  async function save() {
    setBusy(true);
    const r = await saveLinks(links).catch((e: Error) => ({ error: e.message }));
    setBusy(false);
    if (r.error) return setMsg({ ok: false, text: r.error });
    setDirty(false);
    setMsg({ ok: true, text: "已儲存" });
  }

  return (
    <div className="space-y-3">
      {links.map((l, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[minmax(0,14rem)_1fr_auto]">
          <input value={l.title} onChange={(e) => up(i, { title: e.target.value })} placeholder="標題，例如 會員照片資料夾" maxLength={40} className={inputClass} />
          <input value={l.url} onChange={(e) => up(i, { url: e.target.value })} placeholder="https://drive.google.com/…" inputMode="url" className={inputClass} />
          <div className="flex items-center gap-1">
            <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label="上移">↑</button>
            <button type="button" className={small} disabled={i === links.length - 1} onClick={() => move(i, 1)} aria-label="下移">↓</button>
            <button type="button" className={small} onClick={() => update(links.filter((_, j) => j !== i))} aria-label="刪除">✕</button>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button type="button" className={secondaryButton} onClick={() => update([...links, { title: "", url: "" }])}>
          ＋ 新增連結
        </button>
        <span className="flex-1" />
        {msg && <span className={`text-sm ${msg.ok ? "text-emerald-600" : "text-red-600"}`}>{msg.text}</span>}
        {dirty && !msg && <span className="text-sm text-amber-600">未儲存</span>}
        <button type="button" className={primaryButton} disabled={busy} onClick={save}>
          {busy ? "儲存中…" : "儲存"}
        </button>
      </div>
    </div>
  );
}
