import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import LoginForm from "@/components/settings/LoginForm";
import ThemeSetting from "@/components/settings/ThemeSetting";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { adminConfigured, getAdmin } from "@/lib/auth";
import { logout } from "./actions";

export const metadata: Metadata = { title: "設定｜富聯商務月刊", robots: { index: false } };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6 dark:bg-stone-900 dark:ring-stone-800">
      <h2 className="mb-4 text-lg font-semibold text-stone-900 dark:text-stone-100">{title}</h2>
      {children}
    </section>
  );
}

// 已登入顯示帳號與進入後台；沒登入顯示登入表單
async function AdminStatus() {
  if (!adminConfigured()) {
    return <p className="text-sm text-stone-500 dark:text-stone-400">後台尚未設定帳號密碼（環境變數 ADMIN_ACCOUNT / ADMIN_PASSWORD）。</p>;
  }
  const admin = await getAdmin();
  if (!admin) return <LoginForm />;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-stone-600 dark:text-stone-300">
        已登入：<strong className="text-stone-900 dark:text-stone-100">{admin}</strong>
      </p>
      <div className="flex gap-2">
        <Link href="/admin" className="rounded-md bg-[#1b2a4e] px-4 py-2 text-sm font-semibold text-[#f3d9a4] hover:bg-[#22346a]">
          進入後台
        </Link>
        <form action={logout}>
          <button className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-200 dark:hover:bg-stone-800">
            登出
          </button>
        </form>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="flex flex-1 flex-col bg-stone-50 transition-colors dark:bg-stone-950">
      <SiteHeader />
      <main className="mx-auto w-full max-w-xl flex-1 space-y-6 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">設定</h1>
        <Section title="網站色系">
          <ThemeSetting />
          <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">跟月刊閱讀頁的深色 / 淺色切換是同一個設定，只會記在這台裝置。</p>
        </Section>
        <Section title="後台登入">
          <Suspense fallback={<p className="text-sm text-stone-500">讀取中…</p>}>
            <AdminStatus />
          </Suspense>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
