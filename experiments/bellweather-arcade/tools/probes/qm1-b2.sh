#!/bin/bash
# Task QM1: every look of batch 2 at ONE size, in one hold of a look slot:  node tools/lock.mjs look qm1 -- bash tools/probes/qm1-b2.sh 844x390
S=E:/Projects/VibeLearn/_scratch_review/qm1; export TMP=$S/tmp TEMP=$S/tmp; [ "$VL_CHIP" ] || export VL_LOOK=1
z=$1; n=${z%x*}${VL_CHIP:+-logic}; O=$S/b2-$n; R=$S/game-a/out; mkdir -p $O; P=tools/probes
run() { local f=$1; shift; [ "$ONLY" ] && [[ ",$ONLY," != *",$f,"* ]] && return; timeout 900 node "$@" > $O/$f.txt 2>&1; echo "$f rc $?"; }
run make $P/qm1-make.mjs --root $R --out $O/make --size $z --cost 1
run red $P/qm1-make.mjs --root $R --out $O/red --size $z --word "a red kite"
run words $P/as1-look.mjs --root $R --out $O/words --size $z --words "gravestone@1+2+3,many@3,bigger@2+2;bridge@5,bigger@2+2;bird@2+.25+.25+.25;full moon@4,top hat@4,beach ball@4,christmas tree@4"
for p in fan dog quiet script; do run $p $P/qm1-b2.mjs $R $O/$p $z $p; done
run lost $P/pl1-look.mjs $R $O/lost $z words,dark,letters,miss,open,cross
run page $P/pl1-look.mjs $R $O/page $z page
run snag $P/pl1-look.mjs $R $O/snag $z snag2
echo END
