#!/bin/bash
# Task ZF1: one game window at a time, under the shared lock (mkdir; released by mv to gamelock-done-<time>-zf1), muted, RTX, High.
# For each build in $BUILDS (labels under _scratch_review/zf1/game-<label>/out) and each size: the Warden's scene from
# refuse to after (ag2-face.mjs: stills, Zip's face shapes, a crop of his head), and delight, joke, wonder close (zf1-expr.mjs).
#   BUILDS="before after" SIZES="1920x1080 844x390" bash tools/probes/zf1-batch.sh <run name>
cd E:/Projects/VibeLearn/experiments/bellweather-arcade
L=E:/Projects/VibeLearn/_scratch_review/gamelock; R=${1:-r1}
got=0
for i in $(seq 1 360); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
echo "ZF1 lock taken $(date +%H:%M:%S); nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader)"
for b in ${BUILDS:-before after}; do for vp in ${SIZES:-1920x1080 844x390}; do
  root=E:/Projects/VibeLearn/_scratch_review/zf1/game-$b/out; o=quality/zf1/$R/$b-${vp%%x*}
  [ -z "$NOSCENE" ] && VL_RTX_OFFLINE=1 VL_QUALITY=high VL_GPU=1 timeout 600 node tools/probes/ag2-face.mjs --root $root --viewport $vp --input keyboard --out $o/scene --what warden --at ${AT:-36,37,38,39,39.8,40.4,41,42,43,44,52} --step 1 --extra "&simlife=1" 2>&1 | grep -E "^shot|NOT|error|Error|passed|FAIL" | cut -c1-260
  [ -z "$NOEXPR" ] && VL_RTX_OFFLINE=1 VL_QUALITY=high VL_GPU=1 timeout 400 node tools/probes/zf1-expr.mjs --root $root --viewport $vp --input touch --out $o/expr 2>&1 | grep -E "zip |gpu|sun|error|Error|passed|FAIL" | cut -c1-200
done; done
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-zf1"
echo "ZF1 lock released $(date +%H:%M:%S)"
