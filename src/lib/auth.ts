import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

// 後台登入：帳號密碼放在環境變數（GitHub 倉庫是公開的，不能寫在程式碼裡）
//   ADMIN_ACCOUNT  後台帳號
//   ADMIN_PASSWORD 後台密碼
//   ADMIN_SECRET   （選填）簽登入憑證用的金鑰；沒設就由帳密推導，改密碼後舊的登入會自動失效
// 本機開發寫在 .env.local；正式網站在 Vercel 後台 Settings → Environment Variables 設定

const COOKIE = "fulian_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 登入維持 7 天

function config() {
  const account = process.env.ADMIN_ACCOUNT;
  const password = process.env.ADMIN_PASSWORD;
  if (!account || !password) return null;
  return { account, password, secret: process.env.ADMIN_SECRET || `fulian-admin:${account}:${password}` };
}

/** 環境變數沒設定帳密時，設定頁會提示「後台尚未設定」 */
export const adminConfigured = () => config() !== null;

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkCredentials(account: string, password: string) {
  const c = config();
  if (!c) return false;
  // 兩個都比對完才回傳，避免從回應時間猜出帳號對不對
  const okAccount = safeEqual(account, c.account);
  const okPassword = safeEqual(password, c.password);
  return okAccount && okPassword;
}

export async function startSession() {
  const c = config();
  if (!c) throw new Error("後台尚未設定帳號密碼");
  const payload = `${c.account}.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, c.secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** 目前登入的後台帳號；沒登入或憑證無效時為 null */
export async function getAdmin(): Promise<string | null> {
  const c = config();
  if (!c) return null;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const cut = value.lastIndexOf(".");
  const payload = value.slice(0, cut);
  if (cut < 0 || !safeEqual(value.slice(cut + 1), sign(payload, c.secret))) return null;
  const [account, expires] = payload.split(".");
  // 檢查到期要用到現在時間，告訴 Next.js 這裡一定是在請求當下計算
  await connection();
  if (account !== c.account || Number(expires) < Date.now()) return null;
  return account;
}

/** 每個後台 Server Action 開頭都要呼叫：Server Action 可以被直接 POST，不能只靠頁面擋 */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("請先登入後台");
  return admin;
}
