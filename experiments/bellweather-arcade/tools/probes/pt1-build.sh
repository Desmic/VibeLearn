#!/bin/bash
# Task PT1 (from fg1-build.sh): the working tree in ONE copy, over itself each time, with the great tree wired into the copy: _scratch_review/pt1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. Never run it while a run of PT1's waits in the queue.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/pt1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp; mkdir -p "$D/src" "$D/tools" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
cd "$G" || exit 2; cp index.html tsconfig.json tsconfig.build.json package.json "$D/"; cp -r src/. "$D/src/"; cp -r tools/. "$D/tools/"
PYTHONUTF8=1 python tools/probes/pt1-wire.py "$D/src" > "$S/wire.log" 2>&1 || { tail -n 1 "$S/wire.log"; echo "PT1 BUILD ENDED 3"; exit 3; }
cd "$D" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; echo "tsc $?"; grep "error TS" tsc.log | head -8
grep -q "error TS1[0-9][0-9][0-9]:" tsc.log && { echo "PT1 BUILD ENDED 4"; exit 4; }
bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; echo "PT1 BUILD ENDED $rc"; exit $rc
