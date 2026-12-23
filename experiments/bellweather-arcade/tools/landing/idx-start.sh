#!/bin/bash
# Build the STAGED tree of the game (what a commit would hold) and open it once: does it start? (supervisor, 24 Dec 2026)
# Run after idx-tsc.sh, which exports the index's src into _scratch_review/sup/idx/ and type-checks it:
#   bash experiments/bellweather-arcade/tools/landing/idx-start.sh
# It adds the index's tools, index.html and tsconfig.build.json to that folder, builds there with the STAGED build script, and
# opens the build for a few seconds on the Intel chip, at the head of the logic line (tools/landing/idx-start.mjs).
# What it does NOT prove: the models, sounds and pictures are the WORKING folder's (public is a link, like node_modules), so a file
# the staged code loads and the commit leaves out is not noticed here; and nothing past the first seconds is played.
# That folder's node_modules and public are junctions to the game's: never remove the folder by recursing through it.
# Last line: "staged start: START OK" or "staged start: FAILED (<why>)".
ROOT=$(git rev-parse --show-toplevel)
[ -n "$ROOT" ] && [ -e "$ROOT/.git" ] || { echo "staged start: FAILED (could not find the repo)"; exit 2; }
cd "$ROOT" || exit 2
D=_scratch_review/sup/idx; G=experiments/bellweather-arcade
[ -d $D/$G/src ] || { echo "staged start: FAILED (run idx-tsc.sh first: no exported src)"; exit 2; }
# the same care as idx-tsc.sh: git writes to files, two listings must agree
git ls-files -z $G/tools $G/index.html $G/tsconfig.build.json > $D/blist.z || { echo "staged start: FAILED (could not list the index)"; exit 2; }
git ls-files -z $G/tools $G/index.html $G/tsconfig.build.json > $D/blist2.z || { echo "staged start: FAILED (could not list the index)"; exit 2; }
cmp -s $D/blist.z $D/blist2.z && [ -s $D/blist.z ] || { echo "staged start: FAILED (two listings of the index differ; run it again)"; exit 2; }
# tools that left the index since the last export are moved aside
if [ -d $D/$G/tools ]; then
  (cd $D && find $G/tools -type f | sort) > $D/bhave.txt; tr '\0' '\n' < $D/blist.z | grep "^$G/tools/" | sort > $D/bwant.txt
  comm -23 $D/bhave.txt $D/bwant.txt | while read f; do mkdir -p "$D/gone/$(dirname "$f")"; mv "$D/$f" "$D/gone/$f"; done
fi
xargs -0 git checkout-index -f --prefix=$D/ -- < $D/blist.z || { echo "staged start: FAILED (could not export the index)"; exit 2; }
echo "staged start: $(tr -cd '\0' < $D/blist.z | wc -c) files of tools and the page exported"
W=$(cygpath -w "$ROOT")
for link in node_modules public; do
  if [ ! -e $D/$G/$link ]; then cmd //c "mklink /J $W\\_scratch_review\\sup\\idx\\experiments\\bellweather-arcade\\$link $W\\experiments\\bellweather-arcade\\$link" > /dev/null; fi
  [ -e $D/$G/$link ] || { echo "staged start: FAILED (no $link link in the exported tree)"; exit 2; }
done
( cd $D/$G && bash tools/build.sh ) > $D/build.txt 2>&1; B=$?
T=$(grep -c 'TYPE ERRORS' $D/build.txt)
echo "staged start: build exit $B, type-error notices $T, $(date +%H:%M:%S)"
[ "$B" = "0" ] && [ -f $D/$G/out/build.json ] || { tail -5 $D/build.txt; echo "staged start: FAILED (the staged tree did not build)"; exit 1; }
echo "staged start: build $(tr -d '\r\n' < $D/$G/out/build.json | cut -c1-120)"
( cd $G && VL_CHIP=intel VL_LOGIC_FIRST=1 node tools/landing/idx-start.mjs "$ROOT/$D/$G/out" "$ROOT/$D/start" ) > $D/start.txt 2>&1; E=$?
grep -E 'logic slot|card |PAGE ERROR|frames drawn|START ' $D/start.txt | cut -c1-260
if [ "$E" = "0" ] && [ "$T" = "0" ]; then echo "staged start: START OK"; exit 0; fi
echo "staged start: FAILED (exit $E, type-error notices $T: $(tail -1 $D/start.txt | cut -c1-200))"; exit 1
