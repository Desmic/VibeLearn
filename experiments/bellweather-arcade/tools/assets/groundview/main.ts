// groundview (task GP1): the court's painted ground (src/city/ground-paint.ts) at its real place, in the game's painted light and
// morning, seen by the play lens at the hand-over. Round it stand plain stand-ins (channel, kerbs, beds, gate, wall of water, a
// figure of his height and colours): they are there for scale and contrast, they are not the game's things. No bloom, no
// contact shade, no whole-frame strokes (High's post passes), so its colours are near the game's and not the same.
// Driven by window.__gv.set({ view, colour }) (tools/probes/gp1-page.mjs).
import { FIRST_WORDS_LIGHT } from '../../../src/worlds/first-words-light-plan';
import * as T from 'three';
import { installPaintedShading, setPaintStyle } from '../../../src/painted';
import { FIRST_WORDS_MOODS } from '../../../src/worlds/first-words-moods';
import { FIRST_WORDS_LOOK } from '../../../src/worlds/first-words-look';
import { COURT_GARDEN } from '../../../src/worlds/first-words-court-garden';
import { COURT_GROUND } from '../../../src/worlds/first-words-ground';
import { buildPaintedTree } from '../../../src/kit/painted-foliage';
import { GREAT_TREE, PF_DETAIL } from '../../../src/worlds/first-words-foliage';
import { toneMappingOf } from '../../../src/kit/look';
import { buildGroundPaint } from '../../../src/city/ground-paint';

const q = new URLSearchParams(location.search), W = +(q.get('w') ?? 1920), H = +(q.get('h') ?? 1080), LOOK = FIRST_WORDS_LOOK.now, MORNING = FIRST_WORDS_MOODS.morning, M = MORNING;
installPaintedShading(true, true, LOOK.grade, LOOK.shadowEdge, true);
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = toneMappingOf(LOOK.tone);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMappingExposure = M.exposure * LOOK.exposure;
document.body.appendChild(renderer.domElement);

const scene = new T.Scene(), camera = new T.PerspectiveCamera(56, W / H, .08, 400);
// `now`: this morning's sun; `lt1`: LT1's plan for the hand-over (accepted on paper 23 Dec): 46 degrees from -z toward -x, 30 up
const SUNS: Record<string, [number, number, number]> = { now: M.sunDir as [number, number, number], lt1: [-Math.sin(.803) * Math.cos(.5236), .5, -Math.cos(.803) * Math.cos(.5236)] };
const sun = new T.DirectionalLight(M.sunColor, M.sunIntensity); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.00022; sun.shadow.normalBias = .025; sun.shadow.radius = 2; Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 19, bottom: -19, near: 1, far: 70 });
const hemi = new T.HemisphereLight(M.hemiSky, M.hemiGround, M.hemiIntensity); scene.add(sun, sun.target, hemi); const cool = new T.DirectionalLight('#9bd5f2', .12); cool.position.set(20, 14, -30); scene.add(cool);
scene.fog = new T.FogExp2(M.fog, M.fogDensity);
// `lt1` takes the whole of LT1's morning (src/worlds/first-words-light-plan.ts): sun, fill, bounce, rim, exposure
const PLAN = FIRST_WORDS_LIGHT.find(s => s.id === 'morning')!.light as Record<string, any>;
const light = (name: string) => { const M = { ...MORNING, ...(name === 'lt1' ? PLAN : {}) } as typeof MORNING; sun.color.set(M.sunColor); sun.intensity = M.sunIntensity; hemi.color.set(M.hemiSky); hemi.groundColor.set(M.hemiGround); hemi.intensity = M.hemiIntensity; renderer.toneMappingExposure = M.exposure * LOOK.exposure;
  const d = new T.Vector3(...SUNS[name]); sun.position.copy(d).normalize().multiplyScalar(30); setPaintStyle({ shade: new T.Color(M.shade), shadeK: M.shadeK, rim: new T.Color(M.rim), rimK: M.rimK, sunDir: d, glowK: M.inscatterK, glow: new T.Color(M.inscatter), hue: M.hue, band: new T.Color(M.band), bandK: (M.bandK ?? 0) * LOOK.heightFog, bandY: M.bandY, bandFall: M.bandFall }); };
{ const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d')!, k = g.createLinearGradient(0, 0, 0, 256); k.addColorStop(0, M.mid); k.addColorStop(1, M.horizon); g.fillStyle = k; g.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; scene.background = t; }

// (trying numbers without a build: gp1-page.mjs --spec file.json lays its values over the data's)
const over = (a: any, b: any): any => b && typeof b === 'object' && !Array.isArray(b) ? Object.fromEntries([...new Set([...Object.keys(a ?? {}), ...Object.keys(b)])].map(k => [k, k in b ? over(a?.[k], b[k]) : a[k]])) : b === undefined ? a : b;
const SPEC: typeof COURT_GROUND = over(COURT_GROUND, (window as any).__gvSpec);
const ground = buildGroundPaint(SPEC, (q.get('tier') as 'high') ?? 'high', q.get('colour') ?? undefined); scene.add(ground.group);

// ── stand-ins ──
const mat = (c: string) => new T.MeshLambertMaterial({ color: c });
const put = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, cast = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o; };
const cream = mat('#efe2d2'), rose = mat('#8d6474');
{ const S = COURT_GARDEN.stream!, pts = S.path.map(([x, z]) => new T.Vector3(x, 0, z)), cv = new T.CatmullRomCurve3(pts);
  const strip = (off0: number, off1: number, y: number) => { const p: number[] = [], ix: number[] = [], n = 60; for (let i = 0; i <= n; i++) { const a = cv.getPoint(i / n), t = cv.getTangent(i / n); for (const o of [off0, off1]) p.push(a.x - t.z * o, y, a.z + t.x * o); if (i < n) { const j = i * 2; ix.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const w = S.width / 2, two = (c: string) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
  put(strip(-w, w, S.y), new T.MeshBasicMaterial({ color: '#2f9db0', side: T.DoubleSide }), 0, 0, 0, false); for (const s of [-1, 1]) put(strip(s * w, s * (w + S.curb), .13 + S.curbH), two('#d9c3c0'), 0, 0, 0, false);
  for (const [x, z, r] of S.stones ?? []) put(new T.CylinderGeometry(r, r * 1.05, .07, 9), cream, x, .18, z); }
for (const [bx0, bx1, bz0, bz1, h] of [[-9, -2.05, -6.1, -1.69, .3], [4.6, 7.85, -6.13, -2.31, .55], [5.2, 8.72, 4.4, 6.2, .5], [-9, -4.9, 3.9, 6.9, 1.1]] as number[][]) { put(new T.BoxGeometry(bx1 - bx0, h, bz1 - bz0), cream, (bx0 + bx1) / 2, .13 + h / 2, (bz0 + bz1) / 2); if (h < .8) put(new T.BoxGeometry(bx1 - bx0 - .3, .25, bz1 - bz0 - .3), mat('#c2375a'), (bx0 + bx1) / 2, .2 + h, (bz0 + bz1) / 2); }
put(new T.BoxGeometry(1.1, 4, 1.4), rose, -1.75, 2.1, -4.3); put(new T.BoxGeometry(1.1, 4, 1.4), rose, 3.95, 2.1, -4.3); put(new T.BoxGeometry(6.8, 1, 1.5), rose, 1.1, 4.5, -4.3);
put(new T.BoxGeometry(18, .7, .3), cream, 0, .45, -11.9); put(new T.BoxGeometry(.3, .7, 22), cream, 8.9, .45, -1); put(new T.BoxGeometry(18, .4, .3), cream, 0, .3, 9.9, false);
{ const wall = new T.Mesh(new T.PlaneGeometry(70, 22), new T.MeshBasicMaterial({ color: '#22a9bd', fog: false })); wall.position.set(16, 7, -12); wall.rotation.y = -1.15; scene.add(wall); }
scene.add(buildPaintedTree(GREAT_TREE, { detail: PF_DETAIL[(q.get('tier') as 'high') ?? 'high'], name: 'oa-great-tree' }).root);   // PT1's own tree, for its real shadow
// him, about his height (1.7 m, read off the still) and colours
const zip = new T.Group(); scene.add(zip);
{ const suit = mat('#1d5f6c'), skin = mat('#efd2b8'), scarf = mat('#f0622a'), part = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; zip.add(o); };
  part(new T.CapsuleGeometry(.04, .38, 4, 10), suit, -.07, .25, 0, .06); part(new T.CapsuleGeometry(.04, .38, 4, 10), suit, .07, .25, 0, -.06); part(new T.CapsuleGeometry(.09, .2, 4, 12), suit, 0, .62, 0); part(new T.CapsuleGeometry(.028, .32, 4, 8), skin, -.17, .6, 0, -.25); part(new T.CapsuleGeometry(.028, .32, 4, 8), skin, .17, .6, 0, .25);
  part(new T.SphereGeometry(.105, 18, 14), skin, 0, .94, 0); part(new T.TorusGeometry(.085, .03, 8, 18).rotateX(Math.PI / 2), scarf, 0, .81, 0); part(new T.BoxGeometry(.07, .4, .02), scarf, .05, .62, .11, -.2); zip.scale.setScalar(1.65); }

/** `hand` is the lens of WL1's still `paving3` (tools/probes/wl1-look.mjs), the play lens's height and place at the hand-over, so the ground can be laid over that still */
const VIEWS: Record<string, { at: number[]; turn: number; tip: number; zip?: number[]; fov?: number }> = {
  hand: { at: [-1, 1.6, 10.5], turn: Math.atan2(2, 8.5), tip: Math.atan2(1.3, Math.hypot(2, 8.5)) },
  close: { at: [-1.9, 1.0, 8.9], turn: .55, tip: .42 },
  shade: { at: [-4.4, 1.6, 9.7], turn: .42, tip: .2, zip: [-2.6, 5.7] },
  over: { at: [.1, 1.6, 6.6], turn: .08, tip: .2, zip: [.2, 2.2] },
  above: { at: [-.4, 13, 3.4], turn: 0, tip: Math.PI / 2 - .001, fov: 42 },
};
const api = { ready: false, error: '', set(o: { view?: string; colour?: string; sun?: string }) { const v = VIEWS[o.view ?? 'hand']; light(o.sun ?? 'now'); ground.color(o.colour ?? SPEC.sweep.use);
    camera.fov = v.fov ?? 56; camera.updateProjectionMatrix(); camera.position.set(v.at[0], v.at[1], v.at[2]); camera.rotation.set(-v.tip, -v.turn, 0, 'YXZ'); const z = v.zip ?? [-1.2, 5.6]; zip.position.set(z[0], .13, z[1]); zip.visible = o.view !== 'above' && o.view !== 'close';
    ground.tick(3.2, 0); renderer.render(scene, camera); return { calls: renderer.info.render.calls, facts: ground.facts, programs: renderer.info.programs?.map(p => p.name) }; } };
(window as any).__gv = api;
try { api.set({});   /* (it paints itself at the first picture, as in the game) */ api.ready = true; } catch (e) { api.error = String((e as Error)?.stack ?? e); console.error(e); }
