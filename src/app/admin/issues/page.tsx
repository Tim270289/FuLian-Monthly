import Link from "next/link";
import { Suspense } from "react";
import CreateIssueForm from "@/components/admin/issues/CreateIssueForm";
import { cardClass } from "@/components/admin/ui";
import { issues as pdfIssues } from "@/data/issues";
import { moduleLabel } from "@/lib/issue-types";
import { listOnlineIssues } from "@/lib/issues-store";
import { kvAvailable } from "@/lib/kv";

// 後台頁面要先驗證登入（見 admin/layout.tsx）
export const instant = false;

/** 下一期的建議代號與刊名：月份與期數各加一 */
function nextIssue(ids: string[]) {
  const last = ids.sort().at(-1) ?? "2026-11-001";
  const [y, m, n] = last.split("-").map(Number);
  const year = m === 12 ? y + 1 : y;
  const month = m === 12 ? 1 : m + 1;
  const num = String(n + 1).padStart(3, "0");
  return { id: `${year}-${String(month).padStart(2, "0")}-${num}`, title: `富聯月刊${num}期/${year}年${month}月` };
}

const time = (t: number) => new Date(t).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", dateStyle: "short", timeStyle: "short" });

async function IssueList() {
  if (!kvAvailable) return <p className="text-red-600">尚未串接資料庫（Upstash Redis）。</p>;
  const online = await listOnlineIssues();
  const next = nextIssue([...online.map((i) => i.id), ...pdfIssues.map((i) => i.id)]);
  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <h2 className="mb-4 text-lg font-semibold text-stone-900 dark:text-stone-100">新增一期</h2>
        <CreateIssueForm suggestedId={next.id} suggestedTitle={next.title} />
        <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">預設會放好：封面（圖片頁）、富聯高光時刻、會員夥伴，可以再增減。</p>
      </section>

      <ul className="space-y-3">
        {online.map((i) => (
          <li key={i.id}>
            <Link href={`/admin/issues/${i.id}`} className={`${cardClass} flex flex-wrap items-center gap-x-4 gap-y-1 transition hover:ring-[#b8913f]`}>
              <span className="font-semibold text-stone-900 dark:text-stone-100">{i.title}</span>
              <span className="text-sm text-stone-500">{i.id}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs ${i.published ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"}`}>
                {i.published ? `已發布 ${time(i.published.at)}` : "草稿"}
              </span>
              <span className="ml-auto text-xs text-stone-500">
                {i.pages.filter((p) => !p.hidden).map((p) => moduleLabel(p.module)).join("・")}
              </span>
            </Link>
          </li>
        ))}
        {pdfIssues.map((i) => (
          <li key={i.id} className={`${cardClass} flex flex-wrap items-center gap-x-4 opacity-70`}>
            <span className="font-semibold text-stone-900 dark:text-stone-100">{i.title}</span>
            <span className="text-sm text-stone-500">{i.id}</span>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-500 dark:bg-stone-800">PDF 匯入（不能線上編輯）</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function IssuesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-stone-900 dark:text-stone-100">月刊編輯</h1>
      <Suspense fallback={<p className="text-stone-500">讀取中…</p>}>
        <IssueList />
      </Suspense>
    </main>
  );
}
