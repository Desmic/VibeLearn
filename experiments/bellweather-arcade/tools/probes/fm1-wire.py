# (task FM1) Puts the first part's edits into FM1's own build copy (never into the checkout): python fm1-wire.py <copy>.
# Each edit is (file, the text that is there, the text that takes its place, why). They are the exact edits the held files need later.
import sys, io, os
#   python fm1-wire.py <game folder> --check    writes nothing: does every edit still find its place? (any folder, the checkout too)
D = sys.argv[1]; CHECK = '--check' in sys.argv[2:]
#   --only hold | lens | saying     one part alone (they do not need one another): the hold that passes the film; the rise out of the cloud; the town
ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
_at = os.path.realpath(D).replace('\\', '/').split('/')   # (FM1-R11: any copy under _scratch_review, never the game itself)
if not CHECK and ('_scratch_review' not in _at or 'experiments' in _at): sys.exit('only into a copy under _scratch_review: ' + D)

FILM, CAST, OPEN = 'src/worlds/first-words-film.ts', 'src/film/cast.ts', 'src/opening-film.ts'
EDITS = [
  # ── the data ──
  (FILM, "type V3 = [number, number, number];\n",
         "import { roomForSaying } from './first-words-saying';   // (task FM1)\n\ntype V3 = [number, number, number];\n",
         'the saying is put into the film by its own data file'),
  (FILM, "      { t: 9, p: [-30, -76, 150], l: [-6, -50, 60], fov: 62 },\n      { t: 12.6, p: [-29, -62, 124], l: [4, -24, 30], fov: 58 },\n",
         "      // (task FM1, FS1-R11, FZ1-D4: the lens began 16 m inside the cloud sea. There the sea draws its own horizon colour over the whole sky, and a\n"
         "      //  hard line where that ends; at 12.8 s it came out and the sky changed at once. It rises over the tops now; the cloud it comes out of is the mist)\n"
         "      { t: 9, p: [-30, -54.5, 150], l: [-6, -29, 60], fov: 62 },\n      { t: 12.6, p: [-29, -47, 124], l: [4, -18, 30], fov: 58 },\n",
         'part 3: the line, and the jump of the sky'),
  (FILM, "/** the lab's last shot (src/lab-scene.ts)", "roomForSaying(FILM);   // (task FM1)\n\n/** the lab's last shot (src/lab-scene.ts)",
         'the saying\'s shots go in, and what follows moves by its seconds'),
  # (FM1-R12: he looks at the tower as if asking it something for 1.3 s before the first bell, not half a second)
  (FILM, "alone: 40.0, ask: 41.2,", "alone: 40.0, ask: 40.4 /* (task FM1, FM1-R12: was 41.2; the first bell is at 41.7) */,", 'his question before the bells'),
  # ── the cast ──
  (CAST, "import type { FilmSound } from './film-sound';\n", "import type { FilmSound } from './film-sound';\nimport { buildTownSaying } from './town-saying';   // (task FM1)\n", 'the entry'),
  (CAST, "t < 34 ? 3 : t < 44 ? 4 : 5;", "t < 34 ? 3 : t < C.birth.start /* (task FM1: was 44) */ ? 4 : 5;", 'board 5 begins where the data says'),
  (CAST, "  function tick(t: number, dt: number) {\n",
         "  const saying = buildTownSaying({ root, scene: g.scene, crowd, man, child, place, yawTo, clips });   // (task FM1)\n  function tick(t: number, dt: number) {\n", 'built with the cast, before its warm-up'),
  (CAST, "    // (FL2) a face once in a frame: the crowd members a shot leaves out",
         "    saying.tick(t, dt, jumped);   // (task FM1)\n    // (FL2) a face once in a frame: the crowd members a shot leaves out", 'after the boards have placed everybody'),
  (CAST, "    jump(t: number) { if (landed) whole();", "    jump(t: number) { saying.jump(t); /* (task FM1) */ if (landed) whole();", 'a seek or a skip'),
  (CAST, "    end() { over = true;\n", "    end() { over = true; saying.end();   // (task FM1)\n", 'a clean end'),
  (CAST, "    tick,\n", "    tick, saying,   // (task FM1: `saying.state()` for probes)\n", 'for probes'),
  # ── the film ──
  (OPEN, "import { lab, layer, black, iris, mist, mount } from './film/lab-first';\n",
         "import { lab, layer, black, iris, mist, mount } from './film/lab-first';\nimport { holdToPass, type HoldToPass } from './kit/hold-to-pass';   // (task FM1)\n", 'part 4'),
  (OPEN, "const holdInput = (e: Event) => {\n",
         "let pass: HoldToPass | null = null;   // (task FM1: a hold passes the film; a tap, a brush or a key pressed does not)\n"
         "const browsers = (e: Event) => e instanceof KeyboardEvent && (e.ctrlKey || e.metaKey || e.altKey || /^F\\d+$/.test(e.key));   // (task FM1: reloading, the full screen: theirs)\n"
         "const holdInput = (e: Event) => {\n", 'part 4'),
  (OPEN, "  e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault();\n  if ((e.type === 'pointerdown' || e.type === 'keydown') && t > FILM.skipAfter) skip();\n",
         "  pass?.handle(e); e.stopImmediatePropagation(); if (e.cancelable && !browsers(e)) e.preventDefault();   // (task FM1)\n", 'part 4'),
  (OPEN, "  who() { return cast?.who() ?? null; },\n", "  who() { return cast?.who() ?? null; },\n  /** (task FM1) probes: the town's saying */\n  saying() { return cast?.saying.state() ?? null; },\n", 'for probes'),
  (OPEN, "const INPUTS = ['pointerdown', 'pointerup', 'pointermove',", "const INPUTS = ['pointerdown', 'pointerup', 'pointercancel' /* (task FM1) */, 'pointermove',", 'part 4'),
  (OPEN, "  for (const e of INPUTS) window.addEventListener(e, holdInput, { capture: true, passive: false });\n",
         "  pass?.end(); pass = holdToPass({ layer, onPass: skip, when: () => playing && !stopped() && t > FILM.skipAfter && t < FILM.cast.handover.at - .1, still: () => !!(document.getElementById('reduced') as HTMLInputElement | null)?.checked });   // (task FM1)\n"
         "  for (const e of INPUTS) window.addEventListener(e, holdInput, { capture: true, passive: false });\n", 'part 4'),
  (OPEN, "  if (handed) return; handed = true; playing = false;\n", "  if (handed) return; handed = true; playing = false; pass?.end();   // (task FM1)\n", 'part 4'),
]

# (FM1-R13) the two comments that say a tap skips
EDITS += [
  (FILM, "/** a tap (or a key) skips to the hand-over, once `skipAfter` s have played */", "/** a hold (a finger, a button or a key kept down: kit/hold-to-pass.ts) passes to the hand-over, once `skipAfter` s have played (task FM1) */", 'part 4: the comment'),
  (OPEN, "holds the player's input, and a tap\n// after FILM.skipAfter s skips to the hand-over.", "holds the player's input, and a hold\n// (task FM1: not a tap) begun after FILM.skipAfter s passes to the hand-over.", 'part 4: the comment'),
]
def part(why): return 'hold' if why.startswith('part 4') else 'lens' if why.startswith('part 3') else 'saying'
if ONLY: EDITS = [e for e in EDITS if part(e[3]) == ONLY]
bad = 0
for name in dict.fromkeys(e[0] for e in EDITS):
    path = os.path.join(D, name); raw = open(path, 'rb').read(); crlf = raw.count(b'\r\n') * 2 > raw.count(b'\n')
    s = raw.decode('utf-8').replace('\r\n', '\n')
    for f, a, b, why in EDITS:
        if f != name: continue
        n = s.count(a)
        if n != 1: print('NOT WIRED', name, n, 'times:', a[:90].replace('\n', ' | ')); bad += 1; continue
        s = s.replace(a, b); print('finds its place' if CHECK else 'wired', name, '-', why)
    if not CHECK: open(path, 'wb').write((s.replace('\n', '\r\n') if crlf else s).encode('utf-8'))
sys.exit(1 if bad else 0)
