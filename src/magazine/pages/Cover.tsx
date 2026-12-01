// 模組：封面（001 期封面底圖已擦掉期別、日期與下方文字，這裡疊上可編輯的文字；位置照原稿實測）
import type { CoverData } from "@/lib/issue-types";
import { Img, PAGE_H, PAGE_W, SANS, asset } from "../theme";

const COLS = [269, 623, 977, 1321];

export default function CoverPageView({ data }: { data: CoverData }) {
  return (
    <div className="relative overflow-hidden" style={{ width: PAGE_W, height: PAGE_H, fontFamily: SANS }}>
      <Img src={data.background || asset("cover-base.jpg")} style={{ width: PAGE_W, height: PAGE_H, objectFit: "cover" }} />
      {data.overlay && (
        <>
          {/* 封面徽章：左邊深藍底寫期別、右邊金底寫日期 */}
          <div className="absolute flex items-center justify-center whitespace-nowrap" style={{ left: 925, width: 185, top: 880, height: 54, fontSize: 41, fontWeight: 600, color: "#eacfa1" }}>
            {data.issueLabel}
          </div>
          <div className="absolute flex items-center justify-center whitespace-nowrap" style={{ left: 1170, width: 340, top: 879, height: 56, fontSize: 44, fontWeight: 600, color: "#161d37", letterSpacing: "0.02em" }}>
            {data.date}
          </div>
          {data.items.slice(0, 4).map((item, i) => (
            <div key={i} className="absolute flex flex-col items-center whitespace-nowrap text-center" style={{ left: COLS[i] - 170, width: 340, top: 1994, color: "#f9f6f4" }}>
              <div style={{ fontSize: 41, fontWeight: 600, lineHeight: 1.2 }}>{item.title}</div>
              <div style={{ fontSize: 30, fontWeight: 300, lineHeight: 1.2, marginTop: 2 }}>{item.sub}</div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
