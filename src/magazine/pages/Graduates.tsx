// 模組：畢業導生（一頁最多 3 位往下排），背景是 001 期第 3 頁的青綠金色流線底圖
import MemberPhoto from "@/components/MemberPhoto";
import type { Graduate } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { Img, NAVY, PageFrame, SectionTitle, asset } from "../theme";

const RED = "#c62828";
/** 每位畢業導生的區塊高度（三位剛好排滿一頁） */
const BLOCK_H = 590;

function Credit({ label, member }: { label: string; member?: Member }) {
  if (!member) return null;
  return (
    <div className="leading-tight" style={{ color: NAVY }}>
      <div className="whitespace-nowrap text-[38px] font-black tracking-[0.06em]">
        {label} {member.name}
      </div>
      <div className="whitespace-nowrap text-[27px] tracking-[0.06em] text-[#333]">{member.profession}</div>
    </div>
  );
}

function GraduateBlock({ g, members }: { g: Graduate; members: Map<string, Member> }) {
  const m = members.get(g.memberId);
  return (
    <div className="relative overflow-hidden" style={{ height: BLOCK_H }}>
      <Img src={asset("graduate-bg.jpg")} className="absolute inset-0 max-w-none" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {/* 左：紅底姓名＋去背人像（人像底部對齊紅條底） */}
      <div className="absolute left-[75px] top-[195px] h-[275px] w-[470px] rounded-l-[140px]" style={{ background: RED }} />
      <div className="absolute left-[112px] top-[240px] text-white" style={{ lineHeight: 1.15 }}>
        <div className="text-[44px] font-black tracking-[0.06em]">{m?.name ?? "（請選會員）"}</div>
        <div className="max-w-[150px] text-[28px] tracking-[0.04em]">{m?.profession}</div>
      </div>
      <div className="absolute left-[260px] top-[150px] w-[300px]">
        <MemberPhoto photo={m?.photo} crop={m?.crop} alt={m?.name ?? ""} />
      </div>
      {/* 右上：品牌簡介 */}
      <div className="absolute left-[620px] right-[90px] top-[40px] flex gap-[28px]" style={{ color: "#333" }}>
        <div className="shrink-0 text-[27px] font-black leading-[1.3]" style={{ color: NAVY }}>
          品牌
          <br />
          簡介
        </div>
        <div className="max-h-[300px] overflow-hidden whitespace-pre-line text-[26px] leading-[1.42] tracking-[0.05em]">{g.intro || m?.intro || "（請填品牌簡介）"}</div>
      </div>
      {/* 紅色理想合作對象條 */}
      <div className="absolute left-[545px] right-[90px] top-[370px] flex h-[100px] items-center rounded-r-[24px] pl-[50px] text-white" style={{ background: RED }}>
        <div className="leading-tight">
          <div className="text-[25px] tracking-[0.1em]">理想合作對象</div>
          <div className="whitespace-nowrap text-[38px] font-black tracking-[0.08em]">{g.partners || m?.partners}</div>
        </div>
      </div>
      {g.qr && (
        <div className="absolute right-[110px] top-[300px] rounded-[16px] bg-white p-[9px] shadow-md">
          <Img src={g.qr} style={{ width: 142, height: 142, objectFit: "contain" }} />
        </div>
      )}
      {/* 邀約人、導師、副導師 */}
      <div className="absolute left-[580px] right-[60px] top-[492px] flex gap-[40px]">
        <Credit label="邀約人" member={members.get(g.inviterId)} />
        <Credit label="導師" member={members.get(g.mentorId)} />
        <Credit label="副導師" member={members.get(g.viceMentorId)} />
      </div>
    </div>
  );
}

export default function GraduatesPage({ title, graduates, members, pageNumber }: { title: string; graduates: Graduate[]; members: Map<string, Member>; pageNumber?: number }) {
  return (
    <PageFrame pageNumber={pageNumber}>
      <div className="absolute inset-x-0 top-[75px] flex flex-col">
        <SectionTitle text={title} />
        <div className="mt-[26px] flex flex-col gap-[20px]">
          {graduates.length === 0 ? (
            <p className="pt-[600px] text-center text-[44px] text-stone-400">請在左側新增畢業導生</p>
          ) : (
            graduates.map((g, i) => <GraduateBlock key={i} g={g} members={members} />)
          )}
        </div>
      </div>
    </PageFrame>
  );
}
