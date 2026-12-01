import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

// 會員照片的儲存位置
// 正式環境：Vercel Blob（在 Vercel 後台 Storage 建立 Blob 並連到專案）
//   新版連線方式會提供 BLOB_STORE_ID，執行時由 Vercel 自動帶入登入憑證（OIDC）；
//   舊版則提供 BLOB_READ_WRITE_TOKEN。兩種 @vercel/blob 都支援
// 本機開發且沒有設定時：存在 public/uploads/，網址是 /uploads/...

const hasBlob = !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const LOCAL_DIR = path.join(process.cwd(), "public", "uploads");

export const photoStorageAvailable = hasBlob || process.env.NODE_ENV !== "production";

/** 存一張圖（預設 PNG），回傳可直接顯示的網址 */
export async function savePhoto(file: File, folder: string, ext: "png" | "jpg" = "png"): Promise<string> {
  const name = `${folder}/${randomUUID()}.${ext}`;
  if (hasBlob) {
    const blob = await put(name, file, { access: "public", contentType: ext === "png" ? "image/png" : "image/jpeg" });
    return blob.url;
  }
  if (!photoStorageAvailable) throw new Error("尚未設定照片儲存空間（Vercel Blob），無法上傳照片");
  const target = path.join(LOCAL_DIR, name);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

/** 刪除舊照片；找不到檔案時忽略 */
export async function removePhoto(url?: string) {
  if (!url) return;
  try {
    if (url.startsWith("/uploads/")) await unlink(path.join(LOCAL_DIR, url.slice("/uploads/".length)));
    else if (hasBlob) await del(url);
  } catch {
    // 照片已不存在
  }
}
