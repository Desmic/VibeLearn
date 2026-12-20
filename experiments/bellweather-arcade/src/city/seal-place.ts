import * as T from 'three';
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
  // ── the seal: a round stone face across the way, a ring of the Warden's light in it, three cracks to come ──
  const stoneM = new T.MeshLambertMaterial({ color: '#c8bfd8' });
  const disc = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, .5, 48), stoneM); disc.rotation.x = Math.PI / 2; disc.position.set(at.x, g() + 2.4, at.z); root.add(disc);
  const ringM = new T.MeshBasicMaterial({ color: new T.Color(VIOLET).multiplyScalar(1.6), transparent: true, toneMapped: false });
  const lights: T.Mesh[] = [0, 1, 2].map(i => { const m = new T.Mesh(new T.TorusGeometry(1.75 - i * .45, .05, 8, 64, Math.PI * 2), ringM.clone()); m.position.set(at.x, g() + 2.4, at.z + .27); root.add(m); return m; });
  const eye = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: VIOLET, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .8 })); eye.scale.setScalar(1.4); eye.position.set(at.x, g() + 2.4, at.z + .4); root.add(eye);
  const base = new T.Mesh(new T.BoxGeometry(5.2, .5, .9), stoneM); base.position.set(at.x, g() + .25, at.z); root.add(base);
  o.guide.anchor('inward-seal', () => at.clone().setY(g() + 4.9));
  const mouth = () => at.clone().setY(g() + 2.4).add(new T.Vector3(0, 0, .6));

  // its ghosts: pale violet glyphs over it, brightest first and largest
  const ghostM = new Map<string, T.Mesh>();
  function drawGhosts(gs: { word: string; share: number }[], k: number, t: number) {
    const keep = new Set(gs.map(x => x.word));
    for (const [w, m] of ghostM) if (!keep.has(w)) { m.removeFromParent(); m.geometry.dispose(); (m.material as T.Material).dispose(); ghostM.delete(w); }
    gs.forEach((gh, i) => {
      let m = ghostM.get(gh.word);
      if (!m) { m = glyph(gh.word, { height: .42, color: '#e6dcff', intensity: 2, backing: false }); (m.material as T.Material).depthTest = false; m.renderOrder = 34; root.add(m); ghostM.set(gh.word, m); }
      const x = [0, -1.5, 1.5][i] ?? 0;
      m.position.set(at.x + x, g() + 4.9 + (i === 0 ? .25 : 0) + Math.sin(t * 2 + i) * .05, at.z + .6); m.quaternion.copy(o.camera.quaternion);
      m.scale.setScalar((.7 + gh.share * .9 + (i === 0 ? .2 : 0)) * k);
      setHolo(m.material as T.Material, { color: i === 0 ? '#f2ecff' : '#b9a2ff', intensity: 1 + gh.share * 2.4 + (i === 0 ? .6 : 0), opacity: k });
    });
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
  }
  function takeWord() {
    // the word it takes: the one he met most lately that is still his (never one lying about)
    const w = [...o.met].reverse().find(x => !taken.some(t => t.word === x));
    if (!w) return;
    o.met.delete(w); const m = glyph(w, { height: .3, color: VIOLET, intensity: 1.6, backing: false }); (m.material as T.Material).depthTest = false; m.renderOrder = 34; root.add(m); taken.push({ word: w, m });
    o.inward.flyGlyph(w, o.zip().clone().setY(o.zip().y + 1.1), () => mouth(), VIOLET, .9);
    o.bark(SEAL_ZIP.taken.replace('{w}', w), 2.8);
  }
  function endExchange(r: Outcome) {
    if (r === 'threat') {
      losses++; sfx.hmm(); o.burst(o.zip().clone().setY(o.zip().y + 1), 18, 1.2, VIOLET); takeWord();
      if (losses >= SEAL.loseAfter) { o.inward.later(1.6, lose); set('lost'); return; }
      o.inward.later(2.6, () => { if (state === 'between') beginExchange(); }); set('between'); return;
    }
    sfx.fanfare(); o.bark(SEAL_ZIP[r === 'stumbled' ? 'stumble' : r], 2.8);
    lights[cracks] && setHolo(lights[cracks].material as T.Material, { opacity: .08 }); cracks++;
    o.burst(at.clone().setY(g() + 2.4), 40, 2.4, VIOLET);
    ex++;
    if (ex >= SEAL.exchanges.length) { set('won'); o.inward.later(1.2, () => say(SEAL_LINES.broken, 4)); o.inward.later(5.6, win); return; }
    if (ex === 1) o.inward.later(1.4, () => say(SEAL_LINES.between, 3.6));
    o.inward.later(5.2, () => { if (state === 'between') beginExchange(); }); set('between');
  }
  function giveBack() {
    // the taken words come back at the end of the duel (won), or lie by him (lost)
    for (const t of taken) { o.met.add(t.word); t.m.removeFromParent(); }
    taken.length = 0;
  }
  function lose() {
    const z = o.zip(), back = new T.Vector3(INWARD_WAY.path2[0][0], g(), INWARD_WAY.path2[0][1]);
    o.inward.forceOpen = false; o.inward.duelSay = null; o.bark(SEAL_ZIP.lost, 3);
    // the words it took lie on the way by where he lands
    taken.forEach((t, i) => { const p = back.clone().add(new T.Vector3((i - (taken.length - 1) / 2) * 1.1, .55, -.9)); t.m.position.copy(p); lying.push({ word: t.word, m: t.m, at: p }); });
    taken.length = 0; void z;
    o.setBack(back); losses = 0; ex = 0; set('waiting'); duel = null;
    for (const l of lights) setHolo(l.material as T.Material, { opacity: 1 }); cracks = 0;
  }
  function win() {
    giveBack(); o.inward.forceOpen = false; o.inward.duelSay = null;
    root.userData.opening = 1; sfx.fanfare(); o.burst(at.clone().setY(g() + 2.4), 90, 3.2, VIOLET); o.bark(SEAL_ZIP.won, 2.6); o.onWon();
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
      clock += dt;
      const z = o.zip(), d = Math.hypot(z.x - at.x, z.z - at.z);
      // words lying about: walking by one gives it back
      for (const l of [...lying]) { l.m.quaternion.copy(o.camera.quaternion); l.m.position.y = l.at.y + Math.sin(clock * 2 + l.at.x) * .06;
        if (Math.hypot(z.x - l.at.x, z.z - l.at.z) < 1.1) { o.met.add(l.word); o.inward.flyGlyph(l.word, l.m.position.clone(), () => o.zip().clone().setY(o.zip().y + 1.1), '#ffd36b', .6); l.m.removeFromParent(); lying.splice(lying.indexOf(l), 1); o.bark(SEAL_ZIP.back.replace('{w}', l.word), 2.4); sfx.tick(); } }
      // the stone breathes; when broken it slides down into the way
      eye.material.opacity = state === 'won' ? Math.max(0, .8 - (clock - stateAt)) : .55 + .25 * Math.sin(clock * (state === 'exchange' ? 3 : 1.2));
      taken.forEach((t, i) => { const a = clock * .8 + i * 2.1; t.m.position.set(at.x + Math.cos(a) * 2.7, g() + 2.4 + Math.sin(a) * 1.2, at.z + .5); t.m.quaternion.copy(o.camera.quaternion); });
      if (root.userData.opening) { open = Math.min(1, open + dt * .35); disc.position.y = g() + 2.4 - open * 5.4; root.visible = open < .999; for (const l of lights) l.position.y = disc.position.y; eye.position.y = disc.position.y; base.position.y = g() + .25 - open * 1; }
      if (state === 'waiting' && d < SEAL.near && o.inward.active && !root.userData.opening && (api.ready?.() ?? true)) {
        duel = createSealDuel({ reads: SEAL.reads, zip: o.engine, ribbonLen: 8, air: [] });
        o.inward.forceOpen = true; o.inward.duelSay = w => { syncAir(); const r = duel!.exchange ? duel!.say(w) : null; if (r && state === 'exchange') endExchange(r); return mouth(); };
        say(SEAL_LINES.meet, 4); set('meet');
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
      drawGhosts(gs.map((x, i) => ({ word: x.word, share: x.count / tot * (i === 0 ? .6 + .4 * beatClock / SEAL.beat : 1) })), state === 'exchange' ? 1 : 0, clock);
      if (state === 'exchange' && duel && (opening || !gs.length) && duel.next()) drawGhosts([{ word: duel.next()!, share: .9 }], 1, clock);
    },
    /** set by the game: whether he may meet it yet */
    ready: null as null | (() => boolean),
    get beatLeft() { return SEAL.beat - beatClock; },
    giveBack,
  };
  return api;
}
