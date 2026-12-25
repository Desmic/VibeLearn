// (task PT1) the great tree by itself, old and new, in the game's own light and paint without the level or its post passes.
// Driven by window.__pt1.shot({ tree, view, mood, t, black }) from ../pt1-shoot.mjs.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { installPaintedShading, setPaintStyle, lambertize } from '../../../src/painted';
import { FIRST_WORDS_MOODS } from '../../../src/worlds/first-words-moods';
import { FIRST_WORDS_LOOK } from '../../../src/worlds/first-words-look';
import { toneMappingOf } from '../../../src/kit/look';
import { WIND } from '../../../src/kit/wind';
import { reshadeTree, leafCards } from '../../../src/city/court-paint';
import { buildPaintedTree, buildPaintedMasses } from '../../../src/kit/painted-foliage';
import { GREAT_TREE, PF_DETAIL, PF_BED_TRY, PF_HEDGE_TRY, PF_HEDGE, PF_WIND, PF_OAK, PF_CRIMSON } from '../../../src/worlds/first-words-foliage';

import { GATE_ISLE_PLAN } from '../../../src/worlds/first-words-gate-isle';
const LOOK = FIRST_WORDS_LOOK.now;
installPaintedShading(true, true, LOOK.grade, LOOK.shadowEdge);
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = toneMappingOf(LOOK.tone);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
document.body.appendChild(renderer.domElement);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(52, 1, .08, 650);
const sun = new T.DirectionalLight('#ffffff', 1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.00022; sun.shadow.normalBias = .025; sun.shadow.radius = Math.max(1, LOOK.shadowSoft);
Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 }); sun.target.position.set(-5, 3, -3); scene.add(sun, sun.target);
const hemi = new T.HemisphereLight('#ffffff', '#000000', 1); scene.add(hemi);
const cool = new T.DirectionalLight('#9bd5f2', .12); cool.position.set(20, 14, -30); scene.add(cool);
const ground = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshLambertMaterial({ color: '#ecd2ae' })); ground.rotation.x = -Math.PI / 2; ground.position.y = .13; ground.receiveShadow = true; scene.add(ground);
const bed = new T.Mesh(new T.BoxGeometry(7.2, .3, 4.4), new T.MeshLambertMaterial({ color: '#efe2d2' })); bed.position.set(-5.65, .28, -3.9); bed.receiveShadow = bed.castShadow = true; scene.add(bed);
// someone standing where Zip starts, for size
const who = new T.Mesh(new T.CapsuleGeometry(.24, 1.1, 4, 10), new T.MeshLambertMaterial({ color: '#2f4f8a' })); who.position.set(-1.2, .92, 5.6); who.castShadow = true; scene.add(who);
// the wall of water behind: flat turquoise to the east
const water = new T.Mesh(new T.PlaneGeometry(400, 300), new T.MeshBasicMaterial({ color: '#2fb3bd', fog: false })); water.position.set(150, 60, -170); water.rotation.y = -.75; scene.add(water);
const black = new T.MeshBasicMaterial({ color: '#000000', side: T.DoubleSide });

// LT1's plan, 23 December: degrees from -z toward -x, and up
const SUN: Record<string, [number, number]> = { hand: [46, 30], gate: [100, 15] };
const mood = (name: string, at?: string) => { const m = { ...FIRST_WORDS_MOODS[name] }; if (at) { const [a, e] = SUN[at].map(v => v * Math.PI / 180); m.sunDir = [-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; }
  const d = new T.Vector3(...m.sunDir).normalize();
  sun.color.set(m.sunColor); sun.intensity = m.sunIntensity; sun.position.copy(sun.target.position).addScaledVector(d, 45); hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGround); hemi.intensity = m.hemiIntensity;
  renderer.toneMappingExposure = m.exposure * LOOK.exposure; scene.fog = new T.FogExp2(m.fog, m.fogDensity);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, m.zenith); gr.addColorStop(.45, m.mid); gr.addColorStop(1, m.horizon); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; scene.background = t;
  setPaintStyle({ shade: new T.Color(m.shade), shadeK: m.shadeK, rim: new T.Color(m.rim), rimK: m.rimK, sunDir: new T.Vector3(...m.sunDir), glowK: m.inscatterK, glow: new T.Color(m.inscatter), hue: m.hue, band: new T.Color(m.band), bandK: 0, bandY: m.bandY, bandFall: m.bandFall }); };

/** (OR1-R1) how far each pad and the wood nearest to it part in the wind, in cm: the kit's pfSway worked out here on the built tree's own numbers, over 120 s, with the
 *  gust as it passes and again held at its fullest. Asked of a Low tree, which has no twigs (they move with the pad and would answer for the bough) */
function apart(t: ReturnType<typeof buildPaintedTree>, W = GREAT_TREE.wind) {
  const sway = (p: T.Vector3, flex: number, ph: number, s: number, full: boolean) => { let w = .5 + .5 * Math.sin(6.2832 * (s / W.every - (p.x * W.dir[0] + p.z * W.dir[1]) / (W.every * W.speed))); w *= w; const g = full ? 1 : w * w, a = .10 * Math.sin(s * .9 + ph) + g * (.8 + .22 * Math.sin(s * 2.7 + ph * 2));
    return new T.Vector3(W.dir[0] * a, .09 * Math.sin(s * 1.15 + ph * 1.7) - .30 * g, W.dir[1] * a).multiplyScalar(flex * flex * W.push); };
  const wood: T.BufferGeometry[] = []; t.root.traverse(o => { const g = (o as T.Mesh).geometry; if (g?.getAttribute('aWood')) wood.push(g); });
  return t.holds.map(H => { let far = Infinity; const p = new T.Vector3(), at = new T.Vector3(); let flex = 0, ph = 0;
    for (const g of wood) { const P = g.getAttribute('position'), A = g.getAttribute('aWood'); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); const d = p.distanceTo(H.at); if (d < far) { far = d; at.copy(p); flex = A.getX(i); ph = A.getY(i); } } }
    let gust = 0, full = 0; for (let s = 0; s < 120; s += .1) { gust = Math.max(gust, sway(H.at, H.flex, H.ph, s, false).distanceTo(sway(at, flex, ph, s, false))); full = Math.max(full, sway(H.at, H.flex, H.ph, s, true).distanceTo(sway(at, flex, ph, s, true))); }
    return { off: +far.toFixed(2), gust: +(gust * 100).toFixed(1), full: +(full * 100).toFixed(1) }; });
}
const groups: Record<string, T.Group> = {}, counts: Record<string, unknown> = {};
async function init() {
  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(new URL('/draco/', location.href).href)).setMeshoptDecoder(MeshoptDecoder);
  const sizes = await (await fetch('/props/place/place.json')).json(), k = 15 / sizes.tree.size[0];
  const old = groups.old = new T.Group(), oldLow = groups.oldLow = new T.Group();
  for (const [g, file, cards] of [[old, 'place-tree', true], [oldLow, 'place-tree-far', false]] as const) {
    const o = (await loader.loadAsync(`/props/place/${file}.glb`)).scene;
    o.traverse(c => { const m = c as T.Mesh; if (m.isMesh) { m.material = reshadeTree(m.material as T.MeshStandardMaterial); m.castShadow = m.receiveShadow = true; } });
    o.position.set(-7, .43, -4.1); o.rotation.y = -.4; o.scale.setScalar(k); g.add(o); if (cards) leafCards(o, sizes.tree.size, g); lambertize(g); scene.add(g);
  }
  for (const tier of ['high', 'medium', 'low'] as const) { const t = buildPaintedTree(GREAT_TREE, { detail: PF_DETAIL[tier], name: 'great-tree' }); const g = groups[tier] = new T.Group(); g.add(t.root); scene.add(g); counts[tier] = t.counts; for (let i = 0; i < 200; i++) t.tick(.1); if (tier === 'low') counts.apartGreat = apart(t).reduce((m, a) => Math.max(m, a.full), 0); }
  // the two examples of the notes: JN1's oak (its crown an object of its own), OR1's leaning tree from OR1's own plan
  { const t = buildPaintedTree(PF_OAK, { detail: PF_DETAIL.high, name: 'oak', crown: { name: 'crown', at: [0, 2.6, 0] } }); (groups.oak = new T.Group()).add(t.root); scene.add(groups.oak); counts.oak = { ...t.counts, crown: !!t.root.getObjectByName('crown') }; }
  { const O = GATE_ISLE_PLAN.trees.old, spec = { ...GREAT_TREE, at: [-5, .13, 0], seed: 5, trunk: { path: O.boughs[0].pts, r: [.6, .33], flare: 1.0, roots: 5 },
      boughs: O.boughs.slice(1).map(b => ({ path: b.pts, r: b.r[0], rs: b.r, sides: [], pad: 0 })), pads: O.pads, leaf: PF_CRIMSON }, t = buildPaintedTree(spec, { detail: PF_DETAIL.high, name: 'gate-tree' }); counts.apartGate = apart(buildPaintedTree(spec, { detail: PF_DETAIL.low, name: 'gate-tree-low' }));
    (groups.lean = new T.Group()).add(t.root); scene.add(groups.lean); counts.lean = t.counts; }
  const p = groups.plants = new T.Group(); p.position.set(0, .13, 0);
  const h = buildPaintedMasses(PF_HEDGE_TRY, PF_HEDGE, PF_WIND, { detail: PF_DETAIL.high, name: 'hedge', seed: 5 }); h.position.set(-5.6, 0, 0); p.add(h);
  PF_BED_TRY.forEach((b, i) => p.add(buildPaintedMasses(b.masses, b.leaf, PF_WIND, { detail: PF_DETAIL.high, name: 'bed' + i, seed: 9 + i }))); scene.add(p);
}
type View = { at: number[]; to: number[]; fov?: number };
// `first`: the lens behind Zip at the start, read off WL1's first still. `large`: the crown filling the frame
const VIEWS: Record<string, View> = {
  oak: { at: [-1, 2.2, 10], to: [0, 2.9, 0], fov: 42 }, lean: { at: [2.5, 1.75, 16], to: [1.5, 4.0, 0], fov: 46 },
  first: { at: [-1.2, 2.4, 11.6], to: [1.8, 2.5, 2.1] }, under: { at: [-2.6, 1.7, 2.2], to: [-5.2, 6.4, -2.6], fov: 62 }, large: { at: [3.4, 2.4, 11.5], to: [-4.4, 5.6, -3.6], fov: 52 },
  wide: { at: [11, 15, 22], to: [-4, 3, -4], fov: 46 }, whole: { at: [-2, 3, 20], to: [-5.6, 4.7, -4], fov: 46 }, bough: { at: [-3.2, 3.2, 3.4], to: [-3.4, 6.6, -2.4], fov: 46 }, plants: { at: [-1.2, 1.9, 6.4], to: [-1.0, .55, 0], fov: 46 },
};
const api = { ready: false, error: '',
  shot(o: { tree: string; view: string; mood?: string; sun?: string; t?: number; black?: boolean; w: number; h: number }) {
    mood(o.mood ?? 'morning', o.sun); WIND.value = o.t ?? 1; for (const k in groups) groups[k].visible = k === o.tree;
    const plants = ['plants', 'oak', 'lean'].includes(o.tree); bed.visible = !plants; who.visible = !plants; ground.visible = water.visible = !o.black; if (o.black) { scene.background = new T.Color('#ffffff'); scene.overrideMaterial = black; bed.visible = who.visible = false; } else scene.overrideMaterial = null;
    const v = VIEWS[o.view]; renderer.setSize(o.w, o.h); camera.aspect = o.w / o.h; camera.fov = v.fov ?? 52; camera.position.set(v.at[0], v.at[1], v.at[2]); camera.lookAt(v.to[0], v.to[1], v.to[2]); camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = !o.black; renderer.render(scene, camera);
    // counts of the tree alone, without its shadow
    renderer.shadowMap.needsUpdate = false; const seen = [ground, water, bed, who].map(m => { const x = m.visible; m.visible = false; return x; }); const url = renderer.domElement.toDataURL('image/png'); renderer.render(scene, camera);
    const i = { triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }; [ground, water, bed, who].forEach((m, k) => m.visible = seen[k]); return { ...i, url };
  }, counts };
(window as any).__pt1 = api;
init().then(() => { api.ready = true; }).catch(e => { api.error = String(e?.stack ?? e); });
