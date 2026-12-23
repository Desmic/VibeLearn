#!/bin/bash
# (task AS1) the parts moving: six moments of a beat while still, six while going.  bash strips.sh "dragon:1.75 dog:.85"
cd "$(dirname "$0")"; S=E:/Projects/VibeLearn/_scratch_review/as1; Q=E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/as1
for t in $1; do n=${t%%:*}; bash run.sh $n ${t##*:} strip; python join.py $S/$n $Q/$n-moving.jpg "$n: its parts moving, above while still, below while going (six moments of one beat)" still0,still1,still2,still3,still4,still5,going0,going1,going2,going3,going4,going5 6; done
