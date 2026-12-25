#!/bin/bash
# (task JB1) the joined run's looks, one held batch a size. Never both sizes at once.
#   VL_LOOK_FIRST=1 node tools/lock.mjs look jb1 -- bash tools/probes/jb1-shots.sh 844x390 whole      the whole walk, a still at every beat
#   VL_LOOK_FIRST=1 node tools/lock.mjs look jb1 -- bash tools/probes/jb1-shots.sh 844x390 shots [names]   the workers' shots, in the order asked for
# It runs the tools as they stood when the build was made (game-b/tools). THIS IS BUILD 2. Run it from a copy: bash reads it as it goes. A shot that fails or takes too long is written down and passed over, not tried again.
# Last words: JB1 <what> <size> ENDED. What came of each: _scratch_review/jb1/looks/<size>/<what>.txt
[ -n "$2" ] || exit 2; Z=$1; WHAT=$2; shift 2; J=E:/Projects/VibeLearn/_scratch_review/jb1; D=$J/game-b; R=$D/out; O=$J/looks-b/$Z; P=tools/probes; L=$O/$WHAT.txt
cd $D || exit 2; mkdir -p $O $J/tmp $J/own; export TEMP=$J/tmp TMP=$J/tmp VL_LOOK=1; : > $L
[ -f $R/build.json ] || { echo "no build"; exit 2; }
# probes that name their own task's folder: the same text with this build and this folder in it
own() { [[ $WHAT != shot* ]] && return; for f in "$@"; do t=${f%%-*}; mkdir -p $J/own/$t; sed -e "s#E:/Projects/VibeLearn/_scratch_review/$t#$J/own/$t#g" -e "s#S + '/game-a/out'#'$R'#g" -e "s#\`\${S0}/game-a/out\`#'$R'#g" -e 's#window\.__pt1\b#(window.__pt1??={tree:{root:{visible:true},counts:0},old:{}})#g' $P/$f.mjs > $P/jb1own-$f.mjs; done; }
own gt2-look tn1-look pt1-look fg1-look lt1-look tq1-look ct1-play mi1-look cm2-walk
s() { local n=$1 m=$2; shift 2; [ -z "$NAMES" ] || [[ " $NAMES " == *" $n "* ]] || return 0; mkdir -p $O/$n; local t0=$SECONDS; VL_VIDEO=${V:+$O/$n/film} timeout -k 10 ${m}m node "$@" > $O/$n/run.txt 2>&1; echo "$(date +%H:%M:%S) $n rc $? after $((SECONDS-t0)) s" | tee -a $L; }
W=${Z%x*}; NAMES="$*"
if [ $WHAT = start ]; then VL_CHIP=intel s start 8 $P/jb1-err.mjs $R film=0
elif [ $WHAT = whole ]; then s whole 45 $P/feel-frames.mjs --look --root $R --out $O/whole --size $Z --from film --to gate
elif [ $WHAT = asks ]; then s asks 20 $P/jb1-own.mjs $R $O/asks $Z d6,d7,d2,d3
elif [ $WHAT = shots2 ]; then   # (the supervisor's list D of 24 December)
  s tiers 14 $P/jb1-own.mjs $R $O/tiers $Z tiers
  s ha1 8 $P/ha1-film.mjs $R $O/ha1 $Z 48 62 50.45,50.65,50.95,51.3,52,58.5,59,59.75,60.5
  s ha1low 6 $P/ha1-film.mjs $R $O/ha1low $Z 48 54 50.95,51.3 quality=low
  s ha1skip 6 $P/jb1-own.mjs $R $O/ha1skip $Z ha1skip
  TQ1_ONLY=high,medium,low-post s tq1 16 $P/jb1own-tq1-look.mjs $Z tiers   # (its stills: _scratch_review/jb1/own/tq1/look)
  s ct1 14 $P/jb1own-ct1-play.mjs $R $O/ct1 $Z bed,bedclose$([ $W = 1920 ] && echo ,bedfilm,hands)
  s wlwords 14 $P/jb1-own.mjs $R $O/wlwords $Z wlwords
  s as4 8 E:/Projects/VibeLearn/_scratch_review/as4/thistle/court.mjs $R $O/as4 $Z
  s tn1 12 $P/jb1own-tn1-look.mjs --size $Z
  s dark 10 $P/jb1-own.mjs $R $O/dark $Z dark
  s cm2a 10 $P/jb1own-cm2-walk.mjs $Z j1 --from hand --to walk --say "a red kite" --after 9 --gap .3 --stills hand,walk --path "-1.5:4.2:2,-3.2:5.6:7,3.0:3.0:2,3.63:3.32:7,4.1:4.6:7,-1.0:6.4:1,-3.0:6.2:7,-2.5:9.0:4"
  s cm2b 10 $P/jb1own-cm2-walk.mjs $Z j2 --from scene --to words --gap .6 --stills words
  V=1 s rd1wall 9 $P/rd1-wall.mjs --root $R --out $O/rd1wall --size $Z --steer 1
else
  s ha1 6 $P/ha1-film.mjs $R $O/ha1 $Z 43 66 44,46,48,50,52,54,56,58,60,62,64,65
  s wl1 12 $P/wl1-look.mjs $R $O/wl1 $Z views,shell
  s own 15 $P/jb1-own.mjs $R $O/own $Z first,ground,grave,dark
  s qm2 12 $P/qm2-look.mjs $R $O/qm2 $Z made,lifts,light
  s mf2 6 $P/mf2-face.mjs --only morning --root $R --out $O/mf2 --sizes $Z
  s mi1 18 $P/jb1own-mi1-look.mjs $R $O/mi1 $Z typed,tapped,letters
  s ct1 12 $P/jb1own-ct1-play.mjs $R $O/ct1 $Z bed,bedclose$([ $W = 1920 ] && echo ,bedfilm)
  V=1 s jn1 18 $P/jn1-play.mjs --root $R --out $O/jn1 --size $Z --steps "bell+cloud@1.2,strip sheep@14x150,near sheep@2,bell+bird@1.5,near rooster@1.9,bird+bird@1,strip egg@20x250,bell+bell@3,cloud+bell@3;tree+bell@2,strip oak@30x120;q=pf3=gap,tree+bell@2,strip gap@70x100;lose,star@2,go 2.5,-8.6,face 2.5,-11,kite+bird@g+.3,strip crane@40x100"
  V=1 s lw1 14 $P/lw1-look.mjs $R $O/lw1 $Z "red kite:crest,boat:short,red kite:home,teapot:short"
  V=1 s rd1 18 $P/rd1-look.mjs --root $R --out $O/rd1 --size $Z
  V=1 s rd1wall 9 $P/rd1-wall.mjs --root $R --out $O/rd1wall --size $Z --steer 1
  s pb1 18 $P/pb1-look.mjs --root $R --out $O/pb1 --size $Z
  s as1 15 $P/as1-look.mjs --root $R --out $O/as1 --size $Z --words "flower@2.5,dog@3,walk,dragon@1+3,boat@3.5,bigger@3.5;cat@3,bird@3,kite@3,tree@3,house@3.5,moon@3,star@3,blue dragon@3.5"
  s zm1 14 $P/zm1-look.mjs $R $O/zm1 $Z court,move,dark,pool
  s body 12 $P/jb1-own.mjs $R $O/body $Z body,half,listen
  V=1 s ft1 9 $P/jb1-own.mjs $R $O/ft1 $Z walk
  s pt1 10 $P/jb1own-pt1-look.mjs $Z
  s tn1 10 $P/jb1own-tn1-look.mjs --size $Z
  s hp1 10 $P/hp1-look.mjs --root $R --out $O/hp1 --size $Z
  s gt2 8 $P/jb1own-gt2-look.mjs $Z a gateface=r5
  s wl2 12 $P/wl2-look.mjs $R $O/wl2 $Z court,door,warden
  s af1 15 $P/af1-look.mjs --root $R --out $O/af1 --size $Z --exits north,lake --parts scene,page,says,open
  s in1 14 $P/in1-look.mjs $R $O/in1 $Z place,wait,miss,soon,over
  s mw1 14 $P/mw1-look.mjs --root $R --out $O/mw1 --size $Z --only a,b
  s zp1 10 $P/zp1-look.mjs $R $O/zp1 $Z made,after
  s fr1 10 $P/fr1-look.mjs $R $O/fr1 $Z high
  s fg1 12 $P/jb1own-fg1-look.mjs $Z
  s lt1 12 $P/jb1own-lt1-look.mjs $Z court,pool
  V=1 s jg1 10 $P/jg1-look.mjs --root $R --out $O/jg1 --size $Z --only jump,glide,off
fi
echo "JB1 $WHAT $Z ENDED" | tee -a $L
