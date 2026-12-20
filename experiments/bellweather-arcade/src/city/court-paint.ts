import * as T from 'three';
import type { LakeWall } from '../kit/lake-wall';
import { OA_SHORE, OA_WALL, OA_TREE_LOOK, OA_BED_PAINT } from '../worlds/first-words-city';

// The opening area's painted things (task OA1, second pass; paintings 39 and 34). Built by court-place.ts:
//  - paintAtlas(): one small canvas atlas of painted shapes (blossom cluster, fern, broad leaves, a flower spike, a leaf
//    cluster, a petal), white with alpha, tinted per instance;
//  - reshadeTree(material): the Meshy tree's hard red shards repainted as soft layered leaf masses in three reds (deep
//    crimson shade, coral, sunlit orange-pink tips) shaded round the canopy's mass, its trunk indigo;
//  - leafCards / petals: a card layer of leaf clusters over the canopy, and petals falling from it now and then;
//  - paintBeds: soft flower masses for the beds (low leaf mounds, fern and broad leaves round them, blossom in drifts of
//    three colours, a few tall spikes);
//  - buildShore: the far shore's town on the wall of water, from the Meshy pieces' small copies in rows along the curve.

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
  const U = { uDeep: { value: c(L.deep) }, uCoral: { value: c(L.coral) }, uTip: { value: c(L.tip) }, uTrunk: { value: c(L.trunk) } };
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
varying vec3 vOaP; varying vec3 vOaN; uniform vec3 uDeep, uCoral, uTip, uTrunk; float oaCanopy = 0.;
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
    diffuseColor.rgb = mix(mix(mix(a0, trunk, bark), uDeep * (.8 + .6 * lum), shadeLeaf), leaf, red); oaCanopy = max(red, shadeLeaf); }`)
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
  const L = OA_TREE_LOOK, r = rand(91), n = L.cards;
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
    for (let i = 0; i < nm; i++) { const [x, z] = pt(), rr = P.mound[0] + r() * (P.mound[1] - P.mound[0]);
      e.set(0, r() * 6.28, 0); q.setFromEuler(e); mounds.push(new T.Matrix4().compose(p.set(x, A.y - .05, z), q, s.set(rr, rr * P.moundFlat, rr * (.8 + r() * .4)))); mcol.push(new T.Color(P.leaf[i % P.leaf.length]).multiplyScalar(.85 + r() * .25)); }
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
  for (let row = 0; row < S.rows; row++) {
    const lv = 5 + row * S.row, v = from + lv / along; if (v > .99) break;
    const dense = Math.exp(-lv / S.thin);
    for (let x = (u0 - .5) * Wl.width + r() * S.gap; x < (u1 - .5) * Wl.width; x += S.gap * (.8 + r() * .5)) {
      const u = .5 + x * du, isTown = townAt(x, row) > 1 - S.towns, roll = r();
      if (isTown && roll < .25 + .75 * dense) {
        const hallHere = H.length > 3 && lv < 90 && r() * S.hall.every < 1 && A.length < S.max.hall;
        if (hallHere) { const w = S.hall.size[0] + r() * (S.hall.size[1] - S.hall.size[0]); A.push(wall.frameAt(u, v, lift('hall', w / sz('hall')), (r() - .5) * .3, w / sz('hall'), undefined, true)); x += w * .6; continue; }
        if (H.length >= S.max.house) continue;
        const w = S.house.size[0] + r() * (S.house.size[1] - S.house.size[0]);
        H.push(wall.frameAt(u, v, lift('shell', w / sz('shell')), (r() - .5) * .35, w / sz('shell'), undefined, true)); Hc.push(new T.Color(S.house.colors[Math.floor(r() * S.house.colors.length)]));
        if (r() < S.cypress.per * (.5 + dense) && C.length < S.max.cypress) { const hh = S.cypress.height[0] + r() * (S.cypress.height[1] - S.cypress.height[0]); C.push(wall.frameAt(u + (r() - .5) * S.gap * .6 * du, v + (r() - .3) * 6 / along, hh * .12, 0, new T.Vector3(hh * .2, hh, hh * .2), undefined, true)); Cc.push(new T.Color(S.cypress.colors[Math.floor(r() * 3)])); }
      } else if ((roll < S.tree.per * (.35 + .65 * dense) || isTown) && Tr.length < S.max.tree) {
        const w = S.tree.size[0] + r() * (S.tree.size[1] - S.tree.size[0]);
        Tr.push(wall.frameAt(u, v, lift('tree', w / sz('tree')), (r() - .5) * .6, w / sz('tree'), undefined, true)); Trc.push(new T.Color(S.tree.colors[Math.floor(r() * S.tree.colors.length)]));
        if (r() < .3 && C.length < S.max.cypress) { const hh = S.cypress.height[0] + r() * (S.cypress.height[1] - S.cypress.height[0]); C.push(wall.frameAt(u + S.gap * .4 * du, v, hh * .12, 0, new T.Vector3(hh * .2, hh, hh * .2), undefined, true)); Cc.push(new T.Color(S.cypress.colors[Math.floor(r() * 3)])); }
      }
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
  lay(parts.house, H, Hc, 'oa-shore-houses', S.house.glow); lay(parts.hall, A, null, 'oa-shore-halls', S.house.glow); lay(parts.tree, Tr, Trc, 'oa-shore-trees', S.house.glow * .6);
  // cypresses: a pointed flame on a lathe, dark green (no box, no ball)
  if (C.length) {
    const pts = [[0, 0], [.32, .06], [.48, .28], [.44, .55], [.28, .8], [.1, .95], [0, 1]].map(([x, y]) => new T.Vector2(x, y));
    const cg = new T.LatheGeometry(pts, 7);
    const cm = wall.farPatch(new T.MeshLambertMaterial({ color: '#ffffff' }));
    const im = new T.InstancedMesh(cg, cm, C.length); im.name = 'oa-shore-cypresses'; im.frustumCulled = false;
    C.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, Cc[i]); }); parent.add(im);
  }
  return { houses: H.length, halls: A.length, trees: Tr.length, cypresses: C.length };
}
