import * as T from 'three';

// Code-built garments and small props for kit bodies (kit/body-kit.ts): each is skinned rigidly to one bone of the
// shared humanoid skeleton and merged into the person's one geometry (no extra draws). They find the body's surfaces
// from the assembled geometry itself (its front at a height, its head's front), so they sit on any kit look.
// Colours may go above 1 (a line of light that glows under the people's self-light). Game-agnostic: the game picks
// which extras each look wears and their colours (data).

export type Extra =
  | { kind: 'seam'; color: string; glow?: number; from?: number; to?: number }          // a thin line of light down the front
  | { kind: 'glyph'; color: string; glow?: number; side?: number }                       // a small sign of light at the collarbone
  | { kind: 'ring'; color: string; glow?: number; r?: number }                           // a ring worn over the head (shade-ring)
  | { kind: 'cape'; color: string; accent: string; span?: number; drop?: number }        // two light wing panels from the shoulders
  | { kind: 'fork'; color: string }                                                     // a speaking-fork in the right hand
  | { kind: 'scarf'; color: string; accent?: string }                                    // a scarf round the neck, its end hanging
  | { kind: 'cord'; color: string; glow?: number }                                       // a cord of light on the left wrist
  | { kind: 'lenses'; color: string }                                                    // round rimmed lenses over the eyes
  | { kind: 'moss'; color: string; accent?: string; n?: number }                         // moss and small leaves on shoulders and head
  | { kind: 'sash'; color: string }                                                      // a sash round the waist
  | { kind: 'beard'; color: string; length?: number }                                    // a long braided beard
  | { kind: 'moustache'; color: string }
  | { kind: 'earrings'; color: string }
  | { kind: 'flower'; color: string; accent: string };                                   // a trailing flower at the left cuff

interface Ctx { order: string[]; body: T.BufferGeometry; front: number; out: T.BufferGeometry[] }

const C = new T.Color();
/** an indexed geometry with position, normal, colour (may exceed 1) and rigid skinning to `bone` */
function part(ctx: Ctx, g: T.BufferGeometry, bone: string, color: string, glow = 1) {
  const n = g.getAttribute('position').count, bi = Math.max(0, ctx.order.indexOf(bone));
  if (!g.index) { const idx: number[] = []; for (let i = 0; i < n; i++) idx.push(i); g.setIndex(idx); }
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  C.set(color).multiplyScalar(glow);
  const col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; si[i * 4] = bi; sw[i * 4] = 1; }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  ctx.out.push(g);
}
const place = (g: T.BufferGeometry, p: T.Vector3 | [number, number, number], e: [number, number, number] = [0, 0, 0], s: number | [number, number, number] = 1) =>
  g.applyMatrix4(new T.Matrix4().compose(Array.isArray(p) ? new T.Vector3(...p) : p, new T.Quaternion().setFromEuler(new T.Euler(...e)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s)));

/** the body's outermost front (z * front) at height y within |x| < half (or `fallback`) */
function frontAt(ctx: Ctx, y: number, half = .05, dy = .025, fallback = .12, x0 = 0) {
  const P = ctx.body.getAttribute('position'); let best = -1e9;
  for (let i = 0; i < P.count; i++) { if (Math.abs(P.getY(i) - y) > dy || Math.abs(P.getX(i) - x0) > half) continue; const z = P.getZ(i) * ctx.front; if (z > best) best = z; }
  return best > -1e8 ? best : fallback;
}
/** the body's widest half-width at height y (its shoulders, its head) */
function sideAt(ctx: Ctx, y: number, dy = .03, fallback = .2) {
  const P = ctx.body.getAttribute('position'); let best = 0;
  for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < dy && Math.abs(P.getZ(i)) < .2) best = Math.max(best, Math.abs(P.getX(i)));
  return best || fallback;
}
const boneFor = (y: number) => y > 1.42 ? 'Neck' : y > 1.17 ? 'Chest' : y > 1.02 ? 'Spine' : 'Hips';

/** build the extras for a body (its assembled geometry, in bind pose) and return them, ready to merge with it.
 *  `parts`: the look's part ranges (assembleLook's userData.parts), to tell which way the face looks. */
export function buildExtras(body: T.BufferGeometry, order: string[], extras: Extra[]): T.BufferGeometry[] {
  const ranges = body.userData.parts as Record<string, [number, number]> | undefined;
  let front = 1; const eyes = ranges?.['face.eyes'];
  let eyeY = 1.675, eyeX = .042;
  if (eyes) { const P = body.getAttribute('position'); let z = 0, y = 0, x = 0; for (let i = eyes[0]; i < eyes[0] + eyes[1]; i++) { z += P.getZ(i); y += P.getY(i); x += Math.abs(P.getX(i)); } front = z >= 0 ? 1 : -1; if (eyes[1]) { eyeY = y / eyes[1]; eyeX = Math.max(.03, x / eyes[1]); } }
  const ctx: Ctx = { order, body, front, out: [] }, F = front;
  for (const x of extras) {
    if (x.kind === 'seam') {
      // a ribbon a hair in front of the clothes, from the collarbone down the front, following the body's front
      const y0 = x.from ?? 1.39, y1 = x.to ?? .98, steps = 12, w = .011, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= steps; i++) { const y = y0 + (y1 - y0) * i / steps, z = (frontAt(ctx, y, .045) + .011) * F; pos.push(-w, y, z, w, y, z); }
      for (let i = 0; i < steps; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      // each stretch skinned to the bone over it
      for (let i = 0; i < steps; i++) { const g = new T.BufferGeometry(), sub = pos.slice(i * 6, i * 6 + 12); g.setAttribute('position', new T.Float32BufferAttribute(sub, 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); part(ctx, g, boneFor((sub[1] + sub[7]) / 2), x.color, x.glow ?? 2.4); }
      void idx;
    } else if (x.kind === 'glyph') {
      const s = x.side ?? -1, y = 1.375, xx = s * .075, z = (frontAt(ctx, y, .03, .025, .12, xx) + .007) * F;
      const g = new T.CircleGeometry(.024, 6); if (F < 0) g.rotateY(Math.PI); place(g, [xx, y, z]); part(ctx, g, 'Chest', x.color, x.glow ?? 2.6);
      const g2 = new T.RingGeometry(.03, .036, 6); if (F < 0) g2.rotateY(Math.PI); place(g2, [xx, y, z]); part(ctx, g2, 'Chest', x.color, (x.glow ?? 2.6) * .8);
    } else if (x.kind === 'ring') {
      const g = new T.TorusGeometry(x.r ?? .2, .011, 5, 28); place(g, [0, 1.9, 0], [Math.PI / 2 - .12 * F, 0, 0]); part(ctx, g, 'Head', x.color, x.glow ?? 1.8);
    } else if (x.kind === 'cape') {
      // two panels hung from the shoulders, swept back and out like folded wings, cut in feather steps at the hem
      const span = x.span ?? .42, drop = x.drop ?? .62, sh = sideAt(ctx, 1.4, .03, .2);
      for (const s of [-1, 1]) {
        const pos: number[] = [], cols: number[] = [], idx: number[] = [], cols0 = new T.Color(x.color), cols1 = new T.Color(x.accent);
        const rows = 5, colsN = 4;
        for (let r = 0; r <= rows; r++) for (let c = 0; c <= colsN; c++) {
          const v = r / rows, u = c / colsN, hem = .08 * Math.sin(u * Math.PI * 3) * v;
          const px = s * (.07 + u * (sh - .02 + span * v)), py = 1.42 - v * (drop + .12 * u) + hem, pz = -F * (.12 + .05 * v + .04 * u * v);
          pos.push(px, py, pz); const cc = cols0.clone().lerp(cols1, v * .7 + u * .3); cols.push(cc.r, cc.g, cc.b);
        }
        for (let r = 0; r < rows; r++) for (let c = 0; c < colsN; c++) { const a = r * (colsN + 1) + c, b = a + colsN + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        // two sheets a few millimetres apart, facing out both ways (the people's material draws one side)
        for (const back of [false, true]) {
          const g = new T.BufferGeometry(), pp = pos.slice(); if (back) for (let i = 2; i < pp.length; i += 3) pp[i] += F * .004;
          g.setAttribute('position', new T.Float32BufferAttribute(pp, 3));
          const ii = back ? idx.slice() : idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]]);
          g.setIndex(ii); g.computeVertexNormals();
          part(ctx, g, 'Chest', '#ffffff'); const col = g.getAttribute('color') as T.BufferAttribute; for (let i = 0; i < col.count; i++) col.setXYZ(i, cols[i * 3] * 1.15, cols[i * 3 + 1] * 1.15, cols[i * 3 + 2] * 1.15);
        }
      }
    } else if (x.kind === 'fork') {
      // the stem held in the hand, two long tines above it, a small ball at the foot
      const hx = .28, hy = .86, z = .03 * F;
      part(ctx, place(new T.CylinderGeometry(.011, .011, .2, 6), [hx, hy + .02, z]), 'HandR', x.color);
      part(ctx, place(new T.SphereGeometry(.02, 8, 6), [hx, hy - .09, z]), 'HandR', x.color);
      part(ctx, place(new T.TorusGeometry(.03, .008, 5, 10, Math.PI), [hx, hy + .12, z], [Math.PI, 0, 0]), 'HandR', x.color);
      for (const s of [-1, 1]) part(ctx, place(new T.BoxGeometry(.012, .26, .012), [hx + s * .03, hy + .25, z]), 'HandR', x.color);
    } else if (x.kind === 'scarf') {
      const fz = frontAt(ctx, 1.44, .06, .03, .09);
      part(ctx, place(new T.TorusGeometry(Math.max(.075, fz * .95), .028, 6, 16), [0, 1.43, 0], [Math.PI / 2, 0, 0], [1, 1, 1]), 'Chest', x.color);
      const tail = new T.BoxGeometry(.07, .34, .018); place(tail, [-.06, 1.27, (fz + .03) * F], [.08 * F, 0, .12]); part(ctx, tail, 'Chest', x.accent ?? x.color);
    } else if (x.kind === 'cord') {
      part(ctx, place(new T.TorusGeometry(.043, .009, 5, 14), [-.266, .95, .005], [Math.PI / 2, 0, .08]), 'LowerArmL', x.color, x.glow ?? 2.6);
    } else if (x.kind === 'lenses') {
      const fz = frontAt(ctx, eyeY, .09, .02, .11);
      for (const s of [-1, 1]) part(ctx, place(new T.TorusGeometry(.032, .006, 5, 14), [s * eyeX, eyeY, (fz + .006) * F]), 'Head', x.color);
      part(ctx, place(new T.BoxGeometry(Math.max(.01, eyeX * 2 - .064), .006, .006), [0, eyeY + .004, (fz + .007) * F]), 'Head', x.color);
    } else if (x.kind === 'moss') {
      let s = 7; const rr = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const sh = sideAt(ctx, 1.4, .03, .2);
      for (let i = 0; i < (x.n ?? 9); i++) {
        const onHead = i % 3 === 2, side = rr() < .5 ? -1 : 1;
        const p: [number, number, number] = onHead ? [(rr() - .5) * .14, 1.72 + rr() * .03, (rr() - .5) * .1] : [side * (sh * (.5 + rr() * .45)), 1.43 + rr() * .02, (rr() - .5) * .1];
        part(ctx, place(new T.IcosahedronGeometry(.035 + rr() * .025, 0), p, [rr() * 3, rr() * 3, 0], [1, .55, 1]), onHead ? 'Head' : 'Chest', i % 4 === 0 && x.accent ? x.accent : x.color);
      }
    } else if (x.kind === 'sash') {
      const fz = frontAt(ctx, 1.02, .1, .03, .14), sw = sideAt(ctx, 1.02, .03, .16);
      part(ctx, place(new T.TorusGeometry(1, .035, 5, 18), [0, 1.02, 0], [Math.PI / 2 + .1, 0, 0], [sw + .015, fz + .015, 1.3]), 'Hips', x.color);
      part(ctx, place(new T.BoxGeometry(.06, .26, .015), [.07, .88, (fz + .02) * F], [0, 0, -.15]), 'Hips', x.color);
    } else if (x.kind === 'beard') {
      const fz = frontAt(ctx, 1.58, .05, .025, .1), len = x.length ?? .32;
      // a braid: beads of hair narrowing down from the chin
      for (let i = 0; i < 6; i++) { const t = i / 5, r = .05 * (1 - t * .6); part(ctx, place(new T.SphereGeometry(r, 8, 6), [0, 1.565 - t * len, (fz + .005 - t * .02) * F], [0, 0, 0], [1, 1.25, .8]), t < .3 ? 'Head' : 'Neck', x.color); }
    } else if (x.kind === 'moustache') {
      const fz = frontAt(ctx, 1.6, .05, .02, .11);
      for (const s of [-1, 1]) part(ctx, place(new T.CapsuleGeometry(.012, .05, 3, 6), [s * .03, 1.595, (fz + .004) * F], [0, 0, s * 1.2]), 'Head', x.color);
    } else if (x.kind === 'earrings') {
      const hw = sideAt(ctx, 1.62, .02, .1);
      for (const s of [-1, 1]) part(ctx, place(new T.TorusGeometry(.017, .004, 4, 12), [s * (hw + .003), 1.585, 0], [0, Math.PI / 2, 0]), 'Head', x.color, 1.3);
    } else if (x.kind === 'flower') {
      const base: [number, number, number] = [-.27, .93, .04 * F];
      part(ctx, place(new T.CylinderGeometry(.004, .004, .16, 4), [base[0] - .01, base[1] - .07, base[2]], [0, 0, .2]), 'LowerArmL', x.accent);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; part(ctx, place(new T.SphereGeometry(.013, 6, 4), [base[0] + Math.cos(a) * .018, base[1] - .15, base[2] + Math.sin(a) * .018]), 'LowerArmL', x.color); }
    }
  }
  return ctx.out;
}

/** a kite flown on a line from a hand: the kite (a light frame with a coloured sail and a tail of ribbons) and its line,
 *  drawn as one mesh and one line; `tick(hand, kiteAt, t)` puts them where they belong (in the parent's space) */
export function flyingKite(sail: string[], frame: string) {
  const g = new T.BufferGeometry(), pos: number[] = [], col: number[] = [], add = (a: number[], c: string) => { pos.push(...a); C.set(c); for (let i = 0; i < a.length / 3; i++) col.push(C.r, C.g, C.b); };
  // a diamond of four facets, each a sail colour
  const top = [0, .55, 0], bot = [0, -.75, 0], l = [-.45, 0, .04], r = [.45, 0, .04], m = [0, 0, -.06];
  add([...top, ...l, ...m], sail[0]); add([...top, ...m, ...r], sail[1 % sail.length]); add([...l, ...bot, ...m], sail[2 % sail.length]); add([...m, ...bot, ...r], sail[3 % sail.length]);
  for (let i = 0; i < 4; i++) { const y = -.75 - i * .22, s = i % 2 ? .08 : -.08; add([0, y, 0, s, y - .12, 0, -s * .3, y - .2, 0], sail[i % sail.length]); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const kite = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); kite.castShadow = false;
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9 * 3), 3));
  const line = new T.Line(lg, new T.LineBasicMaterial({ color: frame, transparent: true, opacity: .7 })); line.frustumCulled = false;
  const group = new T.Group(); group.add(kite, line); group.name = 'kite';
  const P = lg.getAttribute('position') as T.BufferAttribute, v = new T.Vector3();
  return {
    group,
    tick(hand: T.Vector3, at: T.Vector3, t: number) {
      kite.position.copy(at).add(v.set(Math.sin(t * .7) * .35, Math.sin(t * 1.3) * .2, Math.cos(t * .5) * .2));
      kite.lookAt(hand); kite.rotateZ(Math.sin(t * 1.1) * .25);
      // the line sags a little between hand and kite
      for (let i = 0; i < 9; i++) { const u = i / 8; v.lerpVectors(hand, kite.position, u); v.y -= Math.sin(u * Math.PI) * .25; P.setXYZ(i, v.x, v.y, v.z); }
      P.needsUpdate = true;
    },
  };
}
