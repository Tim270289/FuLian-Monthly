import Link from "next/link";
import { kvAvailable } from "@/lib/kv";
import { listQuickLinks } from "@/lib/quick-links";

/** 後台首頁的常用連結列：點了另開分頁 */
export default async function QuickLinks() {
  const links = kvAvailable ? await listQuickLinks() : [];
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-center gap-3">
        <h2 className="text-sm font-semibold text-stone-700 dark:text-stone-300">常用連結</h2>
        <Link href="/admin/settings" className="text-xs text-stone-500 hover:text-[#b8913f]">
          編輯
        </Link>
      </div>
      {links.length === 0 ? (
        <p className="text-sm text-stone-500">
          還沒有連結，到 <Link href="/admin/settings" className="underline">後台設定</Link> 新增常用的資料夾或檔案。
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {links.map((l, i) => (
            <li key={i}>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm text-stone-800 shadow-sm ring-1 ring-stone-200 transition hover:ring-[#b8913f] dark:bg-stone-900 dark:text-stone-100 dark:ring-stone-700"
              >
                {l.title}
                <span aria-hidden className="text-xs text-stone-400">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
