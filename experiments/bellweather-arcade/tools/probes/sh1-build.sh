#!/bin/bash
# Task SH1 (from ag2-build.sh): build in a copy of its own (never touching out/, which other workers serve):
# _scratch_review/sh1/game-<label>, its node_modules a junction to the game's own (never remove that folder recursively).
# A fresh label each time (build.sh empties out/ first).
#   bash tools/probes/sh1-build.sh b0          -> the working tree's src as it stands
#   bash tools/probes/sh1-build.sh b1 b0       -> b0's src with SH1's own files (src/main.ts, src/kit/shadow-warm.ts, program-gate.ts) laid over it
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/sh1/game-$1
[ -n "$1" ] || { echo "label?"; exit 2; }
[ -e "$D" ] && { echo "$D exists: use a new label"; exit 2; }
mkdir -p "$D"
powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\sh1\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
cp -r "$G/public" "$D/public"
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
if [ -n "$2" ]; then cp -r "E:/Projects/VibeLearn/_scratch_review/sh1/game-$2/src" "$D/src"; cp "$G/src/main.ts" "$D/src/main.ts"; for k in shadow-warm program-gate; do [ -f "$G/src/kit/$k.ts" ] && cp "$G/src/kit/$k.ts" "$D/src/kit/"; done
else cp -r "$G/src" "$D/src"; fi
mkdir -p "$D/tools"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
