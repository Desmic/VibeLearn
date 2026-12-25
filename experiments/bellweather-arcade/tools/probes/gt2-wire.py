"""(task GT2) the lines that put the Gate's face into the level, for the files as the split left them (23 Dec 23:27).
python gt2-wire.py <src>            writes them. Only into a build copy (a path under _scratch_review); JB1 applies it in the joined build
python gt2-wire.py <src> --check    writes nothing: says whether every place is still there exactly once
Each place is found by its own text; if one is not there exactly once this names it and writes nothing at all. The script for the old four files: _scratch_review/gt2/gt2-wire-before-split.py"""
import sys
R, CHECK, BAD = sys.argv[1], '--check' in sys.argv, []
if not CHECK and '_scratch_review' not in R.replace('\\', '/'): sys.exit('gt2-wire: this is not a build copy: ' + R)


class File:
    def __init__(s, f): s.f = f; s.p = f'{R}/{f}'; s.t = open(s.p, encoding='utf8', newline='').read(); s.n = 0
    def swap(s, old, new, what):
        if '\r\n' in s.t: old, new = (x.replace('\r\n', '\n').replace('\n', '\r\n') for x in (old, new))
        n = s.t.count(old)
        if n != 1: BAD.append(f'{s.f}: "{what}": the text it looks for is there {n} times\n    {old[:160]!r}'); return s
        s.t = s.t.replace(old, new); s.n += 1; return s
    def save(s): open(s.p, 'w', encoding='utf8', newline='').write(s.t); print('gt2-wire: wired in the copy:', s.f, s.n)


C, Y, A, D, I, L = File('first-run.ts'), File('city/play.ts'), File('run/gate.ts'), File('worlds/first-words-run-gate.ts'), File('island.ts'), File('lab-scene.ts')

# ── the run: the Gate's own file ──
A.swap("import type { LensGlide } from '../kit/lens-glide';", "import type { LensGlide } from '../kit/lens-glide';\nimport { ZIP_FORM } from '../zip-rig'; import { buildGateFace, type GateFace } from '../city/gate-face'; import { GATE_FACE } from '../worlds/first-words-gate-face';   // (task GT2)", 'imports')
A.swap("  readonly labDone: boolean;\n}", "  readonly labDone: boolean;\n  readonly gateFace: GateFace | null; readonly replyAt: number;   // (task GT2)\n}", 'what it gives: the names')
A.swap("ask, get labDone() { return labDone; },", "ask, get labDone() { return labDone; },\n    gateFace, get replyAt() { return replyAt; },   // (task GT2)", 'what it gives')
A.swap("  const GW = $.F.gate; let gateHeld", """  const P = new URLSearchParams(location.search);   // (task GT2)
  // (task GT2) the Gate's face, in the old arch's place; asked for once the Warden's scene is over, or the old arch stands
  const gateFace = P.get('gateface') === '0' ? null : buildGateFace({ data: GATE_FACE, face: GATE_FACE.others?.[P.get('gateface') ?? ''], speaker: 'Gate', him: o.zip, himUp: () => ZIP_FORM.head > .5 ? ZIP_FORM.head : 1.38, lens: () => o.camera.position,
    group: () => o.scene.getObjectByName('blossom-isle-greybox')?.children.find(c => c.userData.fade?.halfW === 1.9) ?? null,
    warm: x => { const d = (window as any).__vlDebug; try { void d?.renderer.compileAsync(x, d.camera, d.scene); } catch { /* it is built when first drawn */ } } });
  const gateHeard: string[] = []; (window as any).__vlGateFace = { get now() { return gateFace?.debug ?? null; }, heard: gateHeard };   // (main.ts has a __vlGate of its own)
  const gateAct = (n: string) => { gateHeard.push(n + (gateFace?.ready ? '' : ' (no face)')); gateFace?.act(n); };
  let replyAt = -1;   // (task GT2) s since his answer began, when the lens came back to the Gate
  const GW = $.F.gate; let gateHeld""", 'the face')
A.swap("    if (answerT > 1) { const W2 = GW.wide; if (gateId !== 'wide') { wideAt = answerT; glideFrom(GW.out); }", """    if (answerT > 1 && (replyAt < 0 || answerT - replyAt < GW.reply.secs)) { const S2 = GW.reply; if (replyAt < 0) { replyAt = answerT; gateAct('answered'); o.zipLook?.(o.isle.gateAt.clone().setY(z.y + 3.1)); } const k = eased(answerT - replyAt, S2.secs); gA.set(z.x, z.y, z.z); mix(gateV.pos, S2.pos, S2.end, k, gA); mix(gateV.look, S2.look, S2.lookEnd, k); set('reply', S2.lens, true); return gateV; }   // (task GT2) the Gate has an answer it has nothing written for
    if (answerT > 1) { const W2 = GW.wide; if (gateId !== 'wide') { wideAt = answerT; glideFrom(GW.out); gateAct('passes'); $.later(.5, () => strollTo(GW.last.from[0], GW.last.from[1] + .5, W2.speed, true)); /* (task GT2: it lets him in, and he goes) */ }""", 'the reply')
A.swap("o.teleport(Wk.from[0], Wk.from[1], Math.atan2(-(Wk.to[0] - Wk.from[0]), -(Wk.to[1] - Wk.from[1]))); crossT = -1;", "gateAct('comes'); /* (task GT2) */ o.teleport(Wk.from[0], Wk.from[1], Math.atan2(-(Wk.to[0] - Wk.from[0]), -(Wk.to[1] - Wk.from[1]))); crossT = -1;", 'he comes')
A.swap("$.later(GW.shots[1].at - .3, () => $.express('wonder', .8)); $.later(GW.shots[2].at, () => $.express(null, 1.4));", "{ const at = (id: string) => GW.shots.find(s => s.id === id)!.at; $.later(at('face') - .3, () => $.express('wonder', .8)); $.later(at('two'), () => $.express(null, 1.4)); }   // (task GT2: by name, there are four shots now)\n     ", 'his wonder')
A.swap("    const s = o.bark('gate_ask', 'start', 2.4);", "    gateAct('asks'); gateFace?.speak('What are you after?');   // (task GT2: its mouth, till there is a clip)\n    const s = o.bark('gate_ask', 'start', 2.4);", 'it asks')
A.swap("  const lastPicture = () => { const L = GW.last;", "  const lastPicture = () => { const L = GW.last; gateAct('last'); /* (task GT2) */", 'the last picture')
A.swap("background:linear-gradient(#1a1030d9,#1a103099 24%,#1a103000 56%)", "background:linear-gradient(0deg,#1a1030e6,#1a1030a6 20%,#1a103000 42%)", 'the name: its shade')
A.swap("font-size:clamp(34px,11vh,104px)", "font-size:clamp(32px,9.4vh,96px)", 'the name: its size')
A.swap("font-size:clamp(15px,4.2vh,40px);letter-spacing:.04em;margin-top:.25em", "font-size:clamp(14px,3.6vh,36px);letter-spacing:.04em;margin-top:.1em", 'the name: the second line')
A.swap("labBox.style.justifyContent = 'flex-start'; labBox.style.paddingTop = '9vh';", "labBox.style.justifyContent = 'flex-end'; labBox.style.paddingBottom = '10.5vh'; /* (task GT2: under him, off the face) */", 'the name: its place')

A.swap("    $.later(C.at + C.white + .1, () => {   // (task GT1)\n", "    let waits = 0; void gateFace?.load(); const there = () => { if (gateFace?.state === 'loading' && waits++ < 50) { $.later(.16, there); return; }   // (task GT2) the white stays (8 s at most) till its face is here\n", 'the white waits for the face')
A.swap("    });\n  };\n  /** (task GT1, AV4-G03) the lab's shot over", "    }; $.later(C.at + C.white + .1, there);   // (task GT2)\n  };\n  /** (task GT1, AV4-G03) the lab's shot over", 'the white waits for the face, its end')
# ── the core. The face is asked for the moment the level is past the Warden, whatever way it got there (his scene, the wall, a saved game, ?run=gate), and
#    the white of the crossing waits for it (run/gate.ts, `there`) ──
C.swap("$.regainSpeech(); later(1, $.toGate); }", "$.regainSpeech(); void $.gateFace?.load(); const go = () => { if ((new URLSearchParams(location.search).has('gt2hold') && !(window as any).__gt2go) || $.gateFace?.state === 'loading') later(.2, go); else $.toGate(); }; later(1, go); }   // (task GT2: the start ?run=gate waits for the face; gt2hold is the probe's)", 'the shortcut')
C.swap("      if (phase === 'gate') { $.gateT += dt;", "      if (phase === 'after') void $.gateFace?.load(); else if (phase === 'gate' || phase === 'end') $.gateFace?.tick(dt);   // (task GT2)\n      if (phase === 'gate') { $.gateT += dt;", 'its time')
C.swap("answer: +$.answerT.toFixed(2),", "answer: +$.answerT.toFixed(2), reply: +$.replyAt.toFixed(2),", 'probes')

# ── its data ──
D.swap("to: [-.3, 49.7] as [number, number], speed: 1.25, pace: .8 }", "to: [-.3, 50.3] as [number, number], speed: 1.02, pace: .8 }", 'his walk')
D.swap("light: { at: .2, down: 2.6 }, ask: 7.2, out: 2.2, dark: 7.4,", "light: { at: .2, down: 2.2 }, ask: 11.1, out: 2.2, dark: 13.6,", 'times')
D.swap("lens: 46, secs: 3.4 },   // (task GT1)\n", """lens: 46, secs: 3.6 },   // (task GT1)
      /* (task GT2) near, at its own height: asleep in the stone, and its eyes open */
      { id: 'wake', at: 3.6, by: 'world', pos: [.62, 2.75, 50.0] as V3, end: [.42, 2.86, 49.55] as V3, look: [0, 3.22, 46.4] as V3, lookEnd: [0, 3.2, 46.4] as V3, lens: 40, secs: 4 },
""", 'the waking')
D.swap("{ id: 'face', at: 3.4,", "{ id: 'face', at: 7.6,", 'his face')
D.swap("lens: 32, secs: 2.9 },", "lens: 32, secs: 2.3 },", 'his face, how long')
D.swap("{ id: 'two', at: 6.3,", "{ id: 'two', at: 9.9,", 'the two')
D.swap("look: [.1, 2.15, 46.3] as V3, lens: 48, secs: 5 },", "look: [.1, 2.4, 46.3] as V3, lens: 48, secs: 5 },", 'the two: higher')
D.swap("    wide: { pos: [0, 1.7, 55.2] as V3, end: [0, 1.85, 55.8] as V3, look: [0, 1.9, 46] as V3, lens: 36, secs: 6 },", """    /** (task GT2) over his shoulder, the Gate alone with an answer it has nothing written for (acted: worlds/first-words-gate-face.ts `answered`) */
    reply: { pos: [1.0, 1.3, 1.85] as V3, end: [0.95, 1.33, 1.7] as V3, look: [-.15, 2.95, 46.5] as V3, lookEnd: [-.15, 3.0, 46.5] as V3, lens: 37, secs: 6.6 },
    wide: { pos: [0, 1.7, 55.2] as V3, end: [0, 1.85, 55.8] as V3, look: [0, 2.3, 46] as V3, lens: 36, secs: 6, speed: 1.0 },""", 'the reply and the wide')
D.swap("pos: [.75, .85, 50.6] as V3, end: [.3, 1.35, 51.4] as V3, look: [0, 1.75, 43] as V3, lookEnd: [0, 1.95, 43] as V3, lens: 40, secs: 14,", "pos: [.85, 1.85, 51.7] as V3, end: [.3, 1.75, 55.6] as V3, look: [0, 2.9, 46] as V3, lookEnd: [0, 2.0, 46] as V3, lens: 40, secs: 14,", 'the last picture')
D.swap("nameAt: 4.2, nameIn: 1.8", "nameAt: 5.4, nameIn: 1.8", 'the name: when')

# ── the isle ──
I.swap("gateGrp.userData.fade = { halfW: 1.9, y0: 0, y1: 3.5 };", "gateGrp.userData.fade = { halfW: 1.9, y0: 0, y1: 4.9 /* (task GT2: the new face's top) */ };", 'the fade box')
I.swap("face.getWorldPosition(faceAt).setY(faceAt.y + .55) : null, { drop: .55, r: .5 });", "gateGrp.getWorldPosition(faceAt).add(GATE_WORDS) : null, { drop: .2, r: .2 }); /* (task GT2: beside its cheek, off the face) */", 'the words')
I.swap("const LANDING = at('landing')", "const GATE_WORDS = new T.Vector3(2.55, 3.35, .5);   // (task GT2)\nconst LANDING = at('landing')", 'where the words stand')

# ── his next words for the lab's monitor, from his own engine ──
Y.swap("  (window as any).__vlPlay = api;\n", "  Object.assign(api, { nextFor: (said: string[], n = 6) => engine.suggest(said, n, n) });   // (task GT2) what his engine has next after these words, read only: the lab's monitor\n  (window as any).__vlPlay = api;\n", 'his engine, read')

# ── the lab's monitor (supervisor, 23 Dec: this picture; the Warden's word withheld unless ?wardenword=1, for Desmic to say; ?labring=1 is the ring as it was) ──
L.swap("  const paint = (t: number) => {\n", """  // (task GT2) the Gate's question as each run's engine has it, in the ghosts the player knows from the water: Zip's next word is
  // many faint ones, none of them bright; the Warden's was one, and certain
  // Zip's six: what his own engine has read after "after", likeliest first, with its share as the bar; then words he has, which it has never read there: no bar
  let six: [string, number][] | null = null;
  const nextSix = () => { if (six) return six; const p = W.__vlPlay as { nextFor?: (said: string[], n: number) => { word: string; count: number }[] } | undefined, got = p?.nextFor?.(['after'], 6) ?? [], sum = got.reduce((a, g) => a + g.count, 0) || 1;
    six = got.slice(0, 6).map(g => [g.word, g.count / sum] as [string, number]); const w = words(); for (const x of [...w.own, ...w.borrowed]) if (six.length < 6 && !six.some(y => y[0] === x)) six.push([x, 0]); return six; };
  const other = (t: number) => {
    const word = /[?&]wardenword=1\\b/.test(location.search) || (window as any).__gt2word; c.fillStyle = S.bg; c.fillRect(0, 0, 1024, 640); c.textBaseline = 'middle'; const mono = 'ui-monospace, Consolas, monospace';
    c.strokeStyle = S.grid; c.lineWidth = 2; c.beginPath(); c.moveTo(512, 70); c.lineTo(512, 570); c.stroke();
    ([['ZIP', 'run 15', nextSix().map(x => x[0])], ['WARDEN', 'run 14', [word ? 'nothing' : '']]] as [string, string, string[]][]).forEach(([nm, sub, next], i) => { const x = 256 + i * 512;
      c.textAlign = 'center'; c.fillStyle = i ? S.sub : S.name; c.font = '600 44px ' + mono; c.fillText(nm, x, 84); c.fillStyle = S.sub; c.font = '26px ' + mono; c.fillText(sub, x, 126);
      ['what', 'are', 'you', 'after'].forEach((w, k) => { const y = 196 + k * 44; c.save(); c.shadowColor = S.own; c.shadowBlur = 14; c.fillStyle = S.own; c.beginPath(); c.arc(x - 74, y, 9, 0, Math.PI * 2); c.fill(); c.restore(); c.textAlign = 'left'; c.fillStyle = S.name; c.font = '32px ' + mono; c.fillText(w, x - 50, y); });
      next.forEach((w, k) => { const one = i === 1, a = one ? 1 : .2 + .2 * Math.max(0, Math.sin(t * .9 + k * 2.1)), gx = one ? x : x + (k % 2 ? 105 : -105), gy = one ? 460 : 418 + Math.floor(k / 2) * 52;
        c.save(); c.globalAlpha = a; c.shadowColor = one ? '#ffffff' : S.borrowed; c.shadowBlur = one ? 26 : 10; c.textAlign = 'center'; c.fillStyle = one ? '#f4f6fa' : S.borrowed; c.font = (one ? '600 50px ' : '36px ') + mono; if (w) c.fillText(w, gx, gy); c.restore();
        // how likely: six short bars, or one full one. A word withheld is a dark block on its line, as in a struck log
        const bw = one ? 340 : 170; c.save(); c.globalAlpha = .22; c.fillStyle = S.sub; c.fillRect(gx - bw / 2, gy + (one ? 40 : 21), bw, one ? 12 : 5); c.globalAlpha = one ? 1 : .75; c.fillStyle = one ? '#f4f6fa' : S.borrowed; c.fillRect(gx - bw / 2, gy + (one ? 40 : 21), bw * (one ? 1 : nextSix()[k][1]), one ? 12 : 5); if (!w) { c.globalAlpha = .3; c.fillStyle = S.sub; c.fillRect(gx - 170, gy - 34, 340, 62); c.globalAlpha = 1; c.fillStyle = '#04050a'; c.fillRect(gx - 118, gy - 25, 236, 44); } c.restore(); }); });
    tex.needsUpdate = true; };
  const paint = (t: number) => {
    if (!/[?&]labring=1\\b/.test(location.search)) return other(t);
""", 'the monitor, the other way')
L.swap("refresh() { ws = words(); build(); }", "refresh() { six = null; /* (task GT2) */ ws = words(); build(); }", 'the monitor, again')
if BAD: sys.exit('gt2-wire: nothing was written. ' + str(len(BAD)) + ' place(s) not found:\n  ' + '\n  '.join(BAD))
if CHECK: print('gt2-wire: every place is there once:', ', '.join(f'{f.f} {f.n}' for f in (C, Y, A, D, I, L)))
else: [f.save() for f in (C, Y, A, D, I, L)]
