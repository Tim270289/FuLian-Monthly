// 模組：活動情報（上方橫幅＋活動花絮卡片），版面照 001 期第 7 頁
import type { EventsData } from "@/lib/issue-types";
import { Icon, Img, NAVY, PageFrame, PageHeader, Pill, SERIF } from "../theme";

export default function EventsPage({ data, pageNumber }: { data: EventsData; pageNumber?: number }) {
  // 有橫幅時下方放 2 則活動，沒有橫幅可以放 4 則
  const events = data.events.slice(0, data.banner ? 2 : 4);
  return (
    <PageFrame pageNumber={pageNumber}>
      <PageHeader title={data.title} />
      <div className="absolute inset-x-0 top-[287px] flex flex-col">
        {data.banner && (
          <div className="mx-auto h-[685px] w-[1222px] overflow-hidden" style={{ boxShadow: "8px 12px 20px rgba(0,0,0,.25)" }}>
            <Img src={data.banner} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
        {events.length > 0 && (
          <div className={data.banner ? "mt-[46px]" : "mt-[10px]"}>
            <Pill text={data.recapLabel} />
          </div>
        )}
        <div className="mt-[38px] flex flex-col gap-[48px]">
          {events.map((e, i) => (
            <div key={i} className="ml-[98px] flex h-[420px] gap-[60px] rounded-l-[60px] p-[18px] pr-[60px]" style={{ background: NAVY }}>
              <div className="h-full w-[502px] shrink-0 overflow-hidden rounded-[30px] bg-[#2b3a5c]">
                {e.photo ? <Img src={e.photo} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div className="flex h-full items-center justify-center text-[28px] text-white/40">活動照片</div>}
              </div>
              <div className="flex min-w-0 flex-1 flex-col pt-[20px] text-white">
                <div className="border-b-2 border-white/70 pb-[18px] text-[40px] leading-[1.2] tracking-[0.04em]" style={{ fontFamily: SERIF }}>
                  {e.title}
                </div>
                <div className="mt-[26px] space-y-[26px] text-[36px] leading-[1.25] tracking-[0.06em]">
                  {e.person && (
                    <div className="flex items-center gap-[24px]">
                      <Icon name="person" size={52} color="#fff" />
                      <span>{e.person}</span>
                    </div>
                  )}
                  {e.date && (
                    <div className="flex items-center gap-[24px]">
                      <Icon name="calendar" size={52} color="#fff" />
                      <span>{e.date}</span>
                    </div>
                  )}
                  {e.place && (
                    <div className="flex items-start gap-[24px]">
                      <span className="pt-[2px]">
                        <Icon name="pin" size={52} color="#fff" />
                      </span>
                      <span>{e.place}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}
