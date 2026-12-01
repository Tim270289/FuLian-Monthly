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

/** 深藍膠囊小標（金框），例如「教育培訓＿大回顧！」，兩側有細線 */
export function Pill({ text }: { text: string }) {
  const line = <div className="h-[2px] flex-1 bg-[#cfa877]" />;
  return (
    <div className="flex items-center gap-[36px] px-[63px]">
      {line}
      <div
        className="flex h-[84px] items-center justify-center whitespace-nowrap rounded-full px-[48px]"
        style={{
          background: "linear-gradient(180deg,#2a3f66,#13203f)",
          border: "5px solid #c79a55",
          boxShadow: "0 3px 6px rgba(0,0,0,.25), inset 0 0 0 2px #e9cf98",
          fontFamily: SERIF,
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: "0.18em",
          color: "#e9cf98",
        }}
      >
        {text}
      </div>
      {line}
    </div>
  );
}

/** 簡單線條圖示（活動情報、累計成績用） */
export function Icon({ name, size = 56, color = "currentColor" }: { name: "person" | "people" | "calendar" | "pin" | "chart" | "check" | "group"; size?: number; color?: string }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: color } as const;
  switch (name) {
    case "person":
      return <svg {...p}><circle cx="12" cy="7" r="4.2" /><path d="M3.5 21c.6-4.6 4-7.4 8.5-7.4s7.9 2.8 8.5 7.4z" /></svg>;
    case "people":
      return <svg {...p}><circle cx="8.5" cy="8" r="3.4" /><circle cx="16.5" cy="9" r="2.8" /><path d="M2 20c.4-3.9 3-6.3 6.5-6.3S14.6 16.1 15 20z" /><path d="M15.4 13.9c3.2-.5 5.9 1.6 6.6 5.5h-5.3c-.2-2-.6-3.8-1.3-5.5z" /></svg>;
    case "group":
      return <svg {...p}><circle cx="12" cy="6.5" r="3" /><circle cx="5" cy="9" r="2.3" /><circle cx="19" cy="9" r="2.3" /><path d="M6.5 19c.3-3.8 2.5-6.2 5.5-6.2s5.2 2.4 5.5 6.2z" /><path d="M1 18c.2-2.7 1.8-4.4 4-4.4 1 0 1.8.3 2.5.9-.8 1-1.3 2.2-1.5 3.5z" /><path d="M23 18c-.2-2.7-1.8-4.4-4-4.4-1 0-1.8.3-2.5.9.8 1 1.3 2.2 1.5 3.5z" /></svg>;
    case "calendar":
      return <svg {...p} fill="none" stroke={color} strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /><path d="M7 14h2M11 14h2M15 14h2M7 17.5h2M11 17.5h2M15 17.5h2" strokeWidth="2.4" /></svg>;
    case "pin":
      return <svg {...p}><path d="M12 2a7.5 7.5 0 0 0-7.5 7.5C4.5 15 12 22 12 22s7.5-7 7.5-12.5A7.5 7.5 0 0 0 12 2zm0 10.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6z" /></svg>;
    case "check":
      return <svg {...p} fill="none" stroke={color} strokeWidth="2.2"><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M7.5 9l2 2 3.5-4M7.5 15.5l2 2 3.5-4" /></svg>;
    case "chart":
      return <svg {...p}><rect x="3" y="14" width="4" height="7" /><rect x="10" y="9" width="4" height="12" /><rect x="17" y="4" width="4" height="17" /></svg>;
  }
}
