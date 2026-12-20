#!/bin/bash
# Task PM3 (from pm2-run.sh): run one probe under the game window lock (mkdir; released by mv to gamelock-done-<time>-pm3), muted, 844x390.
#   bash tools/probes/pm3-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
got=0
for i in $(seq 1 120); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-pm3"
exit $rc
