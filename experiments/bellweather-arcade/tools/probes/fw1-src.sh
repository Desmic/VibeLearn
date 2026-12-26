#!/bin/bash
# (task FW1) only src has changed since tools/probes/fw1-build.sh: compile it aside, then swap it into the same copy's out/.   bash tools/probes/fw1-src.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/fw1; D=$S/game-a; rm -f $S/swapped
cp -r "$G/src/." "$D/src/"; cd "$D" && mkdir -p new/out/src && cp -r out/src/. new/out/src/ && node node_modules/typescript/bin/tsc -p tsconfig.build.json --outDir new/out/src; (cd new && PYTHONUTF8=1 python ../tools/fiximports.py)
until [ -e $S/swap-now ]; do sleep 1; done; rm $S/swap-now
cp -r new/out/src/. out/src/; cat src/city/duel.css src/style.css > out/style.css; node tools/lib/build-id.mjs --write > /dev/null; cat out/build.json; date > $S/ready; touch $S/swapped
