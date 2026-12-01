// 模組：畢業導生＋續約會員，版面照 001 期第 3 頁
import MemberPhoto from "@/components/MemberPhoto";
import type { RenewalsData } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { Img, NAVY, PageFrame, SectionTitle } from "../theme";

const RED = "#c62828";

function Credit({ label, member }: { label: string; member?: Member }) {
  if (!member) return null;
  return (
    <div className="leading-tight" style={{ color: NAVY }}>
      <div className="whitespace-nowrap text-[42px] font-black tracking-[0.06em]">
        {label} {member.name}
      </div>
      <div className="whitespace-nowrap text-[30px] tracking-[0.06em] text-[#333]">{member.profession}</div>
    </div>
  );
}

function Renewal({ item, member }: { item: RenewalsData["renewals"][number]; member?: Member }) {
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
        <div className="absolute bottom-0 left-0 h-[200px] w-[270px]" style={{ background: NAVY, transform: "skewX(-14deg)", transformOrigin: "bottom left", left: 30 }} />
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

export default function RenewalsPage({ data, members, pageNumber }: { data: RenewalsData; members: Map<string, Member>; pageNumber?: number }) {
  const g = data.graduate;
  const grad = members.get(g.memberId);
  const rows = [data.renewals.slice(0, 4), data.renewals.slice(4, 8), data.renewals.slice(8, 12)].filter((r) => r.length > 0);
  return (
    <PageFrame pageNumber={pageNumber}>
      <div className="absolute inset-x-0 top-[75px] flex flex-col">
        {data.showGraduate && (
          <>
            <SectionTitle text={data.graduateTitle} />
            <div className="relative mt-[20px] h-[720px]" style={{ background: "linear-gradient(115deg,#e8f4f4 0%,#ffffff 35%,#ffffff 65%,#e6f2f2 100%)" }}>
              {/* 左：紅底姓名＋人像 */}
              <div className="absolute left-[75px] top-[245px] h-[340px] w-[480px] rounded-l-[170px]" style={{ background: RED }} />
              <div className="absolute left-[110px] top-[300px] text-white" style={{ lineHeight: 1.15 }}>
                <div className="text-[46px] font-black tracking-[0.06em]">{grad?.name ?? "（請選會員）"}</div>
                <div className="text-[30px] tracking-[0.06em]">{grad?.profession}</div>
              </div>
              <div className="absolute left-[245px] top-[140px] w-[330px]">
                <MemberPhoto photo={grad?.photo} crop={grad?.crop} alt={grad?.name ?? ""} />
              </div>
              {/* 右：品牌簡介 */}
              <div className="absolute left-[620px] right-[90px] top-[80px] flex gap-[30px]" style={{ color: "#333" }}>
                <div className="shrink-0 text-[28px] font-black leading-[1.3]" style={{ color: NAVY }}>
                  品牌
                  <br />
                  簡介
                </div>
                <div className="space-y-[10px] whitespace-pre-line text-[28px] leading-[1.45] tracking-[0.06em]">{g.intro || "（請填品牌簡介）"}</div>
              </div>
              {/* 紅色理想合作對象條 */}
              <div className="absolute left-[555px] right-[90px] top-[480px] flex h-[105px] items-center rounded-r-[24px] pl-[50px] text-white" style={{ background: RED }}>
                <div className="leading-tight">
                  <div className="text-[26px] tracking-[0.1em]">理想合作對象</div>
                  <div className="whitespace-nowrap text-[40px] font-black tracking-[0.08em]">{g.partners}</div>
                </div>
              </div>
              {g.qr && (
                <div className="absolute right-[110px] top-[405px] rounded-[18px] bg-white p-[10px] shadow-md">
                  <Img src={g.qr} style={{ width: 150, height: 150, objectFit: "contain" }} />
                </div>
              )}
              {/* 邀約人、導師、副導師 */}
              <div className="absolute left-[580px] right-[60px] top-[615px] flex gap-[44px]">
                <Credit label="邀約人" member={members.get(g.inviterId)} />
                <Credit label="導師" member={members.get(g.mentorId)} />
                <Credit label="副導師" member={members.get(g.viceMentorId)} />
              </div>
            </div>
          </>
        )}
        {data.renewals.length > 0 && (
          <div className={data.showGraduate ? "mt-[34px]" : "mt-[0px]"}>
            <SectionTitle text={data.renewalsTitle} />
            <div className="mt-[16px] flex flex-col gap-[28px]">
              {rows.map((row, r) => (
                <div key={r} className="flex justify-center gap-[24px]">
                  {row.map((item, i) => (
                    <Renewal key={i} item={item} member={members.get(item.memberId)} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageFrame>
  );
}
