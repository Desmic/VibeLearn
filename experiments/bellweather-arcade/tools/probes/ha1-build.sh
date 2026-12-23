#!/bin/bash
# Task HA1 (from zm1-build.sh): one fixed copy, _scratch_review/ha1/game-a, built over in place; its node_modules and public are
# JUNCTIONS to the game's own (never remove that folder recursively).   bash tools/probes/ha1-build.sh [full]
# (without `full`, once built: the sources copied again and compiled only)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; D=E:/Projects/VibeLearn/_scratch_review/ha1/game-a; W='E:\Projects\VibeLearn'
mkdir -p "$D/tools"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$W\\_scratch_review\\ha1\\game-a\\$l' -Target '$W\\experiments\\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src" "$D/"; cp -r "$G/tools/." "$D/tools/"; cd "$D" || exit 2
if [ "$1" = full ] || [ ! -e out/build.json ]; then bash tools/build.sh > build.log 2>&1; else npx tsc -p tsconfig.build.json > build.log 2>&1; fi
[ -d out ] && cat src/city/duel.css src/style.css > out/style.css   # (the short way left the old stylesheet)
PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?; node tools/lib/build-id.mjs --write > /dev/null
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
