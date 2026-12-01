// 把一期的頁面設定展開成實際的月刊頁（會員夥伴可能展開成好幾頁），後台預覽與發布轉圖共用
import type { ReactNode } from "react";
import { moduleLabel, type IssuePage } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import CoverPageView from "./pages/Cover";
import DynamicsPage from "./pages/Dynamics";
import EventsPage from "./pages/Events";
import HighlightsPage from "./pages/Highlights";
import RenewalsPage from "./pages/Renewals";
import StoriesPage from "./pages/Stories";
import TalksPage from "./pages/Talks";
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
    const one = (node: ReactNode) => out.push({ key: page.id, sourceId: page.id, label: moduleLabel(page.module), node });
    switch (page.module) {
      case "image":
        one(<ImagePageView image={page.image} />);
        break;
      case "cover":
        one(<CoverPageView data={page.data} />);
        break;
      case "highlights":
        one(<HighlightsPage data={page.data} members={byId} pageNumber={number()} />);
        break;
      case "renewals":
        one(<RenewalsPage data={page.data} members={byId} pageNumber={number()} />);
        break;
      case "stories":
        one(<StoriesPage data={page.data} members={byId} pageNumber={number()} />);
        break;
      case "dynamics":
        one(<DynamicsPage data={page.data} pageNumber={number()} />);
        break;
      case "talks":
        one(<TalksPage data={page.data} members={byId} pageNumber={number()} />);
        break;
      case "events":
        one(<EventsPage data={page.data} pageNumber={number()} />);
        break;
      case "roster": {
        const data = page.data;
        const chains = data.chains.length > 0 ? ctx.chains.filter((c) => data.chains.includes(c)) : ctx.chains;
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
            node: <RosterPage title={data.title} sheet={sheet} pageNumber={number()} />,
          });
        });
        break;
      }
    }
  }
  return out;
}
