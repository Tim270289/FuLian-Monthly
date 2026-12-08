"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isValidCrop, type PhotoCrop } from "@/lib/member-photo";
import { listChainColors, listChains, listMembers, saveChainColors, saveChains, saveMembers, type Member } from "@/lib/members";
import { PROFILES_001 } from "@/lib/member-profiles-001";
import { removePhoto, savePhoto } from "@/lib/photo-storage";

export type Result = { error?: string };

const MAX_PHOTO = 4 * 1024 * 1024;
const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/** 新增或修改會員（有 id 就是修改） */
export async function saveMember(fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = text(fd, "id");
  const name = text(fd, "name");
  const profession = text(fd, "profession");
  const chain = text(fd, "chain");
  const company = text(fd, "company");
  const partners = text(fd, "partners");
  const intro = String(fd.get("intro") ?? "").replace(/\r\n/g, "\n").trim();
  if (!name) return { error: "請填姓名" };
  if (company.length > 60 || intro.length > 400 || partners.length > 60) return { error: "公司與職稱、介紹或理想合作對象太長" };
  if (name.length > 20 || profession.length > 40) return { error: "姓名或專業別太長" };
  if (!(await listChains()).includes(chain)) return { error: "請選擇產業鏈" };

  const photo = fd.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && (photo.type !== "image/png" || photo.size > MAX_PHOTO)) return { error: "照片需為 4MB 以內的 PNG" };

  const members = await listMembers();
  const existing = id ? members.find((m) => m.id === id) : undefined;
  if (id && !existing) return { error: "找不到這位會員，可能已被刪除" };

  try {
    const url = hasPhoto ? await savePhoto(photo, "members") : existing?.photo;
    const now = Date.now();
    if (existing) {
      if (hasPhoto) {
        await removePhoto(existing.photo);
        delete existing.crop; // 換了照片，原本的取景不適用
      }
      Object.assign(existing, { name, profession, chain, company, intro, partners, photo: url, updatedAt: now });
    } else {
      members.push({ id: randomUUID(), name, profession, chain, company, intro, partners, photo: url, createdAt: now, updatedAt: now } satisfies Member);
    }
    await saveMembers(members);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "儲存失敗" };
  }
  refresh();
  return {};
}

/** 儲存照片取景（只記錄位置與縮放，原圖不變）；crop 為 null 時恢復預設 */
export async function saveCrop(id: string, crop: PhotoCrop | null): Promise<Result> {
  await requireAdmin();
  if (crop !== null && !isValidCrop(crop)) return { error: "取景數值不正確" };
  const members = await listMembers();
  const target = members.find((m) => m.id === id);
  if (!target) return { error: "找不到這位會員，可能已被刪除" };
  if (crop) target.crop = { s: crop.s, x: crop.x, y: crop.y };
  else delete target.crop;
  target.updatedAt = Date.now();
  await saveMembers(members);
  refresh();
  return {};
}

export async function deleteMember(id: string): Promise<Result> {
  await requireAdmin();
  const members = await listMembers();
  const target = members.find((m) => m.id === id);
  if (!target) return {};
  await saveMembers(members.filter((m) => m.id !== id));
  await removePhoto(target.photo);
  refresh();
  return {};
}

export async function addChain(fd: FormData): Promise<Result> {
  await requireAdmin();
  const name = text(fd, "chain");
  if (!name) return { error: "請填產業鏈名稱" };
  if (name.length > 20) return { error: "產業鏈名稱太長" };
  const chains = await listChains();
  if (chains.includes(name)) return { error: "已經有這個產業鏈了" };
  await saveChains([...chains, name]);
  refresh();
  return {};
}

export async function renameChain(from: string, to: string): Promise<Result> {
  await requireAdmin();
  const name = to.trim();
  if (!name || name.length > 20) return { error: "產業鏈名稱需為 1～20 字" };
  const chains = await listChains();
  if (!chains.includes(from)) return { error: "找不到這個產業鏈" };
  if (name !== from && chains.includes(name)) return { error: "已經有這個產業鏈了" };
  await saveChains(chains.map((c) => (c === from ? name : c)));
  const colors = await listChainColors();
  if (colors[from]) await saveChainColors({ ...colors, [name]: colors[from] });
  const members = await listMembers();
  if (members.some((m) => m.chain === from)) await saveMembers(members.map((m) => (m.chain === from ? { ...m, chain: name } : m)));
  refresh();
  return {};
}

export async function setChainColor(name: string, color: string): Promise<Result> {
  await requireAdmin();
  if (!/^#[0-9a-f]{6}$/i.test(color)) return { error: "顏色格式不正確" };
  if (!(await listChains()).includes(name)) return { error: "找不到這個產業鏈" };
  await saveChainColors({ ...(await listChainColors()), [name]: color.toLowerCase() });
  refresh();
  return {};
}

/** 隱藏或恢復會員（不刪資料，卡片變灰，各模組挑人時不會出現） */
export async function setMemberHidden(id: string, hidden: boolean): Promise<Result> {
  await requireAdmin();
  const members = await listMembers();
  const target = members.find((m) => m.id === id);
  if (!target) return { error: "找不到這位會員，可能已被刪除" };
  if (hidden) target.hidden = true;
  else delete target.hidden;
  target.updatedAt = Date.now();
  await saveMembers(members);
  refresh();
  return {};
}

export async function moveChain(name: string, offset: -1 | 1): Promise<Result> {
  await requireAdmin();
  const chains = await listChains();
  const i = chains.indexOf(name);
  const j = i + offset;
  if (i < 0 || j < 0 || j >= chains.length) return {};
  [chains[i], chains[j]] = [chains[j], chains[i]];
  await saveChains(chains);
  refresh();
  return {};
}

export async function deleteChain(name: string): Promise<Result> {
  await requireAdmin();
  if ((await listMembers()).some((m) => m.chain === name)) return { error: "這個產業鏈還有會員，請先把會員改到其他產業鏈" };
  await saveChains((await listChains()).filter((c) => c !== name));
  refresh();
  return {};
}

/** 從 001 期月刊帶入公司與職稱、介紹、理想合作對象：只補空白的欄位，已經填過的不會被蓋掉 */
export async function importProfiles001(): Promise<Result & { filled?: number; names?: string[]; missing?: string[] }> {
  await requireAdmin();
  const members = await listMembers();
  const names: string[] = [];
  // 姓名比對：去掉空白後相同就算同一人
  const key = (s: string) => s.replace(/\s+/g, "");
  const profiles = new Map(Object.entries(PROFILES_001).map(([n, p]) => [key(n), p]));
  const found = new Set<string>();
  for (const m of members) {
    const p = profiles.get(key(m.name));
    if (p) found.add(key(m.name));
    if (!p) continue;
    let changed = false;
    if (!m.company && p.company) {
      m.company = p.company;
      changed = true;
    }
    if (!m.intro && p.intro) {
      m.intro = p.intro;
      changed = true;
    }
    if (!m.partners && p.partners) {
      m.partners = p.partners;
      changed = true;
    }
    if (changed) {
      m.updatedAt = Date.now();
      names.push(m.name);
    }
  }
  if (names.length) await saveMembers(members);
  refresh();
  // 001 期有資料、但會員總名單裡找不到同名的人（可能姓名打法不同），列出來讓人手動補
  const missing = Object.keys(PROFILES_001).filter((n) => !found.has(key(n)));
  return { filled: names.length, names, missing };
}
