#!/bin/bash
# Task UI1: everything of one size in one hold of a look slot.   node tools/lock.mjs look ui1 -- bash tools/probes/ui1-all.sh <WxH>
node tools/probes/ui1-look.mjs $1; node tools/probes/ui1-lines.mjs $1; node tools/probes/ui1-lost.mjs $1 play film cardback load-title load-back load-start nogl noload auto
