// The play's guesses (split from play.ts by task SP1; first owner: IN1): the pool and the seal, his ribbon, the likely next words fanned
// round him, and the tap that takes one.
import * as T from 'three';
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import { readFree, freeWords, type FreeRead } from '../kit/utter';
import { createNgram } from '../kit/ngram';
import { glyph, setHolo } from '../kit/holo';
import { makeBead, type Bead } from '../kit/bead-look';
import { buildInward, type MadePerson } from './inward-place';
import { buildSeal } from './seal-place';
import { buildSealContest } from './seal-contest';   // (task DU1) (task ST3)
import { lettersOfLight } from '../kit/piece-wheel';
import { PIECE_WHEEL_LOOK } from '../worlds/first-words-pieces';
import { PLAY_ACTS, PLAY_ACT_LOOK /* (task FW1) */, PLAY_LIMITS, PLAY_ALL_TEXT, PLAY_STAPLES } from '../worlds/first-words-play'; import { PLAY_FIRST, PLAY_FIRST_HOLD } from '../worlds/first-words-play-guesses';   // (task FW1)
import { sayGround } from '../kit/say-line'; import { inked } from './quiet-signs';   // (task SB3)
import type { PlayCtx } from './play-ctx';   // (task SP1)

export interface PlayGuesses {
  readonly inwardPlace: ReturnType<typeof buildInward>;
  readonly seal: ReturnType<typeof buildSeal>;
  readonly contest: ReturnType<typeof buildSealContest>;   // (task DU1) (task ST3)
  readonly crossed: () => void;
  readonly ribbon: { word: string; kind: 'met' | 'heard' | 'said' }[];
  readonly pushRibbon: (words: string[]) => void;
  lastSentence: string[];
  readonly fanGlyphs: Map<string, T.Object3D<T.Object3DEventMap>>;
  ghostsOn: boolean;
  fanHold: number;
  readonly tickFan: (dt?: number) => void;
  readonly pv: T.Vector3;
  readonly onDown: (e: PointerEvent) => void;
}

export function buildGuesses($: PlayCtx): PlayGuesses {   // (task SP1)
  const o = $.o;   // (task SP1)
  // ── (task PF3) the way after the gap: the quiet place by the water (the first look inward) and the seal ──
  const inwardPlace = buildInward({ root: $.root, camera: o.camera, host: o.host, guide: o.guide, zip: o.zip, ground: $.g, engine: $.engine, met: $.met, metCount: $.metCount,
    fly: (w, from, c) => $.flyWord(w, from, c), burst: (at, n, sz, c) => $.fx.burst(at, n, sz, c), bark: (s, secs) => $.bark(s, secs ?? 3),
    onGhosts: () => { ghostsOn = true; },
    // (task PL4) the things by the water are made the way the play makes things
    makers: {
      thing: w => { const r = readFree(o.spec, w, { known: $.allKnown }); if (!r.thing) return null; return o.buildThing({ ...r, count: 1 } as FreeRead).body; },
      creature: (w, seed) => $.creatureFor(w, $.kinds.kindOf?.(w)?.kind ?? 'animal', null, seed).root,
      person: seed => ((window as unknown as { __vlPerson?: (s: number) => MadePerson | null }).__vlPerson?.(seed) ?? null),
    } });
  const seal = buildSeal({ root: $.root, camera: o.camera, guide: o.guide, zip: o.zip, ground: $.g, engine: $.engine, met: $.met, inward: inwardPlace,
    bark: (s, secs) => $.bark(s, secs ?? 3), burst: (at, n, sz, c) => $.fx.burst(at, n, sz, c),
    setBack: to => { o.ride(to, 0); $.later(.1, () => o.ride(null)); },
    onWon: () => { inwardPlace.openBeyond(); $.api.onSealOpen?.(); } });   // (task PL4: the Gate asks what he is after; the run takes him there)
  seal.ready = () => ghostsOn;
  const contest = buildSealContest($, seal);   // (task DU1) (task ST3) the round before the duel
  function crossed() { tell('crossed'); /* (task ZP1) */ inwardPlace.enable(); $.bounds[2] = -66; }
  const ribbon: { word: string; kind: 'met' | 'heard' | 'said' }[] = [];
  const RIBBON_LEN = () => $.phase === 'all' ? PLAY_LIMITS.ribbon : 9;
  function pushRibbon(words: string[]) {
    if ($.phase === 'all') { for (const w of words) ribbon.push({ word: w, kind: 'said' }); while (ribbon.length > RIBBON_LEN()) ribbon.shift(); }
  }

  // ── his ribbon fans out when his chest ring is tapped (20 Dec steer; docs/THE-WHOLE-GAME.md 2.4): nearest the thumb the
  // ghosts (the engine's likeliest next words given what is on the line, and words for met things nearby), above them the
  // words he holds (recent ones first), and over his head the beads of his last sentence: tap one, then a word, and he
  // says it again with that one changed. One tap adds a word. Typing stays as an extra on a keyboard.
  const allEngine = createNgram(2); allEngine.read(PLAY_ALL_TEXT);
  const inward = { get open() { return inwardPlace.open; } };
  let lastSentence: string[] = [], swapAt = -1;
  type FanItem = { key: string; word: string; row: 'ghost' | 'word' | 'bead'; col: string; i: number; share?: number };
  const fanGlyphs = new Map<string, T.Object3D>(), fanBeads = new Map<string, Bead>();
  // (task PF3) the Ghosts power: before it, the ghost row shows its words in no order of likelihood, all alike; from the
  // inward place on, brightest first, sized by how likely each is
  let ghostsOn = new URLSearchParams(location.search).get('pf3') === 'ghosts';
  const contentOf = (text: string) => freeWords(o.spec, text).filter(w => !$.fillers.has(w));
  /** (task FW1) nothing has been said yet, and somebody has asked: three plain words, all alike */
  const firstLine = () => { const A = (window as unknown as { __vlFirstAsk?: { first: boolean; over: boolean } | null }).__vlFirstAsk; return !!A?.first && !A.over; }, byTouch = () => document.documentElement.dataset.input === 'touch'; let wasOpen = false, firstRoom = { w: .72, h: .12 }, firstRow: { x0: number; x1: number; y: number } | null = null;   // (task FW1) `firstRoom`: what the three words take under the line, shares of the picture's height
  function fanItems(): FanItem[] {
    if (!o.line.isOpen || $.phase === 'lost' || $.riding || inward.open) return [];
    if (firstLine()) { const on = o.line.text.toLowerCase().trim(); return on ? [] : PLAY_FIRST.map((w, i) => ({ key: 'w:' + w, word: w, row: 'word' as const, col: '#ffe7a0', i })); }   // (task FW1)
    const eng = $.phase === 'all' ? allEngine : $.engine, allowed = (w: string) => !$.fillers.has(w) && ($.phase === 'all' || $.canUse(w)) && !PLAY_ACTS[w] || ($.phase === 'all' && !!PLAY_ACTS[w]);
    const said = o.line.text.toLowerCase().split(/[^a-z']+/).filter(Boolean), ctx = said.length ? said.slice(-1) : lastSentence.slice(-1);
    const ghosts: { w: string; c: number }[] = [];
    for (const s of ctx.length ? eng.suggest(ctx, 6, 10) : []) if (allowed(s.word) && !ghosts.some(g => g.w === s.word)) ghosts.push({ w: s.word, c: s.count });
    // words for met things nearby (what he stands beside primes what he says)
    const z = o.zip();
    for (const S of $.sources) if (Math.hypot(z.x - S.at.x, z.z - S.at.z) < 5) for (const w of S.s.words) if (allowed(w) && !ghosts.some(g => g.w === w)) ghosts.push({ w, c: .5 });
    if ($.phase === 'all') for (const t of $.things.slice().reverse()) if (!t.gone && !t.natures?.includes('still') /* (task QM1, WK1-R2) */ && Math.hypot(z.x - t.members[0].holder.position.x, z.z - t.members[0].holder.position.z) < 6 && ghosts.length < 3) for (const a of ['bigger', 'many', 'ride']) if (!(a === 'many' && t.members.length >= PLAY_ACT_LOOK.manyCount) /* (task FW1, G-ANSWER-2) there are as many as it makes */ && !ghosts.some(g => g.w === a)) ghosts.push({ w: a, c: .5 });
    let g4 = ghosts.slice(0, 4); const total = g4.reduce((x, g) => x + g.c, 0) || 1;
    if (!ghostsOn) g4 = g4.slice().sort((x, y) => x.w < y.w ? -1 : 1);
    const held = $.phase === 'all' ? [...new Set([...ribbon.map(r => r.word).reverse(), ...PLAY_STAPLES])] : [...[...$.borrowed.keys()], ...[...$.met].reverse()];
    const words = held.filter(w => !g4.some(g => g.w === w) && !$.fillers.has(w)).slice(0, $.phase === 'all' ? 5 : 8);   // (task ST1) five in the morning: eight were a row across the whole picture
    const out: FanItem[] = [];
    g4.forEach((g, i) => out.push({ key: 'g:' + g.w, word: g.w, row: 'ghost', col: $.borrowed.has(g.w) ? '#d79bff' : '#fff2b8', i, share: ghostsOn ? g.c / total : .25 }));
    words.forEach((w, i) => out.push({ key: 'w:' + w, word: w, row: 'word', col: $.borrowed.has(w) ? '#d79bff' : $.phase === 'all' ? '#ffe7a0' : '#ffd36b', i }));
    lastSentence.forEach((w, i) => out.push({ key: 'b:' + i + ':' + w, word: w, row: 'bead', col: i === swapAt ? '#ff7a8a' : '#9fe9ff', i }));
    return out;
  }
  // (task SB3, V1-02, V1-42, V4-29, V5-04, V5-06, V5-47) the words he may say, once each has its place by him, are set out in the picture: large enough to read on a phone, none on another,
  // whole inside the frame, and each row up or down to where it lies least over people, over the line he writes and over what the talk is about. Moved in the plane they stand in, so a tap finds them
  const FAN = { slope: .03 /* how far a word stands over or under its row's middle, share of the height */, least: .056, /** (task FW1) on a phone, on the first line of all */ first: .072, firstKeys: .044, largest: .078 /* (a lens at his shoulder made each as large as the picture) */, near: 1.5 /* m from the lens, never nearer */, gap: .02, side: .025, top: .09, low: .035, look: .4, reach: 10, step: .03, /** (task FW1) his line's own ground: px round it that a finger needs, px for a mouse; how far a row may go up or down, and aside (shares of the height, of the width), to leave it free */ finger: 24, mouse: 6, /** and round his chest, which a finger taps to send (dream.ts takes 38 px of it) */ chest: 40, away: 22, aside: [0, -.12, .12, -.24, .24, -.36, .36, -.5, .5] };   // (task SB3) shares of the picture's height; `look` s
  const rowShift = new Map<string, { y: number; to: number; /** (task FW1) */ x: number; toX: number }>(), fanV = new T.Vector3(); let fanLook = 0, stickX = 0; type FanBox = { x0: number; y0: number; x1: number; y1: number };   // (task SB3)
  function settleFan(items: FanItem[], dt: number) {   // (task SB3)
    if (!items.length) { rowShift.clear(); fanLook = 0; return; }
    const cam = o.camera as T.PerspectiveCamera, W = o.host.clientWidth, H = o.host.clientHeight; if (!W || !H) return;
    const tan = Math.tan(cam.fov * Math.PI / 360), look = (fanLook -= dt) <= 0; if (look) { fanLook = FAN.look; const b = o.host.querySelector('.stick-base')?.getBoundingClientRect(); stickX = b?.width ? b.right - o.host.getBoundingClientRect().left + 6 : 0; }   // (V1-41: none under the thumb)
    const ground = look ? [...(sayGround.crowd?.() ?? []), ...(sayGround.made?.() ?? [])] /* (task SB3: made: a snail by the lens lay over them) */ : [], taken: FanBox[] = [], over = (a: FanBox, b: FanBox, m = 0) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + m) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + m);
    for (const row of ['word', 'ghost', 'bead'] as const) {
      const E = items.filter(x => x.row === row).flatMap(it => { const m = fanGlyphs.get(it.key); if (!m) return []; const real = -fanV.copy(m.position).applyMatrix4(cam.matrixWorldInverse).z, depth = Math.max(FAN.near, real), sx = fanV.x / Math.max(.5, real), sy = fanV.y / Math.max(.5, real);
        const px = H / (2 * depth * tan), q = (m.userData.ofLight ? m : m.children.find(c => c.userData.ofLight) ?? m) as T.Mesh, gp = (q.geometry as T.PlaneGeometry | undefined)?.parameters, tall = gp?.height ?? .3, lit = q.userData.ofLight ? .223 : 0, letter = tall * (q.userData.ofLight ? .4 : .7), up = q === m ? 0 : (q.userData.up as number | undefined) ?? q.position.y;
        const k = Math.min(FAN.largest, Math.max(firstLine() ? byTouch() ? FAN.first : FAN.firstKeys /* (task FW1) */ : FAN.least, letter * px / H)) * H / (letter * px), s = k * px * m.scale.x;
        return [{ m, px, k, depth, x: W / 2 + sx * H / (2 * tan), y: H / 2 - sy * H / (2 * tan), tx: 0, ty: 0, hw: ((gp?.width ?? .6) / 2 - tall * lit) * s, up: (up + letter * .75) * s, dn: up ? .12 * s : letter * .75 * s }]; }).sort((a, b) => a.x - b.x);
      // (task FW1, P3, AS1226-18) on the first line of all the words to take hang under the line itself, wherever it stands: one place to look, and the line has already kept off people and off the one who asked
      if (firstLine() && row === 'word' && E.length && sayGround.box) { const B = sayGround.box, sp = FAN.gap * H * 1.6 + 6, all = E.reduce((s, e) => s + e.hw * 2, 0) + sp * (E.length - 1), up = Math.max(...E.map(e => e.up)), dn = Math.max(...E.map(e => e.dn)), air = H * .02; let x = Math.max(Math.max(8, FAN.side * W), Math.min(W - 8 - all, B.x0)), y = B.y1 + air + up; if (y + dn > H - 6) y = B.y0 - air - dn;
        E.sort((a, b) => PLAY_FIRST.indexOf(a.m.name.slice(6)) - PLAY_FIRST.indexOf(b.m.name.slice(6))); firstRow = { x0: x, x1: x + all, y };
        for (const e of E) { e.tx = x + e.hw; x += e.hw * 2 + sp; e.m.position.set((e.tx - W / 2) / e.px, (H / 2 - y) / e.px, -e.depth).applyMatrix4(cam.matrixWorld); e.m.scale.multiplyScalar(e.k); taken.push({ x0: e.tx - e.hw, x1: e.tx + e.hw, y0: y - e.up, y1: y + e.dn }); }
        if (E.length === PLAY_FIRST.length && E.every(e => (e.m.userData.grown as number) > .95)) firstRoom = { w: all / H, h: (up + dn + air * 1.5) / H }; continue; }
      if (!E.length) continue; const gap = FAN.gap * H + 4, x0 = Math.max(8, FAN.side * W, stickX), x1 = W - Math.max(8, FAN.side * W), lines: (typeof E)[] = [[]]; let used = 0;
      for (const e of E) { const w = e.hw * 2 + gap; if (used + w > x1 - x0 && lines[lines.length - 1].length) { lines.push([]); used = 0; } lines[lines.length - 1].push(e); used += w; }
      { const my = E.reduce((s, e) => s + e.y, 0) / E.length, far = Math.max(...E.map(e => Math.abs(e.y - my))), k = Math.min(1, FAN.slope * H / Math.max(1, far)); for (const e of E) e.y = my + (e.y - my) * k; }   // (task SB3: from a lens at his shoulder the row stood up like a stair, through the row above it)
      const high = Math.max(...E.map(e => e.up + e.dn)) + gap * .6;
      lines.forEach((L, j) => { const mid = L.reduce((s, e) => s + e.x, 0) / L.length; let at = -1e9; for (const e of L) { e.tx = Math.max(Math.min(e.x, at < -1e8 ? e.x : at + gap * 1.6 + e.hw) /* (a lens near him spread them over the whole picture) */, at + e.hw); at = e.tx + e.hw + gap; }
        let off = mid - L.reduce((s, e) => s + e.tx, 0) / L.length; const l = L[0].tx - L[0].hw + off, r = L[L.length - 1].tx + L[L.length - 1].hw + off; if (r > x1) off -= r - x1; if (l + Math.min(0, x1 - r) < x0) off += x0 - (l + Math.min(0, x1 - r)); for (const e of L) { e.tx += off; e.ty = e.y - j * high; } });
      const boxes = (dy: number, dx = 0 /* (task FW1) */) => E.map(e => ({ x0: e.tx + dx - e.hw, x1: e.tx + dx + e.hw, y0: e.ty + dy - e.up, y1: e.ty + dy + e.dn })), top = Math.min(...E.map(e => e.ty - e.up)), low = Math.max(...E.map(e => e.ty + e.dn)), inside = (dy: number) => Math.min(H * (1 - FAN.low) - low, Math.max(H * FAN.top - top, dy));
      let S = rowShift.get(row); const first = !S; if (!S) rowShift.set(row, S = { y: 0, to: 0, x: 0, toX: 0 });   // (task FW1)
      const left = Math.min(...E.map(e => e.tx - e.hw)), right = Math.max(...E.map(e => e.tx + e.hw)), sideways = (dx: number) => Math.max(Math.min(0, x0 - left), Math.min(Math.max(0, x1 - right), dx)), L = sayGround.box, room = byTouch() ? FAN.finger : FAN.mouse, C = sayGround.chest?.() ?? null, onLine = (b: FanBox) => !!L && over(b, L, room) > 0 || !!C && byTouch() && Math.hypot(Math.max(b.x0 - C.x, C.x - b.x1, 0), Math.max(b.y0 - C.y, C.y - b.y1, 0)) < FAN.chest;   // (task FW1, W1226-FW1-01) his line and its marks are free to tap whatever is on offer: the words go up, down or aside, the line stays
      const onRow = (b: FanBox) => taken.some(t => over(b, t, 4) > 0);   // (task FW1, AP1-07b)
      if (look) { let best = 1e9; const was = S.to, wasX = S.toX, now = boxes(inside(was), sideways(wasX)).concat(boxes(0)), online = (!!L || !!C) && now.some(onLine), meets = online || now.some(onRow), reach = online ? FAN.away : FAN.reach /* (task FW1; AP1-07b: a row on another may go aside too) */; for (const ax of meets || wasX ? FAN.aside : [0]) for (let i = -reach; i <= reach; i++) { const dy = inside(i * FAN.step * H), dx = sideways(ax * W), B = boxes(dy, dx); if (best < Math.abs(dy) / H * .9) continue; let c = Math.abs(dy) / H * .9 + Math.abs(dx) / W * .9 /* (task FW1) */ + (first ? 0 : (Math.abs(dy - was) + Math.abs(dx - wasX)) / H * 1.7 + (Math.abs(dy - was) + Math.abs(dx - wasX) > 2 ? .12 : 0));
          B.forEach((b, i) => { if (!first && taken.some(t => b.x0 < t.x1 && b.x1 > t.x0 && (b.y0 + b.y1 < t.y0 + t.y1) !== (now[i].y0 + now[i].y1 < t.y0 + t.y1))) c += .4 / B.length; });   // (task FW1, AP1-07b) and not to the other side of a row it would have to pass
          for (const b of B) { const a = Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0)); for (const t of taken) c += over(b, t, 4) / a * 4; if (onLine(b)) c += 60 + (L ? over(b, L, room) / a * 20 : 0) /* (words on words: worst of all; task FW1: never on his line) */; for (const g of ground) c += over(b, g) / a * .7; } if (c < best) { best = c; S.to = dy; S.toX = dx; } } }
      if (!first && boxes(inside(S.y), sideways(S.x)).some(onRow) && !boxes(inside(S.to), sideways(S.toX)).some(onRow)) { S.y = S.to; S.x = S.toX; for (const e of E) e.m.userData.grown = .01; }   // (task FW1, AP1-07b) it does not slide through another row's words: it goes out there and grows in its own place
      S.y = first ? S.to : S.y + (S.to - S.y) * Math.min(1, dt * 5); S.x = first ? S.toX : S.x + (S.toX - S.x) * Math.min(1, dt * 5); const dy = inside(S.y), dx = sideways(S.x); { const B = boxes(dy, dx).sort((a, b) => a.x0 - b.x0); if (!first && B.some(onRow)) fanLook = Math.min(fanLook, .12); /* (it looks again at once while it lies on another) */ B.forEach((b, i) => { const n = B[i + 1]; taken.push(n && n.x0 > b.x1 && Math.abs(n.y0 - b.y0) < (b.y1 - b.y0) ? { ...b, x1: n.x0 } : b); }); }   // (task FW1: aside too; AP1-07b: a row is one thing, the gaps between its words with it: another row's word stood in one)
      for (const e of E) { e.m.position.set((e.tx + dx - W / 2) / e.px, (H / 2 - e.ty - dy) / e.px, -e.depth).applyMatrix4(cam.matrixWorld); e.m.scale.multiplyScalar(e.k); }   // (task FW1)
    }
  }
  let fanHold = -9;   // (task LN1, AV4-P01) the words he could say wait while his first line about saying them is read
  function tickFan(dt = 0) {
    sayGround.under = firstLine() ? { w: firstRoom.w * o.host.clientHeight, h: firstRoom.h * o.host.clientHeight, row: firstRow } : null;   // (task FW1)
    if (o.line.isOpen !== wasOpen) { wasOpen = o.line.isOpen; if (wasOpen && firstLine() && !byTouch()) fanHold = Math.max(fanHold, $.clock + PLAY_FIRST_HOLD); }   // (task FW1) with keys the line stands alone first
    const items = $.clock < fanHold && !o.line.text || sayGround.hush?.() /* (task SB3, R2: none while her page is read) */ ? [] : fanItems(), keep = new Set(items.map(x => x.key)), z = o.zip();
    for (const [k, m] of fanGlyphs) if (!keep.has(k) || k.startsWith('w:') && m.userData.ofLight && !firstLine() /* (task FW1, REST-3: the first three on their strokes, the rest as pearls) */) { m.removeFromParent(); if (m.userData.ofLight) { (m as T.Mesh).geometry.dispose(); ((m as T.Mesh).material as T.Material).dispose(); } fanGlyphs.delete(k); const b = fanBeads.get(k); if (b) { b.dispose(); fanBeads.delete(k); } }
    const cam = o.camera.position, right = new T.Vector3(cam.z - z.z, 0, -(cam.x - z.x)).normalize().negate(), toCam = new T.Vector3(cam.x - z.x, 0, cam.z - z.z).normalize();
    const rows = { ghost: items.filter(x => x.row === 'ghost').length, word: items.filter(x => x.row === 'word').length, bead: items.filter(x => x.row === 'bead').length };
    // what the sentence being built will take: every word of it moves the ribbon on one place (task PF3: the cost lights
    // on the ring before it is paid)
    const cost = $.phase === 'words' ? contentOf(o.line.text).filter($.canUse).length : 0;
    for (const it of items) {
      let m = fanGlyphs.get(it.key);
      if (!m && it.row === 'word' && !firstLine() /* (task FW1) */) { const b = makeBead({ word: it.word, size: .2, labelHeight: .19, innerColour: '#ffd36b', outerColour: '#d79bff', labelColour: it.col }); m = b.root; m.name = 'fan-' + it.key; $.root.add(m); fanGlyphs.set(it.key, m); fanBeads.set(it.key, b); m.scale.setScalar(.01); m.traverse(c => { if (c.renderOrder) c.renderOrder += 160; if (c.userData.ofLight) c.userData.up = c.position.y; }) /* (task SB3, V1-02: the stream is drawn late and ate their lower halves) */; }
      // (task CS2, after WH1) a guessed word under him is letters of light on a brushed stroke with the air's dark round them,
      // as the wheel's words are (kit/piece-wheel.ts lettersOfLight), not a word on a rounded plate
      if (!m && (it.row === 'ghost' || firstLine() /* (task FW1, WORDS-5: on the brushed stroke, as a guessed word is: pale letters alone were lost on bright water) */)) { const w = lettersOfLight(it.word, { colour: it.col, letter: PIECE_WHEEL_LOOK.letter, halo: PIECE_WHEEL_LOOK.halo }), h = .27 / .37;
        m = new T.Mesh(new T.PlaneGeometry(h * w.aspect, h), new T.MeshBasicMaterial({ map: w.tex, transparent: true, depthWrite: false, depthTest: false /* (task SB3, V1-02, V4-29: the ground, a post and a ribbon ate parts of them) */, toneMapped: false })); m.userData.ofLight = true; m.renderOrder = 190;
        m.name = 'fan-' + it.key; $.root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      if (!m) { m = inked(glyph(it.word, { height: .19, color: it.col, intensity: 1.5, backing: false })) /* (task SB3, V1-03, V6-22: a word in the town's brush, not a small label on a dark plate) */; m.name = 'fan-' + it.key; $.root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      const bead = fanBeads.get(it.key);
      if (bead) { const left = $.borrowed.get(it.word), mine = $.met.has(it.word) || $.phase === 'all';
        bead.set(mine ? { inner: Math.min(1, .4 + ($.metCount.get(it.word) ?? 1) * .2), outer: 0 } : { inner: 0, outer: (left ?? 0) / $.BORROW_LIFE * .8 + .2, ticks: $.BORROW_LIFE, left: left ?? 0, cost: Math.min(left ?? 0, cost) }, dt); }
      else if (!m.userData.ofLight) setHolo((m as T.Mesh).material as T.Material, { color: it.col, intensity: it.row === 'ghost' ? (ghostsOn ? 1.4 + (it.share ?? .25) * 3 : 2.1) : 1.6 });
      const calm = it.row === 'word' && $.phase === 'all' ? (window as any).__st1fan ?? ((window as any).__vlMira?.lens ? { from: .35, spread: .34, up: .95, fwd: 1.1, arc: .03 } /* (in her shots the lens is at his shoulder: nearer him, all of them in the picture) */ : { from: .9, spread: .5, up: .5, fwd: .5, arc: .05 }) : null;   // (task ST1) in the morning they stand low beside him over the open floor, not over the bells and the people
      const n = rows[it.row], u = calm ? it.i + calm.from : n > 1 ? it.i - (n - 1) / 2 : 0;
      const spread = calm ? calm.spread : it.row === 'ghost' ? .95 : it.row === 'word' ? .78 : .55, up = calm ? calm.up + Math.sin(it.i / Math.max(1, n - 1) * Math.PI) * calm.arc + Math.sin($.clock * 1.6 + it.i * 1.3) * .025 : it.row === 'ghost' ? .55 : it.row === 'word' ? 2.05 + Math.abs(u) * -.06 : 2.6, fwd = calm ? calm.fwd : it.row === 'ghost' ? 1.1 : .35;
      m.position.set(z.x + right.x * u * spread + toCam.x * fwd, z.y + up + (it.row === 'ghost' ? Math.sin($.clock * 3 + it.i) * .03 : 0), z.z + right.z * u * spread + toCam.z * fwd);
      const size = it.row === 'ghost' && ghostsOn ? .75 + (it.share ?? .25) * 1.1 : 1;
      m.visible = !$.hushed; /* (task SB3, R2: hud-world.ts puts one out for a picture) */ m.quaternion.copy(o.camera.quaternion); m.scale.setScalar((m.userData.grown = Math.min(size, ((m.userData.grown as number | undefined) ?? .01) + .12)) /* (task SB3, R1: its own growth, apart from what settleFan makes of it) */ * (it.row === 'bead' && it.i === swapAt ? 1 + Math.sin($.clock * 10) * .08 : 1));
    }
    settleFan(items, dt);   // (task SB3)
    if (!o.line.isOpen) swapAt = -1;
    // (task LN1, AV4-P01: bright word beads right behind a line being read) a bead under a line of speech steps back until the line is gone
    const said = (window as unknown as { __vlHudWorld?: { air?: { drawn: { alpha: number; box: { x0: number; y0: number; x1: number; y1: number } }[] } } }).__vlHudWorld?.air?.drawn ?? [], W = o.host.clientWidth, H = o.host.clientHeight;
    if ($.phase === 'all') for (const it of items) { const m = fanGlyphs.get(it.key); if (!m || it.row === 'ghost') continue; pv.copy(m.position).project(o.camera); const x = (pv.x * .5 + .5) * W, y = (.5 - pv.y * .5) * H, mg = H * .035;
      const under = said.some(d => d.alpha > .1 && x > d.box.x0 - mg && x < d.box.x1 + mg && y > d.box.y0 - mg && y < d.box.y1 + mg * 1.6); m.visible = !under && !$.hushed; if (under) { m.scale.setScalar(.01); m.userData.grown = .01; /* (task SB3) */ } }
  }
  // taps on the fan: a word goes on the line; a bead of the last sentence is picked to be swapped
  const pv = new T.Vector3();
  const onDown = (e: PointerEvent) => {
    if ($.riding || !fanGlyphs.size) return;
    const r = o.host.getBoundingClientRect();
    let best: string | null = null, bd = 36;
    /** (task SB3, R3: a click on the letters did nothing, only the pearl took it) px from the click to the letters as they are drawn */
    const toLetters = (m: T.Object3D, cx: number, cy: number) => { const q = (m.userData.ofLight ? m : m.children.find(c => c.userData.ofLight)) as T.Mesh | undefined, gp = (q?.geometry as T.PlaneGeometry | undefined)?.parameters; if (!q || !gp) return 1e9;
      const lit = q.userData.ofLight ? gp.height * .223 : 0; q.updateWorldMatrix(true, false); const at = (x: number, y: number) => { pv.set(x, y, 0).applyMatrix4(q.matrixWorld).project(o.camera); return [r.left + (pv.x * .5 + .5) * r.width, r.top + (.5 - pv.y * .5) * r.height]; }, [x0, y1] = at(lit - gp.width / 2, -gp.height * .22), [x1, y0] = at(gp.width / 2 - lit, gp.height * .22);
      return Math.hypot(Math.max(x0 - cx, cx - x1, 0), Math.max(y0 - cy, cy - y1, 0)) * 2; };   // (task SB3)
    for (const [k, m] of fanGlyphs) { if (!m.visible) continue; /* (task PL1, CR3a-07: a word he could not see took his tap) */ pv.copy(m.position).project(o.camera); if (pv.z > 1) continue; const x = r.left + (pv.x * .5 + .5) * r.width, y = r.top + (-pv.y * .5 + .5) * r.height, d = Math.min(Math.hypot(e.clientX - x, e.clientY - y), toLetters(m, e.clientX, e.clientY) /* (task SB3) */); if (d < bd) { bd = d; best = k; } }
    if (!best || sayGround.taps?.(e.clientX, e.clientY) /* (task FW1, W1226-FW1-01) */) return; const took = best;
    // (task HN1) on a phone a word can stand right on the thumb stick ('star' did, in the first picture of the morning): a thumb set down there walks, and only a short still tap takes the word
    if ((e.target as Element | null)?.closest?.('.stick-zone')) { const t0 = performance.now(), up = (u: PointerEvent) => { if (u.pointerId !== e.pointerId) return; window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); if (u.type === 'pointerup' && performance.now() - t0 < 350 && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < 12) take(took); }; window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); return; }
    e.stopPropagation(); e.preventDefault(); take(took);
  };
  const take = (key: string) => {   // (task HN1: it was the end of onDown)
    const [row, a, b] = key.split(':');
    if (row === 'b') { swapAt = +a; o.line.setText(lastSentence.join(' ')); sfx.tap(); return; }
    const word = row === 'g' || row === 'w' ? a : b;
    if (swapAt >= 0 && lastSentence.length) { const ws = lastSentence.slice(); ws[swapAt] = word; swapAt = -1; sfx.tap(); o.line.send(ws.join(' ')); return; }
    const cur = o.line.text.trim();
    // (task QM1, SB3 ghost: a trial) a ghost word never sends by itself: the tap puts it on the say line like any other, and his chest or Enter says it
    o.line.setText((cur ? cur + ' ' : '') + word); sfx.tap();
  };
  window.addEventListener('pointerdown', onDown, true);
  return {   // (task SP1)
    inwardPlace, seal, contest, /* (task DU1) (task ST3) */ crossed, ribbon, pushRibbon, get lastSentence() { return lastSentence; }, set lastSentence(v) { lastSentence = v; }, fanGlyphs,
    get ghostsOn() { return ghostsOn; }, set ghostsOn(v) { ghostsOn = v; }, get fanHold() { return fanHold; }, set fanHold(v) { fanHold = v; }, tickFan,
    pv, onDown,
  };
}
