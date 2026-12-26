#!/bin/bash
# (task FW1) only src has changed since tools/probes/fw1-build.sh: compile it aside, then swap it into the same copy's out/.   bash tools/probes/fw1-src.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/fw1; D=$S/game-a; rm -f $S/swapped
cp -r "$G/src/." "$D/src/"; cd "$D" || exit 1; mkdir -p aside/out/src
for e in out/src/*; do [ "$(basename $e)" = src ] || cp -r $e aside/out/src/; done; echo "copied $(date +%T)"
node node_modules/typescript/bin/tsc -p tsconfig.build.json --outDir aside/out/src; echo "compiled $(date +%T)"; (cd aside && PYTHONUTF8=1 python ../tools/fiximports.py)
until [ -e $S/swap-now ]; do sleep 1; done; rm $S/swap-now
cp -r aside/out/src/. out/src/; cat src/city/duel.css src/style.css > out/style.css; node tools/lib/build-id.mjs --write > /dev/null; cat out/build.json; [ -n "$FW1_PATCH" ] && PYTHONUTF8=1 python "$FW1_PATCH"; date > $S/ready; touch $S/swapped
