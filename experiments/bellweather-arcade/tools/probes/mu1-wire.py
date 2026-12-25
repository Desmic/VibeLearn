#!/usr/bin/env python
"""Task MU1: the score's wire, for a joined copy (JB1). It is a TRIAL behind the address: `score=1` turns it on; without it the game sounds as it did.
Nobody has heard the score yet.
  python tools/probes/mu1-wire.py <copy>/src --check     looks for every place, writes nothing
  python tools/probes/mu1-wire.py <copy>/src             writes src/worlds/first-words-sound.ts and, where RD1's wall way is, src/run/wall-way.ts
Run it after RD1's wire. A file already wired is left alone. All places are found before anything is written."""
import os, sys
args = [a for a in sys.argv[1:] if not a.startswith('--')]; check = '--check' in sys.argv
if len(args) != 1: raise SystemExit(__doc__)
src, out, bad = args[0], {}, []
def wire(rel, done, edits):
    p = os.path.join(src, *rel.split('/'))
    if not os.path.exists(p): print(rel, 'is not here: skipped'); return
    s = open(p, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'
    if done in s: print(rel, 'wired already'); return
    for old, new in edits:
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        if s.count(old) != 1: bad.append(f'{rel}: there {s.count(old)} times, not once: {old[:80]!r}')
        s = s.replace(old, new)
    out[p] = s; print(rel, len(edits), 'places')
wire('worlds/first-words-sound.ts', 'runScore', [
    ("export const FIRST_WORDS_SOUND: SoundscapeSpec = {",
     "import { runScore, wordSoon } from './first-words-score';   // (task MU1)\n/** (task MU1) a trial: the score plays only with `score=1` on the address */\nconst SCORE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('score') === '1';\nexport const FIRST_WORDS_SOUND: SoundscapeSpec = {"),
    ("  const R = win()?.__vlRun, phase = R?.phase ?? 'off', step = R?.step ?? null;",
     "  if (SCORE) runScore(s, dt, FILM.cast.handover.at);   // (task MU1) before the title's and the film's early returns\n  const R = win()?.__vlRun, phase = R?.phase ?? 'off', step = R?.step ?? null;"),
    ("    s.theme('first-word', 'warm', { level: .48, delay: 1.3 });", "    if (!SCORE) s.theme('first-word', 'warm', { level: .48, delay: 1.3 });   // (task MU1: the score has it)"),
    ("s.trim(1 - RUN_SOUND.sealTrim * sealK, 1 - .9 * sealK);", "s.trim(1 - RUN_SOUND.sealTrim * sealK, SCORE ? 1 : 1 - .9 * sealK); /* (task MU1) */"),
    ("{ folkK = 0; s.folk(0); }",
     "if (!SCORE) { folkK = 0; s.folk(0); } else {   // (task MU1) nobody while the shell stands; a few, far off, once it is open; all of them with his voice\n    const q = win()?.__vlPlay as { regained?: boolean; trap?: { state: string } } | undefined, back = phase === 'end' || (q?.regained && s.held > .9) ? 1 : q?.trap?.state === 'open' ? .4 : 0;\n    folkK += Math.max(-dt, Math.min(dt * .12, back - folkK)); s.folk(folkK, back === 1 ? 1 : .5); } }"),
    ("    if (name === 'hum') return ['hum', [.25]];",
     "    if (name === 'hum') return ['hum', [.25]];\n    if (SCORE && name === 'swell' && (P as { trap?: { state: string } } | undefined)?.trap?.state === 'closing') return ['swell', [2.2]];   // (task MU1) the shell closing, heard"),
    ("  if (name === 'chime') return ['kept', []];", "  if ((name === 'cadence' || name === 'chime') && SCORE && wordSoon()) return null;   // (task MU1) his own four notes are coming\n  if (name === 'chime') return ['kept', []];"),
])
# the ride: its height is 0 on the lake (b below 0), and the lanterns stand on the lake: without this the music lands before he gets there
wire('run/wall-way.ts', 'task MU1', [
    ("wallMusic(ride!.height);", "{ const q = ride!.phase; wallMusic(q === 'ride' ? Math.max(.06, ride!.height) : q === 'calm' || q === 'rest' ? .2 : 0); }   /* (task MU1) */"),
])
if bad: raise SystemExit('NOTHING WRITTEN\n' + '\n'.join(bad))
if check: print('all places found; nothing written (--check)')
else:
    for p, s in out.items(): open(p, 'w', encoding='utf8', newline='').write(s)
    print('written:', len(out))
