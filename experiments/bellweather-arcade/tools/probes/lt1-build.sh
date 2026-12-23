#!/bin/bash
# Task LT1 (from fg1-build.sh): the working tree in ONE copy, over itself each time, with the light plan wired into the copy: _scratch_review/lt1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. Never run it while a run of LT1's waits in the queue.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/lt1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp; mkdir -p "$D/src" "$D/tools" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
cd "$G" || exit 2; cp index.html tsconfig.json tsconfig.build.json package.json "$D/"; cp -r src/. "$D/src/"; cp -r tools/. "$D/tools/"
PYTHONUTF8=1 python tools/probes/lt1-wire.py "$D/src" || exit 3
cd "$D" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; echo "tsc of the copy $?"; grep "error TS" tsc.log | head -8
grep -q "error TS1[0-9][0-9][0-9]:" tsc.log && exit 4
bash tools/build.sh > build.log 2>&1; rc=$?; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
