"use server";

import { redirect } from "next/navigation";
import { checkCredentials, endSession, startSession } from "@/lib/auth";

export type LoginState = { error?: string; account?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const account = String(formData.get("account") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!checkCredentials(account, password)) {
    // 放慢錯誤嘗試，降低被暴力猜密碼的風險
    await new Promise((r) => setTimeout(r, 800));
    return { error: "帳號或密碼錯誤", account };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/settings");
}
