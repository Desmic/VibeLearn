#!/bin/bash
# Task AS1 (from cm2-build.sh): build the working tree in ONE copy, over itself: _scratch_review/as1/game-a (its node_modules and public are JUNCTIONS
# to the game's own: never remove that folder recursively).   bash tools/probes/as1-build.sh
# After copying, tools/probes/as1-wire.py puts into the COPY what the checkout does not have yet: the words "dragon" and "dog" (until WK1's word file
# imports first-words-made.ts) and the stirMade line in tickPlaces (until SP1).
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/as1/game-a
mkdir -p "$D/tools"
for j in node_modules public; do [ -e "$D/$j" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\as1\game-a\\$j' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\\$j' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src"; cp -r "$G/src/." "$D/src/"
cp -r "$G/tools/." "$D/tools/"
W=as1-wire.py; [ -f "$G/src/run/run-ctx.ts" ] && W=as1-wire-split.py   # (task AS1) this file is there only after the split of play.ts (SP1) the lines stand in other files
PYTHONUTF8=1 python "$G/tools/probes/$W" "$D/src" || exit 1   # (task AS1)
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1 || rc=$?
[ -d out/props ] && [ ! -L out/props ] && mkdir -p out/props/made-old && cp ../old3/*.glb out/props/made-old/   # (task AS1) the models as the review saw them, for made=old
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
