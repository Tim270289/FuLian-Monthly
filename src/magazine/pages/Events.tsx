// 模組：活動情報（上方橫幅＋未來活動＋歷史活動花絮），版面照 001 期第 7 頁
// 兩區都有內容時依 recapFirst 決定先後；卡片多時整體縮小（見 events-layout.ts）
import { eventBanners, eventPhotos, type EventItem, type EventsData } from "@/lib/issue-types";
import { CARD_GAP, eventsLayout } from "../events-layout";
import { Icon, Img, NAVY, PageFrame, PageHeader, Pill, SERIF } from "../theme";

const UPCOMING_BG = "linear-gradient(90deg,#c9a05a,#a07a3c 22%,#4a4a52 55%,#1d2a4b 85%)";
// 圓角要同心：照片圓角 = 外框圓角 − 內距，兩條弧線才會平行
const CARD_R = 60;
const CARD_PAD = 18;

export default function EventsPage({ data, pageNumber }: { data: EventsData; pageNumber?: number }) {
  const { sections, scale } = eventsLayout(data);
  const banners = eventBanners(data);
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title} />
      <div className="absolute inset-x-0 top-[287px] flex flex-col">
        {banners.length > 0 && (
          <div className="mx-auto flex h-[685px] w-[1222px] gap-[14px]">
            {banners.map((b, i) => (
              <div key={i} className="relative min-w-0 flex-1 overflow-hidden" style={{ boxShadow: "8px 12px 20px rgba(0,0,0,.25)" }}>
                <Img src={b.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                {b.caption?.trim() && <CaptionBar text={b.caption.trim()} small={banners.length > 1} />}
              </div>
            ))}
          </div>
        )}
        {sections.map((sec, k) => (
          <div key={sec.key} className={k > 0 ? "mt-[50px]" : banners.length ? "mt-[46px]" : "mt-[10px]"}>
            <Pill text={sec.label} />
            <div className="mt-[38px] flex flex-col" style={{ gap: CARD_GAP * scale }}>
              {sec.items.map((e, i) => (
                <EventCard key={i} e={e} tone={sec.tone} scale={scale} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </PageFrame>
  );
}

function EventCard({ e, tone, scale }: { e: EventItem; tone: "gold" | "navy"; scale: number }) {
  const photos = eventPhotos(e);
  return (
    <div
      className="ml-[98px] flex h-[420px] gap-[60px]"
      style={{ background: tone === "gold" ? UPCOMING_BG : NAVY, borderRadius: `${CARD_R}px 0 0 ${CARD_R}px`, padding: CARD_PAD, paddingRight: 60, paddingLeft: photos.length ? CARD_PAD : 70, zoom: scale < 1 ? scale : undefined }}
    >
      {/* 沒上傳照片就不留照片欄位，文字直接用整個寬度 */}
      {photos.length > 0 && <PhotoCollage photos={photos} />}
      <div className="flex min-w-0 flex-1 flex-col pt-[20px] text-white" style={{ textShadow: tone === "gold" ? "0 2px 8px rgba(0,0,0,.35)" : undefined }}>
        <div className="border-b-2 border-white/70 pb-[18px] text-[40px] leading-[1.2] tracking-[0.04em]" style={{ fontFamily: SERIF }}>
          {e.title}
        </div>
        <div className="mt-[26px] space-y-[26px] text-[36px] leading-[1.25] tracking-[0.06em]">
          {e.person && (
            <div className="flex items-center gap-[24px]">
              <Icon name="person" size={52} color="#fff" />
              <span>{e.person}</span>
            </div>
          )}
          {e.date && (
            <div className="flex items-center gap-[24px]">
              <Icon name="calendar" size={52} color="#fff" />
              <span>{e.date}</span>
            </div>
          )}
          {e.place && (
            <div className="flex items-start gap-[24px]">
              <span className="pt-[2px]">
                <Icon name="pin" size={52} color="#fff" />
              </span>
              <span>{e.place}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** 活動照片拼貼：1 張滿版、2 張並排、3 張左大右二、4 張田字；外圈圓角跟卡片同心，內側小圓角 */
function PhotoCollage({ photos }: { photos: string[] }) {
  const n = photos.length;
  const areas = n === 1 ? ["a"] : n === 2 ? ["a", "b"] : n === 3 ? ["a", "b", "c"] : ["a", "b", "c", "d"];
  const template = n === 1 ? '"a"' : n === 2 ? '"a b"' : n === 3 ? '"a b" "a c"' : '"a b" "c d"';
  const columns = n === 3 ? "1.6fr 1fr" : n === 1 ? "1fr" : "1fr 1fr";
  const rows = n >= 3 ? "1fr 1fr" : "1fr";
  return (
    <div
      className="h-full shrink-0 overflow-hidden"
      style={{ width: n === 1 ? 502 : 640, borderRadius: CARD_R - CARD_PAD, display: "grid", gridTemplateAreas: template, gridTemplateColumns: columns, gridTemplateRows: rows, gap: 8 }}
    >
      {photos.map((src, i) => (
        <div key={i} className="min-h-0 min-w-0 overflow-hidden bg-[#2b3a5c]" style={{ gridArea: areas[i], borderRadius: n === 1 ? 0 : 10 }}>
          <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
    </div>
  );
}

/** 橫幅照片右下角的標題色塊：金到藍長條，左側斜切，貼齊右邊 */
function CaptionBar({ text, small }: { text: string; small: boolean }) {
  return (
    <div
      className="absolute bottom-[28px] right-0 max-w-[92%] truncate text-white"
      style={{
        background: "linear-gradient(90deg,#c9a05a,#a07a3c 25%,#1d2a4b 80%)",
        clipPath: "polygon(30px 0,100% 0,100% 100%,0 100%)",
        padding: small ? "10px 28px 10px 52px" : "14px 40px 14px 68px",
        fontFamily: SERIF,
        fontSize: small ? 28 : 36,
        fontWeight: 700,
        letterSpacing: "0.12em",
        lineHeight: 1.3,
        textShadow: "0 2px 6px rgba(0,0,0,.3)",
        boxShadow: "inset 0 3px 0 rgba(233,207,152,.85)",
      }}
    >
      {text}
    </div>
  );
}
