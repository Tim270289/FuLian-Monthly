import type { Metadata } from "next";
import { Suspense } from "react";
import { TEMPLATES, listIssues } from "@/studio/data";

export const metadata: Metadata = { title: "月刊產生器", robots: { index: false } };

async function IssueList() {
  const issues = await listIssues();
  if (issues.length === 0) return <p className="text-stone-500">studio/ 裡還沒有任何期別資料夾。</p>;
  return (
    <ul className="space-y-6">
      {issues.map((issue) => (
        <li key={issue.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <h2 className="text-lg font-bold text-stone-800">{issue.id}</h2>
          {issue.pages.length === 0 ? (
            <p className="mt-2 text-sm text-stone-500">還沒有頁面資料</p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-3">
              {issue.pages.map((t) => (
                <li key={t}>
                  <a
                    href={`/studio/${issue.id}/${t}`}
                    className="inline-block rounded-lg bg-[#1b2a4e] px-4 py-2 text-sm font-semibold text-[#f3d9a4] hover:bg-[#22346a]"
                  >
                    {TEMPLATES[t]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function StudioHome() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-stone-900">月刊產生器</h1>
      <p className="mt-2 text-sm text-stone-600">
        只在本機 npm run dev 時開得到，正式網站不會有這一頁。資料放在專案根目錄的 studio/&lt;期別&gt;/ 裡。
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-stone-500">讀取中…</p>}>
          <IssueList />
        </Suspense>
      </div>
    </main>
  );
}
