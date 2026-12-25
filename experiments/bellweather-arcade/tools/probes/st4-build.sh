#!/bin/bash
# (task ST4) build the checkout's src in the one fixed copy _scratch_review/st4/game-a (node_modules and public are LINKS: never remove either through it).
#   bash tools/probes/st4-build.sh            the checkout as it is, with the files of _scratch_review/st4/over/ laid over it (changes that wait for the join)
#   bash tools/probes/st4-build.sh plain      the checkout alone
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/st4; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp PYTHONUTF8=1
[ -e "$D/src" ] && mv "$D/src" "$S/old-src-$(date +%d%H%M%S)"; cp -r "$G/src" "$D/src"; cp -r "$G/tools/." "$D/tools/"; for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
[ "$1" != plain ] && [ -d "$S/over" ] && cp -r "$S/over/." "$D/src/"
[ "$1" != plain ] && { python "$S/patch.py" "$D" || exit 1; }
[ -n "$PART5" ] && { python "$S/part5.py" "$D" || exit 1; }   # (credits and the way home, until the supervisor passes them)
[ -n "$ISLE" ] && { python "$S/isle.py" "$D" || exit 1; }   # (the bare isle, after part 5)
[ "$1" != plain ] && { python "$G/tools/probes/fr1-wire.py" "$D/src" || exit 1; }   # (the far shore, in my copy only, to judge it from the ride; ?shore=old shows the old one)
cd "$D" && bash tools/build.sh > build.log 2>&1; rc=$?; grep -iE "error" build.log | head -8; cat out/build.json; echo; exit $rc
