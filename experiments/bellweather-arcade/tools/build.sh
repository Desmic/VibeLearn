#!/bin/bash
# Build the game into out/ (plain ES modules + import map; serve out/ with any static server).
#   bash tools/build.sh      then   npx vite preview --outDir out   or   npm run check
set -e
cd "$(dirname "$0")/.."   # the game folder (experiments/bellweather-arcade)
mkdir -p out && rm -rf out/*
# (supervisor, 23 Dec: the compiler is started directly. `npx tsc` starts about ten processes first, and on the evening this was written each took a minute.)
node node_modules/typescript/bin/tsc -p tsconfig.build.json || echo '!! TYPE ERRORS above: the build went on, but run npm run check before shipping'
cp -r public/* out/
node tools/lib/voice-pack.mjs out/voice   # every clip in one clips.json (kit/voice.ts)
# vendored plain-JS modules (tsc emits only what it type-checks): copied as they are
# (supervisor, 23 Dec: one copy for all of them; it was one `install` process for each file)
( cd src && mkdir -p ../out/src && find vendor -name '*.js' -exec cp --parents -t ../out/src {} + )
cat src/city/duel.css src/style.css > out/style.css
mkdir -p out/three && cp -r node_modules/three/build node_modules/three/examples out/three/
# fix relative imports -> .js, drop css import
# (on Windows python3 can be the Store stub, which fails, so python is tried first there, reading the sources as UTF-8; supervisor, 23 Dec: the order
#  was the other way round and every build on the PC paid for a process that could only fail)
if command -v python >/dev/null 2>&1; then PYTHONUTF8=1 python tools/fiximports.py; else python3 tools/fiximports.py; fi
sed -e 's#<script type="module" src="/src/main.ts"></script>#<link rel="stylesheet" href="/style.css"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/src/main.js"></script>#' index.html > out/index.html
mkdir -p out/tools && find tools -maxdepth 1 -type f -exec cp -t out/tools/ {} +
# the build's identity (reports and verdicts are bound to it): out/build.json
node tools/lib/build-id.mjs --write >/dev/null
