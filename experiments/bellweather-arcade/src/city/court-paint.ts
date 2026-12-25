import * as T from 'three';
import { leafClump, lipFlower } from './lip-leaves';   // (task FM1, V1-19)
import type { LakeWall } from '../kit/lake-wall';
import { styledWater, WaterMask } from '../kit/styled-water';
import { fallingSheet } from '../kit/falling-sheet';
import { lakeWallAddOns } from '../kit/wall-spray';
import { LAKE_WATER, LAKE_SHAPE, WALL_FALL } from '../worlds/first-words-water';
import { quality } from '../quality';
import { clearSight } from '../canopy';   // (task GT1)
import { OA_SHORE, OA_WALL, OA_TREE_LOOK, OA_BED_PAINT, OA_LAKE, OA_RAIL, OA_LAKE_LIFE, OA_PALETTE, OA_BENCH, OA_COURT_BODY, OA_VEIL_LOOK, OA_LIGHT_PATH } from '../worlds/first-words-city';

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

// (task WT2) the wall of water drawn as water falling (kit/falling-sheet.ts, WALL_FALL), hung on the wall as it is built (the
// film's or the court's: one wall); `?lake=old` keeps the wall and the lake as they were before WT2
const OLD_LAKE = new URLSearchParams(location.search).get('lake') === 'old';
if (!OLD_LAKE) lakeWallAddOns.push(w => { fallingSheet(w, WALL_FALL, quality().tier); });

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
  const U = { uDeep: { value: c(L.deep) }, uCoral: { value: c(L.coral) }, uTip: { value: c(L.tip) }, uTrunk: { value: c(L.trunk) }, uUnder: { value: c(L.under) }, uOaHide: { value: 0 } };
  // (fourth pass) set to 1 by leafCards where the painted canopy stands in for the model's own
  m.userData.oaHide = U.uOaHide;
  const before = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (sh, r) => {
    before(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaP; varying vec3 vOaN; uniform float uOaHide;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vOaP = position;
  // (fifth pass) where the painted canopy stands in, the model's far-reaching roots sink under the paving (the ground round the
  // trunk is clear and flat for the people who sit there); the trunk's own flare stays
  if (uOaHide > .5) transformed.y = mix(transformed.y, min(transformed.y, -.08), smoothstep(${L.rootR.toFixed(3)}, ${(L.rootR + .08).toFixed(3)}, length(position.xz)) * (1. - smoothstep(.12, .2, position.y)));
  { vec3 d = (position - vec3(0., ${L.centreY.toFixed(3)}, 0.)) * vec3(1., ${L.flat.toFixed(2)}, 1.);
    #ifdef USE_INSTANCING
    d = mat3(instanceMatrix) * d;
    #endif
    vOaN = normalize(normalMatrix * d); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOaP; varying vec3 vOaN; uniform vec3 uDeep, uCoral, uTip, uTrunk, uUnder; uniform float uOaHide; float oaCanopy = 0.;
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
    vec3 trunk = uTrunk * (.75 + 1.1 * lum);
    float bark = (1. - red) * (1. - smoothstep(.0, .25, a0.g - a0.r)) * (1. - smoothstep(${(L.canopyFrom + .08).toFixed(3)}, ${(L.canopyFrom + .2).toFixed(3)}, vOaP.y));
    // above the trunk what is not red is leaf in shade (not indigo bark)
    float shadeLeaf = (1. - red) * step(${(L.canopyFrom + .1).toFixed(3)}, vOaP.y);
    // (fourth pass) where the painted canopy stands in: everything above the trunk's foot that is leaf (red) or lies outside a
    // cone round the trunk (its big limbs) goes; the low drooping edges of the model's canopy too
    if (uOaHide > .5 && vOaP.y > ${L.hideFrom.toFixed(3)} && (red > .3 || length(vOaP.xz) > ${L.limbR.toFixed(3)} + max(0., vOaP.y - ${L.hideFrom.toFixed(3)}) * .45)) discard;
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

/** (fifth pass) the crown's cards lit as the paintings light it: the sun comes through them (brightest looking toward the sun
 *  and at the rim), the flower centres' dark dots lifted (no stipple), a warm self-light so the underside glows crimson to coral */
function crownMat(centre: T.Vector3, rad: number, sun: T.Vector3) {
  const L = OA_TREE_LOOK, m = cardMat();
  const U = { uCrownC: { value: centre.clone() }, uCrownR: { value: rad }, uCrownSun: { value: sun.clone().normalize() } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCrW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 cw = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
    cw = instanceMatrix * cw;
    #endif
    vCrW = (modelMatrix * cw).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCrW; uniform vec3 uCrownC, uCrownSun; uniform float uCrownR;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  diffuseColor.rgb = diffuse * (${L.dotLift.toFixed(2)} + ${(1 - L.dotLift).toFixed(2)} * dot(sampledDiffuseColor.rgb, vec3(.33)));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 toEye = normalize(cameraPosition - vCrW);
    float through = pow(max(dot(-toEye, uCrownSun), 0.), 1.6);
    float rim = smoothstep(.55, 1., length(vCrW.xz - uCrownC.xz) / uCrownR);
    float below = smoothstep(.5, -.4, (vCrW.y - uCrownC.y) / uCrownR);
    totalEmissiveRadiance += diffuseColor.rgb * (${L.glowBase.toFixed(2)} + ${L.glowThrough.toFixed(2)} * through + ${L.glowRim.toFixed(2)} * rim + ${L.glowBelow.toFixed(2)} * below); }`);
  };
  m.customProgramCacheKey = () => 'oa-crown';
  return m;
}

/** a layer of painted leaf clusters over the great tree's canopy, and petals falling from it */
export function leafCards(tree: T.Object3D, size: [number, number, number], parent: T.Object3D) {
  // (fourth pass) a painted canopy of our own in place of the Meshy canopy's shards (hidden by reshadeTree's uOaHide): a few
  // soft rounded masses give it body (no light through it as holes), layered leaf-cluster cards over them in the three reds,
  // sunlit on top and toward the sun, crimson-violet underneath; the trunk, the big limbs and the bells stay
  const L = OA_TREE_LOOK, r = rand(91);
  tree.updateMatrixWorld(true);
  const k = tree.getWorldScale(new T.Vector3()).x;
  const [w, h, d] = size, cy = L.centreY, rx = w * .46, ry = h * L.rise, rz = d * .48;
  // the masses, in the model's units: one broad middle, a ring round it, a few on top
  const masses: { c: T.Vector3; r: T.Vector3 }[] = [{ c: new T.Vector3(0, cy + .02 * ry, 0), r: new T.Vector3(.62 * rx, .7 * ry, .62 * rz) }];
  for (let i = 0; i < L.ring; i++) { const a = i / L.ring * Math.PI * 2 + (r() - .5) * .5, dd = .5 + r() * .12, f = .85 + r() * .3;
    masses.push({ c: new T.Vector3(Math.cos(a) * dd * rx, cy + (r() - .4) * .35 * ry, Math.sin(a) * dd * rz), r: new T.Vector3(.42 * rx * f, .52 * ry * f, .42 * rz * f) }); }
  for (let i = 0; i < 3; i++) { const a = r() * Math.PI * 2, f = .85 + r() * .3;
    masses.push({ c: new T.Vector3(Math.cos(a) * .25 * rx, cy + .42 * ry, Math.sin(a) * .25 * rz), r: new T.Vector3(.36 * rx * f, .45 * ry * f, .36 * rz * f) }); }
  const sunN = new T.Vector3(...L.sun).normalize();
  const cs = { tip: new T.Color(L.tip), coral: new T.Color(L.coral), deep: new T.Color(L.deep), under: new T.Color(L.under) };
  const shade = (y: number, lit: number, out: T.Color) => { const t = Math.min(1, Math.max(0, y * .42 + .62 + lit * .22 + (r() - .5) * .18));
    return t > .8 ? out.copy(cs.coral).lerp(cs.tip, (t - .8) / .2) : t > .5 ? out.copy(cs.deep).lerp(cs.coral, (t - .5) / .3) : t > .3 ? out.copy(cs.under).lerp(cs.deep, (t - .3) / .2) : out.copy(cs.under).multiplyScalar(.8 + t); };
  // the bodies: soft spheres, coloured by their normal (vertex colours), lit, a little self-light
  const body = new T.IcosahedronGeometry(1, 3), nb = body.attributes.position.count, bc = new Float32Array(nb * 3), tc = new T.Color(), nv = new T.Vector3();
  for (let i = 0; i < nb; i++) { nv.fromBufferAttribute(body.attributes.normal as T.BufferAttribute, i); tc.copy(cs.deep).lerp(cs.coral, Math.max(0, nv.y) * .35).multiplyScalar(.55); bc.set([tc.r, tc.g, tc.b], i * 3); }
  body.setAttribute('color', new T.BufferAttribute(bc, 3));
  const bm = new T.MeshLambertMaterial({ vertexColors: true, emissive: new T.Color('#8a1c34'), emissiveIntensity: .55 }); bm.name = 'oa-canopy-body';
  const bodies = new T.InstancedMesh(body, bm, masses.length); bodies.name = 'oa-canopy-body'; bodies.castShadow = true; bodies.receiveShadow = true;
  const p = new T.Vector3(), q = new T.Quaternion(), m4 = new T.Matrix4(), s = new T.Vector3(), look = new T.Matrix4(), c = new T.Color(), tq = new T.Quaternion();
  tree.getWorldQuaternion(tq);
  masses.forEach((M, i) => { p.copy(M.c); tree.localToWorld(p); m4.compose(p, tq, s.copy(M.r).multiplyScalar(k * L.bodyK)); bodies.setMatrixAt(i, m4); });
  parent.add(bodies);
  // the cards over them, by each mass's surface
  const area = masses.map(M => M.r.x * M.r.z + M.r.y * (M.r.x + M.r.z)), sum = area.reduce((a, b) => a + b, 0);
  // soft clusters of small flowers (the atlas's blossom dome) over the bodies, as painting 39's canopy; leaf clusters hang below
  const n = L.canopyCards;
  const geo = cardGeometry(ATLAS.blossom, true), mat = crownMat(tree.localToWorld(new T.Vector3(0, cy, 0)), Math.max(rx, rz) * k, sunN); mat.name = 'oa-tree-cards';
  clearSight(mat, 'shrink', { near: [2.2, 4.4], side: [.9, 2] }); clearSight(bm, 'dither', { near: [.8, 2.6] });   // (task GT1, AV4-N01) the crown gives way round the lens and on its line to him, as the old court tree's did: on the walk to the bell it filled the picture
  const cards = new T.InstancedMesh(geo, mat, n); cards.name = 'oa-tree-cards'; cards.castShadow = true; cards.receiveShadow = true;
  const hangs = new T.InstancedMesh(cardGeometry(ATLAS.leafClump, true), cardMat(), L.hang); hangs.name = 'oa-tree-hangers'; hangs.castShadow = true;
  let i = 0;
  const dir = new T.Vector3(), wn = new T.Vector3();
  masses.forEach((M, mi) => {
    const cnt = mi === masses.length - 1 ? L.canopyCards - i : Math.round(L.canopyCards * area[mi] / sum);
    for (let j = 0; j < cnt && i < L.canopyCards; j++, i++) {
      dir.set(r() * 2 - 1, r() * 1.75 - .75, r() * 2 - 1).normalize();
      // (fifth pass) three shells of cards, so the crown has depth and no smooth body shows between them; inner ones deeper
      const sh = r(), out = sh < .25 ? .74 + r() * .08 : sh < .55 ? .86 + r() * .07 : .97 + r() * .11; p.set(M.c.x + dir.x * M.r.x * out, M.c.y + dir.y * M.r.y * out, M.c.z + dir.z * M.r.z * out); tree.localToWorld(p);
      wn.copy(dir).applyQuaternion(tq).normalize();
      look.lookAt(new T.Vector3(), wn.clone().add(new T.Vector3((r() - .5) * .8, (r() - .3) * .5, (r() - .5) * .8)), new T.Vector3(0, 1, 0)); q.setFromRotationMatrix(look);
      q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), r() * 6.28));
      const sz = L.cardSize[0] + r() * (L.cardSize[1] - L.cardSize[0]);
      m4.compose(p, q, s.set(sz, sz * .85, sz)); cards.setMatrixAt(i, m4);
      cards.setColorAt(i, shade(dir.y - (out < .95 ? .35 : 0), wn.dot(sunN), c).multiplyScalar((out < .8 ? .8 : .95) + r() * .15));
    }
  });
  // a few sunlit leaves hanging through the shade under it
  const sun = [new T.Color(L.coral), new T.Color(L.tip)];
  for (let i = 0; i < L.hang; i++) {
    const a = r() * Math.PI * 2, rr = .25 + r() * .7;
    p.set(Math.cos(a) * rx * .95 * rr, cy - ry * (.55 + r() * .35), Math.sin(a) * rz * .95 * rr); tree.localToWorld(p);
    p.y -= .2 + r() * .6;
    q.setFromEuler(new T.Euler((r() - .5) * .4, r() * 6.28, (r() - .5) * .4));
    const sz = .7 + r() * .5; m4.compose(p, q, s.set(sz, sz * 1.1, sz)); hangs.setMatrixAt(i, m4);
    hangs.setColorAt(i, c.copy(sun[i % 2]).multiplyScalar(1 + r() * .15));
  }
  if (L.hang) parent.add(hangs);
  // the Meshy canopy's own leaves hidden (its trunk and limbs stay): the flag reshadeTree reads
  // (on this tree's own copy of the material: the other copies of the tree piece keep their canopies)
  tree.traverse(o => { const me = o as T.Mesh, mm = me.material as T.MeshStandardMaterial | undefined; if (!me.isMesh || !mm?.userData?.oaHide) return;
    const own = reshadeTree(mm.clone()); (own.userData.oaHide as { value: number }).value = 1; me.material = own; });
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
      bl.push(new T.Matrix4().compose(p.set(x, A.y + P.blossomLift * (.5 + r()), z), q, s.set(k, k * .8, k))); bcol.push(new T.Color(P.blossomColors[hue]).multiplyScalar(.88 + r() * .2));
      // (ninth pass) a cluster has body: a second, more upright card through it, a little lower and smaller
      q.setFromEuler(new T.Euler(-.45 + (r() - .5) * .4, r() * 6.28, 0, 'YXZ'));
      bl.push(new T.Matrix4().compose(p.set(x + (r() - .5) * .12, A.y + P.blossomLift * .35, z + (r() - .5) * .12), q, s.set(k * .8, k * .7, k * .8))); bcol.push(new T.Color(P.blossomColors[hue]).multiplyScalar(.8 + r() * .15)); }
    // (ninth pass) the planting spills over a bed's rim: leaf and bloom cards leaning out and down along its edges (no hard border)
    if (!A.round) { const per = Math.max(.3, P.spill), W2 = W + .5, D2 = D + .5, peri = 2 * (W2 + D2);
      for (let d = r() * per; d < peri; d += per * (.7 + r() * .6)) {
        let x: number, z: number, nx = 0, nz = 0;
        if (d < W2) { x = A.x[0] - .25 + d; z = A.z[0] - .25; nz = -1; } else if (d < W2 + D2) { x = A.x[1] + .25; z = A.z[0] - .25 + d - W2; nx = 1; }
        else if (d < 2 * W2 + D2) { x = A.x[1] + .25 - (d - W2 - D2); z = A.z[1] + .25; nz = 1; } else { x = A.x[0] - .25; z = A.z[1] + .25 - (d - 2 * W2 - D2); nx = -1; }
        const k = .32 + r() * .22; q.setFromEuler(new T.Euler(.15 + r() * .35, Math.atan2(nx, nz), (r() - .5) * .5, 'YXZ'));
        coat.push(new T.Matrix4().compose(p.set(x + nx * .05, A.y - .02 - r() * .06, z + nz * .05), q, s.set(k, k * 1.2, k))); ccol.push(new T.Color(P.fernColors[Math.floor(r() * 3)]).multiplyScalar(.95 + r() * .2));
        if (r() < .5) { bl.push(new T.Matrix4().compose(p.set(x + nx * .08, A.y - .04, z + nz * .08), q, s.set(k * .8, k * .8, k * .8))); bcol.push(new T.Color(P.blossomColors[drift(x, z)])); } } }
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
    Tr.push(wall.frameAt(u + (r() - .5) * 8 * du, v + (r() - .5) * S.jitter / along, lift('tree', w / sz('tree')), (r() - .5) * .6, w / sz('tree') * (.75 + r() * .55), undefined, true)); Trc.push(new T.Color(S.tree.colors[Math.floor(r() * S.tree.colors.length)])); };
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
          // (ninth pass) off the ruled rows: each front a little up or down the slope, some wider, some taller
          F[k].push(wall.frameAt(u, v + (r() - .5) * S.jitter / along, proud + r() * .3, (r() - .5) * .3, new T.Vector3(w * (.8 + r() * .5), w * tall * (.85 + r() * .4), w), undefined, true));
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
export function warmRock(m: T.MeshStandardMaterial, o: { lit: string; mid: string; shade: string; glow: number; shadeWarm?: (string | number)[]; fogWarm?: (string | number)[] }) {
  if (m.userData.oaRock) return m; m.userData.oaRock = 1;   // (sixth pass) safe to apply twice
  const U = { uRockLit: { value: new T.Color(o.lit) }, uRockMid: { value: new T.Color(o.mid) }, uRockShade: { value: new T.Color(o.shade) } };
  const before = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (sh, r) => {
    if (sh.fragmentShader.includes('uRockLit')) { before(sh, r); return; }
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
    outgoingLight = mix(uRockShade * (.6 + 1.2 * L), outgoingLight, smoothstep(.04, .22, L));${o.shadeWarm ? `
    // (seventh pass) the shade leans warm (the court floor's tint), not pink-lavender
    float oaLit = L / max(dot(diffuseColor.rgb, vec3(.3, .59, .11)), .05); outgoingLight *= mix(vec3(1.), vec3(${o.shadeWarm.join(', ')}), 1. - smoothstep(.35, .95, oaLit));` : ''} }
#include <opaque_fragment>`);
    // (ninth pass) far off, the haze over warm rock is warm too (painting 34's distance), not lavender
    if (o.fogWarm) sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#include <fog_fragment>
  #ifdef USE_FOG
    gl_FragColor.rgb *= mix(vec3(1.), vec3(${o.fogWarm.join(', ')}), fogFactor);
  #endif`);
    before(sh, r);
  };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + '|oa-rock' + (o.fogWarm ? 'f' : '');
  m.emissive = new T.Color('#000000'); m.emissiveMap = null;
  return m;
}

/** (third pass) the lake between the court's edge and the wall's foot: a calm painted sheet (deep at the foot, lighter toward
 *  the court; broad palette-knife patches; the wall's light in long soft streaks; a few glints), just above the cloud sea's
 *  crowns so the sea does not show through it, reaching under the wall's foot (the wall rises out of it) */
export function buildLake(wall: LakeWall, parent: T.Object3D) {
  if (!OLD_LAKE) return buildStyledLake(parent);
  const L = OA_LAKE, c = (s: string) => new T.Color(s);
  const g = new T.PlaneGeometry(L.x[1] - L.x[0], L.z[1] - L.z[0], 1, 1); g.rotateX(-Math.PI / 2); g.translate((L.x[0] + L.x[1]) / 2, L.y, (L.z[0] + L.z[1]) / 2);
  const U = { uNear: { value: c(L.near) }, uFar: { value: c(L.far) }, uFoot: { value: c(L.foot) }, uRefl: { value: c(L.light) }, uGlint: { value: c(L.glint) }, uTown: { value: c(L.town) }, uTime: { value: 0 }, uK: { value: 1 } };
  const m = new T.MeshBasicMaterial({ color: '#ffffff' }); m.name = 'oa-lake';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOaW = (modelMatrix * vec4(transformed, 1.)).xyz;')
      ;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOaW; uniform vec3 uNear, uFar, uFoot, uRefl, uGlint, uTown; uniform float uTime, uK;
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
    // (fourth pass) the wall's light and the town's mirrored in it: the bright face near the foot, warm streaks of the houses
    c = mix(c, uRefl, smoothstep(.7, 1., k) * .3);
    float ts = lkN(vec2(w.z * .07, w.x * .012 + uTime * .004));
    c = mix(c, uTown, smoothstep(.68, .95, ts) * smoothstep(.45, .95, k) * .32);
    vec2 gq = w.xz / vec2(9., 24.); vec2 gi = floor(gq), gf = fract(gq) - .5; float gh = lkH(gi);
    c = mix(c, uGlint, step(.94, gh) * smoothstep(.3, .0, length(gf * vec2(1., 3.))) * (.35 + .35 * sin(uTime * 1.2 + gh * 40.)));
    diffuseColor.rgb = c * uK; }`);
  };
  m.customProgramCacheKey = () => 'oa-lake';
  const mesh = new T.Mesh(g, wall.farPatch(m)); mesh.name = 'oa-lake'; mesh.frustumCulled = false; mesh.receiveShadow = false;
  parent.add(mesh);
  return { mesh, tick(t: number, light?: number) { U.uTime.value = t; if (light !== undefined) U.uK.value = .45 + .55 * Math.min(1, Math.max(0, light)); } };
}

/** (task WT2) the lake on the same water as the court's pool and channel (kit/styled-water.ts, LAKE_WATER): shallow with foam
 *  lapping under the court's rim, deep out to the wall's foot and under it, a long slow swell, the sky band (the wall's teal
 *  low, the pale sky high) and the sun's glint; its ends along the wall fade into the cloud sea (the mask thins to nothing over
 *  LAKE_SHAPE.fade m, the fog does the rest). Drawn on the camera's far plane where it reaches past it */
export function buildStyledLake(parent: T.Object3D) {
  const L = OA_LAKE, S = LAKE_SHAPE, [x0, x1] = L.x, [z0, z1] = L.z;
  const mask = new WaterMask(x0, x1, z0, z1, S.perMetre);
  const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // shallow toward the court edge (a wandering shoreline), deep beyond; thinning out toward both ends
  mask.paintField(x0, x1, z0, z1, (x, z) => {
    const shoreAt = x0 + S.shore * (.55 + .45 * Math.sin(z * .045) * Math.sin(z * .013 + 1.3));
    const across = .2 + .8 * sm(x0, shoreAt + 6, x);
    const ends = sm(z1, z1 - S.fade, Math.abs(z));
    // foam again where the wall's sheets land in it (the water's own shore foam, S.landing: from, to in x)
    // (task WL1, WL1-R7: from the pool the foot was one straight line) the foam's reach onto the lake wanders: tongues of it, and stretches where the wall goes in clean
    const w = .4 + .32 * Math.sin(z * .071 + 1.9 * Math.sin(z * .023)) + .2 * Math.sin(z * .19 + 2.3 * Math.sin(z * .041 + .7)) + .12 * Math.sin(z * .47 + 1.1), from = S.landing[1] + 5 - (S.landing[1] - S.landing[0] + 7) * Math.min(1.15, Math.max(0, w));
    const land = 1 - .73 * sm(from, from + 9, x);
    return across * land * (.12 + .88 * ends) * sm(0, .35, ends);
  });
  const g = new T.PlaneGeometry(x1 - x0, z1 - z0, 8, 48); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, L.y, (z0 + z1) / 2);
  const w = styledWater({ geometry: g, mask, look: LAKE_WATER, tier: quality().tier, y: L.y, far: true, seed: 33 });
  w.mesh.name = 'oa-lake'; w.material.name = 'oa-lake'; w.mesh.frustumCulled = false; w.mesh.receiveShadow = false;
  // (under the court's own water, which draws later: the lake is far below it)
  w.mesh.renderOrder = 1;
  parent.add(w.mesh);
  let last = -1;
  return { mesh: w.mesh, tick(t: number, _light?: number) { const dt = last < 0 ? 0 : Math.min(.1, Math.max(0, t - last)); last = t; w.tick(dt); } };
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

/** (fourth pass) life on the water (painting 39): boats with coral or cream sails drifting slowly on the wall's rising water,
 *  each with a soft wake and a person aboard; low garden isles lower down with red trees and people (OA_LAKE_LIFE) */
import { boatHull, boatSail, boatWake } from './far-boats';   // (task ST4, V5-41)
export function buildLakeLife(wall: LakeWall, parent: T.Object3D) {
  const LL = OA_LAKE_LIFE, B = LL.boat, nb = LL.boats.length;
  const far = <M extends T.Material>(m: M) => wall.farPatch(m, { value: .04 });
  const hull = new T.SphereGeometry(1, 16, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); hull.scale(B.len / 2, B.depth, B.beam / 2);
  { const deck = new T.CircleGeometry(1, 16); deck.rotateX(-Math.PI / 2); deck.scale(B.len / 2, 1, B.beam / 2); }
  const mast = new T.CylinderGeometry(.12, .18, B.mast, 6); mast.translate(0, B.mast / 2, 0);
  const sail = new T.BufferGeometry(); sail.setAttribute('position', new T.Float32BufferAttribute([.5, 1.2, 0, .5, B.mast * .97, 0, -B.len * .44, 1.2, 0, .5, 1.2, 0, -B.len * .44, 1.2, 0, .5, B.mast * .97, 0], 3)); sail.computeVertexNormals();
  const fig = new T.CapsuleGeometry(B.person * .17, B.person * .66, 2, 6); fig.translate(0, B.person * .5, 0);
  const wakeTex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d')!;
    const grad = g.createLinearGradient(256, 0, 0, 0); grad.addColorStop(0, 'rgba(255,255,255,0.95)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = grad; g.lineCap = 'round';
    for (const [wd, a] of [[7, .9], [3, 1]] as [number, number][]) { g.globalAlpha = a; g.lineWidth = wd; g.beginPath(); g.moveTo(250, 64); g.quadraticCurveTo(130, 50, 4, 6); g.moveTo(250, 64); g.quadraticCurveTo(130, 78, 4, 122); g.stroke(); }
    g.globalAlpha = .5; g.lineWidth = 10; g.beginPath(); g.moveTo(250, 64); g.lineTo(60, 64); g.stroke();
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; })();
  const wake = new T.PlaneGeometry(1, 1); wake.rotateX(-Math.PI / 2); wake.translate(-.5, 0, 0);
  const mk = (g: T.BufferGeometry, m: T.Material, name: string, n = nb) => { const im = new T.InstancedMesh(g, m, n); im.name = name; im.frustumCulled = false; parent.add(im); return im; };
  const hulls = mk(hull, far(new T.MeshLambertMaterial({ color: B.hull, emissive: new T.Color(B.hull), emissiveIntensity: .35 })), 'oa-boat-hulls');
  const masts = mk(mast, far(new T.MeshLambertMaterial({ color: '#8a5a44', emissive: new T.Color('#5a3a30'), emissiveIntensity: .4 })), 'oa-boat-masts');
  const sails = mk(sail, far(new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide })), 'oa-boat-sails');
  const figs = mk(fig, far(new T.MeshBasicMaterial({ color: '#ffffff' })), 'oa-boat-people');
  const wm = far(new T.MeshBasicMaterial({ map: wakeTex, transparent: true, depthWrite: false, opacity: .7 })); const wakes = mk(wake, wm, 'oa-boat-wakes');
  hulls.geometry = boatHull(B.len, B.depth, B.beam); sails.geometry = boatSail(B.len, B.mast); (hulls.material as T.MeshLambertMaterial).vertexColors = true; (hulls.material as T.Material).side = T.DoubleSide; (sails.material as T.MeshBasicMaterial).vertexColors = true; wm.map = boatWake(); wm.opacity = .85;   // (task ST4, V5-41) a hull, a sail with a belly, torn foam
  for (const im of [hulls, masts, sails, figs, wakes]) im.renderOrder = -4;
  LL.boats.forEach((b, i) => { sails.setColorAt(i, new T.Color(b.sail)); figs.setColorAt(i, new T.Color(LL.people[(i + 1) % LL.people.length])); });
  // the garden isles: a low green mound in a ring of cream stone, red tree masses and people on it, standing on the water
  const nI = LL.isles.length, nT = LL.isles.reduce((a, g) => a + g.trees, 0), nP = LL.isles.reduce((a, g) => a + g.people, 0);
  const mound = new T.SphereGeometry(1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), ring = new T.CylinderGeometry(1.03, 1.08, 1, 32, 1, true); ring.translate(0, .1, 0);
  const tree = new T.IcosahedronGeometry(1, 2), trunk = new T.CylinderGeometry(.06, .1, 1, 5); trunk.translate(0, .5, 0);
  const mounds = mk(mound, far(new T.MeshLambertMaterial({ color: LL.garden })), 'oa-isle-mounds', nI);
  const rings = mk(ring, far(new T.MeshLambertMaterial({ color: LL.stone, side: T.DoubleSide, emissive: new T.Color(LL.stone), emissiveIntensity: .25 })), 'oa-isle-rings', nI);
  const crowns = mk(tree, far(new T.MeshLambertMaterial({ color: '#ffffff', emissive: new T.Color('#5a1020'), emissiveIntensity: .5 })), 'oa-isle-trees', nT);
  const trunks = mk(trunk, far(new T.MeshLambertMaterial({ color: '#5a4060' })), 'oa-isle-trunks', nT);
  const folk = mk(fig, far(new T.MeshBasicMaterial({ color: '#ffffff' })), 'oa-isle-people', nP);
  const r = rand(404), m4 = new T.Matrix4(), loc = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  let ti = 0, pi = 0;
  LL.isles.forEach((g, i) => {
    const base = wall.frameAt(g.u, g.v, 0, r() * 6.28, 1);
    mounds.setMatrixAt(i, m4.copy(base).multiply(loc.makeScale(g.r, g.h, g.r * .8)));
    rings.setMatrixAt(i, m4.copy(base).multiply(loc.makeScale(g.r, 1.6, g.r * .8)));
    for (let k = 0; k < g.trees; k++, ti++) { const a = r() * 6.28, d = g.r * (.15 + r() * .45), cx = Math.cos(a) * d, cz = Math.sin(a) * d * .8;
      const y0 = g.h * Math.sqrt(Math.max(0, 1 - (d / g.r) ** 2)) - .3, hgt = 4 + r() * 3, cr = 3 + r() * 2;
      trunks.setMatrixAt(ti, m4.copy(base).multiply(loc.compose(p.set(cx, y0, cz), q.identity(), s.set(cr * 1.2, hgt, cr * 1.2))));
      crowns.setMatrixAt(ti, m4.copy(base).multiply(loc.compose(p.set(cx, y0 + hgt + cr * .4, cz), q.identity(), s.set(cr * 1.15, cr * .8, cr * 1.15))));
      crowns.setColorAt(ti, new T.Color(LL.trees[k % LL.trees.length])); }
    for (let k = 0; k < g.people; k++, pi++) { const a = r() * 6.28, d = g.r * (.5 + r() * .35), cx = Math.cos(a) * d, cz = Math.sin(a) * d * .8;
      const y0 = g.h * Math.sqrt(Math.max(0, 1 - (d / g.r) ** 2)) - .15;
      folk.setMatrixAt(pi, m4.copy(base).multiply(loc.compose(p.set(cx, y0, cz), q.setFromAxisAngle(up, r() * 6.28), s.set(1, 1, 1))));
      folk.setColorAt(pi, new T.Color(LL.people[k % LL.people.length])); }
  });
  const fx = {
    tick(t: number) {
      LL.boats.forEach((b, i) => {
        // drifting up and back down the water in a long slow sway; the bow along the way it goes
        const sw = Math.sin(t * .05 + b.ph), cw = Math.cos(t * .05 + b.ph);
        const u = b.u + b.du * 20 * sw, v = b.v + b.dv * 20 * Math.sin(t * .04 + b.ph * 1.7);
        const du = b.du * cw, dv = b.dv * Math.cos(t * .04 + b.ph * 1.7) * .8;
        // broadside to the court (the hull's length across the wall), bow the way it drifts
        const yaw = (du >= 0 ? 0 : Math.PI) + Math.sin(t * .07 + b.ph) * .25 + dv * 0;
        const base = wall.frameAt(u, v, .2 + Math.sin(t * .8 + i) * .12, yaw, 1);
        hulls.setMatrixAt(i, base); masts.setMatrixAt(i, base); sails.setMatrixAt(i, base);
        figs.setMatrixAt(i, m4.copy(base).multiply(loc.makeTranslation(B.len * .28, .2, 0)));
        wakes.setMatrixAt(i, m4.copy(base).multiply(loc.compose(p.set(-B.len * .45, -.1, 0), q.identity(), s.set(LL.wake.len, 1, LL.wake.width))));
      });
      for (const im of [hulls, masts, sails, figs, wakes]) im.instanceMatrix.needsUpdate = true;
    },
  };
  fx.tick(0);
  return fx;
}

/** (fourth pass) a loaded material's colours remapped in its shader after its map (other files' things, restyled from here:
 *  nothing of theirs is edited). `paving`: low-saturation texels (the stone) by brightness from a violet shade to warm cream,
 *  the saturated paint kept; `banner`: bluish texels to deep teal, reddish to coral, light ones to cream; `brass`: paler */
/** (ninth pass) the time for the paving's inlaid light (ticked by court-place) */
export const OA_PAVE_T = { value: 0 };
export function restyle(m: T.Material, kind: 'paving' | 'banner' | 'brass', keepSat: [number, number] = OA_PALETTE.paving.keepSat) {
  const inlay = kind === 'paving' && keepSat === OA_PALETTE.paving.keepSat;
  const ud = m.userData as { oaStyled?: string }; if (ud.oaStyled) return false; ud.oaStyled = kind;
  const P = OA_PALETTE, c = (s: string) => new T.Color(s);
  const U: Record<string, T.IUniform> = kind === 'paving' ? { uA: { value: c(P.paving.shade) }, uB: { value: c(P.paving.cream) }, uD: { value: c(P.paving.cream2) }, uE: { value: c(P.paving.sand) }, uF: { value: c(OA_LIGHT_PATH.stone) }, uG: { value: c(OA_LIGHT_PATH.color) }, uT: OA_PAVE_T }
    : kind === 'banner' ? { uA: { value: c(P.banners.teal) }, uB: { value: c(P.banners.tealLit) }, uC: { value: c(P.banners.coral) }, uD: { value: c(P.banners.cream) } }
    : { uA: { value: c(P.brass.toward) } };
  const px = kind === 'paving' ? 'uOaPv' : kind === 'banner' ? 'uOaBn' : 'uOaBr';
  const code = (kind === 'paving' ? `{ vec3 a = diffuseColor.rgb; float l = dot(a, vec3(.3, .59, .11)), sat = max(a.r, max(a.g, a.b)) - min(a.r, min(a.g, a.b));
    // (fifth pass) warm cream stone painted in broad brush patches (two creams and a warm sand, metres wide), a few paler slabs,
    // the texture's darkest marks (joints) a soft violet; the lit floor reads cream, violet only where the light leaves it
    vec2 wp = vOaPW.xz; float n1 = oaPvN(wp * .22 + oaPvN(wp * .07) * 2.), n2 = oaPvN(wp * .9 + 7.3);
    vec3 st = mix(uB, uD, smoothstep(.35, .75, n1)); st = mix(st, uE, smoothstep(.6, .9, n2) * .35);
    vec2 slab = floor(wp / 1.4); float pale = step(.86, fract(sin(dot(slab, vec2(12.9898, 78.233))) * 43758.5453));
    st = mix(st, vec3(1., .97, .9), pale * .55);
    st *= .9 + .16 * smoothstep(.15, .7, l);
    st = mix(uA, st, smoothstep(.06, .3, l));
    float keep = smoothstep(${(+keepSat[0]).toFixed(2)}, ${(+keepSat[1]).toFixed(2)}, sat);
    ${inlay ? `// (ninth pass) the painted red path becomes a band of the stone itself, inlaid with light at its painted edge (emissive below)
    oaPvBand = keep; oaPvEdge = keep * (1. - keep) * 4.;
    diffuseColor.rgb = mix(st, mix(st, uOaPvF, .5) * 1.04, keep);` : 'diffuseColor.rgb = mix(st, a, keep);'} }`
    : kind === 'banner' ? `{ vec3 a = diffuseColor.rgb; float l = dot(a, vec3(.3, .59, .11));
    float blue = smoothstep(.0, .12, a.b - a.r), red = smoothstep(.06, .2, a.r - max(a.g, a.b)), light = smoothstep(.55, .8, l);
    vec3 o = a; o = mix(o, mix(uA, uB, smoothstep(.05, .5, l)), blue); o = mix(o, uC * (.92 + .3 * l), red); o = mix(o, uD, light);
    diffuseColor.rgb = o; }`
    : `diffuseColor.rgb = mix(diffuseColor.rgb, uA, ${P.brass.k.toFixed(2)});`).replace(/\bu([ABCDEFGT])\b/g, px + '$1');
  const UU: Record<string, T.IUniform> = {}; for (const k of Object.keys(U)) UU[px + k.slice(1)] = U[k];
  const before = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (sh, r) => { before(sh, r); if (sh.fragmentShader.includes('uniform vec3 ' + px)) return; Object.assign(sh.uniforms, UU);
    if (kind === 'paving') {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaPW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vOaPW = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaPW;\nfloat oaPvH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat oaPvN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(oaPvH(i), oaPvH(i + vec2(1, 0)), f.x), mix(oaPvH(i + vec2(0, 1)), oaPvH(i + vec2(1, 1)), f.x), f.y); }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * ' + OA_PALETTE.paving.selfLight.toFixed(2) + ';'
        + (inlay ? `\n  { float lead = mix(${OA_LIGHT_PATH.lo.toFixed(2)}, ${OA_LIGHT_PATH.hi.toFixed(2)}, clamp((vOaPW.z - ${OA_LIGHT_PATH.court[0].toFixed(1)}) / ${(OA_LIGHT_PATH.court[1] - OA_LIGHT_PATH.court[0]).toFixed(1)}, 0., 1.));
    float pulse = exp(-pow((fract(-vOaPW.z * .06 - uOaPvT * .1) - .5) * 6., 2.));
    float joint = smoothstep(.05, .0, abs(fract(vOaPW.z / .9) - .5) - .45);
    totalEmissiveRadiance += uOaPvG * (oaPvEdge * (.55 + pulse * .6) + oaPvBand * (.02 + .06 * pulse + joint * .12)) * lead; }` : ''));
      // (sixth pass) the floor in shade leans rose-violet, not blue-grey: where the light leaves the stone (lit / albedo low), tint it
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float oaLit = dot(outgoingLight, vec3(.3, .59, .11)) / max(dot(diffuseColor.rgb, vec3(.3, .59, .11)), .05);
    outgoingLight *= mix(vec3(1.), vec3(${OA_PALETTE.paving.shadeWarm.join(', ')}), 1. - smoothstep(.35, .95, oaLit)); }
  #include <opaque_fragment>`);
    }
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 ' + Object.keys(UU).filter(k => k !== px + 'T').join(', ') + ';' + (UU[px + 'T'] ? '\nuniform float ' + px + 'T;\nfloat oaPvBand = 0., oaPvEdge = 0.;' : ''))
      // (fifth pass) banners after the vertex colours (some carry their stripes there), the rest after the map
      .replace(kind === 'banner' ? '#include <color_fragment>' : '#include <map_fragment>', (kind === 'banner' ? '#include <color_fragment>' : '#include <map_fragment>') + '\n  ' + code); };
  const was = m.onBeforeCompile.toString() + '|' + m.customProgramCacheKey(); m.customProgramCacheKey = () => was + '|oa-' + kind + keepSat.join(',');
  m.needsUpdate = true;
  return true;
}

/** (fifth pass) the old toy-style planting restyled toward the beds: teal and blue-green leaves to the beds' warm greens,
 *  magenta and violet blooms to coral, rose and cream (after the vertex colours, so it works on coloured and plain materials) */
export function restyleFoliage(m: T.Material) {
  const ud = m.userData as { oaStyled?: string }; if (ud.oaStyled) return false; ud.oaStyled = 'foliage';
  const F = OA_PALETTE.foliage, c = (x: string) => new T.Color(x);
  const U = { uOaFoG: { value: c(F.green) }, uOaFoG2: { value: c(F.green2) }, uOaFoB: { value: c(F.bloom) }, uOaFoB2: { value: c(F.bloom2) } };
  const before = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (sh, r) => { before(sh, r); if (sh.fragmentShader.includes('uOaFoG')) return; Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uOaFoG, uOaFoG2, uOaFoB, uOaFoB2;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 a = diffuseColor.rgb; float l = dot(a, vec3(.3, .59, .11));
    float teal = smoothstep(.02, .12, a.g - a.r) * smoothstep(-.1, .05, a.b - a.g * .7);
    float mag = smoothstep(.04, .15, min(a.r, a.b) - a.g);
    vec3 g = mix(uOaFoG, uOaFoG2, smoothstep(.15, .55, l)), b = mix(uOaFoB, uOaFoB2, smoothstep(.3, .75, l));
    diffuseColor.rgb = mix(mix(a, g, teal), b, mag); }`); };
  const was = m.onBeforeCompile.toString() + '|' + m.customProgramCacheKey(); m.customProgramCacheKey = () => was + '|oa-foliage';
  m.needsUpdate = true;
  return true;
}

/** (fourth pass) climbing flowers up a post (world foot, height): leaf and blossom cards in a loose spiral */
export function vine(foot: T.Vector3, height: number, parent: T.Object3D, seed: number) {
  const V = OA_PALETTE.vine, r = rand(seed), n = V.per;
  const leaves = new T.InstancedMesh(cardGeometry(ATLAS.leafClump, true), cardMat(), n), flowers = new T.InstancedMesh(cardGeometry(ATLAS.blossom, true), cardMat(), Math.ceil(n / 2));
  leaves.name = flowers.name = 'oa-vine';
  for (const im of [leaves, flowers]) clearSight(im.material as T.Material, 'shrink', { near: [1, 2.2], side: [.3, .8] });   // (task SM1, CM1-D1) on the walk through the arch its flowers came past the lens and filled a third of the picture
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
  const lc = OA_BED_PAINT.fernColors.map(x => new T.Color(x)), fc = OA_BED_PAINT.blossomColors.map(x => new T.Color(x));
  for (let i = 0; i < n; i++) { const t = i / n, a = t * V.turns * Math.PI * 2 + r() * .6, y = .25 + t * (height - .5);
    p.set(foot.x + Math.cos(a) * V.r, foot.y + y, foot.z + Math.sin(a) * V.r); e.set((r() - .5) * .8, a + Math.PI / 2, (r() - .5) * .8); q.setFromEuler(e);
    const k = V.size[0] + r() * (V.size[1] - V.size[0]); m4.compose(p, q, s.set(k, k, k)); leaves.setMatrixAt(i, m4); leaves.setColorAt(i, lc[i % lc.length].clone().multiplyScalar(.85 + r() * .3));
    if (i % 2 === 0) { p.x += Math.cos(a) * .06; p.z += Math.sin(a) * .06; m4.compose(p, q, s.set(k * .8, k * .8, k * .8)); flowers.setMatrixAt(i / 2, m4); flowers.setColorAt(i / 2, fc[(i / 2) % fc.length]); } }
  parent.add(leaves, flowers);
}

/** (fourth pass) the bench under the tree: an arc of soft-edged cream stone (OA_BENCH) */
export function bench(parent: T.Object3D) {
  const B = OA_BENCH, r0 = B.r - B.depth / 2, r1 = B.r + B.depth / 2, a0 = -B.span / 2, a1 = B.span / 2, sh = new T.Shape();
  sh.absarc(0, 0, r1, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true);
  const g = new T.ExtrudeGeometry(sh, { depth: B.top - .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .035, bevelSegments: 3, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); g.translate(0, .13 + .03, 0); g.rotateY(-B.at);
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: B.stone, emissive: new T.Color('#3a2a40'), emissiveIntensity: .25 }));
  m.name = 'oa-bench'; m.position.set(B.centre[0], 0, B.centre[1]); m.castShadow = true; m.receiveShadow = true; m.userData.noCameraBlock = true;
  parent.add(m); return m;
}

/** (seventh pass) the court isle's body (OA_COURT_BODY): a rock cone under the court's rim, its facets painted lit cream to rose to
 *  violet by the sun's side and the depth, with strata; roots of the great tree through its west side; falls off the east rim; the lip
 *  hung with planting. Returns a tick for the falls. */
export function buildCourtBody(parent: T.Object3D, B: typeof OA_COURT_BODY = OA_COURT_BODY, name = 'oa-court-body') {
  const r = rand(707), g = new T.Group(); g.name = name; parent.add(g);
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const cLit = new T.Color(B.lit), cMid = new T.Color(B.mid), cSh = new T.Color(B.shade), cDeep = new T.Color(B.deep), c = new T.Color();
  const sun = new T.Vector2(B.sun[0], B.sun[2]).normalize();
  const R = B.rings, S = B.seg;
  for (let i = 0; i <= R; i++) {
    const t = i / R, y = B.top - B.depth * Math.pow(t, 1.25), k = i === 0 ? .985 : (1 - Math.pow(t, 1.5) * .94) * (1 + (r() - .5) * .05);
    for (let j = 0; j < S; j++) {
      const a = j / S * Math.PI * 2, w = i === 0 ? 1 : 1 + .1 * Math.sin(a * 3 + i * .9) + .07 * Math.sin(a * 7 + i * 1.7) + (r() - .5) * .08;
      const x = B.centre[0] + Math.cos(a) * B.rx * k * w, N = B.notch, z = Math.max(B.centre[1] + Math.sin(a) * B.rz * k * w, N ? N.z - 9 * Math.max(0, Math.abs(x - N.x) - N.half) : -1e9);   // (task ST2) cut back under the way out, so the ground really ends there
      pos.push(x, y, z);
      const face = Math.max(0, Math.cos(a) * sun.x + Math.sin(a) * sun.y), band = .5 + .5 * Math.sin(y * 1.9 + Math.sin(a * 5) * .8);
      const lit = (1 - t) * (.45 + .55 * face) * (.85 + .15 * band);
      if (lit > .5) c.copy(cMid).lerp(cLit, (lit - .5) * 2); else c.copy(cSh).lerp(cMid, lit * 2);
      c.lerp(cDeep, Math.pow(t, 1.4) * .7); col.push(c.r, c.g, c.b);
    }
  }
  pos.push(B.centre[0], B.top - B.depth - 3, B.centre[1]); c.copy(cDeep); col.push(c.r, c.g, c.b);
  const tip = (R + 1) * S;
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, a2 = a + S, b2 = b + S; idx.push(a, b, a2, b, b2, a2); }
  for (let j = 0; j < S; j++) idx.push(R * S + j, R * S + (j + 1) % S, tip);
  let geo: T.BufferGeometry = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  geo = geo.toNonIndexed(); geo.computeVertexNormals();
  const rock = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide, emissive: new T.Color('#3a2030'), emissiveIntensity: B.glow }));
  rock.name = 'oa-court-rock'; g.add(rock);
  // roots: out of the west side under the tree, curving down and out
  const rootMat = new T.MeshLambertMaterial({ color: B.roots.color, emissive: new T.Color('#3a1c20'), emissiveIntensity: .3 });
  for (let i = 0; i < B.roots.n; i++) {
    const z0 = B.roots.from[1] + (r() - .5) * B.roots.spread, x0 = B.roots.from[0] + .3, len = B.roots.len[0] + r() * (B.roots.len[1] - B.roots.len[0]), out = 1.5 + r() * 2.5;
    const pts = [new T.Vector3(x0 + 1.2, -.6, z0), new T.Vector3(x0 - .4, -1.6 - r(), z0 + (r() - .5)), new T.Vector3(x0 - out * .6, -len * .5, z0 + (r() - .5) * 2), new T.Vector3(x0 - out * .4, -len, z0 + (r() - .5) * 2.5)];
    const tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, B.roots.r[0] + r() * (B.roots.r[1] - B.roots.r[0]), 6, false);
    const m = new T.Mesh(tube, rootMat); m.name = 'oa-court-root'; g.add(m);
  }
  // falls: a ribbon down from the rim, bending out, its water streaked and fading into the cloud
  const fallTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d')!;
    for (let i = 0; i < 64; i++) { const a = .25 + Math.random() * .6; x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(i, 0, 1, 256); x.fillStyle = 'rgba(190,240,240,.5)'; x.fillRect(i, Math.random() * 256, 1, 20 + Math.random() * 60); }
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; })();
  const fallMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uMap: { value: fallTex }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D uMap; uniform float uT; varying vec2 vU;
      void main(){ float s = texture2D(uMap, vec2(vU.x, vU.y * 2. + uT * .6)).r; float edge = smoothstep(0., .18, vU.x) * smoothstep(1., .82, vU.x);
        float a = s * edge * mix(.8, 0., smoothstep(.35, 1., 1. - vU.y)) * smoothstep(1., .955, vU.y); vec3 c = mix(vec3(.4, .72, .8), vec3(.8, .92, .95), s);   // (task FM1, V1-20: it began as a hard white edge)
        gl_FragColor = vec4(c, a); }` });
  for (const f of B.falls) {
    const pg = new T.PlaneGeometry(f.w, f.drop, 1, 12); const p = pg.getAttribute('position') as T.BufferAttribute;
    for (let v = 0; v < p.count; v++) { const yy = p.getY(v), t = (f.drop / 2 - yy) / f.drop; p.setXYZ(v, f.x + t * t * 3.5 + .1, -.35 - t * f.drop, f.z + p.getX(v) * (1 + t * .8)); }
    pg.computeVertexNormals(); const m = new T.Mesh(pg, fallMat); m.name = 'oa-court-fall'; m.renderOrder = 2; g.add(m);
  }
  // the lip: planting hanging off the rim (instanced clumps and hanging strands with blooms)
  const L = B.lip, clump = leafClump() /* (task FM1, V1-19: was a plain ball) */, n = L.n;
  const leaves = new T.InstancedMesh(clump, new T.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, side: T.DoubleSide }), n), blooms = new T.InstancedMesh(lipFlower(), new T.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, side: T.DoubleSide, emissive: new T.Color('#401010'), emissiveIntensity: .4 }), n * 4);   // (task FM1, V1-19)
  const qb = new T.Quaternion(), upY = new T.Vector3(0, 1, 0), facing = new T.Vector3();   // (task FM1)
  leaves.name = 'oa-court-lip'; blooms.name = 'oa-court-lip-blooms';
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const a = (i + r() * .6) / n * Math.PI * 2, k = 1.0 + r() * .03, x = B.centre[0] + Math.cos(a) * B.rx * k, z = B.centre[1] + Math.sin(a) * B.rz * k, hang = L.hang[0] + r() * (L.hang[1] - L.hang[0]);
    p.set(x, -.5 - hang * .45, z); s.set(.45 + r() * .3, hang * .55, .45 + r() * .3); q.setFromEuler(e.set((r() - .5) * .3, r() * 6, (r() - .5) * .3));
    if (L.clear && x > L.clear[0] && x < L.clear[1] && z < L.clear[2]) s.setScalar(0); /* (task ST2) nothing hangs before the drop at the way out */ const bare = s.x === 0;
    leaves.setMatrixAt(i, m4.compose(p, q, s)); leaves.setColorAt(i, new T.Color(L.leaf[i % L.leaf.length]).multiplyScalar(.85 + r() * .3));
    for (let k2 = 0; k2 < 4; k2++) { const yy = -.4 - r() * hang; p.set(x + Math.cos(a) * (.4 + r() * .3), yy, z + Math.sin(a) * (.4 + r() * .3)); s.setScalar(bare ? 0 : .7 + r() * .8);
      blooms.setMatrixAt(i * 4 + k2, m4.compose(p, qb.setFromUnitVectors(upY, facing.set(Math.cos(a) + r() * .8 - .4, .55, Math.sin(a) + r() * .8 - .4).normalize()), s)); /* (task FM1, V1-19: each looks outward) */ blooms.setColorAt(i * 4 + k2, new T.Color(L.bloom[(i + k2) % L.bloom.length])); }
  }
  g.add(leaves, blooms);
  return { group: g, tick(t: number) { fallMat.uniforms.uT.value = t; } };
}

/** (eighth pass) the play's dark veil (src/city/play.ts darkVeil, a box with a ShaderMaterial whose uClear the play drives) draws
 *  only the darkness within now: the arcade round it is real geometry (way-dress.ts buildArcade). Deep violet shade, darker at the
 *  heart, the far end a faint warm glow on its end faces; no top (the arcade's roof is over it). Only its shaders change; its
 *  uniforms, box, place and fading stay the play's. */
export function restyleVeil(m: T.Mesh) {
  const mat = m.material as T.ShaderMaterial; if (!mat?.uniforms?.uClear || mat.userData.oaVeil) return false; mat.userData.oaVeil = 1; if (mat.userData.smoke) return true;   /* (task TS1) it is drawn in depth already (play.ts darkVeil) */
  const geo = m.geometry as T.BoxGeometry, P = geo.parameters ?? { width: 4, height: 3.6, depth: 3 }, V = OA_VEIL_LOOK, v3 = (a: number[]) => `vec3(${a.map(x => x.toFixed(3)).join(', ')})`;
  mat.vertexShader = 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
  mat.fragmentShader = `uniform float uT, uClear; varying vec3 vP; varying vec3 vN;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){
      if (vN.y > .5 || vN.y < -.5) discard;
      vec3 N = abs(vN); float W = ${(P.width / 2).toFixed(2)}, H = ${(P.height / 2).toFixed(2)}, D = ${(P.depth / 2).toFixed(2)};
      vec2 f = N.z > .5 ? vec2(vP.x / W, (vP.y + H) / ${P.height.toFixed(2)}) : vec2(vP.z / D, (vP.y + H) / ${P.height.toFixed(2)});
      float drift = n(f * vec2(3., 2.) + vec2(uT * .08, -uT * .05));
      vec3 col = mix(${v3(V.inside)}, ${v3(V.stoneShade)} * .35, smoothstep(.2, 1., abs(f.x)) * .6 + drift * .15);
      if (N.z > .5) {
        // (ninth pass) depth painted into the end faces: arches receding into the dark, each a little smaller and darker, the far
        // opening a small warm arch at the heart
        for (int i = 1; i < 6; i++) { float k = 1. - float(i) * .15; vec2 q = vec2(f.x / k, (f.y - .02) / k);
          float sp = .55, inA = step(abs(q.x), .86) * step(q.y, sp) + step(length(vec2(q.x / .86, (q.y - sp) / .45)), 1.) * step(sp, q.y);
          float rim = inA * (1. - step(abs(q.x), .80) * step(q.y, sp) - step(length(vec2(q.x / .80, (q.y - sp) / .41)), 1.) * step(sp, q.y));
          col = mix(col, ${v3(V.stoneShade)} * (.55 - float(i) * .08), clamp(rim, 0., 1.) * .8);
          col *= mix(1., .9, inA); }
        { vec2 q = vec2(f.x / .2, (f.y - .02) / .2); float sp = .55;
          float inA = step(abs(q.x), .86) * step(q.y, sp) + step(length(vec2(q.x / .86, (q.y - sp) / .45)), 1.) * step(sp, q.y);
          col = mix(col, ${v3(V.far)}, inA * (.7 + .1 * sin(uT * .7))); }
      }
      float a = .94 * smoothstep(1.02, .78, f.y);
      gl_FragColor = vec4(col, a * (1. - uClear));
    }`;
  mat.needsUpdate = true;
  return true;
}
