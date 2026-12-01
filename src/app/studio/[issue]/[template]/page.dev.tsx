import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PAGE_H, PAGE_W } from "@/studio/components";
import { TEMPLATES, readPage, type HighlightsData, type TemplateName } from "@/studio/data";
import Highlights from "@/studio/templates/Highlights";

export const metadata: Metadata = { title: "月刊產生器", robots: { index: false } };

type Props = {
  params: Promise<{ issue: string; template: string }>;
  searchParams: Promise<{ export?: string }>;
};

async function StudioPage({ params, searchParams }: Props) {
  const { issue, template } = await params;
  const exporting = (await searchParams).export === "1";
  if (!(template in TEMPLATES)) notFound();
  const name = template as TemplateName;

  const data = await readPage<HighlightsData>(issue, name);
  if (!data) notFound();

  const page = <Highlights issue={issue} data={data} />;

  // 匯出模式：只有頁面本身，給 npm run studio:export 截圖
  if (exporting)
    return (
      <div style={{ width: PAGE_W, height: PAGE_H }}>
        {/* 藏起 Next.js 開發提示，免得被截進圖片 */}
        <style>{"nextjs-portal{display:none!important}"}</style>
        {page}
      </div>
    );

  return (
    <div className="min-h-screen bg-stone-800 px-6 py-5 text-stone-100">
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <a href="/studio" className="text-stone-300 hover:text-white">
          ← 所有期別
        </a>
        <strong className="text-base">
          {issue}・{TEMPLATES[name]}
        </strong>
        <span className="text-stone-400">
          編輯 <code className="text-amber-200">studio/{issue}/{name}.json</code>，存檔後重新整理
        </span>
        <span className="text-stone-400">
          匯出圖片 <code className="text-amber-200">npm run studio:export -- {issue}</code>
        </span>
      </div>
      <div className="flex items-start gap-6">
        <figure>
          <figcaption className="mb-2 text-xs text-stone-400">產生的頁面</figcaption>
          <div style={{ zoom: 0.45 }}>{page}</div>
        </figure>
        {data.original && (
          <figure>
            <figcaption className="mb-2 text-xs text-stone-400">對照原稿 {data.original}</figcaption>
            <div style={{ zoom: 0.45 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 對照用原稿 */}
              <img src={data.original} alt="原稿" width={PAGE_W} height={PAGE_H} />
            </div>
          </figure>
        )}
      </div>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <StudioPage {...props} />
    </Suspense>
  );
}
