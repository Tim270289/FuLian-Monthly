import "server-only";
import type { OnlineIssue } from "@/lib/issue-types";
import { kv, kvAvailable } from "@/lib/kv";

// 線上月刊（後台月刊編輯器建立的期別）
const KEY = "fulian:online-issues";

export async function listOnlineIssues(): Promise<OnlineIssue[]> {
  if (!kvAvailable) return [];
  return ((await kv().get<OnlineIssue[]>(KEY)) ?? []).sort((a, b) => b.id.localeCompare(a.id));
}

export async function getOnlineIssue(id: string) {
  return (await listOnlineIssues()).find((i) => i.id === id) ?? null;
}

export async function saveOnlineIssues(issues: OnlineIssue[]) {
  await kv().set(KEY, issues);
}

/** 讀出、修改、存回一期；回傳修改後的資料 */
export async function updateOnlineIssue(id: string, change: (issue: OnlineIssue) => void) {
  const issues = await listOnlineIssues();
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("找不到這一期");
  change(issue);
  issue.updatedAt = Date.now();
  await saveOnlineIssues(issues);
  return issue;
}
