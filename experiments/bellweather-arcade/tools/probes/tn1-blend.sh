#!/bin/bash
# (task TN1) replaced by tn1-run.mjs, which waits its turn at the PC's one gate instead of in a shell loop.
cd /e/Projects/VibeLearn/experiments/bellweather-arcade && exec node tools/probes/tn1-run.mjs "$@"
