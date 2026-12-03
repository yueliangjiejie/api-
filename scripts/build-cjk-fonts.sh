#!/usr/bin/env bash
# Build the site's CJK webfont subsets (public/fonts/*.woff2) from Noto CJK
# (SIL Open Font License 1.1). The site's text is fixed, so the subsets are cut
# once from every character the tree renders and committed; re-run this when the
# copy gains new characters. The multi-megabyte sources are fetched to a temp
# directory and never enter the repository.
set -euo pipefail
cd "$(dirname "$0")/.."
TMP="${TMPDIR:-/tmp}/cjk-fonts"
mkdir -p "$TMP" public/fonts
BASE=https://raw.githubusercontent.com/notofonts/noto-cjk/main
fetch() {
  if [ ! -s "$TMP/$2" ] || [ "$(stat -c%s "$TMP/$2")" -lt 100000 ]; then
    curl -fsSL --max-time 600 -o "$TMP/$2" "$BASE/$1"
  fi
}
fetch Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Regular.otf serif.otf
fetch Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Bold.otf serif-b.otf
fetch Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf sans.otf
fetch Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Bold.otf sans-b.otf
node scripts/cjk-chars.mjs > "$TMP/chars.txt"
cut() {
  pyftsubset "$TMP/$1" --text-file="$TMP/chars.txt" --flavor=woff2 \
    --no-hinting --desubroutinize --layout-features='kern,liga,vert,vrt2,palt' \
    --output-file="public/fonts/$2" >/dev/null
  printf '%s %s bytes\n' "public/fonts/$2" "$(stat -c%s "public/fonts/$2")"
}
cut serif.otf serif-400.woff2
cut serif-b.otf serif-700.woff2
cut sans.otf sans-400.woff2
cut sans-b.otf sans-700.woff2
