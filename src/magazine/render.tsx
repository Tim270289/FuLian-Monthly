// 把一期的頁面設定展開成實際的月刊頁（會員夥伴可能展開成好幾頁），後台預覽與發布轉圖共用
import type { ReactNode } from "react";
import { moduleLabel, type Credit, type GraduatesPage, type IssuePage, type RenewalsPage } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import BackCoverPage from "./pages/BackCover";
import CoverPageView from "./pages/Cover";
import DynamicsPage from "./pages/Dynamics";
import EventsPage from "./pages/Events";
import HighlightsPage from "./pages/Highlights";
import LeadershipPage from "./pages/Leadership";
import StoriesPage from "./pages/Stories";
import TalksPage from "./pages/Talks";
import TrainingPage from "./pages/Training";
import ImagePageView from "./pages/ImagePageView";
import RosterPage from "./pages/Roster";
import { layoutFlow } from "./flow-layout";
import FlowPage from "./pages/Flow";
import { layoutRoster } from "./roster-layout";

export type RenderContext = { members: Member[]; chains: string[]; colors: Record<string, string>; credits?: Credit[] };
/** sourceIds：這一頁用到哪些模組（畢業導生＋續約會員可能合併在同一頁）；sourceId 是第一個 */
export type RenderedPage = { key: string; sourceId: string; sourceIds: string[]; label: string; node: ReactNode };

/** 每 size 個一組（至少一組，讓空白模組也有一頁預覽） */
const chunk = <T,>(list: T[], size: number) => (list.length === 0 ? [[]] : Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size)));

export function renderIssuePages(pages: IssuePage[], ctx: RenderContext): RenderedPage[] {
  const byId = new Map(ctx.members.map((m) => [m.id, m]));
  const out: RenderedPage[] = [];
  // 頁碼：封面（第 1 頁）不印，之後從 01 開始，跟 001 期一樣；圖片頁自己有設計，不另外印
  const number = () => (out.length === 0 ? undefined : out.length);

  // 相鄰的畢業導生、續約會員先收集起來，遇到別的模組（或最後）再一起排版
  let flow: (GraduatesPage | RenewalsPage)[] = [];
  const flush = () => {
    if (flow.length === 0) return;
    layoutFlow(flow).forEach((sheet, i) => {
      const ids = [...new Set(sheet.sections.map((s) => s.sourceId))];
      const labels = [...new Set(sheet.sections.map((s) => moduleLabel(s.kind)))].join("＋");
      out.push({ key: `${flow[0].id}-flow-${i}`, sourceId: ids[0], sourceIds: ids, label: labels, node: <FlowPage sheet={sheet} members={byId} pageNumber={number()} /> });
    });
    flow = [];
  };

  for (const page of pages) {
    if (page.hidden) continue;
    if (page.module === "graduates" || page.module === "renewals") {
      flow.push(page);
      continue;
    }
    flush();
    const one = (node: ReactNode) => out.push({ key: page.id, sourceId: page.id, sourceIds: [page.id], label: moduleLabel(page.module), node });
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
      case "leadership": {
        // 人多時自動分頁（一頁 4 位，第二頁起不重複標題）
        const p = page;
        chunk(p.data.leaders, 4).forEach((group, i) => {
          out.push({
            key: `${p.id}-${i}`,
            sourceId: p.id,
            sourceIds: [p.id],
            label: `${moduleLabel(p.module)}${i > 0 ? `（第 ${i + 1} 頁）` : ""}`,
            node: <LeadershipPage title={p.data.title} leaders={group} members={byId} showHeader={i === 0} pageNumber={number()} />,
          });
        });
        break;
      }
      case "stories":
        one(<StoriesPage data={page.data} members={byId} pageNumber={number()} />);
        break;
      case "dynamics":
        one(<DynamicsPage data={page.data} pageNumber={number()} />);
        break;
      case "training":
        one(<TrainingPage data={page.data} pageNumber={number()} />);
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
            sourceIds: [page.id],
            label: `${moduleLabel("roster")}${i > 0 ? `（第 ${i + 1} 頁）` : ""}`,
            node: <RosterPage title={data.title} sheet={sheet} pageNumber={number()} />,
          });
        });
        break;
      }
    }
  }
  flush();
  return out;
}
