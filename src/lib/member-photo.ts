// 會員照片的「取景」：只記錄怎麼放大、移動，原始照片不會被裁掉（之後隨時可以重新調整）
//
// 基礎比例照 001 期「會員夥伴」名冊實測（39 個圓框，第 10～13 頁）：
//   取景框 寬:高 = 15:16（實測中位數 0.939）
//   頭頂貼齊框頂，直徑等於框寬的圓框對齊框底（頭頂平均超出圓框 6.1%，正好是 1 - 15/16）
//   獎狀旁的人像實測約 0.91，也用同一個比例

export const PHOTO_RATIO = 15 / 16;

/** 下巴參考線：名冊裡頭部約佔取景高度的三分之一 */
export const CHIN_GUIDE = 0.33;

/**
 * s：照片寬度是取景框寬度的幾倍
 * x：照片左緣在框內的位置（以框寬為單位）
 * y：照片上緣在框內的位置（以框高為單位）
 */
export type PhotoCrop = { s: number; x: number; y: number };

/** 沒調整過：照片寬度填滿取景框、上緣對齊 */
export const DEFAULT_CROP: PhotoCrop = { s: 1, x: 0, y: 0 };

export function isValidCrop(c: unknown): c is PhotoCrop {
  if (!c || typeof c !== "object") return false;
  const { s, x, y } = c as Record<string, unknown>;
  return [s, x, y].every((v) => typeof v === "number" && Number.isFinite(v)) && (s as number) >= 0.1 && (s as number) <= 10 && Math.abs(x as number) <= 10 && Math.abs(y as number) <= 10;
}

/** 套用取景的 <img> 樣式（放在 position: relative 的取景框裡） */
export const cropImageStyle = (crop: PhotoCrop = DEFAULT_CROP) =>
  ({
    position: "absolute",
    maxWidth: "none",
    width: `${crop.s * 100}%`,
    height: "auto",
    left: `${crop.x * 100}%`,
    top: `${crop.y * 100}%`,
  }) as const;

/**
 * 用透明背景自動算取景：以頭頂到上半身的肩寬為準，讓每個人頭部大小接近
 * box：不透明區域在照片裡的範圍（0～1）；shoulder：上半段的最大寬度（0～1）；aspect：照片 高/寬
 */
export function autoCrop(box: { top: number }, shoulder: { left: number; right: number }, aspect: number): PhotoCrop {
  const width = Math.max(0.05, shoulder.right - shoulder.left);
  const s = 0.86 / width; // 肩寬約佔框寬 86%
  const x = 0.5 - ((shoulder.left + shoulder.right) / 2) * s;
  const heightInFrames = s * aspect * PHOTO_RATIO; // 照片高度是框高的幾倍
  const y = 0.015 - box.top * heightInFrames; // 頭頂留一點點空間
  return { s: round(s), x: round(x), y: round(y) };
}

const round = (n: number) => Math.round(n * 10000) / 10000;
