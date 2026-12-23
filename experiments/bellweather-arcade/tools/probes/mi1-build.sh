#!/bin/bash
# Task MI1 (from ts4-build.sh): the working tree in ONE copy, over itself each time, with Mira's minute wired into the copy: _scratch_review/mi1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.  bash tools/probes/room.sh 4 bash tools/probes/mi1-build.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/mi1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp; mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"
# somebody's file may be half written in the tree: copy, wire and check the types again until every file parses (10 times, 40 s apart), then build
for i in 1 2 3 4 5 6 7 8 9 10; do
  cd "$G"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"; PYTHONUTF8=1 python "$G/tools/probes/mi1-wire.py" "$D/src" > "$S/wire.log" 2>&1; w=$?
  cd "$D" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; t=$?; echo "$(date +%H:%M:%S) try $i: wire $w, tsc $t ($(grep -c 'error TS' tsc.log) errors)"; grep "error TS" tsc.log | head -5
  [ $w = 0 ] && ! grep -q "error TS1[0-9][0-9][0-9]:" tsc.log && break;   # (a type somebody is still writing does not stop the emit; a file that does not parse does)
  [ $w = 0 ] || tail -n 1 "$S/wire.log"; [ $i = 10 ] && exit 3; sleep 40
done
bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
