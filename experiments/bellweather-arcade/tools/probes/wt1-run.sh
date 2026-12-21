#!/bin/bash
# Task WT1 (from ag1-run.sh, an5-run.sh): run one probe under the game window lock (mkdir; released by mv to
# gamelock-done-<time>-wt1), muted, RTX, High. WT1_BUILD=1 builds first inside the lock and copies out/ to
# _scratch_review/wt1/builds/<WT1_LABEL> (others rebuild out/): pass --root to that copy.
#   WT1_BUILD=1 WT1_LABEL=b1 bash tools/probes/wt1-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/wt1
got=0
for i in $(seq 1 360); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
rc=0
if [ "$WT1_BUILD" = 1 ]; then bash tools/build.sh > $S/build.log 2>&1 || { echo build failed; tail -20 $S/build.log; }; grep -i "error" $S/build.log | head -8; cat out/build.json; echo
  if [ -n "$WT1_LABEL" ]; then [ -e $S/builds/$WT1_LABEL ] && mv $S/builds/$WT1_LABEL $S/builds/$WT1_LABEL-old-$(date +%H%M%S); cp -r out $S/builds/$WT1_LABEL; fi; fi
echo "WT1 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader) apps: $(nvidia-smi --query-compute-apps=process_name --format=csv,noheader | tr '\n' ' ')"
if [ $# -gt 0 ]; then TMP='E:\Projects\VibeLearn\_scratch_review\wt1\tmp' TEMP='E:\Projects\VibeLearn\_scratch_review\wt1\tmp' VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?; fi
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-wt1"
exit $rc
