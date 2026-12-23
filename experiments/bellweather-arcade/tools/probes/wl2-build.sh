#!/bin/bash
# Task WL2 (from jn1-build.sh): build the working tree in ONE copy, over itself each time (never touching out/): _scratch_review/wl2/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. Never run it while a probe reads the copy.
# After the copying, wl2-wire.py puts the door, the swifts and the animal into the COPY's play.ts. "types" as first word: check types only.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/wl2; D=$S/game-a
mkdir -p "$S/tmp" "$D"; export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp   # (drive C is nearly full)
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
PYTHONUTF8=1 python "$G/tools/probes/wl2-wire.py" "$D/src" || exit 3
cd "$D" || exit 1
if [ "$1" = types ]; then npx tsc --noEmit > types.log 2>&1; rc=$?; head -40 types.log; echo "types exit $rc"; exit $rc; fi
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -12; cat out/build.json; echo; exit $rc
