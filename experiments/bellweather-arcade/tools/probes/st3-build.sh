#!/bin/bash
# Task ST3: the checkout's src built in ST3's own fixed copy, _scratch_review/st3/game-a (its node_modules and public are JUNCTIONS: never remove
# that folder through them).   bash tools/probes/st3-build.sh [try]     try: the files under _scratch_review/st3/try/src are laid over the copy's src
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/st3; D=$S/game-a
mkdir -p "$D" "$S/tmp"; export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\st3\game-a\\$l' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
[ -e "$D/src" ] && { mkdir -p "$S/old-src"; mv "$D/src" "$S/old-src/$(date +%d%H%M%S)"; }
cp -r "$G/src" "$D/src"; mkdir -p "$D/tools"; cp -r "$G/tools/." "$D/tools/"
[ "$1" = try ] && { cp -r "$S/try/src/." "$D/src/"; ( cd "$S/try/src"; find . -type f ) ; }
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?; grep -i "error" build.log | head -8; cat out/build.json; echo "ST3 BUILD rc $rc"
