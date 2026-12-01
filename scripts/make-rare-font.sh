#!/bin/sh
# 重新產生罕用字網頁字型 public/fonts/rare-cjk.woff2
# 一般字型沒有收的罕用字（例如會員姓名的「𩢴」U+298B4）加進 scripts/rare-chars.txt，再執行：
#   1. 下載 PlangothicP1-Regular.ttf（遍黑體，SIL OFL）：
#      https://github.com/Fitzgerald-Porthmouth-Koenigsegg/Plangothic_Project/releases
#   2. pip install fonttools brotli
#   3. sh scripts/make-rare-font.sh /path/to/PlangothicP1-Regular.ttf
# 加了新字之後，記得把 globals.css 裡 @font-face 的 unicode-range 一起補上
set -e
cd "$(dirname "$0")/.."
pyftsubset "$1" --text-file=scripts/rare-chars.txt --flavor=woff2 --output-file=public/fonts/rare-cjk.woff2 \
  --layout-features='' --no-hinting --desubroutinize
echo "完成：public/fonts/rare-cjk.woff2"
