"use client";

// 發布時在瀏覽器裡把月刊頁面轉成圖片
// 中文字型很大，只向 Google Fonts 要「頁面上用到的字」的子集，轉圖時直接內嵌，速度快又不缺字
import { toJpeg } from "html-to-image";
import { PAGE_H, PAGE_W } from "./theme";

const FAMILIES = "family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Serif+TC:wght@400;700;900";

async function toDataUrl(url: string) {
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/** 產生內嵌字型的 CSS：只含 text 裡出現的字 */
export async function buildFontCss(text: string): Promise<string> {
  const chars = [...new Set([...text.replace(/\s/g, ""), ..."0123456789（）．・"])].join("");
  const css = await (await fetch(`https://fonts.googleapis.com/css2?${FAMILIES}&display=block&text=${encodeURIComponent(chars)}`)).text();
  const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]))];
  const data = await Promise.all(urls.map(toDataUrl));
  let out = css;
  urls.forEach((u, i) => (out = out.split(u).join(data[i])));
  // 罕用字補字（例如「𩢴」）
  const rare = await toDataUrl("/fonts/rare-cjk.woff2");
  return `${out}\n@font-face{font-family:"FuLian Rare";src:url(${rare}) format("woff2");unicode-range:U+298B4;}`;
}

/**
 * 轉圖前先把頁面上所有圖片換成內嵌資料並等它解碼完成，避免轉出來的頁面缺圖
 * （畫面外的圖片可能還沒載入、Safari 第一次轉圖常漏圖）。回傳載入失敗的圖片數。
 */
export async function inlineImages(root: HTMLElement): Promise<number> {
  const imgs = [...root.querySelectorAll("img")];
  const cache = new Map<string, Promise<string>>();
  let failed = 0;
  await Promise.all(
    imgs.map(async (img) => {
      const src = img.currentSrc || img.src;
      if (!src || src.startsWith("data:")) return;
      try {
        if (!cache.has(src)) cache.set(src, toDataUrl(src));
        img.loading = "eager";
        img.src = await cache.get(src)!;
        await img.decode();
      } catch {
        failed++;
      }
    }),
  );
  return failed;
}

const isSafari = () => /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);

export async function capturePage(node: HTMLElement, fontEmbedCSS: string) {
  const options = { width: PAGE_W, height: PAGE_H, pixelRatio: 1, quality: 0.9, backgroundColor: "#ffffff", fontEmbedCSS, cacheBust: false };
  // Safari 第一次畫常缺圖，先暖身一次
  if (isSafari()) await toJpeg(node, options);
  return toJpeg(node, options);
}

export function dataUrlToFile(dataUrl: string, name: string) {
  const [head, body] = dataUrl.split(",");
  const type = head.match(/data:([^;]+)/)?.[1] ?? "image/jpeg";
  const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return new File([bytes], name, { type });
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** 首頁卡片用的封面縮圖（寬 600） */
export async function makeCover(pageDataUrl: string) {
  const img = await loadImage(pageDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = Math.round((img.height / img.width) * 600);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** 分享到 LINE / Facebook 的預覽圖（1200×630）：模糊放大的封面當背景，中間放完整封面（跟 scripts/og-image.mjs 一樣） */
export async function makeOgImage(pageDataUrl: string) {
  const cover = await loadImage(pageDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d")!;
  const bgScale = 1200 / cover.width;
  ctx.filter = "blur(24px)";
  ctx.drawImage(cover, 0, (630 - cover.height * bgScale) / 2, 1200, cover.height * bgScale);
  ctx.filter = "none";
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = "#132433";
  ctx.fillRect(0, 0, 1200, 630);
  ctx.globalAlpha = 1;
  const h = 570;
  const w = (cover.width / cover.height) * h;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 30;
  ctx.drawImage(cover, (1200 - w) / 2, 30, w, h);
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** 圖片頁上傳前：縮到寬 1600 以內並轉成 JPEG，避免檔案太大 */
export async function prepareUpload(file: File) {
  const img = await loadImage(URL.createObjectURL(file));
  const scale = Math.min(1, PAGE_W / img.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return dataUrlToFile(canvas.toDataURL("image/jpeg", 0.9), "page.jpg");
}
