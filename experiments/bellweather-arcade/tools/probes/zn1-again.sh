#!/bin/bash
# Task ZN1: my files as they are now, compiled again into a build made by zn1-build.sh (its other files stay as they were):  bash tools/probes/zn1-again.sh w1
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; D=E:/Projects/VibeLearn/_scratch_review/zn1/game-$1; [ -e "$D/out/build.json" ] || { echo "no build $1"; exit 2; }
for f in $(grep '^MINE=' "$G/tools/probes/zn1-build.sh" | sed 's/MINE="//;s/ \$ZN1_MORE"//'); do [ -e "$G/$f" ] && cp "$G/$f" "$D/$f"; done
cd "$D" && npx tsc -p tsconfig.build.json; PYTHONUTF8=1 python tools/fiximports.py; node tools/lib/build-id.mjs --write > /dev/null; cat out/build.json
