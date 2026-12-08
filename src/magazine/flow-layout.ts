// 畢業導生、續約會員的「接續排版」：相鄰的這兩種模組依高度往下排，同一頁放得下就合併，放不下自動接到下一頁
import type { Graduate, GraduatesPage, Renewal, RenewalsPage } from "@/lib/issue-types";

/** 內容從頁面上方 75 開始，排到 FLOW_BOTTOM 為止（下方留給頁碼） */
export const FLOW_TOP = 75;
export const FLOW_BOTTOM = 2060;
/** 兩個區塊（例如畢業導生 → 續約會員）之間的距離 */
export const SECTION_GAP = 50;
/** 緞帶標題高度 */
export const TITLE_H = 99;
/** 區塊沒有人時的提示列高度 */
export const EMPTY_H = 200;

export const GRADUATE_H = 590;
export const GRADUATE_GAP = 20;
export const GRADUATE_HEAD_GAP = 26;

export const RENEWAL_ROW_H = 450;
export const RENEWAL_GAP = 60;
export const RENEWAL_HEAD_GAP = 40;
export const RENEWALS_PER_ROW = 4;

export type FlowSection =
  | { kind: "graduates"; sourceId: string; title: string; items: Graduate[] }
  | { kind: "renewals"; sourceId: string; title: string; items: Renewal[] };
export type FlowSheet = { sections: FlowSection[] };

type Unit<T> = T[];

const spec = {
  graduates: { unit: GRADUATE_H, gap: GRADUATE_GAP, head: GRADUATE_HEAD_GAP },
  renewals: { unit: RENEWAL_ROW_H, gap: RENEWAL_GAP, head: RENEWAL_HEAD_GAP },
};

/** 區塊高度：標題＋n 個單位（畢業導生一位、續約會員一排） */
function sectionHeight(kind: FlowSection["kind"], units: number) {
  const s = spec[kind];
  if (units === 0) return TITLE_H + s.head + EMPTY_H;
  return TITLE_H + s.head + units * s.unit + (units - 1) * s.gap;
}

export function layoutFlow(pages: (GraduatesPage | RenewalsPage)[]): FlowSheet[] {
  const sheets: FlowSheet[] = [];
  let cur: FlowSheet | null = null;
  let used = 0;
  const open = () => {
    cur = { sections: [] };
    sheets.push(cur);
    used = 0;
  };
  const room = () => FLOW_BOTTOM - FLOW_TOP - used - (cur!.sections.length ? SECTION_GAP : 0);

  for (const p of pages) {
    const kind = p.module;
    const title = kind === "graduates" ? p.data.title : p.data.renewalsTitle;
    // 畢業導生一位一個單位；續約會員一排 4 位一個單位
    const units: Unit<Graduate | Renewal>[] =
      kind === "graduates"
        ? p.data.graduates.map((g) => [g])
        : Array.from({ length: Math.ceil(p.data.renewals.length / RENEWALS_PER_ROW) }, (_, i) => p.data.renewals.slice(i * RENEWALS_PER_ROW, (i + 1) * RENEWALS_PER_ROW));

    if (!cur || p.ownPage) open();
    let idx = 0;
    let first = true;
    do {
      // 這一頁還放得下幾個單位
      let k = 0;
      const left = units.length - idx;
      if (left === 0) k = sectionHeight(kind, 0) <= room() ? 0 : -1;
      else while (k < left && sectionHeight(kind, k + 1) <= room()) k++;
      const nothingFits = left === 0 ? k === -1 : k === 0;
      if (nothingFits && cur!.sections.length > 0) {
        open();
        continue;
      }
      if (left > 0 && k === 0) k = 1; // 空白頁也放不下（不會發生，保險）
      if (k < 0) k = 0;
      const items = units.slice(idx, idx + k).flat();
      const section = { kind, sourceId: p.id, title: first ? title : `${title}（續）`, items } as FlowSection;
      used += (cur!.sections.length ? SECTION_GAP : 0) + sectionHeight(kind, k);
      cur!.sections.push(section);
      idx += k;
      first = false;
      if (idx < units.length) open();
    } while (idx < units.length);
  }
  return sheets;
}
