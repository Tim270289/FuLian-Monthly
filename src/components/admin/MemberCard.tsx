"use client";

import { useState, useTransition } from "react";
import { deleteMember } from "@/app/admin/members/actions";
import type { Member } from "@/lib/members";
import MemberForm from "./MemberForm";
import { checkerStyle, secondaryButton } from "./ui";

export default function MemberCard({ member, chains }: { member: Member; chains: string[] }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  if (editing) {
    return (
      <li className="rounded-xl bg-white p-4 shadow-sm ring-2 ring-[#b8913f] sm:col-span-2 dark:bg-stone-900">
        <MemberForm chains={chains} member={member} onDone={() => setEditing(false)} />
      </li>
    );
  }

  const remove = () => {
    if (!confirm(`確定刪除「${member.name}」？照片也會一起刪除。`)) return;
    start(async () => {
      const result = await deleteMember(member.id);
      if (result.error) alert(result.error);
    });
  };

  return (
    <li className={`flex gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-stone-200 dark:bg-stone-900 dark:ring-stone-800 ${pending ? "opacity-50" : ""}`}>
      <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-md" style={checkerStyle}>
        {member.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- 後台縮圖
          <img src={member.photo} alt={member.name} loading="lazy" className="h-full w-full object-contain" />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-stone-500">無照片</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="font-semibold text-stone-900 dark:text-stone-100">{member.name}</p>
        <p className="truncate text-sm text-stone-600 dark:text-stone-400">{member.profession || "（未填專業別）"}</p>
        <div className="mt-auto flex gap-2 pt-2">
          <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
            編輯
          </button>
          <button type="button" onClick={remove} disabled={pending} className={`${secondaryButton} text-red-600 dark:text-red-400`}>
            刪除
          </button>
        </div>
      </div>
    </li>
  );
}
