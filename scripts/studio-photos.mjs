// 從月刊 PDF 抽出所有會員的去背照（PNG），用照片下方的姓名自動命名，存進本機照片庫 studio/photos/（不進 git）
// 抽出來的照片可以在後台「會員總名單」上傳
// 用法：npm run studio:photos -- 2026-11-001
//   讀取 pdf/2026-11-001.pdf
//   輸出 studio/photos/<姓名>.png；同一人有不同照片時存成 <姓名>-2.png、<姓名>-3.png
//   對不到姓名的去背圖放在 studio/photos/_未對應/，請人工確認後改名
// 已經存在的檔案不會被覆蓋，所以之後每期都可以跑一次，把新會員的照片補進照片庫
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";

const id = process.argv[2];
if (!id) {
  console.error("請指定期別，例如：npm run studio:photos -- 2026-11-001");
  process.exit(1);
}

// 月刊字型缺字造成的錯誤姓名（PDF 文字層 → 正確姓名）
const NAME_FIXES = { 謝昀: "謝昀喆" };

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "studio", "photos");
const unmatchedDir = path.join(outDir, "_未對應");
await mkdir(unmatchedDir, { recursive: true });

const multiply = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** 圖片在頁面上的範圍（PDF 座標，y 往上） */
function boundsOf(ctm) {
  const pts = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([x, y]) => [ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** 去背人像：有透明背景、主體不透明，而且不是細長的裝飾圖 */
function looksLikeCutout(img, box) {
  if (img.kind !== 3 || !img.data) return false; // 3 = RGBA
  if (img.width * img.height < 60000) return false; // 麥穗、徽章等小圖
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  if (w < 120 || h < 150 || h / w < 0.5 || h / w > 3.2) return false;
  let clear = 0;
  let solid = 0;
  const step = 16;
  for (let i = 3; i < img.data.length; i += 4 * step) {
    if (img.data[i] < 10) clear++;
    else if (img.data[i] > 245) solid++;
  }
  const total = img.data.length / 4 / step;
  // 有些人像四周留很多透明邊，不透明的部分可能只佔一成
  if (clear / total < 0.08 || solid / total < 0.08) return false;
  // 排除單色的陰影、色塊：真人照片的亮度變化大
  let sum = 0;
  let sq = 0;
  let n = 0;
  for (let i = 0; i < img.data.length; i += 4 * step) {
    if (img.data[i + 3] < 245) continue;
    const l = (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3;
    sum += l;
    sq += l * l;
    n++;
  }
  return Math.sqrt(sq / n - (sum / n) ** 2) > 25;
}

const isName = (s) => /^[一-鿿]{2,3}$/.test(s);

/** 找照片正下方（或下半部重疊）最近、字最大的姓名 */
function nameFor(box, names) {
  const cx = (box.x0 + box.x1) / 2;
  const h = box.y1 - box.y0;
  let best = null;
  for (const n of names) {
    if (n.x1 < box.x0 - 40 || n.x0 > box.x1 + 40) continue; // 水平方向要對得上
    const below = box.y0 - n.y; // 姓名在照片下緣以下多少
    if (below < -h * 0.5 || below > 260) continue;
    const score = Math.abs(below) + Math.abs((n.x0 + n.x1) / 2 - cx) * 0.5 - n.size * 2;
    if (!best || score < best.score) best = { name: NAME_FIXES[n.str] ?? n.str, score };
  }
  return best;
}

function toPng(img) {
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext("2d");
  const data = ctx.createImageData(img.width, img.height);
  data.data.set(img.data);
  ctx.putImageData(data, 0, 0);
  return canvas.encode("png");
}

// 照片庫裡已有的圖（記在 .hashes.json，避免重複存同一張）
const seen = new Set();
const hashFile = path.join(outDir, ".hashes.json");
const hashes = existsSync(hashFile) ? JSON.parse(await readFile(hashFile, "utf8")) : {};
for (const h of Object.keys(hashes)) seen.add(h);

const pdf = await getDocument({ data: new Uint8Array(await readFile(path.join(root, "pdf", `${id}.pdf`))) }).promise;

// 先收集每張去背圖在各頁出現的位置與對應姓名，再挑最明確的一次命名
/** @type {Map<string, { img: any, page: number, match: { name: string, score: number } | null }>} */
const found = new Map();

for (let p = 1; p <= pdf.numPages; p++) {
  const page = await pdf.getPage(p);
  const ops = await page.getOperatorList();
  const names = (await page.getTextContent()).items
    .filter((t) => isName(t.str.trim()))
    .map((t) => ({ str: t.str.trim(), x0: t.transform[4], x1: t.transform[4] + t.width, y: t.transform[5], size: Math.abs(t.transform[3]) }));

  let ctm = [1, 0, 0, 1, 0, 0];
  const stack = [];
  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i];
    const args = ops.argsArray[i];
    if (fn === OPS.save) stack.push(ctm);
    else if (fn === OPS.restore) ctm = stack.pop() ?? ctm;
    else if (fn === OPS.transform) ctm = multiply(ctm, args);
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(ctm);
      if (args[0]) ctm = multiply(ctm, args[0]);
    } else if (fn === OPS.paintFormXObjectEnd) ctm = stack.pop() ?? ctm;
    else if (fn === OPS.paintImageXObject) {
      const objId = args[0];
      // 跨頁共用的圖（g_ 開頭）放在 commonObjs
      const objs = objId.startsWith("g_") ? page.commonObjs : page.objs;
      const img = await new Promise((resolve) => (objs.has(objId) ? resolve(objs.get(objId)) : objs.get(objId, resolve)));
      const box = boundsOf(ctm);
      if (!img || !looksLikeCutout(img, box)) continue;

      const hash = createHash("md5").update(img.data).digest("hex");
      if (seen.has(hash)) continue;
      const match = nameFor(box, names);
      const prev = found.get(hash);
      if (!prev || (match && (!prev.match || match.score < prev.match.score))) found.set(hash, { img, page: p, match });
    }
  }
  page.cleanup();
}

const saved = [];
const unmatched = [];
for (const [hash, { img, page, match }] of found) {
  let file;
  if (match) {
    file = path.join(outDir, `${match.name}.png`);
    for (let n = 2; existsSync(file); n++) file = path.join(outDir, `${match.name}-${n}.png`);
  } else {
    file = path.join(unmatchedDir, `${id}-p${page}-${unmatched.length + 1}.png`);
  }
  await writeFile(file, await toPng(img));
  hashes[hash] = path.relative(outDir, file);
  (match ? saved : unmatched).push(`${path.relative(root, file)}（第 ${page} 頁，${img.width}×${img.height}）`);
}

await writeFile(hashFile, JSON.stringify(hashes, null, 2));
console.log(`對應到姓名：${saved.length} 張`);
saved.forEach((s) => console.log("  " + s));
console.log(`對不到姓名：${unmatched.length} 張（在 studio/photos/_未對應/，請確認後改名）`);
unmatched.forEach((s) => console.log("  " + s));
