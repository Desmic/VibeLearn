#!/bin/bash
# Task SN2 (from ts2-build.sh): build src in a copy of its own (never touching out/): _scratch_review/sn2/game-<label>, its
# node_modules a JUNCTION to the game's own (never remove that folder recursively). A fresh label each time.
#   bash tools/probes/sn2-build.sh b0          the working tree as it is
#   bash tools/probes/sn2-build.sh s1 b0       build b0's src with only SN2's own files and marked lines (a like-for-like pair)
# The built page also loads sn2-tap.js first (the recorder; only in this copy, never in the game's own index.html).
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/sn2
D=$S/game-$1
MINE="src/kit/voices.ts src/sfx.ts src/kit/soundscape.ts src/worlds/first-words-sound.ts src/film/film-sound.ts"
[ -n "$1" ] || { echo "label?"; exit 2; }
[ -e "$D" ] && { echo "$D exists: use a new label"; exit 2; }
mkdir -p "$D"
powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\sn2\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
B=$G; [ -n "$2" ] && B=$S/game-$2
cp -r "$B/public" "$D/public"
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$B/$f" "$D/"; done
cp -r "$B/src" "$D/src"; mkdir -p "$D/tools"; cp -r "$B/tools/." "$D/tools/"
[ -n "$2" ] && { for f in $MINE; do cp "$G/$f" "$D/$f"; done; python "$G/tools/probes/sn2-marked.py" "$G" "$D" || exit 1; }
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?
cp "$G/tools/probes/sn2-tap.js" out/sn2-tap.js; python - <<'P'
p='out/index.html'; s=open(p,encoding='utf-8',newline='').read(); i=s.index('<head>')+6; open(p,'w',encoding='utf-8',newline='').write(s[:i]+'<script src="/sn2-tap.js"></script>'+s[i:])
P
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
