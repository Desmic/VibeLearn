#!/bin/bash
# Task PB1 (from pb1-build.sh): the working tree in ONE copy, over itself each time, with the pairs and the way out wired into the copy: _scratch_review/pb1/game-a.
# Before the split: jn1-wire.py, pb1-wire.py. After it (the sign is src/run/run-ctx.ts, not the folder src/run/, which is older): jn1-wire-split.py, rd1-split-wire.py, pb1-wire-split.py.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.  bash tools/probes/pb1-build.sh [fast|code]
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/pb1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1; mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
mkdir -p "$D/src" "$D/tools"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
if [ -f "$G/src/run/run-ctx.ts" ]; then wires="jn1-wire-split rd1-split-wire pb1-wire-split"; else wires="jn1-wire pb1-wire"; fi; echo "wiring: $wires"
for w in $wires; do python "$G/tools/probes/$w.py" "$D/src" || exit 3; done
cd "$D" || exit 2; if [ "$1" != fast ] && [ "$1" != code ]; then node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; echo "tsc $? ($(grep -c 'error TS' tsc.log) errors)"; grep "error TS" tsc.log | head -20; fi
# "code": the pictures, voices and three.js already lie in out/ from the build before; only the code is made again (the whole copy takes a quarter of an hour on a busy PC)
if [ "$1" = code ]; then { node node_modules/typescript/bin/tsc -p tsconfig.build.json; cat src/city/duel.css src/style.css > out/style.css; python tools/fiximports.py; node tools/lib/build-id.mjs --write; } > build.log 2>&1; grep "error TS" build.log | head -20; cat out/build.json; exit; fi
bash tools/build.sh > build.log 2>&1; python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo; exit $rc
