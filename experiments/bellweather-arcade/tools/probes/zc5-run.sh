#!/bin/bash
# Task ZC5 (from pm2-run.sh): build (optional, --build first) and run one probe under the game window lock (mkdir; released
# by mv to gamelock-done-<time>-zc5), muted, 844x390, High.
#   bash tools/probes/zc5-run.sh [--build] <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
got=0
for i in $(seq 1 120); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
rc=0
if [ "$1" = "--build" ]; then shift; bash tools/build.sh > /tmp/zc5-build.log 2>&1 || { rc=$?; echo "build failed"; tail -20 /tmp/zc5-build.log; }; fi
if [ $rc = 0 ] && [ -n "$1" ]; then VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?; fi
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-zc5"
exit $rc
