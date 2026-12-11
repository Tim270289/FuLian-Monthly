// 模組：富聯動能（教育培訓大回顧＋當月紀錄＋累計成績），版面照 001 期第 5 頁；hideTraining 時只放成績框
import { formatPercent, statPercent, withCommas, type DynamicsData, type StatBlock } from "@/lib/issue-types";
import { Icon, NAVY, PageFrame, PageHeader, Pill, SERIF } from "../theme";

const STAT_ICONS = ["group", "people", "check", "chart"] as const;

/** 要畫的成績框，依順序：預設當月在前、累計在後 */
export function statBlocks(data: DynamicsData): StatBlock[] {
  const total: StatBlock = { label: data.statsLabel, period: data.period, stats: data.stats, totalLabel: data.totalLabel, totalValue: data.totalValue };
  const monthly = data.monthly && !data.monthly.off ? data.monthly : null;
  if (!monthly) return [total];
  return data.totalFirst ? [total, monthly] : [monthly, total];
}

export default function DynamicsPage({ data, pageNumber }: { data: DynamicsData; pageNumber?: number }) {
  const blocks = statBlocks(data);
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title} />
      {/* 不顯示教育培訓（改用「教育培訓回顧」整頁）時，累計成績放在頁面正中間 */}
      <div className={data.hideTraining ? "absolute inset-x-0 bottom-[140px] top-[250px] flex flex-col justify-center" : "absolute inset-x-0 top-[300px]"}>
        {!data.hideTraining && (
          <>
            <Pill text={data.trainingLabel} />
            {/* 標題：靶心＋大字 */}
            <div className="relative mx-auto mt-[24px] flex h-[240px] items-end justify-center" style={{ fontFamily: SERIF, color: NAVY }}>
              <svg width="280" height="280" viewBox="0 0 300 300" className="absolute" style={{ left: 290, top: 0 }}>
                <circle cx="150" cy="150" r="118" fill="#f4cfcf" stroke="#c62828" strokeWidth="2" />
                <circle cx="150" cy="150" r="66" fill="none" stroke="#c62828" strokeWidth="2" />
                <circle cx="150" cy="150" r="20" fill="#c62828" />
                <path d="M150 0v300M0 150h300" stroke="#c62828" strokeWidth="4" strokeDasharray="14 10" />
              </svg>
              <span className="relative" style={{ fontSize: 150, fontWeight: 900, letterSpacing: "0.1em", lineHeight: 1 }}>
                {data.headlineBig}
              </span>
              <span className="relative mb-[14px] ml-[10px]" style={{ fontSize: 66, fontWeight: 400, letterSpacing: "0.04em", fontFamily: '"Noto Sans TC", sans-serif' }}>
                {data.headlineRest}
              </span>
            </div>
            {/* 三張斜角卡片 */}
            <div className="mt-[40px] flex justify-center gap-[36px]">
              {data.cards.slice(0, 3).map((c, i) => (
                <div key={i} style={{ width: 440 }}>
                  <div className="flex h-[235px] flex-col justify-center px-[56px] text-white" style={{ background: NAVY, transform: "skewX(-14deg)", fontFamily: SERIF }}>
                    <div style={{ transform: "skewX(14deg)" }}>
                      <div style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.1 }}>{String(i + 1).padStart(2, "0")}</div>
                      <div className="whitespace-nowrap" style={{ fontSize: c.title.length > 5 ? 54 : 64, fontWeight: 700, lineHeight: 1.25 }}>
                        {c.title}
                      </div>
                    </div>
                  </div>
                  <ul className="mt-[24px] space-y-[4px] pl-[10px]" style={{ fontFamily: SERIF, fontSize: 31, fontWeight: 700, letterSpacing: "0.22em", color: "#c62828" }}>
                    {c.bullets.filter(Boolean).map((b, j) => (
                      <li key={j} className="whitespace-nowrap">
                        ▲ {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}
        {/* 成績框：預設先當月、再累計；兩個框又有教育培訓時整體縮小才放得下 */}
        <div className={`flex flex-col ${data.hideTraining ? "gap-[60px]" : "mt-[36px] gap-[30px]"}`} style={{ zoom: !data.hideTraining && blocks.length > 1 ? 0.56 : undefined }}>
          {blocks.map((b, i) => (
            <StatsBox key={i} block={b} />
          ))}
        </div>
      </div>
    </PageFrame>
  );
}

/** 一個成績框：小標、期間、四個項目、底部總計（底部數字留空就不畫） */
function StatsBox({ block }: { block: StatBlock }) {
  return (
    <div>
      <Pill text={block.label} />
      <div className="mx-auto mt-[40px] overflow-hidden" style={{ width: 1222, borderRadius: 34, padding: 3, background: "linear-gradient(90deg,#c62828,#1d2a4b)" }}>
        <div className="overflow-hidden bg-white" style={{ borderRadius: 31 }}>
          <p className="pt-[20px] text-center text-[26px] tracking-[0.06em] text-[#333]">{block.period}</p>
          <div className="space-y-[6px] px-[60px] pb-[26px] pt-[8px]" style={{ fontFamily: SERIF, color: NAVY }}>
            {block.stats.slice(0, 4).map((s, i) => (
              <div key={i} className="flex items-center">
                <span className="flex w-[90px] justify-center">
                  <Icon name={STAT_ICONS[i] ?? "chart"} size={64} color={NAVY} />
                </span>
                <span className="ml-[16px] w-[480px] whitespace-nowrap" style={{ fontSize: 58, fontWeight: 900, letterSpacing: "0.22em", lineHeight: 1.35 }}>
                  {s.label}
                </span>
                <StatValue value={s.value} target={s.target} />
              </div>
            ))}
          </div>
          {block.totalValue?.trim() && (
            <div className="py-[16px] text-center text-white" style={{ background: "linear-gradient(90deg,#c62828,#3a2440 55%,#1d2a4b)", fontFamily: SERIF }}>
              <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "0.3em" }}>{block.totalLabel}</div>
              <div style={{ fontSize: 74, fontWeight: 700, letterSpacing: "0.14em", lineHeight: 1.2 }}>{withCommas(block.totalValue)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** 成績框右側：沒填目標只顯示數字；有目標就顯示「數字／目標」、達成率與數據條 */
function StatValue({ value, target }: { value: string; target?: string }) {
  const pct = statPercent(value, target);
  if (pct === null) {
    return (
      <span className="flex-1 whitespace-nowrap text-center" style={{ fontSize: 60, fontWeight: 900, letterSpacing: "0.04em", lineHeight: 1.35 }}>
        {withCommas(value)}
      </span>
    );
  }
  const reached = pct >= 100;
  return (
    <div className="flex-1 py-[6px]">
      <div className="flex items-baseline justify-between whitespace-nowrap">
        <span>
          <span style={{ fontSize: 52, fontWeight: 900, letterSpacing: "0.02em", lineHeight: 1.15 }}>{withCommas(value)}</span>
          <span className="ml-[10px] text-[#777]" style={{ fontSize: 26, fontWeight: 700, letterSpacing: "0.04em" }}>
            ／目標 {withCommas(target)}
          </span>
        </span>
        <span style={{ fontSize: 44, fontWeight: 900, color: reached ? "#b8862f" : "#c62828", lineHeight: 1.15 }}>{formatPercent(pct)}</span>
      </div>
      <div className="mt-[8px] h-[18px] overflow-hidden rounded-full" style={{ background: "#ebe6dc" }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(pct, 100)}%`,
            background: reached ? "linear-gradient(90deg,#d9b25f,#b8862f)" : "linear-gradient(90deg,#c62828,#1d2a4b)",
          }}
        />
      </div>
    </div>
  );
}
