#!/bin/bash
# (task JB1) the whole wire order on text, then ONE type check of the result; no build.   bash tools/probes/jb1-try.sh <a split src> [steps]
# Result: _scratch_review/jb1/chain/result.txt (its last line begins with "TRY DONE"). chain/node_modules is a JUNCTION: never remove that folder recursively.
export PYTHONUTF8=1; G=E:/Projects/VibeLearn/experiments/bellweather-arcade; C=E:/Projects/VibeLearn/_scratch_review/jb1/chain; F=$1; shift
mkdir -p "$C"; python "$G/tools/probes/jb1-chain.py" "$F" "$C" "$@" > "$C/result.txt" 2>&1
cp "$G/tsconfig.json" "$C/"; [ -e "$C/node_modules" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$C/node_modules' -Target '$G/node_modules' | Out-Null"
cd "$C" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; t=$?
{ grep "error TS" tsc.log | cut -c1-360 | head -80; echo "TRY DONE tsc $t, errors $(grep -c 'error TS' tsc.log)"; } >> "$C/result.txt"
