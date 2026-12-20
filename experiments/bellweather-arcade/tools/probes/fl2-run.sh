#!/bin/bash
# Task FL2: build (unless FL2_NOBUILD=1) and run one probe under the shared game window lock (mkdir; released by mv to
# gamelock-done-<time>-fl2), muted, on the RTX, High.
#   bash tools/probes/fl2-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/fl2; mkdir -p "$S"
got=0
for i in $(seq 1 240); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
rc=0
if [ "$FL2_NOBUILD" != 1 ]; then bash tools/build.sh > "$S/build.log" 2>&1; rc=$?; tail -3 "$S/build.log"; fi
nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader | sed "s/^/GPU before: /"
if [ $rc = 0 ] && [ $# -gt 0 ]; then VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?; fi
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-fl2"
exit $rc
