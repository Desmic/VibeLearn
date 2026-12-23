#!/bin/bash
# (task AS3) bash run_fit.sh <can|rod|loaf|paws|beak> [name=value ...]: fit_hands.py in its own Blender; one log per thing, _scratch_review/as3/fit-<thing>.log
S=E:/Projects/VibeLearn/_scratch_review/as3; export TEMP=$S/tmp TMP=$S/tmp PYTHONDONTWRITEBYTECODE=1; cd E:/Projects/VibeLearn/experiments/bellweather-arcade
slot() { while :; do while [ "$(ps -W | grep -cE '[/\\]blender(\.exe)?$')" -ge 3 ]; do sleep 2; done; sleep 0.$((RANDOM % 9)); [ "$(ps -W | grep -cE '[/\\]blender(\.exe)?$')" -lt 3 ] && break; done; }; [ -n "$HAVE" ] || slot   # looked at twice: two waiters could take the same place
bash tools/probes/room.sh 4 "/e/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -t 4 --factory-startup --python authoring/props/life/fit_hands.py -- $S "$@" > $S/fit-$1.log 2>&1
