#!/bin/bash
# Task MR1: runs of mr1-scene.mjs one after the other, each taking and giving back the lock by itself.
#   bash tools/probes/mr1-run.sh <build label> <out prefix> "<mine list, - for none>" "<sizes>" "<at>" [extra query]
cd E:/Projects/VibeLearn/experiments/bellweather-arcade
for m in $3; do for s in $4; do
  n=$m; [ "$m" = "-" ] && { n=play; M=""; } || M=$m
  node tools/probes/mr1-scene.mjs --root ../../_scratch_review/mr1/game-$1/out --out quality/mr1/$2-$n-${s%x*} --mine "$M" --size $s --at "$5" --extra "$6" 2>&1 | grep -vE "^ *[0-9.]+ (address|trace)" | tail -5
done; done
