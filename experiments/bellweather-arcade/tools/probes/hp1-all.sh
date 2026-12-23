#!/bin/bash
# (task HP1) build the copy, then ask for one look run per size at once and lay their stills out. Logs: _scratch_review/hp1/{build,look-844,look-1920}.txt; the last word is in all.txt: "HP1 ALL DONE"
cd /e/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/hp1; export TEMP=$S/tmp TMP=$S/tmp; : > $S/all.txt
bash tools/probes/hp1-build.sh > $S/build.txt 2>&1 || { echo "HP1 ALL DONE: not built, see build.txt" > $S/all.txt; exit 3; }
VL_LOOK=1 VL_VIDEO=$S/film-844 node tools/probes/hp1-look.mjs --root $S/game-a/out --out $S/look-844 --size 844x390 > $S/look-844.txt 2>&1 & A=$!
VL_LOOK=1 VL_VIDEO=$S/film-1920 node tools/probes/hp1-look.mjs --root $S/game-a/out --out $S/look-1920 --size 1920x1080 > $S/look-1920.txt 2>&1 & B=$!
wait $A; a=$?; python tools/probes/hp1-stills.py $S/look-844 quality/hp1/grey-844.jpg "HP1, the grey block in the game, 844x390" >> $S/all.txt 2>&1
wait $B; b=$?; python tools/probes/hp1-stills.py $S/look-1920 quality/hp1/grey-1920.jpg "HP1, the grey block in the game, 1920x1080" >> $S/all.txt 2>&1
echo "HP1 ALL DONE: 844 exit $a, 1920 exit $b" >> $S/all.txt
