import { Suspense } from "react";
import ChainManager from "@/components/admin/ChainManager";
import MemberCard from "@/components/admin/MemberCard";
import MemberForm from "@/components/admin/MemberForm";
import { cardClass } from "@/components/admin/ui";
import { listChains, listMembers, membersAvailable } from "@/lib/members";
import { photoStorageAvailable } from "@/lib/photo-storage";

async function MemberDirectory() {
  if (!membersAvailable) {
    return <p className="text-red-600">尚未串接資料庫（Upstash Redis），無法使用會員名單。</p>;
  }
  const [members, chains] = await Promise.all([listMembers(), listChains()]);
  const counts: Record<string, number> = {};
  for (const m of members) counts[m.chain] = (counts[m.chain] ?? 0) + 1;
  // 依產業鏈分組；產業鏈被刪掉或改名前留下的歸到「未分類」
  const groups = [...chains, "未分類"].map((chain) => ({
    chain,
    members: members
      .filter((m) => (chain === "未分類" ? !chains.includes(m.chain) : m.chain === chain))
      .sort((a, b) => a.createdAt - b.createdAt),
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className={cardClass}>
          <h2 className="mb-4 text-lg font-semibold text-stone-900 dark:text-stone-100">新增會員</h2>
          {!photoStorageAvailable && <p className="mb-3 text-sm text-amber-700">尚未設定照片儲存空間（Vercel Blob），目前只能新增文字資料。</p>}
          <MemberForm chains={chains} />
        </section>

        {groups
          .filter((g) => g.members.length > 0 || g.chain !== "未分類")
          .map((g) => (
            <section key={g.chain}>
              <h2 className="mb-3 flex items-baseline gap-2 text-lg font-semibold text-stone-900 dark:text-stone-100">
                {g.chain}
                <span className="text-sm font-normal text-stone-500">{g.members.length} 位</span>
              </h2>
              {g.members.length === 0 ? (
                <p className="text-sm text-stone-500">還沒有會員</p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {g.members.map((m) => (
                    <MemberCard key={m.id} member={m} chains={chains} />
                  ))}
                </ul>
              )}
            </section>
          ))}
      </div>

      <aside className={`${cardClass} h-fit lg:sticky lg:top-6`}>
        <h2 className="mb-1 text-lg font-semibold text-stone-900 dark:text-stone-100">產業鏈</h2>
        <p className="mb-3 text-xs text-stone-500 dark:text-stone-400">月刊會員名冊照這個順序分區。共 {members.length} 位會員。</p>
        <ChainManager chains={chains} counts={counts} />
      </aside>
    </div>
  );
}

export default function MembersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-stone-900 dark:text-stone-100">會員總名單</h1>
      <Suspense fallback={<p className="text-stone-500">讀取中…</p>}>
        <MemberDirectory />
      </Suspense>
    </main>
  );
}
