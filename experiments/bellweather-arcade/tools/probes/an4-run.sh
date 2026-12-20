#!/bin/bash
# Task AN4 (from an3-run.sh): run one probe under the game window lock (mkdir; released by mv to gamelock-done-<time>-an4; AN4_BUILD=1 builds first, inside the lock), muted, 844x390.
#   bash tools/probes/an4-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
got=0
for i in $(seq 1 120); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
if [ "$AN4_BUILD" = 1 ]; then bash tools/build.sh > E:/Projects/VibeLearn/_scratch_review/an4/build.log 2>&1 || { echo build failed; tail -20 E:/Projects/VibeLearn/_scratch_review/an4/build.log; }; fi
nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader | sed "s/^/GPU before: /"
VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-an4"
exit $rc
