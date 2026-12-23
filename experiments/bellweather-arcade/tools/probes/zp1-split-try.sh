#!/bin/bash
# Task ZP1: is my wire script right for the split play? A copy of today's src, the check, the wiring of that copy, one type check of it, and
# my choosing table. No build, no window. Run from experiments/bellweather-arcade.   bash tools/probes/zp1-split-try.sh
S=../../_scratch_review/zp1/src-split; export TEMP=E:/Projects/VibeLearn/_scratch_review/zp1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/zp1/tmp
mkdir -p $S/src || exit 1
cp -r src/. $S/src/ || { echo "TRY ENDED: the copy failed"; exit 1; }   # (files only: src holds no links; the copy is overwritten in place)
printf '%s\n' '{"compilerOptions":{"target":"ES2022","lib":["ES2022","DOM"],"module":"ESNext","moduleResolution":"bundler","strict":true,"skipLibCheck":true,"noEmit":true,"allowImportingTsExtensions":true,"typeRoots":["../../../experiments/bellweather-arcade/node_modules/@types"],"paths":{"*":["../../../experiments/bellweather-arcade/node_modules/@types/*","../../../experiments/bellweather-arcade/node_modules/*"]}},"include":["src/**/*.ts"]}' > $S/tsconfig.json
echo "== check"; python -X utf8 tools/probes/zp1-wire.py $S/src --check || { echo "TRY ENDED: places missing"; exit 1; }
echo "== wire"; python -X utf8 tools/probes/zp1-wire.py $S/src || { echo "TRY ENDED: not wired"; exit 1; }
echo "== types"; node node_modules/typescript/bin/tsc --noEmit -p $S/tsconfig.json; echo "tsc exit $?"
echo "== table"; node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/zp1-table.mjs > ../../_scratch_review/zp1/table-2.txt; echo "table exit $?"; tail -n 4 ../../_scratch_review/zp1/table-2.txt; grep "^ghost\|^sad" ../../_scratch_review/zp1/table-2.txt
echo "TRY ENDED"
