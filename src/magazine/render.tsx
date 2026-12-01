// 把一期的頁面設定展開成實際的月刊頁（會員夥伴可能展開成好幾頁），後台預覽與發布轉圖共用
import type { ReactNode } from "react";
import { moduleLabel, type IssuePage } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import HighlightsPage from "./pages/Highlights";
import ImagePageView from "./pages/ImagePageView";
import RosterPage from "./pages/Roster";
import { layoutRoster } from "./roster-layout";

export type RenderContext = { members: Member[]; chains: string[]; colors: Record<string, string> };
export type RenderedPage = { key: string; sourceId: string; label: string; node: ReactNode };

export function renderIssuePages(pages: IssuePage[], ctx: RenderContext): RenderedPage[] {
  const byId = new Map(ctx.members.map((m) => [m.id, m]));
  const out: RenderedPage[] = [];
  // 頁碼：封面（第 1 頁）不印，之後從 01 開始，跟 001 期一樣；圖片頁自己有設計，不另外印
  const number = () => (out.length === 0 ? undefined : out.length);

  for (const page of pages) {
    if (page.hidden) continue;
    if (page.module === "image") {
      out.push({ key: page.id, sourceId: page.id, label: moduleLabel("image"), node: <ImagePageView image={page.image} /> });
    } else if (page.module === "highlights") {
      out.push({ key: page.id, sourceId: page.id, label: moduleLabel("highlights"), node: <HighlightsPage data={page.data} members={byId} pageNumber={number()} /> });
    } else {
      const chains = page.data.chains.length > 0 ? ctx.chains.filter((c) => page.data.chains.includes(c)) : ctx.chains;
      const groups = chains.map((chain) => ({
        chain,
        color: ctx.colors[chain] ?? "#1b2a4e",
        members: ctx.members.filter((m) => m.chain === chain && !m.hidden).sort((a, b) => a.createdAt - b.createdAt),
      }));
      layoutRoster(groups).forEach((sheet, i) => {
        out.push({
          key: `${page.id}-${i}`,
          sourceId: page.id,
          label: `${moduleLabel("roster")}${i > 0 ? `（第 ${i + 1} 頁）` : ""}`,
          node: <RosterPage title={page.data.title} sheet={sheet} pageNumber={number()} />,
        });
      });
    }
  }
  return out;
}
