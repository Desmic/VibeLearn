#!/bin/bash
# Task SY1 (from jn1-build.sh): build the working tree in ONE copy, over itself each time (never touching out/): _scratch_review/sy1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
# After the copying, sy1-split-wire.py puts the talk's lines into the COPY's play files and dream.ts. "types" as first word: check types only.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/sy1/game-a
export TEMP=E:/Projects/VibeLearn/_scratch_review/sy1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/sy1/tmp TMPDIR=E:/Projects/VibeLearn/_scratch_review/sy1/tmp   # (drive C is nearly full)
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
# after the split (SP1) the same lines go into city/play-making.ts, play-ctx.ts and play.ts (the sign of the split is src/run/run-ctx.ts; src/run/ stood there before)
W=sy1-split-wire.py
PYTHONUTF8=1 python "$G/tools/probes/$W" "$D/src" || exit 3
cd "$D" || exit 1
if [ "$1" = types ]; then node node_modules/typescript/bin/tsc --noEmit > types.log 2>&1; grep -c "error TS" types.log; head -40 types.log; exit; fi
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -30; cat out/build.json; echo; exit $rc
