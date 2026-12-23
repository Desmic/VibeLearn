#!/bin/bash
# (task AS1) the evidence sheet of each thing, from the GLB that is in the game.  bash final.sh "dragon:1.75 dog:.85"
cd "$(dirname "$0")"; G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/as1
for t in $1; do n=${t%%:*}; h=${t##*:}; cmp -s $S/$n.glb $G/public/props/made/$n.glb || echo "NOT THE GAME'S OWN FILE: $n"
NOBUILD=1 bash run.sh $n $h figure; v=player; [ -f $S/$n/face.png ] && v=face
python join.py $S/$n $G/quality/as1/$n.jpg "$n, $h m tall (Blender, from the game's own file): front, side, three-quarter, behind and above, beside a person 1.7 m tall, $v, small as on a phone" front,side,34,back,figure,$v,small 4; done
