#!/bin/bash
# Task FG1 (from mi1-build.sh): the working tree in ONE copy, over itself each time, with the figures' light wired into the copy: _scratch_review/fg1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. Never run it while a run of FG1's waits in the queue.
#   bash tools/probes/fg1-build.sh        (the compiler waits for its own turn; no room.sh. One try: if somebody's file is half written, run it again later)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/fg1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp; mkdir -p "$D/src" "$D/tools" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
cd "$G" || exit 2; cp index.html tsconfig.json tsconfig.build.json package.json "$D/"; cp -r src/. "$D/src/"; cp -r tools/. "$D/tools/"
PYTHONUTF8=1 python tools/probes/fg1-wire.py "$D/src" > "$S/wire.log" 2>&1 || { tail -n 1 "$S/wire.log"; exit 3; }
cd "$D" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; echo "tsc $?"; grep "error TS" tsc.log | head -8
grep -q "error TS1[0-9][0-9][0-9]:" tsc.log && exit 4
bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
