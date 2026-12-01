"use client";

import { useState } from "react";
import { uploadIssueImage } from "@/app/admin/issues/actions";
import type { HighlightsPage, ImagePage, IssuePage, RosterPage } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { prepareUpload } from "@/magazine/capture";
import { inputClass, secondaryButton } from "../ui";
import MemberSelect from "./MemberSelect";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;
const label = "mb-1 block text-sm text-stone-600 dark:text-stone-300";

type EditorProps<P extends IssuePage> = { page: P; onChange: (page: P) => void; members: Member[]; chains: string[]; issueId: string };

function move<T>(list: T[], i: number, offset: number) {
  const j = i + offset;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function ImageEditor({ page, onChange, issueId }: EditorProps<ImagePage>) {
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
      onChange({ ...page, image: result.url });
    } catch (e) {
      setError(e instanceof Error ? e.message : "上傳失敗");
    }
    setBusy(false);
  }
  return (
    <div className="space-y-2">
      <p className="text-sm text-stone-600 dark:text-stone-400">上傳一整頁圖片（建議 1600×2133，直式 3:4）。比例不同時會裁切填滿。</p>
      <label className={`${secondaryButton} inline-block cursor-pointer`}>
        {busy ? "上傳中…" : page.image ? "更換圖片" : "上傳圖片"}
        <input type="file" accept="image/png,image/jpeg,image/*" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function HighlightsEditor({ page, onChange, members, chains }: EditorProps<HighlightsPage>) {
  const d = page.data;
  const set = (data: Partial<HighlightsPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-5">
      <label className="block">
        <span className={label}>頁面標題</span>
        <input value={d.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} />
      </label>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-semibold text-stone-800 dark:text-stone-200">金質獎章（最多 4 位）</legend>
        {d.medals.map((m, i) => (
          <div key={i} className="grid grid-cols-[1fr_140px_auto] gap-2">
            <MemberSelect members={members} chains={chains} value={m.memberId} onChange={(memberId) => set({ medals: d.medals.map((x, j) => (j === i ? { ...x, memberId } : x)) })} />
            <input value={m.badge} onChange={(e) => set({ medals: d.medals.map((x, j) => (j === i ? { ...x, badge: e.target.value } : x)) })} className={inputClass} />
            <div className="flex gap-1">
              <button type="button" className={small} onClick={() => set({ medals: move(d.medals, i, -1) })}>↑</button>
              <button type="button" className={small} onClick={() => set({ medals: d.medals.filter((_, j) => j !== i) })}>✕</button>
            </div>
          </div>
        ))}
        {d.medals.length < 4 && (
          <button type="button" className={small} onClick={() => set({ medals: [...d.medals, { memberId: "", badge: "金質獎章" }] })}>
            ＋ 新增獎章
          </button>
        )}
        <label className="block">
          <span className={label}>獎章說明（一行一句）</span>
          <textarea rows={2} value={d.note.join("\n")} onChange={(e) => set({ note: e.target.value.split("\n") })} className={inputClass} />
        </label>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-semibold text-stone-800 dark:text-stone-200">優秀會員獎狀</legend>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>區塊標題</span>
            <input value={d.awardsTitle} onChange={(e) => set({ awardsTitle: e.target.value })} placeholder="例如 十一月優秀會員" className={inputClass} />
          </label>
          <label className="block">
            <span className={label}>獎狀屆期</span>
            <input value={d.period} onChange={(e) => set({ period: e.target.value })} className={inputClass} />
          </label>
        </div>
        {d.awards.map((a, i) => {
          const update = (patch: Partial<(typeof d.awards)[number]>) => set({ awards: d.awards.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
          return (
            <div key={i} className="space-y-2 rounded-lg border border-stone-200 p-2 dark:border-stone-700">
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <MemberSelect members={members} chains={chains} value={a.memberId} onChange={(memberId) => update({ memberId })} />
                <div className="flex gap-1">
                  <button type="button" className={small} onClick={() => set({ awards: move(d.awards, i, -1) })}>↑</button>
                  <button type="button" className={small} onClick={() => set({ awards: move(d.awards, i, 1) })}>↓</button>
                  <button type="button" className={small} onClick={() => set({ awards: d.awards.filter((_, j) => j !== i) })}>✕</button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input value={a.award} onChange={(e) => update({ award: e.target.value })} placeholder="獎項，例如 引薦價值" className={inputClass} />
                <input value={a.rank} onChange={(e) => update({ rank: e.target.value })} placeholder="第1名" className={inputClass} />
                <input value={a.value ?? ""} onChange={(e) => update({ value: e.target.value || undefined })} placeholder="數字（選填）" className={inputClass} />
              </div>
              <label className="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
                <input type="checkbox" checked={a.photo} onChange={(e) => update({ photo: e.target.checked })} />
                顯示人像（同一人第二張獎狀可以不放）
              </label>
            </div>
          );
        })}
        <button type="button" className={small} onClick={() => set({ awards: [...d.awards, { memberId: "", award: "", rank: "第1名", photo: true }] })}>
          ＋ 新增獎狀
        </button>
      </fieldset>
    </div>
  );
}

export function RosterEditor({ page, onChange, chains }: EditorProps<RosterPage>) {
  const d = page.data;
  const set = (data: Partial<RosterPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  const all = d.chains.length === 0;
  return (
    <div className="space-y-4">
      <label className="block">
        <span className={label}>頁面標題</span>
        <input value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder="例如 第十一屆會員夥伴" className={inputClass} />
      </label>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-stone-800 dark:text-stone-200">要列出的產業鏈</legend>
        <label className="mb-2 flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
          <input type="checkbox" checked={all} onChange={(e) => set({ chains: e.target.checked ? [] : [...chains] })} />
          全部（照會員總名單的產業鏈順序）
        </label>
        {!all && (
          <div className="grid grid-cols-2 gap-1">
            {chains.map((c) => (
              <label key={c} className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
                <input type="checkbox" checked={d.chains.includes(c)} onChange={(e) => set({ chains: e.target.checked ? [...d.chains, c] : d.chains.filter((x) => x !== c) })} />
                {c}
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <p className="text-xs text-stone-500 dark:text-stone-400">會員資料、照片取景、圓框顏色都直接讀會員總名單；隱藏的會員不會出現。人多時自動分頁。</p>
    </div>
  );
}
