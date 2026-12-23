#!/bin/bash
# Task MF2: the Warden's scene played and stilled (mr1-scene.mjs), a look run each.   bash tools/probes/mf2-run.sh <name> "<sizes>" "<at>"
cd E:/Projects/VibeLearn/experiments/bellweather-arcade
for s in $2; do VL_LOOK=1 node tools/probes/mr1-scene.mjs --root ../../_scratch_review/mf2/game-a/out --out ../../_scratch_review/mf2/look/$1-${s%x*} --size $s --at "$3" 2>&1 | grep -vE "^ *[0-9.]+ (address|trace)" | tail -12; done
