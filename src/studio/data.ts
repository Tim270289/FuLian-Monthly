// 月刊產生器：讀取專案根目錄 studio/ 裡每一期的頁面資料（只在本機 npm run dev 使用）
import "server-only";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const STUDIO_DIR = path.join(process.cwd(), "studio");

/** 目前支援的頁面版型：檔名 studio/<期別>/<版型>.json */
export const TEMPLATES = {
  highlights: "富聯高光時刻",
} as const;
export type TemplateName = keyof typeof TEMPLATES;

export type MedalMember = {
  /** 例如 雙金質獎章、金質獎章 */
  badge: string;
  name: string;
  industry: string;
  /** studio/<期別>/photos/ 裡的檔名；去背 PNG 的頭部會超出圓框 */
  photo?: string;
  /** 照片對齊方式（CSS object-position），預設 center top；例如 "center 20%" 讓照片往上移 */
  photoPosition?: string;
};

export type AwardMember = {
  name: string;
  industry: string;
  /** 獎項，例如 引薦價值、一對一、業務引薦、來賓邀約 */
  award: string;
  /** 例如 第1名 */
  rank: string;
  /** 補充數字，例如 17,117,620元 */
  value?: string;
  /** 去背人像（PNG 透明背景最好看）；同一人第二張獎狀可以不放 */
  photo?: string;
  /** 人像放大倍數，預設 1；全身照可以設 1.6 左右，只露出上半身 */
  photoZoom?: number;
};

export type HighlightsData = {
  /** 頁碼，印在頁面角落 */
  pageNumber: number;
  /** 頁面大標題，預設 富聯高光時刻 */
  title?: string;
  /** 對照用的原稿圖片網址，例如 /issues/2026-11-001/02.jpg（只在預覽時並排顯示） */
  original?: string;
  medals?: {
    members: MedalMember[];
    /** 獎章說明，一行一句 */
    note?: string[];
  };
  awards?: {
    /** 例如 十一月優秀會員 */
    title: string;
    members: AwardMember[];
    /** 獎狀下方的屆期，例如 Jan. 2026 - Dec. 2026 */
    period?: string;
  };
};

const ID = /^[\w-]+$/;

export async function readPage<T>(issue: string, template: TemplateName): Promise<T | null> {
  if (!ID.test(issue)) return null;
  try {
    return JSON.parse(await readFile(path.join(STUDIO_DIR, issue, `${template}.json`), "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function listIssues() {
  const entries = await readdir(STUDIO_DIR, { withFileTypes: true }).catch(() => []);
  const issues = entries
    .filter((e) => e.isDirectory() && ID.test(e.name) && e.name !== "assets" && e.name !== "photos")
    .map((e) => e.name);
  return issues.sort().reverse().map((id) => ({
    id,
    pages: (Object.keys(TEMPLATES) as TemplateName[]).filter((t) => existsSync(path.join(STUDIO_DIR, id, `${t}.json`))),
  }));
}

/** studio/ 底下的檔案網址（由 /studio/files 提供） */
export const fileUrl = (...parts: string[]) => `/studio/files/${parts.map(encodeURIComponent).join("/")}`;

/** 照片先找該期的 studio/<期別>/photos/，沒有再找共用照片庫 studio/photos/（npm run studio:photos 抽出來的） */
export const photoUrl = (issue: string, file?: string) => {
  if (!file) return undefined;
  return existsSync(path.join(STUDIO_DIR, issue, "photos", file)) ? fileUrl(issue, "photos", file) : fileUrl("photos", file);
};
