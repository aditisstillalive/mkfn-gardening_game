#!/usr/bin/env bash
# Capture the four judge screenshots from the game's own ?shot= scenarios and save them as JPEGs in screenshots/.
# Uses the make.fun judge-check (it also fails on any console error or network request). On machines whose headless
# Chrome renders no frames, set JUDGE_CHECK to a headful copy of it and this script runs it under Xvfb.
set -euo pipefail
cd "$(dirname "$0")/.."
raw="${SHOTS_RAW:-shots-raw}"
check="${JUDGE_CHECK:-$HOME/.makefun/judge-check.mjs}"
run=(node "$check")
if command -v xvfb-run >/dev/null && [[ "$check" == *xvfb* ]]; then run=(xvfb-run -a -s '-screen 0 1400x900x24' "${run[@]}"); fi
"${run[@]}" game '/?shot=cover' '/?shot=seasons' '/?shot=almanac' '/?shot=market' --shots "$raw"
mkdir -p screenshots
rm -f screenshots/*.jpg screenshots/*.png
names=(1-cover 2-seasons 3-almanac 4-market)
for i in 0 1 2 3; do
  python3 -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=84, optimize=True)" \
    "$raw/0$((i + 1)).png" "screenshots/${names[$i]}.jpg"
done
ls -l screenshots
