#!/bin/bash
# Task HN1 (from mi1-build.sh): the working tree in ONE copy, over itself each time, with the hands joined in the copy: _scratch_review/hn1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.  bash tools/probes/room.sh 4 bash tools/probes/hn1-build.sh [fast]
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/hn1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp; mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
PYTHONUTF8=1 python "$G/tools/probes/hn1-wire.py" "$D/src" || exit 3
cd "$D" || exit 2; if [ "$1" != "fast" ]; then node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; echo "tsc $? ($(grep -c 'error TS' tsc.log) errors)"; grep "error TS" tsc.log | head -20; fi
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
