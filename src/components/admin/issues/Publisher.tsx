"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { publishIssue, uploadIssueImage } from "@/app/admin/issues/actions";
import { buildFontCss, capturePage, dataUrlToFile, inlineImages, makeCover, makeOgImage } from "@/magazine/capture";
import type { RenderedPage } from "@/magazine/render";
import { PAGE_W } from "@/magazine/theme";
import { primaryButton } from "../ui";

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50)));

/** 發布：把每一頁在畫面外以原尺寸畫出來 → 轉成 JPEG → 上傳 → 存網址 */
export default function Publisher({ issueId, pages, disabled, published }: { issueId: string; pages: RenderedPage[]; disabled?: string; published: boolean }) {
  const [progress, setProgress] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(dataUrl: string, name: string) {
    const fd = new FormData();
    fd.set("issueId", issueId);
    fd.set("file", dataUrlToFile(dataUrl, name));
    const result = await uploadIssueImage(fd);
    if (result.error || !result.url) throw new Error(result.error ?? "上傳失敗");
    return result.url;
  }

  async function run() {
    if (disabled) return alert(disabled);
    // 轉圖用的瀏覽器功能在 Safari 上有字型與圖片的相容問題
    const ua = navigator.userAgent;
    if (/Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua) && !confirm("建議用 Chrome 發布，Safari 轉出的頁面可能缺字或缺圖。仍要繼續嗎？")) return;
    if (!confirm(published ? "更新發布？讀者會看到新版本。" : "確定發布？首頁會出現這一期。")) return;
    setError(null);
    setMounted(true);
    try {
      setProgress("準備頁面…");
      await nextFrame();
      await document.fonts.ready;
      const nodes = [...document.querySelectorAll<HTMLElement>("[data-capture-page]")];
      setProgress("載入圖片…");
      const failed = (await Promise.all(nodes.map(inlineImages))).map((n, i) => (n ? `第 ${i + 1} 頁 ${n} 張` : "")).filter(Boolean);
      if (failed.length && !confirm(`有圖片載入失敗：${failed.join("、")}。\n這些圖片在發布的頁面上會是空白。\n\n按「取消」停止發布（建議重新整理後再試，或到該頁重新上傳圖片）；按「確定」仍然發布。`)) {
        throw new Error(`已停止發布：${failed.join("、")}的圖片載入失敗`);
      }
      setProgress("準備字型…");
      const fontCss = await buildFontCss(nodes.map((n) => n.innerText).join(""));
      const urls: string[] = [];
      let first = "";
      for (let i = 0; i < nodes.length; i++) {
        setProgress(`轉換並上傳第 ${i + 1} / ${nodes.length} 頁…`);
        const dataUrl = await capturePage(nodes[i], fontCss);
        if (i === 0) first = dataUrl;
        urls.push(await upload(dataUrl, `${String(i + 1).padStart(2, "0")}.jpg`));
      }
      setProgress("產生封面與分享圖…");
      const cover = await upload(await makeCover(first), "cover.jpg");
      const og = await upload(await makeOgImage(first), "og.jpg");
      const result = await publishIssue(issueId, { pages: urls, cover, og });
      if (result.error) throw new Error(result.error);
      setProgress(null);
      alert("發布完成！");
    } catch (e) {
      setError(e instanceof Error ? e.message : "發布失敗");
      setProgress(null);
    }
    setMounted(false);
  }

  return (
    <>
      <button type="button" onClick={run} disabled={!!progress} className={primaryButton}>
        {progress ?? (published ? "更新發布" : "發布")}
      </button>
      {error && <span className="text-sm text-red-600">{error}</span>}
      {mounted &&
        createPortal(
          // 畫面外以原尺寸排版，轉圖用
          <div aria-hidden className="pointer-events-none fixed top-0" style={{ left: -PAGE_W - 200 }}>
            {pages.map((p) => (
              <div key={p.key} data-capture-page>
                {p.node}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
