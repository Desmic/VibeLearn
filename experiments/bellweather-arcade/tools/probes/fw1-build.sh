#!/bin/bash
# (task FW1) build the checkout's src in FW1's one copy, _scratch_review/fw1/game-a, over itself. node_modules and public in it are
# JUNCTIONS: never remove that folder recursively.   bash tools/probes/fw1-build.sh
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/fw1; D=$S/game-a; W='E:\Projects\VibeLearn'
mkdir -p "$D"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$W\_scratch_review\fw1\game-a\\$l' -Target '$W\experiments\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
rm -rf "$S/game-a/src" "$S/game-a/tools"; cp -r "$G/src" "$D/src"; cp -r "$G/tools" "$D/tools"   # (both plain copies made here, no links in them)
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?
grep -i "error" build.log | head -8; cat out/build.json; echo " rc $rc"; exit $rc
