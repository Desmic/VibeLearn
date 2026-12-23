#!/bin/bash
# Task ZP1: the wire script tried on a copy: the check, the wiring, one type check. No build, no window. From experiments/bellweather-arcade:
#   bash tools/probes/zp1-wire-try.sh <a src folder> <name of the copy under _scratch_review/zp1>
S=../../_scratch_review/zp1/$2; M=../../../experiments/bellweather-arcade/node_modules; export TEMP=E:/Projects/VibeLearn/_scratch_review/zp1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/zp1/tmp
mkdir -p $S/src && cp -r $1/. $S/src/ || { echo "TRY ENDED $2: the copy failed"; exit 1; }   # (source files only, overwritten in place)
cp src/city/zip-notices.ts $S/src/city/ && cp src/worlds/first-words-zip-notices.ts $S/src/worlds/
printf '%s\n' '{"compilerOptions":{"target":"ES2022","lib":["ES2022","DOM"],"module":"ESNext","moduleResolution":"bundler","strict":true,"skipLibCheck":true,"noEmit":true,"allowImportingTsExtensions":true,"typeRoots":["'$M'/@types"],"paths":{"three/addons/*":["'$M'/@types/three/examples/jsm/*"],"*":["'$M'/@types/*","'$M'/*"]}},"include":["src/**/*.ts"]}' > $S/tsconfig.json
python -X utf8 tools/probes/zp1-wire.py $S/src --check || { echo "TRY ENDED $2: places missing"; exit 1; }
python -X utf8 tools/probes/zp1-wire.py $S/src > /dev/null || { echo "TRY ENDED $2: not wired"; exit 1; }
node node_modules/typescript/bin/tsc --noEmit -p $S/tsconfig.json; echo "TRY ENDED $2: tsc exit $?"
