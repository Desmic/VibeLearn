#!/bin/bash
# (task TG1) build the checkout's src in the one fixed copy _scratch_review/tg1/game-a (node_modules and public are LINKS: never remove either through it)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/tg1; D=$S/game-a
mkdir -p "$D/tools" "$S/tmp"; export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
rm -rf "$D/src"; cp -r "$G/src" "$D/src"; cp -r "$G/tools/." "$D/tools/"; for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?; grep -iE "error" build.log | head -8; cat out/build.json; echo; exit $rc
