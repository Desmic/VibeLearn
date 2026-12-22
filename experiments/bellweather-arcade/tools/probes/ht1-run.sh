#!/bin/bash
# Task HT1 (from sw3-run.sh): one probe that does not take the game lock itself, under the lock, muted, RTX, High. Released by renaming.
#   bash tools/probes/ht1-run.sh <log file> node tools/probes/sw3-fall.mjs --root ... (run from the game folder)
L=E:/Projects/VibeLearn/_scratch_review/gamelock; log=$1; shift; cd /e/Projects/VibeLearn/experiments/bellweather-arcade
export TMP='E:\Projects\VibeLearn\_scratch_review\ht1\tmp' TEMP='E:\Projects\VibeLearn\_scratch_review\ht1\tmp'
until mkdir "$L" 2>/dev/null; do sleep .7; done
echo "lock taken $(date +%H:%M:%S) $(nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader)" > "$log"
"$@" >> "$log" 2>&1; rc=$?
mv "$L" "$L-done-$(date +%Y%m%d%H%M%S)-ht1"; echo "lock released $(date +%H:%M:%S) rc $rc" >> "$log"; exit $rc
