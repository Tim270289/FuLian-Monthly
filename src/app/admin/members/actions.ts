"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { listChains, listMembers, saveChains, saveMembers, type Member } from "@/lib/members";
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
  if (!name) return { error: "請填姓名" };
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
      if (hasPhoto) await removePhoto(existing.photo);
      Object.assign(existing, { name, profession, chain, photo: url, updatedAt: now });
    } else {
      members.push({ id: randomUUID(), name, profession, chain, photo: url, createdAt: now, updatedAt: now } satisfies Member);
    }
    await saveMembers(members);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "儲存失敗" };
  }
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
  const members = await listMembers();
  if (members.some((m) => m.chain === from)) await saveMembers(members.map((m) => (m.chain === from ? { ...m, chain: name } : m)));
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
