// 模組：圖片頁（整頁圖片，例如 Canva 做好的封面）
import { Img, PAGE_H, PAGE_W } from "../theme";

export default function ImagePageView({ image }: { image?: string }) {
  if (!image) {
    return (
      <div className="flex items-center justify-center bg-stone-200 text-[60px] text-stone-500" style={{ width: PAGE_W, height: PAGE_H }}>
        尚未上傳圖片
      </div>
    );
  }
  return <Img src={image} style={{ width: PAGE_W, height: PAGE_H, objectFit: "cover" }} />;
}
