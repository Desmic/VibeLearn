#!/bin/bash
# build.sh <label> [src folder]: a build in a copy of its own (_scratch_review/fz1/game-<label>); node_modules and public are JUNCTIONS: never remove that folder recursively
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; D=E:/Projects/VibeLearn/_scratch_review/fz1/game-$1; S=${2:-$G/src}
[ -e "$D" ] && { echo exists; exit 2; }
mkdir -p "$D/tools"
for j in node_modules public; do powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\fz1\game-$1\\$j' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\\$j' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$S" "$D/src"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; grep -i error build.log | head -8; cat out/build.json
