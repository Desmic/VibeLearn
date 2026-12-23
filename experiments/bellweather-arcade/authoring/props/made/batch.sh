#!/bin/bash
# (task AS1) batch.py when there is room: no more than two background Blenders beside the one that is always open.  bash batch.sh "house:2.7:figure star:2.45:figure" <log> [nobuild]
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/as1; export TEMP=$S/tmp TMP=$S/tmp PYTHONDONTWRITEBYTECODE=1 NEAR=1; cd $G
while [ "$(tasklist.exe //FI "IMAGENAME eq blender.exe" | grep -c blender)" -gt 2 ]; do sleep 2; done
bash tools/probes/room.sh 4 "/e/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -t 4 --factory-startup --python authoring/props/made/batch.py -- $S "$1" $3 > $2 2>&1
grep -E "MADE|SIZE|DONE|NO PART|rror|line [0-9]+|assert" $2 | grep -v "Fra:"
