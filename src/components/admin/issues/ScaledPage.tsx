import type { ReactNode } from "react";
import { PAGE_H, PAGE_W } from "@/magazine/theme";

/** 把 1600×2133 的月刊頁縮小顯示；contain: strict 讓裡面的排版不影響整個畫面，重畫比較快 */
export default function ScaledPage({ width, children }: { width: number; children: ReactNode }) {
  const scale = width / PAGE_W;
  return (
    <div className="relative overflow-hidden bg-white shadow ring-1 ring-stone-200 dark:ring-stone-700" style={{ width, height: PAGE_H * scale, contain: "strict" }}>
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
