// 後台共用樣式
export const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none focus:border-[#b8913f] focus:ring-1 focus:ring-[#b8913f] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100";
export const primaryButton =
  "rounded-md bg-[#1b2a4e] px-4 py-2 text-sm font-semibold text-[#f3d9a4] transition hover:bg-[#22346a] disabled:opacity-60";
export const secondaryButton =
  "rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-100 disabled:opacity-50 dark:border-stone-600 dark:text-stone-200 dark:hover:bg-stone-800";
export const cardClass = "rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-200 dark:bg-stone-900 dark:ring-stone-800";
/** 棋盤格底，看得出去背照的透明區域 */
export const checkerStyle = {
  backgroundColor: "#eef0f3",
  backgroundImage: "conic-gradient(#dfe3e8 25%, transparent 0 50%, #dfe3e8 0 75%, transparent 0)",
  backgroundSize: "16px 16px",
} as const;
