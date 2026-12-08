// 接續排版頁：畢業導生、續約會員依序往下排（見 flow-layout）
import type { Member } from "@/lib/members";
import { FLOW_TOP, type FlowSheet } from "../flow-layout";
import { PageFrame } from "../theme";
import { GraduatesSection } from "./Graduates";
import { RenewalsSection } from "./Renewals";

export default function FlowPage({ sheet, members, pageNumber }: { sheet: FlowSheet; members: Map<string, Member>; pageNumber?: number }) {
  return (
    <PageFrame pageNumber={pageNumber}>
      <div className="absolute inset-x-0 flex flex-col" style={{ top: FLOW_TOP, gap: sheet.gap }}>
        {sheet.sections.map((s, i) =>
          s.kind === "graduates" ? (
            <GraduatesSection key={i} title={s.title} graduates={s.items} members={members} />
          ) : (
            <RenewalsSection key={i} title={s.title} renewals={s.items} members={members} scale={sheet.scale} />
          ),
        )}
      </div>
    </PageFrame>
  );
}
