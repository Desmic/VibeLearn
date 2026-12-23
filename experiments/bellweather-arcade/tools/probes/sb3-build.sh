#!/bin/bash
# Task SB3 (from zn1-build.sh): the working tree's src built in ONE copy, over itself (never touching out/): _scratch_review/sb3/game-a.
# Its node_modules and public are JUNCTIONS to the game's own (never remove that folder recursively).
#   bash tools/probes/sb3-build.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/sb3/game-a
mkdir -p "$D/src" "$D/tools"
for j in node_modules public; do [ -e "$D/$j" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\sb3\game-a\\$j' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\\$j' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
