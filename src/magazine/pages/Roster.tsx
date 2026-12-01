// 模組：會員夥伴名冊（一頁；分頁由 roster-layout 決定）
import MemberPhoto from "@/components/MemberPhoto";
import { ROSTER, type RosterSheet } from "../roster-layout";
import { PageFrame, PageHeader, SectionTitle } from "../theme";

export default function RosterPage({ title, sheet, pageNumber }: { title: string; sheet: RosterSheet; pageNumber?: number }) {
  return (
    <PageFrame pageNumber={pageNumber}>
      {sheet.showHeader && <PageHeader title={title || "會員夥伴"} />}
      <div className="absolute inset-x-0 flex flex-col" style={{ top: sheet.showHeader ? ROSTER.startWithHeader : ROSTER.start, gap: ROSTER.blockGap }}>
        {sheet.blocks.map((b, i) => (
          <section key={i}>
            <SectionTitle text={b.continued ? `${b.chain}（續）` : b.chain} />
            <div className="grid grid-cols-4" style={{ marginTop: ROSTER.titleH - 99, rowGap: ROSTER.rowGap, padding: "0 4px" }}>
              {b.members.map((m) => (
                <div key={m.id} className="flex flex-col items-center" style={{ height: ROSTER.rowH }}>
                  <div style={{ width: 310 }}>
                    <MemberPhoto photo={m.photo} crop={m.crop} alt={m.name} circle circleColor={b.color} />
                  </div>
                  <div className="mt-[22px] text-center" style={{ lineHeight: 1.15 }}>
                    <div className="text-[46px] font-bold tracking-[0.1em]">{m.name}</div>
                    <div className="whitespace-nowrap text-[34px] tracking-[0.06em] text-[#2b2b2b]" style={{ fontSize: m.profession.length > 10 ? 28 : 34 }}>
                      {m.profession}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </PageFrame>
  );
}
