#!/bin/bash
# (task GP1) build the ground's page and take its pictures in one process: bash tools/probes/gp1-page.sh <label> <shots> [sizes] [more, e.g. --build or --spec x.json]
S=E:/Projects/VibeLearn/_scratch_review/gp1; cd /e/Projects/VibeLearn/experiments/bellweather-arcade || exit 2
export TEMP="$S/tmp" TMP="$S/tmp"
node tools/probes/gp1-page.mjs --dist "$S/page" --out "$S/$1" --shots "$2" --sizes "${3:-1920x1080}" $4 $5 $6 > "$S/$1.log" 2>&1; echo "rc $?" >> "$S/$1.log"
