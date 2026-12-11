// 活動情報的排版計算：未來活動、歷史活動花絮兩區，卡片多時整體等比縮小，太小就少放幾張
// 編輯器也用這份計算，提示哪些活動放不下
import { eventBanners, type EventItem, type EventsData } from "@/lib/issue-types";

const AREA_H = 1713; // 內容區（頁首下緣 287 到 2000）
const BANNER_H = 731; // 橫幅 685＋下方間距
const HEADER_H = 122; // 小標 84＋下方間距 38
const SECTION_GAP = 50;
export const CARD_H = 420;
export const CARD_GAP = 48;
const MIN_SCALE = 0.6;

export type EventsSection = { key: "upcoming" | "recap"; label: string; items: EventItem[]; tone: "gold" | "navy" };
export type EventsLayout = { sections: EventsSection[]; scale: number; shown: { upcoming: number; recap: number } };

export function eventsLayout(data: EventsData): EventsLayout {
  const all: EventsSection[] = [
    { key: "upcoming", label: data.upcomingLabel || "未來活動＿搶先看！", items: [...(data.upcoming ?? [])], tone: "gold" },
    { key: "recap", label: data.recapLabel, items: [...data.events], tone: "navy" },
  ];
  if (data.recapFirst) all.reverse();
  const fit = (secs: EventsSection[]) => {
    const live = secs.filter((s) => s.items.length > 0);
    const n = live.reduce((a, s) => a + s.items.length, 0);
    if (n === 0) return 1;
    const h = AREA_H - (eventBanners(data).length ? BANNER_H : 0) - live.length * HEADER_H - (live.length - 1) * SECTION_GAP;
    return Math.min(1, h / (n * CARD_H + (n - live.length) * CARD_GAP));
  };
  // 放不下就從張數最多的區塊最後面拿掉，直到縮放不小於 MIN_SCALE
  let scale = fit(all);
  while (scale < MIN_SCALE) {
    const longest = all.reduce((a, b) => (b.items.length > a.items.length ? b : a));
    longest.items.pop();
    scale = fit(all);
  }
  const count = (k: EventsSection["key"]) => all.find((s) => s.key === k)!.items.length;
  return { sections: all.filter((s) => s.items.length > 0), scale, shown: { upcoming: count("upcoming"), recap: count("recap") } };
}
