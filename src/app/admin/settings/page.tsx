import { Suspense } from "react";
import QuickLinksEditor from "@/components/admin/QuickLinksEditor";
import { cardClass } from "@/components/admin/ui";
import { kvAvailable } from "@/lib/kv";
import { listQuickLinks } from "@/lib/quick-links";

async function LinksSection() {
  if (!kvAvailable) return <p className="text-red-600">尚未串接資料庫（Upstash Redis），無法儲存連結。</p>;
  return <QuickLinksEditor initial={await listQuickLinks()} />;
}

export default function AdminSettingsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-stone-900 dark:text-stone-100">後台設定</h1>
      <section className={cardClass}>
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">常用連結</h2>
        <p className="mb-4 mt-1 text-sm text-stone-500 dark:text-stone-400">
          放常用的雲端資料夾或檔案（會員照片、月刊素材…），後台首頁可以一鍵打開。改完記得按儲存。
        </p>
        <Suspense fallback={<p className="text-stone-500">讀取中…</p>}>
          <LinksSection />
        </Suspense>
      </section>
    </main>
  );
}
