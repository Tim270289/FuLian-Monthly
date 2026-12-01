"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  addChain,
  deleteChain,
  moveChain,
  renameChain,
  setChainColor,
  type Result,
} from "@/app/admin/members/actions";
import { inputClass, primaryButton, secondaryButton } from "./ui";

// 產業鏈清單：新增、改名、調整順序（月刊名冊頁照這個順序排）、刪除
const small = `${secondaryButton} !px-2 !py-0.5 !text-xs`;

/** 顏色選擇器：拖動時先即時預覽，停下來 0.6 秒才存檔 */
function ColorPicker({ chain, color, onSave }: { chain: string; color: string; onSave: (color: string) => void }) {
  const [value, setValue] = useState(color);
  const latest = useRef(onSave);
  useEffect(() => {
    latest.current = onSave;
  });
  useEffect(() => {
    if (value === color) return;
    const timer = setTimeout(() => latest.current(value), 600);
    return () => clearTimeout(timer);
  }, [value, color]);
  return (
    <input
      type="color"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      aria-label={`${chain} 的顏色`}
      title="設定這個產業鏈的顏色"
      className="h-6 w-6 shrink-0 cursor-pointer rounded border border-stone-300 bg-transparent p-0 dark:border-stone-600"
    />
  );
}

export default function ChainManager({
  chains,
  counts,
  colors,
}: {
  chains: string[];
  counts: Record<string, number>;
  colors: Record<string, string>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const run = (task: () => Promise<Result>) =>
    start(async () => {
      setError(null);
      const result = await task().catch((e: Error) => ({ error: e.message }));
      if (result.error) setError(result.error);
    });

  return (
    <div className={pending ? "opacity-70" : undefined}>
      <ul className="divide-y divide-stone-200 dark:divide-stone-800">
        {chains.map((c, i) => (
          <li key={c} className="py-2.5">
            <p className="flex items-center gap-2 text-stone-800 dark:text-stone-200">
              <ColorPicker key={colors[c]} chain={c} color={colors[c]} onSave={(color) => run(() => setChainColor(c, color))} />
              {c}
              <span className="ml-2 text-xs text-stone-500">
                {counts[c] ?? 0} 位
              </span>
            </p>
            <div className="mt-1.5 flex gap-1.5">
              <button
                type="button"
                aria-label="往上移"
                disabled={i === 0}
                onClick={() => run(() => moveChain(c, -1))}
                className={small}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="往下移"
                disabled={i === chains.length - 1}
                onClick={() => run(() => moveChain(c, 1))}
                className={small}
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => {
                  const to = prompt("產業鏈新名稱", c);
                  if (to && to !== c) run(() => renameChain(c, to));
                }}
                className={small}
              >
                改名
              </button>
              <button
                type="button"
                disabled={(counts[c] ?? 0) > 0}
                title={
                  (counts[c] ?? 0) > 0
                    ? "還有會員在這個產業鏈，不能刪除"
                    : undefined
                }
                onClick={() =>
                  confirm(`確定刪除產業鏈「${c}」？`) &&
                  run(() => deleteChain(c))
                }
                className={`${small} text-red-600 dark:text-red-400`}
              >
                刪除
              </button>
            </div>
          </li>
        ))}
      </ul>
      <form
        ref={formRef}
        action={(fd) =>
          run(async () => {
            const result = await addChain(fd);
            if (!result.error) formRef.current?.reset();
            return result;
          })
        }
        className="mt-3 flex gap-2"
      >
        <input
          name="chain"
          required
          maxLength={20}
          placeholder="新增產業鏈，例如 金融保險"
          className={inputClass}
        />
        <button type="submit" className={`${primaryButton} shrink-0`}>
          新增
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
