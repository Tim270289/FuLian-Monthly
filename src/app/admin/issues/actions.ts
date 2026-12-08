"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { movePageBefore, newPage, type Credit, type IssuePage, type ModuleKey, type OnlineIssue } from "@/lib/issue-types";
import { ISSUES_TAG } from "@/lib/issues";
import { listOnlineIssues, saveOnlineIssues, updateOnlineIssue } from "@/lib/issues-store";
import { removePhoto, savePhoto } from "@/lib/photo-storage";

export type Result = { error?: string; url?: string };

const ID = /^\d{4}-\d{2}-\d{3}$/;
const MAX_IMAGE = 4 * 1024 * 1024;
const fail = (e: unknown): Result => ({ error: e instanceof Error ? e.message : "操作失敗" });

/** 新增一期（草稿），完成後進入編輯頁 */
export async function createIssue(fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "").trim();
  const title = String(fd.get("title") ?? "").trim();
  if (!ID.test(id)) return { error: "期別代號格式：年-月-期數，例如 2026-12-002" };
  if (!title) return { error: "請填刊名" };
  const issues = await listOnlineIssues();
  if (issues.some((i) => i.id === id)) return { error: "這個期別已經存在" };
  const now = Date.now();
  const issue: OnlineIssue = {
    id,
    title,
    credits: [
      { role: "總編輯", name: "洪孟新", note: "塗料雕塑藝術工程" },
      { role: "校稿", name: "陳奎翔", note: "社群經營" },
    ],
    pages: (["cover", "highlights", "graduates", "renewals", "stories", "dynamics", "training", "talks", "events", "leadership", "roster", "backcover"] as ModuleKey[]).map((m) => newPage(m, randomUUID(), id)),
    createdAt: now,
    updatedAt: now,
  };
  await saveOnlineIssues([issue, ...issues]);
  redirect(`/admin/issues/${id}`);
}

export async function updateIssueMeta(id: string, meta: { title: string; summary: string; credits: Credit[] }): Promise<Result> {
  await requireAdmin();
  if (!meta.title.trim()) return { error: "請填刊名" };
  try {
    await updateOnlineIssue(id, (i) => {
      i.title = meta.title.trim();
      i.summary = meta.summary.trim() || undefined;
      i.credits = meta.credits.filter((c) => c.role.trim() && c.name.trim());
    });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return {};
}

export async function addPage(id: string, module: ModuleKey): Promise<Result> {
  await requireAdmin();
  await updateOnlineIssue(id, (i) => i.pages.push(newPage(module, randomUUID(), id)));
  refresh();
  return {};
}

/** 儲存某一頁的設定（整頁覆蓋；模組種類與 id 不能改） */
export async function savePage(id: string, page: IssuePage): Promise<Result> {
  await requireAdmin();
  let replaced: string | undefined;
  try {
    await updateOnlineIssue(id, (i) => {
      const idx = i.pages.findIndex((p) => p.id === page.id);
      const old = i.pages[idx];
      if (idx < 0 || old.module !== page.module) throw new Error("找不到這一頁");
      if (old.module === "image" && page.module === "image" && old.image !== page.image) replaced = old.image;
      i.pages[idx] = page;
    });
  } catch (e) {
    return fail(e);
  }
  await removePhoto(replaced);
  refresh();
  return {};
}

export async function movePage(id: string, pageId: string, offset: -1 | 1): Promise<Result> {
  await requireAdmin();
  await updateOnlineIssue(id, (i) => {
    const a = i.pages.findIndex((p) => p.id === pageId);
    const b = a + offset;
    if (a < 0 || b < 0 || b >= i.pages.length) return;
    [i.pages[a], i.pages[b]] = [i.pages[b], i.pages[a]];
  });
  refresh();
  return {};
}

/** 拖曳排序：把 pageId 移到 beforeId 前面（beforeId 為 null ＝ 移到最後） */
export async function reorderPage(id: string, pageId: string, beforeId: string | null): Promise<Result> {
  await requireAdmin();
  await updateOnlineIssue(id, (i) => {
    i.pages = movePageBefore(i.pages, pageId, beforeId);
  });
  refresh();
  return {};
}

export async function deletePage(id: string, pageId: string): Promise<Result> {
  await requireAdmin();
  let image: string | undefined;
  await updateOnlineIssue(id, (i) => {
    const page = i.pages.find((p) => p.id === pageId);
    if (page?.module === "image") image = page.image;
    i.pages = i.pages.filter((p) => p.id !== pageId);
  });
  await removePhoto(image);
  refresh();
  return {};
}

/** 上傳一張圖（圖片頁的整頁圖，或發布時轉好的頁面圖），回傳網址 */
export async function uploadIssueImage(fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = String(fd.get("issueId") ?? "");
  const file = fd.get("file");
  if (!ID.test(id) || !(file instanceof File) || file.size === 0) return { error: "沒有收到圖片" };
  if (!/^image\/(png|jpeg)$/.test(file.type) || file.size > MAX_IMAGE) return { error: "圖片需為 4MB 以內的 JPG / PNG" };
  try {
    return { url: await savePhoto(file, `issues/${id}`, file.type === "image/png" ? "png" : "jpg") };
  } catch (e) {
    return fail(e);
  }
}

/** 發布：頁面圖片已在瀏覽器轉好並上傳，這裡把網址存起來，首頁與閱讀頁立刻更新 */
export async function publishIssue(id: string, published: { pages: string[]; cover: string; og: string }): Promise<Result> {
  await requireAdmin();
  if (published.pages.length === 0) return { error: "沒有任何頁面" };
  let old: OnlineIssue["published"];
  try {
    await updateOnlineIssue(id, (i) => {
      old = i.published;
      i.published = { ...published, at: Date.now() };
    });
  } catch (e) {
    return fail(e);
  }
  // 刪掉上一版的頁面圖片
  if (old) await Promise.all([...old.pages, old.cover, old.og].map((u) => removePhoto(u)));
  updateTag(ISSUES_TAG);
  refresh();
  return {};
}

export async function unpublishIssue(id: string): Promise<Result> {
  await requireAdmin();
  let old: OnlineIssue["published"];
  await updateOnlineIssue(id, (i) => {
    old = i.published;
    delete i.published;
  });
  if (old) await Promise.all([...old.pages, old.cover, old.og].map((u) => removePhoto(u)));
  updateTag(ISSUES_TAG);
  refresh();
  return {};
}

export async function deleteIssue(id: string): Promise<Result> {
  await requireAdmin();
  const issues = await listOnlineIssues();
  const issue = issues.find((i) => i.id === id);
  if (!issue) return {};
  if (issue.published) return { error: "請先取消發布，再刪除" };
  await saveOnlineIssues(issues.filter((i) => i.id !== id));
  await Promise.all(issue.pages.map((p) => (p.module === "image" ? removePhoto(p.image) : null)));
  redirect("/admin/issues");
}
