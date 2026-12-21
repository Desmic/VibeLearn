#!/bin/bash
# Task OA1: build (unless OA1_NOBUILD=1) and run one probe under the shared game window lock (mkdir; released by mv to
# gamelock-done-<time>-oa1), muted, on the RTX.
#   bash tools/probes/oa1-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
got=0
for i in $(seq 1 540); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
rc=0
if [ "$OA1_NOBUILD" != 1 ]; then bash tools/build.sh > E:/Projects/VibeLearn/_scratch_review/oa1/build.log 2>&1; rc=$?; tail -3 E:/Projects/VibeLearn/_scratch_review/oa1/build.log; fi
if [ $rc = 0 ] && [ $# -gt 0 ]; then TMP=E:\\Projects\\VibeLearn\\_scratch_review\\oa1\\tmp TEMP=E:\\Projects\\VibeLearn\\_scratch_review\\oa1\\tmp VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?; fi
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-oa1"
exit $rc
