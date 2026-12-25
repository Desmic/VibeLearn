#!/bin/bash
# (task ST1) build the checkout's src in ST1's one copy, _scratch_review/st1/game-a, over itself. node_modules and public in it are
# JUNCTIONS: never remove that folder recursively. Files under _scratch_review/st1/try/ (same paths as src/) are laid over the copy:
# changes to files the join still holds, tried here first.   bash tools/probes/st1-build.sh [plain]     (plain: without try/)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/st1; D=$S/game-a; W='E:\Projects\VibeLearn'
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$W\_scratch_review\st1\game-a\\$l' -Target '$W\experiments\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
[ -e "$D/src" ] && { mkdir -p "$S/old"; mv "$D/src" "$S/old/src-$(date +%H%M%S)"; }
cp -r "$G/src" "$D/src"; mkdir -p "$D/tools"; cp -r "$G/tools/." "$D/tools/"
[ "$1" = plain ] || { [ -d "$S/try" ] && cp -r "$S/try/." "$D/src/"; }
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo " rc $rc"; exit $rc
