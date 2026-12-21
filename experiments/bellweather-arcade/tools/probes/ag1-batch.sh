#!/bin/bash
# Task AG1: several probes under one take of the game window lock (one window at a time, each closed before the next).
#   AG1_LABEL=b2 bash tools/probes/ag1-batch.sh <list file: one "ENV=.. node-args" per line>
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/ag1
got=0
for i in $(seq 1 360); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 10; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
if [ -n "$AG1_LABEL" ]; then bash tools/build.sh > $S/build.log 2>&1 || { echo build failed; tail -20 $S/build.log; }; PYTHONUTF8=1 python tools/fiximports.py >> $S/build.log 2>&1; grep -i "error" $S/build.log | head -5; cat out/build.json; echo
  mkdir -p $S/builds; [ -e $S/builds/$AG1_LABEL ] && mv $S/builds/$AG1_LABEL $S/builds/$AG1_LABEL-old-$(date +%H%M%S); cp -r out $S/builds/$AG1_LABEL; fi
echo "AG1 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader)"
while IFS= read -r line; do [ -z "$line" ] && continue; echo "=== $line"; eval "VL_RTX_OFFLINE=1 VL_QUALITY=high $line"; done < "$1"
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-ag1"
