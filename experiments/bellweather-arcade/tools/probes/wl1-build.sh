#!/bin/bash
# Task WL1 (from zn1-build.sh): build into ONE copy, _scratch_review/wl1/game-a, over itself. Its node_modules and public are JUNCTIONS to the
# game's own: never remove that folder recursively.
#   bash tools/probes/wl1-build.sh all     the working tree as it is
#   bash tools/probes/wl1-build.sh mine    the copy's own src with only $WL1_FILES taken from the working tree (a like-for-like pair)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/wl1
D=$S/game-a
MINE="src/city/court-paint.ts src/city/way-dress.ts src/city/court-place.ts src/city/city.ts src/worlds/first-words-city.ts src/kit/water.ts src/kit/half-garden.ts src/kit/wall-spray.ts src/kit/styled-water.ts src/kit/lake-wall.ts $WL1_FILES"
mkdir -p "$D/tools"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\wl1\game-a\\$l' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\\$l' | Out-Null"; done
if [ "$1" = mine ]; then for f in $MINE; do [ -e "$G/$f" ] && cp "$G/$f" "$D/$f"; done
else rm -rf "$D/src"; for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done; cp -r "$G/src" "$D/src"; cp -r "$G/tools/." "$D/tools/"; fi
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
