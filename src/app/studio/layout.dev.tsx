import type { ReactNode } from "react";

// 月刊產生器版面：載入月刊用的中文字型（display=block 讓截圖時一定等字型載完）
export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Serif+TC:wght@400;700;900&display=block"
        precedence="default"
      />
      {/* 全站的浮動分享按鈕在產生器裡不需要 */}
      <style>{"[data-share-button]{display:none!important}"}</style>
      {children}
    </>
  );
}
