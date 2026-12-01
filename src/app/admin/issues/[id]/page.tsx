import { notFound } from "next/navigation";
import { Suspense } from "react";
import IssueEditor from "@/components/admin/issues/IssueEditor";
import { getOnlineIssue } from "@/lib/issues-store";
import { FALLBACK_CHAIN_COLOR, listChainColors, listChains, listMembers } from "@/lib/members";

// 後台頁面要先驗證登入（見 admin/layout.tsx）
export const instant = false;

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [issue, members, chains, colors] = await Promise.all([getOnlineIssue(id), listMembers(), listChains(), listChainColors()]);
  if (!issue) notFound();
  return <IssueEditor issue={issue} members={members} chains={chains} colors={Object.fromEntries(chains.map((c) => [c, colors[c] ?? FALLBACK_CHAIN_COLOR]))} />;
}

export default function IssueEditPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-6">
      {/* 月刊頁面用的中文字型（預覽用；發布轉圖時會另外內嵌） */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Serif+TC:wght@400;700;900&display=swap" precedence="default" />
      <Suspense fallback={<p className="text-stone-500">讀取中…</p>}>
        <Editor params={params} />
      </Suspense>
    </main>
  );
}
