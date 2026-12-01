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

export type IssuePage = ImagePage | HighlightsPage | RosterPage;
export type ModuleKey = IssuePage["module"];

export const MODULES: { key: ModuleKey; label: string; desc: string }[] = [
  { key: "image", label: "圖片頁", desc: "上傳一整頁圖片（Canva 做好的封面、活動海報等）" },
  { key: "highlights", label: "富聯高光時刻", desc: "金質獎章與本月優秀會員獎狀，從會員名單挑人" },
  { key: "roster", label: "會員夥伴", desc: "自動依產業鏈排出會員名冊，人多會自動分頁" },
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

export function newPage(module: ModuleKey, id: string): IssuePage {
  if (module === "image") return { id, module };
  if (module === "highlights")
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
  return { id, module, data: { title: "會員夥伴", chains: [] } };
}
