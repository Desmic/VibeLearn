// propview: one prop in the game's own renderer and light, for checking projected paint (task P1-T).
// Loads a GLB written by tools/assets/paintproject.py and draws it with the game's painted shading (src/painted.ts:
// banded sun, mood shade and rim, world strokes, the per-material grade of the tiers without a post pass), the
// game's look (src/worlds/first-words-look.ts, `now`) and a mood from src/worlds/first-words-moods.ts. It does not
// touch src/; it only imports from it. No post stack (High's bloom and AO are left out), no environment map.
//
// Address: index.html?glb=URL[&nodivide=URL][&mask=URL][&w=640&h=640]
// Driven by window.__pv.set({ mood, mode, angle }) (tools/assets/propview/shoot.mjs):
//   mode  flat      the base colours of the materials, no texture
//         painted   the projected, light-divided albedo
//         shell     painted, plus the alpha-tested brush-stroke shell
//         nodivide  the projected paint before the light was divided out (the frozen-light control)
//         mask      unlit, the `mask` texture (for measuring regions in the frames)
//   angle the turntable, degrees (the prop turns; the sun and the camera stay)
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { installPaintedShading, setPaintStyle, lambertize } from '../../../src/painted';
import { FIRST_WORDS_MOODS } from '../../../src/worlds/first-words-moods';
import { FIRST_WORDS_LOOK } from '../../../src/worlds/first-words-look';
import { toneMappingOf } from '../../../src/kit/look';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') ?? 640), H = +(q.get('h') ?? 640);
const LOOK = FIRST_WORDS_LOOK.now;
installPaintedShading(true, true, LOOK.grade, LOOK.shadowEdge);

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = toneMappingOf(LOOK.tone);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(+(q.get('fov') ?? 38), W / H, 0.1, 200);
const camDist = +(q.get('dist') ?? 5.2), camEl = +(q.get('el') ?? 7) * Math.PI / 180, look = new T.Vector3(0, 1.12, 0);
camera.position.set(0, look.y + Math.sin(camEl) * camDist, Math.cos(camEl) * camDist); camera.lookAt(look);

// the game's lights (src/main.ts): sun with shadows, hemisphere fill, the cool back light
const sun = new T.DirectionalLight('#ffffff', 1); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.00022; sun.shadow.normalBias = .025;
sun.shadow.radius = Math.max(1, LOOK.shadowSoft * 2048 / 4096);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 60 });
scene.add(sun, sun.target);
const hemi = new T.HemisphereLight('#ffffff', '#000000', 1); scene.add(hemi);
const cool = new T.DirectionalLight('#9bd5f2', .12); cool.position.set(20, 14, -30); scene.add(cool);
const ground = new T.Mesh(new T.CircleGeometry(2.4, 64), new T.MeshLambertMaterial({ color: '#E2A89A' }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

function skyBackground(top: string, bottom: string) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function applyMood(name: string) {
  const m = FIRST_WORDS_MOODS[name];
  const d = new T.Vector3(...m.sunDir).normalize();
  sun.color.set(m.sunColor); sun.intensity = m.sunIntensity; sun.position.copy(d).multiplyScalar(20);
  hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGround); hemi.intensity = m.hemiIntensity;
  renderer.toneMappingExposure = m.exposure * LOOK.exposure;
  scene.fog = new T.FogExp2(m.fog, m.fogDensity);
  scene.background = skyBackground(m.mid, m.horizon);
  if (m.shade) setPaintStyle({ shade: new T.Color(m.shade), shadeK: m.shadeK, rim: new T.Color(m.rim), rimK: m.rimK,
    sunDir: new T.Vector3(...m.sunDir), glowK: m.inscatterK, glow: new T.Color(m.inscatter), hue: m.hue,
    band: new T.Color(m.band), bandK: (m.bandK ?? 0) * LOOK.heightFog, bandY: m.bandY, bandFall: m.bandFall });
}

const loadTex = (url: string | null) => url ? new T.TextureLoader().loadAsync(url).then(t => {
  t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }) : Promise.resolve(null);

type Slot = { mat: T.MeshLambertMaterial; base: T.Color; map: T.Texture | null };
const slots: Slot[] = [];
let root: T.Object3D, shell: T.Object3D | null = null, maskMat: T.MeshBasicMaterial | null = null;
let nodivide: T.Texture | null = null;
const saved = new Map<T.Mesh, T.Material | T.Material[]>();

async function init() {
  const gltf = await new GLTFLoader().loadAsync(q.get('glb')!);
  root = gltf.scene; scene.add(root);
  const baseByName = new Map<string, string>();   // lambertize keeps names, not userData (the glTF extras)
  root.traverse(o => { const m = (o as T.Mesh).material as T.Material | undefined;
    for (const mm of (Array.isArray(m) ? m : m ? [m] : [])) if (mm.userData?.base_colour) baseByName.set(mm.name, mm.userData.base_colour); });
  lambertize(root);
  root.traverse(o => {
    const mesh = o as T.Mesh; if (!mesh.isMesh) return;
    if (/_shell$/.test(mesh.name)) { shell = mesh; mesh.castShadow = false; mesh.receiveShadow = true; return; }
    mesh.castShadow = mesh.receiveShadow = true;
    for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as T.MeshLambertMaterial[]) {
      if (slots.some(s => s.mat === m)) continue;
      const hex = baseByName.get(m.name) ?? '#ffffff';
      slots.push({ mat: m, base: new T.Color(hex), map: m.map });
    }
  });
  // the shell is the inflated copy: one level of children deeper when the exporter wraps it
  if (!shell) root.traverse(o => { if (/_shell/.test(o.name) && (o as T.Mesh).isMesh) shell = o; });
  nodivide = await loadTex(q.get('nodivide'));
  const mask = await loadTex(q.get('mask'));
  if (mask) { mask.colorSpace = T.NoColorSpace; mask.minFilter = mask.magFilter = T.NearestFilter; mask.generateMipmaps = false;
    maskMat = new T.MeshBasicMaterial({ map: mask, toneMapped: false, fog: false }); }
}

function setMode(mode: string) {
  for (const s of slots) {
    s.mat.map = mode === 'flat' ? null : mode === 'nodivide' ? nodivide : s.map;
    s.mat.color.copy(mode === 'flat' ? s.base : new T.Color(1, 1, 1));
    s.mat.needsUpdate = true;
  }
  if (shell) shell.visible = mode === 'shell';
  root.traverse(o => {
    const mesh = o as T.Mesh; if (!mesh.isMesh || mesh === shell) return;
    if (!saved.has(mesh)) saved.set(mesh, mesh.material);
    mesh.material = mode === 'mask' && maskMat ? maskMat : saved.get(mesh)!;
  });
  ground.visible = mode !== 'mask';
  if (mode === 'mask') { scene.background = new T.Color(0, 0, 0); scene.fog = null; }
}

const api = {
  ready: false as boolean, error: '' as string,
  info: () => ({ slots: slots.map(s => ({ name: s.mat.name, base: '#' + s.base.getHexString(), map: !!s.map })), shell: !!shell,
    triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }),
  set(o: { mood?: string; mode?: string; angle?: number }) {
    applyMood(o.mood ?? 'morning');
    setMode(o.mode ?? 'painted');
    root.rotation.y = (o.angle ?? 0) * Math.PI / 180;
    root.updateMatrixWorld(true);
    renderer.render(scene, camera);
    return api.info();
  },
};
(window as any).__pv = api;
init().then(() => { api.set({}); api.ready = true; }).catch(e => { api.error = String(e?.stack ?? e); console.error(e); });
