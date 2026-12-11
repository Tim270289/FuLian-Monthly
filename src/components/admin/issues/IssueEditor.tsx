"use client";

import Link from "next/link";
import { memo, useDeferredValue, useMemo, useOptimistic, useState, useTransition, type ReactNode } from "react";
import { addPage, deleteIssue, deletePage, movePage, reorderPage, savePage, unpublishIssue, updateIssueMeta, uploadIssueImage, type Result } from "@/app/admin/issues/actions";
import { MODULES, moduleLabel, movePageBefore, type IssuePage, type OnlineIssue } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { packPage, unpackPage, type PageTransfer } from "@/lib/page-transfer";
import { renderIssuePages, type RenderedPage } from "@/magazine/render";
import { cardClass, inputClass, primaryButton, secondaryButton } from "../ui";
import { BackCoverEditor, CoverEditor, DynamicsEditor, EventsEditor, GraduatesEditor, LeadershipEditor, RenewalsEditor, StoriesEditor, TalksEditor, TrainingEditor } from "./ModuleEditors";
import { HighlightsEditor, ImageEditor, RosterEditor } from "./PageEditors";
import Publisher from "./Publisher";
import FlowGuide from "./FlowGuide";
import ScaledPage from "./ScaledPage";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;

type Props = { issue: OnlineIssue; members: Member[]; chains: string[]; colors: Record<string, string> };

export default function IssueEditor({ issue, members, chains, colors }: Props) {
  const [selected, setSelected] = useState(issue.pages[0]?.id ?? "");
  const [drafts, setDrafts] = useState<Record<string, IssuePage>>({});
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // 拖曳排序：放開後清單馬上換成新順序，伺服器存好後以伺服器為準
  const [pages, applyMove] = useOptimistic(issue.pages, (list, m: { pageId: string; beforeId: string | null }) => movePageBefore(list, m.pageId, m.beforeId));
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean } | null>(null);

  const ctx = useMemo(() => ({ members, chains, colors, credits: issue.credits }), [members, chains, colors, issue.credits]);
  // 編輯用：未儲存的修改也套上去
  const draftPages = useMemo(() => pages.map((p) => drafts[p.id] ?? p), [pages, drafts]);
  // 預覽用「延後」的版本：打字時輸入框先反應，預覽（整本十幾頁）在空檔再更新，不會卡住打字
  const deferredDrafts = useDeferredValue(drafts);
  const previewPages = useMemo(() => pages.map((p) => deferredDrafts[p.id] ?? p), [pages, deferredDrafts]);
  const rendered = useMemo(() => renderIssuePages(previewPages, ctx), [previewPages, ctx]);
  const savedRendered = useMemo(() => renderIssuePages(issue.pages, ctx), [issue.pages, ctx]);
  // 右邊編輯區＋大預覽用「延後」的選取：點左邊時清單先變色，右邊隨後換頁，不會卡住點擊
  const shownId = useDeferredValue(selected);
  const switching = shownId !== selected;
  const page = draftPages.find((p) => p.id === shownId);
  const dirty = Object.keys(drafts).length > 0;

  const run = (task: () => Promise<Result | void>) =>
    start(async () => {
      setError(null);
      const result = await task().catch((e: Error) => ({ error: e.message }));
      if (result && "error" in result && result.error) setError(result.error);
    });

  /** 放開拖曳：移到目標頁的前面或後面 */
  const drop = (targetId: string, after: boolean) => {
    const pageId = dragId;
    setDragId(null);
    setDropAt(null);
    if (!pageId || pageId === targetId) return;
    const ids = pages.map((p) => p.id);
    const beforeId = after ? (ids[ids.indexOf(targetId) + 1] ?? null) : targetId;
    if (beforeId === pageId) return;
    start(async () => {
      applyMove({ pageId, beforeId });
      setError(null);
      const result = await reorderPage(issue.id, pageId, beforeId).catch((e: Error) => ({ error: e.message }));
      if (result.error) setError(result.error);
    });
  };

  const change = (p: IssuePage) => setDrafts((d) => ({ ...d, [p.id]: p }));
  const save = () =>
    run(async () => {
      for (const p of Object.values(drafts)) {
        const result = await savePage(issue.id, p);
        if (result.error) return result;
      }
      setDrafts({});
    });

  const editorProps = { members, chains, issueId: issue.id };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">{issue.title}</h1>
        <span className={`rounded-full px-2 py-0.5 text-xs ${issue.published ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"}`}>
          {issue.published ? "已發布" : "草稿"}
        </span>
        <span className="flex-1" />
        {issue.published && (
          <>
            <Link href={`/issues/${issue.id}`} target="_blank" className={secondaryButton}>
              前台查看
            </Link>
            <button type="button" className={secondaryButton} onClick={() => confirm("取消發布？首頁會移除這一期。") && run(() => unpublishIssue(issue.id))}>
              取消發布
            </button>
          </>
        )}
        <Publisher issueId={issue.id} pages={savedRendered} published={!!issue.published} disabled={dirty ? "還有未儲存的修改，請先儲存" : undefined} />
      </div>
      {issue.published && <p className="-mt-4 text-xs text-stone-500">修改內容後要按「更新發布」，讀者才會看到新版本。</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* 左：頁面清單 */}
        <aside className="space-y-3">
          <p className="text-xs text-stone-500">按住左邊的 ⠿ 拖曳可以調整順序（手機用 ↑↓）。</p>
          <ol className={`space-y-2 ${pending ? "opacity-80" : ""}`} onDragEnd={() => (setDragId(null), setDropAt(null))}>
            {draftPages.map((p, i) => {
              const thumbs = rendered.filter((r) => r.sourceIds.includes(p.id));
              const line = dropAt?.id === p.id && dragId !== p.id ? (dropAt.after ? "after:absolute after:inset-x-0 after:-bottom-[5px] after:h-[3px] after:rounded after:bg-[#b8913f]" : "before:absolute before:inset-x-0 before:-top-[5px] before:h-[3px] before:rounded before:bg-[#b8913f]") : "";
              return (
                <li
                  key={p.id}
                  // 點卡片任何地方都選這一頁（按鈕自己的動作除外）
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest("[data-action]")) setSelected(p.id);
                  }}
                  onDragOver={(e) => {
                    if (!dragId) return;
                    e.preventDefault();
                    const r = e.currentTarget.getBoundingClientRect();
                    const after = e.clientY > r.top + r.height / 2;
                    if (dropAt?.id !== p.id || dropAt.after !== after) setDropAt({ id: p.id, after });
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const r = e.currentTarget.getBoundingClientRect();
                    drop(p.id, e.clientY > r.top + r.height / 2);
                  }}
                  className={`relative flex cursor-pointer gap-3 rounded-lg p-2 ring-1 transition ${p.id === selected ? "bg-[#fbf5e8] ring-[#b8913f] dark:bg-[#2a2418]" : "bg-white ring-stone-200 dark:bg-stone-900 dark:ring-stone-800"} ${p.hidden ? "opacity-50" : ""} ${dragId === p.id ? "opacity-40" : ""} ${line}`}
                >
                  {/* 只有按住 ⠿ 才拖曳，避免點擊時手微動被當成拖曳 */}
                  <span
                    draggable
                    onDragStart={(e) => {
                      setDragId(p.id);
                      e.dataTransfer.effectAllowed = "move";
                      const card = e.currentTarget.closest("li");
                      if (card) e.dataTransfer.setDragImage(card, 20, 20);
                    }}
                    className="-my-2 -ml-2 flex w-6 shrink-0 cursor-grab select-none items-center justify-center rounded-l-lg text-lg text-stone-400 hover:bg-stone-100 hover:text-stone-600 active:cursor-grabbing dark:hover:bg-stone-800"
                    title="按住拖曳調整順序"
                    aria-hidden
                  >
                    ⠿
                  </span>
                  <button type="button" onClick={() => setSelected(p.id)} className="shrink-0" aria-label={`編輯第 ${i + 1} 項`}>
                    {thumbs[0] ? <Thumb node={thumbs[0].node} /> : <div className="flex h-[85px] w-16 items-center justify-center bg-stone-100 text-[10px] text-stone-400">已隱藏</div>}
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <button type="button" onClick={() => setSelected(p.id)} className="text-left text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {moduleLabel(p.module)}
                      {thumbs.length > 1 && <span className="ml-1 font-normal text-stone-500">×{thumbs.length} 頁</span>}
                      {drafts[p.id] && <span className="ml-1 text-xs font-normal text-amber-600">未儲存</span>}
                    </button>
                    <div data-action className="mt-auto flex flex-wrap gap-1 pt-1">
                      <button type="button" className={small} disabled={i === 0} onClick={() => run(() => movePage(issue.id, p.id, -1))}>↑</button>
                      <button type="button" className={small} disabled={i === draftPages.length - 1} onClick={() => run(() => movePage(issue.id, p.id, 1))}>↓</button>
                      <button type="button" className={small} onClick={() => run(() => savePage(issue.id, { ...p, hidden: !p.hidden }))}>{p.hidden ? "顯示" : "隱藏"}</button>
                      <button type="button" className={`${small} text-red-600`} onClick={() => confirm(`刪除「${moduleLabel(p.module)}」這一頁？`) && run(() => deletePage(issue.id, p.id))}>
                        刪除
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className={cardClass}>
            <p className="mb-2 text-sm font-semibold text-stone-800 dark:text-stone-200">新增頁面</p>
            <div className="space-y-1.5">
              {MODULES.map((m) => (
                <button key={m.key} type="button" title={m.desc} onClick={() => run(() => addPage(issue.id, m.key))} className={`${secondaryButton} block w-full text-left`}>
                  ＋ {m.label}
                  <span className="block text-xs text-stone-500">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <MetaEditor issue={issue} />
          {!issue.published && (
            <button type="button" className={`${small} text-red-600`} onClick={() => confirm(`刪除整期「${issue.title}」？無法復原。`) && run(() => deleteIssue(issue.id))}>
              刪除這一期
            </button>
          )}
        </aside>

        {/* 右：編輯＋預覽 */}
        {page ? (
          <section className={`grid gap-6 transition-opacity xl:grid-cols-[minmax(320px,420px)_1fr] ${switching ? "opacity-50" : ""}`}>
            <div className={`${cardClass} h-fit space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">{moduleLabel(page.module)}</h2>
                <div className="flex gap-2">
                  <CopyPaste page={page} onPaste={change} members={members} issueId={issue.id} />
                  {drafts[page.id] && (
                    <button type="button" className={secondaryButton} onClick={() =>
                        setDrafts((d) => {
                          const next = { ...d };
                          delete next[page.id];
                          return next;
                        })
                      }>
                      還原
                    </button>
                  )}
                  <button type="button" disabled={!dirty || pending} onClick={save} className={primaryButton}>
                    {pending ? "儲存中…" : "儲存"}
                  </button>
                </div>
              </div>
              {page.module === "image" && <ImageEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "highlights" && <HighlightsEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "roster" && <RosterEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "cover" && <CoverEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "backcover" && <BackCoverEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "graduates" && <GraduatesEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "renewals" && <RenewalsEditor page={page} onChange={change} {...editorProps} />}
              {(page.module === "graduates" || page.module === "renewals") && <FlowGuide pages={draftPages} selectedId={page.id} />}
              {page.module === "leadership" && <LeadershipEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "stories" && <StoriesEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "dynamics" && <DynamicsEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "training" && <TrainingEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "talks" && <TalksEditor page={page} onChange={change} {...editorProps} />}
              {page.module === "events" && <EventsEditor page={page} onChange={change} {...editorProps} />}
            </div>
            <div className="space-y-4">
              {rendered
                .filter((r) => r.sourceIds.includes(page.id))
                .map((r) => (
                  <figure key={r.key}>
                    <figcaption className="mb-1 text-xs text-stone-500">
                      第 {rendered.indexOf(r) + 1} 頁・{r.label}
                    </figcaption>
                    <ScaledPage width={520}>{r.node}</ScaledPage>
                  </figure>
                ))}
              {page.hidden && <p className="text-sm text-stone-500">這一頁已隱藏，不會出現在月刊裡。</p>}
            </div>
          </section>
        ) : (
          <p className="text-stone-500">左邊選一頁開始編輯，或新增頁面。</p>
        )}
      </div>

      <WholePreview rendered={rendered} onSelect={setSelected} />
    </div>
  );
}

function MetaEditor({ issue }: { issue: OnlineIssue }) {
  const [title, setTitle] = useState(issue.title);
  const [summary, setSummary] = useState(issue.summary ?? "");
  const [credits, setCredits] = useState(issue.credits.map((c) => [c.role, c.name, c.note ?? ""].join("｜")).join("\n"));
  const [state, setState] = useState<string | null>(null);
  return (
    <details className={cardClass}>
      <summary className="cursor-pointer text-sm font-semibold text-stone-800 dark:text-stone-200">刊名・簡介・製作團隊</summary>
      <div className="mt-3 space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs text-stone-500">刊名</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-stone-500">首頁簡介（選填）</span>
          <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-stone-500">製作團隊，一行一位：職稱｜姓名｜說明</span>
          <textarea rows={3} value={credits} onChange={(e) => setCredits(e.target.value)} className={inputClass} />
        </label>
        <button
          type="button"
          className={primaryButton}
          onClick={async () => {
            setState("儲存中…");
            const result = await updateIssueMeta(issue.id, {
              title,
              summary,
              credits: credits
                .split("\n")
                .map((line) => line.split(/[｜|]/).map((s) => s.trim()))
                .map(([role = "", name = "", note]) => ({ role, name, note: note || undefined })),
            });
            setState(result.error ?? "已儲存");
          }}
        >
          儲存
        </button>
        {state && <span className="ml-2 text-xs text-stone-500">{state}</span>}
      </div>
    </details>
  );
}

/** 複製／貼上這一頁的內容（JSON）：把測試版做好的頁面搬到正式版（會員用姓名對回、圖片重新上傳），貼上後按儲存才會存 */
function CopyPaste({ page, onPaste, members, issueId }: { page: IssuePage; onPaste: (p: IssuePage) => void; members: Member[]; issueId: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  const flash = (m: string, ms = 2500) => {
    setMsg(m);
    setTimeout(() => setMsg(null), ms);
  };
  async function copy() {
    // 帶模組種類與內容，再加上會員姓名（貼上時用姓名對回會員）與本機圖片本身
    flash("複製中…", 60000);
    const text = JSON.stringify(await packPage(page, members));
    try {
      await navigator.clipboard.writeText(text);
      flash("已複製（含會員與圖片）");
    } catch {
      flash("");
      prompt("請手動複製下面的內容：", text);
    }
  }
  async function paste() {
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch {
      /* 瀏覽器不給讀剪貼簿時改用輸入框 */
    }
    if (!text.includes("fulianPage")) text = prompt("貼上從另一個網站「複製這頁內容」的文字：") ?? "";
    if (!text) return;
    let parsed: PageTransfer;
    try {
      parsed = JSON.parse(text) as PageTransfer;
      if (!parsed.fulianPage || typeof parsed.module !== "string") throw new Error();
    } catch {
      return alert("看不懂貼上的內容，請重新在另一邊按「複製這頁內容」");
    }
    if (parsed.module !== page.module) return alert(`複製的是「${moduleLabel(parsed.module as IssuePage["module"])}」，跟這一頁「${moduleLabel(page.module)}」不同，請到同一種頁面貼上`);
    if (!confirm("用貼上的內容取代這一頁？（按儲存後才會存起來）")) return;
    const n = Object.keys(parsed.images ?? {}).length;
    flash(n ? `上傳 ${n} 張圖片中…` : "貼上中…", 120000);
    const upload = async (file: File) => {
      const fd = new FormData();
      fd.set("issueId", issueId);
      fd.set("file", file);
      const r = await uploadIssueImage(fd);
      return r.url ?? null;
    };
    const { page: next, missingNames, failedImages } = await unpackPage(parsed, page, members, upload);
    onPaste(next);
    flash("已貼上，記得按儲存", 4000);
    const notes = [
      missingNames.length ? `這邊的會員名單找不到：${missingNames.join("、")}（已留空，請手動選）` : "",
      failedImages ? `${failedImages} 張圖片上傳失敗，請手動重新上傳` : "",
    ].filter(Boolean);
    if (notes.length) alert(notes.join("\n"));
  }
  return (
    <>
      {msg && <span className="self-center text-xs text-emerald-600">{msg}</span>}
      <button type="button" className={small} onClick={copy} title="複製這一頁的內容，可以貼到另一個網站（例如測試版 → 正式版）">
        複製這頁內容
      </button>
      <button type="button" className={small} onClick={paste} title="貼上從另一個網站複製的這種頁面內容">
        貼上內容
      </button>
    </>
  );
}

/** 左邊清單的縮圖：內容沒變就不重畫（點選其他頁時不用重新排版） */
const Thumb = memo(function Thumb({ node }: { node: ReactNode }) {
  return <ScaledPage width={64}>{node}</ScaledPage>;
});

/** 整本預覽：只在內容改變時重畫；捲到畫面外的頁面瀏覽器先不畫（content-visibility） */
const WholePreview = memo(function WholePreview({ rendered, onSelect }: { rendered: RenderedPage[]; onSelect: (id: string) => void }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-stone-900 dark:text-stone-100">整本預覽（共 {rendered.length} 頁）</h2>
      <div className="flex flex-wrap gap-3">
        {rendered.map((r, i) => (
          <button key={r.key} type="button" onClick={() => onSelect(r.sourceId)} className="text-left" style={{ contentVisibility: "auto", containIntrinsicSize: "150px 220px" }}>
            <ScaledPage width={150}>{r.node}</ScaledPage>
            <span className="mt-1 block text-[11px] text-stone-500">
              {i + 1}・{r.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
});
