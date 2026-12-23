#!/bin/bash
# Task MF2 (from zn1-build.sh): the working tree's src built into ONE copy, over itself in place (never touching out/): _scratch_review/mf2/game-a.
# Its node_modules and public are JUNCTIONS to the game's own (never remove that folder recursively).   bash tools/probes/mf2-build.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/mf2/game-a
mkdir -p "$D/tools"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '${D//\//\\}\\$l' -Target '${G//\//\\}\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src" "$D/"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
