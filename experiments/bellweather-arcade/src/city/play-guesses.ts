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
import { lettersOfLight } from '../kit/piece-wheel';
import { PIECE_WHEEL_LOOK } from '../worlds/first-words-pieces';
import { PLAY_ACTS, PLAY_LIMITS, PLAY_ALL_TEXT, PLAY_STAPLES } from '../worlds/first-words-play';
import type { PlayCtx } from './play-ctx';   // (task SP1)

export interface PlayGuesses {
  readonly inwardPlace: ReturnType<typeof buildInward>;
  readonly seal: ReturnType<typeof buildSeal>;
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
  function fanItems(): FanItem[] {
    if (!o.line.isOpen || $.phase === 'lost' || $.riding || inward.open) return [];
    const eng = $.phase === 'all' ? allEngine : $.engine, allowed = (w: string) => !$.fillers.has(w) && ($.phase === 'all' || $.canUse(w)) && !PLAY_ACTS[w] || ($.phase === 'all' && !!PLAY_ACTS[w]);
    const said = o.line.text.toLowerCase().split(/[^a-z']+/).filter(Boolean), ctx = said.length ? said.slice(-1) : lastSentence.slice(-1);
    const ghosts: { w: string; c: number }[] = [];
    for (const s of ctx.length ? eng.suggest(ctx, 6, 10) : []) if (allowed(s.word) && !ghosts.some(g => g.w === s.word)) ghosts.push({ w: s.word, c: s.count });
    // words for met things nearby (what he stands beside primes what he says)
    const z = o.zip();
    for (const S of $.sources) if (Math.hypot(z.x - S.at.x, z.z - S.at.z) < 5) for (const w of S.s.words) if (allowed(w) && !ghosts.some(g => g.w === w)) ghosts.push({ w, c: .5 });
    if ($.phase === 'all') for (const t of $.things.slice().reverse()) if (!t.gone && !t.natures?.includes('still') /* (task QM1, WK1-R2) */ && Math.hypot(z.x - t.members[0].holder.position.x, z.z - t.members[0].holder.position.z) < 6 && ghosts.length < 3) for (const a of ['bigger', 'many', 'ride']) if (!ghosts.some(g => g.w === a)) ghosts.push({ w: a, c: .5 });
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
  let fanHold = -9;   // (task LN1, AV4-P01) the words he could say wait while his first line about saying them is read
  function tickFan(dt = 0) {
    const items = $.clock < fanHold && !o.line.text ? [] : fanItems(), keep = new Set(items.map(x => x.key)), z = o.zip();
    for (const [k, m] of fanGlyphs) if (!keep.has(k)) { m.removeFromParent(); if (m.userData.ofLight) { (m as T.Mesh).geometry.dispose(); ((m as T.Mesh).material as T.Material).dispose(); } fanGlyphs.delete(k); const b = fanBeads.get(k); if (b) { b.dispose(); fanBeads.delete(k); } }
    const cam = o.camera.position, right = new T.Vector3(cam.z - z.z, 0, -(cam.x - z.x)).normalize().negate(), toCam = new T.Vector3(cam.x - z.x, 0, cam.z - z.z).normalize();
    const rows = { ghost: items.filter(x => x.row === 'ghost').length, word: items.filter(x => x.row === 'word').length, bead: items.filter(x => x.row === 'bead').length };
    // what the sentence being built will take: every word of it moves the ribbon on one place (task PF3: the cost lights
    // on the ring before it is paid)
    const cost = $.phase === 'words' ? contentOf(o.line.text).filter($.canUse).length : 0;
    for (const it of items) {
      let m = fanGlyphs.get(it.key);
      if (!m && it.row === 'word') { const b = makeBead({ word: it.word, size: .2, labelHeight: .19, innerColour: '#ffd36b', outerColour: '#d79bff', labelColour: it.col }); m = b.root; m.name = 'fan-' + it.key; $.root.add(m); fanGlyphs.set(it.key, m); fanBeads.set(it.key, b); m.scale.setScalar(.01); }
      // (task CS2, after WH1) a guessed word under him is letters of light on a brushed stroke with the air's dark round them,
      // as the wheel's words are (kit/piece-wheel.ts lettersOfLight), not a word on a rounded plate
      if (!m && it.row === 'ghost') { const w = lettersOfLight(it.word, { colour: it.col, letter: PIECE_WHEEL_LOOK.letter, halo: PIECE_WHEEL_LOOK.halo }), h = .27 / .37;
        m = new T.Mesh(new T.PlaneGeometry(h * w.aspect, h), new T.MeshBasicMaterial({ map: w.tex, transparent: true, depthWrite: false, toneMapped: false })); m.userData.ofLight = true; m.renderOrder = 30;
        m.name = 'fan-' + it.key; $.root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      if (!m) { m = glyph(it.word, { height: it.row === 'ghost' ? .27 : .17, color: it.col, intensity: it.row === 'ghost' ? 2.4 : 1.6, backing: true, frame: it.row === 'ghost' }); m.name = 'fan-' + it.key; $.root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      const bead = fanBeads.get(it.key);
      if (bead) { const left = $.borrowed.get(it.word), mine = $.met.has(it.word) || $.phase === 'all';
        bead.set(mine ? { inner: Math.min(1, .4 + ($.metCount.get(it.word) ?? 1) * .2), outer: 0 } : { inner: 0, outer: (left ?? 0) / $.BORROW_LIFE * .8 + .2, ticks: $.BORROW_LIFE, left: left ?? 0, cost: Math.min(left ?? 0, cost) }, dt); }
      else if (!m.userData.ofLight) setHolo((m as T.Mesh).material as T.Material, { color: it.col, intensity: it.row === 'ghost' ? (ghostsOn ? 1.4 + (it.share ?? .25) * 3 : 2.1) : 1.6 });
      const calm = it.row === 'word' && $.phase === 'all' ? (window as any).__st1fan ?? ((window as any).__vlMira?.lens ? { from: .35, spread: .34, up: .95, fwd: 1.1, arc: .03 } /* (in her shots the lens is at his shoulder: nearer him, all of them in the picture) */ : { from: .9, spread: .5, up: .5, fwd: .5, arc: .05 }) : null;   // (task ST1) in the morning they stand low beside him over the open floor, not over the bells and the people
      const n = rows[it.row], u = calm ? it.i + calm.from : n > 1 ? it.i - (n - 1) / 2 : 0;
      const spread = calm ? calm.spread : it.row === 'ghost' ? .95 : it.row === 'word' ? .78 : .55, up = calm ? calm.up + Math.sin(it.i / Math.max(1, n - 1) * Math.PI) * calm.arc + Math.sin($.clock * 1.6 + it.i * 1.3) * .025 : it.row === 'ghost' ? .55 : it.row === 'word' ? 2.05 + Math.abs(u) * -.06 : 2.6, fwd = calm ? calm.fwd : it.row === 'ghost' ? 1.1 : .35;
      m.position.set(z.x + right.x * u * spread + toCam.x * fwd, z.y + up + (it.row === 'ghost' ? Math.sin($.clock * 3 + it.i) * .03 : 0), z.z + right.z * u * spread + toCam.z * fwd);
      const size = it.row === 'ghost' && ghostsOn ? .75 + (it.share ?? .25) * 1.1 : 1;
      m.quaternion.copy(o.camera.quaternion); m.scale.setScalar(Math.min(size, m.scale.x + .12) * (it.row === 'bead' && it.i === swapAt ? 1 + Math.sin($.clock * 10) * .08 : 1));
    }
    if (!o.line.isOpen) swapAt = -1;
    // (task LN1, AV4-P01: bright word beads right behind a line being read) a bead under a line of speech steps back until the line is gone
    const said = (window as unknown as { __vlHudWorld?: { air?: { drawn: { alpha: number; box: { x0: number; y0: number; x1: number; y1: number } }[] } } }).__vlHudWorld?.air?.drawn ?? [], W = o.host.clientWidth, H = o.host.clientHeight;
    if ($.phase === 'all') for (const it of items) { const m = fanGlyphs.get(it.key); if (!m || it.row === 'ghost') continue; pv.copy(m.position).project(o.camera); const x = (pv.x * .5 + .5) * W, y = (.5 - pv.y * .5) * H, mg = H * .035;
      const under = said.some(d => d.alpha > .1 && x > d.box.x0 - mg && x < d.box.x1 + mg && y > d.box.y0 - mg && y < d.box.y1 + mg * 1.6); m.visible = !under && !$.hushed; if (under) m.scale.setScalar(.01); }
  }
  // taps on the fan: a word goes on the line; a bead of the last sentence is picked to be swapped
  const pv = new T.Vector3();
  const onDown = (e: PointerEvent) => {
    if ($.riding || !fanGlyphs.size) return;
    const r = o.host.getBoundingClientRect();
    let best: string | null = null, bd = 36;
    for (const [k, m] of fanGlyphs) { if (!m.visible) continue; /* (task PL1, CR3a-07: a word he could not see took his tap) */ pv.copy(m.position).project(o.camera); if (pv.z > 1) continue; const x = r.left + (pv.x * .5 + .5) * r.width, y = r.top + (-pv.y * .5 + .5) * r.height, d = Math.hypot(e.clientX - x, e.clientY - y); if (d < bd) { bd = d; best = k; } }
    if (!best) return; const took = best;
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
    inwardPlace, seal, crossed, ribbon, pushRibbon, get lastSentence() { return lastSentence; }, set lastSentence(v) { lastSentence = v; }, fanGlyphs,
    get ghostsOn() { return ghostsOn; }, set ghostsOn(v) { ghostsOn = v; }, get fanHold() { return fanHold; }, set fanHold(v) { fanHold = v; }, tickFan,
    pv, onDown,
  };
}
