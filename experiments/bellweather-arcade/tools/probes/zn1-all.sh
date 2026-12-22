#!/bin/bash
# Task ZN1: every look run for the report, one after another: bash tools/probes/zn1-all.sh <label of the new build>
cd "$(dirname "$0")/../.."; B=../../_scratch_review/zn1; export VL_LOOK=1; P="node tools/probes/zn1-look.mjs"
$P $B/game-$1/out $B/$1-844 844x390 court,feel,move,make,dark,pool; $P $B/game-$1/out $B/$1-1080 1920x1080 court,feel,move,make,dark,pool
$P $B/game-b0/out $B/b0n-844 844x390 court,move,make,dark,pool; $P $B/game-b0/out $B/b0n-1080 1920x1080 court,dark,pool
ZN1_QUERY=quality=low $P $B/game-$1/out $B/$1-low 844x390 court; $P $B/game-$1/out $B/$1-form 844x390 form; echo ALLDONE
