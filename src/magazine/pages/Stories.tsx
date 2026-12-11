// 模組：商務故事（引薦人｜引薦截圖（可兩張並排）｜受引薦人＋說明＋成交金額），版面照 001 期第 4 頁
import MemberPhoto from "@/components/MemberPhoto";
import { withCommas, type StoriesData } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { Img, NAVY, PageFrame, PageHeader } from "../theme";

const RED = "#c62828";

function PersonCard({ label, member, color }: { label: string; member?: Member; color: string }) {
  return (
    <div className="relative h-[455px] w-[380px] overflow-hidden rounded-t-[40px] bg-[#f8f7f5]" style={{ border: `2.5px solid ${color}`, borderBottom: "none" }}>
      <div className="absolute left-[16px] top-[14px] z-10 leading-tight" style={{ color }}>
        <div className="text-[28px] tracking-[0.06em]">{label}</div>
        <div className="text-[40px] font-black tracking-[0.08em]">{member?.name ?? "（請選會員）"}</div>
      </div>
      <div className="absolute bottom-0 left-1/2 w-[330px] -translate-x-1/2">
        <MemberPhoto photo={member?.photo} crop={member?.crop} alt={member?.name ?? ""} />
      </div>
    </div>
  );
}

export default function StoriesPage({ data, members, pageNumber }: { data: StoriesData; members: Map<string, Member>; pageNumber?: number }) {
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title} />
      {data.stories.slice(0, 3).map((s, i) => (
        <div key={i} className="absolute" style={{ top: 302 + i * 604, left: i % 2 === 1 ? 312 : 65, width: 1222 }}>
          <div className="flex gap-[41px]">
            <PersonCard label="引薦人" member={members.get(s.referrerId)} color={RED} />
            <div className="flex h-[455px] w-[380px] gap-[6px] overflow-hidden rounded-t-[40px] bg-[#eef0f2]" style={{ border: `2.5px solid ${NAVY}`, borderBottom: "none" }}>
              {s.image || s.image2 ? (
                [s.image, s.image2].filter(Boolean).map((src, j) => (
                  <Img key={j} src={src} style={{ flex: 1, minWidth: 0, height: "100%", objectFit: "cover", objectPosition: "top" }} />
                ))
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[28px] text-stone-400">引薦截圖</div>
              )}
            </div>
            <PersonCard label="受引薦人" member={members.get(s.refereeId)} color={NAVY} />
          </div>
          <div className="flex min-h-[115px] items-center gap-[30px] rounded-b-[40px] py-[14px] pl-[60px] pr-[30px] text-white" style={{ background: "linear-gradient(90deg,#c62828,#5a2440 60%,#1d2a4b)" }}>
            <p className="flex-1 text-[30px] leading-[1.35] tracking-[0.1em]">{s.caption}</p>
            {s.amount?.trim() && (
              <div className="shrink-0 rounded-[24px] bg-white px-[26px] py-[8px] text-center leading-none" style={{ color: RED }}>
                <div className="text-[22px] font-bold tracking-[0.3em] text-stone-500">成交金額</div>
                <div className="mt-[6px] whitespace-nowrap text-[44px] font-black tracking-[0.02em]">
                  <span className="mr-[6px] text-[28px]">NT$</span>
                  {withCommas(s.amount.trim().replace(/^NT\$\s*/i, "").replace(/,/g, ""))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </PageFrame>
  );
}
