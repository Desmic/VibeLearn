#!/bin/bash
# (task JB1) the joined trial copy: the SPLIT checkout with the workers' wires in, over itself each time: _scratch_review/jb1/game-a. The pattern is mi1-build.sh.
#   bash tools/probes/jb1-build.sh [wire names, in order]      (no room.sh: type checks and builds take turns by themselves since 22:15 on 23 Dec)      default order below (docs/reviews/JOIN-LIST-20261223.md)
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively.
# THE CHECKOUT HOLDS OTHERS' UNLANDED LINES: this build is "tonight's checkout plus these wires", never "the landed game plus these wires". joined.txt says so.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/jb1; D=$S/${JB1_COPY:-game-b}   # (build 2 is game-b; game-a is build 1, left as it is)
[ -f "$G/src/city/play-ctx.ts" ] && [ -f "$G/src/run/run-ctx.ts" ] || { echo "jb1-build: the checkout is not split yet (src/city/play-ctx.ts, src/run/run-ctx.ts). Nothing was made."; exit 4; }
W="$*"; [ -n "$W" ] || W="tq1-tiers jb1-mi1-ct1 jn1-split rd1-split lw1-split pb1-split as1-split sy1-glue af1-glue gt2 zp1 wl2 in1 qi1 mw1-split du1 jg1-glue hn1 ft1-glue lt1 tq1-cloud fg1 pt1-glue tq1-crown tn1 gp1 fr1 or1 hp1 as4 jb1-mend sv1"   # (JOIN-LIST, section 0)
export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1; mkdir -p "$D/src" "$D/tools" "$S/tmp"
for l in node_modules; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
# public is a REAL folder here, its subfolders links to the game's own, except characters: a true copy (AS4's Thistle goes in there)
mkdir -p "$D/public/characters"; cp -r "$G/public/characters/." "$D/public/characters/"
for p in "$G"/public/*; do n=$(basename "$p"); [ "$n" = characters ] && continue; if [ -d "$p" ]; then [ -e "$D/public/$n" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/public/$n' -Target '$G/public/$n' | Out-Null"; else cp "$p" "$D/public/"; fi; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
script() { case $1 in jb1-*) echo "$1.py";; *-glue) echo jb1-glue.py;; tq1-*) echo tq1-wire.py;; as4) echo ../../../../_scratch_review/as4/thistle/wire.py;; rd1-split|sy1-split|mw1-split) echo "${1%-split}-split-wire.py";; *-split) echo "${1%-split}-wire-split.py";; *) echo "$1-wire.py";; esac; }
more() { case $1 in *-glue) echo "${1%-glue}";; tq1-*) echo "${1#tq1-}";; esac; }   # (jb1-glue.py wants to know whose script it runs)
for w in $W; do [ -f "$G/tools/probes/$(script $w)" ] || { echo "jb1-build: there is no tools/probes/$(script $w). Nothing was made."; exit 4; }; done
for f in src/worlds/first-words-score.ts src/kit/score.ts src/worlds/first-words-wall-way.ts public/characters/zip-ride-clips.json; do [ -f "$G/$f" ] || { echo "jb1-build: the wall ride needs $f, which the checkout has not. Nothing was made."; exit 4; }; done   # (LW1's note of 23 December)
for i in 1 2 3 4 5 6; do
  cd "$G" || exit 2; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"; : > "$S/${JB1_COPY:-game-b}-wire.log"; bad=0
  for w in $W; do   # a wire that stops may have written some of its files already: the copy is then no trial of anything, so stop at the first
    echo "== $w" >> "$S/${JB1_COPY:-game-b}-wire.log"; python "$G/tools/probes/$(script $w)" "$D/src" $(more $w) >> "$S/${JB1_COPY:-game-b}-wire.log" 2>&1 || { bad=1; echo "$(date +%H:%M:%S) $w STOPS:"; tail -n 6 "$S/${JB1_COPY:-game-b}-wire.log"; break; }
  done
  [ $bad = 0 ] || exit 3
  cd "$D" || exit 2; node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json > tsc.log 2>&1; t=$?; echo "$(date +%H:%M:%S) try $i: wires in, tsc $t ($(grep -c 'error TS' tsc.log) errors)"; grep "error TS" tsc.log | head -8
  grep -q "error TS1[0-9][0-9][0-9]:" tsc.log || break; [ $i = 6 ] && exit 3; sleep 60   # (a file somebody is half through writing does not parse)
done
bash tools/build.sh > build.log 2>&1; rc=$?; grep -i "error" build.log | head -8
{ date; echo "wires, in order: $W"; echo "on the checkout as it stood, with everybody's unlanded lines:"; git -C "$G" log -1 --format='%h %s'; git --no-optional-locks -C "$G" status --porcelain -- src | head -200; echo "types: $(grep -c 'error TS' tsc.log) errors"; cat out/build.json; } > "$S/${JB1_COPY:-game-b}-joined.txt" 2>&1
cat out/build.json; echo; exit $rc
