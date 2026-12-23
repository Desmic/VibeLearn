#!/bin/bash
# Task DU1 (from jn1-build.sh): build the working tree in ONE copy, over itself: _scratch_review/du1/game-a. Never touches the checkout's out/.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively. Never run while a probe of DU1 is queued or running.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/du1/game-a
export TEMP=E:/Projects/VibeLearn/_scratch_review/du1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/du1/tmp TMPDIR=E:/Projects/VibeLearn/_scratch_review/du1/tmp   # (nothing on drive C)
mkdir -p "$D/src" "$D/tools"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
cp "$G/index.html" "$G/tsconfig.json" "$G/tsconfig.build.json" "$G/package.json" "$D/"; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"
PYTHONUTF8=1 python "$G/tools/probes/du1-wire.py" "$D/src" || exit 3
cd "$D" || exit 1
bash tools/build.sh > build.log 2>&1; rc=$?
echo "build ended $rc"; exit $rc
