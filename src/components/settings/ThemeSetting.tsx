"use client";

import { setTheme, useTheme, type Theme } from "@/lib/theme-client";

const OPTIONS: { value: Theme; label: string; hint: string }[] = [
  { value: "light", label: "亮色", hint: "白底深字" },
  { value: "dark", label: "暗色", hint: "深底淺字，晚上閱讀較不刺眼" },
];

// 網站色系：跟月刊閱讀頁的深色 / 淺色切換是同一個設定
export default function ThemeSetting() {
  const theme = useTheme();
  return (
    <div role="radiogroup" aria-label="網站色系" className="grid grid-cols-2 gap-3">
      {OPTIONS.map((o) => {
        const active = theme === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(o.value)}
            className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
              active
                ? "border-[#b8913f] bg-[#fbf5e8] ring-1 ring-[#b8913f] dark:bg-[#2a2418]"
                : "border-stone-200 hover:border-stone-300 dark:border-stone-700 dark:hover:border-stone-500"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-10 w-10 shrink-0 rounded-md border ${
                o.value === "light" ? "border-stone-300 bg-white" : "border-stone-600 bg-stone-900"
              }`}
            >
              <span className={`m-2 block h-1.5 rounded ${o.value === "light" ? "bg-stone-800" : "bg-stone-200"}`} />
              <span className={`mx-2 block h-1.5 w-4 rounded ${o.value === "light" ? "bg-stone-400" : "bg-stone-500"}`} />
            </span>
            <span>
              <span className="block font-semibold text-stone-900 dark:text-stone-100">{o.label}</span>
              <span className="block text-xs text-stone-500 dark:text-stone-400">{o.hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
