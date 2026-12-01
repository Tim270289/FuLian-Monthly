// 把月刊產生器做好的頁面輸出成圖片
// 用法（要先在另一個視窗開著 npm run dev）：
//   npm run studio:export -- 2026-12-002              輸出這一期所有頁面
//   npm run studio:export -- 2026-12-002 highlights   只輸出某一頁
//   npm run studio:export -- 2026-12-002 --scale 2    兩倍解析度（3200 px 寬，印刷用）
// 輸出到 studio/<期別>/export/<頁碼>-<版型>.jpg，尺寸跟網站翻書圖片一樣（1600×2133）
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const run = promisify(execFile);
const PAGE_W = 1600;
const PAGE_H = 2133;
const ORIGIN = "http://localhost:3001";
const CHROME = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].find(existsSync);

const args = process.argv.slice(2);
const scaleAt = args.indexOf("--scale");
const scale = scaleAt >= 0 ? Number(args.splice(scaleAt, 2)[1]) || 1 : 1;
const [issue, only] = args;
if (!issue) {
  console.error("請指定期別，例如：npm run studio:export -- 2026-12-002");
  process.exit(1);
}
if (!CHROME) {
  console.error("找不到 Google Chrome，請先安裝：https://www.google.com/chrome/");
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, "..");
const issueDir = path.join(root, "studio", issue);
const outDir = path.join(issueDir, "export");

const templates = (await readdir(issueDir).catch(() => []))
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.slice(0, -5))
  .filter((t) => !only || t === only);
if (templates.length === 0) {
  console.error(`studio/${issue}/ 裡找不到${only ? ` ${only}.json` : "頁面資料（.json）"}`);
  process.exit(1);
}

try {
  await fetch(`${ORIGIN}/studio`);
} catch {
  console.error("連不到本機網站，請先在另一個終端機視窗執行 npm run dev");
  process.exit(1);
}

await mkdir(outDir, { recursive: true });
const profile = await mkdtemp(path.join(tmpdir(), "fulian-studio-"));

try {
  for (const template of templates) {
    const { pageNumber } = JSON.parse(await readFile(path.join(issueDir, `${template}.json`), "utf8"));
    const url = `${ORIGIN}/studio/${issue}/${template}?export=1`;
    const png = path.join(profile, `${template}.png`);
    await run(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      `--user-data-dir=${profile}`,
      `--force-device-scale-factor=${scale}`,
      `--window-size=${PAGE_W},${PAGE_H}`,
      // 等字型與照片載完再截圖
      "--virtual-time-budget=15000",
      `--screenshot=${png}`,
      url,
    ]);

    // 截圖轉成 JPG，並確保尺寸剛好是一頁
    const image = await loadImage(await readFile(png));
    const canvas = createCanvas(PAGE_W * scale, PAGE_H * scale);
    canvas.getContext("2d").drawImage(image, 0, 0);
    const name = `${String(pageNumber ?? 0).padStart(2, "0")}-${template}.jpg`;
    await writeFile(path.join(outDir, name), await canvas.encode("jpeg", 90));
    console.log(`完成 studio/${issue}/export/${name}`);
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}
