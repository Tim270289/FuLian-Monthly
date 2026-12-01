// 模組：商務故事（引薦人｜引薦截圖｜受引薦人＋說明），版面照 001 期第 4 頁
import MemberPhoto from "@/components/MemberPhoto";
import type { StoriesData } from "@/lib/issue-types";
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
            <div className="h-[455px] w-[380px] overflow-hidden rounded-t-[40px] bg-[#eef0f2]" style={{ border: `2.5px solid ${NAVY}`, borderBottom: "none" }}>
              {s.image ? (
                <Img src={s.image} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
              ) : (
                <div className="flex h-full items-center justify-center text-[28px] text-stone-400">引薦截圖</div>
              )}
            </div>
            <PersonCard label="受引薦人" member={members.get(s.refereeId)} color={NAVY} />
          </div>
          <div className="flex min-h-[115px] items-center rounded-b-[40px] px-[78px] py-[14px] text-white" style={{ background: "linear-gradient(90deg,#c62828,#5a2440 60%,#1d2a4b)" }}>
            <p className="text-[30px] leading-[1.35] tracking-[0.1em]">{s.caption}</p>
          </div>
        </div>
      ))}
    </PageFrame>
  );
}
