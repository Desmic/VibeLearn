#!/bin/bash
# Task FG1: builds, and when that has ended well, one look run a size waits its turn in the queue, and each lays its own sheets when it ends.
#   bash tools/probes/fg1-run.sh        ends at once, without queueing anything, if the build or its type check failed
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/fg1; cd "$G" || exit 2
export TEMP=$S/tmp TMP=$S/tmp VL_LOOK=1 PYTHONUTF8=1
bash tools/probes/fg1-build.sh > "$S/fg1-build.log" 2>&1; echo "FG1 BUILD ENDED $?" >> "$S/fg1-build.log"   # (FG1-R5: it builds itself, so an older log is never believed)
grep -q "^tsc 0" "$S/fg1-build.log" && grep -q "FG1 BUILD ENDED 0" "$S/fg1-build.log" || { echo "FG1 NOT QUEUED: the build or its type check failed"; exit 3; }
for z in 844x390 1920x1080; do
  ( node tools/probes/fg1-look.mjs $z > "$S/look-$z.log" 2>&1; python tools/probes/fg1-sheet.py $z >> "$S/look-$z.log" 2>&1; echo "FG1 SHEETS ENDED $z" >> "$S/look-$z.log" ) &
done
echo "FG1 QUEUED"; wait
