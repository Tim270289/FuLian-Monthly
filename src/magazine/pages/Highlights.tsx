// 模組：富聯高光時刻（金質獎章＋本月優秀會員獎狀），位置照 001 期原稿實測
import MemberPhoto from "@/components/MemberPhoto";
import { withCommas, type HighlightsData } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { Img, NAVY, PageFrame, PageHeader, Ribbon, SERIF, SectionTitle, asset } from "../theme";

const CARD_W = 290;
const CARD_H = 338;
const CUTOUT_W = 250;
const OVERLAP = 36;
const DROP = 30;

function Medal({ member, badge, width, size }: { member?: Member; badge: string; width: number; size: number }) {
  return (
    <div className="flex flex-col items-center" style={{ width }}>
      <div className="relative z-10">
        <Ribbon width={Math.min(400, width - 40)}>{badge}</Ribbon>
      </div>
      {/* 15:16 取景框，頭可以超出圓框上緣（跟會員名單的取景一致） */}
      <div style={{ width: size, marginTop: -10 }}>
        <MemberPhoto photo={member?.photo} crop={member?.crop} alt={member?.name ?? ""} circle circleColor={NAVY} />
      </div>
      <div className="mt-[27px] flex items-center gap-[14px]">
        {/* 雙金質獎章的徽章有兩顆圓點（001 期原稿就是不同的兩張圖） */}
        {badge.includes("雙") ? (
          <Img src={asset("gold-club-double.png")} style={{ width: 89, height: 60 }} />
        ) : (
          <Img src={asset("gold-club.png")} style={{ width: 83, height: 60 }} />
        )}
        <div style={{ lineHeight: 1.12 }}>
          <div className="text-[46px] font-bold tracking-[0.1em]">{member?.name ?? "（請選會員）"}</div>
          <div className="text-[34px] tracking-[0.08em] text-[#2b2b2b]">{member?.profession}</div>
        </div>
      </div>
    </div>
  );
}

function AwardCard({ member, award, rank, value, period }: { member?: Member; award: string; rank: string; value?: string; period: string }) {
  return (
    <div className="relative flex flex-col" style={{ width: CARD_W, height: CARD_H, boxShadow: "5px 7px 12px rgba(0,0,0,.22)" }}>
      <Img src={asset("award-top.jpg")} style={{ width: CARD_W, height: 90 }} />
      <div
        className="flex flex-1 flex-col items-center pt-[22px] text-center"
        style={{ backgroundImage: `url(${asset("award-body.jpg")})`, backgroundSize: "100% 100%", color: NAVY }}
      >
        <div className="text-[40px] font-bold leading-[1.1] tracking-[0.12em]">{member?.name ?? "（請選會員）"}</div>
        <div className="mt-[2px] text-[31px] leading-[1.15] tracking-[0.04em] text-[#333]" style={{ fontSize: (member?.profession.length ?? 0) > 8 ? 26 : 31 }}>
          {member?.profession}
        </div>
        <div className="mt-[6px] text-[22px] tracking-[0.06em] text-[#333]" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
          For
        </div>
        <div className="mt-[4px] text-[24px] font-bold leading-[1.2] tracking-[0.06em]">
          {award}
          <span className="ml-[16px]">{rank}</span>
        </div>
        {value && <div className="text-[24px] font-bold leading-[1.2] tracking-[0.04em]">{withCommas(value)}</div>}
      </div>
      <div className="relative" style={{ width: CARD_W, height: 40 }}>
        <Img src={asset("award-bottom.jpg")} style={{ width: CARD_W, height: 40 }} />
        <div className="absolute left-[22px] top-[5px] text-center text-[#111]" style={{ fontFamily: SERIF, lineHeight: 1.1 }}>
          <div className="text-[10px] font-bold tracking-[0.3em]">富聯分會</div>
          <div className="text-[8px]" style={{ fontFamily: "Times New Roman, serif" }}>
            {period}
          </div>
        </div>
      </div>
    </div>
  );
}

const rowsOf = <T,>(items: T[], size: number) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

export default function HighlightsPage({ data, members, pageNumber }: { data: HighlightsData; members: Map<string, Member>; pageNumber?: number }) {
  const medalWidth = data.medals.length >= 4 ? 370 : 485;
  const medalSize = data.medals.length >= 4 ? 290 : 340;
  const awardZoom = data.awards.length > 6 ? 0.72 : 1;
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title || "富聯高光時刻"} laurels />
      {data.medals.length === 0 && data.awards.length === 0 && (
        <p className="absolute inset-x-0 top-[900px] text-center text-[44px] text-stone-400">請在左側新增金質獎章或優秀會員獎狀</p>
      )}
      <main className="absolute inset-x-0 top-[292px] flex flex-col">
        {data.medals.length > 0 && (
          <section className="flex flex-col items-center">
            <div className="flex justify-center">
              {data.medals.map((m, i) => (
                <Medal key={i} member={members.get(m.memberId)} badge={m.badge} width={medalWidth} size={medalSize} />
              ))}
            </div>
            {data.note.some(Boolean) && (
              <div className="mt-[38px] text-center text-[31px] font-bold leading-[1.2] tracking-[0.1em]">
                {data.note.filter(Boolean).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )}
          </section>
        )}
        {data.awards.length > 0 && (
          <section className={`flex flex-col ${data.medals.length > 0 ? "mt-[50px]" : ""}`}>
            <SectionTitle text={data.awardsTitle || "本月優秀會員"} />
            <div className="mt-[61px] flex flex-col gap-[100px]" style={{ zoom: awardZoom }}>
              {rowsOf(data.awards, 3).map((row, r) => (
                <div key={r} className="flex justify-center gap-[24px]">
                  {row.map((a, i) => {
                    const member = members.get(a.memberId);
                    return (
                      <div key={i} className="relative" style={{ width: a.photo ? CUTOUT_W + CARD_W - OVERLAP : CARD_W, height: CARD_H + DROP }}>
                        <div className="absolute right-0 top-0">
                          <AwardCard member={member} award={a.award} rank={a.rank} value={a.value} period={data.period} />
                        </div>
                        {a.photo && (
                          <div className="absolute bottom-0 left-0" style={{ width: CUTOUT_W }}>
                            <MemberPhoto photo={member?.photo} crop={member?.crop} alt={member?.name ?? ""} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </PageFrame>
  );
}
