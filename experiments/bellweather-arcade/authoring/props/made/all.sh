#!/bin/bash
# (task AS1) build and look at several, one after another, each into one sheet in the scratch folder.  bash all.sh "dragon:1.75 dog:.85"
cd "$(dirname "$0")"; S=E:/Projects/VibeLearn/_scratch_review/as1
for t in $1; do bash run.sh ${t%%:*} ${t##*:} views; python join.py $S/${t%%:*} $S/${t%%:*}/s.jpg ${t%%:*} front,side,34,back,face,small 3; done
