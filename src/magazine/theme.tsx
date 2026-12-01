// 月刊頁面共用版型（後台預覽與發布轉圖都用這套）：深藍＋金色，裝飾素材取自 001 期原稿（public/magazine/）
// 每頁固定 1600×2133 px，跟翻書閱讀的頁面圖片同尺寸
import type { CSSProperties, ReactNode } from "react";

export const PAGE_W = 1600;
export const PAGE_H = 2133;
export const NAVY = "#1d2a4b";
export const PAPER = "#f8f7f5";
export const SERIF = '"Noto Serif TC", "Songti TC", "FuLian Rare", serif';
export const SANS = '"Noto Sans TC", "PingFang TC", "FuLian Rare", sans-serif';

export const asset = (file: string) => `/magazine/${file}`;

export const goldText: CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #fcecc6 0%, #f1d39c 38%, #dcaa64 68%, #c48b47 86%, #e8c587 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

// eslint-disable-next-line @next/next/no-img-element -- 月刊頁面要能被轉成圖片，用原生 img
export const Img = (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img alt="" draggable={false} {...props} />;

/** 整頁外框：紙色底、角落金帶、頁碼（奇數頁左下、偶數頁右下；沒給頁碼就不印） */
export function PageFrame({ pageNumber, children }: { pageNumber?: number; children: ReactNode }) {
  const left = (pageNumber ?? 1) % 2 === 1;
  return (
    <div style={{ width: PAGE_W, height: PAGE_H, background: PAPER, fontFamily: SANS, color: NAVY }} className="relative shrink-0 overflow-hidden">
      <Img
        src={asset("corner-swoosh.png")}
        className="pointer-events-none absolute max-w-none"
        style={{ top: 1888, width: 822, height: 255, [left ? "left" : "right"]: -21, transform: left ? "scaleX(-1)" : undefined }}
      />
      {children}
      {pageNumber !== undefined && (
        <div
          style={{ [left ? "left" : "right"]: 16, fontFamily: SERIF }}
          className="absolute bottom-[16px] flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#c9a06a] bg-white text-[18px] text-[#9a6b33]"
        >
          {String(pageNumber).padStart(2, "0")}
        </div>
      )}
    </div>
  );
}

/** 頁首深藍橫幅＋金色大標題 */
export function PageHeader({ title, laurels }: { title: string; laurels?: boolean }) {
  // 字數多時縮小字距與字級，避免超出
  const long = title.length > 8;
  return (
    <header className="absolute inset-x-0 top-0" style={{ height: 250, background: "#171f36" }}>
      <Img src={asset("header-band.png")} className="absolute max-w-none" style={{ left: -4, top: 24, width: 1608, height: 226 }} />
      {laurels && (
        <>
          <Img src={asset("laurel-left.png")} className="absolute" style={{ left: 375, top: 60, width: 103, height: 179 }} />
          <Img src={asset("laurel-right.png")} className="absolute" style={{ left: 1111, top: 60, width: 114, height: 179 }} />
        </>
      )}
      <h1
        className="absolute inset-x-0 flex items-center justify-center whitespace-nowrap leading-none"
        style={{ top: 92, height: 100, fontFamily: SERIF, fontSize: long ? 80 : 92, fontWeight: 700, letterSpacing: long ? "0.16em" : "0.26em", paddingLeft: long ? "0.16em" : "0.26em" }}
      >
        <span style={goldText}>{title}</span>
      </h1>
    </header>
  );
}

/** 金色立體緞帶小標 */
export function Ribbon({ children, width = 400, fontSize = 42 }: { children: ReactNode; width?: number; fontSize?: number }) {
  return (
    <div className="relative shrink-0" style={{ width, height: 99 }}>
      <Img src={asset("ribbon.png")} className="absolute inset-0 max-w-none" style={{ width, height: 99 }} />
      <span
        className="absolute inset-x-0 flex items-center justify-center whitespace-nowrap text-white"
        style={{ top: 8, height: 62, fontFamily: SERIF, fontSize, fontWeight: 700, letterSpacing: "0.2em", paddingLeft: "0.2em", textShadow: "0 2px 4px rgba(70,40,10,.65)" }}
      >
        {children}
      </span>
    </div>
  );
}

/** 置中的緞帶標題＋兩側金色細線；緞帶寬度依字數調整 */
export function SectionTitle({ children, text }: { children?: ReactNode; text: string }) {
  const width = Math.max(452, Math.min(760, text.length * 62 + 90));
  const line = <div className="mt-[60px] h-[2px] flex-1 self-start bg-[#cfa877]" />;
  return (
    <div className="flex items-start gap-[7px] px-[63px]">
      {line}
      <Ribbon width={width}>{children ?? text}</Ribbon>
      {line}
    </div>
  );
}
