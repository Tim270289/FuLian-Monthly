// 模組：畢業導生（每位一塊往下排，跟續約會員共用頁面），背景是 001 期第 3 頁的青綠金色流線底圖
import MemberPhoto from "@/components/MemberPhoto";
import QrCode from "../QrCode";
import type { Graduate } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { EMPTY_H, GRADUATE_GAP, GRADUATE_HEAD_GAP, GRADUATE_H } from "../flow-layout";
import { Img, NAVY, SectionTitle, asset } from "../theme";

const RED = "#c62828";
const BLOCK_H = GRADUATE_H;
/** 紅條底部（膠囊形也切齊這裡） */
const BAR_BOTTOM = 470;
/** 左上圓頭的圓心與半徑（量自 001 期第 3 頁） */
const CAP_X = 202;
const CAP_Y = 245;
const CAP_R = 130;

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
      {/* 照 001 期：左上圓頭、斜 45° 往右下延伸的膠囊形，底部切齊紅條、接進理想合作對象條 */}
      <div className="absolute left-0 top-0 overflow-hidden" style={{ width: 760, height: BAR_BOTTOM }}>
        <div
          className="absolute"
          style={{
            left: CAP_X - CAP_R,
            top: CAP_Y - CAP_R,
            width: CAP_R * 2 + 700,
            height: CAP_R * 2,
            borderRadius: CAP_R,
            background: RED,
            transform: "rotate(45deg)",
            transformOrigin: `${CAP_R}px ${CAP_R}px`,
          }}
        />
      </div>
      <div className="absolute left-[112px] top-[175px] text-white" style={{ lineHeight: 1.15 }}>
        <div className="text-[44px] font-black tracking-[0.06em]">{m?.name ?? "（請選會員）"}</div>
        <div className="max-w-[150px] text-[28px] tracking-[0.04em]">{m?.profession}</div>
      </div>
      {/* 人像疊在所有紅色（圓頭、膠囊、理想合作對象條）上面 */}
      <div className="absolute left-[260px] top-[150px] z-10 w-[300px]">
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
      <div className="absolute left-[480px] right-[90px] flex items-center rounded-r-[24px] pl-[115px] text-white" style={{ top: BAR_BOTTOM - 100, height: 100, background: RED }}>
        <div className="leading-tight">
          <div className="text-[25px] tracking-[0.1em]">理想合作對象</div>
          <div className="whitespace-nowrap text-[38px] font-black tracking-[0.08em]">{g.partners || m?.partners}</div>
        </div>
      </div>
      {(g.qrUrl?.trim() || g.qr) && (
        <div className="absolute right-[110px] top-[300px] z-10 rounded-[16px] bg-white p-[9px] shadow-md">
          {g.qrUrl?.trim() ? <QrCode value={g.qrUrl.trim()} size={142} /> : <Img src={g.qr!} style={{ width: 142, height: 142, objectFit: "contain" }} />}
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

/** 畢業導生區塊（標題＋每位一塊），由 FlowPage 排進月刊頁 */
export function GraduatesSection({ title, graduates, members }: { title: string; graduates: Graduate[]; members: Map<string, Member> }) {
  return (
    <div className="flex flex-col">
      <SectionTitle text={title} />
      <div className="flex flex-col" style={{ marginTop: GRADUATE_HEAD_GAP, gap: GRADUATE_GAP }}>
        {graduates.length === 0 ? (
          <p className="text-center text-[44px] text-stone-400" style={{ height: EMPTY_H, lineHeight: `${EMPTY_H}px` }}>
            請在左側新增畢業導生
          </p>
        ) : (
          graduates.map((g, i) => <GraduateBlock key={i} g={g} members={members} />)
        )}
      </div>
    </div>
  );
}
