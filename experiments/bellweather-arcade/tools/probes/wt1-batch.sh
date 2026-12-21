#!/bin/bash
# Task WT1 (from ag1-batch.sh): several probes under one take of the game window lock (one window at a time, each closed
# before the next). WT1_LABEL=<l> builds first and copies out/ to _scratch_review/wt1/builds/<l>.
#   WT1_LABEL=a2 bash tools/probes/wt1-batch.sh <list file: one "ENV=.. node-args" per line>
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/wt1
got=0
for i in $(seq 1 540); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 5; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
if [ -n "$WT1_LABEL" ]; then bash tools/build.sh > $S/build.log 2>&1 || { echo build failed; tail -20 $S/build.log; }; grep -i "error" $S/build.log | head -8; cat out/build.json; echo
  [ -e $S/builds/$WT1_LABEL ] && mv $S/builds/$WT1_LABEL $S/builds/$WT1_LABEL-old-$(date +%H%M%S); cp -r out $S/builds/$WT1_LABEL; fi
echo "WT1 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader) apps: $(nvidia-smi --query-compute-apps=process_name --format=csv,noheader | tr '\n' ' ')"
while IFS= read -r line; do [ -z "$line" ] && continue; echo "=== $line"; eval "TMP='E:\\Projects\\VibeLearn\\_scratch_review\\wt1\\tmp' TEMP='E:\\Projects\\VibeLearn\\_scratch_review\\wt1\\tmp' VL_RTX_OFFLINE=1 VL_QUALITY=high $line"; done < "$1"
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-wt1"
