#!/bin/bash
# Task LD1: build a copy of its own (never touching out/ or dist/): _scratch_review/ld1/game-<label>, its node_modules a JUNCTION (never
# remove that folder recursively). out/ keeps the function names (profiles); dist/ is what a player gets (vite).
#   bash tools/probes/ld1-build.sh b0          the working tree as it is
#   bash tools/probes/ld1-build.sh d1 b0       b0's src with only LD1's own files taken from the working tree (a like-for-like pair)
G=E:/Projects/VibeLearn/experiments/bellweather-arcade
S=E:/Projects/VibeLearn/_scratch_review/ld1
D=$S/game-$1
MINE="src/city/court-place.ts src/sky-art.ts src/lighting.ts src/city/gen-probe.ts $LD1_MORE"
[ -n "$LD1_ONLY" ] && MINE="$LD1_ONLY"   # only these, over a base that has the rest
[ -n "$1" ] || { echo "label?"; exit 2; }
[ -e "$D" ] && { echo "$D exists: use a new label"; exit 2; }
mkdir -p "$D"
powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path 'E:\Projects\VibeLearn\_scratch_review\ld1\game-$1\node_modules' -Target 'E:\Projects\VibeLearn\experiments\bellweather-arcade\node_modules' | Out-Null"
B=$G; [ -n "$2" ] && B=$S/game-$2
cp -r "$B/public" "$D/public"; cp -r "$B/src" "$D/src"; mkdir -p "$D/tools"; cp -r "$B/tools/." "$D/tools/"
# LD1_HEAD=1: src/ and index.html as committed, not other workers' unfinished work
[ -n "$LD1_HEAD" ] && { mv "$D/src" "$D/src-working"; (cd "$G" && git archive HEAD src index.html) | tar -x -C "$D"; python "$G/tools/probes/ld1-order.py" "$D/src/main.ts"; mv "$D/src-working" "$S/dropped-src-$1"; }
for f in index.html tsconfig.json tsconfig.build.json package.json vite.config.ts; do [ -e "$B/$f" ] && { [ -n "$LD1_HEAD" ] && [ "$f" = index.html ] || cp "$B/$f" "$D/"; }; done
[ -n "$2" ] && for f in $MINE; do [ -e "$G/$f" ] && mkdir -p "$(dirname "$D/$f")" && cp -r "$G/$f" "$D/$f"; done
# (LN1 works on court-place.ts too: its two lines are left out of a like-for-like pair)
[ -n "$2" ] && sed -i -e 's#, hideLooseBanners, hideRedPath /\* (task LN1) \*/##' -e '/hideLooseBanners(scene)/d' "$D/src/city/court-place.ts"
# (GT1's two lines in court-paint.ts likewise)

# LD1_MAIN=1: with the one change this task asks of main.ts's boot lines (FZ1's), to measure it
[ -n "$LD1_MAIN" ] && python - "$D/src/main.ts" <<'PY'
import sys
p=sys.argv[1];s=open(p,encoding='utf8',newline='').read();a="{await new Promise(r=>setTimeout(r,0));const prev=renderer.getRenderTarget()"
assert s.count(a)==1; open(p,'w',encoding='utf8',newline='').write(s.replace(a,"{await new Promise(r=>setTimeout(r,0));sweepFaders(performance.now());/* (task LD1) people's fading looks are theirs before their programs are asked for */const prev=renderer.getRenderTarget()"))
PY
cd "$D" && bash tools/build.sh > build.log 2>&1; PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1
node node_modules/vite/bin/vite.js build >> build.log 2>&1; rc=$?
grep -i "error" build.log | head -5; cat out/build.json; ls dist | head -20; exit $rc
