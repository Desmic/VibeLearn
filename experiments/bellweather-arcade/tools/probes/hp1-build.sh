#!/bin/bash
# Task HP1 (from jg1-build.sh): the working tree in ONE copy, with JG1's leap and the high place wired into the copy: _scratch_review/hp1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/hp1; D=$S/game-a; J=E:/Projects/VibeLearn/_scratch_review/jg1/game-a
export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1; mkdir -p "$D/src" "$D/tools" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done; cp -r "$G/tools/." "$D/tools/"
for from in checkout jg1; do   # (the checkout may be half way through its split: then JG1's own copy, which has the leap in it already)
  if [ $from = checkout ]; then cp -r "$G/src/." "$D/src/"; python "$G/tools/probes/jg1-wire.py" "$D/src" > "$S/wire.log" 2>&1; w=$?
  else cp -r "$J/src/." "$D/src/"; cp "$G/src/city/high-place.ts" "$D/src/city/"; cp "$G/src/worlds/first-words-high-place.ts" "$D/src/worlds/"; : > "$S/wire.log"; w=0; fi
  [ $w = 0 ] && { python "$G/tools/probes/hp1-wire.py" "$D/src" >> "$S/wire.log" 2>&1; w=$?; }
  cd "$D" || exit 2; [ $w = 0 ] || { echo "$from: a wire stopped: $(tail -n 1 "$S/wire.log")"; continue; }
  node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > "$S/tsc-copy.txt" 2>&1; echo "$(date +%H:%M:%S) $from: types, exit $?"; head -n 8 "$S/tsc-copy.txt"
  if grep -qE "error TS(1[0-9]{3}|2307|2305):" "$S/tsc-copy.txt"; then echo "$from: not whole just now"; continue; fi
  bash tools/build.sh > "$S/build-log.txt" 2>&1; rc=$?; [ $rc = 0 ] && [ -f out/build.json ] && { echo "BUILT from $from: $(cat out/build.json)"; exit 0; }; echo "$from: build exit $rc"; tail -n 5 "$S/build-log.txt"
done
echo "NOT BUILT"; exit 3
