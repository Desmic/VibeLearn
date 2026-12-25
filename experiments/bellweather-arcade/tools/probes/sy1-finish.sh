#!/bin/bash
# Task SY1: the look runs of the first part, one at each size, and their sheets. bash tools/probes/sy1-finish.sh   (from the game folder)
cd "$(dirname "$0")/../.." || exit 1
S=../../_scratch_review/sy1; export TEMP='E:\Projects\VibeLearn\_scratch_review\sy1\tmp' TMP='E:\Projects\VibeLearn\_scratch_review\sy1\tmp'
for z in ${1:-844x390 1920x1080}; do w=${z%x*}
  VL_LOOK=1 node tools/probes/sy1-look.mjs --root $S/game-a/out --out $S/look2-$w --size $z --stills > $S/look2-$w.txt 2>&1
  PYTHONUTF8=1 python tools/probes/sy1-sheet.py $S/look2-$w quality/sy1/sheet2-$w.jpg $([ $w = 844 ] && echo "4 640" || echo "3 960") >> $S/look2-$w.txt 2>&1; echo "LOOK $z done" >> $S/look2-$w.txt
done
