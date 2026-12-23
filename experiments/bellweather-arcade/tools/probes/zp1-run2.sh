#!/bin/bash
# Task ZP1: wait for the build copy, then run what is asked, one after the other.  bash tools/probes/zp1-run.sh clips | letgo | made844 | made1080
S=E:/Projects/VibeLearn/_scratch_review/zp1; cd E:/Projects/VibeLearn/experiments/bellweather-arcade; export TEMP=$S/tmp TMP=$S/tmp
until grep -q '^{' $S/build.out; do sleep 4; done
export ZP1_CLIPS=HandsOnHips:joy,BackAway:fear,LookAround:surprise,LaughSmall:joy,KneelDown,KneelIdle:joy,HandChest,LaughBelly:joy,HeadShake:doubt,WaveHello,WaveSmall,Terrified:fear,Cower:fear,WaveOverhead:joy,NervousLook:doubt,ReachOut:curiosity,Dance:joy,HappySway:joy,ShadeEyes:surprise,PointFwd,ReachTiptoe,NodYes,ShrugM:doubt,Thinker,JoyArms:joy,Mope:sorrow,CheerHands:joy,CatchBreath,BreatheLook:surprise,V5Idle:sorrow,SadIdle:sorrow,SadTurn:sorrow,BreatheShort:sorrow,SadWalk:sorrow,DepressedWalk:sorrow,SadWalkFwd:sorrow,CarefulWalk:sorrow,HitChest,SitFloor:sorrow
for w in "$@"; do case $w in
  clips) VL_LOOK=1 node tools/probes/zp1-look.mjs $S/game-a/out $S/run-clips 844x390 clips > $S/clips.log 2>&1;;
  letgo) VL_CHIP=intel node tools/probes/zp1-look.mjs $S/game-a/out $S/run-letgo 844x390 letgo > $S/letgo.log 2>&1;;
  ring) VL_CHIP=intel node tools/probes/zp1-look.mjs $S/game-a/out $S/run-letgo 844x390 ring > $S/ring.log 2>&1;;
  rest844) VL_LOOK=1 node tools/probes/zp1-look.mjs $S/game-a/out $S/run-844 844x390 place,after > $S/rest844.log 2>&1;;
  made1080) VL_LOOK=1 node tools/probes/zp1-look.mjs $S/game-a/out $S/run-1080 1920x1080 made,place,after > $S/made1080.log 2>&1;;
esac; echo "$w ended $?"; done
