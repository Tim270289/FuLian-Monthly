// 模組：教育培訓回顧（整頁）：每週一塊，左邊 WEEK 編號，右邊主題、三個重點、成功案例
import { withCommas, type TrainingData } from "@/lib/issue-types";
import { NAVY, PageFrame, PageHeader, Pill, SERIF, goldText } from "../theme";

const RED = "#c62828";
const GOLD = "#c9a06a";

export default function TrainingPage({ data, pageNumber }: { data: TrainingData; pageNumber?: number }) {
  const weeks = data.weeks.slice(0, 5);
  // 週數少時每塊高一點；五週時縮小字
  const compact = weeks.length >= 5;
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title} />
      <div className="absolute inset-x-0 top-[300px]">
        <Pill text={data.label} />
      </div>
      <div className="absolute inset-x-[90px] flex flex-col justify-evenly" style={{ top: 420, bottom: data.footer ? 330 : 230 }}>
        {weeks.length === 0 && <p className="text-center text-[44px] text-stone-400">請在左側新增每週內容</p>}
        {weeks.map((w, i) => (
          <div key={i} className="flex overflow-hidden rounded-[28px] bg-white" style={{ boxShadow: "0 6px 18px rgba(29,42,75,.12)", border: `2px solid ${GOLD}` }}>
            {/* 左：WEEK 編號（深藍斜角） */}
            <div className="relative flex w-[230px] shrink-0 flex-col items-center justify-center text-center" style={{ background: NAVY, fontFamily: SERIF }}>
              <div className="text-[26px] font-bold tracking-[0.3em]" style={{ color: GOLD, paddingLeft: "0.3em" }}>
                WEEK
              </div>
              <div className="text-[96px] font-bold leading-none" style={goldText}>
                {String(i + 1).padStart(2, "0")}
              </div>
              {w.date && <div className="mt-[8px] text-[24px] tracking-[0.08em] text-white/85">{w.date}</div>}
            </div>
            {/* 右：主題、重點、案例 */}
            <div className="min-w-0 flex-1 px-[44px]" style={{ paddingTop: compact ? 22 : 34, paddingBottom: compact ? 22 : 34 }}>
              <div className="whitespace-nowrap font-black tracking-[0.04em]" style={{ fontFamily: SERIF, color: NAVY, fontSize: fit(w.theme, compact ? 42 : 50) }}>
                {w.theme || "（請填本週主題）"}
              </div>
              <div className="mt-[16px] flex flex-wrap gap-x-[30px] gap-y-[6px]" style={{ fontFamily: SERIF, color: RED, fontSize: compact ? 28 : 32, fontWeight: 700, letterSpacing: "0.12em" }}>
                {w.points.filter((p) => p.trim()).map((p, j) => (
                  <span key={j} className="whitespace-nowrap">
                    ▲ {p}
                  </span>
                ))}
              </div>
              {w.case.trim() && (
                <div className="mt-[18px] flex items-center gap-[16px] rounded-[12px] px-[22px] py-[10px]" style={{ background: "#f6efe2", borderLeft: `8px solid ${GOLD}` }}>
                  <span className="shrink-0 rounded-full px-[16px] py-[2px] text-[22px] font-bold tracking-[0.12em] text-white" style={{ background: NAVY }}>
                    成功案例
                  </span>
                  <span className="truncate text-[27px] font-bold tracking-[0.04em]" style={{ color: NAVY }}>
                    {withCommas(w.case)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {data.footer && (
        <div className="absolute inset-x-0 text-center" style={{ top: 1840, fontFamily: SERIF }}>
          <span className="text-[64px] font-black tracking-[0.2em]" style={{ color: NAVY, paddingLeft: "0.2em" }}>
            {data.footer}
          </span>
          <div className="mx-auto mt-[10px] h-[6px] w-[420px] rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
        </div>
      )}
    </PageFrame>
  );
}

/** 主題字數多時縮小字級，維持一行（右側可用寬度約 1150） */
function fit(text: string, base: number) {
  const len = [...text].reduce((w, c) => w + (c.charCodeAt(0) < 0x2e80 ? 0.55 : 1), 0) * 1.04;
  return Math.max(30, Math.min(base, Math.floor(1150 / Math.max(len, 1))));
}
