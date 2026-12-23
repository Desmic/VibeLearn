#!/bin/bash
# Task UI1 (from zn1-build.sh): the working tree built into ONE copy, over in place: _scratch_review/ui1/game-a (node_modules and
# public are JUNCTIONS to the game's own: never remove that folder recursively).   bash tools/probes/ui1-build.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/ui1/game-a
mkdir -p "$D/tools" "$D/src"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\ui1\game-a\\$l' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
