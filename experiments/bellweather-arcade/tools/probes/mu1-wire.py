#!/usr/bin/env python
"""Task MU1: the score's wire. On by default; `score=0` on the address turns it off (the game then sounds as it did before 25 December).
  python tools/probes/mu1-wire.py <game or copy>/src --check     looks for every place, writes nothing
  python tools/probes/mu1-wire.py <game or copy>/src             writes three files: worlds/first-words-sound.ts, worlds/first-words-score.ts, run/wall-way.ts
Each text is looked for in the file as it stands now, and the file is compared with that reading once more in the moment it is written:
if somebody wrote it in between, nothing of it is written and the script says so (run it again). A file wired already is left alone."""
import os, sys
args = [a for a in sys.argv[1:] if not a.startswith('--')]; check = '--check' in sys.argv
if len(args) != 1: raise SystemExit(__doc__)
src, out, bad = args[0], [], []
read = lambda p: open(p, encoding='utf8', newline='').read()
def wire(rel, done, edits):
    p = os.path.join(src, *rel.split('/')); was = s = read(p); nl = '\r\n' if '\r\n' in s else '\n'
    if done in s: print(rel, 'wired already'); return
    for old, new in edits:
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        if s.count(old) != 1: bad.append(f'{rel}: there {s.count(old)} times, not once: {old[:80]!r}')
        s = s.replace(old, new)
    out.append((rel, p, was, s)); print(rel, len(edits), 'places')
wire('worlds/first-words-sound.ts', 'runScore', [
    ("export const FIRST_WORDS_SOUND: SoundscapeSpec = {",
     "import { runScore, wordSoon } from './first-words-score';   // (task MU1)\n/** (task MU1) the level's music (first-words-score.ts); `score=0` on the address leaves it out */\nconst SCORE = typeof location === 'undefined' || new URLSearchParams(location.search).get('score') !== '0';\nexport const FIRST_WORDS_SOUND: SoundscapeSpec = {"),
    ("  const R = win()?.__vlRun, phase = R?.phase ?? 'off', step = R?.step ?? null;",
     "  if (SCORE) runScore(s, dt, FILM.cast.handover.at);   // (task MU1) before the title's and the film's early returns\n  const R = win()?.__vlRun, phase = R?.phase ?? 'off', step = R?.step ?? null;"),
    ("    s.theme('first-word', 'warm', { level: .48, delay: 1.3 });", "    if (!SCORE) s.theme('first-word', 'warm', { level: .48, delay: 1.3 });   // (task MU1: the score has it)"),
    ("s.trim(1 - RUN_SOUND.sealTrim * sealK, 1 - .9 * sealK);", "s.trim(1 - RUN_SOUND.sealTrim * sealK, SCORE ? 1 : 1 - .9 * sealK); /* (task MU1: the pool and the seal have music of their own) */"),
    ("  if (name === 'chime') return ['kept', []];", "  if ((name === 'cadence' || name === 'chime') && SCORE && wordSoon()) return null;   // (task MU1) his own four notes are coming\n  if (name === 'chime') return ['kept', []];"),
])
wire('worlds/first-words-score.ts', 'calmNow', [
    ("order: ['rise', 'sky', 'land'],", "order: ['rise', 'sky', 'still', 'land'],"),
    ("    // down: it lets him off gently", """    // the still water under the ring of lanterns: his four notes, one a lantern, and the last is there
    still: { bars: 8, next: ['still'], lines: [
      { inst: 'chime', role: 'tune', vel: .56, ring: 14, send: .7, pan: .1, notes: read('E5 6 .8, G5 6 .85, A5 6 .9, C6 30') },
      { inst: 'harp', role: 'moves', vel: .46, ring: 12, send: .5, notes: read('C3 2, G3 2 .8, D4 2 .85, E4 6 .8, F3 2, C4 2 .8, A4 2 .85, C3 2, G3 2 .8, E4 2 .85, G4 24 .7') },
      { inst: 'strings', role: 'bed', vel: .4, send: .5, attack: 1, notes: read('G3+C4+E4 12, A3+C4+F4 6, G3+C4+E4 30') },
      { inst: 'low', role: 'bed', vel: .42, send: .15, notes: read('C2 12, F2 6, C2 30') },
    ] },
    // down: it lets him off gently"""),
    ("/** (for the wall's ride) how high he is, 0 … 1; 0 when the ride ends */\nexport function wallMusic(k: number) { height = Math.max(0, Math.min(1, k)); }",
     "let calmNow = false, calmWas = false;\n/** (for the wall's ride) how high he is, 0 … 1; `calm`: he is at the still water; 0 when the ride ends */\nexport function wallMusic(k: number, calm = false) { height = Math.max(0, Math.min(1, k)); calmNow = calm; }"),
    ("start('wall', { fade: 2.5, intensity: height }); } S.intensity(height, 1.2); }", "calmWas = false; start('wall', { fade: 2.5, intensity: height }); } S.intensity(height, 1.2); if (calmNow !== calmWas) { calmWas = calmNow; S.go(calmNow ? 'still' : 'rise'); } }"),
])
# the ride's height is 0 on the lake, and the lanterns stand on the lake: told so, the music would end before he reached them
wire('run/wall-way.ts', 'task MU1', [
    ("wallMusic(ride!.height);", "{ const q = ride!.phase, calm = q === 'calm' || q === 'rest'; wallMusic(calm ? .2 : q === 'ride' ? Math.max(.06, ride!.height) : 0, calm); }   /* (task MU1) */"),
])
if bad: raise SystemExit('NOTHING WRITTEN\n' + '\n'.join(bad))
if check: print('all places found; nothing written (--check)')
else:
    for rel, p, was, s in out:
        if read(p) != was: print('NOT WRITTEN, changed meanwhile:', rel); continue
        open(p, 'w', encoding='utf8', newline='').write(s); print('written:', rel)
