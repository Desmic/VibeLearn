#!/bin/bash
# Type-check the STAGED tree of the game alone (what a commit would hold), not the working tree that many workers
# are editing at once. Run from anywhere inside the repo:  bash experiments/bellweather-arcade/tools/landing/idx-tsc.sh
# It exports the index's src, tsconfig.json and package.json into _scratch_review/sup/idx/ (kept and reused) and runs
# tsc there. That folder's node_modules is a junction to the game's: never remove the folder by recursing through it.
ROOT=$(git rev-parse --show-toplevel)
[ -n "$ROOT" ] && [ -e "$ROOT/.git" ] || { echo "staged tree: could not find the repo (git gave '$ROOT'); run it again"; exit 2; }
cd "$ROOT" || exit 2
D=_scratch_review/sup/idx; G=experiments/bellweather-arcade
mkdir -p $D/$G
# git writes to FILES here, never straight into a pipe: on the full machine of 23 Dec a pipe from git was cut short
# (371 lines arrived as 313, once in the middle of a path), and a pipe hides that. Two listings must agree.
git ls-files -z $G/src $G/tsconfig.json $G/package.json > $D/list.z || { echo "staged tree: could not list the index"; exit 2; }
git ls-files -z $G/src $G/tsconfig.json $G/package.json > $D/list2.z || { echo "staged tree: could not list the index"; exit 2; }
cmp -s $D/list.z $D/list2.z && [ -s $D/list.z ] || { echo "staged tree: two listings of the index differ; run it again"; exit 2; }
# files that left the index since the last export are moved aside, so they can neither hide an error nor cause one
if [ -d $D/$G/src ]; then
  (cd $D && find $G/src -type f | sort) > $D/have.txt; tr '\0' '\n' < $D/list.z | grep "^$G/src/" | sort > $D/want.txt
  comm -23 $D/have.txt $D/want.txt | while read f; do mkdir -p "$D/gone/$(dirname "$f")"; mv "$D/$f" "$D/gone/$f"; echo "moved aside (no longer in the index): $f"; done
fi
xargs -0 git checkout-index -f --prefix=$D/ -- < $D/list.z || { echo "staged tree: could not export the index"; exit 2; }
echo "staged tree: $(tr -cd '\0' < $D/list.z | wc -c) files exported"
if [ ! -e $D/$G/node_modules ]; then
  W=$(cygpath -w "$ROOT")
  cmd //c "mklink /J $W\\_scratch_review\\sup\\idx\\experiments\\bellweather-arcade\\node_modules $W\\experiments\\bellweather-arcade\\node_modules" > /dev/null
fi
# tsc's own output goes to a file too, then is shown
# (supervisor, 26 Dec: the compiler is started directly, as tools/build.sh does; npx added a median 31 s to each landing)
cd $D/$G && node node_modules/typescript/bin/tsc --noEmit > "$ROOT/$D/tsc.txt" 2>&1; E=$?; cat "$ROOT/$D/tsc.txt"; echo "staged tree: tsc exit $E"
