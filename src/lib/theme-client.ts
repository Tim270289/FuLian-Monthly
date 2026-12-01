"use client";

import { useSyncExternalStore } from "react";
import { READER_THEME_ATTRIBUTE, READER_THEME_STORAGE_KEY } from "@/lib/reader-theme";

// 全站色系的狀態：存在 <html data-reader-theme> 與 localStorage；
// 根版面的內聯腳本會在畫面繪製前套用上次的選擇（見 READER_THEME_SCRIPT）
const EVENT = "reader-theme-change";

export type Theme = "light" | "dark";

const subscribe = (callback: () => void) => {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
};
const getSnapshot = (): Theme =>
  document.documentElement.getAttribute(READER_THEME_ATTRIBUTE) === "dark" ? "dark" : "light";
const getServerSnapshot = (): Theme => "light";

export const useTheme = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export function setTheme(theme: Theme) {
  if (theme === "dark") document.documentElement.setAttribute(READER_THEME_ATTRIBUTE, "dark");
  else document.documentElement.removeAttribute(READER_THEME_ATTRIBUTE);
  try {
    localStorage.setItem(READER_THEME_STORAGE_KEY, theme);
  } catch {
    // 無痕模式等無法儲存時，只套用本次
  }
  window.dispatchEvent(new Event(EVENT));
}
