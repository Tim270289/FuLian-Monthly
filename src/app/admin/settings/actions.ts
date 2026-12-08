"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { saveQuickLinks, type QuickLink } from "@/lib/quick-links";

/** 儲存常用連結：整份清單一次存（空白列自動略過） */
export async function saveLinks(links: QuickLink[]): Promise<{ error?: string }> {
  await requireAdmin();
  const clean: QuickLink[] = [];
  for (const l of links) {
    const title = String(l.title ?? "").trim();
    let url = String(l.url ?? "").trim();
    if (!title && !url) continue;
    if (!title) return { error: `「${url}」還沒填標題` };
    if (!url) return { error: `「${title}」還沒填連結` };
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    try {
      new URL(url);
    } catch {
      return { error: `「${title}」的連結格式不對` };
    }
    if (title.length > 40 || url.length > 2000) return { error: `「${title}」的標題或連結太長` };
    clean.push({ title, url });
  }
  if (clean.length > 50) return { error: "最多 50 個連結" };
  await saveQuickLinks(clean);
  refresh();
  return {};
}
