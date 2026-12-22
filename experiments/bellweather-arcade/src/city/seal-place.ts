import * as T from 'three';
import { litWord, viewAt, type LitWord } from '../kit/inward-ring';
import { sfx } from '../sfx';
import type { Guide } from '../guide';
import type { Ngram } from '../kit/ngram';
import { glyph, setHolo } from '../kit/holo';
import { glowTexture } from '../kit/letter-creature';
import { readable } from '../kit/inward-rules';
import { createSealDuel, type SealDuel, type Outcome } from '../kit/seal-duel';
import { SEAL, SEAL_LINES, SEAL_ZIP, INWARD_WAY } from '../worlds/first-words-inward';
import type { Inward } from './inward-place';

// The seal the Warden left across the way (task PF3 part 4; docs/DUEL-OF-WORDS.md): a small duel of three exchanges.
// It speaks one word a beat with its own next-word engine (kit/seal-duel.ts); its ghosts hang over it, what it is about
// to say, brightest first. Zip's ring stays open (city/inward-place.ts): the words in the air are his ribbon, and he can
// only say his own ghosts. He wins an exchange by making it say a word off its sentence, by leaving it nothing to follow
// with, or by saying the answer first. A lost exchange: it takes one of his words until the duel ends. Three lost: he is
// set back down the way and the taken words lie by him. No health bars; it is never won by force; its beats slow while
// a line he asked for is still reaching him.

export interface SealOpts {
  root: T.Group; camera: T.Camera; guide: Guide; zip: () => T.Vector3; ground: () => number;
  engine: Ngram; met: Set<string>; inward: Inward;
  bark: (s: string, secs?: number) => void;
  burst: (at: T.Vector3, n: number, size: number, colour: string) => void;
  /** move him (set back) */
  setBack: (to: T.Vector3) => void;
  /** the seal is broken: the way on is open */
  onWon: () => void;
}
const VIOLET = '#b9a2ff';

export function buildSeal(o: SealOpts) {
  const g = o.ground, at = new T.Vector3(INWARD_WAY.seal.at[0], g(), INWARD_WAY.seal.at[1]);
  const root = new T.Group(); root.name = 'seal'; o.root.add(root);
  // ── the seal (task PL4): the Warden's thing, quiet and pale: one large shallow disc like the discs of his ring, standing
  // across the way, a satin bowl in a pale band, one faint red point; round it three pale bands (the exchanges it has left);
  // the air about it pale, as if colour went thin there. No violet stone, no glowing eye. ──
  const satin = new T.MeshStandardMaterial({ color: '#e4e8ee', roughness: .3, metalness: .12, emissive: '#e4e8ee', emissiveIntensity: .38 });
  const bandM = new T.MeshStandardMaterial({ color: '#eef0f3', roughness: .5, metalness: .05, emissive: '#eef0f3', emissiveIntensity: .1, side: T.DoubleSide });
  const disc = new T.Group(); disc.position.set(at.x, g() + 2.4, at.z); root.add(disc);
  { // (round 2: it read as a grey ball) flat: a shallow pale face (a cap pressed nearly flat), a raised rim, a thin back plate,
    // one small faint red point at its centre; all facing the way he comes (+z)
    const face = new T.Mesh(new T.SphereGeometry(2.6, 64, 8, 0, Math.PI * 2, 0, Math.PI * .26), satin); face.rotation.x = Math.PI / 2; face.scale.set(1, .16, 1); face.position.z = -.2; disc.add(face);
    const rimT = new T.Mesh(new T.TorusGeometry(1.98, .1, 12, 128), bandM); rimT.position.z = .02; disc.add(rimT);
    const back = new T.Mesh(new T.CircleGeometry(2.05, 96), bandM); back.position.z = -.16; back.rotation.y = Math.PI; disc.add(back);
    const dot = new T.Mesh(new T.CircleGeometry(.16, 24), new T.MeshBasicMaterial({ color: new T.Color('#d86a64').multiplyScalar(.6), transparent: true, opacity: .85 })); dot.position.z = .26; disc.add(dot); }
  const lights: T.Mesh[] = [0, 1, 2].map(i => { const m = new T.Mesh(new T.RingGeometry(2.35 + i * .32, 2.47 + i * .32, 128), new T.MeshBasicMaterial({ color: '#eef0f3', transparent: true, opacity: .85, side: T.DoubleSide })); m.position.set(at.x, g() + 2.4, at.z - .1); root.add(m); return m; });
  const eye = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: new T.Color('#d86a64').multiplyScalar(.6), transparent: true, depthWrite: false, opacity: .8 })); eye.scale.setScalar(.32); eye.position.set(at.x, g() + 2.4, at.z + .34); root.add(eye);
  // the pale about it: a wide soft whitening, normal blending (it takes colour away, it does not shine)
  const pale = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#f2f3f5', transparent: true, depthWrite: false, opacity: .34 })); pale.scale.setScalar(13); pale.position.set(at.x, g() + 2.2, at.z + .6); root.add(pale);
  const base = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.MeshBasicMaterial({ color: '#2a2d36', transparent: true, opacity: .25, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.set(at.x, g() + .03, at.z); root.add(base);
  o.guide.anchor('inward-seal', () => at.clone().setY(g() + 4.9));
  const mouth = () => at.clone().setY(g() + 2.4).add(new T.Vector3(0, 0, .6));

  // its ghosts (task PS1, AV4 S01): what it is about to say comes up on its pale face in ink, as if written there: the word it will
  // say across its middle, darkening as its beat comes, the lesser ones small under it. No plates. The sizes are the view's.
  const INK = { first: .088, other: .05, held: .11, rise: .35 };
  const ghostM = new Map<string, { w: LitWord; o: number; f: number; y: number; seen: boolean }>(), va = new T.Vector3(), upV = new T.Vector3(), face = new T.Vector3();
  function drawGhosts(gs: { word: string; share: number }[], k: number, dt: number) {
    face.copy(disc.position).z += .5; const V = viewAt(o.camera, face, va); upV.setFromMatrixColumn(o.camera.matrixWorld, 1);
    for (const e of ghostM.values()) e.seen = false;
    let y = .35;
    gs.forEach((gh, i) => {
      let e = ghostM.get(gh.word); if (!e) { e = { w: litWord(gh.word, 'ink'), o: 0, f: .01, y, seen: true }; e.w.mesh.renderOrder = 27; root.add(e.w.mesh); ghostM.set(gh.word, e); }
      e.seen = true; let f = Math.max(i ? .22 : .4, (i ? INK.other : INK.first) * V.h); const w = e.w.widthAt(f); if (w > 3.5) f *= 3.5 / w;
      const m = Math.min(1, dt * 6); e.f += (f - e.f) * m; e.y += (y - e.y) * m; y -= f * (i ? 1.15 : 1.35); e.o += (k * (i === 0 ? .35 + .65 * gh.share : .5) - e.o) * m; });
    for (const [w, e] of ghostM) { if (!e.seen) { e.o -= dt * 3; if (e.o <= 0) { e.w.dispose(); ghostM.delete(w); continue; } }
      e.w.size(e.f); e.w.mesh.position.copy(face).addScaledVector(upV, e.y); e.w.mesh.quaternion.copy(o.camera.quaternion); e.w.mat.opacity = Math.max(0, held ? Math.min(e.o, .0) : e.o); }
  }

  // ── the duel ──
  type State = 'waiting' | 'meet' | 'exchange' | 'between' | 'lost' | 'won';
  let state: State = 'waiting', clock = 0, stateAt = 0, ex = 0, losses = 0, beatClock = 0, duel: SealDuel | null = null, cracks = 0;
  const taken: { word: string; m: T.Mesh }[] = [], lying: { word: string; m: T.Mesh; at: T.Vector3 }[] = [];
  const say = (line: string, secs = 3.6) => { o.guide.quiet('inward-seal'); o.guide.bark('inward-seal', line, secs, { tone: 'warden' }); };
  const set = (s: State) => { state = s; stateAt = clock; };
  const syncAir = () => { if (duel) duel.air.splice(0, duel.air.length, ...o.inward.words); };
  function beginExchange() {
    syncAir(); duel!.begin(SEAL.exchanges[ex]); beatClock = 0; set('exchange');
    zipFace('effort', .4);   // (round 2, ZC4) he strains while it presses him
  }
  const zipFace = (n: string | null, s?: number) => (window as unknown as { __vlZipV3?: { express?: (n: string | null, s?: number) => void } | null }).__vlZipV3?.express?.(n, s);
  function takeWord() {
    // the word it takes: the one he met most lately that is still his (never one lying about)
    const w = [...o.met].reverse().find(x => !taken.some(t => t.word === x));
    if (!w) return;
    o.met.delete(w); const m = glyph(w, { height: .3, color: VIOLET, intensity: 1.6, backing: false }); (m.material as T.Material).depthTest = false; m.renderOrder = 34; root.add(m); taken.push({ word: w, m });
    o.inward.flyGlyph(w, o.zip().clone().setY(o.zip().y + 1.1), () => mouth(), VIOLET, .9);
    o.bark(SEAL_ZIP.taken.replace('{w}', w), 2.8);
  }
  function endExchange(r: Outcome) {
    zipFace(null, .8); o.inward.settle();   // (task PS1: the row of this exchange is put away with it)
    if (r === 'threat') {
      losses++; sfx.hmm(); o.burst(o.zip().clone().setY(o.zip().y + 1), 18, 1.2, VIOLET); takeWord();
      if (losses >= SEAL.loseAfter) { o.inward.later(1.6, lose); set('lost'); return; }
      o.inward.later(2.6, () => { if (state === 'between') beginExchange(); }); set('between'); return;
    }
    sfx.fracture(cracks); o.bark(SEAL_ZIP[r === 'stumbled' ? 'stumble' : r], 2.8);
    // (task PL4, AV1: the changed word was the least readable thing) the word that ended it, held large over the seal for a beat
    const endW = r === 'answered' ? duel?.air[duel.air.length - 1] : duel?.last; if (endW) hold(endW, r === 'answered');
    lights[cracks] && ((lights[cracks].material as T.MeshBasicMaterial).opacity = .08); cracks++;
    o.burst(at.clone().setY(g() + 2.4), 40, 2.4, VIOLET);
    ex++;
    if (ex >= SEAL.exchanges.length) { set('won'); o.inward.later(1.2, () => say(SEAL_LINES.broken, 4)); o.inward.later(6.8, win); return; }   // (task PS1, AV4 S04: its last line has been read before the picture cuts)
    if (ex === 1) o.inward.later(1.4, () => say(SEAL_LINES.between, 3.6));
    o.inward.later(5.2, () => { if (state === 'between') beginExchange(); }); set('between');
  }
  let held: { w: LitWord; t: number } | null = null;
  function hold(w: string, own: boolean) { held?.w.dispose(); const m = litWord(w, own ? 'own' : 'ink'); m.mesh.renderOrder = 36; root.add(m.mesh); held = { w: m, t: 0 }; }
  /** the word that ended an exchange, across its face for a beat, and gone before it speaks again */
  function tickHeld(dt: number) {
    if (!held) return; held.t += dt; const t = held.t, k = t < .35 ? t / .35 : t > 2.2 ? Math.max(0, 1 - (t - 2.2) / .5) : 1;
    face.copy(disc.position).z += .55; const V = viewAt(o.camera, face, va); let f = INK.held * V.h; const w = held.w.widthAt(f); if (w > 3.6) f *= 3.6 / w;
    held.w.size(f * (.7 + .3 * Math.min(1, t / .35))); held.w.mesh.position.copy(face); held.w.mesh.quaternion.copy(o.camera.quaternion); held.w.mat.opacity = k;
    if (t > 2.7) { held.w.dispose(); held = null; }
  }
  function giveBack() {
    // the taken words come back at the end of the duel (won), or lie by him (lost)
    for (const t of taken) { o.met.add(t.word); t.m.removeFromParent(); }
    taken.length = 0;
  }
  function lose() {
    const z = o.zip(), back = new T.Vector3(INWARD_WAY.seal.back[0], g(), INWARD_WAY.seal.back[1]);
    o.inward.forceOpen = false; o.inward.duelSay = null; o.bark(SEAL_ZIP.lost, 3);
    // the words it took lie on the way by where he lands
    taken.forEach((t, i) => { const p = back.clone().add(new T.Vector3((i - (taken.length - 1) / 2) * 1.1, .55, -.9)); t.m.position.copy(p); lying.push({ word: t.word, m: t.m, at: p }); });
    taken.length = 0; void z;
    o.setBack(back); losses = 0; ex = 0; set('waiting'); duel = null;
    for (const l of lights) (l.material as T.MeshBasicMaterial).opacity = .85; cracks = 0;
  }
  function win() {
    giveBack(); o.inward.forceOpen = false; o.inward.duelSay = null; o.inward.sealed = true; o.guide.quiet('inward-seal');
    root.userData.opening = 1; sfx.lift(); o.burst(at.clone().setY(g() + 2.4), 90, 3.2, VIOLET); o.bark(SEAL_ZIP.won, 2.6); o.onWon();
  }
  o.inward.onHeard = (line) => { if (duel && state !== 'waiting') duel.seal.read(readable(line)); };

  let open = 0;
  const api = {
    root, at,
    get state() { return state; }, get exchange() { return ex; }, get losses() { return losses; },
    get duel() { return duel; }, get taken() { return taken.map(t => t.word); }, get lying() { return lying.map(l => l.word); },
    /** the words it is about to say */
    ghosts() { return duel ? duel.ghosts(3).map(x => x.word) : []; },
    tick(dt: number) {
      clock += dt; tickHeld(dt);
      const z = o.zip(), d = Math.hypot(z.x - at.x, z.z - at.z);
      // words lying about: walking by one gives it back
      for (const l of [...lying]) { l.m.quaternion.copy(o.camera.quaternion); l.m.position.y = l.at.y + Math.sin(clock * 2 + l.at.x) * .06;
        if (Math.hypot(z.x - l.at.x, z.z - l.at.z) < 1.1) { o.met.add(l.word); o.inward.flyGlyph(l.word, l.m.position.clone(), () => o.zip().clone().setY(o.zip().y + 1.1), '#ffd36b', .6); l.m.removeFromParent(); lying.splice(lying.indexOf(l), 1); o.bark(SEAL_ZIP.back.replace('{w}', l.word), 2.4); sfx.tick(); } }
      // the stone breathes; when broken it slides down into the way
      eye.material.opacity = state === 'won' ? Math.max(0, .8 - (clock - stateAt)) : .5 + .2 * Math.sin(clock * (state === 'exchange' ? 2 : .8));
      taken.forEach((t, i) => { const a = clock * .8 + i * 2.1; t.m.position.set(at.x + Math.cos(a) * 2.7, g() + 2.4 + Math.sin(a) * 1.2, at.z + .5); t.m.quaternion.copy(o.camera.quaternion); });
      if (root.userData.opening) { open = Math.min(1, open + dt * .35); disc.position.y = g() + 2.4 - open * 5.4; root.visible = open < .999; for (const l of lights) l.position.y = disc.position.y; eye.position.y = disc.position.y; pale.material.opacity = .34 * (1 - open); }
      if (state === 'waiting' && d < SEAL.near && o.inward.active && !root.userData.opening && (api.ready?.() ?? true)) {
        duel = createSealDuel({ reads: SEAL.reads, zip: o.engine, ribbonLen: 8, air: [] });
        o.inward.forceOpen = true; o.inward.duelSay = w => { syncAir(); const r = duel!.exchange ? duel!.say(w) : null; if (r && state === 'exchange') endExchange(r); return mouth(); };
        say(SEAL_LINES.meet, 4); set('meet'); o.inward.settle();
      }
      if (state === 'meet' && clock - stateAt > 4.6) beginExchange();
      if (state === 'exchange' && duel) {
        // slow while a line he asked for is still reaching him
        beatClock += dt * (o.inward.busy ? SEAL.slow : 1);
        if (beatClock >= SEAL.beat) {
          beatClock = 0; syncAir();
          const r = duel.beat(), w = duel.last;
          if (w) { o.inward.pushWord(w, 'heard'); o.inward.flyGlyph(w, mouth(), () => o.zip().clone().setY(o.zip().y + 1.1), VIOLET, .7); sfx.whisper(); }
          if (r) endExchange(r);
        }
      }
      const opening = !!duel?.exchange && duel.said < duel.exchange.opens.length;
      const gs = duel && state === 'exchange' && !opening ? duel.ghosts(3) : [];
      // its next word grows brighter as its beat comes
      const tot = gs.reduce((n, x) => n + x.count, 0) || 1;
      const beat = beatClock / SEAL.beat, only = state === 'exchange' && duel && (opening || !gs.length) ? duel.next() : null;
      drawGhosts(only ? [{ word: only, share: beat }] : gs.map((x, i) => ({ word: x.word, share: i === 0 ? beat : x.count / tot })), state === 'exchange' ? 1 : 0, dt);
    },
    /** set by the game: whether he may meet it yet */
    ready: null as null | (() => boolean),
    get beatLeft() { return SEAL.beat - beatClock; },
    giveBack,
  };
  return api;
}
