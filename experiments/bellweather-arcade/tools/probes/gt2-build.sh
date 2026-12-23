#!/bin/bash
# Task GT2 (from jn1-build.sh): the working tree in ONE copy, built over itself (never touching out/): _scratch_review/gt2/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. Never run it while a probe runs on the copy.
# After the copying, gt2-wire.py puts the face's lines into the COPY. "types" as first word: check types only.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/gt2
D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp   # (drive C is nearly full)
mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
PYTHONUTF8=1 python "$G/tools/probes/gt2-wire.py" "$D/src" || exit 3
cd "$D" || exit 1
if [ "$1" = types ]; then npx tsc --noEmit > "$S/types.log" 2>&1; echo "types: exit $?"; exit; fi
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -q "error TS1[0-9][0-9][0-9]:" build.log && rc=4   # (TS1xxx: it does not parse,a file of somebody else's caught half-way: build again, never look at this one)
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
