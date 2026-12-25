#!/bin/bash
# Task TQ1 (from ct1-build.sh): ONE copy, over itself each time (never touching out/): _scratch_review/tq1/game-a.
# Its node_modules and public are JUNCTIONS to the game's own: never remove that folder recursively (its src, plain files, is made anew each time).
#   bash tools/probes/tq1-build.sh            the last commit (git archive: reads only), TQ1's changes wired in, type checked, built
#   TQ1_FROM=tree bash tools/probes/tq1-build.sh     the checkout as it lies there, other workers' unfinished files and all
#   bash tools/probes/tq1-build.sh check      without the build
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/tq1; D=$S/game-a
export TEMP=$S/tmp TMP=$S/tmp TMPDIR=$S/tmp; mkdir -p "$D" "$S/tmp"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$D/$l' -Target '$G/$l' | Out-Null"; done
rm -rf "$D/src"; mkdir -p "$D/src" "$D/tools"
if [ "$TQ1_FROM" = kept ]; then python -c "import tarfile,sys; tarfile.open(sys.argv[1]).extractall(sys.argv[2])" "$S/head.tar" "$D" || exit 1; echo "from the kept archive (head.tar)"
elif [ "$TQ1_FROM" = tree ]; then for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done; cp -r "$G/src/." "$D/src/"; cp -r "$G/tools/." "$D/tools/"; echo "from the checkout as it lies"
else git -C E:/Projects/VibeLearn archive -o "$S/head.tar" HEAD:experiments/bellweather-arcade src tools index.html tsconfig.json tsconfig.build.json package.json || exit 1
  python -c "import tarfile,sys; tarfile.open(sys.argv[1]).extractall(sys.argv[2])" "$S/head.tar" "$D" || exit 1; echo "from commit $(git -C "$G" rev-parse --short HEAD)"; fi
python "$G/tools/probes/tq1-wire.py" "$D/src" ${TQ1_PARTS:-loss copies tiers} > "$S/wire.txt" 2>&1 || { echo "WIRE FAILED"; tail -3 "$S/wire.txt"; exit 1; }
cd "$D"; node node_modules/typescript/bin/tsc --noEmit > check.log 2>&1; rc=$?
echo "$(date +%H:%M:%S) type check: exit $rc"; [ $rc = 0 ] || { grep "error TS" check.log | cut -c1-220 | head -8; exit 1; }
[ "$1" = check ] && exit 0
bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
grep -E "error TS|TYPE ERRORS" build.log | head -8; cat out/build.json; echo; echo "$(date +%H:%M:%S) BUILD DONE exit $rc"; exit $rc
