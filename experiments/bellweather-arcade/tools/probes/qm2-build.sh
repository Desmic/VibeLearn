#!/bin/bash
# Task QM2 (from pl1-build.sh): build the working tree in ONE copy, over itself each time (never touching out/): _scratch_review/qm2/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/qm2/game-a
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
# QM2_PATCH=<python file>: edits not yet in the checkout, made in the copy only (it runs in the copy's folder)
if [ -n "$QM2_PATCH" ]; then (cd "$D" && PYTHONUTF8=1 python "$QM2_PATCH") || exit 1; fi
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
