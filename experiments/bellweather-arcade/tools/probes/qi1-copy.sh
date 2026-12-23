#!/bin/bash
# Task QI1: today's checkout in ONE copy, _scratch_review/qi1/game-a, with IN1's lines and then mine; types only, no build.
# node_modules and public in it are JUNCTIONS to the game's own: never remove that folder recursively.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/qi1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1; mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
python "$G/tools/probes/in1-wire.py" "$D/src" || exit 3
python "$G/tools/probes/qi1-wire.py" "$D/src" --check || exit 4
python "$G/tools/probes/qi1-wire.py" "$D/src" || exit 5
cd "$D" && node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > "$S/tsc-copy.log" 2>&1; rc=$?; head -20 "$S/tsc-copy.log"; echo "COPY tsc rc $rc"
