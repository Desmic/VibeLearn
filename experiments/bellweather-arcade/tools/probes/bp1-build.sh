#!/bin/bash
# Task BP1 (from ts4-build.sh): build the working tree in ONE copy, over itself each time (never touching out/): _scratch_review/bp1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/bp1/game-a
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1 || { rc=$?; echo "BUILD FAILED, $rc"; tail -5 build.log; exit $rc; }   # (24 Dec: a file of the old out/ was held, nothing was built, and this said 0)
PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
