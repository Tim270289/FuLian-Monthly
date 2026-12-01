"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/settings/actions";

const input =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none focus:border-[#b8913f] focus:ring-1 focus:ring-[#b8913f] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">帳號</span>
        <input name="account" required autoComplete="username" defaultValue={state.account} key={state.account} className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-stone-600 dark:text-stone-300">密碼</span>
        <input name="password" type="password" required autoComplete="current-password" className={input} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[#1b2a4e] px-4 py-2.5 font-semibold text-[#f3d9a4] transition hover:bg-[#22346a] disabled:opacity-60"
      >
        {pending ? "登入中…" : "登入後台"}
      </button>
    </form>
  );
}
