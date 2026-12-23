#!/bin/bash
# Task MU1 (from fs1-build.sh): one fixed copy, _scratch_review/mu1/game-a, built over in place; its node_modules and public are
# JUNCTIONS to the game's own (never remove that folder recursively).   bash tools/probes/mu1-build.sh [full|src]
# (without `full`, once built: the sources copied again and compiled only; `src`: copied and wired, not compiled, for mu1-render.mjs)
# The copy's src/worlds/first-words-sound.ts gets the score's calling line and what goes with it (the checkout's is not touched).
G=E:/Projects/VibeLearn/experiments/bellweather-arcade; D=E:/Projects/VibeLearn/_scratch_review/mu1/game-a; W='E:\Projects\VibeLearn'
mkdir -p "$D/tools"
for l in node_modules public; do [ -e "$D/$l" ] || powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$W\\_scratch_review\\mu1\\game-a\\$l' -Target '$W\\experiments\\bellweather-arcade\\$l' | Out-Null"; done
for f in index.html tsconfig.json tsconfig.build.json package.json; do cp "$G/$f" "$D/"; done
cp -r "$G/src" "$D/"; cp -r "$G/tools/." "$D/tools/"; cd "$D" || exit 2
PYTHONUTF8=1 python - <<'P' || exit 3
p = 'src/worlds/first-words-sound.ts'; s = open(p, encoding='utf8', newline='').read()
def put(old, new):
    global s
    if s.count(old) != 1: raise SystemExit(f'mu1-build: this text is there {s.count(old)} times, not once: {old[:70]}')
    s = s.replace(old, new)
nl = '\r\n' if '\r\n' in s else '\n'
if 'runScore' not in s:
    # 1 the score, before the title's and the film's early returns
    put("import { landing } from", "import { runScore, wordSoon } from './first-words-score';   // (task MU1)" + nl + "import { landing } from")
    put("  clock += dt;" + nl + "  const R = win()?.__vlRun", "  clock += dt; runScore(s, dt, FILM.cast.handover.at);   // (task MU1)" + nl + "  const R = win()?.__vlRun")
    # 2 the Gate's theme goes: the score plays it when his voice comes back
    put("    s.theme('first-word', 'warm', { level: .48, delay: 1.3 });", "    /* (task MU1) the score has it (first-words-score.ts) */")
    # 3 the seal and the pool: the wind and water still stand back; the music no longer does
    put("s.trim(1 - RUN_SOUND.sealTrim * sealK, 1 - .9 * sealK);", "s.trim(1 - RUN_SOUND.sealTrim * sealK, 1); /* (task MU1) */")
    # 4 the town's murmur: nobody while the shell stands; then a few, far down; all of them with his voice
    put("{ folkK = 0; s.folk(0); }", "{ const back = phase === 'end' || (win()?.__vlPlay as { regained?: boolean } | undefined)?.regained && s.held > .9 ? 1 : (win()?.__vlPlay as { trap?: { state: string } } | undefined)?.trap?.state === 'open' ? .4 : 0; folkK += Math.max(-dt, Math.min(dt * .12, back - folkK)); s.folk(folkK, back === 1 ? 1 : .5); }   // (task MU1)")
    # 5 the shell closing: the low swell it asks for, heard
    put("    if (name === 'hum') return ['hum', [.25]];", "    if (name === 'hum') return ['hum', [.25]];" + nl + "    if (name === 'swell' && (P as { trap?: { state: string } } | undefined)?.trap?.state === 'closing') return ['swell', [2.2]];   // (task MU1)")
    # 6 the small cadence and chime at his first word: his own four notes are coming
    put("  if (name === 'fanfare') return ['cadence', []];", "  if ((name === 'cadence' || name === 'chime') && wordSoon()) return null;   // (task MU1)" + nl + "  if (name === 'fanfare') return ['cadence', []];")
    # (the kept note for `chime` stands above the line just put in)
    put("  if (name === 'chime') return ['kept', []];", "  if (name === 'chime') return wordSoon() ? null : ['kept', []];   // (task MU1)")
    # SD1's three lines (his steps, the making of a thing): in this copy only, for the check mu1-living.mjs
    if 'tickLivingSounds' not in s:
        put("import { landing } from", "import { tickLivingSounds, madeSound } from '../city/living-sounds';   // (task SD1, put in by MU1)" + nl + "import { landing } from")
        put("runScore(s, dt, FILM.cast.handover.at);   // (task MU1)", "tickLivingSounds(dt, s, materialOf); /* (task SD1, put in by MU1) */ runScore(s, dt, FILM.cast.handover.at);   // (task MU1)")
        put("  if (!P) return undefined;", "  if (!P) return undefined;" + nl + "  if (name === 'made') { madeSound((args[0] as Material) ?? 'thing'); return null; }   // (task SD1, put in by MU1)")
    open(p, 'w', encoding='utf8', newline='').write(s)
P
[ "$1" = src ] && { echo wired; exit 0; }
if [ "$1" = full ] || [ ! -e out/build.json ]; then bash tools/build.sh > build.log 2>&1; else npx tsc -p tsconfig.build.json > build.log 2>&1; fi
PYTHONUTF8=1 python tools/fiximports.py >> build.log 2>&1; rc=$?; node tools/lib/build-id.mjs --write > /dev/null
grep -i "error" build.log | head -5; cat out/build.json; echo; exit $rc
