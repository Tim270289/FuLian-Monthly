import { cropImageStyle, PHOTO_RATIO, type PhotoCrop } from "@/lib/member-photo";

// 套用取景後的會員照片（15:16），circle 時加上月刊名冊的圓框底色：頭可以超出圓框上緣
export default function MemberPhoto({
  photo,
  crop,
  alt,
  circle,
  circleColor = "#1b2a4e",
  className = "",
}: {
  photo?: string;
  crop?: PhotoCrop;
  alt: string;
  circle?: boolean;
  circleColor?: string;
  className?: string;
}) {
  return (
    <div className={`relative w-full ${className}`} style={{ aspectRatio: PHOTO_RATIO }}>
      {circle && <div className="absolute inset-x-0 bottom-0 aspect-square rounded-full" style={{ background: circleColor }} />}
      {/* 下半部照圓框裁切、上方開放（寬:高 = 15:16，所以下方圓角的垂直半徑是高度的 46.875%） */}
      <div className="absolute inset-0 overflow-hidden" style={circle ? { borderRadius: "0 0 50% 50% / 0 0 46.875% 46.875%" } : undefined}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- 照片來自 Vercel Blob，取景用絕對定位
          <img src={photo} alt={alt} loading="lazy" draggable={false} style={cropImageStyle(crop)} />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-stone-400">無照片</span>
        )}
      </div>
    </div>
  );
}
