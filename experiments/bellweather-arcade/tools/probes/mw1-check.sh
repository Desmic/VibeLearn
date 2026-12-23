#!/bin/bash
# Task MW1: does mw1-split-wire.py still find its places? Text and types only, no build. 1: a fresh copy of today's checkout src. 2: JB1's order up to mw1-split.
# 3: the types of 2. 4: the types of the checkout.
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/mw1/tmp; export PYTHONUTF8=1 PYTHONDONTWRITEBYTECODE=1; cd "$G" || exit 1
date +%H:%M:%S; mkdir -p $S/ws/today; cp -r src $S/ws/today/
python tools/probes/mw1-split-wire.py $S/ws/today/src --check; echo "1: CHECK $?"
python tools/probes/jb1-chain.py $S/ws/today/src $S/w3 tq1 jb1-mi1-ct1 jn1-split rd1-split lw1-split sy1-glue as1-split pb1-split mw1-split; echo "2: CHAIN $?"
(cd $S/w3 && node node_modules/typescript/bin/tsc --noEmit > tsc.log 2>&1; echo "3: TSC joined copy $?"; head -40 tsc.log)
node node_modules/typescript/bin/tsc --noEmit > $S/tsc-checkout.log 2>&1; echo "4: TSC checkout $?"; head -20 $S/tsc-checkout.log; date +%H:%M:%S; echo "CHECK ENDED"
