#!/bin/bash
# Type-check the STAGED tree of the game alone (what a commit would hold), not the working tree that many workers
# are editing at once. Run from anywhere inside the repo:  bash experiments/bellweather-arcade/tools/landing/idx-tsc.sh
# It exports the index's src, tsconfig.json and package.json into _scratch_review/sup/idx/ (kept and reused) and runs
# tsc there. That folder's node_modules is a junction to the game's: never remove the folder by recursing through it.
ROOT=$(git rev-parse --show-toplevel) || exit 2
cd "$ROOT" || exit 2
D=_scratch_review/sup/idx; G=experiments/bellweather-arcade
mkdir -p $D/$G
# files that left the index since the last export are moved aside, so they can neither hide an error nor cause one
if [ -d $D/$G/src ]; then
  (cd $D && find $G/src -type f | sort) > $D/have.txt; git ls-files $G/src | sort > $D/want.txt
  comm -23 $D/have.txt $D/want.txt | while read f; do mkdir -p "$D/gone/$(dirname "$f")"; mv "$D/$f" "$D/gone/$f"; echo "moved aside (no longer in the index): $f"; done
fi
git ls-files -z $G/src $G/tsconfig.json $G/package.json | xargs -0 git checkout-index -f --prefix=$D/ -- || exit 2
if [ ! -e $D/$G/node_modules ]; then
  W=$(cygpath -w "$ROOT")
  cmd //c "mklink /J $W\\_scratch_review\\sup\\idx\\experiments\\bellweather-arcade\\node_modules $W\\experiments\\bellweather-arcade\\node_modules" > /dev/null
fi
cd $D/$G && npx tsc --noEmit; echo "staged tree: tsc exit $?"
