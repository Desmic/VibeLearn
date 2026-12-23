import * as T from 'three';

// How the court's own signs behave (task GI1; docs/RESPECT-THE-PLAYER.md): a thing keeps its word to itself until someone comes
// near, and has none left once it has given it; a place that stops him answers his hand, and his line about it is said once; a
// thing that fails is seen to try, and only a player who has failed a few times running is shown the mark of what it lacked.
export const QUIET = {
  /** a word on a thing: `over` m above it so its glow does not burn the letters out, `light` their strength; whole within `near` m of him, `asleep` past `far`; asleep it lies `sunk` m down in the thing */
  word: { near: 3.6, far: 7.5, asleep: .1, sunk: .5, over: .22, light: 1.5, wake: 2.6, give: 7,
    /** (CM1-D2: "bird" filled the lens as he passed) nearer the lens than `full` m a word shrinks so it looks no larger, and is gone at `gone` m */ full: 3.4, gone: 1.3 },
  /** a place is left, and may answer him again, once he is this far from it (m) */
  left: 4.5,
  /** the mark comes from this failure on, counted since something last worked */
  markFrom: 3,
  /** a failing thing's hop at the place: up, and toward it (m/s); how much of the way a flying one goes to look, and for how long (s); what weighs more than this does not hop */
  hop: [2.5, 1.5], look: .45, stay: 2.6, heavy: .7,
};

/** a word on a thing lettered with a soft plum edge instead of a pale glow: cream light was lost against the bright clouds ("long" over the ribbon) */
const inks = new Map<string, T.CanvasTexture>();   // (task SB3: one sheet a word: a crowd says the same few)
export function inked(word: T.Mesh): T.Mesh {
  const text = word.userData.word as string, u = (word.material as T.ShaderMaterial).uniforms, old = u.uMap.value.image as HTMLCanvasElement;
  const key = text + '|' + old.width, had = inks.get(key); if (had) { u.uMap.value = had; return word; }   // (task SB3)
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = old.width; c.height = old.height;
  // (task SB3) in the town's own brush, as its letters and its speech are, not a page's typeface; drawn again if the face comes late
  const tex = new T.CanvasTexture(c), face = '400 84px "Caveat Brush"', draw = () => { g.clearRect(0, 0, c.width, c.height);
    g.font = face + ', Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const x = c.width / 2, y = c.height / 2 + 3, w = c.width - 30;
    g.shadowColor = 'rgba(52,22,66,.95)'; g.shadowBlur = 15; g.fillStyle = 'rgb(52,22,66)'; for (let i = 0; i < 3; i++) g.fillText(text, x, y, w);
    g.shadowBlur = 0; g.fillStyle = '#fff'; g.fillText(text, x, y, w); tex.needsUpdate = true; };
  draw(); if (!document.fonts.check(face)) void document.fonts.ready.then(() => document.fonts.load(face)).then(draw).catch(() => { /* the fallback face stays */ });
  tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; u.uMap.value = tex; inks.set(key, tex); /* (task SB3) */ return word;
}

/** (task SB3) the words that glow on things now, and how much of each the lens is shown: speech keeps off them (his line lay across "bird") */
export const wordsUp = new Map<T.Object3D, { at: number; shown: number; /** (task SB3) a painted line lies over it now, and how far it has gone out for it (0 .. 1) */ under?: boolean; out?: number }>();

type WordOn = { word: T.Mesh | null; at: T.Vector3; done: boolean };
type Tried = { mode: string; vel: T.Vector3; home: T.Vector3; props: Record<string, number | undefined>; obj: T.Object3D };

export function quietSigns() {
  const awake = new WeakMap<object, number>(), stood = new Set<string>();
  const away = new Map<Tried, { x: number; z: number; t: number }>();
  let failed = 0;
  return {
    /** how far a thing's word has come out of it (0..1), as he comes near and once it has been given */
    wake(S: WordOn, z: T.Vector3, dt: number): number {
      const W = QUIET.word, d = Math.hypot(z.x - S.at.x, z.z - S.at.z), u = Math.max(0, Math.min(1, (W.far - d) / (W.far - W.near)));
      const want = S.done ? 0 : W.asleep + (1 - W.asleep) * u * u * (3 - 2 * u), k0 = awake.get(S) ?? 0, k = k0 + (want - k0) * Math.min(1, dt * (S.done ? W.give : W.wake));
      awake.set(S, k); return k;
    },
    /** how large a word is drawn, and how much of it is left, with the lens this near it */
    byLens(word: T.Object3D, lens: T.Vector3, size = 1): number {   // (task SB3: `size`, its own scale: a word on its way to him is asked too)
      const W = QUIET.word, d = word.position.distanceTo(lens); word.scale.setScalar(size * Math.max(.3, Math.min(1, d / W.full)));   // (task SB3)
      const shown = Math.max(0, Math.min(1, (d - W.gone) / (W.full * .7 - W.gone))); const u = wordsUp.get(word) ?? { at: performance.now(), shown }, now = performance.now(), dt = Math.min(.1, (now - u.at) / 1000);
      u.out = Math.max(0, Math.min(1, (u.out ?? 0) + (u.under ? dt / .14 : -dt / .4))); u.at = now; u.shown = shown; wordsUp.set(word, u); return shown * (1 - u.out);   // (task SB3, SB3-D2: it goes out under a spoken line)
    },
    /** he has come up against a place (`at`: he stands at it, `d` m off): true once each time he comes back to it */
    comes(id: string, at: boolean, d: number): boolean {
      if (stood.has(id)) { if (d > QUIET.left) stood.delete(id); return false; }
      if (at) stood.add(id); return at;
    },
    /** a thing that could not: it hops at the place, or flies over to look, and comes back */
    tries(b: Tried, x: number, z: number) {
      if (b.mode === 'ground') { if ((b.props.weight ?? .5) > QUIET.heavy) return; const dx = x - b.obj.position.x, dz = z - b.obj.position.z, l = Math.hypot(dx, dz) || 1; b.vel.set(dx / l * QUIET.hop[1], QUIET.hop[0], dz / l * QUIET.hop[1]); }
      else if (b.mode === 'hover' || b.mode === 'float') { const h = away.get(b) ?? { x: b.home.x, z: b.home.z, t: 0 }; h.t = QUIET.stay; away.set(b, h); b.home.x = h.x + (x - h.x) * QUIET.look; b.home.z = h.z + (z - h.z) * QUIET.look; }
    },
    /** (task LN1) it has a new home: it does not go back to the one it left */
    stays(b: Tried) { away.delete(b); },
    /** the ones that went to look go home again, out of the way he walks */
    tick(dt: number) { for (const [b, h] of away) if ((h.t -= dt) <= 0) { b.home.x = h.x; b.home.z = h.z; away.delete(b); } },
    /** another failure: is it time for the mark? */
    fails: () => ++failed >= QUIET.markFrom,
    worked() { failed = 0; },
  };
}
