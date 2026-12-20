import * as T from 'three';
import type { LakeWall } from '../kit/lake-wall';
import { OA_SHORE, OA_WALL, OA_TREE_LOOK, OA_BED_PAINT, OA_LAKE, OA_RAIL } from '../worlds/first-words-city';

// The opening area's painted things (task OA1, second pass; paintings 39 and 34). Built by court-place.ts:
//  - paintAtlas(): one small canvas atlas of painted shapes (blossom cluster, fern, broad leaves, a flower spike, a leaf
//    cluster, a petal), white with alpha, tinted per instance;
//  - reshadeTree(material): the Meshy tree's hard red shards repainted as soft layered leaf masses in three reds (deep
//    crimson shade, coral, sunlit orange-pink tips) shaded round the canopy's mass, its trunk indigo;
//  - leafCards / petals: a card layer of leaf clusters over the canopy, and petals falling from it now and then;
//  - paintBeds: soft flower masses for the beds (low leaf mounds, fern and broad leaves round them, blossom in drifts of
//    three colours, a few tall spikes);
//  - buildShore: the far shore's town on the wall of water, from the Meshy pieces' small copies in rows along the curve;
//  (third pass) - facadeGeometry: the shore's house as a painted front (folded cream, coral roof edge, lit windows), made here;
//  - warmRock: the hanging isles' rock repainted cream to rose in light, violet in shade;
//  - buildLake: the calm lake between the court's edge and the wall's foot; buildRail: the low wooden rail on the water side.

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

/** the atlas: 3 x 2 cells; cell(i) gives its uv offset and size */
export const ATLAS = { blossom: 0, fern: 1, leaves: 2, spike: 3, leafClump: 4, petal: 5 };
let atlasTex: T.CanvasTexture | null = null;
export function paintAtlas(): T.CanvasTexture {
  if (atlasTex) return atlasTex;
  const N = 256, c = document.createElement('canvas'); c.width = N * 3; c.height = N * 2;
  const g = c.getContext('2d')!, r = rand(31);
  const cell = (i: number) => [(i % 3) * N, Math.floor(i / 3) * N] as const;
  const ellipse = (x: number, y: number, rx: number, ry: number, rot: number, fill: string) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.restore(); };
  // blossom cluster: many small five-petal flowers in a soft dome, light on top, shade below
  { const [ox, oy] = cell(ATLAS.blossom);
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .42, x = ox + N / 2 + Math.cos(a) * d * N, y = oy + N * .55 + Math.sin(a) * d * N * .7;
      const lum = Math.round(200 + 55 * (1 - (y - oy) / N)), rr = 8 + r() * 9;
      for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2 + r(); ellipse(x + Math.cos(b) * rr * .55, y + Math.sin(b) * rr * .55, rr * .55, rr * .34, b, `rgb(${lum},${lum},${lum})`); }
      ellipse(x, y, rr * .22, rr * .22, 0, `rgb(${lum - 70},${lum - 90},${lum - 80})`);
    } }
  // fern: arching fronds of small leaflets
  { const [ox, oy] = cell(ATLAS.fern);
    for (let f = 0; f < 7; f++) {
      const ang = -Math.PI / 2 + (f - 3) * .32 + (r() - .5) * .1, len = N * (.38 + r() * .1);
      for (let s = 0; s < 18; s++) {
        const t = s / 18, bend = t * t * .5 * Math.sign(f - 3 || 1), x = ox + N / 2 + Math.cos(ang + bend) * len * t, y = oy + N * .95 + Math.sin(ang + bend) * len * t;
        const w = (1 - t) * 16 + 3, lum = Math.round(150 + 90 * t);
        ellipse(x, y, w, 3.2, ang + bend + Math.PI / 2, `rgb(${lum},${lum},${lum})`);
      }
    } }
  // broad leaves: a few big rounded leaves from the ground
  { const [ox, oy] = cell(ATLAS.leaves);
    for (let l = 0; l < 6; l++) { const ang = -Math.PI / 2 + (l - 2.5) * .45, len = N * (.28 + r() * .12), x = ox + N / 2 + Math.cos(ang) * len * .55, y = oy + N * .96 + Math.sin(ang) * len * .55, lum = Math.round(160 + r() * 80);
      ellipse(x, y, len * .55, len * .22, ang, `rgb(${lum},${lum},${lum})`); } }
  // a tall spike of small blossoms on its stem
  { const [ox, oy] = cell(ATLAS.spike);
    g.fillStyle = 'rgb(120,120,120)'; g.fillRect(ox + N / 2 - 2, oy + N * .2, 4, N * .8);
    for (let i = 0; i < 34; i++) { const t = i / 34, y = oy + N * (.08 + t * .55), w = 10 + t * 18, x = ox + N / 2 + (r() - .5) * w * 2, lum = Math.round(255 - t * 50);
      ellipse(x, y, 9 + t * 4, 7 + t * 3, r() * 3, `rgb(${lum},${lum},${lum})`); } }
  // a leaf cluster for the great tree: pointed leaves in a fan, light on its upper side
  { const [ox, oy] = cell(ATLAS.leafClump);
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .4, x = ox + N / 2 + Math.cos(a) * d * N, y = oy + N / 2 + Math.sin(a) * d * N * .8, lum = Math.round(170 + 85 * (1 - (y - oy) / N));
      const L = 18 + r() * 16; g.save(); g.translate(x, y); g.rotate(r() * Math.PI * 2); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * .45, L, 0); g.quadraticCurveTo(0, L * .45, -L, 0);
      g.fillStyle = `rgb(${lum},${lum},${lum})`; g.fill(); g.restore(); } }
  // a petal
  { const [ox, oy] = cell(ATLAS.petal); ellipse(ox + N / 2, oy + N / 2, N * .42, N * .26, .4, 'rgb(255,255,255)'); }
  atlasTex = new T.CanvasTexture(c); atlasTex.colorSpace = T.SRGBColorSpace; atlasTex.anisotropy = 4;
  return atlasTex;
}
/** a unit card (1 x 1, its foot at y 0 unless `centred`) showing one atlas cell */
export function cardGeometry(i: number, centred = false) {
  const g = new T.PlaneGeometry(1, 1); if (!centred) g.translate(0, .5, 0);
  const uv = g.attributes.uv as T.BufferAttribute, cx = i % 3, cy = Math.floor(i / 3);
  for (let k = 0; k < uv.count; k++) uv.setXY(k, (cx + uv.getX(k)) / 3, 1 - (cy + 1 - uv.getY(k)) / 2);
  return g;
}
/** crossed cards (two planes at right angles) */
export function crossedCards(i: number) {
  const a = cardGeometry(i), b = cardGeometry(i); b.rotateY(Math.PI / 2);
  const out = new T.BufferGeometry(), n = a.attributes.position.count;
  const join = (k: string, size: number) => { const x = new Float32Array(n * 2 * size); x.set(a.attributes[k].array as Float32Array); x.set(b.attributes[k].array as Float32Array, n * size); out.setAttribute(k, new T.BufferAttribute(x, size)); };
  join('position', 3); join('normal', 3); join('uv', 2);
  const ia = Array.from(a.index!.array as ArrayLike<number>); out.setIndex([...ia, ...ia.map(v => v + n)]);
  return out;
}
const cardMat = () => new T.MeshLambertMaterial({ map: paintAtlas(), alphaTest: .42, side: T.DoubleSide });

/** the great tree's material repainted: red texels become soft layered leaf masses in three reds, shaded round the canopy's
 *  own mass (a normal bent toward the canopy's flattened round); dark texels below it the indigo trunk */
export function reshadeTree(m: T.MeshStandardMaterial) {
  const L = OA_TREE_LOOK, c = (s: string) => new T.Color(s);
  const U = { uDeep: { value: c(L.deep) }, uCoral: { value: c(L.coral) }, uTip: { value: c(L.tip) }, uTrunk: { value: c(L.trunk) }, uUnder: { value: c(L.under) } };
  const before = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (sh, r) => {
    before(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaP; varying vec3 vOaN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vOaP = position;
  { vec3 d = (position - vec3(0., ${L.centreY.toFixed(3)}, 0.)) * vec3(1., ${L.flat.toFixed(2)}, 1.);
    #ifdef USE_INSTANCING
    d = mat3(instanceMatrix) * d;
    #endif
    vOaN = normalize(normalMatrix * d); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOaP; varying vec3 vOaN; uniform vec3 uDeep, uCoral, uTip, uTrunk, uUnder; float oaCanopy = 0.;
float oaH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float oaN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(oaH(i), oaH(i + vec3(1,0,0)), f.x), mix(oaH(i + vec3(0,1,0)), oaH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(oaH(i + vec3(0,0,1)), oaH(i + vec3(1,0,1)), f.x), mix(oaH(i + vec3(0,1,1)), oaH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 a0 = diffuseColor.rgb; float lum = dot(a0, vec3(.3, .59, .11));
    float red = smoothstep(.04, .16, a0.r - max(a0.g, a0.b)) * step(${L.canopyFrom.toFixed(3)}, vOaP.y);
    oaCanopy = red;
    // leaf masses: lighter toward the canopy's top and in broad lumps, darker under it
    float t = clamp(.6 + (vOaP.y - ${L.centreY.toFixed(3)}) * ${L.lift.toFixed(2)} + (oaN(vOaP * 9.) - .5) * .7 + (oaN(vOaP * 26.) - .5) * .18, 0., 1.);
    vec3 leaf = t < .55 ? mix(uDeep, uCoral, t / .55) : mix(uCoral, uTip, (t - .55) / .45);
    leaf *= .96 + .22 * smoothstep(.05, .5, lum);
    vec3 trunk = uTrunk * (.65 + 1.4 * lum);
    float bark = (1. - red) * (1. - smoothstep(.0, .25, a0.g - a0.r)) * (1. - smoothstep(${(L.canopyFrom + .08).toFixed(3)}, ${(L.canopyFrom + .2).toFixed(3)}, vOaP.y));
    // above the trunk what is not red is leaf in shade (not indigo bark)
    float shadeLeaf = (1. - red) * step(${(L.canopyFrom + .1).toFixed(3)}, vOaP.y);
    // (third pass) the canopy's underside in deep crimson-violet shade
    float und = 1. - smoothstep(${(L.centreY - .32).toFixed(3)}, ${(L.centreY - .14).toFixed(3)}, vOaP.y);
    leaf = mix(leaf, uUnder * (.85 + .5 * lum), und * .65);
    vec3 shadeC = mix(uDeep, uUnder, und) * (.8 + .6 * lum);
    diffuseColor.rgb = mix(mix(mix(a0, trunk, bark), shadeC, shadeLeaf), leaf, red); oaCanopy = max(red, shadeLeaf); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * oaCanopy * ${L.glow.toFixed(2)};`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  normal = normalize(mix(normal, normalize(vOaN), oaCanopy * ${L.soften.toFixed(2)}));`);
  };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + '|oa-tree';
  m.roughness = .9;
  return m;
}

/** a layer of painted leaf clusters over the great tree's canopy, and petals falling from it */
export function leafCards(tree: T.Object3D, size: [number, number, number], parent: T.Object3D) {
  const L = OA_TREE_LOOK, r = rand(91), n = L.cards + L.skirt + L.hang;
  const geo = cardGeometry(ATLAS.leafClump, true), mat = cardMat(); mat.name = 'oa-tree-cards';
  const cards = new T.InstancedMesh(geo, mat, n); cards.name = 'oa-tree-cards'; cards.castShadow = true; cards.receiveShadow = true;
  const cols = [L.deep, L.coral, L.coral, L.tip].map(s => new T.Color(s));
  tree.updateMatrixWorld(true);
  const p = new T.Vector3(), nrm = new T.Vector3(), q = new T.Quaternion(), m4 = new T.Matrix4(), s = new T.Vector3(), look = new T.Matrix4(), c = new T.Color();
  const [w, h, d] = size, cy = L.centreY;
  for (let i = 0; i < n; i++) {
    // on the canopy's flattened round, mostly its upper half and sides
    const a = r() * Math.PI * 2, e = Math.asin(r() * 1.6 - .6);
    nrm.set(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a));
    p.set(nrm.x * w * .46, cy + nrm.y * h * L.rise, nrm.z * d * .48).multiplyScalar(1);
    tree.localToWorld(p);
    const wn = nrm.clone().applyQuaternion(tree.quaternion).normalize();
    look.lookAt(new T.Vector3(), wn.clone().add(new T.Vector3((r() - .5) * .8, .4, (r() - .5) * .8)), new T.Vector3(0, 1, 0)); q.setFromRotationMatrix(look);
    const sz = (L.cardSize[0] + r() * (L.cardSize[1] - L.cardSize[0]));
    m4.compose(p, q, s.set(sz, sz * .8, sz)); cards.setMatrixAt(i, m4);
    const up = nrm.y + (r() - .5) * .6;
    cards.setColorAt(i, c.copy(cols[up < -.1 ? 0 : up < .35 ? 1 + (r() < .5 ? 1 : 0) : 3]).multiplyScalar(.9 + r() * .2));
  }
  // (third pass) the skirt: cards along the canopy's lower edge and outer rim, a little outside it, turned outward and down,
  // in the underside's crimson-violet (no shard silhouette left against the sky or the paving)
  const under = new T.Color(L.under), deep = new T.Color(L.deep);
  for (let i = L.cards; i < L.cards + L.skirt; i++) {
    const a = r() * Math.PI * 2, e = -.62 + r() * .68, out = 1.02 + r() * .1;
    nrm.set(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a));
    p.set(nrm.x * w * .46 * out, cy + nrm.y * h * L.rise * 1.08, nrm.z * d * .48 * out); tree.localToWorld(p);
    const wn = nrm.clone().applyQuaternion(tree.quaternion).normalize();
    look.lookAt(new T.Vector3(), wn.clone().add(new T.Vector3((r() - .5) * .7, -.35 - r() * .3, (r() - .5) * .7)), new T.Vector3(0, 1, 0)); q.setFromRotationMatrix(look);
    const sz = L.skirtSize[0] + r() * (L.skirtSize[1] - L.skirtSize[0]);
    m4.compose(p, q, s.set(sz, sz * .8, sz)); cards.setMatrixAt(i, m4);
    // the rim in the canopy's reds, only its lowest cards in the crimson-violet shade
    const k = Math.min(1, Math.max(0, (e + .62) / .68));
    if (k > .45) cards.setColorAt(i, c.copy(cols[r() < .45 ? 0 : 1]).multiplyScalar(.9 + r() * .2));
    else cards.setColorAt(i, c.copy(under).lerp(deep, .3 + k + (r() - .5) * .2).multiplyScalar(.95 + r() * .2));
  }
  // a few sunlit leaves hanging through the shade under it
  const sun = [new T.Color(L.coral), new T.Color(L.tip)];
  for (let i = L.cards + L.skirt; i < n; i++) {
    const a = r() * Math.PI * 2, rr = .25 + r() * .7;
    p.set(Math.cos(a) * w * .44 * rr, cy - h * L.rise * (.55 + r() * .35), Math.sin(a) * d * .46 * rr); tree.localToWorld(p);
    p.y -= .2 + r() * .6;
    q.setFromEuler(new T.Euler((r() - .5) * .4, r() * 6.28, (r() - .5) * .4));
    const sz = .8 + r() * .7; m4.compose(p, q, s.set(sz, sz * 1.1, sz)); cards.setMatrixAt(i, m4);
    cards.setColorAt(i, c.copy(sun[i % 2]).multiplyScalar(1 + r() * .15));
  }
  parent.add(cards);
  // petals: a few at a time, falling and turning, from the canopy to the paving
  const pn = L.petals, pg = cardGeometry(ATLAS.petal, true), pm = cardMat(); pm.name = 'oa-petals';
  const pet = new T.InstancedMesh(pg, pm, pn); pet.name = 'oa-petals'; pet.frustumCulled = false;
  const box = new T.Box3().setFromObject(tree), ctr = box.getCenter(new T.Vector3()), half = box.getSize(new T.Vector3()).multiplyScalar(.45);
  const ps = Array.from({ length: pn }, () => ({ p: new T.Vector3(), v: new T.Vector3(), a: 0, s: 0, wait: r() * 12 }));
  const spawn = (o: typeof ps[0]) => { o.p.set(ctr.x + (r() - .5) * 2 * half.x, box.max.y - (box.max.y - box.min.y) * (.2 + r() * .25), ctr.z + (r() - .5) * 2 * half.z); o.v.set(.25 + r() * .3, -(.45 + r() * .35), (r() - .5) * .3); o.a = r() * 6; o.s = .1 + r() * .06; };
  const pcol = [L.coral, L.tip, L.petal].map(s2 => new T.Color(s2));
  ps.forEach((o, i) => { spawn(o); pet.setColorAt(i, pcol[i % 3]); });
  parent.add(pet);
  const e = new T.Euler();
  const fx = {
    tick(dt: number) {
      ps.forEach((o, i) => {
        if (o.wait > 0) { o.wait -= dt; m4.makeScale(0, 0, 0); pet.setMatrixAt(i, m4); return; }
        o.p.addScaledVector(o.v, dt); o.p.x += Math.sin(o.a * 1.3) * dt * .3; o.a += dt * 2.2;
        if (o.p.y < .2) { spawn(o); o.wait = r() * L.petalEvery; }
        e.set(o.a, o.a * .7, o.a * .4); q.setFromEuler(e); m4.compose(o.p, q, s.setScalar(o.s)); pet.setMatrixAt(i, m4);
      });
      pet.instanceMatrix.needsUpdate = true;
    },
  };
  fx.tick(0);   // (placed now: a capture draws without the frame loop)
  return fx;
}

/** the beds as painted flower masses: low leaf mounds, fern and broad leaves round them, blossom in drifts, a few spikes */
export function paintBeds(beds: { x: [number, number]; z: [number, number]; h: number; flowers?: number }[], rounds: [number, number, number, number][], parent: T.Object3D) {
  const P = OA_BED_PAINT, r = rand(55);
  const coat: T.Matrix4[] = [], ccol: T.Color[] = [], lk = new T.Matrix4(), dir = new T.Vector3();
  const mounds: T.Matrix4[] = [], mcol: T.Color[] = [], ferns: T.Matrix4[] = [], fcol: T.Color[] = [], bl: T.Matrix4[] = [], bcol: T.Color[] = [], sp: T.Matrix4[] = [], scol: T.Color[] = [];
  const q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
  const drift = (x: number, z: number) => { const v = Math.sin(x * .9 + Math.sin(z * .7) * 1.7) * .5 + Math.sin(z * 1.3 - x * .4) * .5; return v < -.25 ? 0 : v < .3 ? 1 : 2; };
  const area: { x: [number, number]; z: [number, number]; y: number; n: number; round?: [number, number, number] }[] = [];
  for (const b of beds) area.push({ x: [b.x[0] + .25, b.x[1] - .25], z: [b.z[0] + .25, b.z[1] - .25], y: .13 + b.h + .06, n: b.flowers ?? 0 });
  for (const [x, z, rad, n] of rounds) area.push({ x: [x - rad, x + rad], z: [z - rad, z + rad], y: .62, n, round: [x, z, rad] });
  for (const A of area) {
    const W = A.x[1] - A.x[0], D = A.z[1] - A.z[0], inside = (x: number, z: number) => !A.round || Math.hypot(x - A.round[0], z - A.round[1]) < A.round[2];
    const pt = () => { for (let t = 0; t < 8; t++) { const x = A.x[0] + r() * W, z = A.z[0] + r() * D; if (inside(x, z)) return [x, z]; } return [A.x[0] + W / 2, A.z[0] + D / 2]; };
    const nm = Math.max(3, Math.round(W * D * P.moundsPerM2));
    for (let i = 0; i < nm; i++) { const [x, z] = pt(), rr = (P.mound[0] + r() * (P.mound[1] - P.mound[0])) * .78, rz = rr * (.8 + r() * .4);
      e.set(0, r() * 6.28, 0); q.setFromEuler(e); mounds.push(new T.Matrix4().compose(p.set(x, A.y - .05, z), q, s.set(rr, rr * P.moundFlat, rz))); mcol.push(new T.Color(P.leaf[i % P.leaf.length]).multiplyScalar(P.moundShade * (.85 + r() * .25)));
      // (third pass) the mound is only a shaded base: a coat of leaf-cluster cards over it is what one sees
      for (let k = 0; k < P.leafPerMound; k++) {
        dir.set(r() - .5, .25 + r() * .75, r() - .5).normalize();
        const cp = new T.Vector3(x + dir.x * rr * .95, A.y - .05 + (dir.y + .35) * rr * P.moundFlat, z + dir.z * rz * .95);
        lk.lookAt(new T.Vector3(), dir.clone().add(new T.Vector3((r() - .5) * .5, .3, (r() - .5) * .5)), new T.Vector3(0, 1, 0));
        const cs = rr * (.95 + r() * .5); coat.push(new T.Matrix4().compose(cp, new T.Quaternion().setFromRotationMatrix(lk), new T.Vector3(cs, cs * .85, cs)));
        ccol.push(new T.Color(P.fernColors[(i + k) % P.fernColors.length]).multiplyScalar(.8 + dir.y * .35 + r() * .1)); } }
    const nf = Math.max(2, Math.round(nm * P.fernPerMound));
    for (let i = 0; i < nf; i++) { const [x, z] = pt(), k = P.fern[0] + r() * (P.fern[1] - P.fern[0]);
      e.set((r() - .5) * .3, r() * 6.28, (r() - .5) * .3); q.setFromEuler(e); ferns.push(new T.Matrix4().compose(p.set(x, A.y - .05, z), q, s.set(k, k * .75, k))); fcol.push(new T.Color(P.fernColors[i % P.fernColors.length]).multiplyScalar(.85 + r() * .3)); }
    for (let i = 0; i < A.n; i++) { const [x, z] = pt(), k = P.blossom[0] + r() * (P.blossom[1] - P.blossom[0]), hue = drift(x, z);
      e.set(-Math.PI / 2 + (r() - .5) * .9, 0, r() * 6.28, 'YXZ'); q.setFromEuler(new T.Euler(-1.1 + (r() - .5) * .6, r() * 6.28, 0, 'YXZ'));
      bl.push(new T.Matrix4().compose(p.set(x, A.y + P.blossomLift * (.5 + r()), z), q, s.set(k, k * .8, k))); bcol.push(new T.Color(P.blossomColors[hue]).multiplyScalar(.88 + r() * .2)); }
    const ns = Math.round(W * D * P.spikesPerM2 * (A.round ? 0 : 1));
    for (let i = 0; i < ns; i++) { const [x, z] = pt(), k = P.spike[0] + r() * (P.spike[1] - P.spike[0]);
      e.set(0, r() * 6.28, 0); q.setFromEuler(e); sp.push(new T.Matrix4().compose(p.set(x, A.y - .05, z), q, s.set(k * .3, k, k * .3))); scol.push(new T.Color(P.blossomColors[(drift(x, z) + 1) % 3])); }
  }
  const add = (geo: T.BufferGeometry, mat: T.Material, ms: T.Matrix4[], cs: T.Color[], name: string, shadow = false) => {
    if (!ms.length) return; const im = new T.InstancedMesh(geo, mat, ms.length); im.name = name; im.castShadow = shadow; im.receiveShadow = true;
    ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); parent.add(im);
  };
  const moundGeo = new T.IcosahedronGeometry(1, 2); moundGeo.translate(0, .35, 0);
  const moundMat = new T.MeshLambertMaterial({ color: '#ffffff' }); moundMat.name = 'oa-bed-mounds';
  add(moundGeo, moundMat, mounds, mcol, 'oa-bed-mounds', true);
  add(cardGeometry(ATLAS.leafClump, true), cardMat(), coat, ccol, 'oa-bed-leafcoat');
  add(crossedCards(ATLAS.fern), cardMat(), ferns, fcol, 'oa-bed-ferns');
  add(crossedCards(ATLAS.leaves), cardMat(), ferns.slice(0, Math.ceil(ferns.length / 2)).map(m => m.clone().multiply(new T.Matrix4().makeRotationY(.8))), fcol.map(c => c.clone().multiplyScalar(.8)), 'oa-bed-leaves');
  add(cardGeometry(ATLAS.blossom, true), cardMat(), bl, bcol, 'oa-bed-blossom');
  add(crossedCards(ATLAS.spike), cardMat(), sp, scol, 'oa-bed-spikes');
  return { blossom: bl.length, mounds: mounds.length, ferns: ferns.length, spikes: sp.length };
}

/** the far shore's town on the wall: the Meshy pieces' small copies in rows along the curve */
export function buildShore(wall: LakeWall, parts: { house: T.Mesh; hall: T.Mesh; tree: T.Mesh }, sizes: Record<string, { size: [number, number, number] }>, parent: T.Object3D) {
  const S = OA_SHORE, Wl = OA_WALL, r = rand(S.seed), from = Wl.shore.from, along = Wl.sweep * Wl.radius, spread = Wl.shore.spread;
  const u0 = .5 - spread / 2, u1 = .5 + spread / 2, du = 1 / Wl.width;
  // the town noise along the shore: villages and gardens between
  const ph = [r() * 9, r() * 9, r() * 9];
  const townAt = (x: number, row: number) => .5 + .3 * Math.sin(x / 210 + ph[0] + row * .05) + .2 * Math.sin(x / 83 + ph[1] - row * .11) + .12 * Math.sin(x / 37 + ph[2]);
  const H: T.Matrix4[] = [], Hc: T.Color[] = [], A: T.Matrix4[] = [], Tr: T.Matrix4[] = [], Trc: T.Color[] = [], C: T.Matrix4[] = [], Cc: T.Color[] = [];
  const sz = (k: string) => sizes[k].size[0];
  // stood on its back against the land: lifted by about half its depth so its back sits on it
  const lift = (k: string, scale: number) => sizes[k].size[2] * scale * .42;
  // (third pass) houses mostly as painted facades, in terraces of a few with gardens of trees between
  const F: T.Matrix4[][] = [[], []], Fc: T.Color[][] = [[], []];
  const tree = (u: number, v: number) => { if (Tr.length >= S.max.tree) return; const w = S.tree.size[0] + r() * (S.tree.size[1] - S.tree.size[0]);
    Tr.push(wall.frameAt(u, v, lift('tree', w / sz('tree')), (r() - .5) * .6, w / sz('tree'), undefined, true)); Trc.push(new T.Color(S.tree.colors[Math.floor(r() * S.tree.colors.length)])); };
  const cypress = (u: number, v: number) => { if (C.length >= S.max.cypress) return; const hh = S.cypress.height[0] + r() * (S.cypress.height[1] - S.cypress.height[0]);
    C.push(wall.frameAt(u, v, hh * .12, 0, new T.Vector3(hh * .2, hh, hh * .2), undefined, true)); Cc.push(new T.Color(S.cypress.colors[Math.floor(r() * 3)])); };
  for (let row = 0; row < S.rows; row++) {
    const lv = 5 + row * S.row, v = from + lv / along; if (v > .99) break;
    const dense = Math.exp(-lv / S.thin);
    // lower rows stand a little proud of the upper (from below a lower terrace's roof overlaps the next one's foot)
    const proud = .3 + (S.rows - row) * .06;
    let run = 0;
    for (let x = (u0 - .5) * Wl.width + r() * S.gap; x < (u1 - .5) * Wl.width;) {
      const u = .5 + x * du, isTown = townAt(x, row) > 1 - S.towns, roll = r();
      let step = S.gap * (.8 + r() * .5);
      if (isTown && (run > 0 || roll < .25 + .75 * dense)) {
        const hallHere = run <= 0 && H.length + F[0].length > 3 && lv < 90 && r() * S.hall.every < 1 && A.length < S.max.hall;
        if (hallHere) { const w = S.hall.size[0] + r() * (S.hall.size[1] - S.hall.size[0]); A.push(wall.frameAt(u, v, lift('hall', w / sz('hall')), (r() - .5) * .3, w / sz('hall'), undefined, true)); x += w * 1.1; continue; }
        if (run <= 0) run = S.terrace[0] + Math.floor(r() * (S.terrace[1] - S.terrace[0] + 1));
        const w = S.house.size[0] + r() * (S.house.size[1] - S.house.size[0]);
        if (r() < S.facade.share && F[0].length + F[1].length < S.max.house) {
          const k = r() < .55 ? 0 : 1, tall = S.facade.tall[0] + r() * (S.facade.tall[1] - S.facade.tall[0]);
          F[k].push(wall.frameAt(u, v, proud + r() * .3, (r() - .5) * .16, new T.Vector3(w, w * tall, w), undefined, true));
          Fc[k].push(new T.Color(S.facade.roofs[Math.floor(r() * S.facade.roofs.length)]).multiplyScalar(.92 + r() * .16));
        } else if (H.length < S.max.house) {
          H.push(wall.frameAt(u, v, lift('shell', w / sz('shell')), (r() - .5) * .35, w / sz('shell'), undefined, true)); Hc.push(new T.Color(S.house.colors[Math.floor(r() * S.house.colors.length)]));
        }
        if (r() < S.cypress.per * .5) cypress(u + w * .52 * du, v + (r() - .3) * 4 / along);
        run--; step = w * .97;
        if (run <= 0) {
          // a garden between terraces: trees and a cypress or two
          const g = S.garden[0] + r() * (S.garden[1] - S.garden[0]), nt = 1 + Math.floor(g / 24);
          for (let t = 0; t < nt; t++) tree(u + (w * .5 + (t + .5) / nt * g) * du, v + (r() - .5) * 5 / along);
          if (r() < .6) cypress(u + (w * .5 + g * r()) * du, v);
          step += g;
        }
      } else if (roll < S.tree.per * (.35 + .65 * dense) || isTown) {
        tree(u, v); run = 0;
        if (r() < .3) cypress(u + S.gap * .4 * du, v);
      }
      x += step;
    }
  }
  const lay = (src: T.Mesh, ms: T.Matrix4[], cs: T.Color[] | null, name: string, glow: number) => {
    if (!ms.length) return null;
    src.updateWorldMatrix(true, false);
    const g = src.geometry.clone().applyMatrix4(src.matrixWorld), mat = wall.farPatch((src.material as T.Material).clone() as T.MeshStandardMaterial);
    // seen from below and far, lit by itself a little so whites stay white (the painting's sunlit town)
    mat.emissive = new T.Color('#fff0e0'); mat.emissiveMap = null; mat.emissiveIntensity = glow;
    // (the clone drops the gallery glow's shader hook: the far town's windows are lit by the house colour's warm texels anyway)
    const im = new T.InstancedMesh(g, mat, ms.length); im.name = name; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
    ms.forEach((m, i) => { im.setMatrixAt(i, m); if (cs) im.setColorAt(i, cs[i]); });
    parent.add(im); return im;
  };
  // the facades: two variants, one draw each, their roof edges tinted per house
  for (const k of [0, 1]) if (F[k].length) {
    const im = new T.InstancedMesh(facadeGeometry(k), facadeMaterial(wall), F[k].length); im.name = 'oa-shore-facades-' + k; im.frustumCulled = false;
    F[k].forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, Fc[k][i]); }); parent.add(im);
  }
  lay(parts.house, H, Hc, 'oa-shore-houses', S.house.glow); lay(parts.hall, A, null, 'oa-shore-halls', S.house.glow); lay(parts.tree, Tr, Trc, 'oa-shore-trees', S.house.glow * .6);
  // cypresses: a pointed flame on a lathe, dark green (no box, no ball)
  if (C.length) {
    const pts = [[0, 0], [.32, .06], [.48, .28], [.44, .55], [.28, .8], [.1, .95], [0, 1]].map(([x, y]) => new T.Vector2(x, y));
    const cg = new T.LatheGeometry(pts, 7);
    const cm = wall.farPatch(new T.MeshLambertMaterial({ color: '#ffffff' }));
    const im = new T.InstancedMesh(cg, cm, C.length); im.name = 'oa-shore-cypresses'; im.frustumCulled = false;
    C.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, Cc[i]); }); parent.add(im);
  }
  return { facades: F[0].length + F[1].length, houses: H.length, halls: A.length, trees: Tr.length, cypresses: C.length };
}

/** (third pass) the shore's house as a painted front, made here (no download): unit wide, its foot at y 0, its face toward +z
 *  (stood on its back against the wall: +z is toward the viewer). A folded cream front (variant 0: three panels; 1: two, a
 *  ridge), a coral roof edge arched over it, two or three warm lit windows, a dark door. Attribute aKind: 0 wall, 1 roof (the
 *  instance colour tints it), 2 lit window. */
export function facadeGeometry(variant: number) {
  const P: number[] = [], Cl: number[] = [], K: number[] = [];
  const xs = variant ? [-.5, 0, .5] : [-.5, -.17, .17, .5], zs = variant ? [.02, .12, .02] : [.02, .1, .1, .02], h = variant ? .66 : .6;
  const zAt = (x: number) => { for (let i = 0; i + 1 < xs.length; i++) if (x <= xs[i + 1]) return zs[i] + (zs[i + 1] - zs[i]) * (x - xs[i]) / (xs[i + 1] - xs[i]); return zs[zs.length - 1]; };
  const c = (s: string) => new T.Color(s);
  const vtx = (x: number, y: number, z: number, col: T.Color, k: number) => { P.push(x, y, z); Cl.push(col.r, col.g, col.b); K.push(k); };
  const quad = (x0: number, x1: number, y0: number, y1: number, cb: T.Color, ct: T.Color, k: number, dz = 0, zf = zAt) => {
    const a = [x0, y0, zf(x0) + dz], b = [x1, y0, zf(x1) + dz], cc = [x1, y1, zf(x1) + dz], d = [x0, y1, zf(x0) + dz];
    vtx(a[0], a[1], a[2], cb, k); vtx(b[0], b[1], b[2], cb, k); vtx(cc[0], cc[1], cc[2], ct, k);
    vtx(a[0], a[1], a[2], cb, k); vtx(cc[0], cc[1], cc[2], ct, k); vtx(d[0], d[1], d[2], ct, k); };
  // the folded panels: lit, mid, shade by their turn; warmer and darker at the foot
  const tones = variant ? [c('#fff6ea'), c('#e8d6dc')] : [c('#fff2e4'), c('#fff8ef'), c('#e6d2da')];
  for (let i = 0; i + 1 < xs.length; i++) { const t = tones[i], foot = t.clone().multiply(c('#d9c6cc')); quad(xs[i], xs[i + 1], 0, h, foot, t, 0); }
  // windows: lit (warm) and a dark one, each with a little pointed head
  const lit = c('#ffc274'), dark = c('#5d4462');
  const win = (x: number, y: number, w: number, hh: number, on: boolean) => { const col = on ? lit : dark, k = on ? 2 : 0;
    quad(x - w / 2, x + w / 2, y, y + hh, col, col, k, .008);
    const z = zAt(x) + .008; vtx(x - w / 2, y + hh, zAt(x - w / 2) + .008, col, k); vtx(x + w / 2, y + hh, zAt(x + w / 2) + .008, col, k); vtx(x, y + hh + w * .45, z, col, k); };
  if (variant) { win(-.26, .14, .1, .16, true); win(.26, .14, .1, .16, true); win(-.24, .4, .08, .11, false); win(.24, .4, .08, .11, true); }
  else { win(-.33, .14, .1, .16, true); win(.33, .14, .1, .16, false); win(-.2, .38, .08, .12, true); win(.2, .38, .08, .12, true); }
  // the door
  quad(-.065, .065, 0, .2, c('#4c3548'), c('#5d4462'), 0, .008);
  // the roof edge: a coral band arched over the top, overhanging toward the viewer, and its upper face tilting back to the wall
  const N = 10, rw = .56, rz = (x: number) => zAt(Math.max(-.5, Math.min(.5, x))) + .05;
  const white = c('#ffffff'), under = c('#c7a0a0');
  for (let i = 0; i < N; i++) {
    const xa = -rw + 2 * rw * i / N, xb = -rw + 2 * rw * (i + 1) / N, arch = (x: number) => (variant ? .1 : .07) * (1 - (x / rw) ** 2);
    const ya = h - .03 + arch(xa), yb = h - .03 + arch(xb), ta = .09 + .03 * (1 - (xa / rw) ** 2), tb = .09 + .03 * (1 - (xb / rw) ** 2);
    const A = [xa, ya, rz(xa)], B = [xb, yb, rz(xb)], Cc = [xb, yb + tb, rz(xb)], D = [xa, ya + ta, rz(xa)];
    vtx(A[0], A[1], A[2], under, 1); vtx(B[0], B[1], B[2], under, 1); vtx(Cc[0], Cc[1], Cc[2], white, 1);
    vtx(A[0], A[1], A[2], under, 1); vtx(Cc[0], Cc[1], Cc[2], white, 1); vtx(D[0], D[1], D[2], white, 1);
    const top = white.clone().multiplyScalar(.78), E = [xb, yb + tb + .05, 0], Fp = [xa, ya + ta + .05, 0];
    vtx(D[0], D[1], D[2], white, 1); vtx(Cc[0], Cc[1], Cc[2], white, 1); vtx(E[0], E[1], E[2], top, 1);
    vtx(D[0], D[1], D[2], white, 1); vtx(E[0], E[1], E[2], top, 1); vtx(Fp[0], Fp[1], Fp[2], top, 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cl, 3)); g.setAttribute('aKind', new T.Float32BufferAttribute(K, 1));
  g.computeVertexNormals();
  return g;
}
/** the facades' material: vertex colours, the instance colour on the roof edge only, the windows lit, hazed like the wall's
 *  far things */
export function facadeMaterial(wall: LakeWall) {
  const S = OA_SHORE.facade, m = new T.MeshLambertMaterial({ vertexColors: true, color: '#ffffff', side: T.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; varying float vOaWin;')
      .replace('#include <color_vertex>', `vColor = vec4(1.); vColor.rgb *= color.rgb;
#ifdef USE_INSTANCING_COLOR
  vColor.rgb *= mix(vec3(1.), instanceColor.rgb, step(.5, aKind) * (1. - step(1.5, aKind)));
#endif
  vOaWin = step(1.5, aKind);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOaWin;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * (${S.wallGlow.toFixed(2)} + vOaWin * ${S.winGlow.toFixed(2)});`);
  };
  m.customProgramCacheKey = () => 'oa-facade';
  return wall.farPatch(m);
}

/** (third pass) the hanging isles' rock repainted: cream to rose in light, violet in shade (the paintings'), their red trees
 *  kept red; lit a little by itself (one sees them from below) */
export function warmRock(m: T.MeshStandardMaterial, o: { lit: string; mid: string; shade: string; glow: number }) {
  const U = { uRockLit: { value: new T.Color(o.lit) }, uRockMid: { value: new T.Color(o.mid) }, uRockShade: { value: new T.Color(o.shade) } };
  const before = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (sh, r) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRockLit, uRockMid, uRockShade;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 a0 = diffuseColor.rgb; float lum = dot(a0, vec3(.3, .59, .11));
    float red = smoothstep(.06, .18, a0.r - max(a0.g, a0.b));
    float t = clamp((lum - .18) / .5, 0., 1.);
    vec3 rock = t < .5 ? mix(uRockShade, uRockMid, t * 2.) : mix(uRockMid, uRockLit, t * 2. - 1.);
    diffuseColor.rgb = mix(rock, a0 * vec3(1.1, .85, .9), red); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * ${o.glow.toFixed(2)};`)
      .replace('#include <opaque_fragment>', `{ float L = dot(outgoingLight, vec3(.3, .59, .11));
    outgoingLight = mix(uRockShade * (.6 + 1.2 * L), outgoingLight, smoothstep(.04, .22, L)); }
#include <opaque_fragment>`);
    before(sh, r);
  };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + '|oa-rock';
  m.emissive = new T.Color('#000000'); m.emissiveMap = null;
  return m;
}

/** (third pass) the lake between the court's edge and the wall's foot: a calm painted sheet (deep at the foot, lighter toward
 *  the court; broad palette-knife patches; the wall's light in long soft streaks; a few glints), just above the cloud sea's
 *  crowns so the sea does not show through it, reaching under the wall's foot (the wall rises out of it) */
export function buildLake(wall: LakeWall, parent: T.Object3D) {
  const L = OA_LAKE, c = (s: string) => new T.Color(s);
  const g = new T.PlaneGeometry(L.x[1] - L.x[0], L.z[1] - L.z[0], 1, 1); g.rotateX(-Math.PI / 2); g.translate((L.x[0] + L.x[1]) / 2, L.y, (L.z[0] + L.z[1]) / 2);
  const U = { uNear: { value: c(L.near) }, uFar: { value: c(L.far) }, uFoot: { value: c(L.foot) }, uRefl: { value: c(L.light) }, uGlint: { value: c(L.glint) }, uTime: { value: 0 }, uK: { value: 1 } };
  const m = new T.MeshBasicMaterial({ color: '#ffffff' }); m.name = 'oa-lake';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    // (MeshBasic has no vViewPosition: the far patch's haze wants it)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaW; varying vec3 vViewPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOaW = (modelMatrix * vec4(transformed, 1.)).xyz;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  vViewPosition = -mvPosition.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOaW; varying vec3 vViewPosition; uniform vec3 uNear, uFar, uFoot, uRefl, uGlint; uniform float uTime, uK;
float lkH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lkN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(lkH(i), lkH(i + vec2(1, 0)), f.x), mix(lkH(i + vec2(0, 1)), lkH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 w = vOaW; float k = clamp((w.x - ${L.x[0].toFixed(1)}) / ${(L.x[1] - L.x[0]).toFixed(1)}, 0., 1.);
    vec3 c = mix(uNear, uFar, smoothstep(0., .75, k)); c = mix(c, uFoot, smoothstep(.8, 1., k));
    vec2 q = w.xz * vec2(.022, .006); q += vec2(lkN(q * 1.7 + 3.), lkN(q * 1.3 - 7.)) * 1.3;
    c *= .92 + .14 * floor(lkN(q) * 4.) / 3.;
    float rs = lkN(vec2(w.z * .03, w.x * .005 - uTime * .01));
    c = mix(c, uRefl, smoothstep(.55, .95, rs) * (.12 + .3 * k));
    float dist = length(w - cameraPosition); c = mix(c, uRefl, smoothstep(180., 620., dist) * .22);
    vec2 gq = w.xz / vec2(9., 24.); vec2 gi = floor(gq), gf = fract(gq) - .5; float gh = lkH(gi);
    c = mix(c, uGlint, step(.94, gh) * smoothstep(.3, .0, length(gf * vec2(1., 3.))) * (.35 + .35 * sin(uTime * 1.2 + gh * 40.)));
    diffuseColor.rgb = c * uK; }`);
  };
  m.customProgramCacheKey = () => 'oa-lake';
  const mesh = new T.Mesh(g, wall.farPatch(m)); mesh.name = 'oa-lake'; mesh.frustumCulled = false; mesh.receiveShadow = false;
  parent.add(mesh);
  return { mesh, tick(t: number, light?: number) { U.uTime.value = t; if (light !== undefined) U.uK.value = .45 + .55 * Math.min(1, Math.max(0, light)); } };
}

/** (third pass) the low wooden rail on the court's water side (painting 39's): round posts, a top rail at .95 m and a mid
 *  rail; no post in the clear stretch where a person leans (OA_RAIL.lean) */
export function buildRail(parent: T.Object3D) {
  const R = OA_RAIL, y0 = R.floor, top = R.floor + R.top, gs: T.BufferGeometry[] = [], gl: T.BufferGeometry[] = [];
  const lz0 = R.lean.at[2] - R.lean.length / 2, lz1 = R.lean.at[2] + R.lean.length / 2;
  const zs: number[] = [];
  for (let z = R.z[0]; z <= R.z[1] + 1e-3; z += R.bay) if (z < lz0 + .05 || z > lz1 - .05) zs.push(z);
  zs.push(lz0, lz1); zs.sort((a, b) => a - b);
  for (const z of zs) { const p = new T.CylinderGeometry(R.post * .8, R.post, R.top, 8); p.translate(R.x, y0 + R.top / 2, z); gs.push(p);
    const cap = new T.SphereGeometry(R.post * 1.3, 8, 6); cap.scale(1, .6, 1); cap.translate(R.x, top + R.rail * .4, z); gl.push(cap); }
  const len = R.z[1] - R.z[0], mid = (R.z[0] + R.z[1]) / 2;
  const tr = new T.CylinderGeometry(R.rail, R.rail, len, 10); tr.rotateX(Math.PI / 2); tr.scale(1.5, 1, 1); tr.translate(R.x, top, mid); gl.push(tr);
  const mr = new T.CylinderGeometry(R.rail * .6, R.rail * .6, len, 8); mr.rotateX(Math.PI / 2); mr.translate(R.x, y0 + R.mid, mid); gs.push(mr);
  const merge = (list: T.BufferGeometry[]) => { const out = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of out) n += g.attributes.position.count;
    const p = new Float32Array(n * 3), nr = new Float32Array(n * 3); let k = 0; for (const g of out) { p.set(g.attributes.position.array as Float32Array, k * 3); nr.set(g.attributes.normal.array as Float32Array, k * 3); k += g.attributes.position.count; }
    const all = new T.BufferGeometry(); all.setAttribute('position', new T.BufferAttribute(p, 3)); all.setAttribute('normal', new T.BufferAttribute(nr, 3)); return all; };
  const wood = new T.MeshStandardMaterial({ color: R.wood, roughness: .7 }); wood.name = 'oa-rail';
  const lit = new T.MeshStandardMaterial({ color: R.woodLit, roughness: .55 }); lit.name = 'oa-rail-top';
  const a = new T.Mesh(merge(gs), wood), b = new T.Mesh(merge(gl), lit);
  for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; m.name = 'oa-rail'; m.userData.noCameraBlock = true; parent.add(m); }
  return { posts: zs.length, lean: R.lean };
}
