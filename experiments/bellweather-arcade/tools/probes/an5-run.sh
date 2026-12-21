#!/bin/bash
# Task AN5 (from an4-run.sh, mt1-run.sh): run one probe under the game window lock (mkdir; released by mv to
# gamelock-done-<time>-an5), muted, RTX, High. AN5_BUILD=1 builds first inside the lock and copies out/ to
# _scratch_review/an5/builds/<AN5_LABEL> (others rebuild out/): pass --root to that copy.
#   AN5_BUILD=1 AN5_LABEL=b1 bash tools/probes/an5-run.sh <node script> [args...]
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/an5
got=0
for i in $(seq 1 180); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
if [ "$AN5_BUILD" = 1 ]; then bash tools/build.sh > $S/build.log 2>&1 || { echo build failed; tail -20 $S/build.log; }; PYTHONUTF8=1 python tools/fiximports.py >> $S/build.log 2>&1; grep -i "error" $S/build.log | head -5; cat out/build.json; echo
  if [ -n "$AN5_LABEL" ]; then mkdir -p $S/builds; [ -e $S/builds/$AN5_LABEL ] && mv $S/builds/$AN5_LABEL $S/builds/$AN5_LABEL-old-$(date +%H%M%S); cp -r out $S/builds/$AN5_LABEL; fi; fi
echo "AN5 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader) apps: $(nvidia-smi --query-compute-apps=process_name --format=csv,noheader | tr '\n' ' ')"
VL_RTX_OFFLINE=1 VL_QUALITY=${VL_QUALITY:-high} node "$@"; rc=$?
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-an5"
exit $rc
