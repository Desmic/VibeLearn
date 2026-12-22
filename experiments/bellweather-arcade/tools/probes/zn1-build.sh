#!/bin/bash
# Task ZN1 (from zn1-build.sh): build src in a copy of its own (never touching out/): _scratch_review/zn1/game-<label>, its
# node_modules a JUNCTION to the game's own (never remove that folder recursively). A fresh label each time.
#   bash tools/probes/zn1-build.sh b0          the working tree as it is
#   bash tools/probes/zn1-build.sh h1 b0       build b0's src with only ZN1's own files taken from the working tree (a like-for-like pair)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/zn1
D=$S/game-$1
MINE="src/zip/zip-v3.ts src/zip/zip-v4.ts src/zip/zip-expressions.ts src/zip/zip-motion.ts src/zip/zip-body.ts src/zip/zip-senses.ts src/people/real-people.ts src/kit/living-patterns.ts src/kit/nanite-skin.ts src/kit/nanite-swarm.ts src/kit/cell-skin.ts src/kit/cell-motes.ts src/kit/cloth-strip.ts src/worlds/zip-v3-feelings.ts src/worlds/zip-hero-look.ts $ZN1_MORE"
[ -n "$1" ] || { echo "label?"; exit 2; }
[ -e "$D" ] && { echo "$D exists: use a new label"; exit 2; }
mkdir -p "$D"
powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\zn1\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\zn1\game-$1\public' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\public' | Out-Null"   # (public is a junction too: 100 MB a build; never remove either recursively)
B=$G; [ -n "$2" ] && B=$S/game-$2
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$B/$f" "$D/"; done
cp -r "$B/src" "$D/src"; mkdir -p "$D/tools"; cp -r "$B/tools/." "$D/tools/"
[ -n "$2" ] && for f in $MINE; do [ -e "$G/$f" ] && cp "$G/$f" "$D/$f"; done
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
