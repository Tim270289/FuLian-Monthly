import "server-only";
import { kv } from "@/lib/kv";

// 後台常用連結（例如放照片、資料的雲端資料夾），在後台首頁一鍵打開
export type QuickLink = { title: string; url: string };

const KEY = "fulian:quick-links";

export async function listQuickLinks(): Promise<QuickLink[]> {
  return (await kv().get<QuickLink[]>(KEY)) ?? [];
}

export async function saveQuickLinks(links: QuickLink[]) {
  await kv().set(KEY, links);
}
