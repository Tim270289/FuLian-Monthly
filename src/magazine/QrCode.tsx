// 網址 → QR Code（直接畫成 SVG，預覽與發布轉圖都清楚，不用另外上傳圖片）
import QRCode from "qrcode";

export default function QrCode({ value, size, color = "#000" }: { value: string; size: number; color?: string }) {
  let qr: QRCode.QRCode;
  try {
    qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  } catch {
    return null; // 網址太長等情況：不顯示
  }
  const n = qr.modules.size;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label={value}>
      <path d={d} fill={color} />
    </svg>
  );
}
