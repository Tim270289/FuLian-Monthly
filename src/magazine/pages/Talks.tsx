// 模組：近期主題專講（2×2；有海報放海報，沒有就是深藍 Coming Up＋講者去背照），版面照 001 期第 6 頁
import MemberPhoto from "@/components/MemberPhoto";
import type { TalksData } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { Img, NAVY, PageFrame, PageHeader } from "../theme";

const SLOTS = [
  { left: 160, top: 322 },
  { left: 870, top: 322 },
  { left: 160, top: 1218 },
  { left: 870, top: 1218 },
];

export default function TalksPage({ data, members, pageNumber }: { data: TalksData; members: Map<string, Member>; pageNumber?: number }) {
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title} />
      {data.talks.slice(0, 4).map((t, i) => {
        const m = members.get(t.memberId);
        return (
          <div key={i} className="absolute w-[570px]" style={SLOTS[i]}>
            <div className="relative h-[712px] w-[570px] overflow-hidden" style={{ background: NAVY, boxShadow: "8px 10px 18px rgba(0,0,0,.28)" }}>
              {t.poster ? (
                <Img src={t.poster} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <>
                  <div className="absolute left-[18px] top-[10px] text-[52px] font-semibold leading-[1.15] text-[#c9ced8]" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
                    Coming
                    <br />
                    Up
                  </div>
                  <div className="absolute bottom-0 left-1/2 w-[540px] -translate-x-1/2">
                    <MemberPhoto photo={m?.photo} crop={m?.crop} alt={m?.name ?? ""} />
                  </div>
                </>
              )}
            </div>
            <div className="mt-[30px] flex items-start justify-between px-[20px]" style={{ color: NAVY }}>
              <div className="leading-tight">
                <div className="text-[44px] font-black tracking-[0.08em]">{m?.name ?? "（請選會員）"}</div>
                <div className="text-[34px] tracking-[0.06em] text-[#333]">{m?.profession}</div>
              </div>
              <div className="pt-[10px] text-[34px] tracking-[0.1em] text-[#333]">{t.date}</div>
            </div>
          </div>
        );
      })}
    </PageFrame>
  );
}
