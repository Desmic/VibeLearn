#!/bin/bash
# (task AS1) batch.py when there is room (heavy-gate.mjs: two background Blenders on the whole PC).  bash batch.sh "house:2.7:figure star:2.45:figure" <log> [nobuild]
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/as1; export TEMP=$S/tmp TMP=$S/tmp PYTHONDONTWRITEBYTECODE=1 NEAR=1; cd $G
node tools/lib/heavy-gate.mjs blender -- "E:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -t 4 --factory-startup --python authoring/props/made/batch.py -- $S "$1" $3 > $2 2>&1   # (task AS1)
grep -E "MADE|SIZE|DONE|NO PART|rror|line [0-9]+|assert" $2 | grep -v "Fra:"
