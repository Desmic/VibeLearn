#!/bin/bash
# Task FM1 (from ha1-build.sh): one fixed copy, _scratch_review/fm1/game-a, built over in place; its node_modules and public are
# JUNCTIONS to the game's own (never remove that folder recursively). fm1-wire.py puts the first part's edits into the copy only.
#   bash tools/probes/fm1-build.sh [full | mine [other file …]]     (the compiler takes its own turn since 23 Dec 22:15: no room.sh)
# (25 Dec: the edits of fm1-wire.py go in only with FM1_WIRE=1; the film stands without the saying)
# (without `full`, once built: the sources copied again and compiled only)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/fm1; D=$S/game-a; W='E:\Projects\VibeLearn'
mkdir -p "$D/tools" "$S/tmp"; export TEMP='E:\Projects\VibeLearn\_scratch_review\fm1\tmp' TMP='E:\Projects\VibeLearn\_scratch_review\fm1\tmp'
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$W\\_scratch_review\\fm1\\game-a\\$l' -Target '$W\\experiments\\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
# (`mine [other file …]`: only this task's files, the three it wires, and the ones named: another worker's half-made edit stays out of the copy)
if [ "$1" = mine ]; then shift; for f in src/kit/hold-to-pass.ts src/worlds/first-words-saying.ts src/film/town-saying.ts src/film/saying-sound.ts src/worlds/first-words-film.ts src/film/cast.ts src/opening-film.ts "$@"; do cp "$G/$f" "$D/$f"; done; set --
else cp -r "$G/src" "$D/"; cp -r "$G/tools/." "$D/tools/"; fi; cd "$D" || exit 2
[ -z "$FM1_WIRE" ] || PYTHONUTF8=1 python "$G/tools/probes/fm1-wire.py" "$D" > wire.log 2>&1 || { cat wire.log; exit 3; }
if [ "$1" = full ] || [ ! -e out/build.json ]; then bash tools/build.sh > build.log 2>&1; else node node_modules/typescript/bin/tsc -p tsconfig.build.json > build.log 2>&1; fi; rc=$?
[ -d out ] && cat src/city/duel.css src/style.css > out/style.css
PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1 || rc=$?; node tools/lib/build-id.mjs --write > /dev/null
grep -iE "error" build.log | head -12; cat out/build.json; echo; exit $rc
