#!/bin/bash
# Task ZP1: the strips of a look run that has ended, as JPEG sheets in quality/zp1/.  bash tools/probes/zp1-finish.sh 844 | 1080
cd E:/Projects/VibeLearn/experiments/bellweather-arcade; R=E:/Projects/VibeLearn/_scratch_review/zp1/run-$1
for d in made after; do for j in $R/$d/*.json; do t=$(basename $j .json); case $t in trace*|timeline*) continue;; esac; python tools/probes/zp1-sheet.py strip $R/$d $t quality/zp1/$1-$t.jpg 4 && echo quality/zp1/$1-$t.jpg; done; done
