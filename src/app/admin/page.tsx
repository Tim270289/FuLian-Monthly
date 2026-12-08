import Link from "next/link";
import { Suspense } from "react";
import QuickLinks from "@/components/admin/QuickLinks";

type Module = { title: string; desc: string; href?: string };

// 月刊上線模組：每個模組負責月刊的一種頁面，資料共用會員總名單
const MODULES: Module[] = [
  { title: "月刊編輯", desc: "建立每一期：新增、排序頁面模組（圖片頁、高光時刻、會員夥伴），一鍵發布到首頁。", href: "/admin/issues" },
  { title: "會員總名單", desc: "所有會員的去背照、姓名、專業別與產業鏈，其他模組都從這裡挑人。", href: "/admin/members" },
  { title: "富聯高光時刻", desc: "金質獎章、本月優秀會員獎狀（在月刊編輯裡新增這一頁）。", href: "/admin/issues" },
  { title: "續約會員・畢業導生", desc: "本月續約與畢業的會員介紹。" },
  { title: "會員夥伴", desc: "依產業鏈自動排出會員名冊頁（在月刊編輯裡新增這一頁）。", href: "/admin/issues" },
  { title: "富聯動能", desc: "來賓邀約、一對一、引薦單數與金額。" },
];

export default function AdminHome() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">月刊上線模組</h1>
      <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">每一期由頁面模組組成，會員資料都從會員總名單取用。</p>
      <Suspense fallback={null}>
        <QuickLinks />
      </Suspense>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => {
          const body = (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">{m.title}</h2>
                {!m.href && (
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                    即將推出
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{m.desc}</p>
            </>
          );
          const card = "block h-full rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-200 dark:bg-stone-900 dark:ring-stone-800";
          return (
            <li key={m.title}>
              {m.href ? (
                <Link href={m.href} className={`${card} transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#b8913f]`}>
                  {body}
                </Link>
              ) : (
                <div className={`${card} opacity-60`}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
