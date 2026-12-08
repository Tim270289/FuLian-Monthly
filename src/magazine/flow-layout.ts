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
/** scale：續約會員卡片放大倍率；top：第一個區塊的位置；gap：區塊之間的距離（人少時加大，空白平均分配） */
export type FlowSheet = { sections: FlowSection[]; scale: number; top: number; gap: number };

/** 人少時續約會員最多放大到幾倍 */
const MAX_SCALE = 1.6;
/** 續約會員一排的寬度上限（頁寬 1600，左右留邊） */
const ROW_MAX_W = 1480;
const CARD_W = 350;
const CARD_GAP = 24;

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
    cur = { sections: [], scale: 1, top: FLOW_TOP, gap: SECTION_GAP };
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
  sheets.forEach(fillSheet);
  return sheets;
}

/** 區塊實際高度（續約會員依放大倍率） */
function scaledHeight(sec: FlowSection, scale: number) {
  if (sec.kind === "graduates") return sectionHeight("graduates", sec.items.length);
  const rows = Math.ceil(sec.items.length / RENEWALS_PER_ROW);
  if (rows === 0) return sectionHeight("renewals", 0);
  return TITLE_H + RENEWAL_HEAD_GAP + rows * RENEWAL_ROW_H * scale + (rows - 1) * RENEWAL_GAP * scale;
}

/** 這一頁沒排滿：先放大續約會員卡片，剩下的空間平均分給區塊之間與頁尾 */
function fillSheet(sheet: FlowSheet) {
  const avail = FLOW_BOTTOM - FLOW_TOP;
  const n = sheet.sections.length;
  const used = (scale: number) => sheet.sections.reduce((h, sec) => h + scaledHeight(sec, scale), 0) + (n - 1) * SECTION_GAP;
  const renewals = sheet.sections.filter((sec) => sec.kind === "renewals" && sec.items.length > 0);
  if (renewals.length) {
    const rows = renewals.reduce((r, sec) => r + Math.ceil(sec.items.length / RENEWALS_PER_ROW), 0);
    const perRow = Math.max(...renewals.map((sec) => Math.min(RENEWALS_PER_ROW, sec.items.length)));
    const byWidth = ROW_MAX_W / (perRow * (CARD_W + CARD_GAP) - CARD_GAP);
    // 只拿六成的空白來放大，其餘留給區塊間距，版面才不會擠
    const byHeight = 1 + ((avail - used(1)) * 0.6) / (rows * RENEWAL_ROW_H + (rows - 1) * RENEWAL_GAP);
    const scale = Math.min(MAX_SCALE, byWidth, byHeight);
    sheet.scale = scale < 1.03 ? 1 : scale; // 放大不到 3% 看不出差別，維持原尺寸比較清楚
  }
  const free = avail - used(sheet.scale);
  // 合併頁：剩下的空白平均分成 n+1 份（頁首、每個區塊之間、頁尾），區塊一起往下移，不會全擠在上面
  // 只有一個區塊的頁面維持標題在頂端，跟其他頁一致
  if (n > 1 && free > 0) {
    const share = free / (n + 1);
    sheet.top = FLOW_TOP + share;
    sheet.gap = SECTION_GAP + share;
  }
}
