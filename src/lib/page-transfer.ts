// 「複製這頁內容／貼上內容」搬頁面（測試版 ↔ 正式版）時，讓會員與圖片也跟著過去：
// - 會員：兩邊會員的內部編號不同，複製時記下「編號 → 姓名」，貼上時用姓名找回這邊的會員
// - 圖片：本機測試版的圖片（/uploads/...）正式版讀不到，複製時把圖片本身一起放進去，貼上時重新上傳
import type { IssuePage } from "./issue-types";
import type { Member } from "./members";

export type PageTransfer = {
  fulianPage: 1;
  module: string;
  data?: unknown;
  image?: string;
  /** 會員編號 → 姓名 */
  names?: Record<string, string>;
  /** 圖片網址 → data URL（只放本機 /uploads/ 的圖片） */
  images?: Record<string, string>;
};

/** 把物件裡每個字串換掉（深層） */
function mapStrings<T>(value: T, fn: (s: string) => string): T {
  if (typeof value === "string") return fn(value) as T;
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapStrings(v, fn)])) as T;
  return value;
}

function eachString(value: unknown, fn: (s: string) => void) {
  mapStrings(value, (s) => (fn(s), s));
}

const isLocalImage = (s: string) => s.startsWith("/uploads/") && /\.(png|jpe?g)$/i.test(s);
const norm = (name: string) => name.replace(/\s/g, "");

async function toDataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/** 複製：頁面內容＋用到的會員姓名＋本機圖片 */
export async function packPage(page: IssuePage, members: Member[]): Promise<PageTransfer> {
  const body = { ...page, id: undefined, hidden: undefined } as unknown as { module: string; data?: unknown; image?: string };
  const byId = new Map(members.map((m) => [m.id, m.name]));
  const names: Record<string, string> = {};
  const local = new Set<string>();
  eachString(body, (s) => {
    const name = byId.get(s);
    if (name) names[s] = name;
    if (isLocalImage(s)) local.add(s);
  });
  const images: Record<string, string> = {};
  for (const url of local) {
    try {
      images[url] = await toDataUrl(url);
    } catch {
      // 讀不到的圖片就略過，貼上後再手動上傳
    }
  }
  return { fulianPage: 1, ...body, names, images };
}

export type UnpackResult = { page: IssuePage; missingNames: string[]; failedImages: number };

/** 貼上：會員用姓名對回這邊的編號（找不到就留空），圖片重新上傳到這邊 */
export async function unpackPage(
  t: PageTransfer,
  target: IssuePage,
  members: Member[],
  upload: (file: File) => Promise<string | null>,
): Promise<UnpackResult> {
  const byName = new Map(members.map((m) => [norm(m.name), m.id]));
  const idMap = new Map<string, string>();
  const missing = new Set<string>();
  for (const [oldId, name] of Object.entries(t.names ?? {})) {
    const id = byName.get(norm(name));
    if (id) idMap.set(oldId, id);
    else missing.add(name);
  }
  const urlMap = new Map<string, string>();
  let failed = 0;
  for (const [oldUrl, dataUrl] of Object.entries(t.images ?? {})) {
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const ext = blob.type === "image/png" ? "png" : "jpg";
      const url = await upload(new File([blob], `paste.${ext}`, { type: blob.type === "image/png" ? "image/png" : "image/jpeg" }));
      if (url) urlMap.set(oldUrl, url);
      else failed++;
    } catch {
      failed++;
    }
  }
  const { module, data, image } = t;
  const swapped = mapStrings({ module, data, image }, (s) => {
    if (t.names && s in t.names) return idMap.get(s) ?? "";
    if (urlMap.has(s)) return urlMap.get(s)!;
    // 本機圖片沒帶到（或上傳失敗）就清掉，避免出現破圖
    if (isLocalImage(s) && !urlMap.has(s) && typeof window !== "undefined" && !location.hostname.match(/^(localhost|127\.)/)) return "";
    return s;
  });
  const page = { ...swapped, id: target.id, hidden: target.hidden } as IssuePage;
  if (page.module === "image" && !page.image) delete (page as { image?: string }).image;
  return { page, missingNames: [...missing], failedImages: failed };
}
