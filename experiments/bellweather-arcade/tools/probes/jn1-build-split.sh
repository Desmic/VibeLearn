#!/bin/bash
# Task JN1, AFTER the split (task SP1): the working tree in a fresh copy, _scratch_review/jn1/game-b, with the joins' lines put in by
# jn1-wire-split.py. game-a stays as it is (task DU1 reads it).
#   bash jn1-build-split.sh            copy, wire, type check, build
#   bash jn1-build-split.sh types      copy, wire, type check
#   OVER=<a src folder> ... types      lay a trial of the split over the copy first (before the checkout itself is split)
# game-b/node_modules and game-b/public are JUNCTIONS to the game's own: never remove that folder recursively.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/jn1/game-b
export TEMP=E:/Projects/VibeLearn/_scratch_review/jn1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/jn1/tmp TMPDIR=E:/Projects/VibeLearn/_scratch_review/jn1/tmp
mkdir -p "$D/src" "$D/tools"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
[ -n "$OVER" ] && { [ "$1" = types ] || { echo "OVER is for types only"; exit 2; }; cp -r "$OVER/." "$D/src/"; }
PYTHONUTF8=1 python "$G/tools/probes/jn1-wire-split.py" "$D/src" || exit 3
cd "$D" || exit 1
node node_modules/typescript/bin/tsc --noEmit > tsc.txt 2>&1; t=$?; head -20 tsc.txt; echo "tsc rc $t"
[ "$1" = types ] && exit $t
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
