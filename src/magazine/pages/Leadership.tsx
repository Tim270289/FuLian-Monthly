// 模組：領導團隊（一頁 4 位，紅色長條左右交錯、人像頭部超出長條），版面照 001 期第 8、9 頁
import MemberPhoto from "@/components/MemberPhoto";
import type { Leader } from "@/lib/issue-types";
import type { Member } from "@/lib/members";
import { PageFrame, PageHeader } from "../theme";

const RED = "#c8302c";
const BAR_H = 285;
const STRIDE = 433;
/** 介紹文字最長一行的「寬度」（中文 1、英數約 0.55），太長就縮小字級與字距，避免超出紅條 */
const lineWidth = (line: string) => [...line].reduce((w, ch) => w + (ch.charCodeAt(0) < 0x2e80 ? 0.55 : 1), 0);
const longest = (text: string) => Math.max(0, ...text.split("\n").map(lineWidth));
/** 同一頁統一字級：只要有一位介紹太長，整頁一起縮，字級才會一致 */
type DescStyle = { fontSize: number; letterSpacing: string };
const DESC_NORMAL: DescStyle = { fontSize: 30, letterSpacing: "0.08em" };
const DESC_SMALL: DescStyle = { fontSize: 27, letterSpacing: "0.03em" };

function leaderDesc(leader: Leader, member?: Member) {
  return leader.desc || member?.intro || "";
}

function LeaderRow({ leader, member, flip, top, descStyle }: { leader: Leader; member?: Member; flip: boolean; top: number; descStyle: DescStyle }) {
  // 偶數列（從 0 起算）：人像在左、長條右端圓角；奇數列：人像在右、長條左端圓角
  const textLeft = flip ? 228 : 505;
  // 這期沒特別填，就用會員總名單的公司與職稱、介紹
  const company = leader.company || member?.company || "";
  const desc = leaderDesc(leader, member);
  return (
    <>
      <div className="absolute text-[38px] font-black tracking-[0.1em]" style={{ top: top - 58, left: textLeft, color: RED }}>
        {leader.role}
      </div>
      <div
        className="absolute"
        style={{
          top,
          height: BAR_H,
          background: RED,
          left: flip ? 70 : 0,
          right: flip ? 0 : 70,
          borderRadius: flip ? `${BAR_H / 2}px 0 0 ${BAR_H / 2}px` : `0 ${BAR_H / 2}px ${BAR_H / 2}px 0`,
        }}
      />
      <div className="absolute w-[340px]" style={{ top: top + BAR_H - 363, [flip ? "right" : "left"]: flip ? 110 : 100 }}>
        <MemberPhoto photo={member?.photo} crop={member?.crop} alt={member?.name ?? ""} />
      </div>
      <div className="absolute text-white" style={{ top: top + 18, left: textLeft, right: flip ? 420 : 100 }}>
        <div className="flex items-baseline gap-[12px] whitespace-nowrap">
          <span className="text-[76px] font-black tracking-[0.1em]">{member?.name ?? "（請選會員）"}</span>
          <span className="text-[54px] font-light tracking-[0.06em]">{member?.profession}</span>
        </div>
        {company && <div className="mt-[6px] whitespace-nowrap text-[40px] font-black tracking-[0.08em]">{company}</div>}
        {desc && (
          <div className="mt-[4px] whitespace-pre-line font-light leading-[1.25]" style={descStyle}>
            {desc}
          </div>
        )}
      </div>
    </>
  );
}

export default function LeadershipPage({ title, leaders, members, showHeader, pageNumber }: { title: string; leaders: Leader[]; members: Map<string, Member>; showHeader: boolean; pageNumber?: number }) {
  const first = showHeader ? 397 : 235;
  const tooLong = leaders.some((l) => longest(leaderDesc(l, members.get(l.memberId))) > 27);
  const descStyle = tooLong ? DESC_SMALL : DESC_NORMAL;
  return (
    <PageFrame pageNumber={pageNumber}>
      {showHeader && <PageHeader title={title} />}
      {leaders.map((l, i) => (
        <LeaderRow key={i} leader={l} member={members.get(l.memberId)} flip={i % 2 === 1} top={first + i * STRIDE} descStyle={descStyle} />
      ))}
    </PageFrame>
  );
}
