#!/bin/bash
# Task ZF1 (from ag2-build.sh): build the game's current source in a copy of its own (never touching out/):
# _scratch_review/zf1/game-<label>, node_modules a junction to the game's own (never remove that folder recursively).
#   bash tools/probes/zf1-build.sh after          -> _scratch_review/zf1/game-after/out
#   ZF1_BEFORE=1 bash tools/probes/zf1-build.sh before   (ZF1's files as committed, and the model as it was before ZF1)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/zf1/game-$1
[ -n "$1" ] || { echo "label?"; exit 2; }
mkdir -p "$D"
[ -e "$D/node_modules" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\zf1\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
[ -d "$D/public" ] || cp -r "$G/public" "$D/public"
cp "$G/public/characters/zip-v4.glb" "$G/public/characters/zip-v4.json" "$D/public/characters/"
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
[ -d "$D/src" ] && mv "$D/src" "$D/src.old-$(date +%H%M%S)"; cp -r "$G/src" "$D/src"
mkdir -p "$D/tools"; cp -r "$G/tools/." "$D/tools/"
if [ "$ZF1_BEFORE" = 1 ]; then
  for f in src/zip/zip-expressions.ts src/zip/zip-v3.ts src/first-run.ts src/worlds/first-words-run.ts; do (cd "$G" && git show "HEAD:experiments/bellweather-arcade/$f") > "$D/$f"; done
  cp "$G/public/characters/zip-v4-before-zf1.glb" "$D/public/characters/zip-v4.glb"; cp "$G/public/characters/zip-v4-before-zf1.json" "$D/public/characters/zip-v4.json"
fi
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; grep -i "error" build.log | head -5; cat out/build.json; echo
