// 版型：富聯高光時刻（金質獎章＋本月優秀會員獎狀），位置與尺寸照 001 期原稿實測
import { photoUrl, type AwardMember, type HighlightsData, type MedalMember } from "../data";
import { Img, NAVY, PageFrame, PageHeader, Photo, Ribbon, SectionTitle, asset, fonts } from "../components";

/** 去背 PNG 才能讓頭部超出圓框；一般照片就裁成圓形 */
const isCutout = (file?: string) => !!file && /\.png$/i.test(file);

function Medal({ issue, member, width, size }: { issue: string; member: MedalMember; width: number; size: number }) {
  const src = photoUrl(issue, member.photo);
  const pop = isCutout(member.photo) ? 30 : 0;
  return (
    <div className="flex flex-col items-center" style={{ width }}>
      <div className="relative z-10">
        <Ribbon width={Math.min(400, width - 40)}>{member.badge}</Ribbon>
      </div>
      <div className="relative" style={{ width: size, height: size, marginTop: 12 }}>
        <div className="absolute inset-0 rounded-full" style={{ background: NAVY }} />
        {/* 圓框下半部裁切、上方開放，去背人像的頭可以超出圓框 */}
        <div
          className="absolute inset-x-0 bottom-0 overflow-hidden"
          style={{ top: -pop, borderRadius: pop ? `0 0 ${size / 2}px ${size / 2}px` : "50%" }}
        >
          <Photo
            src={src}
            alt={member.name}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: member.photoPosition ?? "center top" }}
          />
        </div>
      </div>
      <div className="mt-[27px] flex items-center gap-[14px]">
        <Img src={asset("gold-club.png")} style={{ width: 89, height: 65 }} />
        <div style={{ lineHeight: 1.12 }}>
          <div className="text-[46px] font-bold tracking-[0.1em]">{member.name}</div>
          <div className="text-[34px] tracking-[0.08em] text-[#2b2b2b]">{member.industry}</div>
        </div>
      </div>
    </div>
  );
}

const CARD_W = 290;
const CARD_H = 338;
const CUTOUT_W = 240;
/** 人像疊進獎狀左緣的寬度 */
const OVERLAP = 40;
/** 人像比獎狀往下多出的高度 */
const DROP = 30;

/** 獎狀：原稿的空白獎狀切成上中下三段，中段拉長，再把文字疊上去 */
function AwardCard({ member, period }: { member: AwardMember; period: string }) {
  return (
    <div className="relative flex flex-col" style={{ width: CARD_W, height: CARD_H, boxShadow: "5px 7px 12px rgba(0,0,0,.22)" }}>
      <Img src={asset("award-top.jpg")} style={{ width: CARD_W, height: 90 }} />
      <div
        className="flex flex-1 flex-col items-center pt-[22px] text-center"
        style={{ backgroundImage: `url(${asset("award-body.jpg")})`, backgroundSize: "100% 100%", color: NAVY }}
      >
        <div className="text-[40px] font-bold leading-[1.1] tracking-[0.12em]">{member.name}</div>
        <div className="mt-[2px] text-[31px] leading-[1.15] tracking-[0.06em] text-[#333]">{member.industry}</div>
        <div className="mt-[6px] text-[22px] tracking-[0.06em] text-[#333]" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
          For
        </div>
        <div className="mt-[4px] text-[24px] font-bold leading-[1.2] tracking-[0.06em]">
          {member.award}
          <span className="ml-[16px]">{member.rank}</span>
        </div>
        {member.value && <div className="text-[24px] font-bold leading-[1.2] tracking-[0.04em]">{member.value}</div>}
      </div>
      <div className="relative" style={{ width: CARD_W, height: 40 }}>
        <Img src={asset("award-bottom.jpg")} style={{ width: CARD_W, height: 40 }} />
        <div className="absolute left-[22px] top-[5px] text-center text-[#111]" style={{ fontFamily: fonts.serif, lineHeight: 1.1 }}>
          <div className="text-[10px] font-bold tracking-[0.3em]">富聯分會</div>
          <div className="text-[8px]" style={{ fontFamily: "Times New Roman, serif" }}>
            {period}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 一張獎狀＋左邊的去背人像（沒填 photo 就只放獎狀） */
function AwardSlot({ issue, member, period }: { issue: string; member: AwardMember; period: string }) {
  const hasPhoto = member.photo !== undefined;
  return (
    <div className="relative" style={{ width: hasPhoto ? CUTOUT_W + CARD_W - OVERLAP : CARD_W, height: CARD_H + DROP }}>
      <div className="absolute right-0 top-0">
        <AwardCard member={member} period={period} />
      </div>
      {hasPhoto && (
        <div className="absolute bottom-0 left-0 overflow-hidden" style={{ width: CUTOUT_W, height: CARD_H + DROP - 78 }}>
          <Photo
            src={photoUrl(issue, member.photo)}
            alt={member.name}
            className="absolute left-1/2 top-0 max-w-none -translate-x-1/2"
            style={{ width: `${(member.photoZoom ?? 1) * 100}%`, height: member.photo ? "auto" : "100%" }}
          />
        </div>
      )}
    </div>
  );
}

/** 每排最多 3 張獎狀 */
const rowsOf = <T,>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

export default function Highlights({ issue, data }: { issue: string; data: HighlightsData }) {
  const medals = data.medals?.members ?? [];
  const awards = data.awards?.members ?? [];
  // 4 位以上金質獎章時縮小圓框；獎狀超過 2 排時整區縮小，讓整頁塞得下
  const medalWidth = medals.length >= 4 ? 370 : 485;
  const medalSize = medals.length >= 4 ? 290 : 340;
  const awardZoom = awards.length > 6 ? 0.72 : 1;

  return (
    <PageFrame pageNumber={data.pageNumber}>
      <PageHeader title={data.title ?? "富聯高光時刻"} laurels />
      <main className="absolute inset-x-0 top-[292px] flex flex-col">
        {medals.length > 0 && (
          <section className="flex flex-col items-center">
            <div className="flex justify-center">
              {medals.map((m, i) => (
                <Medal key={i} issue={issue} member={m} width={medalWidth} size={medalSize} />
              ))}
            </div>
            {data.medals?.note && (
              <div className="mt-[38px] text-center text-[31px] font-bold leading-[1.2] tracking-[0.1em]">
                {data.medals.note.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )}
          </section>
        )}
        {awards.length > 0 && data.awards && (
          <section className="mt-[50px] flex flex-col">
            <SectionTitle>{data.awards.title}</SectionTitle>
            <div className="mt-[61px] flex flex-col gap-[100px]" style={{ zoom: awardZoom }}>
              {rowsOf(awards, 3).map((row, r) => (
                <div key={r} className="flex justify-center gap-[24px]">
                  {row.map((m, i) => (
                    <AwardSlot key={i} issue={issue} member={m} period={data.awards?.period ?? ""} />
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </PageFrame>
  );
}
