// (task QI1) The two quiet islands on a bare page: the city's own rock (pressed level as the city presses it), the wall of water and the lake,
// IN1's living pool, the lodge, and buildQuietIsles(). No game, no post, no people. Bundled and driven by tools/probes/qi1-plan.mjs.
import * as T from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { loaderFor } from '../../src/kit/kit';
import { pressFlat } from '../../src/kit/press-flat';
import { buildLakeWall } from '../../src/kit/lake-wall';
import { styledWater, WaterMask } from '../../src/kit/styled-water';
import { tickWater } from '../../src/kit/water';
import { warmRock, buildLake } from '../../src/city/court-paint';
import { OA_WALL, OA_PALETTE, CITY_GEN_ISLES } from '../../src/worlds/first-words-city';
import { INWARD_WAY as W } from '../../src/worlds/first-words-inward';
import { QUIET_POOL_WATER } from '../../src/worlds/first-words-water';
import { buildPoolLife } from '../../src/city/pool-life';
import { lambertize } from '../../src/painted';
import { buildQuietIsles, sealSurface } from '../../src/city/quiet-isles';
import { QUIET_WATER } from '../../src/worlds/first-words-quiet-isles';

const G = .13, sun = new T.Vector3(-16, 18, 7).normalize();
const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .98; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; document.body.append(R.domElement);
const S = new T.Scene(), cam = new T.PerspectiveCamera(52, 1920 / 1080, .1, 900);
S.fog = new T.FogExp2('#a6bdea', .0032);
{ const g = new T.SphereGeometry(800, 32, 24), c = new Float32Array(g.attributes.position.count * 3), z = new T.Color('#1a62bc'), m = new T.Color('#78b0e8'), h = new T.Color('#ffe0b4'), b = new T.Color('#c9b8dc'), k = new T.Color();
  for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i) / 800; k.copy(y < 0 ? b : h).lerp(y < .25 ? m : z, y < 0 ? 0 : y < .25 ? y * 4 : (y - .25) / .75); if (y >= .25) k.copy(m).lerp(z, (y - .25) / .75); k.toArray(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); const s = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); s.renderOrder = -10; S.add(s); }
S.add(new T.HemisphereLight('#c9d6ff', '#8a78a8', 1.15)); const L = new T.DirectionalLight('#ffdcaa', 3.3); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -.0006; L.shadow.normalBias = .02; S.add(L, L.target);
Object.assign(L.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 70 });
tickWater(0, { sunDir: sun, sunColor: new T.Color('#ffdcaa'), sunIntensity: 3.7, hemiSky: new T.Color('#c9d6ff') });
const wall = buildLakeWall(S, OA_WALL as never); wall.tick(20); const lake = buildLake(wall, S); void lake;
wall.root.traverse(o => { if (/spray|mist|drop/i.test(o.name)) o.visible = false; });

const rocks: T.Mesh[] = [];
async function rock(i: typeof W.isles[number]) {
  const d = await loaderFor().setMeshoptDecoder(MeshoptDecoder).loadAsync(`/city/city-gen-${i.isle}.glb`), map = await new T.TextureLoader().loadAsync(`/city/tex/gen-${i.isle}-a1024.jpg`); map.colorSpace = T.SRGBColorSpace; map.flipY = false;
  let src: T.Mesh | null = null; d.scene.updateMatrixWorld(true); d.scene.traverse(o => { if ((o as T.Mesh).isMesh && !src) src = o as T.Mesh; }); const me = src! as T.Mesh, geo = me.geometry.clone(); for (const k of Object.keys(geo.attributes)) { const a = geo.attributes[k]; if ((a as T.BufferAttribute).array instanceof Float32Array) continue; const f = new Float32Array(a.count * a.itemSize); for (let n = 0; n < a.count; n++) for (let q = 0; q < a.itemSize; q++) f[n * a.itemSize + q] = a.getComponent(n, q); geo.setAttribute(k, new T.BufferAttribute(f, a.itemSize)); } geo.applyMatrix4(me.matrixWorld);
  const [kx, ky, kz] = i.scale, top = CITY_GEN_ISLES[i.isle].top, m = new T.Matrix4().compose(new T.Vector3(i.at[0], i.at[1] - top * ky, i.at[2]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), i.yaw), new T.Vector3(kx, ky, kz));
  const flat = pressFlat(geo, m, { ...W.level, circles: [...W.path, ...W.path2, ...W.beyond, ...W.level.ends, [...W.seal.centre, W.seal.r], [...W.seal.at, 1.6], [...W.pool.at, W.pool.rim + .6]], hollow: [[...W.pool.at, W.pool.r + .1]] } as never);
  flat.applyMatrix4(m); if (!flat.attributes.normal) flat.computeVertexNormals(); const mat = warmRock(new T.MeshStandardMaterial({ map, color: new T.Color(1.35, 1.35, 1.35), roughness: .95 }), OA_PALETTE.wayRockLook as never), x = new T.Mesh(flat, mat); x.castShadow = x.receiveShadow = true; S.add(x); rocks.push(x);
}
// the bridges, near enough (the city's: a pale deck, two cream edges)
for (const b of W.bridges) { const A = new T.Vector3(...b.from), B = new T.Vector3(...b.to), len = A.distanceTo(B), d = new T.Mesh(new T.PlaneGeometry(b.width, len).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#9fe6e4', transparent: true, opacity: .45, depthWrite: false })); d.position.copy(A).lerp(B, .5).setY(.16); S.add(d);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.BoxGeometry(.06, .5, len), new T.MeshLambertMaterial({ color: '#f3c98f' })); e.position.copy(d.position).add(new T.Vector3(s * b.width / 2, .2, 0)); S.add(e); } }

// a stand-in for Zip (1.68 m)
const zip = new T.Group(); { const m = new T.MeshLambertMaterial({ color: '#2a3f8a' }), h = new T.MeshLambertMaterial({ color: '#f4e8d8' }), r = new T.MeshLambertMaterial({ color: '#e8602a' }), add = (g: T.BufferGeometry, q: T.Material, x: number, y: number, z: number, rx = 0, rz = 0) => { const o = new T.Mesh(g, q); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; zip.add(o); };
  add(new T.CapsuleGeometry(.13, .42), m, 0, 1.08, 0); add(new T.SphereGeometry(.14, 20, 16), h, 0, 1.53, 0); for (const s of [-1, 1]) { add(new T.CapsuleGeometry(.055, .72), m, s * .09, .44, 0, 0, s * .05); add(new T.CapsuleGeometry(.04, .5), m, s * .23, 1.02, .02, 0, s * .22); }
  add(new T.TorusGeometry(.13, .045, 8, 20).rotateX(Math.PI / 2), r, 0, 1.36, 0); add(new T.BoxGeometry(.12, .6, .025), r, .07, 1.1, .17, .16, .1); } S.add(zip);

const pc = new T.Vector3(W.pool.at[0], G, W.pool.at[1]); let Q: ReturnType<typeof buildQuietIsles> | null = null, pond: ReturnType<typeof styledWater> | null = null, life: ReturnType<typeof buildPoolLife> | null = null;
const seal = new T.Group(); S.add(seal); let face: ReturnType<typeof sealSurface> | null = null;
function buildSealStandIn(neu: boolean) {   // (the shapes of seal-place.ts, word for word; only the two materials change)
  seal.clear(); const at = new T.Vector3(W.seal.at[0], G, W.seal.at[1]); face = neu ? sealSurface() : null;
  const satin = face?.face ?? new T.MeshStandardMaterial({ color: '#e4e8ee', roughness: .3, metalness: .12, emissive: '#e4e8ee', emissiveIntensity: .38 }), bandM = face?.band ?? new T.MeshStandardMaterial({ color: '#eef0f3', roughness: .5, metalness: .05, emissive: '#eef0f3', emissiveIntensity: .1, side: T.DoubleSide });
  const disc = new T.Group(); disc.position.set(at.x, G + 2.4, at.z); seal.add(disc);
  const f = new T.Mesh(new T.SphereGeometry(2.6, 64, 8, 0, Math.PI * 2, 0, Math.PI * .26), satin); f.rotation.x = Math.PI / 2; f.scale.set(1, .16, 1); f.position.z = -.2; disc.add(f);
  const rim = new T.Mesh(new T.TorusGeometry(1.98, .1, 12, 128), bandM); rim.position.z = .02; disc.add(rim); const back = new T.Mesh(new T.CircleGeometry(2.05, 96), bandM); back.position.z = -.16; back.rotation.y = Math.PI; disc.add(back);
  const dot = new T.Mesh(new T.CircleGeometry(.16, 24), new T.MeshBasicMaterial({ color: new T.Color('#d86a64').multiplyScalar(.6), transparent: true, opacity: .85 })); dot.position.z = .26; disc.add(dot);
  for (const i of [0, 1, 2]) { const m = new T.Mesh(new T.RingGeometry(2.35 + i * .32, 2.47 + i * .32, 128), new T.MeshBasicMaterial({ color: '#eef0f3', transparent: true, opacity: .85, side: T.DoubleSide })); m.position.set(at.x, G + 2.4, at.z - .1); seal.add(m); }
  const base = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.MeshBasicMaterial({ color: '#2a2d36', transparent: true, opacity: .25, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.set(at.x, G + .03, at.z); seal.add(base);
  for (const o of [disc]) o.traverse(x => { x.castShadow = true; });
  const words = (lines: string[]) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d')!; g.fillStyle = '#241c4a'; g.font = '600 104px Georgia'; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, 512, 150 + i * 122)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(3.4, 2.12), new T.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, .3, .5); m.name = 'words'; m.renderOrder = 33; disc.add(m); return m; };
  words(['You again.', 'Or one like you.', 'Turn back;', 'it’s kinder.']);
}
const figures: T.Object3D[] = [];
async function setUp(neu: boolean) {
  await Promise.all(W.isles.map(rock)); const q = new URLSearchParams(location.search);
  buildSealStandIn(neu);
  if (neu) { Q = buildQuietIsles({ root: S, ground: () => G, tier: 'high' }); pond = Q.water; }
  else { const mask = new WaterMask(pc.x - 2.8, pc.x + 2.8, pc.z - 2.8, pc.z + 2.8, 24); mask.paintCircle(pc.x, pc.z, 2.6 * .92, 2.6 * .16); pond = styledWater({ geometry: new T.CircleGeometry(2.6, 64).rotateX(-Math.PI / 2).translate(pc.x, G + .02, pc.z), mask, look: QUIET_POOL_WATER, tier: 'high', y: G + .02, rippleSpeed: .5, seed: 21 }); S.add(pond.mesh); }
  if (q.get('life') !== '0') { life = buildPoolLife({ root: S, pool: pc, r: W.pool.r, ground: () => G, water: () => G + .02, zip: () => zip.position, ripple: (x, z, k) => pond!.ripple(x, z, k), person: () => null, thing: () => null }); if (Q) Q.takeOver(life.setting);
    for (const [look, x, z, yaw] of [['heron', 3.95, -33.05, 0], ['boat', .9, -32.6, 0], ['lily', 1.2, -30.1, 0], ['door', -1.3, -46.6, .8]] as [string, number, number, number][]) { const t = life.made(look, [x, z], yaw); if (t) { S.add(t.obj); figures.push(Object.assign(t.obj, { userData: { anim: t.anim } })); } } }
  // who sits there (stand-ins: only their size and place)
  const seat = (x: number, z: number, c: string) => { const g = new T.Group(), m = new T.MeshLambertMaterial({ color: c }), a = new T.Mesh(new T.CapsuleGeometry(.2, .45), m), h = new T.Mesh(new T.SphereGeometry(.13, 16, 12), new T.MeshLambertMaterial({ color: '#8a5238' })), l = new T.Mesh(new T.CapsuleGeometry(.09, .4).rotateZ(Math.PI / 2), m), b = new T.Mesh(new T.CylinderGeometry(.2, .22, .42, 12), new T.MeshLambertMaterial({ color: '#8a5a3a' })); a.position.y = .82; h.position.y = 1.32; l.position.set(-.25, .5, 0); b.position.y = .21; g.add(a, h, l, b); g.position.set(x, G, z); g.traverse(o => { o.castShadow = true; }); S.add(g); };
  seat(5.4, -31, '#5d6f8f'); seat(5.3, -43.8, '#5a3f6e'); void lambertize;
  for (let i = 0; i < 40 && life && Object.keys(life.state.ready).length < 5; i++) await new Promise(r => setTimeout(r, 500));
}
const step = (secs: number) => { for (let t = 0; t < secs; t += .1) { life?.tick(.1); Q?.tick(.1); pond?.tick(.1); face?.tick(.1, 0); clock += .1; for (const f of figures) f.userData.anim?.(clock, 9); } }; let clock = 0;
interface View { z: [number, number]; yaw: number; back?: number; up?: number; look?: number; fov?: number; top?: number; words?: boolean; at?: [number, number, number]; to?: [number, number, number]; hideZip?: boolean; sweep?: number; thaw?: number }
(window as never as Record<string, unknown>).view = (v: View, w: number, h: number) => {
  R.setSize(w, h); cam.aspect = w / h; cam.fov = v.fov ?? 52; cam.near = .1; cam.up.set(0, 1, 0); zip.position.set(v.z[0], G, v.z[1]); zip.rotation.y = v.yaw; zip.visible = !v.hideZip && !v.top;
  const f = new T.Vector3(-Math.sin(v.yaw), 0, -Math.cos(v.yaw)), side = new T.Vector3(-f.z, 0, f.x);
  if (v.top) { cam.position.set(v.z[0], v.top, v.z[1] + .01); cam.up.set(0, 0, -1); cam.fov = 30; cam.lookAt(v.z[0], 0, v.z[1]); } else if (v.at && v.to) { cam.position.set(...v.at); cam.lookAt(...v.to); }
  else { cam.position.copy(zip.position).addScaledVector(f, -(v.back ?? 4.4)).addScaledVector(side, .35).setY(G + (v.up ?? 1.95)); cam.lookAt(zip.position.x + f.x * 6 + side.x * .35, G + (v.look ?? 1.15), zip.position.z + f.z * 6 + side.z * .35); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); seal.traverse(o => { if (o.name === 'words') o.visible = !!v.words; }); face?.set(v.words ? 1 : 0, v.sweep); if (Q && v.thaw !== undefined) Q.thaw(v.thaw, true);
  const mid = v.top ? new T.Vector3(v.z[0], G, v.z[1]) : zip.position.clone().addScaledVector(f, 3); L.target.position.copy(mid); L.position.copy(mid).addScaledVector(sun, 34); L.target.updateMatrixWorld(); const hw = v.top ? 10 : 10; void hw; S.fog = v.top ? null : new T.FogExp2('#a6bdea', .0032);
  R.render(S, cam); return { calls: R.info.render.calls, tris: R.info.render.triangles };
};
/** the rock's top on a grid round (x, z): [height or null], for the plan */
(window as never as Record<string, unknown>).heights = (x0: number, x1: number, z0: number, z1: number, by: number) => { const rc = new T.Raycaster(), o: (number | null)[][] = []; for (let z = z0; z <= z1; z += by) { const r: (number | null)[] = []; for (let x = x0; x <= x1; x += by) { rc.set(new T.Vector3(x, 6, z), new T.Vector3(0, -1, 0)); rc.far = 12; const h = rc.intersectObjects(rocks, false)[0]; r.push(h ? +h.point.y.toFixed(2) : null); } o.push(r); } return o; };
(window as never as Record<string, unknown>).go = async (neu: boolean) => { await setUp(neu); step(6); return { quiet: Q?.stats, failed: life?.state.failed, ready: life?.state.ready }; };
(window as never as Record<string, unknown>).ready = 1;
void QUIET_WATER;
