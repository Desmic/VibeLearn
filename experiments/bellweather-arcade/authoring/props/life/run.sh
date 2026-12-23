#!/bin/bash
# (task AS3) bash run.sh build <thing> [<thing> ...] | look <job.json> <out folder> [...]. One Blender at a time, and only when fewer than three are open.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/as3; export TEMP=$S/tmp TMP=$S/tmp PYTHONDONTWRITEBYTECODE=1; mkdir -p $S/tmp
BL="/e/Program Files/Blender Foundation/Blender 5.2/blender.exe"; cd $G
slot() { while :; do while [ "$(ps -W | grep -cE '[/\\]blender(\.exe)?$')" -ge 3 ]; do sleep 2; done; sleep 0.$((RANDOM % 9)); [ "$(ps -W | grep -cE '[/\\]blender(\.exe)?$')" -lt 3 ] && break; done; }; [ -n "$HAVE" ] || slot   # looked at twice: two waiters could take the same place
if [ "$1" = build ]; then bash tools/probes/room.sh 4 "$BL" -b -t 4 --factory-startup --python authoring/props/life/build_several.py -- $S "${@:2}" > $S/build.log 2>&1
  grep -E "^(MADE|CLIP|BEAK|NOTE)|Error|line [0-9]+|assert|Warning" $S/build.log | grep -v "Fra:" | head -50
else bash tools/probes/room.sh 4 "$BL" -b -t 4 --factory-startup --python authoring/props/life/look_life.py -- "${@:2}" > $S/look.log 2>&1; grep -E "^(READ|SHOT|HOLD|HANDS)|Error|line [0-9]+" $S/look.log; fi
