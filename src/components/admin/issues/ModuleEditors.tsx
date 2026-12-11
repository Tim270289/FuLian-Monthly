"use client";

import type { BackCoverPage, CoverPage, DynamicsPage, EventItem, StatBlock, EventsPage, Graduate, GraduatesPage, LeadershipPage, RenewalsPage, StoriesPage, TalksPage, TrainingPage } from "@/lib/issue-types";
import { eventBanners, eventPhotos, formatPercent, MAX_BANNERS, MAX_EVENT_PHOTOS, newMonthlyBlock, statPercent } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { inputClass, secondaryButton } from "../ui";
import DateRangeField, { DateField } from "./DateRangeField";
import ImageUpload from "./ImageUpload";
import MultiImageUpload from "./MultiImageUpload";
import MemberSelect from "./MemberSelect";
import { eventsLayout } from "@/magazine/events-layout";

const small = `${secondaryButton} !px-2 !py-1 !text-xs`;
const label = "mb-1 block text-xs text-stone-500 dark:text-stone-400";
const box = "space-y-2 rounded-lg border border-stone-200 p-2 dark:border-stone-700";
const legend = "mb-1 text-sm font-semibold text-stone-800 dark:text-stone-200";

type P<T> = { page: T; onChange: (page: T) => void; members: Member[]; chains: string[]; issueId: string };

function Field({ name, value, onChange, placeholder, rows }: { name: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <label className="block">
      <span className={label}>{name}</span>
      {rows ? (
        <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      ) : (
        <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
    </label>
  );
}

/** 清單的上移／刪除按鈕 */
function ListTools<T>({ list, i, set }: { list: T[]; i: number; set: (l: T[]) => void }) {
  const move = (o: number) => {
    const j = i + o;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
  };
  return (
    <div className="flex justify-end gap-1">
      <button type="button" className={small} onClick={() => move(-1)}>↑</button>
      <button type="button" className={small} onClick={() => move(1)}>↓</button>
      <button type="button" className={small} onClick={() => set(list.filter((_, j) => j !== i))}>✕</button>
    </div>
  );
}

export function CoverEditor({ page, onChange, issueId }: P<CoverPage>) {
  const d = page.data;
  const set = (data: Partial<CoverPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <Field name="期別" value={d.issueLabel} onChange={(issueLabel) => set({ issueLabel })} placeholder="第002期" />
        <Field name="發布日期" value={d.date} onChange={(date) => set({ date })} placeholder="2026年12月" />
      </div>
      <fieldset className="space-y-2">
        <legend className={legend}>最下面的四欄文字</legend>
        {d.items.map((item, i) => (
          <div key={i} className="grid grid-cols-2 gap-2">
            <input value={item.title} onChange={(e) => set({ items: d.items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} className={inputClass} />
            <input value={item.sub} onChange={(e) => set({ items: d.items.map((x, j) => (j === i ? { ...x, sub: e.target.value } : x)) })} className={inputClass} />
          </div>
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className={legend}>底圖</legend>
        <ImageUpload issueId={issueId} label="自訂底圖" value={d.background} onChange={(background) => set({ background })} />
        <p className="text-xs text-stone-500">沒有自訂底圖時，用 001 期的封面設計。</p>
        <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
          <input type="checkbox" checked={d.overlay} onChange={(e) => set({ overlay: e.target.checked })} />
          在底圖上顯示期別、日期與下方文字（自訂底圖已經有字時取消）
        </label>
      </fieldset>
    </div>
  );
}

export function DynamicsEditor({ page, onChange }: P<DynamicsPage>) {
  const d = page.data;
  const set = (data: Partial<DynamicsPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <Field name="頁面標題" value={d.title} onChange={(title) => set({ title })} />
      <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
        <input type="checkbox" checked={!!d.hideTraining} onChange={(e) => set({ hideTraining: e.target.checked || undefined })} />
        不顯示教育培訓（已用「教育培訓回顧」整頁，避免重複；累計成績會移到頁面中間）
      </label>
      {!d.hideTraining && (
        <fieldset className="space-y-2">
          <legend className={legend}>教育培訓</legend>
          <Field name="小標" value={d.trainingLabel} onChange={(trainingLabel) => set({ trainingLabel })} />
          <div className="grid grid-cols-[100px_1fr] gap-2">
            <Field name="大字" value={d.headlineBig} onChange={(headlineBig) => set({ headlineBig })} />
            <Field name="後面的字" value={d.headlineRest} onChange={(headlineRest) => set({ headlineRest })} />
          </div>
          {d.cards.map((c, i) => (
            <div key={i} className={box}>
              <Field name={`卡片 ${i + 1} 標題`} value={c.title} onChange={(title) => set({ cards: d.cards.map((x, j) => (j === i ? { ...x, title } : x)) })} />
              <Field name="重點（一行一點）" rows={3} value={c.bullets.join("\n")} onChange={(v) => set({ cards: d.cards.map((x, j) => (j === i ? { ...x, bullets: v.split("\n") } : x)) })} />
            </div>
          ))}
        </fieldset>
      )}
      {(() => {
        const total: StatBlock = { label: d.statsLabel, period: d.period, stats: d.stats, totalLabel: d.totalLabel, totalValue: d.totalValue };
        const totalBox = (
          <StatBlockFields
            key="total"
            title="累計成績"
            block={total}
            totalPlaceholder="$277,698,917"
            onChange={(b) => set({ statsLabel: b.label, period: b.period, stats: b.stats, totalLabel: b.totalLabel, totalValue: b.totalValue })}
          />
        );
        const monthOn = !!d.monthly && !d.monthly.off;
        const monthBox = (
          <div key="monthly" className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
              <input
                type="checkbox"
                checked={monthOn}
                onChange={(e) => set({ monthly: { ...(d.monthly ?? newMonthlyBlock()), off: e.target.checked ? undefined : true } })}
              />
              顯示當月紀錄
            </label>
            {monthOn && d.monthly && (
              <StatBlockFields title="當月紀錄" block={d.monthly} totalPlaceholder="底部數字留空就不顯示" onChange={(b) => set({ monthly: { ...d.monthly, ...b } })} />
            )}
          </div>
        );
        const swap = monthOn && (
          <button key="swap" type="button" className={small} onClick={() => set({ totalFirst: !d.totalFirst || undefined })}>
            ⇅ 對調順序（目前：{d.totalFirst ? "先累計、再當月" : "先當月、再累計"}）
          </button>
        );
        return d.totalFirst ? [totalBox, swap, monthBox] : [monthBox, swap, totalBox];
      })()}
    </div>
  );
}

/** 一個成績框的欄位：小標、統計期間、項目／實際／目標、底部總計 */
function StatBlockFields({ title, block, onChange, totalPlaceholder }: { title: string; block: StatBlock; onChange: (b: StatBlock) => void; totalPlaceholder: string }) {
  const set = (patch: Partial<StatBlock>) => onChange({ ...block, ...patch });
  const setStat = (i: number, patch: Partial<StatBlock["stats"][number]>) => set({ stats: block.stats.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  return (
    <fieldset className="space-y-2">
      <legend className={legend}>{title}</legend>
      <Field name="小標" value={block.label} onChange={(label) => set({ label })} />
      <DateRangeField label="統計期間" value={block.period} onChange={(period) => set({ period })} />
      <p className="text-xs text-neutral-500">項目／實際數字／標準目標：填了目標會自動算達成率，月刊上顯示數據條。數字直接打就好，月刊會自動加千分位逗號</p>
      {block.stats.map((s, i) => (
        <div key={i} className="grid grid-cols-[1.2fr_1fr_1fr_3.5rem] items-center gap-2">
          <input value={s.label} onChange={(e) => setStat(i, { label: e.target.value })} className={inputClass} />
          <input value={s.value} placeholder="實際 86人" onChange={(e) => setStat(i, { value: e.target.value })} className={inputClass} />
          <input value={s.target ?? ""} placeholder="目標 100人" onChange={(e) => setStat(i, { target: e.target.value })} className={inputClass} />
          <span className="text-right text-sm tabular-nums text-neutral-500">{formatPercent(statPercent(s.value, s.target)) || "—"}</span>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-2">
        <Field name="底部標題" value={block.totalLabel} onChange={(totalLabel) => set({ totalLabel })} />
        <Field name="底部數字" value={block.totalValue} onChange={(totalValue) => set({ totalValue })} placeholder={totalPlaceholder} />
      </div>
    </fieldset>
  );
}

/** 會員總名單裡的公司與職稱／介紹，給編輯器當灰字提示（留空時月刊會用這份） */
function fromMember(members: Member[], id: string, key: "company" | "intro" | "partners") {
  return members.find((m) => m.id === id)?.[key] ?? "";
}

/** 畢業導生、續約會員：預設接在前一個區塊後面，勾選就從新的一頁開始 */
function OwnPageToggle<T extends GraduatesPage | RenewalsPage>({ page, onChange }: { page: T; onChange: (p: T) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
      <input type="checkbox" checked={!!page.ownPage} onChange={(e) => onChange({ ...page, ownPage: e.target.checked || undefined })} />
      另起新頁（不跟前面的區塊合併）
    </label>
  );
}

const emptyGraduate = (): Graduate => ({ memberId: "", intro: "", partners: "", inviterId: "", mentorId: "", viceMentorId: "" });

export function GraduatesEditor({ page, onChange, members, chains, issueId }: P<GraduatesPage>) {
  const d = page.data;
  const set = (data: Partial<GraduatesPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  const pick = { members, chains };
  return (
    <div className="space-y-4">
      <Field name="區塊標題" value={d.title} onChange={(title) => set({ title })} placeholder="十一月畢業導生" />
      <p className="text-xs text-stone-500">多位畢業導生會往下排；跟上下相鄰的續約會員放得下就排在同一頁，放不下自動接到下一頁。</p>
      <OwnPageToggle page={page} onChange={onChange} />
      {d.graduates.map((g, i) => {
        const up = (patch: Partial<Graduate>) => set({ graduates: d.graduates.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
        return (
          <div key={i} className={box}>
            <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">第 {i + 1} 位</p>
            <MemberSelect {...pick} value={g.memberId} onChange={(memberId) => up({ memberId })} />
            <Field name="品牌簡介（可換行，留空帶出會員總名單的介紹）" rows={5} value={g.intro} onChange={(intro) => up({ intro })} placeholder={fromMember(members, g.memberId, "intro")} />
            <Field name="理想合作對象（留空帶出會員總名單的資料）" value={g.partners} onChange={(partners) => up({ partners })} placeholder={fromMember(members, g.memberId, "partners") || "家事律師 企業顧問 勞資顧問"} />
            <Field name="QR Code 網址（選填，貼上網址自動產生）" value={g.qrUrl ?? ""} onChange={(qrUrl) => up({ qrUrl })} placeholder="https://line.me/… 或官網、IG 連結" />
            {!g.qrUrl?.trim() && g.qr && (
              <>
                <span className={label}>已上傳的 QR Code 圖片（填了網址就改用網址產生）</span>
                <ImageUpload issueId={issueId} label="QR Code" value={g.qr} onChange={(qr) => up({ qr })} />
              </>
            )}
            {(
              [
                ["inviterId", "邀約人"],
                ["mentorId", "導師"],
                ["viceMentorId", "副導師"],
              ] as const
            ).map(([key, name]) => (
              <div key={key}>
                <span className={label}>{name}</span>
                <MemberSelect {...pick} value={g[key]} onChange={(v) => up({ [key]: v })} />
              </div>
            ))}
            <ListTools list={d.graduates} i={i} set={(graduates) => set({ graduates })} />
          </div>
        );
      })}
      <button type="button" className={small} onClick={() => set({ graduates: [...d.graduates, emptyGraduate()] })}>
        ＋ 新增畢業導生
      </button>
    </div>
  );
}

export function RenewalsEditor({ page, onChange, members, chains }: P<RenewalsPage>) {
  const d = page.data;
  const set = (data: Partial<RenewalsPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <Field name="區塊標題" value={d.renewalsTitle} onChange={(renewalsTitle) => set({ renewalsTitle })} placeholder="十一月續約會員" />
      <p className="text-xs text-stone-500">一排 4 位；跟上下相鄰的畢業導生放得下就排在同一頁，放不下自動接到下一頁。</p>
      <OwnPageToggle page={page} onChange={onChange} />
      {d.renewals.map((r, i) => {
        const up = (patch: Partial<typeof r>) => set({ renewals: d.renewals.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
        return (
          <div key={i} className={box}>
            <MemberSelect members={members} chains={chains} value={r.memberId} onChange={(memberId) => up({ memberId })} />
            <div className="grid grid-cols-2 gap-2">
              <Field name="引薦單（張）" value={r.referrals} onChange={(referrals) => up({ referrals })} placeholder="117" />
              <Field name="帶來賓（位）" value={r.guests} onChange={(guests) => up({ guests })} placeholder="13" />
              <DateField label="宣誓日" value={r.sworn} onChange={(sworn) => up({ sworn })} />
              <Field name="年資" value={r.years} onChange={(years) => up({ years })} placeholder="五年會員" />
            </div>
            <ListTools list={d.renewals} i={i} set={(renewals) => set({ renewals })} />
          </div>
        );
      })}
      <button type="button" className={small} onClick={() => set({ renewals: [...d.renewals, { memberId: "", referrals: "", guests: "", sworn: "", years: "" }] })}>
        ＋ 新增續約會員
      </button>
    </div>
  );
}

export function LeadershipEditor({ page, onChange, members, chains }: P<LeadershipPage>) {
  const d = page.data;
  const set = (data: Partial<LeadershipPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <Field name="頁面標題" value={d.title} onChange={(title) => set({ title })} />
      <p className="text-xs text-stone-500">一頁 4 位，超過自動分頁（第二頁起不重複標題，跟 001 期一樣）。公司與職稱、介紹留空會自動帶出會員總名單的資料（灰字），這期要不同再填。</p>
      {d.leaders.map((l, i) => {
        const up = (patch: Partial<typeof l>) => set({ leaders: d.leaders.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
        return (
          <div key={i} className={box}>
            <div className="grid grid-cols-[130px_1fr] gap-2">
              <input value={l.role} placeholder="職稱" onChange={(e) => up({ role: e.target.value })} className={inputClass} />
              <MemberSelect members={members} chains={chains} value={l.memberId} onChange={(memberId) => up({ memberId })} />
            </div>
            <input value={l.company} placeholder={fromMember(members, l.memberId, "company") || "公司與職稱，例如 蜂電綠能有限公司 負責人"} onChange={(e) => up({ company: e.target.value })} className={inputClass} />
            <textarea rows={2} value={l.desc} placeholder={fromMember(members, l.memberId, "intro") || "一兩句介紹（可換行）"} onChange={(e) => up({ desc: e.target.value })} className={inputClass} />
            <ListTools list={d.leaders} i={i} set={(leaders) => set({ leaders })} />
          </div>
        );
      })}
      <button type="button" className={small} onClick={() => set({ leaders: [...d.leaders, { role: "", memberId: "", company: "", desc: "" }] })}>
        ＋ 新增幹部
      </button>
    </div>
  );
}

export function StoriesEditor({ page, onChange, members, chains, issueId }: P<StoriesPage>) {
  const d = page.data;
  const set = (data: Partial<StoriesPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <Field name="頁面標題" value={d.title} onChange={(title) => set({ title })} />
      {d.stories.map((s, i) => {
        const up = (patch: Partial<typeof s>) => set({ stories: d.stories.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
        return (
          <div key={i} className={box}>
            <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">第 {i + 1} 則</p>
            <span className={label}>引薦人</span>
            <MemberSelect members={members} chains={chains} value={s.referrerId} onChange={(referrerId) => up({ referrerId })} />
            <span className={label}>受引薦人</span>
            <MemberSelect members={members} chains={chains} value={s.refereeId} onChange={(refereeId) => up({ refereeId })} />
            <span className={label}>中間的引薦截圖</span>
            <ImageUpload issueId={issueId} label="截圖" value={s.image} onChange={(image) => up({ image })} />
            <span className={label}>第二張截圖（選填，例如兩筆成交，會兩張並排）</span>
            <ImageUpload issueId={issueId} label="第二張截圖" value={s.image2} onChange={(image2) => up({ image2 })} />
            <Field name="成交金額（選填，只填數字）" value={s.amount ?? ""} onChange={(amount) => up({ amount })} placeholder="17114152" />
            <Field name="說明文字（建議 50 字內）" rows={3} value={s.caption} onChange={(caption) => up({ caption })} />
            <ListTools list={d.stories} i={i} set={(stories) => set({ stories })} />
          </div>
        );
      })}
      {d.stories.length < 3 && (
        <button type="button" className={small} onClick={() => set({ stories: [...d.stories, { referrerId: "", refereeId: "", caption: "" }] })}>
          ＋ 新增一則故事
        </button>
      )}
    </div>
  );
}

export function TalksEditor({ page, onChange, members, chains, issueId }: P<TalksPage>) {
  const d = page.data;
  const set = (data: Partial<TalksPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <Field name="頁面標題" value={d.title} onChange={(title) => set({ title })} />
      {d.talks.map((t, i) => {
        const up = (patch: Partial<typeof t>) => set({ talks: d.talks.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
        return (
          <div key={i} className={box}>
            <MemberSelect members={members} chains={chains} value={t.memberId} onChange={(memberId) => up({ memberId })} />
            <input value={t.date} placeholder="2026/12/08" onChange={(e) => up({ date: e.target.value })} className={inputClass} />
            <ImageUpload issueId={issueId} label="海報" value={t.poster} onChange={(poster) => up({ poster })} />
            <p className="text-xs text-stone-500">沒有海報時顯示「Coming Up」＋講者照片。</p>
            <ListTools list={d.talks} i={i} set={(talks) => set({ talks })} />
          </div>
        );
      })}
      {d.talks.length < 4 && (
        <button type="button" className={small} onClick={() => set({ talks: [...d.talks, { memberId: "", date: "" }] })}>
          ＋ 新增一場
        </button>
      )}
    </div>
  );
}

export function TrainingEditor({ page, onChange }: P<TrainingPage>) {
  const d = page.data;
  const set = (data: Partial<TrainingPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <Field name="頁面標題" value={d.title} onChange={(title) => set({ title })} placeholder="教育培訓｜十一月回顧" />
      <Field name="小標" value={d.label} onChange={(label) => set({ label })} placeholder="四週主題＿大回顧！" />
      <p className="text-xs text-stone-500">每週一塊，最多 5 週；主題太長會自動縮小字。案例裡的數字會自動加千分位逗號。</p>
      {d.weeks.map((w, i) => {
        const up = (patch: Partial<typeof w>) => set({ weeks: d.weeks.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
        return (
          <div key={i} className={box}>
            <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">WEEK {String(i + 1).padStart(2, "0")}</p>
            <div className="grid grid-cols-[120px_1fr] gap-2">
              <Field name="日期（選填）" value={w.date} onChange={(date) => up({ date })} placeholder="11/04" />
              <Field name="本週主題" value={w.theme} onChange={(theme) => up({ theme })} placeholder="成為一擊必中的商務交流狙擊手" />
            </div>
            <Field name="重點（一行一點，建議 3 點、每點 8 字內）" rows={3} value={w.points.join("\n")} onChange={(v) => up({ points: v.split("\n") })} />
            <Field name="成功案例（選填）" value={w.case} onChange={(c) => up({ case: c })} placeholder="陳奎翔 引薦 劉育瑋｜成交 NT$17114152" />
            <ListTools list={d.weeks} i={i} set={(weeks) => set({ weeks })} />
          </div>
        );
      })}
      {d.weeks.length < 5 && (
        <button type="button" className={small} onClick={() => set({ weeks: [...d.weeks, { date: "", theme: "", points: ["", "", ""], case: "" }] })}>
          ＋ 新增一週
        </button>
      )}
      <Field name="頁尾金句（選填）" value={d.footer} onChange={(footer) => set({ footer })} placeholder="不狩獵訂單，只深耕合作" />
    </div>
  );
}

export function EventsEditor({ page, onChange, issueId }: P<EventsPage>) {
  const d = page.data;
  const set = (data: Partial<EventsPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  const { shown, scale } = eventsLayout(d);
  const upcoming = (
    <EventList
      key="upcoming"
      title="未來活動"
      label={d.upcomingLabel ?? "未來活動＿搶先看！"}
      onLabel={(upcomingLabel) => set({ upcomingLabel })}
      list={d.upcoming ?? []}
      shown={shown.upcoming}
      onList={(upcoming) => set({ upcoming })}
      issueId={issueId}
      datePlaceholder="2027/01/12（二）19:00"
    />
  );
  const recap = (
    <EventList
      key="recap"
      title="歷史活動花絮"
      label={d.recapLabel}
      onLabel={(recapLabel) => set({ recapLabel })}
      list={d.events}
      shown={shown.recap}
      onList={(events) => set({ events })}
      issueId={issueId}
      datePlaceholder="2026/11/20"
    />
  );
  return (
    <div className="space-y-4">
      <Field name="頁面標題" value={d.title} onChange={(title) => set({ title })} />
      <fieldset className="space-y-2">
        <legend className={legend}>上方橫幅圖（選填，最多 {MAX_BANNERS} 張並排，高度固定、自動裁切）</legend>
        {(() => {
          const banners = eventBanners(d);
          const setBanners = (next: { src: string; caption?: string }[]) => set({ banner: undefined, banners: next });
          return (
            <>
              <MultiImageUpload
                issueId={issueId}
                label="橫幅"
                max={MAX_BANNERS}
                value={banners.map((b) => b.src)}
                onChange={(srcs) => setBanners(srcs.map((src) => ({ src, caption: banners.find((b) => b.src === src)?.caption })))}
              />
              {banners.map((b, i) => (
                <input
                  key={b.src}
                  value={b.caption ?? ""}
                  placeholder={`第 ${i + 1} 張的標題（選填，照片右下角的色塊）`}
                  onChange={(e) => setBanners(banners.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
                  className={inputClass}
                />
              ))}
            </>
          );
        })()}
      </fieldset>
      <p className="text-xs text-stone-500">
        沒填活動的區塊不會出現。活動多時卡片會整體縮小（目前 {Math.round(scale * 100)}%），再放不下的會標示「不會出現在頁面上」；有橫幅時空間比較少。
      </p>
      {d.recapFirst ? recap : upcoming}
      <button type="button" className={small} onClick={() => set({ recapFirst: !d.recapFirst || undefined })}>
        ⇅ 對調順序（目前：{d.recapFirst ? "先歷史花絮、再未來活動" : "先未來活動、再歷史花絮"}）
      </button>
      {d.recapFirst ? upcoming : recap}
    </div>
  );
}

/** 一個活動區塊（未來活動／歷史活動花絮）：小標＋活動清單 */
function EventList({
  title,
  label: pill,
  onLabel,
  list,
  shown,
  onList,
  issueId,
  datePlaceholder,
}: {
  title: string;
  label: string;
  onLabel: (v: string) => void;
  list: EventItem[];
  shown: number;
  onList: (list: EventItem[]) => void;
  issueId: string;
  datePlaceholder: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className={legend}>{title}</legend>
      <Field name="小標" value={pill} onChange={onLabel} />
      {list.map((e, i) => {
        const up = (patch: Partial<EventItem>) => onList(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
        return (
          <div key={i} className={`${box} ${i >= shown ? "opacity-50" : ""}`}>
            <MultiImageUpload issueId={issueId} label="活動照片" max={MAX_EVENT_PHOTOS} value={eventPhotos(e)} onChange={(photos) => up({ photo: undefined, photos })} />
            <input value={e.title} placeholder="活動標題" onChange={(ev) => up({ title: ev.target.value })} className={inputClass} />
            <input value={e.person} placeholder="主辦人（例如 莊承翰 黃檸檬原料供應）" onChange={(ev) => up({ person: ev.target.value })} className={inputClass} />
            <input value={e.date} placeholder={`日期（例如 ${datePlaceholder}）`} onChange={(ev) => up({ date: ev.target.value })} className={inputClass} />
            <input value={e.place} placeholder="地點" onChange={(ev) => up({ place: ev.target.value })} className={inputClass} />
            {i >= shown && <p className="text-xs text-amber-600">放不下，不會出現在頁面上（可刪掉別則、拿掉橫幅，或改放下一期）</p>}
            <ListTools list={list} i={i} set={onList} />
          </div>
        );
      })}
      <button type="button" className={small} onClick={() => onList([...list, { title: "", person: "", date: "", place: "" }])}>
        ＋ 新增{title === "未來活動" ? "未來活動" : "活動花絮"}
      </button>
    </fieldset>
  );
}

export function BackCoverEditor({ page, onChange, issueId }: P<BackCoverPage>) {
  const d = page.data;
  const set = (data: Partial<BackCoverPage["data"]>) => onChange({ ...page, data: { ...d, ...data } });
  return (
    <div className="space-y-4">
      <span className={label}>QR Code</span>
      <ImageUpload issueId={issueId} label="QR Code" value={d.qr} onChange={(qr) => set({ qr })} />
      <Field name="QR Code 旁的文字（一行一句）" rows={2} value={d.followText} onChange={(followText) => set({ followText })} />
      <fieldset className="space-y-2">
        <legend className={legend}>宣傳圖（最多 2 張，橫式 16:9）</legend>
        {d.promos.map((src, i) => (
          <div key={i} className="flex items-center gap-2">
            <ImageUpload issueId={issueId} label={`宣傳圖 ${i + 1}`} value={src} removable={false} onChange={(url) => url && set({ promos: d.promos.map((x, j) => (j === i ? url : x)) })} />
            <button type="button" className={small} onClick={() => set({ promos: d.promos.filter((_, j) => j !== i) })}>
              移除
            </button>
          </div>
        ))}
        {d.promos.length < 2 && <ImageUpload issueId={issueId} label="宣傳圖" onChange={(url) => url && set({ promos: [...d.promos, url] })} />}
      </fieldset>
      <Field name="出版日" value={d.date} onChange={(date) => set({ date })} placeholder="2026/12/01" />
      <p className="text-xs text-stone-500">底部的總編輯、校稿讀這一期的「刊名・簡介・製作團隊」（前兩位）。</p>
    </div>
  );
}
