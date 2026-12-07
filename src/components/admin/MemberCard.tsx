"use client";

import { useState, useTransition } from "react";
import { deleteMember, setMemberHidden } from "@/app/admin/members/actions";
import MemberPhoto from "@/components/MemberPhoto";
import type { Member } from "@/lib/members";
import MemberForm from "./MemberForm";
import PhotoCropper from "./PhotoCropper";
import { secondaryButton } from "./ui";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;

export default function MemberCard({ member, chains, color }: { member: Member; chains: string[]; color: string }) {
  const [editing, setEditing] = useState(false);
  const [cropping, setCropping] = useState(false);
  const [pending, start] = useTransition();

  if (editing) {
    return (
      <li className="rounded-xl bg-white p-4 shadow-sm ring-2 ring-[#b8913f] sm:col-span-2 dark:bg-stone-900">
        <MemberForm chains={chains} member={member} onDone={() => setEditing(false)} />
      </li>
    );
  }

  const run = (task: () => Promise<{ error?: string }>) =>
    start(async () => {
      const result = await task();
      if (result.error) alert(result.error);
    });

  const remove = () => {
    if (confirm(`確定刪除「${member.name}」？照片也會一起刪除。\n（只是暫時不用的話，可以按「隱藏」）`)) run(() => deleteMember(member.id));
  };

  return (
    <li
      className={`relative flex gap-3 rounded-xl p-3 shadow-sm ring-1 transition ${
        member.hidden ? "bg-stone-100 ring-stone-200 dark:bg-stone-900/50 dark:ring-stone-800" : "bg-white ring-stone-200 dark:bg-stone-900 dark:ring-stone-800"
      } ${pending ? "opacity-50" : ""}`}
    >
      <div className={`w-24 shrink-0 ${member.hidden ? "opacity-40 grayscale" : ""}`}>
        <MemberPhoto photo={member.photo} crop={member.crop} alt={member.name} circle circleColor={color} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className={`font-semibold ${member.hidden ? "text-stone-400 dark:text-stone-500" : "text-stone-900 dark:text-stone-100"}`}>
          {member.name}
          {member.hidden && <span className="ml-2 rounded bg-stone-300 px-1.5 py-0.5 text-[10px] font-normal text-stone-600 dark:bg-stone-700 dark:text-stone-300">已隱藏</span>}
        </p>
        <p className={`truncate text-sm ${member.hidden ? "text-stone-400" : "text-stone-600 dark:text-stone-400"}`}>{member.profession || "（未填專業別）"}</p>
        {member.company && <p className="truncate text-xs text-stone-500 dark:text-stone-400">{member.company}</p>}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          <button type="button" onClick={() => setEditing(true)} className={small}>
            編輯
          </button>
          {member.photo && (
            <button type="button" onClick={() => setCropping(true)} className={small}>
              取景
            </button>
          )}
          <button type="button" onClick={() => run(() => setMemberHidden(member.id, !member.hidden))} className={small}>
            {member.hidden ? "顯示" : "隱藏"}
          </button>
          <button type="button" onClick={remove} disabled={pending} className={`${small} text-red-600 dark:text-red-400`}>
            刪除
          </button>
        </div>
      </div>
      {cropping && <PhotoCropper member={member} color={color} onClose={() => setCropping(false)} />}
    </li>
  );
}
