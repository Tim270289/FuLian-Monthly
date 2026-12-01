// 把一期的頁面設定展開成實際的月刊頁（會員夥伴可能展開成好幾頁），後台預覽與發布轉圖共用
import type { ReactNode } from "react";
import { moduleLabel, type Credit, type IssuePage } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import BackCoverPage from "./pages/BackCover";
import CoverPageView from "./pages/Cover";
import DynamicsPage from "./pages/Dynamics";
import EventsPage from "./pages/Events";
import HighlightsPage from "./pages/Highlights";
import GraduatesPage from "./pages/Graduates";
import LeadershipPage from "./pages/Leadership";
import RenewalsPage from "./pages/Renewals";
import StoriesPage from "./pages/Stories";
import TalksPage from "./pages/Talks";
import ImagePageView from "./pages/ImagePageView";
import RosterPage from "./pages/Roster";
import { layoutRoster } from "./roster-layout";

export type RenderContext = { members: Member[]; chains: string[]; colors: Record<string, string>; credits?: Credit[] };
export type RenderedPage = { key: string; sourceId: string; label: string; node: ReactNode };

/** 每 size 個一組（至少一組，讓空白模組也有一頁預覽） */
const chunk = <T,>(list: T[], size: number) => (list.length === 0 ? [[]] : Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size)));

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
      case "backcover":
        one(<BackCoverPage data={page.data} credits={ctx.credits ?? []} />);
        break;
      case "highlights":
        one(<HighlightsPage data={page.data} members={byId} pageNumber={number()} />);
        break;
      case "graduates":
      case "renewals":
      case "leadership": {
        // 這三種人多時會自動分頁
        const p = page;
        const groups =
          p.module === "graduates" ? chunk(p.data.graduates, 3) : p.module === "renewals" ? chunk(p.data.renewals, 12) : chunk(p.data.leaders, 4);
        groups.forEach((group, i) => {
          const pageNumber = number();
          const title = p.module === "graduates" ? p.data.title : p.module === "renewals" ? p.data.renewalsTitle : p.data.title;
          const shown = i > 0 && p.module !== "leadership" ? `${title}（續）` : title;
          const node =
            p.module === "graduates" ? (
              <GraduatesPage title={shown} graduates={group as typeof p.data.graduates} members={byId} pageNumber={pageNumber} />
            ) : p.module === "renewals" ? (
              <RenewalsPage title={shown} renewals={group as typeof p.data.renewals} members={byId} pageNumber={pageNumber} />
            ) : (
              <LeadershipPage title={title} leaders={group as typeof p.data.leaders} members={byId} showHeader={i === 0} pageNumber={pageNumber} />
            );
          out.push({ key: `${p.id}-${i}`, sourceId: p.id, label: `${moduleLabel(p.module)}${i > 0 ? `（第 ${i + 1} 頁）` : ""}`, node });
        });
        break;
      }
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
