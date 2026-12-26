#!/bin/bash
# Task ZP1 (26 Dec): the base build for tools/probes/zip-read.mjs, from a COMMIT (so nobody's half-made edits are in it), in ZP1's one copy _scratch_review/zp1/game-a.
# Needed once per commit only: zip-read.mjs lays the look files over it by itself. Its node_modules and public are JUNCTIONS: never remove that folder recursively.
#   bash tools/probes/zip-read-build.sh [commit]
R=E:/Projects/VibeLearn; G=$R/experiments/bellweather-arcade; S=$R/_scratch_review/zp1; D=$S/game-a; C=${1:-HEAD}; P=experiments/bellweather-arcade
export TEMP=$S/tmp TMP=$S/tmp; mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
rm -rf "$D/src" "$D/tools"   # (both plain copies made by this script, no links in them)
git -C "$R" archive "$C" $P/src $P/tools $P/index.html $P/tsconfig.json $P/tsconfig.build.json $P/package.json | tar -x --strip-components=2 -C "$D" || exit 2
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?
git -C "$R" log -1 --format='%h' "$C" > "$S/base-commit.txt"; cp "$S/base-commit.txt" "$D/out/base-commit.txt"
grep -i "error" build.log | head -8; cat out/build.json; cat out/base-commit.txt; exit $rc
