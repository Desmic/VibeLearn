#!/bin/bash
# Task JN1: the ten on the split files, both sizes under ONE look ticket, moving things as strips of stills and as a silent film.
#   bash tools/probes/jn1-look.sh logic     the same steps on the Intel chip first (what it does; 844x390 only)
#   node tools/lock.mjs look jn1 -- bash tools/probes/jn1-look.sh      the look; last words "JN1 LOOK ENDED"
S=E:/Projects/VibeLearn/_scratch_review/jn1
cd E:/Projects/VibeLearn/experiments/bellweather-arcade || exit 1
export TEMP=$S/tmp TMP=$S/tmp
# 1 the rooster by itself, from close; the telephone; the thunder    2 the sheep walks    3 the egg rocks and hatches; two names said (morning: after the loss unmet words fall to letters)
A="bell+bird@1.5,near rooster@2.4,strip rooster@6x250,bell+bell@3,cloud+bell@3;bell+cloud@1.2,strip sheep@20x150,near sheep@2.2;bird+bird@1,strip egg@22x200,say paper crane@1+3,say wishing well@1+3"
# 4 the oak in the court: comes up, leans, lies    5 the oak over the gap: he crosses, it rolls away
B="tree+bell@2,strip oak@30x120"
C="q=pf3=gap,tree+bell@2,strip gap@70x100"
# 6 after the loss: the dark lit, the crane goes under the shut door    7 the hole, the thrown star, the well
D="lose,star@2,go 2.5,-8.6,face 2.5,-11,kite+bird@g+.8,strip crane@30x60"
E="lose,star+dark@g+1,strip hole@14x150,kite+star@1,strip thrown@24x100,star+fountain@2"
run() { node tools/probes/jn1-play.mjs --root $S/game-b/out --out $S/run/$1 --size $2 --steps "${STEPS:-$A;$B;$C;$D;$E}"; echo "$1 rc $?"; }
if [ "$1" = logic ]; then export VL_CHIP=intel; run m-logic 844x390; echo "JN1 LOGIC ENDED"; exit; fi
export VL_LOOK=1
for z in 844x390 1920x1080; do export VL_VIDEO=$S/run/m-$z/film; run m-$z $z; done
echo "JN1 LOOK ENDED"
