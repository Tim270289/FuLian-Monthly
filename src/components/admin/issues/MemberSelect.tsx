"use client";

import type { Member } from "@/lib/members";
import { inputClass } from "../ui";

/** 從會員總名單挑人（依產業鏈分組；隱藏的會員不列出，除非已經選了） */
export default function MemberSelect({ members, chains, value, onChange }: { members: Member[]; chains: string[]; value: string; onChange: (id: string) => void }) {
  const visible = members.filter((m) => !m.hidden || m.id === value);
  const groups = [...chains, ...new Set(visible.map((m) => m.chain).filter((c) => !chains.includes(c)))];
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      <option value="">請選會員</option>
      {groups.map((chain) => {
        const list = visible.filter((m) => m.chain === chain);
        if (list.length === 0) return null;
        return (
          <optgroup key={chain} label={chain}>
            {list.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}｜{m.profession}
                {m.hidden ? "（已隱藏）" : ""}
              </option>
            ))}
          </optgroup>
        );
      })}
    </select>
  );
}
