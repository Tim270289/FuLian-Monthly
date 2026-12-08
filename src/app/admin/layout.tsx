import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import LoginForm from "@/components/settings/LoginForm";
import SiteHeader from "@/components/SiteHeader";
import { getAdmin } from "@/lib/auth";
import { logout } from "../settings/actions";

export const metadata: Metadata = { title: "後台｜富聯商務月刊", robots: { index: false } };

// 後台每頁都要先驗證登入，不需要預先產生的即時導覽外殼（見 Next.js「Authentication with Cache Components」）
export const instant = false;

// 沒登入就顯示登入表單（每個 Server Action 也會再檢查一次）
async function Guard({ children }: { children: ReactNode }) {
  const admin = await getAdmin();
  if (!admin) {
    return (
      <main className="mx-auto w-full max-w-sm flex-1 px-4 py-16">
        <h1 className="mb-6 text-xl font-bold text-stone-900 dark:text-stone-100">請先登入後台</h1>
        <LoginForm />
      </main>
    );
  }
  return (
    <>
      <div className="border-b border-stone-200 bg-[#1b2a4e] text-sm text-stone-200 dark:border-stone-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 sm:px-6">
          <Link href="/admin" className="font-semibold text-[#f3d9a4]">
            月刊後台
          </Link>
          <Link href="/admin/issues" className="hover:text-white">
            月刊編輯
          </Link>
          <Link href="/admin/members" className="hover:text-white">
            會員總名單
          </Link>
          <Link href="/admin/settings" className="hover:text-white">
            後台設定
          </Link>
          <span className="ml-auto text-stone-400">{admin}</span>
          <form action={logout}>
            <button className="hover:text-white">登出</button>
          </form>
        </div>
      </div>
      {children}
    </>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-stone-50 transition-colors dark:bg-stone-950">
      <SiteHeader />
      <Suspense fallback={<p className="py-24 text-center text-stone-500">讀取中…</p>}>
        <Guard>{children}</Guard>
      </Suspense>
    </div>
  );
}
