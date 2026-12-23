#!/bin/bash
# Task MW1: build the typed copy, then one look run a size, each asked for once; the second only if the first ended well and the page threw nothing.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/mw1; cd "$G" || exit 1
export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp VL_LOOK=1
bash tools/probes/mw1-build.sh built || { echo "MW1 RUNS ENDED: no build"; exit 1; }
node tools/probes/mw1-look.mjs --root $S/game-a/out --out $S/look-844 --size 844x390 || { echo "MW1 RUNS ENDED: the first run failed"; exit 1; }
if grep -q "PAGE ERROR" $S/look-844/*/log.txt; then echo "MW1 RUNS ENDED: the page threw in the first run"; exit 1; fi
node tools/probes/mw1-look.mjs --root $S/game-a/out --out $S/look-1920 --size 1920x1080 --only a,b
echo "MW1 RUNS ENDED $?"
