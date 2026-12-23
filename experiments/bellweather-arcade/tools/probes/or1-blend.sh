#!/bin/bash
# (task OR1) or1-blend.sh <log> <args of build_gate_isle.py...>: one Blender job of mine, through the PC's Blender gate
cd /e/Projects/VibeLearn/experiments/bellweather-arcade || exit 1
S=/e/Projects/VibeLearn/_scratch_review/or1; export TEMP="E:/Projects/VibeLearn/_scratch_review/or1/tmp" TMP="E:/Projects/VibeLearn/_scratch_review/or1/tmp"
log="$S/$1"; shift
node tools/lib/heavy-gate.mjs blender -- "E:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -t 4 --factory-startup --python-exit-code 3 --python authoring/props/gate-isle/build_gate_isle.py -- "$@" >> "$log" 2>&1
echo "exit $?" >> "$log"
