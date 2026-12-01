import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    cacheComponents: true,
    partialPrefetching: true,
    // 月刊產生器（src/app/studio）的檔案都叫 page.dev.tsx / route.dev.ts：
    // 只有 npm run dev 時才認得，正式網站 build 時整個被排除，讀者打不開
    pageExtensions: isDev ? ["dev.tsx", "dev.ts", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
    // 線上月刊的封面與頁面圖片放在 Vercel Blob
    images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }] },
    // 後台上傳會員照片：瀏覽器端已縮到 3.8MB 以內，Vercel 的請求上限是 4.5MB
    experimental: { serverActions: { bodySizeLimit: "4mb" } },
    // 正式 build 不檢查開發伺服器產生的型別（.next/dev 裡多了產生器的路由，會跟正式路由對不上）
    typescript: isDev ? undefined : { tsconfigPath: "tsconfig.build.json" },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}
