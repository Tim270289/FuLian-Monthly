import "server-only";
import { cacheTag } from "next/cache";
import { coverOf, issues as pdfIssues, ogImageOf, pagesOf } from "@/data/issues";
import type { ReaderIssue } from "@/lib/issue-types";
import { listOnlineIssues } from "@/lib/issues-store";

export const ISSUES_TAG = "issues";

/** 首頁與閱讀頁用的所有期別：舊的 PDF 期別＋後台發布的線上期別，新的在前 */
export async function getReaderIssues(): Promise<ReaderIssue[]> {
  "use cache";
  cacheTag(ISSUES_TAG);
  const fromPdf: ReaderIssue[] = pdfIssues.map((i) => ({
    id: i.id,
    title: i.title,
    summary: i.summary,
    credits: i.credits,
    pages: pagesOf(i),
    cover: coverOf(i),
    og: ogImageOf(i),
  }));
  const online: ReaderIssue[] = (await listOnlineIssues().catch(() => []))
    .filter((i) => i.published)
    .map((i) => ({ id: i.id, title: i.title, summary: i.summary, credits: i.credits, pages: i.published!.pages, cover: i.published!.cover, og: i.published!.og }));
  const ids = new Set(online.map((i) => i.id));
  // 同一期別線上版優先（例如之後把 001 期改成線上編輯）
  return [...online, ...fromPdf.filter((i) => !ids.has(i.id))].sort((a, b) => b.id.localeCompare(a.id));
}

export async function getReaderIssue(id: string) {
  return (await getReaderIssues()).find((i) => i.id === id) ?? null;
}
