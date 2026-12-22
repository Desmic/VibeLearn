#!/bin/bash
# Task MF1 (from wh1-build.sh): build the working tree's src in a copy of its own (never touching out/, which other workers serve):
# _scratch_review/mf1/game-<label>, its node_modules a JUNCTION to the game's own (never remove that folder recursively).
# A fresh label each time.
#   bash tools/probes/mf1-build.sh b0
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/mf1/game-$1
[ -n "$1" ] || { echo "label?"; exit 2; }
[ -e "$D" ] && { echo "$D exists: use a new label"; exit 2; }
mkdir -p "$D"
powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\mf1\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
cp -r "$G/public" "$D/public"
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src" "$D/src"
mkdir -p "$D/tools"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
