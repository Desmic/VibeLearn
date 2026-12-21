#!/bin/bash
# Task AG2 (from ag1-batch.sh): several probes under one take of the game window lock (one window at a time, each closed
# before the next), muted, RTX, High. AG2_LABEL=<b> builds first inside the lock and copies out/ to
# _scratch_review/ag2/builds/<b> (others rebuild out/): pass --root to that copy in the list.
#   AG2_LABEL=b1 bash tools/probes/ag2-batch.sh <list file: one "ENV=.. node-args" per line>
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/ag2
mkdir -p $S
got=0
for i in $(seq 1 2400); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep 2; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
echo "AG2 lock taken $(date +%H:%M:%S)"
if [ -n "$AG2_LABEL" ]; then bash tools/build.sh > $S/build.log 2>&1 || { echo build failed; tail -20 $S/build.log; }; PYTHONUTF8=1 python tools/fiximports.py >> $S/build.log 2>&1; grep -i "error" $S/build.log | head -5; cat out/build.json; echo
  mkdir -p $S/builds; [ -e $S/builds/$AG2_LABEL ] && mv $S/builds/$AG2_LABEL $S/builds/$AG2_LABEL-old-$(date +%H%M%S); cp -r out $S/builds/$AG2_LABEL; fi
echo "AG2 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader) apps: $(nvidia-smi --query-compute-apps=process_name --format=csv,noheader | tr '\n' ' ')"
while IFS= read -r line; do [ -z "$line" ] && continue; case "$line" in \#*) continue;; esac; echo "=== $line"; eval "VL_RTX_OFFLINE=1 VL_QUALITY=high $line"; done < "$1"
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-ag2"
echo "AG2 lock released $(date +%H:%M:%S)"
