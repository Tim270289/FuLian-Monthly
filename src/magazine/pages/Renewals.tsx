// 模組：續約會員（一排 4 位，跟畢業導生共用頁面），版面照 001 期第 3 頁下半
import MemberPhoto from "@/components/MemberPhoto";
import { withCommas, type Renewal } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { EMPTY_H, RENEWAL_GAP, RENEWAL_HEAD_GAP, RENEWAL_ROW_H } from "../flow-layout";
import { NAVY, SectionTitle } from "../theme";

/** 估算文字寬度（全形字 1、英數半形 0.55），單位是字級的倍數 */
const textWidth = (t: string) => [...t].reduce((w, c) => w + (c.charCodeAt(0) < 0x2e80 ? 0.55 : 1), 0);

/** 姓名＋專業別一行的寬度（卡片 350，兩側各借 8） */
const ROW_WIDTH = 366;

function RenewalCard({ item, member }: { item: Renewal; member?: Member }) {
  const name = member?.name ?? "（請選會員）";
  const profession = member?.profession ?? "";
  const nameWidth = textWidth(name) * 42 * 1.08;
  const room = ROW_WIDTH - nameWidth - 12;
  const profSize = profession ? Math.max(16, Math.min(28, Math.floor(room / (textWidth(profession) * 1.04)))) : 28;
  return (
    <div className="flex w-[350px] flex-col items-center" style={{ color: NAVY }}>
      {/* 專業別固定在姓名後面同一行；太長就縮小字，不換行 */}
      <div className="-mx-[8px] flex items-baseline justify-center gap-x-[12px] self-stretch whitespace-nowrap text-center leading-[1.15]">
        <span className="text-[42px] font-black tracking-[0.08em]">{name}</span>
        <span className="tracking-[0.04em] text-[#333]" style={{ fontSize: profSize }}>
          {profession}
        </span>
      </div>
      <div className="mt-[8px] self-stretch pl-[34px] text-[28px] leading-[1.25] tracking-[0.18em] text-[#333]">
        {item.referrals && <div>｜引薦單 {withCommas(item.referrals)} 張</div>}
        {item.guests && <div>｜帶來賓 {withCommas(item.guests)} 位</div>}
      </div>
      {/* 深藍斜角底＋去背人像 */}
      <div className="relative mt-[4px] h-[232px] w-[300px]">
        <div className="absolute bottom-0 h-[200px] w-[270px]" style={{ left: 30, background: NAVY, transform: "skewX(-14deg)", transformOrigin: "bottom left" }} />
        <div className="absolute bottom-0 left-[62px] w-[220px]">
          <MemberPhoto photo={member?.photo} crop={member?.crop} alt={member?.name ?? ""} />
        </div>
      </div>
      <div className="mt-[12px] text-center text-[28px] leading-[1.25] tracking-[0.12em] text-[#333]">
        {item.sworn && <div className="whitespace-nowrap">宣誓日 {item.sworn}</div>}
        {item.years && <div className="whitespace-nowrap">{item.years}</div>}
      </div>
    </div>
  );
}

/** 續約會員區塊（標題＋一排 4 位），由 FlowPage 排進月刊頁 */
export function RenewalsSection({ title, renewals, members, scale = 1 }: { title: string; renewals: Renewal[]; members: Map<string, Member>; scale?: number }) {
  const rows = Array.from({ length: Math.ceil(renewals.length / 4) }, (_, i) => renewals.slice(i * 4, i * 4 + 4));
  return (
    <div className="flex flex-col">
      <SectionTitle text={title} />
      <div className="flex flex-col" style={{ marginTop: RENEWAL_HEAD_GAP, gap: RENEWAL_GAP * scale }}>
        {renewals.length === 0 ? (
          <p className="text-center text-[44px] text-stone-400" style={{ height: EMPTY_H, lineHeight: `${EMPTY_H}px` }}>
            請在左側新增續約會員
          </p>
        ) : (
          rows.map((row, r) => (
            // 人少時整排等比例放大（scale 由 flow-layout 依剩餘空間決定）
            <div key={r} className="flex justify-center" style={{ height: RENEWAL_ROW_H * scale }}>
              <div className="flex gap-[24px]" style={{ height: RENEWAL_ROW_H, transform: scale !== 1 ? `scale(${scale})` : undefined, transformOrigin: "top center" }}>
                {row.map((item, i) => (
                  <RenewalCard key={i} item={item} member={members.get(item.memberId)} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
