#!/bin/bash
# (task AS1) build one made thing and look at it.  bash authoring/props/made/run.sh <thing> <height m> [quick|views|strip|none]
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; S=E:/Projects/VibeLearn/_scratch_review/as1; export TEMP=$S/tmp TMP=$S/tmp PYTHONDONTWRITEBYTECODE=1; mkdir -p $TEMP
B="E:/Program Files/Blender Foundation/Blender 5.2/blender.exe"; T=$1; H=$2; M=${3:-quick}; cd $G
say() { grep -E "MADE|SIZE|NO PART|Error|error:|line [0-9]+|assert" | grep -v "Fra:"; }
gate() { node tools/lib/heavy-gate.mjs blender -- "$@"; }   # (task AS1) two background Blenders on the whole PC
[ -n "$NOBUILD" ] || gate "$B" -b -t 4 --factory-startup --python authoring/props/made/build_$T.py -- $S/$T.glb 2>&1 | say
[ "$M" = none ] && exit
[ "$M" = strip ] && node --experimental-strip-types --no-warnings -e "import('file:///$G/src/worlds/first-words-made.ts').then(m=>require('fs').writeFileSync('$S/moves.json',JSON.stringify(m.MADE_MOVES)))"
# (task AS1)
gate "$B" -b -t 4 --factory-startup --python authoring/props/made/sheet.py -- $S/$T.glb $S/$T $H $M $S/moves.json $T 2>&1 | say
