#!/bin/bash
# Task MT1: run one probe under the game window lock (mkdir; released by mv to gamelock-done-<time>-mt1; MT1_BUILD=1 builds first,
# inside the lock), muted, RTX; nvidia-smi is logged first (what else is on the card).
#   bash tools/probes/mt1-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/mt1
got=0
for i in $(seq 1 30000); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep .2; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
# (out/ is shared and other workers rebuild it: MT1_BUILD=1 MT1_LABEL=x also copies it to _scratch_review/mt1/builds/x, run with --root)
if [ "$MT1_BUILD" = 1 ]; then bash tools/build.sh > $S/build.log 2>&1 || { echo build failed; tail -20 $S/build.log; }; grep -i "error" $S/build.log | head -5; cat out/build.json; echo
  if [ -n "$MT1_LABEL" ]; then mkdir -p $S/builds; [ -e $S/builds/$MT1_LABEL ] && mv $S/builds/$MT1_LABEL $S/builds/$MT1_LABEL-old-$(date +%H%M%S); cp -r out $S/builds/$MT1_LABEL; fi; fi
echo "MT1 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader) apps: $(nvidia-smi --query-compute-apps=process_name --format=csv,noheader | tr '\n' ' ')"
VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-mt1"
exit $rc
