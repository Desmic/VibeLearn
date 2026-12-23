#!/bin/bash
# Task MW1 (from jn1-build.sh): the working tree in ONE copy, over itself each time (never touching out/): _scratch_review/mw1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. After the copying, mw1-compile.py and
# mw1-split-wire.py put MW1's lines into the COPY. "types" as first word: check types only.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/mw1/game-a
export TEMP=E:/Projects/VibeLearn/_scratch_review/mw1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/mw1/tmp TMPDIR=E:/Projects/VibeLearn/_scratch_review/mw1/tmp   # (drive C is nearly full)
if [ "$1" != built ]; then   # ("built": the copy is there and typed already, only build it)
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
export PYTHONUTF8=1
W=jn1-wire.py; [ -f "$D/src/city/play-making.ts" ] && W=jn1-wire-split.py; python "$G/tools/probes/$W" "$D/src" || echo "THE JOINS ARE NOT IN THIS COPY"   # (JN1's lines, for one joined thing)
python "$G/tools/probes/mw1-compile.py" "$D/src/kit/compile.ts" "$D/src/kit/compile.ts" && python "$G/tools/probes/mw1-split-wire.py" "$D/src" || exit 3
cd "$D" || exit 1
node node_modules/typescript/bin/tsc --noEmit > tsc.log 2>&1; echo "tsc exit $?"; head -30 tsc.log
[ "$1" = types ] && exit
fi; cd "$D" || exit 1
bash tools/build.sh > build.log 2>&1; python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; echo "BUILD ENDED $rc"; exit $rc
