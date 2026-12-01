// 模組：封底（底圖是 001 期封底擦掉文字、QR Code 與宣傳圖；位置照原稿實測）
import type { BackCoverData, Credit } from "@/lib/issue-types";
import { Img, PAGE_H, PAGE_W, SANS, SERIF, asset } from "../theme";

const PROMO_TOPS = [741, 1279];

export default function BackCoverPage({ data, credits }: { data: BackCoverData; credits: Credit[] }) {
  return (
    <div className="relative overflow-hidden" style={{ width: PAGE_W, height: PAGE_H, fontFamily: SANS }}>
      <Img src={asset("backcover-base.jpg")} style={{ width: PAGE_W, height: PAGE_H, objectFit: "cover" }} />
      {data.qr && <Img src={data.qr} className="absolute" style={{ left: 682, top: 423, width: 278, height: 278, objectFit: "contain" }} />}
      <div className="absolute whitespace-pre-line" style={{ left: 988, top: 566, fontFamily: SERIF, fontSize: 38, fontWeight: 700, lineHeight: 1.22, letterSpacing: "0.04em", color: "#222" }}>
        {data.followText}
      </div>
      {data.promos.slice(0, 2).map((src, i) => (
        <Img key={i} src={src} className="absolute" style={{ left: 658, top: PROMO_TOPS[i], width: 908, height: 511, objectFit: "cover" }} />
      ))}
      {/* 底部深藍條：前兩位製作團隊（中間的分隔線在底圖上）＋出版日 */}
      {credits.slice(0, 2).map((c, i) => (
        <div key={i} className="absolute whitespace-nowrap text-white" style={{ left: i === 0 ? 24 : 394, top: 2034, lineHeight: 1.18 }}>
          <div style={{ fontSize: 41, fontWeight: 600, letterSpacing: "0.04em" }}>
            {c.role} {c.name}
          </div>
          {c.note && <div style={{ fontSize: 30, fontWeight: 300, letterSpacing: "0.04em" }}>{c.note}</div>}
        </div>
      ))}
      <div className="absolute whitespace-nowrap text-white" style={{ left: 1373, top: 2034, lineHeight: 1.18 }}>
        <div style={{ fontSize: 41, fontWeight: 600, letterSpacing: "0.08em" }}>出版日</div>
        <div style={{ fontSize: 30, fontWeight: 300, letterSpacing: "0.06em" }}>{data.date}</div>
      </div>
    </div>
  );
}
