#!/bin/bash
# Task QM1: every look of batch 1 in one hold of a look slot:  node tools/lock.mjs look qm1 -- bash tools/probes/qm1-b1.sh
S=E:/Projects/VibeLearn/_scratch_review/qm1; export TMP=$S/tmp TEMP=$S/tmp VL_LOOK=1
for z in 844x390 1920x1080; do n=${z%x*}
  node tools/probes/qm1-make.mjs --root $S/game-a/out --out $S/after$n --size $z --cost 1 > $S/after$n.txt 2>&1
  node tools/probes/as1-look.mjs --root $S/game-a/out --out $S/b1-$n --size $z --words "dragon@7+.35+.35,ride@1.5+1.5+2+2;dog@6.5,walk;gravestone@5,many@3,bigger@3.5,floating coffin@4" > $S/b1-$n.txt 2>&1
done
