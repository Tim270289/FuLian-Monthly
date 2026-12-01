// 模組：續約會員（一頁最多 12 位，一排 4 位），版面照 001 期第 3 頁下半
import MemberPhoto from "@/components/MemberPhoto";
import type { Renewal } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { NAVY, PageFrame, SectionTitle } from "../theme";

function RenewalCard({ item, member }: { item: Renewal; member?: Member }) {
  return (
    <div className="flex w-[350px] flex-col items-center" style={{ color: NAVY }}>
      {/* 專業別太長時換到姓名下一行，避免跟隔壁重疊 */}
      <div className="flex w-full flex-wrap items-baseline justify-center gap-x-[14px] text-center leading-[1.15]">
        <span className="whitespace-nowrap text-[42px] font-black tracking-[0.08em]">{member?.name ?? "（請選會員）"}</span>
        <span className="whitespace-nowrap text-[28px] tracking-[0.04em] text-[#333]">{member?.profession}</span>
      </div>
      <div className="mt-[8px] self-stretch pl-[34px] text-[28px] leading-[1.25] tracking-[0.18em] text-[#333]">
        {item.referrals && <div>｜引薦單 {item.referrals} 張</div>}
        {item.guests && <div>｜帶來賓 {item.guests} 位</div>}
      </div>
      {/* 深藍斜角底＋去背人像 */}
      <div className="relative mt-[4px] h-[232px] w-[300px]">
        <div className="absolute bottom-0 h-[200px] w-[270px]" style={{ left: 30, background: NAVY, transform: "skewX(-14deg)", transformOrigin: "bottom left" }} />
        <div className="absolute bottom-0 left-[62px] w-[220px]">
          <MemberPhoto photo={member?.photo} crop={member?.crop} alt={member?.name ?? ""} />
        </div>
      </div>
      <div className="mt-[12px] text-center text-[28px] leading-[1.25] tracking-[0.12em] text-[#333]">
        {item.sworn && <div>宣誓日 {item.sworn}</div>}
        {item.years && <div>{item.years}</div>}
      </div>
    </div>
  );
}

export default function RenewalsPage({ title, renewals, members, pageNumber }: { title: string; renewals: Renewal[]; members: Map<string, Member>; pageNumber?: number }) {
  const rows = [0, 4, 8].map((i) => renewals.slice(i, i + 4)).filter((r) => r.length > 0);
  return (
    <PageFrame pageNumber={pageNumber}>
      <div className="absolute inset-x-0 top-[75px] flex flex-col">
        <SectionTitle text={title} />
        {renewals.length === 0 && <p className="pt-[600px] text-center text-[44px] text-stone-400">請在左側新增續約會員</p>}
        <div className="mt-[40px] flex flex-col gap-[60px]">
          {rows.map((row, r) => (
            <div key={r} className="flex justify-center gap-[24px]">
              {row.map((item, i) => (
                <RenewalCard key={i} item={item} member={members.get(item.memberId)} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}
