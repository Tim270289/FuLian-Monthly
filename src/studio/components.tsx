// 月刊產生器共用版型：裝飾用 001 期原稿抽出的素材（studio/assets/），尺寸照原稿實測。
// 頁面固定 1600×2133 px（跟網站翻書圖片同尺寸）
import type { CSSProperties, ReactNode } from "react";

export const PAGE_W = 1600;
export const PAGE_H = 2133;

export const NAVY = "#1d2a4b";
export const PAPER = "#f8f7f5";

const SERIF = '"Noto Serif TC", "Songti TC", "FuLian Rare", serif';
const SANS = '"Noto Sans TC", "PingFang TC", "FuLian Rare", sans-serif';
export const fonts = { serif: SERIF, sans: SANS };

/** studio/assets/ 裡的素材網址 */
export const asset = (file: string) => `/studio/files/assets/${file}`;

/** 原稿標題的金色漸層字 */
export const goldText: CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #fcecc6 0%, #f1d39c 38%, #dcaa64 68%, #c48b47 86%, #e8c587 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter: "drop-shadow(0 2px 2px rgba(0,0,0,.35))",
};

// eslint-disable-next-line @next/next/no-img-element -- 本機產生器直接讀檔，不需要 next/image 最佳化
const Img = (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img alt="" {...props} />;

/** 整頁外框：紙色底、角落金色緞帶、頁碼（奇數頁在左下、偶數頁在右下） */
export function PageFrame({ pageNumber, children }: { pageNumber: number; children: ReactNode }) {
  const left = pageNumber % 2 === 1;
  return (
    <div
      id="studio-page"
      style={{ width: PAGE_W, height: PAGE_H, background: PAPER, fontFamily: SANS, color: NAVY }}
      className="relative shrink-0 overflow-hidden"
    >
      {/* 金色緞帶在內容後面（人像會疊在上面） */}
      <Img
        src={asset("corner-swoosh.png")}
        className="pointer-events-none absolute"
        style={{ top: 1888, width: 822, height: 255, [left ? "left" : "right"]: -21, transform: left ? "scaleX(-1)" : undefined }}
      />
      {children}
      <div
        style={{ [left ? "left" : "right"]: 16, fontFamily: SERIF }}
        className="absolute bottom-[16px] flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#c9a06a] bg-white text-[18px] text-[#9a6b33]"
      >
        {String(pageNumber).padStart(2, "0")}
      </div>
    </div>
  );
}

/** 頁首深藍橫幅＋金色大標題（可加兩側麥穗） */
export function PageHeader({ title, laurels }: { title: string; laurels?: boolean }) {
  return (
    <header className="absolute inset-x-0 top-0" style={{ height: 250, background: "#171f36" }}>
      <Img src={asset("header-band.png")} className="absolute" style={{ left: -4, top: 24, width: 1608, height: 226 }} />
      {laurels && (
        <>
          <Img src={asset("laurel-left.png")} className="absolute" style={{ left: 375, top: 60, width: 103, height: 179 }} />
          <Img src={asset("laurel-right.png")} className="absolute" style={{ left: 1111, top: 60, width: 114, height: 179 }} />
        </>
      )}
      <h1
        className="absolute inset-x-0 flex items-center justify-center leading-none"
        style={{ top: 92, height: 100, fontFamily: SERIF, fontSize: 92, fontWeight: 700, letterSpacing: "0.26em", paddingLeft: "0.26em" }}
      >
        <span style={goldText}>{title}</span>
      </h1>
    </header>
  );
}

/** 金色立體緞帶小標（原稿素材），line 為兩側細線 */
export function Ribbon({ children, width = 400, fontSize = 42 }: { children: ReactNode; width?: number; fontSize?: number }) {
  return (
    <div className="relative" style={{ width, height: 99 }}>
      <Img src={asset("ribbon.png")} className="absolute inset-0" style={{ width, height: 99 }} />
      <span
        className="absolute inset-x-0 flex items-center justify-center whitespace-nowrap text-white"
        style={{
          top: 8,
          height: 62,
          fontFamily: SERIF,
          fontSize,
          fontWeight: 700,
          letterSpacing: "0.2em",
          paddingLeft: "0.2em",
          textShadow: "0 2px 4px rgba(70,40,10,.65)",
        }}
      >
        {children}
      </span>
    </div>
  );
}

/** 置中的緞帶標題＋兩側金色細線 */
export function SectionTitle({ children, width = 452 }: { children: ReactNode; width?: number }) {
  const line = <div className="mt-[60px] h-[2px] flex-1 self-start bg-[#cfa877]" />;
  return (
    <div className="flex items-start gap-[7px] px-[63px]">
      {line}
      <Ribbon width={width}>{children}</Ribbon>
      {line}
    </div>
  );
}

/** 照片；src 為空時顯示「放照片」提示框 */
export function Photo({ src, alt, style, className }: { src?: string; alt: string; style?: CSSProperties; className?: string }) {
  if (!src) {
    return (
      <div
        style={style}
        className={`flex items-center justify-center border-4 border-dashed border-[#c9a06a] bg-[#ece6dc] text-[26px] text-[#9a6b33] ${className ?? ""}`}
      >
        放照片
      </div>
    );
  }
  return <Img src={src} alt={alt} style={style} className={className} />;
}

export { Img };
