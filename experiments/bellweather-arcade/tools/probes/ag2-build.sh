#!/bin/bash
# Task AG2: build the game's current source in a copy of its own (never touching out/, which other workers serve):
# _scratch_review/ag2/game-<label>, its node_modules a junction to the game's own (never remove that folder recursively).
#   bash tools/probes/ag2-build.sh b1     -> _scratch_review/ag2/game-b1/out
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
D=E:/Projects/VibeLearn/_scratch_review/ag2/game-$1
[ -n "$1" ] || { echo "label?"; exit 2; }
mkdir -p "$D"
[ -e "$D/node_modules" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\ag2\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
[ -d "$D/public" ] || cp -r "$G/public" "$D/public"
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
[ -d "$D/src" ] && mv "$D/src" "$D/src.old-$(date +%H%M%S)"; cp -r "$G/src" "$D/src"
mkdir -p "$D/tools"; cp -r "$G/tools/." "$D/tools/"
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?; grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
