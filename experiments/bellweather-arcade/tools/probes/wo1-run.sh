#!/bin/bash
# Task WO1 (from sh1-run.sh): several probes under one take of the game window lock (one window at a time, each closed
# before the next), muted, RTX, High, live (a frame every tick). Logs nvidia-smi and committed memory before each probe
# and stops when under 8 GB is free. Released by renaming to gamelock-done-<time>-wo1.
#   bash tools/probes/wo1-run.sh <list file: one "node-args" line per probe, run from the game folder>
L=E:/Projects/VibeLearn/_scratch_review/gamelock
S=E:/Projects/VibeLearn/_scratch_review/wo1
mkdir -p $S/tmp
got=0
for i in $(seq 1 30000); do if mkdir "$L" 2>/dev/null; then got=1; break; fi; sleep .5; done
[ $got = 1 ] || { echo "lock not taken"; exit 9; }
echo "WO1 lock taken $(date +%H:%M:%S)"
rc=0
while IFS= read -r line; do [ -z "$line" ] && continue; case "$line" in \#*) continue;; esac
  free=$(powershell.exe -NoProfile -Command "\$c=(Get-Counter '\Memory\Committed Bytes','\Memory\Commit Limit').CounterSamples; [math]::Round((\$c[1].CookedValue-\$c[0].CookedValue)/1GB,1)" | tr -d '\r')
  echo "=== $(date +%H:%M:%S) $line"
  echo "WO1 nvidia-smi $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader) apps: $(nvidia-smi --query-compute-apps=process_name --format=csv,noheader | tr '\n' ' ') | commit free ${free} GB"
  if awk "BEGIN{exit !($free < 8)}"; then echo "WO1 STOP: under 8 GB of commit free"; rc=8; break; fi
  eval "TMP='E:\\Projects\\VibeLearn\\_scratch_review\\wo1\\tmp' TEMP='E:\\Projects\\VibeLearn\\_scratch_review\\wo1\\tmp' VL_RTX_OFFLINE=1 VL_QUALITY=high VL_DRAW=always $line"
done < "$1"
mv "$L" "E:/Projects/VibeLearn/_scratch_review/gamelock-done-$(date +%Y%m%d%H%M%S)-wo1"
echo "WO1 lock released $(date +%H:%M:%S)"
exit $rc
