import * as T from 'three';
import { PLAY_STONES } from '../worlds/first-words-play';
import type { DepthView } from '../kit/lens-depth';

// Where a word that falls as letter blocks comes to lie (task SW2's weighing, out of city/play.ts; task SW3: done a slice a frame, so
// no frame waits for it, and weighed against what the lens really sees). Every place on the ground ahead of him, near to far and side
// to side, is weighed as the player will see it: each letter whole in the frame, beside him and not behind him, nothing nearer the
// lens over it, on open ground, clear of the words already lying there. Weights and sizes: PLAY_STONES.place.

/** a thing over the ground, as a ball on the screen: x, y in half-views, d its depth and r its radius (m), w how much it counts */
export interface Over { x: number; y: number; d: number; r: number; w: number }
export interface Lens { vp: T.Matrix4; tx: number; ty: number; at: T.Vector3; feet: { x: number; y: number; d: number } }
export interface Ask {
  n: number; /** the sizes to try (shares of a block's full size): the next one only where the one before has no clean place */ sizes: number[];
  block: number; pitch: number;
  z: T.Vector3; /** the player's own heading (flat, unit) */ fx: number; fz: number;
  lens: Lens; over: Over[]; low: T.Box3[]; folk: [number, number][];
  /** the letters already lying there: where, and half their size once settled */ old: { x: number; z: number; r: number }[];
  page: { x: number; z: number } | null; /** the thumb's stick, and what is written on the screen now (boxes in half-views): letters are not laid under them */ keep: { x0: number; y0: number; x1: number; y1: number }[];
  /** the share of the half view a letter must keep inside */ edge: number;
  walkable: (x: number, z: number) => boolean; /** the ground's answers so far, kept from word to word */ known: Map<number, boolean>; depth: DepthView | null;
}
export interface Place { x: number; z: number; size: number; score: number; clean: boolean }

export function lensOf(cam: T.PerspectiveCamera, z: T.Vector3): Lens {
  const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), ty = 1 / Math.tan(cam.fov * Math.PI / 360);
  return { vp, tx: ty / cam.aspect, ty, at: cam.position.clone(), feet: seen(vp, z.x, z.y, z.z) };
}
/** a point on the screen: x, y in half-views from the middle, d its depth (m) */
export function seen(vp: T.Matrix4, x: number, y: number, q: number) { const e = vp.elements, d = e[3] * x + e[7] * y + e[11] * q + e[15], w = Math.max(.05, d);
  return { x: (e[0] * x + e[4] * y + e[8] * q + e[12]) / w, y: (e[1] * x + e[5] * y + e[9] * q + e[13]) / w, d }; }

/** the letters lying there that a word of `n` letters at `p` would cross on the screen or lie on */
export function crossed(a: Ask, p: Place, o: { x: number; z: number; r: number }[] = a.old): number[] {
  const out: number[] = [], S = a.block * p.size, rx = -a.fz, rz = a.fx, y = a.z.y;
  o.forEach((b, i) => { const s = seen(a.lens.vp, b.x, y + b.r, b.z);
    for (let k = 0; k < a.n; k++) { const c = (k - (a.n - 1) / 2) * a.pitch * p.size, x = p.x + rx * c, z = p.z + rz * c, v = seen(a.lens.vp, x, y + S / 2, z);
      if (Math.hypot(b.x - x, b.z - z) < S / 2 + b.r + .05 || (v.d > .3 && s.d > .3 && Math.abs(v.x - s.x) < (S * .6 / v.d + b.r * 1.2 / s.d) * a.lens.tx && Math.abs(v.y - s.y) < (S * .72 / v.d + b.r * 1.4 / s.d) * a.lens.ty)) { out.push(i); return; } } });
  return out;
}

/** the best place, found a slice at a time: it yields whenever `spent()` says this frame's share is used up */
export function* findPlace(a: Ask, spent: () => boolean): Generator<void, Place, void> {
  const P = PLAY_STONES.place, known = a.known, { fx, fz, z, n } = a, rx = -fz, rz = fx, { vp, tx, ty, feet, at } = a.lens, e = vp.elements;
  const zw = P.body * tx / Math.max(.3, feet.d), low = a.low.filter(b => Math.hypot((b.min.x + b.max.x) / 2 - z.x, (b.min.z + b.max.z) / 2 - z.z) < P.far + 4);
  // (the ground's answers, kept by the fifth of a metre: neighbouring places ask for the same spots)
  const free = (x: number, q: number) => { const k = Math.round(x * 5) * 4096 + Math.round(q * 5); let v = known.get(k); if (v === undefined) { v = a.walkable(x, q); known.set(k, v); } return v; };
  const old = a.old.map(b => ({ ...b, ...(s => ({ sx: s.x, sy: s.y, sd: s.d }))(seen(vp, b.x, z.y + b.r, b.z)) }));
  let best: Place | null = null;
  for (const size of a.sizes) {
    const S = a.block * size, pitch = a.pitch * size, span = (n - 1) * pitch + S, floor: number = best ? best.score + P.gain : -1e9;
    // first what is seen of the word from each place (arithmetic only), then, from the best of them down, what lies over it and
    // the ground under it
    const cs: { x: number; z: number; s: number; whole: boolean }[] = []; let turn = 0;
    for (let f = P.near; f <= P.far; f += P.step * 1.25) for (let c = -P.across; c <= P.across; c += P.step) {
      if ((++turn & 31) === 0 && spent()) yield;
      const cx = z.x + fx * f + rx * c, cz = z.z + fz * f + rz * c; let s = -f * P.w.far - Math.max(0, Math.abs(c) - span / 2 - .8) * P.w.aside, whole = true;
      for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * pitch, x = cx + rx * k, q = cz + rz * k, y = z.y + S / 2;
        const d = e[3] * x + e[7] * y + e[11] * q + e[15]; if (d < .4) { s -= P.w.seen + 1; whole = false; continue; }
        const vx = (e[0] * x + e[4] * y + e[8] * q + e[12]) / d, vy = (e[1] * x + e[5] * y + e[9] * q + e[13]) / d, hw = S * .6 * tx / d, hh = S * .6 * ty / d;
        const cut = Math.max(0, Math.abs(vx) + hw - a.edge) / (hw * 2) + Math.max(0, Math.abs(vy) + hh - a.edge) / (hh * 2);
        if (cut > 0) { s -= Math.min(1, .3 + cut) * P.w.seen; whole = false; }
        if (d > feet.d - .2) { const u = Math.min(vx + hw, feet.x + zw) - Math.max(vx - hw, feet.x - zw); if (u > 0) { s -= Math.min(1, .2 + u / (hw * 2)) * P.w.him; whole = false; } }
        s -= Math.max(0, hh - P.tall) * P.w.tall;
        for (const t of a.keep) if (vx + hw > t.x0 && vx - hw < t.x1 && vy + hh > t.y0 && vy - hh < t.y1) s -= P.w.thumb;
        if (Math.hypot(x - z.x, q - z.z) < P.apart) s -= P.w.him; }
      cs.push({ x: cx, z: cz, s: s + (whole ? P.w.whole : 0), whole });
    }
    cs.sort((p, q) => q.s - p.s); if (spent()) yield;
    let top = floor, pick: typeof cs[number] | null = null;   // (`floor`: only a place better than this is of use)
    for (const c of cs.slice(0, P.tries)) { if (c.s <= top) break;   // (these only take away)
      if (spent()) yield; let s = c.s;
      for (let i = 0; i < n && s > top; i++) { const k = (i - (n - 1) / 2) * pitch, x = c.x + rx * k, q = c.z + rz * k, v = seen(vp, x, z.y + S / 2, q), hw = S * .6 * tx / Math.max(.05, v.d), hh = S * .6 * ty / Math.max(.05, v.d);
        let hid = 0; for (const b of a.over) if (b.w > hid && b.d < v.d - .15 && Math.abs(b.x - v.x) < hw * .85 + b.r * tx / b.d && Math.abs(b.y - v.y) < hh * .85 + b.r * ty / b.d) hid = b.w;
        // (GARDEN's G lay behind the gate's vine-covered post) what the lens sees nearer than the letter, over any part of it
        if (a.depth && hid < 1 && v.d > .4) { let m = 0; for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) if (a.depth.at(v.x + u * hw, v.y + w * hh * .75) < v.d - S * .5) m++; /* (S * .5: its own front face) */ if (m) hid = Math.max(hid, Math.min(1, .3 + m / 5)); }
        s -= hid * P.w.over;
        // (LANTERN cut across BRIDGE, DOLPHIN lay on that row) a word lies clear of the words before it, on the ground and to the eye
        if (old.some(b => Math.hypot(b.x - x, b.z - q) < S / 2 + b.r + .12 || (b.sd > .3 && Math.abs(b.sx - v.x) < hw + b.r * 1.2 * tx / b.sd && Math.abs(b.sy - v.y) < hh * 1.25 + b.r * 1.5 * ty / b.sd /* (a block is seen from above: its top stands over its face) */))) s -= P.w.old;
        if (!(free(x, q) && free(x + fx * .35, q + fz * .35) && free(x - fx * .35, q - fz * .35))) s -= P.w.ground;
        // (s0: DOLPHIN's feet behind the round stone bed) a bed, a bench or a wall standing just before it toward the lens
        const lx = at.x - x, lz = at.z - q, ll = Math.hypot(lx, lz) || 1; for (const b of P.before) if (b < ll && !free(x + lx / ll * b, q + lz / ll * b)) { s -= P.w.ground / 2; break; }
        if (low.some(b => x > b.min.x - S / 2 && x < b.max.x + S / 2 && q > b.min.z - S / 2 && q < b.max.z + S / 2)) s -= P.w.ground;
        if (a.page && Math.hypot(x - a.page.x, q - a.page.z) < .7) s -= P.w.ground * 1.5;
        if (a.folk.some(p => Math.hypot(p[0] - x, p[1] - q) < .55)) s -= P.w.ground; }
      if (s > top) { top = s; pick = c; } }
    if (pick) best = { x: pick.x, z: pick.z, size, score: top, clean: pick.whole && pick.s - top < 1 };
    else if (!best) best = { x: cs[0].x, z: cs[0].z, size, score: cs[0].s, clean: false };
    if (best.clean) break;
  }
  return best!;
}
