# Task ZP1: the lines that let Zip notice, for the play AFTER THE SPLIT (SP1): into a COPY's source only (never the checkout).
#   python -X utf8 tools/probes/zp1-wire.py <copy>/src [--check]     --check: look for every place and write nothing
# Each place is found by its exact text, once; if any is missing they are all named and nothing is written.
# While src/level.ts is not there, src/zp1-tells.ts stands in for it. Once it is, this stops and says so: then the names go through LEVEL.
import sys, pathlib
src = pathlib.Path(sys.argv[1]).resolve(); check = '--check' in sys.argv
if '_scratch_review' not in str(src): sys.exit('zp1-wire: only a copy is wired: ' + str(src))
if (src / 'level.ts').exists(): sys.exit('zp1-wire: src/level.ts is there now: tell through LEVEL, not through my stand-in')
T = '/* (task ZP1) */'; bad = []; out = []
def edit(name, pairs):
    p = src / name
    if not p.exists(): bad.append(name + ': no such file (is this copy split?)'); return
    b = p.read_bytes().decode('utf-8'); crlf = b.count('\r\n') > b.count('\n') / 2; s = b.replace('\r\n', '\n')
    if '(task ZP1)' in s: bad.append(name + ': is wired already'); return
    for pair in pairs:
        # (OR: the first of several forms of one place that is there; WITH: a place that only stands where another task's lines do)
        if pair[0] == 'OR': pair = next((q for q in pair[1:] if s.count(q[0]) == 1), pair[1])
        if pair[0] == 'WITH':
            if pair[1] not in s: continue
            pair = pair[2]
        old, new = pair; n = s.count(old)
        if n != 1: bad.append(f'{name}: found {n} times: {old[:120]!r}'); continue
        s = s.replace(old, new)
    out.append((p, name, len(pairs), (s.replace('\n', '\r\n') if crlf else s).encode('utf-8')))
def before(old, tell): return (old, tell + ' ' + T + ' ' + old)
def after(old, tell): return (old, old + ' ' + tell + ' ' + T)
SFX = "import { sfx } from '../sfx';"
def imp(line=SFX): return (line, line + " import { tell } from '../zp1-tells';   // (task ZP1)")

edit('city/play-making.ts', [ imp(),
  ('OR', after("  function say(text: string) {\n    $.sayGen++;", "tell('said', { text });"),
         after("  function sayLine(text: string) {   // (task JB1)\n    $.sayGen++;", "if (!hers) tell('said', { text });")),   # (joined: MI1's `hers`)
  # (joined, MI1: what Mira makes. He is the guest: `by`. Where she stands the play does not know, so his look round stays with the thing)
  ('WITH', "    if (hers) { inRow ||", before("    if (hers) { inRow ||", "    if (hers) tell('made', { thing: t, by: () => null });")),
  ("    if (inRow) return;   // (task PL1, CR3a-04: a row was asked", f"    if (!inRow) tell('made', {{ thing: t }}); {T}\n    if (inRow) return;   // (task PL1, CR3a-04: a row was asked"),
  ("      t = near; }   // (task QM1, QM1-R2)\n", f"      t = near; }}   // (task QM1, QM1-R2)\n    tell('acted', {{ thing: t, act: a }}); {T}\n"),
])
edit('city/play-rows.ts', [
  ("import { readFree, type FreeRead } from '../kit/utter';", "import { readFree, type FreeRead } from '../kit/utter'; import { tell } from '../zp1-tells';   // (task ZP1)"),
  ('OR', before("for (const a of r.acts) $.act(a);", "if (r.head) tell('made', { thing: t, row: true });"),
         before("for (const a of acts) $.act(a);", "if (r.head || J) tell('made', { thing: t, row: true });")),   # (joined: JN1)
  ('WITH', "function makeNamed(", after("$.inRow = true; const t = joinPlace.make(J, mods, modWords); $.inRow = false;", "tell('made', { thing: t });")),   # (joined, JN1: a join said aloud)
])
edit('city/play-rides.ts', [ imp(),
  before("sfx.whoosh(); if (!t.natures?.includes('still')) $.bark(PLAY_LINES.ride, 2);", "tell('rideBegan', { thing: t });"),
  ("    if (R.k >= 1) { o.ride(null); const fin = R.then;", f"    if (R.k >= 1) {{ tell('rideEnded', {{ why: 'done' }}); {T} o.ride(null); const fin = R.then;"),
  # (joined, RD1: a ride the player steers ends here; untold, he would be riding for good)
  ('WITH', "ridePlace().tickRide(dt)", after("if (ridePlace().tickRide(dt)) return;", "tell('rideEnded', { why: 'done' });")),
  before("P.solved = true; P.how = 'stones';", "tell('solved', { place: P.p.id, how: 'stones' });"),
])
edit('city/play-page.ts', [ imp(),
  after("    sfx.paper();\n    pageTarget.set(PLAY_PAGE.centre[0], 3.4, PLAY_PAGE.centre[2]);", "tell('pageLoose');"),
  before("$.api.onPageCaught?.(C.how, C.t.word);", "tell('pageCaught', { how: C.how, word: C.t.word });"),
])
edit('city/play-loss.ts', [
  ("import { guardOf } from '../kit/utter';", "import { guardOf } from '../kit/utter'; import { tell } from '../zp1-tells';   // (task ZP1)"),
  ('OR', ("    if ($.riding) { o.ride(null); $.riding = null; }\n", f"    if ($.riding) {{ o.ride(null); $.riding = null; tell('rideEnded', {{ why: 'scene' }}); {T} }}\n"),
         ("    if ($.riding) { $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; }\n", f"    if ($.riding) {{ $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; tell('rideEnded', {{ why: 'scene' }}); {T} }}\n")),
  before("$.api.onLost?.();", "tell('lost');"),
  ('OR', ("settleAway.copy(away); if ($.riding) { o.ride(null); $.riding = null; }", f"settleAway.copy(away); if ($.riding) {{ o.ride(null); $.riding = null; tell('rideEnded', {{ why: 'scene' }}); {T} }}"),
         ("settleAway.copy(away); if ($.riding) { $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; }", f"settleAway.copy(away); if ($.riding) {{ $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; tell('rideEnded', {{ why: 'scene' }}); {T} }}")),
])
edit('city/play-problems.ts', [ imp(),
  after("if ($.met.has(w)) return; $.met.add(w); $.borrowed.delete(w);", "tell('met', { word: w });"),
  after("    $.engine.read(line);", "tell('heard', { words });"),
  before("if (why) { if (!no) {", "tell('tried', { place: P.p.id, thing: t, why });"),
  before("P.solved = true; P.how = how; solvedCount++;", "tell('solved', { place: P.p.id, how, thing: t });"),
  after("meet(PLAY_PAGE.pageWord, $.groundPage.position.clone().setY($.g() + .3));", "tell('pageRead');"),
])
edit('city/seal-place.ts', [ ("import * as T from 'three';", "import * as T from 'three'; import { tell } from '../zp1-tells';   // (task ZP1)"),
  after("say(SEAL_LINES.meet, 4); set('meet'); o.inward.settle();", "tell('sealMeets', { at: mouth() });") ])
edit('city/play-guesses.ts', [ imp(), after("  function crossed() {", "tell('crossed');") ])
edit('city/play.ts', [ imp(),
  after("phase = 'all'; regained = true;", "tell('regained');"),
  after("      if (hushed) for (const d of $.drifts) d.m.visible = false;", "\n      tell('playTick', { dt });"),
])
edit('run/warden.ts', [ imp(), ("  const doStep = (id: string) => {\n", f"  const doStep = (id: string) => {{ tell('step', {{ id }}); {T}\n") ])
edit('run/return.ts', [ imp(), after("    aloudArmed = false;", "tell('firstAloud');") ])
edit('dream/dream.ts', [
  after("get riding() { return !!riding; },", "get listening() { return !!stopMic; },"),
])
edit('main.ts', [
  ("(window as any).__vlGuide=guide;", "import('./city/zip-notices').then(({buildZipNotices})=>import('./zp1-tells').then(({on})=>{if(dream&&zipRig&&zipV3&&paintedParams.get('zp1')!=='0')buildZipNotices({on,scene,camera,rig:zipRig,body:zipV3.v3,zip:()=>zip.position,zipYaw:()=>zip.rotation.y,typed:()=>dream!.line.isOpen?dream!.line.text.trim().length:-1,lone:()=>/^[wasd]$/i.test(dream!.line.text.trim()),ring:()=>!!(window as any).__vlPlay?.inward?.open,listening:()=>!!(dream as any).listening,busy:()=>['scene','end'].includes((window as any).__vlRun?.phase)||!!(window as any).__vlFilm?.playing||!!title?.active||(court?.k??0)>.0005})}));/* (task ZP1) */(window as any).__vlGuide=guide;"),
])
if bad:
    print('zp1-wire: nothing was written:')
    for x in bad: print('  ' + x)
    sys.exit(1)
if not check: (src / 'zp1-tells.ts').write_text("""// (task ZP1) stands in for src/level.ts (task SP1) in the build copy
const ears = new Map<string, ((x: any) => void)[]>();
export const on = (n: string, f: (x: any) => void) => { ears.set(n, [...(ears.get(n) ?? []), f]); };
export const tell = (n: string, x: any = {}) => { for (const f of ears.get(n) ?? []) f(x); };
""", encoding='utf-8')
for p, n, k, b in out:
    if not check: p.write_bytes(b)
    print('zp1-wire:', n, k, 'edits', '(found, not written)' if check else '')
