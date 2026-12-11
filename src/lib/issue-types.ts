// 線上月刊的資料結構（後台編輯器與伺服器共用，不含伺服器專用程式）
// 一期 = 一串頁面；每一頁選一種「模組」，發布時每頁轉成 1600×2133 圖片給翻書閱讀

export type Credit = { role: string; name: string; note?: string };

/** 圖片頁：直接放一整頁圖片（例如 Canva 做好的封面、廣告頁） */
export type ImagePage = { id: string; module: "image"; hidden?: boolean; image?: string };

export type HighlightsData = {
  title: string;
  medals: { memberId: string; badge: string }[];
  note: string[];
  awardsTitle: string;
  period: string;
  awards: { memberId: string; award: string; rank: string; value?: string; photo: boolean }[];
};
/** 富聯高光時刻：金質獎章＋本月優秀會員獎狀 */
export type HighlightsPage = { id: string; module: "highlights"; hidden?: boolean; data: HighlightsData };

export type RosterData = {
  title: string;
  /** 要列出的產業鏈；空陣列＝全部（照會員總名單的產業鏈順序） */
  chains: string[];
};
/** 會員夥伴：讀會員總名單，依產業鏈自動排版，太多人時自動分成好幾頁 */
export type RosterPage = { id: string; module: "roster"; hidden?: boolean; data: RosterData };

export type CoverData = {
  /** 自訂底圖；沒有就用 001 期封面（已擦掉期別、日期、下方文字） */
  background?: string;
  /** 在底圖上疊期別、日期與下方四欄文字（底圖自己有字時可以關掉） */
  overlay: boolean;
  issueLabel: string;
  date: string;
  items: { title: string; sub: string }[];
};
/** 封面 */
export type CoverPage = { id: string; module: "cover"; hidden?: boolean; data: CoverData };

export type DynamicsData = {
  title: string;
  /** 不顯示教育培訓區塊（內容改放「教育培訓回顧」整頁，避免重複） */
  hideTraining?: boolean;
  trainingLabel: string;
  headlineBig: string;
  headlineRest: string;
  cards: { title: string; bullets: string[] }[];
  statsLabel: string;
  period: string;
  /** target：標準目標數量（有填就算達成率並畫數據條） */
  stats: { label: string; value: string; target?: string }[];
  totalLabel: string;
  totalValue: string;
  /** 當月紀錄（跟累計成績同樣格式；off 為不顯示但保留資料） */
  monthly?: StatBlock & { off?: boolean };
  /** 累計成績排在當月紀錄前面（預設先當月、再累計） */
  totalFirst?: boolean;
};
/** 一個成績框：小標、統計期間、項目（實際／目標）、底部總計（底部數字留空就不顯示） */
export type StatBlock = { label: string; period: string; stats: { label: string; value: string; target?: string }[]; totalLabel: string; totalValue: string };
export const newMonthlyBlock = (): StatBlock => ({
  label: "當月成績回顧",
  period: "",
  stats: [
    { label: "來賓邀約數", value: "" },
    { label: "一對一次數", value: "" },
    { label: "引薦單數", value: "" },
    { label: "引薦金額", value: "" },
  ],
  totalLabel: "本月引薦金額",
  totalValue: "",
});
/** 富聯動能：教育培訓大回顧＋當月紀錄＋累計成績 */
export type DynamicsPage = { id: string; module: "dynamics"; hidden?: boolean; data: DynamicsData };

/** qrUrl：貼網址自動產生 QR Code（優先）；qr：舊的上傳圖片 */
export type Graduate = { memberId: string; intro: string; partners: string; qrUrl?: string; qr?: string; inviterId: string; mentorId: string; viceMentorId: string };
export type GraduatesData = { title: string; graduates: Graduate[] };
/** 畢業導生：品牌簡介、理想合作對象、邀約人／導師／副導師
 *  跟相鄰的續約會員自動排在同一頁（放得下的話）；ownPage = 另起新頁 */
export type GraduatesPage = { id: string; module: "graduates"; hidden?: boolean; ownPage?: boolean; data: GraduatesData };

export type Renewal = { memberId: string; referrals: string; guests: string; sworn: string; years: string };
export type RenewalsData = { renewalsTitle: string; renewals: Renewal[] };
/** 續約會員（一排 4 位）；跟相鄰的畢業導生自動排在同一頁，放不下自動接到下一頁；ownPage = 另起新頁 */
export type RenewalsPage = { id: string; module: "renewals"; hidden?: boolean; ownPage?: boolean; data: RenewalsData };

export type Leader = { role: string; memberId: string; company: string; desc: string };
export type LeadershipData = { title: string; leaders: Leader[] };
/** 領導團隊（一頁 4 位，紅色長條左右交錯，超過自動分頁） */
export type LeadershipPage = { id: string; module: "leadership"; hidden?: boolean; data: LeadershipData };

export type StoriesData = {
  title: string;
  /** amount：成交金額（只填數字，顯示時自動加 NT$ 與逗號）；image2：第二張截圖（選填，兩張並排） */
  stories: { referrerId: string; refereeId: string; image?: string; image2?: string; amount?: string; caption: string }[];
};
/** 商務故事：引薦人、引薦截圖、受引薦人＋說明（最多 3 則） */
export type StoriesPage = { id: string; module: "stories"; hidden?: boolean; data: StoriesData };

export type TalksData = { title: string; talks: { memberId: string; date: string; poster?: string }[] };
/** 近期主題專講（最多 4 場；沒海報就顯示 Coming Up＋講者照片） */
export type TalksPage = { id: string; module: "talks"; hidden?: boolean; data: TalksData };

/** photos：活動照片（最多 4 張）；photo：舊資料的單張照片，顯示時排在最前面 */
export type EventItem = { photo?: string; photos?: string[]; title: string; person: string; date: string; place: string };
export const MAX_EVENT_PHOTOS = 4;
export const MAX_BANNERS = 3;
export const eventBanners = (d: EventsData) => [...(d.banner ? [{ src: d.banner }] : []), ...(d.banners ?? [])].slice(0, MAX_BANNERS);
export const eventPhotos = (e: EventItem) => [e.photo, ...(e.photos ?? [])].filter((x): x is string => !!x).slice(0, MAX_EVENT_PHOTOS);
export type EventsData = {
  title: string;
  /** 舊資料的單張橫幅（顯示時排在最前面） */
  banner?: string;
  /** 橫幅圖（最多 3 張並排、固定高度）；caption 有填就在照片右下角壓標題色塊 */
  banners?: { src: string; caption?: string }[];
  /** 未來活動 */
  upcomingLabel?: string;
  upcoming?: EventItem[];
  /** 歷史活動花絮（沿用舊欄位名稱，舊資料不用搬） */
  recapLabel: string;
  events: EventItem[];
  /** 歷史活動花絮排在未來活動前面（預設先未來、再歷史） */
  recapFirst?: boolean;
};
/** 活動情報：上方橫幅圖＋未來活動＋歷史活動花絮 */
export type EventsPage = { id: string; module: "events"; hidden?: boolean; data: EventsData };

export type BackCoverData = {
  qr?: string;
  /** QR Code 旁的文字，一行一句 */
  followText: string;
  /** 宣傳圖（最多 2 張，橫式 16:9） */
  promos: string[];
  /** 出版日 */
  date: string;
};
/** 封底：QR Code、宣傳圖；底部的總編輯、校稿讀這一期的製作團隊 */
export type BackCoverPage = { id: string; module: "backcover"; hidden?: boolean; data: BackCoverData };

export type TrainingWeek = { date: string; theme: string; points: string[]; case: string };
export type TrainingData = { title: string; label: string; weeks: TrainingWeek[]; footer: string };
/** 教育培訓回顧（整頁）：每週一塊，主題、三個重點、成功案例 */
export type TrainingPage = { id: string; module: "training"; hidden?: boolean; data: TrainingData };

export type IssuePage = BackCoverPage | CoverPage | ImagePage | HighlightsPage | GraduatesPage | RenewalsPage | StoriesPage | DynamicsPage | TrainingPage | TalksPage | EventsPage | LeadershipPage | RosterPage;
export type ModuleKey = IssuePage["module"];

export const MODULES: { key: ModuleKey; label: string; desc: string }[] = [
  { key: "cover", label: "封面", desc: "可改期別、發布日期與下方文字，也能換底圖" },
  { key: "highlights", label: "富聯高光時刻", desc: "金質獎章與本月優秀會員獎狀，從會員名單挑人" },
  { key: "graduates", label: "畢業導生", desc: "畢業導生介紹；跟相鄰的續約會員放得下就合併同一頁" },
  { key: "renewals", label: "續約會員", desc: "本月續約會員，一排 4 位；跟相鄰的畢業導生放得下就合併同一頁" },
  { key: "stories", label: "商務故事", desc: "引薦人、引薦截圖（可兩張）、受引薦人、成交金額與成功案例說明" },
  { key: "dynamics", label: "富聯動能", desc: "教育培訓大回顧、當月紀錄與累計成績（順序可對調）" },
  { key: "training", label: "教育培訓回顧", desc: "整頁回顧每週教育培訓：主題、三個重點、成功案例" },
  { key: "talks", label: "近期主題專講", desc: "講者、日期，有海報放海報，沒有就顯示 Coming Up" },
  { key: "events", label: "活動情報", desc: "活動橫幅、未來活動與歷史活動花絮（照片、人、時間、地點，順序可對調）" },
  { key: "leadership", label: "領導團隊", desc: "主席、副主席、各協調員，一頁 4 位" },
  { key: "backcover", label: "封底", desc: "QR Code、宣傳圖、總編輯與出版日" },
  { key: "roster", label: "會員夥伴", desc: "自動依產業鏈排出會員名冊，人多會自動分頁" },
  { key: "image", label: "圖片頁", desc: "上傳一整頁圖片（Canva 做好的海報等）" },
];

export const moduleLabel = (key: ModuleKey) => MODULES.find((m) => m.key === key)?.label ?? key;

export type OnlineIssue = {
  /** 期別代號，同時是網址，例如 2026-12-002 */
  id: string;
  title: string;
  summary?: string;
  credits: Credit[];
  pages: IssuePage[];
  /** 發布後的頁面圖片；沒有代表還是草稿 */
  published?: { pages: string[]; cover: string; og: string; at: number };
  createdAt: number;
  updatedAt: number;
};

/** 翻書閱讀用的統一格式（舊的 PDF 期別與線上期別都轉成這個） */
export type ReaderIssue = {
  id: string;
  title: string;
  summary?: string;
  credits?: Credit[];
  pages: string[];
  cover: string;
  og: string;
};

/** 從期別代號推出封面的期別與日期，例如 2026-12-002 → 第002期、2026年12月 */
export function coverDefaults(issueId: string) {
  const [y, m, n] = issueId.split("-");
  return { issueLabel: `第${n ?? "000"}期`, date: `${y}年${Number(m)}月` };
}

export function newPage(module: ModuleKey, id: string, issueId = ""): IssuePage {
  switch (module) {
    case "image":
      return { id, module };
    case "cover":
      return {
        id,
        module,
        data: {
          overlay: true,
          ...coverDefaults(issueId),
          items: [
            { title: "信任為本", sub: "真誠互信" },
            { title: "互惠互助", sub: "資源共享" },
            { title: "長期耕耘", sub: "穩定關係" },
            { title: "共創共贏", sub: "一起成就彼此" },
          ],
        },
      };
    case "highlights":
      return {
        id,
        module,
        data: {
          title: "富聯高光時刻",
          medals: [],
          note: ["會員每成功引薦6位供應商加入分會即可獲得金質獎章", "證明了該會員擁有極高的人脈連結力與商務影響力"],
          awardsTitle: "本月優秀會員",
          period: "Jan. 2026 - Dec. 2026",
          awards: [],
        },
      };
    case "backcover": {
      const [y, m] = issueId.split("-");
      return {
        id,
        module,
        data: {
          qr: "/magazine/backcover-qr.png",
          followText: "追蹤富聯\n開啟更多商務可能性！",
          promos: ["/magazine/backcover-promo-1.jpg", "/magazine/backcover-promo-2.jpg"],
          date: y && m ? `${y}/${m}/01` : "",
        },
      };
    }
    case "graduates":
      return { id, module, data: { title: "本月畢業導生", graduates: [] } };
    case "renewals":
      return { id, module, data: { renewalsTitle: "本月續約會員", renewals: [] } };
    case "leadership":
      return {
        id,
        module,
        data: {
          title: "第十一屆領導團隊",
          leaders: ["主席", "副主席", "秘書財務", "來賓接待組長", "教育協調員", "導師協調員", "活動協調員", "成長協調員"].map((role) => ({ role, memberId: "", company: "", desc: "" })),
        },
      };
    case "stories":
      return { id, module, data: { title: "商務故事｜富聯成功案例", stories: [] } };
    case "dynamics":
      return {
        id,
        module,
        data: {
          title: "富聯動能｜目標與商機",
          trainingLabel: "教育培訓＿大回顧！",
          headlineBig: "精準",
          headlineRest: "的深度商務對談",
          cards: [
            { title: "跨業組隊", bullets: ["強強聯手", "極速推進", "共創共榮"] },
            { title: "精準一對一", bullets: ["更了解會員", "推進一個商務機會", "夥伴成為超級業務"] },
            { title: "共創生態系", bullets: ["營銷：創造客戶", "營運：服務客戶", "學習成長：公司升級轉型"] },
          ],
          statsLabel: "累計成績＿大回顧！",
          period: "",
          stats: [
            { label: "來賓邀約數", value: "" },
            { label: "一對一次數", value: "" },
            { label: "引薦單數", value: "" },
            { label: "引薦金額", value: "" },
          ],
          totalLabel: "富聯創會至今引薦金額",
          totalValue: "",
          monthly: newMonthlyBlock(),
        },
      };
    case "training":
      return {
        id,
        module,
        data: {
          title: "教育培訓｜每週回顧",
          label: "教育培訓＿大回顧！",
          weeks: [1, 2, 3, 4].map(() => ({ date: "", theme: "", points: ["", "", ""], case: "" })),
          footer: "",
        },
      };
    case "talks":
      return { id, module, data: { title: "近期主題專講", talks: [] } };
    case "events":
      return { id, module, data: { title: "活動情報", upcomingLabel: "未來活動＿搶先看！", upcoming: [], recapLabel: "活動花絮＿大回顧！", events: [] } };
    case "roster":
      return { id, module, data: { title: "第十一屆會員夥伴", chains: [] } };
  }
}

/** 從「86人」「$1,234,567」這類文字取出數字；取不到回傳 null */
export function parseStatNumber(text?: string): number | null {
  const m = (text ?? "").replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

/** 累計成績達成率（實際 ÷ 目標，0 以上，可超過 100）；目標沒填或為 0 回傳 null */
export function statPercent(value?: string, target?: string): number | null {
  const v = parseStatNumber(value);
  const t = parseStatNumber(target);
  if (v === null || !t) return null;
  return Math.max(0, (v / t) * 100);
}

export function formatPercent(p: number | null): string {
  if (p === null) return "";
  return `${p >= 10 ? Math.round(p) : Math.round(p * 10) / 10}%`;
}

/** 文字裡 4 位數以上的數字加千分位逗號：54400048 → 54,400,048、$51718103元 → $51,718,103元
 *  日期、時間、小數（2026/05/01、10:30、3.1416）與已經有逗號的數字不動 */
export function withCommas(text?: string): string {
  return (text ?? "").replace(/(?<![\d/.:,\-])\d{4,}(?![\d/.:,\-])/g, (n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
}

/** 把 pageId 移到 beforeId 前面（beforeId 為 null ＝ 最後）；找不到就原樣回傳。後台拖曳排序與預覽共用 */
export function movePageBefore<T extends { id: string }>(pages: T[], pageId: string, beforeId: string | null): T[] {
  const moving = pages.find((p) => p.id === pageId);
  if (!moving || pageId === beforeId) return pages;
  const rest = pages.filter((p) => p.id !== pageId);
  const at = beforeId === null ? rest.length : rest.findIndex((p) => p.id === beforeId);
  if (at < 0) return pages;
  return [...rest.slice(0, at), moving, ...rest.slice(at)];
}
