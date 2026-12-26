import * as T from 'three';
import { faceCue } from './kit/face-rig';
import { naniteSkin } from './kit/nanite-skin';
import { buildNaniteSwarm } from './kit/nanite-swarm';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { poseBase } from './kit/pose-hold';
import { buildCharms } from './kit/peal-bells';
import { quality } from './quality';
import { specularBand } from './kit/kit-pieces';
import { ZIP_PARTS, ZIP_SCULPT_LIGHTS, ZIP_SCULPT_LOOK, ZIP_SCULPT_STANCE, type ZipLook, type ZipPart, type ZipSculpt } from './zip/zip-sculpt';
import { ZIP_SCULPT_RING } from './zip/zip-sculpt-ring';

// Zip, rigged. A reusable pattern for every generated character:
//   1. a small humanoid skeleton with canonical bone names (retarget-friendly),
//   2. hard-surface parts skinned to one bone each (robots need no weight painting), or blended along a
//      chain where a part should bend without a hinge (his limbs, his bell, his scarf), merged per material
//      into a few SkinnedMeshes,
//   3. an animation set: procedural fallback clips (idle / walk / jog / wave /
//      cheer) that library clips (e.g. Quaternius UAL, CC0) can replace by name,
//   4. procedural secondary motion (head fins, scarf, blink, look-at) layered on top.
// Front is -Z, up is +Y, feet on y = 0, arms down in the rest pose.
//
// The body is his v15 home form (task P1-Z, docs/WORLD-BIBLE.md §4; head fins: option 3 of the 10 Dec concept sheet,
// Desmic 11 Dec): a pearl bell of a torso, short (it ends at the hips) with a clean rim and a mouth lit from inside;
// a rounded head floating 3 cm over it on a teal glow; a dark glass face with eyes of light that change shape; two
// short fins at the temples, the left folded at 60% of its length by 35°, always; tapered limbs without joints that
// float off the body across thin glowing gaps; an orange scarf (Mira's) knotted at the left. Original design.

/** his shell's paint (vertex colours, before the game's light; P1-Z3 tuned them by sampling the screen) */
const ZIP_PAINT: ZipLook = { pearl: '#ddc9bf', rose: '#cf9d94', crest: '#e8d9cf', limbTip: '#7fd9cf', roseBell: .9, roseLimb: .3, base: '#ffffff', shade: [.15, .06, .065], sunSat: .4, sunK: .68,
  band: { k: .35, at: .955, soft: .012, color: '#fff3e2' }, normalScale: null };
/** He stands 1.05 m (bible §4; 1.05 in his idle, 1.06 at rest). The skeleton and every clip are authored at 1.75
 *  units, so the root is scaled. The parts below are written in design metres (0.6 of a unit each) and scaled into the
 *  skeleton's units; the root's scale then draws the whole at his size. */
export const ZIP_SCALE = .705;
const MU = 1 / .6, K = ZIP_SCALE / .6;
/** where his parts are, metres above his feet (for whatever frames him, speaks from him or lights his chest) */
/** ?zip=old: the figure before the v15 home form (src/zip/zip-rig-old.ts), 1.75 m to his head's top */
export const ZIP_OLD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('zip') === 'old';
export const ZIP_FORM: { height: number; headTop: number; head: number; chest: number; /** (task ZP1, G-WORDS-1) the ring he wears, where the body in use says it (zip/zip-v3.ts) */ ring?: number; /** (task ZP1, G-WORDS-1) how far his pose has carried it from where it is as he stands (m, in the world) */ ringGone?: (out: T.Vector3) => T.Vector3 } = ZIP_OLD ? { height: 1.99, headTop: 1.75, head: 1.53, chest: 1.05 }
  : { height: 1.05, headTop: +(.903 * K).toFixed(3), head: +(.77 * K).toFixed(3), chest: +(.46 * K).toFixed(3) };
/** his body from the sculpted parts file (src/zip/zip-sculpt.ts; task P1-Z4), if it loads: the default since 12 Dec (the
 *  owner chose it once its head was cleaned). `?zip=code` gives the code-built Zip, which the low tier also keeps (main.ts)
 *  and which anything falls back to when the parts file does not load. `?zip=sculpt` still asks for the sculpt by name. */
export const ZIP_SCULPT = !ZIP_OLD && typeof location !== 'undefined' && new URLSearchParams(location.search).get('zip') !== 'code';
/** the sculpt's form, from its parts (metres above his feet): set once they have loaded, before anything reads it */
export function useSculptForm(S: ZipSculpt) {
  const p = S.info.parts; Object.assign(ZIP_FORM, { height: S.info.height, headTop: p.head.max[1], head: p.visor.centre[1], chest: ZIP_SCULPT_RING.centre[1] });
}

export type BoneName =
  | 'Hips' | 'Spine' | 'Chest' | 'Neck' | 'Head' | 'EarL' | 'EarR'
  | 'UpperArmL' | 'LowerArmL' | 'HandL' | 'UpperArmR' | 'LowerArmR' | 'HandR'
  | 'UpperLegL' | 'LowerLegL' | 'FootL' | 'UpperLegR' | 'LowerLegR' | 'FootR'
  | 'Scarf1' | 'Scarf2' | 'Scarf3' | 'EarL2' | 'EarR2';

// ---------------------------------------------------------------- the shapes his bones follow (metres)
/** the bell's outer profile [radius, height], lip to crown (supervisor's review, 11 Dec): a handbell, not a dress. One
 *  domed crown with no shoulders, a convex body swelling to its widest at the hips, then a short crisp outward lip.
 *  About 1.2 head heights tall; his legs (30% of his height) stand under it, vanishing into its lit mouth. */
const BELL: [number, number][] = [[.1595, .2865], [.1705, .2875], [.171, .292], [.1665, .2975], [.1585, .306], [.1585, .33], [.157, .36], [.152, .39], [.144, .42],
  [.133, .45], [.119, .48], [.102, .51], [.082, .54], [.06, .565], [.037, .585], [.016, .6], [0, .605]];
const BELL_Z = .9;   // a touch shallower front to back
function bellR(y: number) {
  if (y <= BELL[0][1]) return BELL[0][0];
  for (let i = 1; i < BELL.length; i++) if (y <= BELL[i][1]) { const [r0, y0] = BELL[i - 1], [r1, y1] = BELL[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); }
  return 0;
}
/** the scarf's tail, s 0 (the knot, at the left of the neck gap) … 1 (its end, mid-back): over his left shoulder and
 *  down his back-left, hanging a little off him so it reads in his outline */
const TAIL = new T.CatmullRomCurve3([[-.062, .588, -.036], [-.08, .582, .008], [-.088, .562, .056], [-.095, .525, .1], [-.106, .478, .137], [-.12, .43, .163], [-.132, .375, .18], [-.14, .33, .186]].map(([x, y, z]) => new T.Vector3(x, y, z)));
function scarfAt(s: number, out = 0) {
  const p = TAIL.getPoint(Math.min(1, Math.max(0, s)));
  return out ? p.add(new T.Vector3(p.x, 0, p.z).normalize().multiplyScalar(out)) : p;
}
/** the head: a soft capsule 30 cm wide, a little wider than tall, its bottom 3 cm over the bell's crown */
const HEAD_C = new T.Vector3(0, .77, .005), HEAD_R = new T.Vector3(.15, .133, .143);
/** where each fin leaves the head (a centimetre off the temple: it floats there on a bead of light) */
const finRoot = (side: number) => new T.Vector3(side * .146, .8, .035);
/** (P1-Z5, Desmic 12 Dec: "a bit longer, more like rabbit ears, and expressive") his ears, for both Zips: lengths are for a
 *  head `head` wide and scale with his own head's width. A long leaf, widest at `widestAt` of its length, a rounded tip,
 *  cupped (`cup`: the edges come forward by this share of the half-width), pearl outside and teal-lit inside. At rest they
 *  stand up and a little apart (`out` from vertical, `back`, degrees), the inside turned `yaw` degrees outward, their
 *  roots `rootAt` degrees from the top of the head and sunk `sink` into it; each bends at `bend` of its length (a second
 *  bone, EarL2 / EarR2). Both the same shape (mirrored), no fixed bend. `sculpt`: the sculpted Zip's ears, 'stretch' (its
 *  own fin parts stretched along their axis to this length) or 'generated' (these, as the code-built Zip's). */
export const ZIP_EAR = { length: .24, head: .30, width: .085, widestAt: .33, root: .34, cup: .35, thick: .007, out: 17, back: 5, yaw: 20,
  rootAt: 38, sink: .006, bend: .55, rows: 14, cols: 7, sculpt: 'generated' as 'stretch' | 'generated' };
/** where each ear leaves a head (centre c, half-sizes r; side -1 his left), its direction at rest, and its inside's normal */
function earFrame(side: number, c: T.Vector3, r: T.Vector3) {
  const E = ZIP_EAR, a = E.rootAt * Math.PI / 180, o = E.out * Math.PI / 180, b = E.back * Math.PI / 180, yw = E.yaw * Math.PI / 180;
  const nrm = new T.Vector3(side * Math.sin(a) / r.x, Math.cos(a) / r.y, 0).normalize();
  const root = new T.Vector3(c.x + side * Math.sin(a) * r.x, c.y + Math.cos(a) * r.y, c.z).addScaledVector(nrm, -E.sink * 2 * r.x / E.head);
  const d = new T.Vector3(side * Math.sin(o), Math.cos(o), Math.sin(b)).normalize();
  const n = new T.Vector3(side * Math.sin(yw), 0, -Math.cos(yw)); n.addScaledVector(d, -n.dot(d)).normalize();
  return { root, d, n, L: E.length * 2 * r.x / E.head };
}
const EAR_CODE = [-1, 1].map(side => earFrame(side, HEAD_C, HEAD_R));

// Rest positions in model space (the skeleton's units). Zip faces -Z, so its left side is -X.
const m3 = (p: T.Vector3) => [p.x * MU, p.y * MU, p.z * MU] as [number, number, number];
const JOINTS: Record<BoneName, [number, number, number, BoneName | null]> = {
  Hips: [0, .74, 0, null], Spine: [0, .88, 0, 'Hips'], Chest: [0, 1.04, 0, 'Spine'],
  Neck: [0, 1.24, 0, 'Chest'], Head: [0, 1.36, 0, 'Neck'],
  // (no clip moves the fins or the scarf: their joints sit where the parts leave the body, so they swing from there)
  EarL: [...m3(EAR_CODE[0].root), 'Head'], EarR: [...m3(EAR_CODE[1].root), 'Head'],
  UpperArmL: [-.235, 1.16, 0, 'Chest'], LowerArmL: [-.29, .90, .015, 'UpperArmL'], HandL: [-.28, .70, -.005, 'LowerArmL'],
  UpperArmR: [.235, 1.16, 0, 'Chest'], LowerArmR: [.29, .90, .015, 'UpperArmR'], HandR: [.28, .70, -.005, 'LowerArmR'],
  UpperLegL: [-.10, .68, 0, 'Hips'], LowerLegL: [-.12, .40, .005, 'UpperLegL'], FootL: [-.14, .11, 0, 'LowerLegL'],
  UpperLegR: [.10, .68, 0, 'Hips'], LowerLegR: [.12, .40, .005, 'UpperLegR'], FootR: [.14, .11, 0, 'LowerLegR'],
  Scarf1: [...m3(scarfAt(0)), 'Chest'], Scarf2: [...m3(scarfAt(.35)), 'Scarf1'], Scarf3: [...m3(scarfAt(.65)), 'Scarf2'],
  // (P1-Z5) each ear's bend, part-way up
  EarL2: [...m3(EAR_CODE[0].root.clone().addScaledVector(EAR_CODE[0].d, EAR_CODE[0].L * ZIP_EAR.bend)), 'EarL'], EarR2: [...m3(EAR_CODE[1].root.clone().addScaledVector(EAR_CODE[1].d, EAR_CODE[1].L * ZIP_EAR.bend)), 'EarR'],
};
const ORDER = Object.keys(JOINTS) as BoneName[];

/** (task P1-Z4) the sculpted parts as a source for the same rig: their geometry in design metres (the code-built
 *  parts' units: the root's scale then draws them at their own size), and everything the rig places on them, worked out
 *  from the meshes and the parts file's JSON (no typed-in places):
 *  - Hips on the centre line at the legs' tops (inside the bell); Chest at the chest ring's height (the ring and the
 *    shell round it ride the chest); Spine halfway; Neck at the bell's top; Head at the head's lowest point.
 *  - UpperLeg where each leg enters the bell (its cross-section's centre at the rim's height); LowerLeg and Foot at the
 *    code-built rig's knee and ankle heights as shares of its own rim's (0.84 and 0.23), so the clips bend the visible leg
 *    as they bend his (a knee halfway down read as a kick in the jog).
 *  - UpperArm at each arm's top (the shoulder, where it begins), LowerArm and Hand at 50% and 85% of its length.
 *  - EarL / EarR at each fin's inner end (its points nearest the head's centre).
 *  - Scarf1 / 2 / 3 at 0, 35% and 65% along the tail's centre line from its top (the knot), as the code-built chain. */
function sculptFrame(S: ZipSculpt) {
  const D = 1 / K, cm = .01 * D, g = {} as Record<ZipPart, T.BufferGeometry>, P = {} as Record<ZipPart, T.Vector3[]>;
  const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  for (const n of ZIP_PARTS) { g[n] = S.parts[n].clone().scale(D, D, D); const A = g[n].getAttribute('position'); P[n] = []; for (let i = 0; i < A.count; i++) P[n].push(new T.Vector3().fromBufferAttribute(A, i)); }
  const mouth = S.mouth.clone().scale(D, D, D);
  /** (P1-Z5) each fin's inner faces (lit; the parts file's `zipFinInner`), as drawn */
  const finInner = (['earL', 'earR'] as const).map(n => S.lit.zipFinInner[n]?.clone().scale(D, D, D) ?? null);
  const mean = (a: T.Vector3[]) => a.reduce((s, p) => s.add(p), new T.Vector3()).divideScalar(Math.max(1, a.length));
  /** a part's ends by height: the mean of its points within a centimetre of its top and of its bottom */
  const ends = (A: T.Vector3[]) => { let lo = 1e9, hi = -1e9; for (const p of A) { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); } return { top: mean(A.filter(p => p.y > hi - cm)), bot: mean(A.filter(p => p.y < lo + cm)), lo, hi }; };
  /** where a point is from a (0) to b (1), by projection */
  const share = (a: T.Vector3, b: T.Vector3) => { const d = b.clone().sub(a), L2 = d.lengthSq(); return (p: T.Vector3) => p.clone().sub(a).dot(d) / L2; };
  /** the mean of the points within e of a place, e widened until there are enough of them (the meshes are sparse in places) */
  const pick = (A: T.Vector3[], d: (p: T.Vector3) => number, e: number) => { let s: T.Vector3[] = []; for (let k = 0; k < 12 && s.length < 8; k++, e *= 1.5) s = A.filter(p => d(p) < e); return s; };
  const near = (A: T.Vector3[], d: (p: T.Vector3) => number, e: number) => mean(pick(A, d, e));
  const slice = (A: T.Vector3[], a: T.Vector3, b: T.Vector3, t: number) => { const f = share(a, b); return near(A, p => Math.abs(f(p) - t), .03); };
  const level = (A: T.Vector3[], y: number, e = .5 * cm) => near(A, p => Math.abs(p.y - y), e);
  const rim = S.info.bell_rim_y * D, bell = ends(P.bell), head = ends(P.head), wrap = ends(P.scarfWrap);
  let mouthTop = -1e9; { const A = mouth.getAttribute('position'); for (let i = 0; i < A.count; i++) mouthTop = Math.max(mouthTop, A.getY(i)); }
  /** the code-built knee and ankle as shares of its rim's height */
  const KNEE = JOINTS.LowerLegL[1] / MU / BELL[0][1], ANKLE = JOINTS.FootL[1] / MU / BELL[0][1];
  const R = ZIP_SCULPT_RING, ring = { c: v3(R.centre[0], R.centre[1], R.centre[2]).multiplyScalar(D), n: v3(R.normal[0], R.normal[1], R.normal[2]).normalize(), r: R.radius * D, w: R.width * D };
  const legs = [ends(P.legL), ends(P.legR)], arms = [ends(P.armL), ends(P.armR)], legP = [P.legL, P.legR], armP = [P.armL, P.armR], earP = [P.earL, P.earR];
  const hipsY = (legs[0].hi + legs[1].hi) / 2, hc = v3(...S.info.parts.head.centre).multiplyScalar(D);
  const finRoots = earP.map(A => { let d0 = 1e9; for (const p of A) d0 = Math.min(d0, p.distanceTo(hc)); return mean(A.filter(p => p.distanceTo(hc) < d0 + .6 * cm)); });
  const finTips = earP.map(A => { let d1 = 0; for (const p of A) d1 = Math.max(d1, p.distanceTo(hc)); return mean(A.filter(p => p.distanceTo(hc) > d1 - cm)); });
  // the scarf's tail: its centre line from the top (the knot) to its end, and where each of its points is along it
  const tl = ends(P.scarfTail), sOf = (p: T.Vector3) => Math.min(1, Math.max(0, share(tl.top, tl.bot)(p)));
  const cs = [tl.top]; for (let i = 1; i < 8; i++) cs.push(mean(P.scarfTail.filter(p => Math.abs(sOf(p) - i / 8) < 1 / 16))); cs.push(tl.bot);
  const tail = new T.CatmullRomCurve3(cs);
  /** a point on the tail's outside at s (the farthest from his middle), a little proud of the cloth (the Peal's charms) */
  const tailOut = (s: number) => { let best = tail.getPoint(s), far = -1; for (const p of P.scarfTail) if (Math.abs(sOf(p) - s) < .04 && Math.hypot(p.x, p.z) > far) { far = Math.hypot(p.x, p.z); best = p; }
    return best.clone().add(v3(best.x, 0, best.z).normalize().multiplyScalar(.6 * cm)); };
  const J = {} as Record<BoneName, [number, number, number, BoneName | null]>;
  const put = (b: BoneName, p: T.Vector3, parent: BoneName | null) => { J[b] = [p.x * MU, p.y * MU, p.z * MU, parent]; };
  put('Hips', v3(0, hipsY, 0), null); put('Spine', v3(0, (hipsY + ring.c.y) / 2, 0), 'Hips'); put('Chest', v3(0, ring.c.y, 0), 'Spine');
  put('Neck', v3(0, bell.hi, 0), 'Chest'); put('Head', head.bot, 'Neck');
  // (P1-Z5) the ears: generated (ZIP_EAR) on the sculpt's head, or its own fin parts stretched along their axis
  const hb = S.info.parts.head, hcc = v3(...hb.centre).multiplyScalar(D), hr = v3((hb.max[0] - hb.min[0]) / 2, (hb.max[1] - hb.min[1]) / 2, (hb.max[2] - hb.min[2]) / 2).multiplyScalar(D);
  const ears = ZIP_EAR.sculpt === 'generated' ? [-1, 1].map(side => earFrame(side, v3(hcc.x, hb.max[1] * D - hr.y, hcc.z), hr))
    : [0, 1].map(i => { const d = finTips[i].clone().sub(finRoots[i]), L = ZIP_EAR.length * 2 * hr.x / ZIP_EAR.head, k = L / d.length(), n = d.clone().normalize();
      for (const G of [g[i ? 'earR' : 'earL'], finInner[i]]) { if (!G) continue; const A = G.getAttribute('position'), q = new T.Vector3();
        for (let j = 0; j < A.count; j++) { q.fromBufferAttribute(A, j).sub(finRoots[i]); const t = q.dot(n); q.addScaledVector(n, t * (k - 1)).add(finRoots[i]); A.setXYZ(j, q.x, q.y, q.z); } G.computeVertexNormals(); }
      return { root: finRoots[i].clone(), d: n, n: v3(0, 0, -1), L }; });
  put('EarL', ears[0].root, 'Head'); put('EarR', ears[1].root, 'Head');
  put('EarL2', ears[0].root.clone().addScaledVector(ears[0].d, ears[0].L * ZIP_EAR.bend), 'EarL'); put('EarR2', ears[1].root.clone().addScaledVector(ears[1].d, ears[1].L * ZIP_EAR.bend), 'EarR');
  ['L', 'R'].forEach((s, i) => {
    const a = arms[i], A = armP[i], UA = `UpperArm${s}` as BoneName, LA = `LowerArm${s}` as BoneName, UL = `UpperLeg${s}` as BoneName, LL = `LowerLeg${s}` as BoneName;
    put(UA, a.top, 'Chest'); put(LA, slice(A, a.top, a.bot, .5), UA); put(`Hand${s}` as BoneName, slice(A, a.top, a.bot, .85), LA);
    put(UL, level(legP[i], rim), 'Hips'); put(LL, level(legP[i], KNEE * rim), UL); put(`Foot${s}` as BoneName, level(legP[i], ANKLE * rim), LL);
  });
  put('Scarf1', tail.getPoint(0), 'Chest'); put('Scarf2', tail.getPoint(.35), 'Scarf1'); put('Scarf3', tail.getPoint(.65), 'Scarf2');
  // the face: the visor's box, and its surface (a point on its front at x, y, lifted along its normal)
  g.visor.computeBoundingBox(); const vb = g.visor.boundingBox!, visor = { c: vb.getCenter(new T.Vector3()), w: vb.max.x - vb.min.x, h: vb.max.y - vb.min.y };
  const ray = new T.Raycaster(), vm = new T.Mesh(g.visor, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  // (the normal is the surface's smooth one, from the visor's vertex normals: a face's own normal folded the thin eye strips)
  const VN = g.visor.getAttribute('normal'), tri = new T.Triangle(), bc = new T.Vector3(), na = new T.Vector3(), nb = new T.Vector3(), nc = new T.Vector3();
  const surf = (x: number, y: number, lift: number) => { ray.set(v3(x, y, vb.min.z - 1), v3(0, 0, 1)); const h = ray.intersectObject(vm)[0];
    if (!h || !h.face) return v3(x, y, vb.min.z - lift); const { a, b, c } = h.face, A = g.visor.getAttribute('position');
    tri.set(v3(A.getX(a), A.getY(a), A.getZ(a)), v3(A.getX(b), A.getY(b), A.getZ(b)), v3(A.getX(c), A.getY(c), A.getZ(c))); tri.getBarycoord(h.point, bc);
    const n = na.fromBufferAttribute(VN, a).multiplyScalar(bc.x).add(nb.fromBufferAttribute(VN, b).multiplyScalar(bc.y)).add(nc.fromBufferAttribute(VN, c).multiplyScalar(bc.z)).normalize();
    if (n.z > 0) n.negate(); return h.point.clone().addScaledVector(n, lift); };
  // the head where it meets the scarf (the glow between them): its section at the wrap's top
  const hs = pick(P.head, p => Math.abs(p.y - wrap.hi), .4 * cm); let hx = 0, z0 = 1e9, z1 = -1e9; for (const p of hs) { hx = Math.max(hx, Math.abs(p.x)); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  const neck = { y: wrap.hi, rx: hx, rz: (z1 - z0) / 2, cz: (z0 + z1) / 2 };
  // (P1-Z5) the bell's lip: its section a little above the rim's bottom (the teal line runs round it there)
  const lipY = rim + ZIP_SCULPT_LIGHTS.rimLine.above * D, ls = pick(P.bell, p => Math.abs(p.y - lipY), .3 * cm); let lx0 = 1e9, lx1 = -1e9, lz0 = 1e9, lz1 = -1e9;
  for (const p of ls) { lx0 = Math.min(lx0, p.x); lx1 = Math.max(lx1, p.x); lz0 = Math.min(lz0, p.z); lz1 = Math.max(lz1, p.z); }
  const lip = { y: lipY, cx: (lx0 + lx1) / 2, cz: (lz0 + lz1) / 2, rx: (lx1 - lx0) / 2, rz: (lz1 - lz0) / 2 };
  // the bell's half-widths at the ring's height (the dark hollow behind the opened chest fits inside them), its back there
  const bs = pick(P.bell, p => Math.abs(p.y - ring.c.y), cm); let bx = 0, bz = 0, bk = 0; for (const p of bs) { bx = Math.max(bx, Math.abs(p.x)); bz = Math.max(bz, Math.abs(p.z)); bk = Math.max(bk, p.z); }
  const soles = legP.map((A, i) => { const low = A.filter(p => p.y < legs[i].lo + .3 * cm); let h = low[0], t = low[0]; for (const p of low) { if (p.z > h.z) h = p; if (p.z < t.z) t = p; } return [v3(h.x, 0, h.z), v3(t.x, 0, t.z)]; });
  g.bell.computeBoundingBox(); const bw = (g.bell.boundingBox!.max.x - g.bell.boundingBox!.min.x) / 2, hw = (head.hi - head.lo) / 2;
  return {
    g, mouth, finInner, lip, ears, J, rim, mouthTop, ring, hipsY, bell, head, neck, visor, surf, finRoots, finTips, tail, tailOut, sOf, soles,
    /** where each arm comes out from under the scarf's wrap: its section's centre, radius and the arm's direction there */
    armJoin: arms.map((a, i) => { const d = a.bot.clone().sub(a.top).normalize(), y = wrap.lo - .5 * cm;
      const s = pick(armP[i], p => Math.abs(p.y - y), .4 * cm), c = mean(s); let r = 0; for (const p of s) { const q = p.clone().sub(c); r = Math.max(r, q.sub(d.clone().multiplyScalar(q.dot(d))).length()); } return { c, r, d }; }),
    /** the share along a limb from its top (0) to its end (1) */
    armT: arms.map(a => share(a.top, a.bot)), arms, legs,
    /** the right hand (the cage grows here), his back at the chest (the wings), the dark hollow's half-sizes */
    hand: slice(P.armR, arms[1].top, arms[1].bot, .93), back: v3(0, ring.c.y, bk + .004), hollow: v3(bx * .7, .045, bz * .7),
    /** where the motes lift off him at rest, and trail from in fast motion */
    rest: ([['Head', hc.clone().add(v3(hw * .7, hw * .2, hw * .3))], ['Head', hc.clone().add(v3(-hw * .8, -hw * .15, hw * .45))], ['Chest', v3(bx * .7, ring.c.y + 2 * cm, bz * .6)], ['Chest', v3(-bx * .7, ring.c.y - 3 * cm, bz * .7)],
      ['UpperArmR', slice(P.armR, arms[1].top, arms[1].bot, .5)], ['UpperArmL', slice(P.armL, arms[0].top, arms[0].bot, .5)], ['EarR', ears[1].root.clone().addScaledVector(ears[1].d, ears[1].L * .8)], ['EarL', ears[0].root.clone().addScaledVector(ears[0].d, ears[0].L * .8)], ['Hips', v3(bw * .5, rim + 3 * cm, bw * .75)]] as [BoneName, T.Vector3][]),
    trail: ([['HandL', arms[0].bot], ['FootR', legs[1].bot.clone().setY(2 * cm)], ['HandR', arms[1].bot], ['FootL', legs[0].bot.clone().setY(2 * cm)]] as [BoneName, T.Vector3][]),
  };
}

/** (P1-Z5, Desmic 12 Dec: "they are bunny ears and are expressive") each feeling's ear pose, the same for both Zips:
 *  per ear [up (raised at the root, rad), back (swept back), tip (tipped forward and down)], how fast he gets there
 *  (rate, 1/s: a spring's natural frequency) and how soon it settles (settle: its damping ratio, under 1 overshoots);
 *  `alt`: a slow alternating flick (rad, both ears in turn, every ZIP_EARS_ALT s). '' : his usual set. */
export const ZIP_EARS: Record<string, { L: [number, number, number]; R: [number, number, number]; rate: number; settle: number; alt?: number; fold?: [number, number] }> = {
  '': { L: [0, 0, 0], R: [0, 0, 0], rate: 6, settle: .7, fold: [.2, .2] },
  warm: { L: [.05, -.05, 0], R: [.05, -.05, 0], rate: 5, settle: .7, fold: [.1, .1] },
  happy: { L: [.08, -.22, 0], R: [.08, -.22, 0], rate: 9, settle: .55, fold: [-.05, -.05] },
  proud: { L: [.1, .18, 0], R: [.1, .18, 0], rate: 6, settle: .7, fold: [0, 0] },
  curious: { L: [.12, -.15, 0], R: [-.1, -.05, .3], rate: 7, settle: .6, fold: [-.05, -.6] },
  worried: { L: [-.45, .45, 0], R: [-.45, .45, 0], rate: 4, settle: .8, fold: [.35, .35] },
  sad: { L: [-.75, .25, .1], R: [-.75, .25, .1], rate: 2.5, settle: .9, fold: [.6, .6] },
  hurt: { L: [-.7, .4, .1], R: [-.7, .4, .1], rate: 5, settle: .8, fold: [.5, .5] },
  afraid: { L: [-.5, .75, 0], R: [-.5, .75, 0], rate: 12, settle: .6, fold: [.25, .25] },
  shocked: { L: [.15, -.1, 0], R: [.15, -.1, 0], rate: 18, settle: .35, fold: [-.1, -.1] },
  determined: { L: [-.15, .45, 0], R: [-.15, .45, 0], rate: 7, settle: .7, fold: [.4, .4] },
  thinking: { L: [.04, 0, 0], R: [.04, 0, 0], rate: 3, settle: .8, alt: .1, fold: [.2, .2] },
};
export const ZIP_EARS_ALT = 2.6;

export type ZipForm = 'chest' | 'cage' | 'wings' | 'signal';

export interface ZipRig {
  root: T.Group;
  skeleton: T.Skeleton;
  /** (the ears' bends, EarL2 / EarR2, are his alone: ?zip=old has none) */
  bones: Record<Exclude<BoneName, 'EarL2' | 'EarR2'>, T.Bone> & Partial<Record<'EarL2' | 'EarR2', T.Bone>>;
  mixer: T.AnimationMixer;
  actions: Record<string, T.AnimationAction>;
  update(dt: number, speed: number, reduced: boolean): void;
  wave(): void;
  cheer(): void;
  lookAt(world: T.Vector3 | null): void;
  /** what he feels (kit/face-rig.ts FEELINGS names, and 'thinking'), until told otherwise; null: his usual face */
  feel(name: string | null): void;
  /** shape-shift (he is nanites): 'chest' opens onto his speech engine, 'cage' turns his right hand
   *  into a cage of light, 'wings' grows wings from his back. Idempotent: call it every frame. */
  shift(form: ZipForm, on: boolean): void;
  /** a flash of his engine's light through the chest (a word or a spark just went in), 0 … 1; fades in ~0.5 s */
  pulse(k?: number): void;
  signalNote?(reply: boolean): void;
  /** how far each form has grown (0 … 1), for tests */
  readonly forms: Record<ZipForm, number>;
  /** the rank of the Peal, kept on him: `n` small lit bells sewn down his scarf; `ring`: the new ones swing */
  charms(n: number, ring?: boolean): void;
  /** the motes' size stays in metres: the drawing height and fov */
  view(heightPx: number, fovDeg: number): void;
  useClips(clips: T.AnimationClip[]): void;
}

export function buildZipRig(S?: ZipSculpt | null): ZipRig {
  const root = new T.Group(); root.name = 'Zip';
  // (task P1-Z4) the sculpted parts, when given: the same rig on other geometry and other rest places
  const SC = S ? sculptFrame(S) : null, J = SC ? SC.J : JOINTS;
  // ---------------------------------------------------------------- skeleton
  const bones = {} as Record<BoneName, T.Bone>;
  for (const n of ORDER) { const b = new T.Bone(); b.name = n; bones[n] = b; }
  for (const n of ORDER) {
    const [x, y, z, parent] = J[n];
    const b = bones[n];
    if (parent) { const [px, py, pz] = J[parent]; b.position.set(x - px, y - py, z - pz); bones[parent].add(b); }
    else { b.position.set(x, y, z); root.add(b); }
  }
  root.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(ORDER.map(n => bones[n]));
  const index = (n: BoneName) => ORDER.indexOf(n);
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  /** a point in metres as he stands, in the skeleton's units */
  const mv = (x: number, y: number, z: number) => new T.Vector3(x * MU, y * MU, z * MU);
  // the Peal's rank on his scarf (task H0): bells sewn down its tail, a little proud of the cloth, knot to end
  const charmAt = (b: BoneName, s: number) => { const [jx, jy, jz] = J[b], p = (SC ? SC.tailOut(s) : scarfAt(s, .012)).multiplyScalar(MU); return { parent: bones[b], at: p.sub(v(jx, jy, jz)) }; };
  const charms = buildCharms([charmAt('Scarf1', .14), charmAt('Scarf1', .25), charmAt('Scarf2', .37), charmAt('Scarf2', .47), charmAt('Scarf2', .57),
    charmAt('Scarf3', .69), charmAt('Scarf3', .8), charmAt('Scarf3', .91)], .16);

  // ---------------------------------------------------------------- materials (Zip's palette, bible §2)
  // Seamless, not bolted: a pearl shell with a faint sheen of colour, a face of deep black glass, graphite where the
  // shell parts (his soles, the porthole), and joints that are light: the pieces are held by fields, not axles.
  // The orange scarf is the one thing on him not made of himself (Mira gave it to him).
  const lo = quality().tier === 'low';
  const seg = (n: number) => Math.max(4, Math.round(n * (lo ? .55 : 1)));   // Low: the same shapes, about half the triangles
  // (Standard, not Physical: lambertize lifts Physical with a sky sheen, which with the game's hero fill blew him out to a
  // white glow from behind; the review asked for a cream that keeps a lit side and a violet shade side. Vertex colours:
  // 1 on the shell, bellbrass as a share of the cream on the lip ring.)
  /** (P1-Z5) his shell's look: the code-built one's, or the sculpt's (zip-sculpt.ts), the same terms */
  const LK = S ? ZIP_SCULPT_LOOK : ZIP_PAINT, BASE = new T.Color(LK.base);
  const pearl = new T.MeshStandardMaterial({ color: LK.base, vertexColors: true, roughness: .35, metalness: .04 });
  // (P1-Z2, supervisor 11 Dec: not white) a warm pearl, painted: rose-warm deepening toward the bell's lower third and
  // toward the limbs' ends (which then fade into teal light), a lighter band along the crown; the shade side goes
  // dusk-violet through the game's light. A stepped specular band glazes it (kit-pieces.ts, as the court's brass).
  const PEARL = new T.Color(LK.pearl), ROSE = new T.Color(LK.rose), CREST = new T.Color(LK.crest);
  const paint = (p: T.Vector3, c: T.Color) => { const y = p.y; c.copy(PEARL);
    if (y > .27 && y < .62 && Math.hypot(p.x, p.z / BELL_Z) < bellR(y) + .014) { c.lerp(ROSE, ss(.47, .3, y) * .9); c.lerp(CREST, ss(.54, .6, y) * .65); }
    else if (y > .62) c.lerp(CREST, ss(.8, .9, y) * .6);
    else c.lerp(ROSE, ss(.52, .46, y) * .3);   // the limbs, rose toward their ends (which then thin into light: the light's limb row)
    return c; };
  pearl.userData.noHeroFill = true;   // (main.ts: the game's hero fill skips him)
  const graphite = new T.MeshPhysicalMaterial({ color: '#1d2838', roughness: .32, metalness: .65, clearcoat: .4, clearcoatRoughness: .3 });
  // (Standard, not Physical: lambertize gives Physical a sky sheen, which turned the glass navy; its reflection is painted
  // into the plate's vertex colours instead, a soft band across the top, as the painted look wants highlights)
  // (its colour is the reflection's, and the vertex colours scale it down to the glass's #05080F elsewhere: the game adds a
  // share of each material's colour to its glow, and a white base lit the plate grey)
  graphite.userData.noHeroFill = true;
  specularBand(pearl as unknown as T.MeshLambertMaterial, LK.band);   // glazed porcelain
  // (P1-Z3) his shade side is a dusk rose-violet, never the scene's neutral grey: a glow that grows as he turns from the sun
  { const U = { uZipShade: { value: new T.Vector3(...LK.shade) } }, prev = pearl.onBeforeCompile.bind(pearl), key = pearl.customProgramCacheKey.bind(pearl);
    pearl.onBeforeCompile = (sh, r) => { prev(sh, r); Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform vec3 uZipShade;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        // the morning sun is a deep warm gold: on him it is taken a little paler and softer, so the lit shell reads cream
        { vec3 dd = reflectedLight.directDiffuse; reflectedLight.directDiffuse = mix(vec3(dot(dd, vec3(.299, .587, .114))), dd, ${LK.sunSat.toFixed(3)}) * ${LK.sunK.toFixed(3)}; }
        totalEmissiveRadiance += uZipShade * (1. - smoothstep(-.1, .45, dot(geometryNormal, directionalLights[ 0 ].direction)));
        #endif
        #ifdef USE_COLOR_ALPHA
        totalEmissiveRadiance += vec3(.16, .62, .56) * (1. - vColor.a);   // the limbs' ends: glass thinning into teal light
        #endif`); };
    pearl.customProgramCacheKey = () => key() + `|zip-shade${LK.sunSat},${LK.sunK}`; }
  const GLASS_SKY = '#3b4658', faceGlass = new T.MeshStandardMaterial({ color: GLASS_SKY, vertexColors: true, roughness: .08, metalness: .1 });
  // He is made of nanites (Desmic, 2 Nov): a lattice of tiny cells (3–5 mm, seen within about 1.5 m: the skin fades
  // them to a plain sheen where they would be under two pixels) with waves of activity running through it, busier when
  // he talks or runs, a rim of light like the people's, and a faint thin-film shimmer at the edges (kit/nanite-skin.ts).
  const skins = [naniteSkin(pearl, { cell: .004 * MU, seam: .1, spark: .2, rim: .08, iris: .12, key: 'zip-shell' }), naniteSkin(graphite, { cell: .003 * MU, seam: .2, spark: .4, rim: .22, key: 'zip-core' })];
  // light: one material for every glow on him. Its colour comes from a ramp (u): teal (0 … .12) to lumen gold (.6 … 1),
  // so the bell's mouth can run from teal at the rim to gold inside with no extra draw (maps survive lambertize)
  // (two rows, one per v: the canvas's bottom row is v .25 (glows), its top row v .75 (P1-Z3: the limbs' last 40%, pearl
  // thinning into light along their length, no hard split))
  const ramp = (stops: [number, string][], top: [number, string][]) => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 2; const x = cv.getContext('2d')!;
    for (const [row, st] of [[1, stops], [0, top]] as const) { const g = x.createLinearGradient(0, 0, 64, 0); for (const [k, c] of st) g.addColorStop(k, c); x.fillStyle = g; x.fillRect(0, row, 64, 1); }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t; };
  const limb0 = new T.Color(LK.pearl).lerp(new T.Color(LK.rose), LK.roseLimb).getStyle(), tipC = new T.Color(limb0).lerp(new T.Color(LK.limbTip), .55).getStyle(), tipE = new T.Color('#6ee0d4').multiplyScalar(.55).getStyle();
  const light = new T.MeshStandardMaterial({ color: '#ffffff', map: ramp([[0, '#c6f6ee'], [.12, '#c6f6ee'], [.6, '#ffe3b5'], [1, '#ffe3b5']], [[0, limb0], [1, tipC]]),
    emissive: '#ffffff', emissiveMap: ramp([[0, '#6ee0d4'], [.12, '#6ee0d4'], [.6, '#ffbf66'], [1, '#ffbf66']], [[0, '#000000'], [1, tipE]]), emissiveIntensity: .9, roughness: .3 });
  let row = .25;   // the light's row for the parts being made (.75: the limbs' ends)
  const TEAL = .02;
  // weft (bible §2): a woven grid of 1 cm, one cell of it a small tile; the scarf's UVs are in centimetres
  const weave = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d')!;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#a4a4a4'; x.fillRect(0, 13, 16, 3); x.fillRect(7, 0, 2, 16); x.fillStyle = '#e0e0e0'; x.fillRect(0, 5, 16, 2);   // (a knit: rows and a rib, strong enough to see)
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; })();
  const cloth = new T.MeshStandardMaterial({ color: '#df742e', map: weave, roughness: .95, side: T.DoubleSide });
  // (P1-Z4) on the sculpt the knit and the shell's relief are in its baked normal map (its own UVs: no weft tile)
  if (S) { for (const m of [pearl, cloth]) { m.normalMap = S.normalMap; m.normalScale.copy(S.normalScale).multiplyScalar(LK.normalScale ?? 1); } cloth.map = null; }
  for (const m of [faceGlass, light, cloth]) m.userData.noHeroFill = true;
  /** the bellbrass lip ring under the rim's teal (review, 11 Dec: "with" and "without" to compare; ?zipbrass=0 leaves it off) */
  const BRASS = typeof location === 'undefined' || new URLSearchParams(location.search).get('zipbrass') !== '0';
  const tint = (g: T.BufferGeometry, hex: string | null, pnt = paint) => { const P = g.getAttribute('position'), n = P.count, c = new T.Color(hex ?? '#ffffff'), p = new T.Vector3();
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { let k = 0; if (!hex) { pnt(p.fromBufferAttribute(P, i), c); if (glowOf) { k = glowOf(p); c.lerp(TIP, k * .55); } } a.set([c.r / BASE.r, c.g / BASE.g, c.b / BASE.b, 1 - k], i * 4); }
    g.setAttribute('color', new T.Float32BufferAttribute(a, 4)); return g; };
  /** (P1-Z3) where a limb thins into light: 0 … 1 by place (set while a limb is made; its colour goes 55% teal and it glows) */
  let glowOf: ((p: T.Vector3) => number) | null = null; const TIP = new T.Color(LK.limbTip);
  const inCm = (g: T.BufferGeometry, su: number, sv: number) => { const U = g.getAttribute('uv'); for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * su, U.getY(i) * sv); return g; };
  const buckets = new Map<T.Material, T.BufferGeometry[]>();
  /** (P1-Z4) the same paint on a sculpted part, by where a point is in it (`at`: 0 … 1; the code-built heights as shares
   *  of his bell, head and arms): rose deepening to the bell's lower third and down the limbs, a lighter crown */
  const paintPart = (kind: 'bell' | 'head' | 'arm' | 'leg', at: (p: T.Vector3) => number) => (p: T.Vector3, c: T.Color) => { const k = at(p); c.copy(PEARL);
    if (kind === 'bell') { c.lerp(ROSE, ss(.576, .043, k) * LK.roseBell); c.lerp(CREST, ss(.796, .984, k) * .65); }
    else if (kind === 'head') c.lerp(CREST, ss(.613, .989, k) * .6);
    else c.lerp(ROSE, kind === 'leg' ? LK.roseLimb : ss(.086, .43, k) * LK.roseLimb);
    return c; };

  // Skinning: a part follows one bone, or (`bone` a function) a blend of two along a chain, by where each vertex is.
  // Parts are written in metres and leave here in the skeleton's units. Light parts take their ramp place (`u`).
  type W = [BoneName, number][];
  function part(g: T.BufferGeometry, m: T.Material, bone: BoneName | ((p: T.Vector3) => W), x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, u: number | ((p: T.Vector3) => number) = TEAL) {
    g.applyMatrix4(new T.Matrix4().compose(v(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), v(1, 1, 1)));
    const flat = g.index ? g.toNonIndexed() : g; if (flat !== g) g.dispose();
    for (const name of Object.keys(flat.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(name)) flat.deleteAttribute(name);
    if (!flat.getAttribute('normal')) flat.computeVertexNormals();
    if (m === pearl && !flat.getAttribute('color')) tint(flat, null);
    const P = flat.getAttribute('position'), count = P.count, p = new T.Vector3();
    if (!flat.getAttribute('uv') || m === light) {
      const uv = new Float32Array(count * 2);
      if (m === light) for (let i = 0; i < count; i++) { uv[i * 2] = typeof u === 'number' ? u : u(p.fromBufferAttribute(P, i)); uv[i * 2 + 1] = row; }
      flat.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    }
    const si = new Uint16Array(count * 4), sw = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      if (typeof bone === 'string') { si[i * 4] = index(bone); sw[i * 4] = 1; continue; }
      bone(p.fromBufferAttribute(P, i)).forEach(([b, k], j) => { si[i * 4 + j] = index(b); sw[i * 4 + j] = k; });
    }
    flat.scale(MU, MU, MU);   // (design metres -> the skeleton's units)
    flat.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
    flat.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
    flat.clearGroups();
    const list = buckets.get(m) ?? []; list.push(flat); buckets.set(m, list);
    return flat;
  }
  const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /** a blend from bone `a` (at height y0) to bone `b` (at y1) */
  const along = (a: BoneName, b: BoneName, y0: number, y1: number) => (p: T.Vector3): W => { const k = ss(y0, y1, p.y); return [[a, 1 - k], [b, k]]; };
  const egg = (rx: number, ry: number, rz: number, m: T.Material, bone: BoneName | ((p: T.Vector3) => W), x: number, y: number, z: number, ax = 0, ay = 0, az = 0, sg = 16) =>
    part(new T.SphereGeometry(1, seg(sg), Math.max(3, Math.round(seg(sg) * .7))).scale(rx, ry, rz), m, bone, x, y, z, ax, ay, az);
  /** flip a geometry to face the other way (winding and normals) */
  const flip = (g: T.BufferGeometry) => { const I = g.index!; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i + 1); I.setX(i + 1, I.getX(i + 2)); I.setX(i + 2, a); } const N = g.getAttribute('normal'); if (N) for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); return g; };
  /** a limb like blown glass: one smooth taper from a (radius r0) to b (r1), rounded at both ends, a little fuller
   *  through the middle; a lathe, so it has rings along its length to bend on */
  function taper(a: T.Vector3, b: T.Vector3, r0: number, r1: number, m: T.Material, bone: BoneName | ((p: T.Vector3) => W), radial = 14, rings = 9, u = TEAL) {
    const d = a.clone().sub(b), L = d.length(), pts: T.Vector2[] = [], cap = 3;
    for (let k = 0; k <= cap; k++) { const f = -Math.PI / 2 + k / cap * Math.PI / 2; pts.push(new T.Vector2(Math.cos(f) * r1, Math.sin(f) * r1)); }
    for (let k = 1; k < rings; k++) { const t = k / rings; pts.push(new T.Vector2((r1 + (r0 - r1) * t) * (1 + .07 * Math.sin(Math.PI * t)), t * L)); }
    for (let k = 0; k <= cap; k++) { const f = k / cap * Math.PI / 2; pts.push(new T.Vector2(Math.max(1e-4, Math.cos(f) * r0), L + Math.sin(f) * r0)); }
    pts[0].x = 1e-4;
    const g = new T.LatheGeometry(pts, seg(radial)); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0, 1, 0), d.normalize()));
    return part(g, m, bone, b.x, b.y, b.z, 0, 0, 0, u);
  }

  // ---------------------------------------------------------------- the bell (torso)
  // a handbell: it bends from the hips to the chest without a seam
  const bellBones = SC ? along('Hips', 'Chest', SC.hipsY, SC.ring.c.y - SC.ring.r - .01) : along('Hips', 'Chest', .49, .57);   // (P1-Z3: above the chest ring, which rides the hips with the shell round it; P1-Z4: the sculpt's chest ring rides the chest)
  if (SC) {
    // (P1-Z4) the sculpt's bell, and its mouth lit from inside with the same ramp: teal at the rim, lumen gold deeper
    const { rim, bell, mouthTop } = SC;
    part(tint(SC.g.bell, null, paintPart('bell', p => (p.y - rim) / (bell.hi - rim))), pearl, bellBones);
    part(SC.mouth, light, bellBones, 0, 0, 0, 0, 0, 0, p => TEAL + ss(.11, .71, (p.y - rim) / (mouthTop - rim)) * (1 - TEAL));
    // (P1-Z5) a thin line of teal light round the lip, as the code-built Zip's said-seam (its section, a little proud of the shell)
    { const { lip } = SC, L = ZIP_SCULPT_LIGHTS.rimLine, o = L.out / K; part(new T.TorusGeometry(1, L.tube / K / lip.rx, 5, seg(48)).rotateX(Math.PI / 2).scale(lip.rx + o, lip.rx, lip.rz + o), light, bellBones, lip.cx, lip.y, lip.cz); }
  } else {
    const lip: [number, number][] = [[.1475, .3], [.151, .29], [.1555, .2855]];   // the lip rolls under into the open mouth
    const g = new T.LatheGeometry([...lip, ...BELL].map(([r, y]) => new T.Vector2(r, y)), seg(40)); g.scale(1, 1, BELL_Z);
    part(g, pearl, bellBones);
    // the mouth, open and hollow, lit from inside: teal at the rim, lumen gold deeper
    const inner: [number, number][] = [[.1475, .3], [.141, .33], [.128, .36], [.106, .39], [.072, .41], [0, .418]];
    const gi = flip(new T.LatheGeometry(inner.map(([r, y]) => new T.Vector2(r, y)), seg(28))); gi.scale(1, 1, BELL_Z);
    part(gi, light, bellBones, 0, 0, 0, 0, 0, 0, p => TEAL + ss(.3, .38, p.y) * (1 - TEAL));
    // the lip: a bellbrass rim 1.2 cm tall (he is a bell of the town of bells), the teal said-seam just above it
    // (P1-Z3) 2 cm tall, and a thin band where the crown meets the body (a handbell's shoulder)
    if (BRASS) { const rim = new T.LatheGeometry([[.1505, .2815], [.1745, .2815], [.1772, .2865], [.1772, .2965], [.1748, .3015], [.1612, .3045]].map(([r, y]) => new T.Vector2(r, y)), seg(40)); rim.scale(1, 1, BELL_Z); part(tint(rim, '#c99a4e'), pearl, 'Hips');
      part(tint(new T.TorusGeometry(bellR(.525) + .001, .0035, 5, seg(36)).rotateX(Math.PI / 2).scale(1, 1, BELL_Z), '#c99a4e'), pearl, 'Chest', 0, .525, 0); }
    part(new T.TorusGeometry(BRASS ? bellR(.309) + .0025 : .1715, .0032, 4, seg(40)).rotateX(Math.PI / 2).scale(1, 1, BELL_Z), light, 'Hips', 0, BRASS ? .309 : .2925, 0);
  }
  // the porthole on his chest (8 cm): his word ring glows here; the chest opens round it onto the engine inside
  const PORT = SC ? SC.ring.c.clone() : v(0, .45, -bellR(.45) * BELL_Z);
  /** (P1-Z4) the engine and the chest's opening scale with the ring (the code-built ring is 4.3 cm across) */
  const ringK = SC ? SC.ring.r / .043 : 1;
  if (SC) {
    // (P1-Z4) his word ring's light on the sculpt's embossed ring (found in its normal map: tools/zip-sculpt-ring.py), facing
    // out of the shell and a little proud of it; the speech engine behind it in a dark hollow (seen when his chest opens)
    const { c, n, r, w } = SC.ring, q = new T.Quaternion().setFromUnitVectors(v(0, 0, 1), n), at = (k: number) => c.clone().addScaledVector(n, k);
    { const p = at(w * .25); part(new T.TorusGeometry(r, w * .3, 8, 40).applyQuaternion(q), light, 'Chest', p.x, p.y, p.z); }
    { const p = at(-.024 * ringK); egg(.028 * ringK, .028 * ringK, .016 * ringK, light, 'Chest', p.x, p.y, p.z, 0, 0, 0, 10); }
    egg(SC.hollow.x, SC.hollow.y, SC.hollow.z, graphite, 'Chest', 0, c.y, 0, 0, 0, 0, 10);
  } else {
    // (P1-Z2) his identity: a full ring of teal light 8.6 cm across standing proud on the bell, the dark porthole inside;
    // it bends with the bell (the same weights), so no clip sinks half of it into the shell
    const slope = BELL_Z * (bellR(PORT.y - .01) - bellR(PORT.y + .01)) / .02, nrm = v(0, slope, -1).normalize(), tilt = Math.atan(slope);
    const at = (k: number) => PORT.clone().addScaledVector(nrm, k);
    // (P1-Z3) upright: seated on a small flattened boss of the shell, so it is a circle from the front
    void at; void tilt; const face = -bellR(PORT.y - .043) * BELL_Z - .008;   // in front of the dome at the ring's lowest point
    const rigid = (): W => [['Hips', 1]];   // (one blend for all of it: a blend across it sheared the circle)
    // (task P1-W; P1-Z3's close frames: the boss read as a short tube) a low seat with a bevelled lip, not a drum: it rises 3 cm
    // out of the shell, its front a few millimetres behind the ring's light, so the ring sits in it rather than on a pipe
    { const D = .03, prof = [[.064, -.022], [.064, 0], [.062, .01], [.058, .02], [.053, .026], [.048, D], [.0001, D]].map(([r, y]) => new T.Vector2(r, y));
      part(new T.LatheGeometry(prof, seg(28)).rotateX(-Math.PI / 2), pearl, rigid, 0, PORT.y, face + .003 + D); }
    egg(.036, .036, .005, graphite, rigid, 0, PORT.y, face - .001, 0, 0, 0, 16);
    part(new T.TorusGeometry(.043, .0065, 8, seg(36)), light, rigid, 0, PORT.y, face - .003);
    // ...and a smaller, dimmer one between the shoulder blades (the follow camera's view of his mark)
    { const by = .48, bs = BELL_Z * (bellR(by - .01) - bellR(by + .01)) / .02; row = .75;
      part(new T.TorusGeometry(.025, .004, 6, seg(28)), light, bellBones, 0, by, bellR(by) * BELL_Z + .003, -Math.atan(bs), 0, 0, 1); row = .25; }
    egg(.028, .028, .016, light, 'Chest', 0, PORT.y, PORT.z + .024, 0, 0, 0, 10);    // the speech engine's core, seen when his chest opens
    egg(.075, .05, .062, graphite, bellBones, 0, .47, 0, 0, 0, 0, 10);              // ...in a dark hollow (the shell is only a shell)
  }

  // ---------------------------------------------------------------- the head, floating on a glow
  const headPts = (x: number, y: number, lift: number) => {   // a point on the head's front at (x, y), `lift` m out along its normal
    const nx = x / HEAD_R.x, ny = (y - HEAD_C.y) / HEAD_R.y, z = HEAD_C.z - HEAD_R.z * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = v(x / HEAD_R.x ** 2, (y - HEAD_C.y) / HEAD_R.y ** 2, (z - HEAD_C.z) / HEAD_R.z ** 2).normalize();
    return v(x, y, z).addScaledVector(n, lift);
  };
  if (SC) {
    // (P1-Z4) the sculpt's head, and a thin glow where it meets the scarf (round the head at the wrap's top)
    const { head, neck } = SC;
    part(tint(SC.g.head, null, paintPart('head', p => (p.y - head.lo) / (head.hi - head.lo))), pearl, 'Head');
    part(new T.TorusGeometry(1, ZIP_SCULPT_LIGHTS.neckTube / K / neck.rx, 6, 40).rotateX(Math.PI / 2).scale(neck.rx + .002, neck.rx, neck.rz + .002), light, 'Head', 0, neck.y, neck.cz);
  } else {
  part(new T.SphereGeometry(1, seg(36), seg(24)).scale(HEAD_R.x, HEAD_R.y, HEAD_R.z), pearl, 'Head', HEAD_C.x, HEAD_C.y, HEAD_C.z);
  egg(.05, .006, .046, light, 'Neck', 0, .621, .004, 0, 0, 0, 16);   // the glow that holds it (no neck)
  }
  // the face: a dark glass plate set flush into the front, no bezel; wide (about 60% of the head) so it wraps a little
  // round the front, with one soft painted reflection band
  const FW = .19, FH = .115, FR = .05, FY = .758;
  const inPlate = (x: number, y: number): [number, number] => { const hx = FW / 2 - FR, hy = FH / 2 - FR, cx = Math.max(-hx, Math.min(hx, x)), cy = Math.max(-hy, Math.min(hy, y)), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); return d <= FR ? [x, y] : [cx + dx / d * FR, cy + dy / d * FR]; };
  /** a surface patch on the head's front from a grid, facing out */
  const patch = (pos: number[], idx: number[]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    let z = 0; const N = g.getAttribute('normal'); for (let i = 0; i < N.count; i++) z += N.getZ(i); if (z > 0) flip(g); return g; };   // (it faces -z, the front)
  /** the glass's painted reflection: a soft band across its top (u: 0 bottom … 1 top, w: -.5 left … .5 right) */
  const glassBand = (u: number, w: number) => ss(.55, .92, u - w * .35) * (1 - ss(.94, 1.06, u - w * .35));
  if (SC) {
    // (P1-Z4) the sculpt's visor: the same dark glass and painted band, laid out by the visor's own box
    const g = SC.g.visor, P = g.getAttribute('position'), { c: vc, w: vw, h: vh } = SC.visor, sky = new T.Color(GLASS_SKY), dark = new T.Color('#05080f'), c = new T.Color(), col: number[] = [];
    dark.setRGB(dark.r / sky.r, dark.g / sky.g, dark.b / sky.b); sky.setRGB(1, 1, 1);
    for (let i = 0; i < P.count; i++) { c.copy(dark).lerp(sky, glassBand((P.getY(i) - vc.y) / vh + .5, (P.getX(i) - vc.x) / vw) * .8); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); part(g, faceGlass, 'Head');
  } else {
    const nx = seg(20), ny = seg(12), pos: number[] = [], idx: number[] = [];
    const sky = new T.Color(GLASS_SKY), col: number[] = [], dark = new T.Color('#05080f'), c = new T.Color();
    dark.setRGB(dark.r / sky.r, dark.g / sky.g, dark.b / sky.b); sky.setRGB(1, 1, 1);   // (as shares of the material's colour)
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, y] = inPlate(-FW / 2 + FW * i / nx, -FH / 2 + FH * j / ny); pos.push(...headPts(x, FY + y, .0012).toArray());
      const band = glassBand(y / FH + .5, x / FW); c.copy(dark).lerp(sky, band * .8); col.push(c.r, c.g, c.b); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
    const plate = patch(pos, idx); plate.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    part(plate, faceGlass, 'Head');
  }
  // eyes of light (#6EE0D4) and a thin light line under them, on the glass; their shapes are morph targets:
  // 0 blink, 1 glad (arcs), 2 worried (tilted, inner ends up), 3 surprised (tall), 4 talk (the line opens),
  // 5 curious (round), 6 thinking (flat lines)
  const MORPHS = 7;
  const faceParts: { geo: T.BufferGeometry; D: Float32Array[] }[] = [];
  /** a strip of light on the glass: `shape(k, t)` gives [x, top, bottom] at t (−1 … 1) for target k (−1: its usual shape) */
  // (P1-Z4) on the sculpt they sit on its visor (`surf`), the layout scaled to the visor's size (`F`)
  const F = SC ? { x0: SC.visor.c.x, y0: SC.visor.c.y, sx: SC.visor.w / FW, sy: SC.visor.h / FH, surf: SC.surf, rows: 4 } : { x0: 0, y0: FY, sx: 1, sy: 1, surf: headPts, rows: 1 };
  const fs = Math.sqrt(F.sx * F.sy);   // (the shapes' own size: between the two)
  function lightShape(cx: number, cy: number, M: number, shape: (k: number, t: number) => [number, number, number]) {
    // (P1-Z4: the sculpt's visor is rounder than the code-built head: each column is cut in F.rows, so the strip follows the
    // glass instead of cutting under it between its top and bottom)
    const at = (k: number) => { const out: number[] = []; for (let i = 0; i < M; i++) { const t = -Math.cos(Math.PI * i / (M - 1)), [x, top, bot] = shape(k, t);
      for (let r = 0; r <= F.rows; r++) out.push(...F.surf(cx + x * fs, cy + (r === F.rows ? bot : top + (bot - top) * r / F.rows) * fs, .003).toArray()); } return out; };
    const idx: number[] = [], R1 = F.rows + 1; for (let i = 0; i < M - 1; i++) for (let r = 0; r < F.rows; r++) { const a = i * R1 + r; idx.push(a, a + 1, a + R1, a + 1, a + R1 + 1, a + R1); }
    const base = at(-1), g = patch(base, idx), front = g.index!.array.slice();
    const flat = g.toNonIndexed(); g.dispose();
    const D = Array.from({ length: MORPHS }, (_, k) => { const tgt = at(k), d = new Float32Array(front.length * 3); front.forEach((vi, j) => { for (let c = 0; c < 3; c++) d[j * 3 + c] = (tgt[vi * 3 + c] - base[vi * 3 + c]) * MU; }); return d; });
    faceParts.push({ geo: part(flat, light, 'Head'), D });
  }
  const oval = (a: number, b: number, t: number, dy = 0): [number, number, number] => { const h = b * Math.sqrt(Math.max(0, 1 - t * t)); return [a * t, dy + h, dy - h]; };
  for (const side of [-1, 1]) {
    const ex = F.x0 + side * .045 * F.sx, ey = F.y0 + .009 * F.sy, inward = -side;   // (his left eye is at −x: its inner end points +x)
    lightShape(ex, ey, 13, (k, t) => {
      switch (k) {
        case 0: return oval(.0145, .0018, t);
        case 1: { const c = .0095 * (1 - t * t) - .0035, th = .0034 * (.4 + .6 * Math.sqrt(Math.max(0, 1 - t * t))); return [.0175 * t, c + th, c - th]; }
        case 2: { const [x, a, b] = oval(.013, .018, t, -.002), r = .38 * inward; return [x * Math.cos(r), a + x * Math.sin(r) - .002 * (1 + t * inward), b + x * Math.sin(r)]; }
        case 3: return oval(.0115, .033, t);
        case 5: return oval(.0175, .0175, t);
        case 6: return oval(.0185, .0032, t);
        default: return oval(.0128, .025, t);
      }
    });
  }
  lightShape(F.x0, F.y0 - .036 * F.sy, 11, (k, t) => {
    const r = Math.sqrt(Math.max(0, 1 - t * t));
    switch (k) {
      case 1: return [.022 * t, .0024 * r + .006 * t * t - .002, -.0024 * r + .006 * t * t - .002];   // corners up
      case 2: return [.02 * t, .0024 * r - .005 * t * t + .0015, -.0024 * r - .005 * t * t + .0015]; // corners down
      case 3: return [.012 * t, .005 * r, -.005 * r];                                                 // a small o
      case 4: return [.017 * t, .0075 * r, -.0075 * r];                                               // open
      default: return [.022 * t, .0024 * r, -.0024 * r];
    }
  });

  // ---------------------------------------------------------------- the ears (P1-Z5, Desmic 12 Dec: rabbit ears, expressive)
  // long leaves standing up and a little apart, pearl outside and teal-lit inside, on a bead of light at the root; each is
  // the EarL / EarR bone and bends at EarL2 / EarR2 part-way up. They swing on springs and take a pose for every feeling
  // (ZIP_EARS). Both Zips from the same table (ZIP_EAR); the sculpt may keep its own fin parts stretched ('stretch').
  const EARS = SC ? SC.ears : EAR_CODE;
  /** (P1-Z5) each ear's direction at rest, root to tip (L, R): the axes its poses turn about */
  const EAR_DIRS = EARS.map(e => e.d.clone());
  /** a leaf in the ear's own frame (x across, y along, z behind its inside), `t` 0 root ... 1 tip; inside or outside */
  const leaf = (L: number, outside: boolean) => {
    const E = ZIP_EAR, W = E.width * L / E.length, nr = seg(E.rows), nc = Math.max(3, seg(E.cols)), pos: number[] = [], idx: number[] = [];
    const hw = (t: number) => t < E.widestAt ? W / 2 * (E.root + (1 - E.root) * Math.sin(Math.PI / 2 * t / E.widestAt)) : W / 2 * Math.sqrt(Math.max(0, 1 - Math.pow((t - E.widestAt) / (1 - E.widestAt), 2.4)));
    for (let r = 0; r <= nr; r++) { const t = r / nr, h = hw(t), th = E.thick * L / E.length * (1 - .6 * t);
      for (let c = 0; c <= nc; c++) { const sc = -1 + 2 * c / nc, z = -E.cup * h * sc * sc + (outside ? th * (1 - sc * sc) : 0); pos.push(sc * h, t * L, z); } }
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const a = r * (nc + 1) + c; idx.push(a, a + 1, a + nc + 1, a + 1, a + nc + 2, a + nc + 1); }
    const g = patch(pos, idx); return outside ? flip(g) : g;   // (patch: facing -z, the inside; the outside faces +z)
  };
  EARS.forEach((E, i) => {
    const side = i ? 1 : -1, bone = (i ? 'EarR' : 'EarL') as BoneName, bend = (i ? 'EarR2' : 'EarL2') as BoneName, at = E.root;
    const tOf = (p: T.Vector3) => p.clone().sub(at).dot(E.d) / E.L, bw = (p: T.Vector3): W => { const k = ss(ZIP_EAR.bend - .08, ZIP_EAR.bend + .08, tOf(p)); return [[bone, 1 - k], [bend, k]]; };
    if (SC && ZIP_EAR.sculpt === 'stretch') {
      // the sculpt's own fins, stretched to the table's length (sculptFrame), as drawn otherwise
      const { head } = SC; part(tint(SC.g[i ? 'earR' : 'earL'], null, paintPart('head', p => (p.y - head.lo) / (head.hi - head.lo))), pearl, bw);
      const inner = SC.finInner[i]; if (inner) { row = .75; part(inner, light, bw, 0, 0, 0, 0, 0, 0, p => 1 - .45 * ss(.15, 1, tOf(p))); row = .25; }
    } else {
      const x = new T.Vector3().crossVectors(E.d, E.n.clone().negate()).normalize(), basis = new T.Matrix4().makeBasis(x, E.d, E.n.clone().negate()).setPosition(at);
      const paintEar = SC ? paintPart('head', () => .9) : (_p: T.Vector3, c: T.Color) => c.copy(PEARL).lerp(CREST, .5);
      part(tint(leaf(E.L, true).applyMatrix4(basis), null, paintEar), pearl, bw);
      // the inside: teal light at the root thinning toward the tip into the pearl's colour (the light's limb row)
      row = .75; part(leaf(E.L, false).applyMatrix4(basis), light, bw, 0, 0, 0, 0, 0, 0, p => 1 - .7 * ss(.1, .95, tOf(p))); row = .25;
    }
    egg(.013, .013, .013, light, bone, at.x - side * .004, at.y, at.z, 0, 0, 0, 10);   // the bead of light it stands on
  });

  // ---------------------------------------------------------------- arms and legs: single blown-glass drops
  /** a drop along a (top) to b (bottom): radius by t (0 top … 1 bottom) from `r(t)`, closed at both ends */
  /** the light's place along a limb a (top) … b (tip): 0 at `from` of its length, 1 at its tip (finger and toe pieces: 1) */
  const along01 = (a: T.Vector3, b: T.Vector3, from: number) => { const d = b.clone().sub(a), L2 = d.lengthSq(); return (p: T.Vector3) => Math.min(1, Math.max(0, (p.clone().sub(a).dot(d) / L2 - from) / (1 - from))); };
  function drop(a: T.Vector3, b: T.Vector3, r: (t: number) => number, m: T.Material, bone: BoneName | ((p: T.Vector3) => W), radial: number, rings: number, shape?: (g: T.BufferGeometry) => void, t0 = 0, t1 = 1, u?: (p: T.Vector3) => number) {
    const L = a.distanceTo(b), pts: T.Vector2[] = [];
    for (let k = 0; k <= rings; k++) { const t = t1 - (t1 - t0) * k / rings; pts.push(new T.Vector2(Math.max(1e-4, r(t)), (1 - t) * L)); }   // bottom (t1) to top (t0)
    const g = new T.LatheGeometry(pts, seg(radial)); shape?.(g);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0, 1, 0), a.clone().sub(b).normalize()));
    return part(g, m, bone, b.x, b.y, b.z, 0, 0, 0, u ?? TEAL);
  }
  if (SC) for (const side of [-1, 1]) {
    // (P1-Z4) the sculpt's limbs: single drops, blended along their chains wide enough not to pinch, their ends thinning
    // into teal light as the code-built ones; a thin lens of light where each arm meets the bell
    const i = side > 0 ? 1 : 0, s = i ? 'R' : 'L', UA = `UpperArm${s}` as BoneName, LA = `LowerArm${s}` as BoneName, H = `Hand${s}` as BoneName;
    const UL = `UpperLeg${s}` as BoneName, LL = `LowerLeg${s}` as BoneName, Ft = `Foot${s}` as BoneName, arm = SC.arms[i], leg = SC.legs[i], at = SC.armT[i], h = SC.rim;
    const aw = (p: T.Vector3): W => { const t = at(p); if (t < .7) { const k = ss(.35, .6, t); return [[UA, 1 - k], [LA, k]]; } const k = ss(.78, .92, t); return [[LA, 1 - k], [H, k]]; };
    glowOf = along01(arm.top, arm.bot, .6); part(tint(SC.g[i ? 'armR' : 'armL'], null, paintPart('arm', at)), pearl, aw); glowOf = null;
    // (the arm's top is under the scarf: the glow rings the arm where it comes out from under the wrap, at the shoulder)
    { const j = SC.armJoin[i], ring = new T.TorusGeometry(j.r + .001, ZIP_SCULPT_LIGHTS.armTube / K, 6, 28).applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0, 0, 1), j.d));
      part(ring, light, UA, j.c.x, j.c.y, j.c.z); }
    const legW = (p: T.Vector3): W => { const y = p.y / h * BELL[0][1]; if (y > .2) { const k = ss(.33, .22, y); return [[UL, 1 - k], [LL, k]]; } const k = ss(.1, .045, y); return [[LL, 1 - k], [Ft, k]]; };   // (the code-built leg's blend, by share of the rim's height)
    glowOf = along01(leg.top, leg.bot, .6); part(tint(SC.g[i ? 'legR' : 'legL'], null, paintPart('leg', () => 1)), pearl, legW); glowOf = null;
  }
  else for (const side of [-1, 1]) {
    const S = side > 0 ? 'R' : 'L';
    const UA = `UpperArm${S}` as BoneName, LA = `LowerArm${S}` as BoneName, H = `Hand${S}` as BoneName;
    const UL = `UpperLeg${S}` as BoneName, LL = `LowerLeg${S}` as BoneName, F = `Foot${S}` as BoneName;
    // arm: one drop off the crown's side (a lens of light between), slim at the top, fuller toward the hand; it bends
    // through the elbow's bone without a hinge
    egg(.0035, .013, .013, light, UA, side * .108, .536, 0, 0, 0, side * .7, 8);
    const ar = (t: number) => .0075 + .0145 * Math.sin(Math.PI / 2 * Math.min(1, t * 1.15)) * (t > .9 ? Math.sqrt(Math.max(0, 1 - (t - .9) / .1 * .5)) : 1) * (1 - .25 * Math.max(0, t - .92) / .08);
    const aw = (p: T.Vector3): W => { const k = ss(.48, .4, p.y); return [[UA, 1 - k], [LA, k]]; };
    // (P1-Z2) its last third is light: the arm fades into a teal hand, as the concept's limbs do
    { const a = v(side * .121, .535, 0), b = v(side * .181, .36, -.004);
      glowOf = along01(a, b, .6); drop(a, b, ar, pearl, aw, 10, 13); glowOf = null; }
    // hand: a rounded palm out of the drop's end, three fingers and a thumb, of light
    glowOf = () => 1;
    part(new T.SphereGeometry(1, seg(10), 7).scale(.012, .019, .017), pearl, H, side * .184, .342, -.005, 0, 0, side * .12);
    for (const fz of [-.014, -.004, .006]) taper(v(side * .186, .33, fz), v(side * .19, .308, fz - .004), .0062, .005, pearl, H, 6, 2);
    taper(v(side * .175, .346, -.018), v(side * .168, .33, -.029), .0064, .0052, pearl, H, 6, 2); glowOf = null;
    // leg: one teardrop, narrow at the top where it vanishes into the bell's lit mouth, swelling toward the ground into
    // the foot as one form (pushed forward at the toe), a graphite sole under it; knee and ankle bones bend it smoothly
    const legW = (p: T.Vector3): W => { if (p.y > .2) { const k = ss(.33, .22, p.y); return [[UL, 1 - k], [LL, k]]; } const k = ss(.1, .045, p.y); return [[LL, 1 - k], [F, k]]; };
    const lr = (t: number) => t < .86 ? .006 + .034 * Math.pow(t / .86, 1.6) : .04 * Math.sqrt(Math.max(0, 1 - Math.pow((t - .86) / .14, 2)));
    const toe = (g: T.BufferGeometry) => { const P = g.getAttribute('position'); for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = Math.max(0, (.075 - y) / .075); P.setZ(i, P.getZ(i) * (1 + .55 * k) - .028 * k); } g.computeVertexNormals(); };
    // (P1-Z2) its last third (the foot) is teal light over the graphite sole
    { const a = v(side * .062, .4, 0), b = v(side * .072, 0, -.008);
      glowOf = along01(a, b, .6); drop(a, b, lr, pearl, legW, 14, 16, toe); glowOf = null; }
    egg(.034, .006, .052, graphite, F, side * .072, .006, -.03, 0, 0, 0, 14);
  }

  // ---------------------------------------------------------------- the scarf (Mira's): a wrap on his shoulders under
  // the glow, a knot at his left, and a tail to mid-back that trails and flutters (the only cloth that moves)
  // (P1-Z2) chunkier: twice round the neck gap
  if (SC) {
    // (P1-Z4) the sculpt's scarf: the wrap rides the chest, the tail the scarf's chain by where each point is along it
    part(SC.g.scarfWrap, cloth, 'Chest');
    part(SC.g.scarfTail, cloth, p => { const s = SC.sOf(p); if (s < .45) { const k = ss(.15, .45, s); return [['Scarf1', 1 - k], ['Scarf2', k]]; } const k = ss(.5, .75, s); return [['Scarf2', 1 - k], ['Scarf3', k]]; });
  } else {
  part(inCm(new T.TorusGeometry(.066, .019, seg(7), seg(24)), 28, 8).rotateX(Math.PI / 2).scale(1, 1, .93), cloth, 'Chest', 0, .574, .002);
  part(inCm(new T.TorusGeometry(.058, .017, seg(7), seg(24)), 26, 7).rotateX(Math.PI / 2 - .12).scale(1, 1, .93), cloth, 'Chest', 0, .596, .004);
  const knot = scarfAt(0);
  part(inCm(new T.SphereGeometry(1, seg(10), 7), 16, 8).scale(.027, .025, .023), cloth, 'Scarf1', knot.x + .002, knot.y + .004, knot.z - .006, 0, 0, .3);
  /** a ribbon of weft along a path (s 0 … 1), `wd(s)` wide, facing out from his middle; its vertices keep their s */
  const ribbon = (at: (s: number) => T.Vector3, wd: (s: number) => number, N: number) => {
    const pos: number[] = [], uvs: number[] = [], idx: number[] = [], ks: number[] = []; let run = 0, last = at(0);
    for (let i = 0; i <= N; i++) {
      const s = i / N, p = at(s), tan = at(Math.min(1, s + .02)).sub(at(Math.max(0, s - .02))).normalize(); run += p.distanceTo(last); last = p;
      const out = v(p.x, 0, p.z).normalize(), across = new T.Vector3().crossVectors(tan, out).normalize();
      for (const [j, k] of [-1, 0, 1].entries()) { const c = p.clone().addScaledVector(across, k * wd(s) / 2).addScaledVector(out, k === 0 ? .003 : 0); pos.push(c.x, c.y, c.z); uvs.push(k * wd(s) * 50, run * 100); ks.push(s); }
      if (i < N) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    return { g, ks };
  };
  {
    // the tail: weights by its place along the chain (blended, so it bends without a crease)
    const { g, ks } = ribbon(s => scarfAt(s), s => (.05 - .014 * s) * (s > .97 ? .5 : 1), seg(14)), flat = g.toNonIndexed(), I = g.index!.array;
    const sAt = new Float32Array(I.length); for (let j = 0; j < I.length; j++) sAt[j] = ks[I[j]];
    let j = 0; part(flat, cloth, () => { const s = sAt[j++]; if (s < .45) { const k = ss(.15, .45, s); return [['Scarf1', 1 - k], ['Scarf2', k]]; } const k = ss(.5, .75, s); return [['Scarf2', 1 - k], ['Scarf3', k]]; });
    g.dispose();
    // the knot's short end, hanging at the front of his left shoulder
    part(ribbon(s => knot.clone().add(v(-.012 - .016 * s, -.012 - .07 * s, -.012 - .012 * s)), s => .036 - .01 * s, 4).g, cloth, 'Scarf1');
  }
  }

  // ---------------------------------------------------------------- merge into skinned meshes
  let eyeMesh: T.SkinnedMesh | null = null;
  for (const [material, parts] of buckets) {
    const geometry = mergeGeometries(parts, false); if (!geometry) throw new Error('Zip part attributes do not match');
    const mesh = new T.SkinnedMesh(geometry, material);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    root.add(mesh); mesh.bind(skeleton, new T.Matrix4());
    if (material === light) {
      // the face's morph targets, placed where the eyes and the line sit in the merged geometry
      const n = geometry.getAttribute('position').count, D = Array.from({ length: MORPHS }, () => new Float32Array(n * 3));
      let at = 0; for (const g of parts) { const f = faceParts.find(x => x.geo === g); if (f) for (let k = 0; k < MORPHS; k++) D[k].set(f.D[k], at * 3); at += g.getAttribute('position').count; }
      geometry.morphAttributes.position = D.map(d => new T.Float32BufferAttribute(d, 3)); geometry.morphTargetsRelative = true;
      mesh.updateMorphTargets(); mesh.morphTargetInfluences = new Array(MORPHS).fill(0); eyeMesh = mesh;
    }
    for (const g of parts) g.dispose();
  }
  /** a feeling as eye shapes: [glad, worried, surprised, curious, thinking] (his ears' poses: ZIP_EARS) */
  const STANCE = SC ? ZIP_SCULPT_STANCE : null;
  const ZIP_FEEL: Record<string, [number, number, number, number, number]> = {
    warm: [.4, 0, 0, 0, 0], happy: [1, 0, 0, 0, 0], proud: [.75, 0, .1, 0, 0], curious: [0, 0, 0, 1, 0],
    worried: [0, 1, 0, 0, 0], sad: [0, .8, 0, 0, .25], afraid: [0, .55, .55, 0, 0], shocked: [0, 0, 1, 0, 0],
    determined: [0, 0, 0, 0, .55], thinking: [0, 0, 0, 0, 1],
  };
  const feelNow = [0, 0, 0, 0, 0]; let feltZip: string | null = null, feltWas = '', startle = 0;

  // ---------------------------------------------------------------- shape-shifting (2 Nov: "a nanobot
  // tech, which can shape shift according to needs"). A form grows out of him cell by cell while the
  // part it replaces comes apart the same way, and a stream of motes carries the matter across.
  const lightSkin = naniteSkin(light, { pattern: false, key: 'zip-light' });
  skins.push(lightSkin);
  const swarm = buildNaniteSwarm(root as unknown as T.Scene, { max: 360, size: .02 });
  swarm.points.matrixWorldAutoUpdate = false; swarm.points.matrixWorld.identity();   // its motes are placed in world space
  const restOf = (bone: BoneName, p: T.Vector3) => { const [x, y, z] = J[bone]; return p.clone().sub(v(x, y, z)); };
  const worldAt = (bone: BoneName, rest: T.Vector3) => { const local = restOf(bone, rest), out = new T.Vector3(); return () => bones[bone].localToWorld(out.copy(local)); };
  const u3 = (p: T.Vector3) => p.clone().multiplyScalar(MU);   // (design metres -> the skeleton's units)
  const CHEST = mv(PORT.x, PORT.y, PORT.z), HAND = SC ? u3(SC.hand) : mv(.184, .34, -.006), BACK = SC ? u3(SC.back) : mv(0, .47, bellR(.47) * BELL_Z + .004);
  // the cage his right hand becomes (to catch and hold the spark)
  const formLight = new T.MeshStandardMaterial({ color: '#c6f6ee', emissive: '#6ee0d4', emissiveIntensity: 1.1, roughness: .3 });
  // The same cells carry an incoming signal and Zip's improvised answer.
  formLight.name = 'Zip signal';
  const idleLight = formLight.emissive.clone(), incoming = new T.Color('#bc9bff'), replyLight = new T.Color('#ffbe62');
  let noteAge = Infinity, answering = false;
  const cageSkin = naniteSkin(formLight, { pattern: false, key: 'zip-form-light' });
  const cage = new T.Group(); cage.position.copy(restOf('HandR', HAND)); cage.visible = false; bones.HandR.add(cage);
  for (const [ax, ay] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2], [Math.PI / 4, Math.PI / 4]]) { const r = new T.Mesh(new T.TorusGeometry(.09, .007, 8, 40), formLight); r.rotation.set(ax, ay, 0); cage.add(r); }
  cage.add(new T.Mesh(new T.SphereGeometry(.03, 16, 12), formLight));
  // wings from his back (to fly)
  const wingMat = new T.MeshPhysicalMaterial({ color: '#f4f0e8', roughness: .3, metalness: .04, clearcoat: .85, clearcoatRoughness: .14, iridescence: .45, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 420] });
  const wingSkin = naniteSkin(wingMat, { cell: .022, seam: .12, spark: .8, key: 'zip-wing' });
  const wings = new T.Group(); wings.position.copy(restOf('Chest', BACK)); wings.visible = false; bones.Chest.add(wings);
  // three long feathers a side, fanned up and swept back, each with a spine of light
  const feather = (() => {
    const sh = new T.Shape(); sh.moveTo(0, -.025); sh.quadraticCurveTo(.25, -.075, .56, -.006); sh.quadraticCurveTo(.3, .07, 0, .03); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 2, curveSegments: 16 }); g.translate(0, 0, -.006); return g;
  })();
  const spine = new T.BoxGeometry(.46, .007, .022).translate(.25, .002, 0);
  const spineMat = new T.MeshStandardMaterial({ color: '#c6f6ee', emissive: '#6ee0d4', emissiveIntensity: 1.1, roughness: .3 });
  const spineSkin = naniteSkin(spineMat, { pattern: false, key: 'zip-form-light' });
  wingMat.side = T.DoubleSide;
  const wingMeshes: T.Mesh[] = [];
  for (const side of [1, -1]) {
    const half = new T.Group(); half.scale.x = side; half.position.x = side * .05; half.rotation.y = -side * .4; wings.add(half);
    [[-.05, 1], [.32, .92], [.66, .78]].forEach(([fan, len], i) => {
      const f = new T.Mesh(feather, wingMat); f.castShadow = true; f.rotation.z = fan; f.scale.setScalar(len); f.position.z = i * .012; half.add(f); wingMeshes.push(f);
      const sp = new T.Mesh(spine, spineMat); sp.rotation.z = fan; sp.scale.setScalar(len); sp.position.z = i * .012 + .012; half.add(sp);
    });
  }
  const forms: Record<ZipForm, { k: number; on: boolean }> = { chest: { k: 0, on: false }, cage: { k: 0, on: false }, wings: { k: 0, on: false }, signal: { k: 0, on: false } };
  const chestAt = worldAt('Chest', CHEST), handAt = worldAt('HandR', HAND), backAt = worldAt('Chest', BACK);
  const tipAt = (side: number) => { const out = new T.Vector3(); return () => wingMeshes[side > 0 ? 1 : 4].localToWorld(out.set(.5, 0, 0)); };
  function shift(form: ZipForm, on: boolean) {
    const f = forms[form]; if (f.on === on) return; f.on = on;
    root.updateMatrixWorld(true);
    // the matter crosses: out of the body into the new form, or back
    if (form === 'chest') { const ring = Array.from({ length: 6 }, (_, i) => { const p = new T.Vector3(); return () => chestAt().clone().add(p.set(Math.cos(i) * .13, Math.sin(i * 1.7) * .11, -.07)); }); for (const r of ring) on ? swarm.stream(chestAt, r, 8, .6, { spread: .03, curl: .09 }) : swarm.stream(r, chestAt, 8, .6, { spread: .03, curl: .09 }); }
    if (form === 'cage') on ? swarm.stream(handAt, handAt, 36, .7, { spread: .02, curl: .11 }) : swarm.stream(handAt, chestAt, 40, .9, { spread: .04, curl: .18 });
    if (form === 'wings') for (const sd of [1, -1]) on ? swarm.stream(backAt, tipAt(sd), 55, .9, { spread: .03, curl: .15, stagger: .45 }) : swarm.stream(tipAt(sd), backAt, 55, .8, { spread: .06, curl: .12, stagger: .3 });
    // signal: the whole body comes apart into a river of motes (he travels as light) and re-forms at the other end
    if (form === 'signal') on ? swarm.stream(chestAt, chestAt, 140, 1.1, { spread: .21, curl: .3, stagger: .6 }) : swarm.stream(chestAt, chestAt, 140, .9, { spread: .3, curl: .24, stagger: .5 });
  }
  // at rest, now and then a few motes lift off him and settle back (he is never quite still)
  const restSpots = (SC ? SC.rest.map(([b, p]) => [b, u3(p)] as [BoneName, T.Vector3]) : [['Head', mv(.1, .86, .05)], ['Head', mv(-.12, .79, .07)], ['Chest', mv(.1, .49, .06)], ['Chest', mv(-.1, .43, .08)], ['UpperArmR', mv(.15, .46, 0)], ['UpperArmL', mv(-.15, .44, 0)],
    ...EAR_CODE.map((e, i) => [i ? 'EarR' : 'EarL', u3(e.root.clone().addScaledVector(e.d, e.L * .8))]), ['Hips', mv(.08, .33, .12)]] as [BoneName, T.Vector3][]).map(([b, p]) => worldAt(b, p));
  let driftT = 1.5;
  function tickDrift(dt: number, still: boolean) {
    driftT -= dt; if (driftT > 0) return;
    driftT = still ? 1.2 + Math.random() * 2.5 : 3 + Math.random() * 3;
    const at = restSpots[Math.floor(Math.random() * restSpots.length)];
    swarm.stream(at, at, still ? 5 : 3, 1.6, { spread: .02, curl: .1, stagger: .5 });
  }
  // the soles' heel and toe (the feet are lifted so the lower one stays on the ground: see update)
  const soles = (['FootL', 'FootR'] as BoneName[]).map((b, i) => (SC ? SC.soles[i].map(u3) : [mv((i ? 1 : -1) * .072, 0, .01), mv((i ? 1 : -1) * .072, 0, -.075)]).map(p => worldAt(b, p)));
  // in fast motion his hands and feet trail a few motes (bible §4: the swarm shows)
  const trailFrom = (SC ? SC.trail.map(([b, p]) => [b, u3(p)] as [BoneName, T.Vector3]) : [['HandL', mv(-.184, .33, -.006)], ['FootR', mv(.072, .02, -.04)], ['HandR', mv(.184, .33, -.006)], ['FootL', mv(-.072, .02, -.04)]] as [BoneName, T.Vector3][]).map(([b, p]) => worldAt(b, p));
  let trailT = 0, trailI = 0; const behind = new T.Vector3();
  function tickTrail(dt: number, speed: number) {
    if (speed < 2.3) return; trailT -= dt; if (trailT > 0) return; trailT = .07;
    const from = trailFrom[trailI++ % trailFrom.length], ry = root.rotation.y;
    behind.copy(from()).add(v(Math.sin(ry) * .28, .05, Math.cos(ry) * .28));
    swarm.stream(from, behind.clone(), 2, .45, { spread: .012, curl: .05, stagger: .05 });
  }
  const SIGNAL_HEART = SC ? u3(v(0, SC.ring.c.y, 0)) : mv(0, .46, 0);
  const bodyMeshes: T.Mesh[] = []; root.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) bodyMeshes.push(o as T.Mesh); });
  let sigT = 0, pulseK = 0;
  // ...and a bloom of that light round his middle, seen from any side (the follow camera is behind him: the open
  // chest alone can't be seen from there). One soft sprite, drawn only while it flares.
  const bloomTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d')!; const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const bloom = new T.Sprite(new T.SpriteMaterial({ map: bloomTex, color: '#9ff4e8', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  bloom.visible = false; bloom.frustumCulled = false; bloom.renderOrder = 6;
  // and a ring of it that leaves his middle, level, and widens (it reads against the world on either side of him)
  const wave = new T.Mesh(new T.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#9ff4e8', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide }));
  wave.visible = false; wave.frustumCulled = false; wave.renderOrder = 6; wave.position.y = PORT.y * MU; root.add(wave);
  // a word or a spark going in: his lights flare and a puff of motes leaves the open chest
  function pulse(k = 1) { pulseK = Math.max(pulseK, k); root.updateMatrixWorld(true); swarm.stream(chestAt, chestAt, Math.round(10 + 14 * k), .5, { spread: .085 * k + .025, curl: .18, stagger: .15 }); }
  // the heart of the signal: a soft ball of light (what is left of him) that swells as the body goes
  const core = new T.Mesh(new T.IcosahedronGeometry(1, 2), new T.MeshBasicMaterial({ color: '#9ff4e8', transparent: true, opacity: .0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  core.position.copy(restOf('Chest', SIGNAL_HEART)); core.scale.setScalar(.03); core.visible = false;   // (small from the start: main.ts stands him by his box)
  core.frustumCulled = false; bones.Chest.add(core);
  bloom.position.copy(core.position); bones.Chest.add(bloom);
  function tickForms(dt: number) {
    for (const f of Object.values(forms)) f.k = Math.min(1, Math.max(0, f.k + (f.on ? 1 : -1) * dt / .6));
    const c = forms.chest.k, h = forms.cage.k, w = forms.wings.k, g = ss(0, 1, forms.signal.k);
    // the chest opens round the porthole; the right hand comes apart and the cage grows in its place
    for (const sk of skins) {
      sk.cut(0, CHEST, ss(0, 1, c) * .1 * ringK); sk.cut(1, HAND, ss(0, .55, h) * .092);
      // as a signal he implodes: cells far from his heart go first, so nothing is left floating; re-forming runs the other way
      sk.grow(SIGNAL_HEART, g > 0 ? (1 - g) * 1.9 + .002 : -1);
    }
    cage.visible = h > .3; cageSkin.grow(v(0, 0, 0), cage.visible ? ss(.3, 1, h) * .14 : -1);
    cage.rotation.y += dt * 1.6; cage.rotation.x += dt * .7;
    wings.visible = w > .01; wingSkin.grow(v(0, 0, 0), wings.visible && w < 1 ? ss(0, 1, w) * .72 : -1); spineSkin.grow(v(0, 0, 0), wings.visible && w < 1 ? ss(.15, 1, w) * .6 : -1);
    wings.children.forEach((half, i) => { half.rotation.z = Math.sin(t * 2.2 + i) * .06 * w; });
    // as a signal he is only light: the body, scarf and face are gone and motes stream off him all the while
    for (const m of bodyMeshes) m.visible = g < (m.material === cloth ? .5 : .985);
    core.visible = g > .05; (core.material as T.MeshBasicMaterial).opacity = Math.min(.9, ss(.15, .9, g) * (.75 + Math.sin(t * 7) * .15));
    core.scale.setScalar(.03 + ss(.1, 1, g) * (.1 + Math.sin(t * 5) * .012));
    if (g > .5) { sigT -= dt; if (sigT < 0) { sigT = .12; swarm.stream(chestAt, chestAt, 14, .7, { spread: .18, curl: .27, stagger: .6 }); } }
    wingSkin.tick(t, .6); cageSkin.tick(t, 1); swarm.tick(dt);
    return c;
  }

  // ---------------------------------------------------------------- procedural clips
  const mixer = new T.AnimationMixer(root);
  const clips = proceduralClips(bones);
  const actions: Record<string, T.AnimationAction> = {};
  const install = (list: T.AnimationClip[]) => {
    for (const c of list) {
      const a = mixer.clipAction(c); actions[c.name] = a;
      if (['Wave', 'Cheer'].includes(c.name)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = false; }
      else { a.play(); a.setEffectiveWeight(c.name === 'Idle' ? 1 : 0); }
    }
  };
  install(clips);

  // ---------------------------------------------------------------- runtime state
  let t = 0, blinkAt = 2 + Math.random() * 3, blink = 0, gesture: T.AnimationAction | null = null, talkGlow = 0;
  let lookTarget: T.Vector3 | null = null, talkWas = 0, flickAt = 3;
  /** each ear's axes at its root, from its direction as drawn (root to tip): `up` turns the tip toward the sky, `back` toward
   *  his back, `tip` about his left-right axis (the poses are the same numbers for any ear's shape) */
  const earAxes = EAR_DIRS.map((d, i) => { const n = d.clone().normalize(), ax = (a: T.Vector3) => { const c = new T.Vector3().crossVectors(n, a); return c.lengthSq() > 1e-6 ? c.normalize() : new T.Vector3(1, 0, 0); };
    return { up: ax(v(0, 1, 0)), back: ax(v(0, 0, 1)), tip: v(1, 0, 0), fold: new T.Vector3().crossVectors(EARS[i].n, n).normalize() }; });
  const earFold = [0, 0];
  let earSeed = 20261212; const earRand = () => { earSeed = (Math.imul(earSeed, 1664525) + 1013904223) >>> 0; return earSeed / 4294967296; }; const headLook = new T.Euler();
  const earVel = [0, 0], earAng = [0, 0], earP = [new T.Vector3(), new T.Vector3()], earV = [new T.Vector3(), new T.Vector3()], scarfLag = new T.Vector3(); let lastYaw = 0, smoothSpeed = 0;
  const q = new T.Quaternion(), e = new T.Euler(), tmp = new T.Vector3(), footW = new T.Vector3();
  // secondary motion is layered on the clips' pose: each frame starts from the clips' last pose
  // (bones a clip doesn't animate: from rest), never from rest itself (kit/pose-hold.ts)
  const base = poseBase(ORDER.map(n => bones[n]));
  // (no clip moves these bones' places: the startle's gaps are set from rest each frame)
  const gapRest = (['Head', 'UpperArmL', 'UpperArmR', 'EarL', 'EarR'] as BoneName[]).map(n => [n, bones[n].position.clone()] as const);

  function update(dt: number, speed: number, reduced: boolean) {
    base.restore();
    t += dt;
    charms.tick(dt, reduced ? 0 : Math.min(1, speed * .15) * Math.sin(t * 9), forms.signal.k > .5);
    smoothSpeed += (speed - smoothSpeed) * Math.min(1, dt * 8);
    // locomotion blend: idle -> walk (<=1.6 m/s) -> jog (3.15 m/s)
    const s = reduced ? 0 : smoothSpeed;
    const wWalk = T.MathUtils.clamp(s / 1.6, 0, 1) * (1 - T.MathUtils.clamp((s - 1.6) / 1.4, 0, 1));
    const wJog = T.MathUtils.clamp((s - 1.6) / 1.4, 0, 1);
    const wIdle = 1 - Math.max(wWalk, wJog);
    actions.Idle?.setEffectiveWeight(wIdle);
    actions.Walk?.setEffectiveWeight(wWalk);
    actions.Jog?.setEffectiveWeight(wJog);
    // keep feet from sliding: playback rate follows speed (his stride is 0.6 of the clips', so his steps are quicker)
    if (actions.Walk) actions.Walk.timeScale = Math.max(.6, s / (1.2 * ZIP_SCALE));
    if (actions.Jog) actions.Jog.timeScale = Math.max(.7, s / (2.9 * ZIP_SCALE));
    if (gesture && !gesture.isRunning()) gesture = null;
    if (gesture) { actions.Idle?.setEffectiveWeight(wIdle * .3); }
    mixer.update(reduced ? 0 : dt); base.keep();
    // (P1-Z5) a stance limit, where his form has one (the sculpt's: ZIP_SCULPT_STANCE): no foot swings more than maxIn
    // toward his middle from where it is drawn; past that its leg turns back out at the hip, about his forward axis
    if (STANCE) { root.updateMatrixWorld(true); const fwd = v(0, 0, 1).transformDirection(root.matrixWorld);
      (['L', 'R'] as const).forEach((s, i) => { const side = i ? 1 : -1, UL = bones[`UpperLeg${s}`], f = root.worldToLocal(bones[`Foot${s}`].getWorldPosition(tmp)), h = root.worldToLocal(UL.getWorldPosition(footW));
        const over = (J[`Foot${s}`][0] - f.x) * side - STANCE.maxIn / ZIP_SCALE; if (over <= 0) return;
        const ax = fwd.clone().applyQuaternion(UL.parent!.getWorldQuaternion(q).invert()), ang = Math.asin(Math.min(1, over / Math.max(1e-3, Math.hypot(f.x - h.x, f.y - h.y))));
        UL.quaternion.premultiply(q.setFromAxisAngle(ax, side * ang)); UL.updateMatrixWorld(true); });
    }
    // (P1-Z2) the library clips crouch his hips (their idle sank his soles 1.8 cm): lift the hips so the lower foot stands
    // where it stands at rest (the clips move only rotations and the hips' place, so this never piles up)
    root.updateMatrixWorld(true);
    { let fy = 1e9; for (const f of soles) for (const at of f) fy = Math.min(fy, at().y); fy -= root.position.y;
      if (fy < 0) bones.Hips.position.y -= fy / ZIP_SCALE; }

    // secondary motion after the clips: head look-at (yaw/pitch limited)
    if (lookTarget && !reduced) {
      root.updateMatrixWorld(true);
      bones.Neck.getWorldPosition(tmp);
      const local = root.worldToLocal(lookTarget.clone()).sub(root.worldToLocal(tmp.clone()));
      const yaw = T.MathUtils.clamp(Math.atan2(-local.x, -local.z), -1.0, 1.0);
      const pitch = T.MathUtils.clamp(Math.atan2(local.y, Math.hypot(local.x, local.z)), -.35, .45);
      headLook.x += (pitch * .8 - headLook.x) * Math.min(1, dt * 5);
      headLook.y += (yaw - headLook.y) * Math.min(1, dt * 5);
    } else { headLook.x *= 1 - Math.min(1, dt * 3); headLook.y *= 1 - Math.min(1, dt * 3); }
    // gaze stabilisation: keep the visor near level even when a clip leans the torso
    root.updateMatrixWorld(true);
    const hf = new T.Vector3(0, 0, -1).applyQuaternion(bones.Head.getWorldQuaternion(q));
    const pitchFix = -Math.asin(T.MathUtils.clamp(hf.y, -1, 1)) * .65;
    q.setFromEuler(e.set(headLook.x + pitchFix, headLook.y * .7, 0)); bones.Head.quaternion.multiply(q);
    q.setFromEuler(e.set(0, headLook.y * .3, 0)); bones.Neck.quaternion.multiply(q);

    // fins: damped springs driven by turning and speed, with an occasional twitch (short fins: a smaller swing than ears)
    const yawNow = root.rotation.y, turn = T.MathUtils.clamp((yawNow - lastYaw) / Math.max(dt, 1e-3), -6, 6); lastYaw = yawNow;
    for (let i = 0; i < 2; i++) {
      const target = -s * .012 + (i ? -1 : 1) * turn * .016;   // (P1-Z5: feelings and flicks: ZIP_EARS, below)
      earVel[i] += ((target - earAng[i]) * 110 - earVel[i] * 10) * dt; earAng[i] += earVel[i] * dt;
    }
    if (!reduced) {
      bones.EarR.quaternion.multiply(q.setFromEuler(e.set(earAng[0], 0, -earAng[0] * .3)));
      bones.EarL.quaternion.multiply(q.setFromEuler(e.set(earAng[1], 0, earAng[1] * .3)));
      // scarf trails behind with speed and flutters (a negative turn about x swings the hanging tail back, +z)
      scarfLag.x += ((s * .09) - scarfLag.x) * Math.min(1, dt * 4);
      const flutter = Math.sin(t * (4 + s * 2)) * (.05 + s * .03);
      bones.Scarf1.quaternion.multiply(q.setFromEuler(e.set(-(scarfLag.x * .3 + flutter * .2), 0, turn * .015)));
      bones.Scarf2.quaternion.multiply(q.setFromEuler(e.set(-(scarfLag.x * .7 + flutter), 0, 0)));
      bones.Scarf3.quaternion.multiply(q.setFromEuler(e.set(-(scarfLag.x * .8 + flutter * 1.4), 0, 0)));
    }
    // blink; the eyes take the shape of what he feels (his line's, or what the story says), and his lights
    // brighten with his voice (the eyes, the line, the glows between his parts pulse as he talks)
    if (t > blinkAt) { blink = 1; blinkAt = t + 2.2 + Math.random() * 3.5; }
    blink = Math.max(0, blink - dt * 9);
    const cue = faceCue('Zip'), name = cue?.feel ?? feltZip ?? '', f = ZIP_FEEL[name] ?? [0, 0, 0, 0, 0];
    for (let k = 0; k < 5; k++) feelNow[k] += (f[k] - feelNow[k]) * Math.min(1, dt * 6);
    // (P1-Z5) the ears act (Desmic: bunny ears, expressive): each feeling's pose (ZIP_EARS), reached on a spring of its own
    // rate, plus listening (the nearer ear turns toward whom he looks at while he is quiet), talking (a light bob and a
    // lift on each rise of his voice) and now and then a single flick (seeded). Added on top of the motion springs.
    if (!reduced) {
      const P = ZIP_EARS[name] ?? ZIP_EARS[''], w = 2 * Math.PI / ZIP_EARS_ALT;
      const listen = lookTarget && talkGlow < .2 ? T.MathUtils.clamp(headLook.y, -1, 1) : 0;   // + : the one he looks at is at his left
      const rise = (cue?.talk ?? 0) - talkWas; talkWas = cue?.talk ?? 0;
      if (t > flickAt) { flickAt = t + 2.5 + earRand() * 6; earV[earRand() < .5 ? 0 : 1].x -= (1.6 + earRand()) * P.rate / 6; }   // (a twitch outward, about .25 rad on any spring: inward it met the head)
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1, pose = i ? P.R : P.L, near = side < 0 ? Math.max(0, listen) : Math.max(0, -listen);
        tmp.set(pose[0] + near * .12 + talkGlow * .05 * Math.sin(t * 7.5 + i), pose[1] - near * .45, pose[2]);
        if (P.alt) tmp.x += P.alt * Math.sin(t * w + i * Math.PI);
        if (rise > .25) earV[i].x += 2.5 * rise;
        const k = P.rate * P.rate, c = 2 * P.settle * P.rate;
        earV[i].addScaledVector(tmp.sub(earP[i]), k * dt).addScaledVector(earV[i], -c * dt); earP[i].addScaledVector(earV[i], dt);
        const [up, back, tip] = earP[i].toArray(), ax = earAxes[i];
        (i ? bones.EarR : bones.EarL).quaternion.multiply(q.setFromAxisAngle(ax.up, up)).multiply(q.setFromAxisAngle(ax.back, back)).multiply(q.setFromAxisAngle(ax.tip, tip));
        // the bend part-way up: back (+) or forward (-), eased at the pose's own rate
        earFold[i] += ((P.fold?.[i] ?? 0) - earFold[i]) * Math.min(1, dt * P.rate * .6);
        (i ? bones.EarR2 : bones.EarL2).quaternion.multiply(q.setFromAxisAngle(ax.fold, earFold[i]));
      }
    }
    // startled: the gaps between his parts open by a centimetre and close again (bible §4)
    if (name !== feltWas) { if (name === 'shocked' || name === 'afraid') startle = 1; feltWas = name; }
    startle = Math.max(0, startle - dt * 1.6);
    const gap = (reduced ? 0 : Math.sin(Math.min(1, startle) * Math.PI) * .01) / ZIP_SCALE;
    for (const [n, p] of gapRest) { const b = bones[n]; b.position.copy(p); if (n === 'Head') b.position.y += gap; else if (n.startsWith('UpperArm')) b.position.x += (n.endsWith('R') ? 1 : -1) * gap; else b.position.y += gap * .5; }
    const inf = eyeMesh?.morphTargetInfluences;
    if (inf) {
      inf[0] = blink > 0 ? Math.sin(blink * Math.PI) : 0; inf[1] = feelNow[0]; inf[2] = feelNow[1]; inf[3] = feelNow[2];
      inf[4] = Math.min(1, talkGlow * 1.5); inf[5] = feelNow[3]; inf[6] = feelNow[4];
    }
    talkGlow += ((cue?.talk ?? 0) - talkGlow) * Math.min(1, dt * 20);
    for (const sk of skins) sk.tick(t, Math.max(talkGlow * 1.2, smoothSpeed / 3.2 * .6, feelNow[0] * .4));
    const open = tickForms(dt); if (!reduced) { tickDrift(dt, s < .2); tickTrail(dt, s); }
    if (noteAge !== Infinity) {
      noteAge += dt;
      const phase = Math.min(1, noteAge / (answering ? .94 : .53));
      const tint = reduced && !answering ? 0 : Math.sin(Math.PI * phase) ** 2;
      formLight.emissive.copy(idleLight).lerp(answering ? replyLight : incoming, tint);
      if (phase === 1) noteAge = Infinity;
    }
    pulseK = Math.max(0, pulseK - dt * 2.2);
    bloom.visible = wave.visible = pulseK > .01;
    if (bloom.visible) { (bloom.material as T.SpriteMaterial).opacity = Math.min(1, pulseK * 1.3); bloom.scale.setScalar(.7 + .6 * (1 - pulseK)); (wave.material as T.MeshBasicMaterial).opacity = Math.min(1, pulseK * 1.6); wave.scale.setScalar(.22 + .62 * (1 - pulseK)); }
    light.emissiveIntensity = .65 + talkGlow * 1.1 + open * .9 + pulseK * 2.6;
    // (P1-Z5) ...and on the material actually drawn: main.ts draws a Lambert copy of each of his materials (and the near
    // fade a clone of that), which kept its intensity from the copy (.9). The drawn one keeps its own resting value and takes
    // the same rise, so he looks the same at rest and flares when he talks, opens or a word goes in.
    { const dm = eyeMesh?.material as T.MeshStandardMaterial | undefined;
      if (dm && dm !== light) { const b = dm.userData.litBase ??= dm.emissiveIntensity; dm.emissiveIntensity = b + light.emissiveIntensity - .65; } }
  }
  function play(name: string) {
    const a = actions[name]; if (!a) return;
    a.reset(); a.setEffectiveWeight(1); a.fadeIn(.2); a.play(); gesture = a;
  }
  // 1.05 m: the whole rig, clips and all, drawn at his size (set last: the skeleton was bound at 1)
  root.scale.setScalar(ZIP_SCALE);
  return {
    root, skeleton, bones, mixer, actions, update,
    wave: () => play('Wave'), cheer: () => play('Cheer'),
    lookAt: (w) => { lookTarget = w ? w.clone() : null; },
    /** what he feels, until told otherwise (kit/face-rig.ts names; null: his usual face) */
    feel: (n: string | null) => { feltZip = n; },
    signalNote(reply: boolean) { answering = reply; noteAge = 0; },
    shift, pulse, view: (h: number, f: number) => swarm.view(h, f),
    charms: (n: number, ring = false) => charms.set(n, ring),
    get forms() { return { chest: forms.chest.k, cage: forms.cage.k, wings: forms.wings.k, signal: forms.signal.k }; },
    useClips(list) {
      // Library clips replace procedural ones with the same name.
      // (P1-Z4) they were baked on the code-built skeleton: their hips' place is moved by the difference of the rests
      const dh = J.Hips.map((x, i) => i < 3 ? (x as number) - (JOINTS.Hips[i] as number) : 0);
      if (dh.some(x => x !== 0)) list = list.map(c => { const k = c.clone(); for (const tr of k.tracks) if (tr.name === 'Hips.position') { const V = tr.values; for (let i = 0; i < V.length; i++) V[i] += dh[i % 3]; } return k; });
      for (const c of list) { const old = actions[c.name]; if (old) { old.stop(); mixer.uncacheAction(old.getClip()); } }
      install(list);
    },
  };
}

// ---------------------------------------------------------------- procedural clips
// Rotations are local Euler offsets from the arms-down rest pose, sampled into
// quaternion tracks. Forward is -Z: +X rotation swings a hanging limb forward.
export function proceduralClips(bones: Record<string, T.Bone>): T.AnimationClip[] {
  const tracks = (dur: number, fps: number, pose: (p: number) => Partial<Record<BoneName, [number, number, number]>>, hipsY?: (p: number) => number) => {
    const n = Math.round(dur * fps) + 1, times = new Float32Array(n);
    const per = new Map<string, number[]>(); const hy: number[] = [];
    for (let i = 0; i < n; i++) {
      const tt = i / (n - 1); times[i] = tt * dur;
      const p = pose(tt);
      for (const [b, r] of Object.entries(p) as [BoneName, [number, number, number]][]) {
        const qq = new T.Quaternion().setFromEuler(new T.Euler(r[0], r[1], r[2]));
        const arr = per.get(b) ?? []; arr.push(qq.x, qq.y, qq.z, qq.w); per.set(b, arr);
      }
      if (hipsY) hy.push(bones.Hips.position.x, bones.Hips.position.y + hipsY(tt), bones.Hips.position.z);
    }
    const out: T.KeyframeTrack[] = [...per].map(([b, v]) => new T.QuaternionKeyframeTrack(`${b}.quaternion`, times, v));
    if (hipsY) out.push(new T.VectorKeyframeTrack('Hips.position', times, hy));
    return out;
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, max = Math.max;
  const armsDown = .06; // arms hang slightly out from the body
  const idle = new T.AnimationClip('Idle', 4, tracks(4, 30, p => {
    const b = sin(p * TAU), b2 = sin(p * TAU * 2);
    return {
      Spine: [b * .015, 0, 0], Chest: [b * .02, b2 * .01, 0], Neck: [-b * .015, 0, 0], Head: [0, sin(p * TAU + 1) * .05, b2 * .015],
      UpperArmR: [.03 + b * .02, 0, armsDown], UpperArmL: [.03 - b * .02, 0, -armsDown],
      LowerArmR: [-.12, 0, 0], LowerArmL: [-.12, 0, 0],
      Hips: [0, 0, sin(p * TAU) * .012],
    };
  }, p => sin(p * TAU * 2) * .006));
  const gait = (name: string, dur: number, amp: number, knee: number, lean: number, bob: number, arm: number, elbow: number) =>
    new T.AnimationClip(name, dur, tracks(dur, 60, p => {
      const a = p * TAU, L = sin(a), R = -L;
      const kneeL = -max(0, sin(a + 1.4)) * knee - .05, kneeR = -max(0, sin(a + Math.PI + 1.4)) * knee - .05;
      return {
        Hips: [0, sin(a) * .08, 0], Spine: [lean * .5, -sin(a) * .06, 0], Chest: [lean * .5, -sin(a) * .1, 0],
        Neck: [-lean * .6, sin(a) * .05, 0], Head: [-lean * .3, sin(a) * .06, 0],
        UpperLegR: [L * amp, 0, 0], UpperLegL: [R * amp, 0, 0],
        LowerLegR: [kneeL, 0, 0], LowerLegL: [kneeR, 0, 0],
        FootR: [-L * amp * .35 - kneeL * .35, 0, 0], FootL: [-R * amp * .35 - kneeR * .35, 0, 0],
        UpperArmR: [R * arm, 0, armsDown + .04], UpperArmL: [L * arm, 0, -armsDown - .04],
        LowerArmR: [elbow + max(0, R) * elbow * .6, 0, 0], LowerArmL: [elbow + max(0, L) * elbow * .6, 0, 0],
      };
    }, p => -Math.abs(cos(p * TAU)) * bob + bob * .5));
  const walk = gait('Walk', 1.0, .42, .75, .06, .03, .38, .25);
  const jog = gait('Jog', .72, .66, 1.25, .2, .06, .7, 1.05);
  const wave = new T.AnimationClip('Wave', 1.9, tracks(1.9, 30, p => {
    const up = p < .15 ? p / .15 : p > .85 ? (1 - p) / .15 : 1, e = up * up * (3 - 2 * up);
    const w = sin(p * TAU * 3) * .45 * e;
    return {
      UpperArmR: [.05 * e, 0, armsDown + e * 2.45], LowerArmR: [0, 0, w + e * .25], HandR: [0, 0, w * .4],
      Chest: [0, e * .08, -e * .04], Head: [0, e * .12, e * .1],
    };
  }));
  const cheer = new T.AnimationClip('Cheer', 1.4, tracks(1.4, 30, p => {
    const up = p < .2 ? p / .2 : p > .8 ? (1 - p) / .2 : 1, e = up * up * (3 - 2 * up), hop = sin(p * TAU * 2);
    return {
      UpperArmR: [0, 0, armsDown + e * 2.7], UpperArmL: [0, 0, -armsDown - e * 2.7],
      LowerArmR: [0, 0, e * .3], LowerArmL: [0, 0, -e * .3], Chest: [-e * .12, 0, 0], Head: [-e * .15, 0, 0],
      UpperLegR: [max(0, hop) * .2 * e, 0, 0], UpperLegL: [max(0, hop) * .2 * e, 0, 0],
      LowerLegR: [-max(0, hop) * .4 * e, 0, 0], LowerLegL: [-max(0, hop) * .4 * e, 0, 0],
    };
  }, p => Math.max(0, sin(p * Math.PI * 4)) * .07 * (p > .15 && p < .85 ? 1 : 0)));
  return [idle, walk, jog, wave, cheer];
}

// Library clips baked for Zip's skeleton by tools/bake-ual.js (Quaternius UAL, CC0).
export async function loadBakedClips(url: string): Promise<T.AnimationClip[]> {
  const res = await fetch(url); if (!res.ok) throw Error(`clips unavailable (${res.status})`);
  // (task AN1) a clip says its frame count (older files: from the hips); a file baked without a hips track (the Warden's
  // upper body) has none; meta.hipsBone names the bone the hips' place drives (default Hips)
  const data = await res.json() as { meta?: { hipsBone?: string }, clips: { name: string, duration: number, fps: number, frames?: number, tracks: Record<string, number[]>, hips?: number[] }[] };
  const hipsBone = data.meta?.hipsBone ?? 'Hips';
  return data.clips.map(c => {
    const n = c.frames ?? (c.hips ? c.hips.length / 3 : Object.values(c.tracks)[0].length / 4), times = new Float32Array(n);
    for (let i = 0; i < n; i++) times[i] = Math.min(c.duration, i / c.fps);
    const tracks: T.KeyframeTrack[] = Object.entries(c.tracks).map(([bone, q]) => new T.QuaternionKeyframeTrack(`${bone}.quaternion`, times, q));
    if (c.hips) tracks.push(new T.VectorKeyframeTrack(`${hipsBone}.position`, times, c.hips));
    return new T.AnimationClip(c.name, c.duration, tracks);
  });
}
