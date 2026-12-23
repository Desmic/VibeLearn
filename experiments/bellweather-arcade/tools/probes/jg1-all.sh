#!/bin/bash
# (task JG1) once the copy is built: the looks at both sizes with their films, and the logic run beside them. Logs: _scratch_review/jg1/{look-1920,look-844,logic}.txt
cd /e/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/jg1; export TEMP=$S/tmp TMP=$S/tmp
until grep -q '"id"' $S/build.txt; do grep -q "try 10" $S/build.txt && exit 3; sleep 60; done
VL_CHIP=intel node tools/probes/jg1-logic.mjs --root $S/game-a/out --out $S/logic > $S/logic.txt 2>&1 & L=$!
VL_LOOK=1 VL_VIDEO=$S/film-1920 node tools/probes/jg1-look.mjs --root $S/game-a/out --out $S/look-1920 --size 1920x1080 > $S/look-1920.txt 2>&1 & A=$!
wait $A; grep -q "s-.*wing-both" $S/look-1920.txt || { wait $L; exit 4; }   # (a run that broke is mended before the second is asked for)
VL_LOOK=1 VL_VIDEO=$S/film-844 node tools/probes/jg1-look.mjs --root $S/game-a/out --out $S/look-844 --size 844x390 > $S/look-844.txt 2>&1; wait $L
