#!/bin/bash
# Task RD1 (from pl1-build.sh): build the working tree in ONE copy, over itself each time (never touching out/): _scratch_review/rd1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
# After the copying, rd1-wire.py puts the rides' lines into the COPY's play.ts, dream.ts, main.ts, facade.ts and the court's rail. "types" as first word: check types only.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=${RD1_COPY:-E:/Projects/VibeLearn/_scratch_review/rd1/game-a}
# before the split has landed: SPLIT=<folder with the split src> lays those files over the copy's own
export TEMP=E:/Projects/VibeLearn/_scratch_review/rd1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/rd1/tmp TMPDIR=E:/Projects/VibeLearn/_scratch_review/rd1/tmp   # (drive C is nearly full)
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
if [ -n "$SPLIT" ]; then PYTHONUTF8=1 python -c "import sys,shutil,os; s,d=sys.argv[1:]; [(os.makedirs(os.path.dirname(d+'/'+f),exist_ok=True),shutil.copyfile(s+'/'+f,d+'/'+f)) for f in open(s+'/../committed-files.txt').read().split()]" "$SPLIT" "$D"; fi
if [ -f "$D/src/city/play-rides.ts" ]; then PYTHONUTF8=1 python "$G/tools/probes/rd1-split-wire.py" "$D/src" $WIRE || exit 3; else PYTHONUTF8=1 python "$G/tools/probes/rd1-wire.py" "$D/src" || exit 3; fi
cd "$D" || exit 1
if [ "$1" = types ]; then node node_modules/typescript/bin/tsc --noEmit 2>&1 | head -40; exit; fi   # (the compiler takes turns by itself)
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
