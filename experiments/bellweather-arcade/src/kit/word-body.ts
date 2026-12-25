import * as T from 'three';
import { glowTexture, letterCreature, letterTexture, type LetterCreature } from './letter-creature';

// (task SY1) A made word that can be read, and is somebody. It gives back what `letterCreature` gives (kit/letter-creature.ts) and lays the
// letters itself: set by their own widths, left to right (or top to bottom) as the lens sees them, whichever way the thing turns or walks.
// What follows is a word on small feet: every letter goes where the word was a moment ago, so it trots and stretches and never folds into
// one letter. What shines is an arch over its own light; what floats is a word blown round on a string; food is a word on a dish. A word
// that only stands there has no eyes, no light and no movement. A word nobody knows is puzzled in one of several manners.
// Beside it: letters going home (a thing taken back) and places for several followers. Game-agnostic: words, bodies and manners are data.

export interface WordBodyOpts {
  word: string; plan: string; colour: string; seed?: number; face?: string; scale?: number;
  /** it goes after somebody: a word on feet (a flat plan crawls instead) */ follows?: boolean;
  /** it only stands there: pale, no eyes, no light, nothing moves */ still?: boolean; /** a still one at a wall's full size */ full?: boolean;
  /** it is carried in a hand: small, and it reaches away from the one who holds it */ held?: boolean;
  /** it walks without a bounce and keeps its eyes down */ low?: boolean;
  /** how a puzzled one is puzzled: lost, shy, certain, asleep, two-minds, copycat, wrong-way, thinking */ manner?: string | null;
  /** for a copycat: whom it copies */ like?: () => T.Vector3;
  /** a `certain` one has something to say (its owner makes the sound) */ onNote?: () => void;
}
const SIZE = .9, STEP = .8;
let pen: CanvasRenderingContext2D | null = null;
/** how wide each letter is, as a share of its plate */
function widths(chars: string[], face: string) {
  pen ??= document.createElement('canvas').getContext('2d')!; pen.font = `400 112px "${face}", Georgia, serif`;
  return chars.map(c => Math.max(28, Math.min(126, pen!.measureText(c).width)) / 128);
}
const ease = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
/** a colour too near white to stand on pale ground, deepened (a plain white or grey is left as it was asked for) */
const ink = (c: string) => { const k = new T.Color(c), h = { h: 0, s: 0, l: 0 }; k.getHSL(h, T.SRGBColorSpace); return h.l > .74 && h.s > .1 ? '#' + k.setHSL(h.h, Math.max(.6, Math.min(.85, h.s)), .7, T.SRGBColorSpace).getHexString(T.SRGBColorSpace) : c; };
const UP = new T.Vector3(0, 1, 0), footG = new T.SphereGeometry(1, 8, 6);

export function wordBody(o: WordBodyOpts): LetterCreature {
  const crawls = !!o.follows && o.plan === 'deck', plan = o.still ? 'wall' : crawls ? 'worm' : o.held ? 'plate' : o.plan;
  const base = letterCreature({ word: o.word, plan: plan === 'worm' || plan === 'plate' ? 'boat' : plan, colour: o.still ? o.colour : ink(o.colour), seed: o.seed, scale: o.scale, face: o.face, still: o.still });
  if (plan === 'deck') return base;   // (what lies across the ground keeps its length: a gap is measured in letters)
  const face = o.face ?? 'Caveat Brush', L = base.letters, n = Math.max(1, L.length), chars = L.map(l => l.userData.ch as string), k0 = o.scale ?? 1;
  let seed = (o.seed ?? 1) * 7919 + 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), own = rnd() * 6.28;
  // what the letters' maker put beside them: the light, the beads, the string, the eyes
  const glow = base.body.children.find(c => (c as T.Sprite).isSprite) as T.Sprite, beads = base.body.children.find(c => (c as T.InstancedMesh).isInstancedMesh) as T.InstancedMesh;
  const string = base.body.children.find(c => (c as T.Line).isLine) as T.Line | undefined, head = L.find(l => l.children.length), eyes = head ? [...head.children] as T.Mesh[] : [];
  beads.count = 0; beads.visible = false;
  // (its light stays behind the word: at full strength an arch of small letters drowned in it)
  const dim = () => { (glow.material as T.SpriteMaterial).opacity *= plan === 'halo' ? .4 : .55; }; dim();
  if (o.still) { for (const e of eyes) e.visible = false; glow.visible = false; }

  // ── the word in lines, set by its letters' widths ──
  const ends = new Set<number>(); { let i = 0; for (const p of o.word.split(/\s+/).filter(Boolean)) { let s = ''; while (s.length < p.length && i < L.length) s += chars[i++]; ends.add(i - 1); } }
  const size = o.still ? (o.full ? 1.1 : .8) : plan === 'wall' ? 1.1 : plan === 'plate' ? .58 : crawls ? .8 : SIZE;
  let W = widths(chars, face), faced = document.fonts?.check(`400 112px "${face}"`) ?? true;
  type Line = { ids: number[]; x: number[]; len: number };
  const line = (ids: number[]): Line => { const x: number[] = []; let at = 0; ids.forEach((i, k) => { const w = (W[i] * 1.04 + .035) * size; x.push(at + w / 2); at += w + (k < ids.length - 1 && ends.has(i) ? .26 * size : 0); }); return { ids, x: x.map(v => v - at / 2), len: at }; };
  function set(most: number): Line[] {
    const all = L.map((_, i) => i), one = line(all); if (one.len <= most || n < 6) return [one];
    // two lines: at a space near the middle, else in the middle of a very long word
    const gaps = [...ends].filter(i => i < n - 1).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2)), cut = gaps.length ? gaps[0] + 1 : one.len > most * 1.3 ? Math.ceil(n / 2) : 0;
    return cut ? [line(all.slice(0, cut)), line(all.slice(cut))] : [one];
  }
  const MOST: Record<string, number> = { worm: 3.3, plate: 1.7, balloon: 2.6, halo: 3.4, bell: 3.2, boat: 3.6, wings: 4, wall: 4.2 };
  let lines: Line[] = [], len = 0, fit = 1;
  const tallest = plan === 'stack' ? 6.4 : 4.4, rise = Math.min(STEP * (plan === 'stack' ? 1 : .94), tallest / n);
  const extent = { height: 1, radius: .6, length: 1 };
  function compose() {
    lines = set(MOST[plan] ?? 3.4); len = Math.max(...lines.map(l => l.len)); fit = plan === 'wall' ? 1 : Math.min(1, (MOST[plan] ?? 3.4) * 1.12 / len); len *= fit;
    const rows = lines.length, tall = rows * size * fit, R = Math.max(.85, len / 2.3), a = len / 2 / R;
    const [h, r, l] = plan === 'worm' ? [tall + .22, len / 2, len] : plan === 'plate' ? [tall + .3, len / 2, len] : plan === 'balloon' ? [2.35 + tall * .5 + .35, len / 2, len] : plan === 'halo' ? [.8 + (1 - Math.cos(a)) * R + tall - .3, Math.sin(Math.min(a, 1.57)) * R + .3, 2 * Math.sin(Math.min(a, 1.57)) * R + .5]
      : plan === 'bell' ? [1.35 + (1 - Math.cos(a)) * R + tall - .3, Math.sin(Math.min(a, 1.57)) * R + .3, 2 * Math.sin(Math.min(a, 1.57)) * R + .5] : plan === 'stack' ? [n * rise + .35, .5, .9] : plan === 'sprout' ? [n * rise + .35, .5, .9] : plan === 'wall' ? [tall + .15, len / 2, len] : [tall + .55, len / 2, len];
    extent.height = h; extent.radius = Math.max(.35, r); extent.length = l;
  }
  compose();

  // ── feet, for what walks ──
  const walks = !!o.follows && !crawls && plan === 'worm', feetM = walks ? new T.MeshBasicMaterial({ color: new T.Color(o.colour).multiplyScalar(.62), toneMapped: false }) : null, feet = feetM ? new T.InstancedMesh(footG, feetM, n * 2) : null;
  const footWas = feetM?.color.clone(), PALE = new T.Color(.5, .52, .56); if (feet) { feet.frustumCulled = false; base.body.add(feet); }

  let t = 0, hum = 0, went = 0, lead = 0, shy = 0, looked = 0, mannerT = rnd() * 2, said = false, mirrored = false;
  const past: { t: number; p: T.Vector3 }[] = [], copied: { t: number; p: T.Vector3 }[] = [];
  const inv = new T.Quaternion(), camQ = new T.Quaternion(), q = new T.Quaternion(), right = new T.Vector3(), up = new T.Vector3(), away = new T.Vector3(), here = new T.Vector3(), was = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3(), S = new T.Vector3(), rW = new T.Vector3(), M = new T.Matrix4(), one = new T.Quaternion(), fs = new T.Vector3();
  const back = (list: { t: number; p: T.Vector3 }[], ago: number, out: T.Vector3) => { const at = t - ago; for (let i = 0; i < list.length; i++) if (list[i].t <= at) { const a = list[i], b = list[i - 1]; if (!b) return out.copy(a.p); return out.lerpVectors(a.p, b.p, (at - a.t) / Math.max(1e-4, b.t - a.t)); } return out.copy(list.at(-1)?.p ?? here); };

  function lay(cam: T.Camera) {
    base.root.updateWorldMatrix(true, false); base.root.getWorldQuaternion(inv).invert(); base.root.getWorldPosition(here); base.root.getWorldScale(S); cam.getWorldQuaternion(camQ); q.copy(inv).multiply(camQ);
    rW.set(1, 0, 0).applyQuaternion(camQ).setY(0); if (rW.lengthSq() < 1e-5) rW.set(1, 0, 0); rW.normalize();
    right.copy(rW).applyQuaternion(inv); up.copy(UP).applyQuaternion(inv); away.crossVectors(UP, rW).applyQuaternion(inv);   // (away from the lens, along the ground)
    const sc = Math.max(1e-4, S.x), go = ease(went / 1.3), rows = lines.length, big = size * fit;
    // ── the manner of a puzzled one: a shift of the whole, a size, how its letters are turned ──
    let ox = 0, oy = 0, oz = 0, grown = 1, tilt = 0, swap = -1, swapK = 0, flip = false; const m = o.manner ?? '', T0 = mannerT;
    if (m === 'lost') { const c = T0 % 7; ox = c < 3 ? ease(c / 1.6) * .9 : c < 5 ? .9 * (1 - ease((c - 3) / 1.2)) : 0; tilt = c > 5 ? Math.sin((c - 5) * 6.3) * .16 : 0; oy = c < 1.6 || (c > 3 && c < 4.2) ? Math.abs(Math.sin(c * 9)) * .12 : 0; }
    else if (m === 'shy') grown = 1 - .66 * ease(shy);
    else if (m === 'certain') { const c = T0 % 4.2; grown = 1 + .28 * Math.sin(Math.min(1, c / 1.1) * Math.PI); }
    else if (m === 'asleep') { const c = T0 % 8; oy = c < 3 ? ease(c / 3) * .9 : c < 7 ? .9 - ease((c - 3) / 4) * 1.75 : -.85 + ease((c - 7) / .35) * .85; tilt = c > 3 && c < 7 ? Math.sin((c - 3) * 1.6) * .22 : 0; }
    else if (m === 'two-minds') { const c = Math.floor(T0 / 5) % 2 ? -1 : 1, a = T0 * 1.25 * c; ox = Math.cos(a) * .55; oz = Math.sin(a) * .55; tilt = -.16 * c; }
    else if (m === 'copycat' && o.like && copied.length) { back(copied, .5, v); back(copied, 1.6, d); v.sub(d); const k = Math.min(1, .9 / Math.max(.01, Math.hypot(v.x, v.z))); ox = v.dot(rW) * k; oz = (v.x * -rW.z + v.z * rW.x) * -k; oy = Math.max(0, Math.min(.8, v.y)); if (v.lengthSq() < .01) tilt = .1; }
    else if (m === 'wrong-way') { const c = T0 % 6; ox = c < 3.4 ? -1.1 * ease(c / 3.4) : -1.1 + 1.1 * ease((c - 4.4) / 1.4); if (c > 3.4 && c < 4) { oy = Math.sin((c - 3.4) / .6 * Math.PI) * .18; } tilt = c > 4 && c < 4.5 ? .3 * Math.sin((c - 4) * 6.28) : 0; flip = true; }
    else if (m === 'thinking' && n > 1) { const c = T0 % 5; swap = Math.floor(T0 / 5) % (n - 1); swapK = c < 1.2 ? ease(c / 1.2) : c < 3 ? 1 : 1 - ease((c - 3) / 1.2); }
    const put = (i: number, x: number, y: number, z: number, s: number, rz: number, fixed = false) => {
      const l = L[i]; x *= grown; y = y * grown; if (tilt) { const c = Math.cos(tilt), e = Math.sin(tilt), y0 = extent.height * .5; [x, y] = [x * c - (y - y0) * e, y0 + x * e + (y - y0) * c]; }
      x = (x + ox) * k0; y = Math.max(s * grown * .5, y + oy) * k0; z = (z + oz) * k0;
      if (fixed) l.position.set(x, y, z); else l.position.set(0, 0, 0).addScaledVector(right, x).addScaledVector(up, y).addScaledVector(away, z);
      const pulse = 1 + hum * .22; l.scale.set((flip ? -1 : 1) * s * grown * pulse * k0, s * grown * pulse * k0, s * grown * pulse * k0);
      if (fixed) l.quaternion.identity(); else { l.quaternion.copy(q); if (rz + tilt) l.rotateZ(rz + tilt); }
    };
    const rowsUp = (r: number) => (rows - 1 - r) * big * .92, R = Math.max(.85, len / 2.3), aMax = len / 2 / R;
    // a wall reads from both sides: seen from behind, it is set the other way round
    if (plan === 'wall') { v.copy(cam.position); cam.getWorldPosition(v); v.sub(here).applyQuaternion(inv); if (Math.abs(v.z) > .3) mirrored = v.z < 0; }
    if (plan === 'stack' || plan === 'sprout') for (let i = 0; i < n; i++) {
      const j = n - 1 - i, g = plan === 'sprout' ? .3 + .7 * ease(t / 3.2) : 1, s = Math.min(1, rise / STEP * 1.05) * size * (plan === 'sprout' ? .65 + .35 * g : 1);   // (the first letter on top: it reads downward)
      put(i, plan === 'stack' ? Math.sin(t * 1.4 + j * .9) * .012 * j : Math.sin(t * .9 + j * .5) * .035 * j, s * .52 + j * rise * g, 0, s, plan === 'sprout' ? Math.sin(t * .9 + j * .5) * .1 : 0);
    } else lines.forEach((ln, r) => ln.ids.forEach((i, k) => {
      const x = ln.x[k] * fit, u = len > 0 ? x / (len / 2) : 0, ph = own + i * .8, bob = o.still ? 0 : Math.sin(t * 2.2 + ph) * .02;
      if (plan === 'wall') { const y = big * .5 + .04 + rowsUp(r); put(i, mirrored ? -x : x, y + (o.still ? 0 : bob * .5), 0, big, 0, true); if (mirrored) L[i].quaternion.setFromAxisAngle(UP, Math.PI); if (!o.still) L[i].rotateZ(Math.sin(t * 1.3 + i) * .025); return; }
      if (plan === 'worm') {
        const lag = Math.min(.55, .05 * (n - 1) * (1 - lead * u) * .5 + .02), hop = Math.abs(Math.sin(t * 8.5 + lead * u * 2.2 + r * .5)) * (o.low ? .03 : .17) * go, idle = (o.low ? .012 : .03) * Math.sin(t * 2.6 + ph) * (1 - go);
        back(past, lag, v).sub(here).applyQuaternion(inv).divideScalar(sc * k0); v.clampLength(0, .75); const wave = crawls ? Math.sin(t * 3.2 + x * 2.6) : 0;
        put(i, x, big * .52 + (walks ? .15 : 0) + rowsUp(r) + hop + idle + (crawls ? wave * .05 : 0), wave * .2, big, -lead * go * .13 + (crawls ? wave * .13 : Math.sin(t * 2 + ph) * .03));
        L[i].position.addScaledVector(v, k0); return;
      }
      if (plan === 'plate') { put(i, x + len * .32, big * .55 + .1 + u * u * .12 + rowsUp(r) + bob, 0, big, u * .16); return; }
      if (plan === 'balloon') { put(i, x * (1 - .06 * u * u), 2.35 + (r - (rows - 1) / 2) * -big * .86 + (1 - u * u) * (rows > 1 && r ? -.12 : .16) + Math.sin(t * 1.5 + own) * .08, 0, big * (1.12 - .26 * u * u), -u * .1 * (rows > 1 && r ? -1 : 1) + Math.sin(t * 1.1) * .04); return; }
      if (plan === 'halo' || plan === 'bell') {
        const a = x / R, RR = R + rowsUp(r), y0 = plan === 'bell' ? 1.35 : .8, sw = plan === 'bell' ? Math.sin(t * 2.4) * (.05 + hum * .14) : 0; let px = Math.sin(a) * RR, py = (Math.cos(a) - Math.cos(aMax)) * R + rowsUp(r);
        if (sw) { const top = extent.height, c = Math.cos(sw), e = Math.sin(sw), dy = py + y0 - top; [px, py] = [px * c - dy * e, px * e + dy * c + top - y0]; }
        put(i, px, y0 + py + bob * (plan === 'halo' ? 1.6 : 1), 0, big * (plan === 'halo' ? 1 + .05 * Math.sin(t * 2.4 + i * .5) : 1), -a * .85 + sw); return;
      }
      if (plan === 'wings') { const half = m === 'two-minds' ? (Math.floor(T0 / 5) % 2 ? u < 0 : u > 0) : true, flap = half ? Math.sin(t * 8 + (u < 0 ? 0 : .3)) * .3 * Math.abs(u) : -.12 * Math.abs(u); put(i, x, .95 + Math.abs(u) * .32 + flap + rowsUp(r), 0, big, -flap * Math.sign(u) * .6); return; }
      const roll = Math.sin(t * 1.6 + own) * .05; put(i, x, .62 + u * u * .3 + x * roll + rowsUp(r) + bob, 0, big, roll + u * .12);   // (a boat)
    }));
    if (swap >= 0 && swapK > 0) { const a = L[swap].position, b = L[swap + 1].position; v.copy(a); d.copy(b); a.lerpVectors(v, d, swapK).addScaledVector(up, Math.sin(swapK * Math.PI) * .3); b.lerpVectors(d, v, swapK).addScaledVector(up, -Math.sin(swapK * Math.PI) * .12); }
    // its eyes: shut when it is shy or asleep, half down when it is low
    const lids = m === 'shy' ? 1 - .9 * ease(shy) : m === 'asleep' ? (T0 % 8 < 7 ? .12 : 1.2) : o.low ? .5 : 1; if (lids !== 1) for (const e of eyes) e.scale.y = .09 * lids;
    if (feet) { let k = 0; lines.at(-1)!.ids.forEach(i => { const p = L[i].position, w = W[i] * big * .24; v.copy(p).addScaledVector(up, -p.dot(up));
      for (const s of [-1, 1]) { const a = t * 8.5 + i * 1.1 + (s > 0 ? Math.PI : 0), f = Math.sin(a) * .13 * go * (lead || 1), h = Math.max(0, Math.cos(a)) * .11 * go; d.copy(v).addScaledVector(right, (s * w + f) * k0).addScaledVector(up, (.055 + h) * k0); fs.set(.085, .05, .06).multiplyScalar(k0 * fit * grown); M.compose(d, one.copy(q), fs); feet.setMatrixAt(k++, M); } }); feet.count = k; feet.instanceMatrix.needsUpdate = true; }
    if (glow.visible) { const y = plan === 'balloon' ? 2.35 : plan === 'halo' ? .95 : plan === 'bell' ? 1.5 : extent.height * .5; glow.position.set(0, 0, 0).addScaledVector(up, y * k0).addScaledVector(away, .12); glow.scale.setScalar((plan === 'halo' ? 2.7 + Math.sin(t * 2.1) * .2 : plan === 'plate' ? 1.1 : Math.max(1.5, len * .8)) * k0 * (1 + hum * .3)); }
    if (string) { const a = string.geometry.attributes.position as T.BufferAttribute; a.setXYZ(0, 0, .05, 0); a.setXYZ(1, Math.sin(t) * .05, (2.35 - rows * big * .45 + oy) * k0, 0); a.needsUpdate = true; }
  }

  const api: LetterCreature = {
    ...base, plan: (plan === 'plate' ? 'halo' : plan) as LetterCreature['plan'], extent,
    get frozen() { return base.frozen; }, get white() { return base.white; },
    tick(dt: number, cam: T.Camera, moving = 0) {
      base.tick(dt, cam, 0);
      if (!faced && document.fonts?.check(`400 112px "${face}"`)) { faced = true; W = widths(chars, face); compose(); }   // (measured in a stand-in face until the brush is there)
      if (!base.frozen && !o.still) {
        t += dt; mannerT += dt; hum = Math.max(0, hum - dt * 1.7); went += (moving - went) * Math.min(1, dt * 7);
        base.root.updateWorldMatrix(true, false); base.root.getWorldPosition(here); cam.getWorldQuaternion(camQ); rW.set(1, 0, 0).applyQuaternion(camQ);
        if (o.follows) { const side = past.length && dt > 0 ? d.copy(here).sub(was).dot(rW) / dt : 0; lead += (Math.max(-1, Math.min(1, side / 1.2)) - lead) * Math.min(1, dt * 5); was.copy(here); past.unshift({ t, p: here.clone() }); while (past.length > 2 && past.at(-1)!.t < t - .8) past.pop(); }
        if (o.manner === 'copycat' && o.like) { copied.unshift({ t, p: o.like().clone() }); while (copied.length > 2 && copied.at(-1)!.t < t - 1.8) copied.pop(); }
        if (o.manner === 'shy') { cam.getWorldDirection(v); cam.getWorldPosition(d); d.sub(here).negate().normalize(); looked = v.dot(d) > .955 ? Math.min(1.4, looked + dt) : Math.max(0, looked - dt * .5); shy += ((looked > .5 ? 1 : 0) - shy) * Math.min(1, dt * (looked > .5 ? 6 : 1.2)); }
        if (o.manner === 'certain') { const on = mannerT % 4.2 < .5; if (on && !said) o.onNote?.(); said = on; }
      }
      lay(cam);
    },
    pulse() { if (!o.still) hum = 1; },
    // (what only stands there does not wake when a scene lets things go)
    freeze(on = true) { base.freeze(on); },
    whiten(k: number) { base.whiten(k); dim(); if (feetM) feetM.color.copy(footWas!).lerp(PALE, k); },
    setColour(c: string) { base.setColour(ink(c)); dim(); if (feetM) { footWas!.set(c).multiplyScalar(.62); feetM.color.copy(footWas!).lerp(PALE, base.white); } },
    dispose() { base.dispose(); feetM?.dispose(); feet?.dispose(); },
  };
  return api;
}

// ── taken back: a thing goes home as its letters, the last one first, each up and over and into whoever said it ──
export interface Homing { ch: string; at: T.Vector3; size?: number }
export function lettersHome(parent: T.Object3D) {
  const plate = new T.PlaneGeometry(1, 1), on: { m: T.Mesh; from: T.Vector3; wait: number; t: number; size: number; bend: number; to: () => T.Vector3; done?: () => void }[] = [], a = new T.Vector3(), b = new T.Vector3();
  return {
    get busy() { return on.length; },
    go(ps: Homing[], colour: string, to: () => T.Vector3, done?: () => void) {
      ps.forEach((p, i) => { const m = new T.Mesh(plate, new T.MeshBasicMaterial({ map: letterTexture(p.ch), color: new T.Color(colour).multiplyScalar(1.3), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.renderOrder = 9; m.position.copy(p.at); m.scale.setScalar(p.size ?? .8); parent.add(m);
        on.push({ m, from: p.at.clone(), wait: (ps.length - 1 - i) * .075, t: 0, size: p.size ?? .8, bend: (i % 2 ? 1 : -1) * (.35 + (i % 3) * .2), to, done: i === 0 ? done : undefined }); });
      if (!ps.length) done?.();
    },
    tick(dt: number, cam: T.Camera) {
      for (const f of [...on]) { f.t += dt; const k = Math.max(0, Math.min(1, (f.t - f.wait) / .95)), lift = ease(k * 2.2), fly = k < .3 ? 0 : Math.pow((k - .3) / .7, 2.2); a.copy(f.from).setY(f.from.y + lift * .55); b.copy(f.to()); const side = Math.sin(fly * Math.PI) * f.bend;
        f.m.position.lerpVectors(a, b, fly); f.m.position.y += Math.sin(fly * Math.PI) * .5; cam.getWorldQuaternion(f.m.quaternion); a.set(1, 0, 0).applyQuaternion(f.m.quaternion); f.m.position.addScaledVector(a, side); f.m.rotateZ(f.bend * lift * .5); f.m.scale.setScalar(f.size * (1 + .12 * Math.sin(lift * Math.PI)) * (1 - .82 * fly)); (f.m.material as T.MeshBasicMaterial).opacity = 1 - Math.max(0, fly - .85) / .15;
        if (k >= 1) { f.m.removeFromParent(); (f.m.material as T.Material).dispose(); on.splice(on.indexOf(f), 1); f.done?.(); } }
    },
    dispose() { for (const f of on.splice(0)) { f.m.removeFromParent(); (f.m.material as T.Material).dispose(); } plate.dispose(); },
  };
}
/** a word's letters standing in a row across the lens at a place (for a thing that has a model and no letters of its own) */
export function spellAt(word: string, at: T.Vector3, cam: T.Camera, wide = 2, face = 'Caveat Brush'): Homing[] {
  const cs = [...word.replace(/\s+/g, '')].slice(0, 14), w = widths(cs, face), all = w.reduce((x, y) => x + y, 0), size = Math.min(.95, wide / Math.max(.1, all)), r = new T.Vector3(1, 0, 0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(); let x = -all / 2;
  return cs.map((ch, i) => { x += w[i] / 2; const p = at.clone().addScaledVector(r, x * size); x += w[i] / 2; return { ch, at: p, size }; });
}

// ── several that follow: each has a place of its own at the walker's side, as the lens sees it (kit/thing-world.ts Body.offset) ──
export interface Follower { obj: T.Object3D; offset?: T.Vector3; mode: string; frozen: boolean }
/** call it each step before the world moves: the nearest places left and right of the walker, then the row beyond; a wide one stands
 *  as far behind as the lens needs to see it whole. `half`: half its width as it stands (m).
 *  The world stops a follower `short` m before its point, so the point is laid that much past the place; one already near enough is left alone. */
export function placeFollowers(list: { b: Follower; half: number }[], walker: T.Vector3, cam: T.Camera, short = 1.3, slack = .8) {
  const r = new T.Vector3(1, 0, 0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(), f = new T.Vector3().crossVectors(UP, r); let side = [.75, .75], deep = [0, 0];
  const P = cam as T.PerspectiveCamera, view = P.isPerspectiveCamera ? Math.tan(P.fov * Math.PI / 360) * P.aspect * .94 : 0, off = cam.getWorldPosition(new T.Vector3()).sub(walker).dot(f) * -1;
  for (const { b, half } of list) {
    if (b.mode !== 'follow' || b.frozen) continue;
    const s = side[0] + deep[0] * 9 <= side[1] + deep[1] * 9 ? 0 : 1, x = side[s] + half, z = Math.max(.15, view ? Math.min(3.2, (x + half) / view - off) : 0) + deep[s] * 1.5; side[s] += half * 2 + .3; if (side[s] > 3.4) { side[s] = .75; deep[s]++; }
    const px = walker.x + r.x * (s ? x : -x) + f.x * z, pz = walker.z + r.z * (s ? x : -x) + f.z * z, p = b.obj.position, dx = px - p.x, dz = pz - p.z, d = Math.hypot(dx, dz), going = !!b.obj.userData.going, go = d > (going ? .12 : slack); b.obj.userData.going = go;
    b.offset ??= new T.Vector3(); if (go) b.offset.set(px + dx / d * short - walker.x, 0, pz + dz / d * short - walker.z); else b.offset.set(p.x - walker.x, 0, p.z - walker.z);
  }
}
