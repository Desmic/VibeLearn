#!/bin/bash
# Task GT2: what can run unwatched, in order: gt2-all.sh [types] [build] [logic] [look].  Each word writes _scratch_review/gt2/<word>.txt; the last line of all.txt says how far it got.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/gt2; cd "$G" || exit 1
export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp; : > $S/all.txt
for w in "$@"; do echo "$w: started $(date +%H:%M)" >> $S/all.txt
  case $w in
    types) bash tools/probes/room.sh 4 bash tools/probes/gt2-build.sh types > $S/types.txt 2>&1; grep -q "types: exit 0" $S/types.txt; rc=$?;;
    build) bash tools/probes/room.sh 4 bash tools/probes/gt2-build.sh > $S/build.txt 2>&1; rc=$?;;
    logic) VL_CHIP=intel node tools/probes/gt2-look.mjs 844x390 logic > $S/logic.txt 2>&1; rc=$?;;
    look) VL_LOOK=1 node tools/probes/gt2-look.mjs 1920x1080 a > $S/look-1920.txt 2>&1; rc=$?; VL_LOOK=1 node tools/probes/gt2-look.mjs 844x390 a > $S/look-844.txt 2>&1 || rc=$?;;
  esac
  echo "$w: exit $rc $(date +%H:%M)" >> $S/all.txt; [ $rc = 0 ] || break
done; echo "ALL DONE" >> $S/all.txt
