#!/bin/bash
# Task FR1 (from jn1-build.sh): build the working tree in ONE copy, over itself each time: _scratch_review/fr1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
# After the copying, fr1-wire.py puts the far shore's lines into the COPY's court-place.ts. Never run it while a run of FR1's waits in the queue.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/fr1
D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp   # (drive C is nearly full)
mkdir -p "$D/src" "$D/tools" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
PYTHONUTF8=1 python "$G/tools/probes/fr1-wire.py" "$D/src" || exit 3
cd "$D" || exit 1
bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -12; cat out/build.json; echo; exit $rc
