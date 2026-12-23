#!/bin/bash
# Task PB1: the split wiring tried on a TEXT copy of TODAY's src (no build, no window): jn1, rd1, then mine (--check first, then written), the dark's shader text, the type check.
# _scratch_review/pb1/today is mine; node_modules in it is a JUNCTION to the game's own: never remove that folder recursively.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/pb1; D=$S/today
export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1 PYTHONDONTWRITEBYTECODE=1; mkdir -p "$D/src"
[ -e "$D/node_modules" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/node_modules' -Target '$G/node_modules' | Out-Null"
cp "$G/tsconfig.json" "$D/"; cp -r "$G/src/." "$D/src/"
for s in jn1-wire-split rd1-split-wire; do python "$G/tools/probes/$s.py" "$D/src" > "$S/$s.log" 2>&1 && echo "$s goes in" || { echo "$s STOPS"; tail -5 "$S/$s.log"; exit 3; }; done
python "$G/tools/probes/pb1-wire-split.py" "$D/src" --check || exit 3; python "$G/tools/probes/pb1-wire-split.py" "$D/src" | tail -1
node "$G/tools/probes/pb1-dark-shader.mjs" "$D/src"
cd "$D" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > "$S/split-tsc.log" 2>&1; echo "split tsc $? ($(grep -c 'error TS' "$S/split-tsc.log") errors)"; grep "error TS" "$S/split-tsc.log" | cut -c1-260 | head -20
echo "split try over"
