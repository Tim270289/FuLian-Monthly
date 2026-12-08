"use client";

import { inputClass } from "../ui";

// 統計期間：用日期選擇，存成月刊顯示用的文字「2026/06/01 至 2026/11/30」（舊資料照樣讀得出來）
const SEP = " 至 ";

/** 「2026/06/01」→「2026-06-01」（日期選擇器要的格式）；看不懂回傳空字串 */
const toInput = (s: string) => {
  const m = s.trim().match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/);
  return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : "";
};
const toText = (s: string) => s.replaceAll("-", "/");

export default function DateRangeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [a = "", b = ""] = value.split(SEP);
  const start = toInput(a);
  const end = toInput(b);
  const set = (s: string, e: string) => onChange(s || e ? `${toText(s)}${SEP}${toText(e)}` : "");
  // 舊的文字格式看不懂時提醒一下，選了日期就會蓋掉
  const unreadable = value.trim() !== "" && !start && !end;

  return (
    <div className="block">
      <span className="mb-1 block text-xs text-stone-500 dark:text-stone-400">{label}</span>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <input type="date" value={start} max={end || undefined} onChange={(e) => set(e.target.value, end)} className={inputClass} aria-label="開始日期" />
        <span className="text-sm text-stone-500">至</span>
        <input type="date" value={end} min={start || undefined} onChange={(e) => set(start, e.target.value)} className={inputClass} aria-label="結束日期" />
      </div>
      {unreadable && <p className="mt-1 text-xs text-amber-600">原本填的是「{value}」，重新選日期就會換掉</p>}
    </div>
  );
}

/** 單一日期（例如宣誓日）：日期選擇，存成「2024/03/05」 */
export function DateField({ value, onChange, label: name }: { value: string; onChange: (v: string) => void; label?: string }) {
  const v = toInput(value);
  const unreadable = value.trim() !== "" && !v;
  return (
    <label className="block">
      {name && <span className="mb-1 block text-xs text-stone-500 dark:text-stone-400">{name}</span>}
      <input type="date" value={v} onChange={(e) => onChange(toText(e.target.value))} className={inputClass} />
      {unreadable && <span className="mt-1 block text-xs text-amber-600">原本填的是「{value}」，重新選日期就會換掉</span>}
    </label>
  );
}
