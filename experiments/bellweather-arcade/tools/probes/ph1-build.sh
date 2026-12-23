#!/bin/bash
# (task PH1) Build the working tree into PH1's one copy, over in place: _scratch_review/ph1/game-a (node_modules and public are
# JUNCTIONS to the game's own: never remove that folder recursively).   bash tools/probes/room.sh 4 bash tools/probes/ph1-build.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/ph1
D=$S/game-a
mkdir -p "$D/tools" "$D/src" "$S/tmp"; export TEMP=$S/tmp TMP=$S/tmp
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -iE "error|cannot" build.log | head -8; cat out/build.json; echo "rc $rc"; exit $rc
