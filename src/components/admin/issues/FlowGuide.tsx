"use client";

import type { GraduatesPage, IssuePage, RenewalsPage } from "@/lib/issue-types";
import {
  FLOW_TOP,
  GRADUATE_GAP,
  GRADUATE_H,
  GRADUATE_HEAD_GAP,
  RENEWAL_GAP,
  RENEWAL_HEAD_GAP,
  RENEWAL_ROW_H,
  RENEWALS_PER_ROW,
  EMPTY_H,
  TITLE_H,
  layoutFlow,
  type FlowSheet,
} from "@/magazine/flow-layout";
import { PAGE_H, PAGE_W } from "@/magazine/theme";

type FlowPage = GraduatesPage | RenewalsPage;
const isFlow = (p: IssuePage): p is FlowPage => p.module === "graduates" || p.module === "renewals";

const RED = "#c62828";
const NAVY = "#1d2a4b";
const GOLD = "#c9a06a";

/** 一頁的縮圖示意：金線＝標題、紅條＝畢業導生、深藍方塊＝續約會員（依實際排版計算的位置與大小） */
function MiniSheet({ sheet, width }: { sheet: FlowSheet; width: number }) {
  const f = width / PAGE_W;
  const shapes: React.ReactNode[] = [];
  let y = FLOW_TOP;
  sheet.sections.forEach((sec, si) => {
    if (si > 0) y += sheet.gap;
    shapes.push(<rect key={`t${si}`} x={500} y={y + 30} width={600} height={40} rx={20} fill={GOLD} />);
    y += TITLE_H;
    if (sec.kind === "graduates") {
      y += GRADUATE_HEAD_GAP;
      if (sec.items.length === 0) y += EMPTY_H;
      sec.items.forEach((_, i) => {
        if (i > 0) y += GRADUATE_GAP;
        shapes.push(<rect key={`g${si}-${i}`} x={70} y={y + 190} width={1440} height={280} rx={60} fill={RED} />);
        y += GRADUATE_H;
      });
    } else {
      y += RENEWAL_HEAD_GAP;
      const s = sheet.scale;
      const rows = Math.ceil(sec.items.length / RENEWALS_PER_ROW);
      if (rows === 0) y += EMPTY_H;
      for (let r = 0; r < rows; r++) {
        if (r > 0) y += RENEWAL_GAP * s;
        const n = Math.min(RENEWALS_PER_ROW, sec.items.length - r * RENEWALS_PER_ROW);
        const w = 350 * s;
        const total = n * w + (n - 1) * 24 * s;
        for (let i = 0; i < n; i++) {
          shapes.push(<rect key={`r${si}-${r}-${i}`} x={(PAGE_W - total) / 2 + i * (w + 24 * s) + 30 * s} y={y + 40 * s} width={w - 60 * s} height={RENEWAL_ROW_H * s - 60 * s} rx={16} fill={NAVY} />);
        }
        y += RENEWAL_ROW_H * s;
      }
    }
  });
  return (
    <svg width={width} height={PAGE_H * f} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} className="shrink-0 rounded-sm bg-[#f8f7f5] ring-1 ring-stone-300 dark:ring-stone-600">
      {shapes}
    </svg>
  );
}

const fake = (g: number, r: number): FlowPage[] => [
  { id: "g", module: "graduates", data: { title: "", graduates: Array.from({ length: g }, () => ({ memberId: "", intro: "", partners: "", inviterId: "", mentorId: "", viceMentorId: "" })) } },
  { id: "r", module: "renewals", data: { renewalsTitle: "", renewals: Array.from({ length: r }, () => ({ memberId: "", referrals: "", guests: "", sworn: "", years: "" })) } },
];

/** 對照表：常見人數會排成什麼樣子 */
const EXAMPLES: [number, number][] = [
  [1, 1],
  [1, 3],
  [1, 4],
  [1, 7],
  [2, 4],
  [3, 7],
];

function describe(sheets: FlowSheet[]) {
  const scale = Math.max(...sheets.map((s) => s.scale));
  return `${sheets.length} 頁${scale > 1 ? `・續約卡片放大 ${scale.toFixed(1)} 倍` : ""}`;
}

/** 編輯畢業導生／續約會員時顯示：目前的排版結果＋人數對照表 */
export default function FlowGuide({ pages, selectedId }: { pages: IssuePage[]; selectedId: string }) {
  // 找出跟目前這個模組相鄰、會一起排版的那一串
  const visible = pages.filter((p) => !p.hidden);
  const at = visible.findIndex((p) => p.id === selectedId);
  let start = at;
  let end = at;
  while (start > 0 && isFlow(visible[start - 1])) start--;
  while (end < visible.length - 1 && isFlow(visible[end + 1])) end++;
  const group = at >= 0 ? (visible.slice(start, end + 1) as FlowPage[]) : [];
  const current = group.length ? layoutFlow(group) : [];
  const counts = group.map((p) => (p.module === "graduates" ? `${p.data.graduates.length} 位畢業導生` : `${p.data.renewals.length} 位續約會員`)).join("＋");

  return (
    <div className="space-y-3 rounded-lg bg-stone-50 p-3 ring-1 ring-stone-200 dark:bg-stone-800/50 dark:ring-stone-700">
      <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">版面配置</p>
      {current.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-stone-600 dark:text-stone-400">
            目前：{counts} → <b>{describe(current)}</b>
          </p>
          <div className="flex flex-wrap gap-2">
            {current.map((sheet, i) => (
              <MiniSheet key={i} sheet={sheet} width={72} />
            ))}
          </div>
        </div>
      )}
      <details>
        <summary className="cursor-pointer text-xs text-stone-600 dark:text-stone-400">人數與版面對照（點開看）</summary>
        <p className="mt-2 text-xs text-stone-500">
          畢業導生與續約會員上下相鄰時會接著排：放得下就同一頁，放不下自動接下一頁；人少時續約卡片自動放大（最多 1.6 倍），剩下的空白平均分到區塊之間。
          <span className="ml-1 inline-flex items-center gap-1">
            <i className="inline-block h-2 w-3 rounded-sm" style={{ background: RED }} />畢業導生
            <i className="ml-1 inline-block h-2.5 w-2 rounded-sm" style={{ background: NAVY }} />續約會員
          </span>
        </p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {EXAMPLES.map(([g, r]) => {
            const sheets = layoutFlow(fake(g, r));
            return (
              <figure key={`${g}-${r}`} className="space-y-1">
                <div className="flex gap-1">
                  {sheets.map((sheet, i) => (
                    <MiniSheet key={i} sheet={sheet} width={sheets.length > 1 ? 40 : 60} />
                  ))}
                </div>
                <figcaption className="text-[11px] leading-tight text-stone-600 dark:text-stone-400">
                  {g} 導生＋{r} 續約
                  <br />
                  {describe(sheets)}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </details>
    </div>
  );
}
