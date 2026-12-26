import * as T from 'three'; import { tell } from '../zp1-tells';   // (task ZP1)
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
import { sealSurface } from './quiet-isles';   // (task QI1)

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

/** (task ST3, V6-05) a soft round of light whose foot goes out above the floor (it stood through the floor and was cut there in a straight line) */
function risenGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!, r = x.createRadialGradient(128, 128, 0, 128, 128, 126);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.62)'); r.addColorStop(.7, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'destination-in'; const f = x.createLinearGradient(0, 120, 0, 166); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; x.fillRect(0, 0, 256, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export function buildSeal(o: SealOpts) {
  const g = o.ground, at = new T.Vector3(INWARD_WAY.seal.at[0], g(), INWARD_WAY.seal.at[1]);
  const root = new T.Group(); root.name = 'seal'; o.root.add(root);
  // ── the seal (task PL4): the Warden's thing, quiet and pale: one large shallow disc like the discs of his ring, standing
  // across the way, a satin bowl in a pale band, one faint red point; round it three pale bands (the exchanges it has left);
  // the air about it pale, as if colour went thin there. No violet stone, no glowing eye. ──
  const surface = sealSurface(), satin = surface.face, bandM = surface.band;   // (task QI1)
  const disc = new T.Group(); disc.position.set(at.x, g() + 2.4, at.z); root.add(disc);
  const rimMs: T.Object3D[] = []; let backM!: T.Mesh;   // (task ST3)
  let dotM: T.MeshBasicMaterial | null = null;   // (task SM1) its red point pales while there is writing on its face
  { // (round 2: it read as a grey ball) flat: a shallow pale face (a cap pressed nearly flat), a raised rim, a thin back plate,
    // one small faint red point at its centre; all facing the way he comes (+z)
    const face = new T.Mesh(new T.SphereGeometry(2.6, 64, 8, 0, Math.PI * 2, 0, Math.PI * .26), satin); face.rotation.x = Math.PI / 2; face.scale.set(1, .16, 1); face.position.z = -.2; disc.add(face);
    const rimT = new T.Mesh(new T.TorusGeometry(1.98, .1, 12, 128), bandM); rimT.position.z = .02; disc.add(rimT); rimMs.push(rimT); /* (task ST3) */
    const back = new T.Mesh(new T.CircleGeometry(2.05, 96), bandM); back.position.z = -.16; back.rotation.y = Math.PI; disc.add(back); backM = back; /* (task ST3) */
    const dot = new T.Mesh(new T.CircleGeometry(.16, 24), new T.MeshBasicMaterial({ color: new T.Color('#d86a64').multiplyScalar(.6), transparent: true, opacity: .85 })); dot.position.z = .26; disc.add(dot); dotM = dot.material; }
  const lights: T.Mesh[] = [0, 1, 2].map(i => { const geo = new T.RingGeometry(2.35 + i * .32, 2.47 + i * .32, 128), gp = geo.attributes.position, gc = new Float32Array(gp.count * 4); for (let j = 0; j < gp.count; j++) { gc[j * 4] = gc[j * 4 + 1] = gc[j * 4 + 2] = 1; gc[j * 4 + 3] = T.MathUtils.smoothstep(gp.getY(j), -2.2, -1.1); } geo.setAttribute('color', new T.BufferAttribute(gc, 4)); /* (task ST3, V6-06) each goes out before it meets the floor: they were cut off there */ const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#eef0f3', vertexColors: true, transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide })); m.position.set(at.x, g() + 2.4, at.z - .1); root.add(m); return m; });
  const eye = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: new T.Color('#d86a64').multiplyScalar(.6), transparent: true, depthWrite: false, opacity: .8 })); eye.scale.setScalar(.32); eye.position.set(at.x, g() + 2.4, at.z + .34); root.add(eye);
  // the pale about it: a wide soft whitening, normal blending (it takes colour away, it does not shine)
  const pale = new T.Sprite(new T.SpriteMaterial({ map: risenGlow(), color: '#f2f3f5', transparent: true, depthWrite: false, opacity: .34 })); pale.scale.setScalar(13); pale.position.set(at.x, g() + 2.2, at.z + .6); root.add(pale);
  const base = new T.Mesh(new T.PlaneGeometry(6.4, 4.4), new T.MeshBasicMaterial({ map: glowTexture() /* (task ST3, V6-05) a soft shade: its edge showed as an oval on the tiles */, color: '#2a2d36', transparent: true, opacity: .25, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.set(at.x, g() + .03, at.z); root.add(base);
  o.guide.anchor('inward-seal', () => at.clone().setY(g() + 4.9));
  const mouth = () => at.clone().setY(g() + 2.4).add(new T.Vector3(0, 0, .6));

  // its ghosts (task PS1, AV4 S01): what it is about to say comes up on its pale face in ink, as if written there: the word it will
  // say across its middle, darkening as its beat comes, the lesser ones small under it. No plates. The sizes are the view's.
  // (task SM1, SB1-D7) the ink is always dark enough to read at a glance: a word still far from its beat, or a less likely one, is written
  // smaller and a little thinner, never as a ghost of itself. They stand in the upper half, clear of the ribbon that crosses its foot
  const INK = { first: .092, grow: .84, other: .06, held: .11, y: .72, least: .76, lesser: .7 };
  const ghostM = new Map<string, { w: LitWord; o: number; f: number; y: number; seen: boolean }>(), va = new T.Vector3(), upV = new T.Vector3(), face = new T.Vector3();
  let lean = 0;   // (task SB3)
  function drawGhosts(gs: { word: string; share: number }[], k: number, dt: number) {
    face.copy(disc.position).z += .5; const V = viewAt(o.camera, face, va); upV.setFromMatrixColumn(o.camera.matrixWorld, 1);
    for (const e of ghostM.values()) e.seen = false;
    const his = o.inward.ghosts.some(x => x.usable); lean += ((his ? 1 : 0) - lean) * Math.min(1, dt * 5);   // (task SB3, AS1226-03) while he has a word to say, that word leads: its own stands back, smaller and thinner
    let y = INK.y; inkUp = Math.max(0, inkUp - dt * 3);
    gs.forEach((gh, i) => {
      let e = ghostM.get(gh.word); if (!e) { e = { w: litWord(gh.word, 'ink'), o: 0, f: .01, y, seen: true }; e.w.mesh.renderOrder = 33 /* (task SM1: was 27, under the ribbon's pearls) */; root.add(e.w.mesh); ghostM.set(gh.word, e); }
      e.seen = true; let f = Math.max(i ? .26 : .4, (i ? INK.other : INK.first) * V.h); const w = e.w.widthAt(f); if (w > 3.6) f *= 3.6 / w; if (!i) f *= INK.grow + (1 - INK.grow) * gh.share; f *= 1 - .2 * lean;   // (task SB3)
     
      const m = Math.min(1, dt * 6); e.f += (f - e.f) * m; e.y += (y - e.y) * m; y -= f * (i ? 1.15 : 1.35); e.o += (k * (i === 0 ? INK.least + (1 - INK.least) * gh.share : INK.lesser) - e.o) * m; inkUp = Math.max(inkUp, e.o); });
    for (const [w, e] of ghostM) { if (!e.seen) { e.o -= dt * 3; if (e.o <= 0) { e.w.dispose(); ghostM.delete(w); continue; } }
      e.w.size(e.f); e.w.mesh.position.copy(face).addScaledVector(upV, e.y); e.w.mesh.quaternion.copy(o.camera.quaternion); e.w.mat.opacity = Math.max(0, held ? Math.min(e.o, .0) : e.o * (1 - writeK) * (1 - .32 * lean) /* (task SB3) */); }
  }

  // (task SM1, SB1-D1, D2) what the seal itself says is written on its own face, a word at a time, in the ink its words come up in: on a small
  // screen the disc fills the picture and a line beside it stood by Zip as if he had said it. It is still said through the guide (its voice);
  // hud-world.ts leaves the lettering of it to this (`userData.writes`).
  let inkUp = 0, writeK = 0, writing: { t: number; secs: number; done: boolean; rows: LitWord[][]; line: string } | null = null;
  const WRITE = { chars: 18, wide: 3.35, tall: 2.35, most: .078, least: .044, lead: 1.16, word: .13, fade: .45, gap: .3, y: .34 };
  /** its rows: a new row at each stop, a long part cut into rows of nearly one length */
  function rowsOf(line: string) {
    return line.split(/(?<=[.;?!])\s+/).flatMap(part => { const ws = part.split(' '), n = Math.ceil(part.length / WRITE.chars); let cap = Math.ceil(part.length / n), rows: string[][] = [];
      for (;; cap++) { rows = [[]]; for (const w of ws) { const r = rows[rows.length - 1]; if (r.length && [...r, w].join(' ').length > cap) rows.push([w]); else r.push(w); } if (rows.length <= n || cap > 60) break; } return rows; });
  }
  function unwrite() { if (!writing) return; for (const r of writing.rows) for (const w of r) w.dispose(); writing = null; writeK = 0; /* `writes` stays: the voice may still be on this line, and it is not to come up as a bubble by him when the ink has gone */ }
  function write(line: string, secs: number) {
    unwrite(); writing = { t: 0, secs, done: false, line, rows: rowsOf(line).map(r => r.map(w => { const m = litWord(w, 'ink'); m.mesh.renderOrder = 33 /* (over the ribbon's pearls) */; m.mat.opacity = 0; root.add(m.mesh); return m; })) }; root.userData.writes = line;
  }
  const rightV = new T.Vector3();
  function tickWriting(dt: number) {
    if (!writing) return; const W = writing; W.t += dt; if (W.t > W.secs) W.done = true;
    writeK = Math.max(0, Math.min(1, writeK + (W.done ? -dt / WRITE.fade : dt * 4))); if (W.done && writeK <= 0) { unwrite(); return; }
    face.copy(disc.position).z += .5; const V = viewAt(o.camera, face, va); upV.setFromMatrixColumn(o.camera.matrixWorld, 1); rightV.setFromMatrixColumn(o.camera.matrixWorld, 0);
    const wide = Math.max(...W.rows.map(r => r.reduce((a, w) => a + w.widthAt(1), 0) + WRITE.gap * (r.length - 1))), n = W.rows.length;
    const f = Math.max(WRITE.least * V.h, Math.min(WRITE.wide / wide, WRITE.tall / (n * WRITE.lead), WRITE.most * V.h)); let i = 0;
    W.rows.forEach((r, ri) => { let x = -(r.reduce((a, w) => a + w.widthAt(f), 0) + WRITE.gap * f * (r.length - 1)) / 2; const y = WRITE.y + ((n - 1) / 2 - ri) * f * WRITE.lead;
      for (const w of r) { const ww = w.widthAt(f); w.size(f); w.mesh.position.copy(face).addScaledVector(rightV, x + ww / 2).addScaledVector(upV, y); w.mesh.quaternion.copy(o.camera.quaternion); x += ww + WRITE.gap * f;
        w.mat.opacity = T.MathUtils.clamp((W.t - i++ * WRITE.word) / .25, 0, 1) * (W.done ? writeK : 1); } });
  }

  // ── the duel ──
  type State = 'waiting' | 'meet' | 'exchange' | 'between' | 'lost' | 'won';
  let zipObj: T.Object3D | null = null, stood = 0; const lastZ = new T.Vector3();   // (task ST3)
  let state: State = 'waiting', clock = 0, stateAt = 0, ex = 0, losses = 0, slowed = 0 /* (task TS4) */, beatClock = 0, duel: SealDuel | null = null, cracks = 0;
  const quipped = new Set<string>();   // (task ST3)
  const taken: { word: string; m: T.Mesh }[] = [], lying: { word: string; m: T.Mesh; at: T.Vector3 }[] = [];
  const say = (line: string, secs = 3.6) => { o.guide.quiet('inward-seal'); o.guide.bark('inward-seal', line, secs, { tone: 'warden' }); write(line, secs + .2); };   // (task SM1: written on its face)
  const set = (s: State) => { state = s; stateAt = clock; };
  const syncAir = () => { if (duel) duel.air.splice(0, duel.air.length, ...o.inward.words); };
  function beginExchange() {
    if (writing) writing.done = true;   // (task SM1)
    syncAir(); duel!.begin(SEAL.exchanges[ex]); slowed = 0; /* (task TS4) */ beatClock = 0; set('exchange');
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
    sfx.fracture(cracks); { const k = r === 'stumbled' ? 'stumble' : r; if (!quipped.has(k)) { quipped.add(k); o.bark(SEAL_ZIP[k], 2.8); } } /* (task ST3) each of his quips once a duel */
    // (task PL4, AV1: the changed word was the least readable thing) the word that ended it, held large over the seal for a beat
    const endW = r === 'answered' ? duel?.air[duel.air.length - 1] : duel?.last; if (endW) hold(endW, r === 'answered');
    lights[cracks] && ((lights[cracks].material as T.MeshBasicMaterial).opacity = .08); cracks++;
    o.burst(at.clone().setY(g() + 2.4), 40, 2.4, VIOLET);
    ex++;
    if (ex >= SEAL.exchanges.length) { set('won'); o.inward.sealed = true; /* (task TS4, TS4-D2: its speakers hang out no more lines over its last one) */ o.inward.later(2.6, () => say(SEAL_LINES.broken, 4)); wonT = 0; o.inward.later(6, giveWay); /* (task ST3, N4; was 7.3) */ return; }   // (task SM1: 1.2 and 6.8; the word that broke it has its beat on the face first)
      // (task PS1, AV4 S04: its last line has been read before the picture cuts)
    if (ex === 1) o.inward.later(2.6, () => say(SEAL_LINES.between, 3.6));   // (task SM1: 1.4)
    o.inward.later(ex === 1 ? 6.8 : 5.2, () => { if (state === 'between') beginExchange(); }); set('between');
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
    unwrite();   // (task SM1)
    const z = o.zip(), back = new T.Vector3(INWARD_WAY.seal.back[0], g(), INWARD_WAY.seal.back[1]);
    o.inward.forceOpen = false; o.inward.duelSay = null; o.bark(SEAL_ZIP.lost, 3); quipped.clear(); /* (task ST3) */
    // the words it took lie on the way by where he lands
    taken.forEach((t, i) => { const p = back.clone().add(new T.Vector3((i - (taken.length - 1) / 2) * 1.1, .55, -.9)); t.m.position.copy(p); t.m.scale.setScalar(1.7); /* (task ST3) large enough to be seen and walked to */ lying.push({ word: t.word, m: t.m, at: p }); });
    taken.length = 0; void z;
    o.setBack(back); losses = 0; ex = 0; set('waiting'); duel = null;
    for (const l of lights) (l.material as T.MeshBasicMaterial).opacity = .85; cracks = 0;
  }
  // (task ST3, J5) he presses for his line while the seal is still giving: once its last line has been read it gives way, and does not keep him the rest of the time
  let wonT = -1, given = false; const giveWay = () => { if (given) return; given = true; win(); };   // (task ST3)
  window.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && state === 'won' && !given && wonT > .5) o.inward.later(Math.max(0, 5.4 /* (task ST3, N5) its last word stands 1.5 s */ - wonT), giveWay); }, true);   // (task ST3)
  function win() {
    unwrite(); /* (task SM1) */ giveBack(); o.inward.forceOpen = false; o.inward.duelSay = null; o.inward.sealed = true; o.guide.quiet('inward-seal');
    root.userData.opening = 1; o.inward.opening = true; /* (task ST3) */ o.inward.quiet.thaw(1); /* (task QI1: the colour comes back) */ /* (task ST3: the sound and the light come as it opens, after the breath) */ o.bark(SEAL_ZIP.won, 2.6); o.onWon();
  }
  o.inward.onHeard = (line) => { if (state === 'exchange') o.inward.settle(); /* (task TS4, TS4-D2: he touches things again and again here; what he heard before gives up its lettering as the next line sets out, or the ring's words stand on one another) */ if (duel && state !== 'waiting') duel.seal.read(readable(line)); };

  let open = 0, burst = false; const OPEN = { breath: .75, secs: 1.5, rim: 1.1 };   // (task ST3) (s)
  const glowM = new T.SpriteMaterial({ map: glowTexture(), color: '#fff0cc', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }), glowS = new T.Sprite(glowM); glowS.position.set(at.x, g() + 2.4, at.z - .3); glowS.visible = false; root.add(glowS);   // (task ST3)
  const api = {
    root, at,
    get state() { return state; }, get exchange() { return ex; }, get losses() { return losses; },
    get duel() { return duel; }, get taken() { return taken.map(t => t.word); }, get lying() { return lying.map(l => l.word); },
    /** the words it is about to say */
    ghosts() { return duel ? duel.ghosts(3).map(x => x.word) : []; },
    tick(dt: number) { if (wonT >= 0) wonT += dt;   // (task ST3)
      clock += dt; tickHeld(dt); tickWriting(dt); const inked = Math.max(writeK, inkUp, held ? 1 : 0); surface.tick(dt, inked); /* (task QI1) */ if (dotM) dotM.opacity += (.85 * (1 - .8 * inked) - dotM.opacity) * Math.min(1, dt * 5);   // (task SM1)
      if (state === 'won' || (state === 'between' && clock - stateAt < 1.4)) o.inward.settle();   // (task TS4, TS4-D2) words still in the air when it ended are put away as they land: the last of them stood over its farewell
      const z = o.zip(), d = Math.hypot(z.x - at.x, z.z - at.z);
      // (task ST3, V6-04) while it speaks to him and he stands still, he turns to it: he stood in profile, looking at the lodge's door
      if (!zipObj) { let top: T.Object3D = root; while (top.parent) top = top.parent; top.traverse(x => { if (x.position === z) zipObj = x; }); }
      stood = Math.hypot(z.x - lastZ.x, z.z - lastZ.z) > .004 ? 0 : stood + dt; lastZ.copy(z);
      if (zipObj && stood > .35 && state !== 'waiting' && !root.userData.opening && d < 9) { const w = Math.atan2(-(at.x - z.x), -(at.z - z.z)), a = Math.atan2(Math.sin(w - zipObj.rotation.y), Math.cos(w - zipObj.rotation.y)); zipObj.rotation.y += a * Math.min(1, dt * 3.5); }
      // words lying about: walking by one gives it back
      for (const l of [...lying]) { l.m.quaternion.copy(o.camera.quaternion); l.m.position.y = l.at.y + Math.sin(clock * 2 + l.at.x) * .06;
        if (Math.hypot(z.x - l.at.x, z.z - l.at.z) < 1.1) { o.met.add(l.word); o.inward.flyGlyph(l.word, l.m.position.clone(), () => o.zip().clone().setY(o.zip().y + 1.1), '#ffd36b', .6); l.m.removeFromParent(); lying.splice(lying.indexOf(l), 1); o.bark(SEAL_ZIP.back.replace('{w}', l.word), 2.4); sfx.tick(); } }
      // the stone breathes; when broken it slides down into the way
      eye.material.opacity = state === 'won' ? Math.max(0, .8 - (clock - stateAt)) : (.5 + .2 * Math.sin(clock * (state === 'exchange' ? 2 : .8))) * (1 - .75 * inked /* (task SM1) */);
      taken.forEach((t, i) => { const a = clock * .8 + i * 2.1; t.m.position.set(at.x + Math.cos(a) * 2.7, g() + 2.4 + Math.sin(a) * 1.2, at.z + .5); t.m.quaternion.copy(o.camera.quaternion); });
      // (task ST3) it gives way: one held breath (the face darkens, the air's pale draws in), then the circle opens from its middle and what is behind it stands bright in it; its rim swells, thins and is gone. Nothing slides, nothing is left to step over
      if (root.userData.opening) { open += dt; const H = OPEN, b = Math.min(1, open / H.breath), k = T.MathUtils.clamp((open - H.breath) / H.secs, 0, 1), e = 1 - (1 - k) ** 2.4, out = T.MathUtils.clamp((open - H.breath - H.secs * .55) / H.rim, 0, 1);
        surface.opening(e * 2.1, Math.sin(Math.min(1, b) * Math.PI / 2) * (1 - k)); pale.material.opacity = .34 * (1 - b); eye.visible = false; if (dotM) dotM.visible = false; base.material.opacity = .25 * (1 - k);
        for (const m of rimMs) { m.scale.setScalar(1 + .2 * k + .5 * out * out); } bandM.transparent = true; bandM.opacity = 1 - out; bandM.emissiveIntensity = .1 + 1.5 * Math.sin(Math.min(1, k * 1.2) * Math.PI) + out; backM.visible = k <= 0; glowM.opacity = .36 /* (task SB3: was .85, a beige veil over the world it opens on; its burning edge is the light) */ * Math.sin(Math.min(1, k) * Math.PI) ** .7; glowS.scale.setScalar(2 + 7 * e); glowS.visible = k > 0 && k < 1;
        for (const l of lights) (l.material as T.MeshBasicMaterial).opacity = Math.min((l.material as T.MeshBasicMaterial).opacity, .08 * (1 - k)); if (k > 0 && !burst) { burst = true; sfx.lift(); o.burst(at.clone().setY(g() + 2.4), 90, 3.2, '#ffe9b8'); } root.visible = out < 1; }
      if (state === 'waiting' && d < SEAL.near && o.inward.active && !root.userData.opening && (api.ready?.() ?? true)) {
        duel = createSealDuel({ reads: SEAL.reads, zip: o.engine, ribbonLen: 8, air: [] });
        o.inward.forceOpen = true; o.inward.duelSay = w => { syncAir(); const r = duel!.exchange ? duel!.say(w) : null; if (r && state === 'exchange') endExchange(r); return mouth(); };
        say(SEAL_LINES.meet, 4); set('meet'); o.inward.settle(); tell('sealMeets', { at: mouth() }); /* (task ZP1) */
      }
      if (state === 'meet' && clock - stateAt > 4.6) beginExchange();
      if (state === 'exchange' && duel) {
        // slow while a line he asked for is still reaching him
        const wait = o.inward.busy && slowed < SEAL.hold; if (wait) slowed += dt; beatClock += dt * (wait ? SEAL.slow : 1);   // (task TS4)
        if (beatClock >= SEAL.beat) {
          beatClock = 0; slowed = 0; /* (task TS4) */ syncAir();
          const r = duel.beat(), w = duel.last;
          if (w) { if (ex > 1) o.inward.settle(); /* (task TS4, TS4-D2) */ o.inward.pushWord(w, 'heard'); o.inward.flyGlyph(w, mouth(), () => o.zip().clone().setY(o.zip().y + 1.1), VIOLET, .7); sfx.whisper(); }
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
    /** a saved game comes back and it is open already: gone, with no sound, spark or line, and the way on free (city/play-return.ts) */   // (task SV1)
    restoreOpen() {   // (task SV1)
      state = 'won'; stateAt = -99; ex = SEAL.exchanges.length; open = 99; burst = true; root.userData.opening = 1; root.visible = false;   // (task SV1)
      o.inward.forceOpen = false; o.inward.duelSay = null; o.inward.sealed = o.inward.opening = true; o.inward.openBeyond();   // (task SV1)
    },   // (task SV1)
  };
  return api;
}
