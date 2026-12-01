// 會員夥伴名冊的自動分頁：照 001 期第 10～13 頁實測的尺寸，把各產業鏈依序排進頁面，放不下就換頁
import type { Member } from "@/lib/members";

export const ROSTER = {
  cols: 4,
  /** 一排的高度：15:16 取景框（寬 310）＋姓名＋專業別 */
  rowH: 446,
  rowGap: 19,
  /** 緞帶標題到第一排取景框頂端（取景框會疊到緞帶下緣 10px） */
  titleH: 89,
  blockGap: 48,
  /** 有頁首橫幅的第一頁、其他頁的起點，以及內容最低到哪裡（避開頁碼與角落金帶） */
  startWithHeader: 300,
  start: 135,
  limit: 2030,
};

export type RosterBlock = { chain: string; color: string; members: Member[]; continued: boolean };
export type RosterSheet = { showHeader: boolean; blocks: RosterBlock[] };

const blockHeight = (rows: number) => ROSTER.titleH + rows * ROSTER.rowH + (rows - 1) * ROSTER.rowGap;

export function layoutRoster(groups: { chain: string; color: string; members: Member[] }[]): RosterSheet[] {
  const sheets: RosterSheet[] = [];
  let sheet: RosterSheet = { showHeader: true, blocks: [] };
  let y = ROSTER.startWithHeader;
  const newSheet = () => {
    sheets.push(sheet);
    sheet = { showHeader: false, blocks: [] };
    y = ROSTER.start;
  };

  for (const g of groups) {
    if (g.members.length === 0) continue;
    let rest = g.members;
    let continued = false;
    while (rest.length > 0) {
      const gap = sheet.blocks.length > 0 ? ROSTER.blockGap : 0;
      const room = ROSTER.limit - y - gap;
      const fitRows = Math.floor((room - ROSTER.titleH + ROSTER.rowGap) / (ROSTER.rowH + ROSTER.rowGap));
      if (fitRows < 1) {
        newSheet();
        continue;
      }
      const rows = Math.min(fitRows, Math.ceil(rest.length / ROSTER.cols));
      sheet.blocks.push({ chain: g.chain, color: g.color, members: rest.slice(0, rows * ROSTER.cols), continued });
      rest = rest.slice(rows * ROSTER.cols);
      y += gap + blockHeight(rows);
      continued = true;
    }
  }
  if (sheet.blocks.length > 0 || sheets.length === 0) sheets.push(sheet);
  return sheets;
}
