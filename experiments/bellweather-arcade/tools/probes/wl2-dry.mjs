// Task WL2: the swifts and the animal run without a window, on a stand-in for their models: do they fly, land, scatter, leave and come
// back; how near the lens and the ground; does the animal get where it means to go.   node tools/probes/wl2-dry.mjs <build>/out
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const out = path.resolve(process.argv[2]), url = f => pathToFileURL(path.join(out, f)).href;
globalThis.document = { createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
const KIT = 'data:text/javascript,' + encodeURIComponent(`import * as T from ${JSON.stringify(url('three/build/three.module.js'))};
 const clip = (n, d) => new T.AnimationClip(n, d, [new T.VectorKeyframeTrack('.position', [0, d], [0,0,0,0,0,0])]);
 export const loaderFor = () => ({ loadAsync: async f => { const s = new T.Group(), g = new T.BoxGeometry(); g.morphAttributes.position = [g.attributes.position.clone(), g.attributes.position.clone()]; g.morphTargetsRelative = true; s.add(new T.Mesh(g, new T.MeshStandardMaterial())); return { scene: s, animations: /animal/.test(f) ? [clip('Idle', 6), clip('Hop', .5), clip('Startle', 1.8)] : [clip('Fly', .267), clip('Glide', 2), clip('Perch', 4)] }; } });
 export const loadProp = async () => new T.Group();`);
registerHooks({ resolve(s, c, n) { if (s === 'three') return { url: url('three/build/three.module.js'), shortCircuit: true, format: 'module' }; if (s.startsWith('three/addons/')) return { url: url('three/examples/jsm/' + s.slice(13)), shortCircuit: true, format: 'module' }; if (/kit\/kit(\.js)?$/.test(s)) return { url: KIT, shortCircuit: true, format: 'module' }; return n(s, c); },
  load(u, c, n) { return u.startsWith('file:') ? n(u, { ...c, format: 'module' }) : n(u, c); } });
const T = await import('three'), { buildSwifts } = await import(url('src/city/swifts.js')), { buildGroundAnimal } = await import(url('src/city/ground-animal.js'));
const root = new T.Group(), cam = new T.PerspectiveCamera(), zip = new T.Vector3(-1.2, .13, 5.6), heard = {}; cam.position.set(-1.2, 2.2, 9); let quiet = false;
const on = (who, what) => { heard[who + ' ' + what] = (heard[who + ' ' + what] ?? 0) + 1; };
const S = buildSwifts({ root, camera: () => cam, zip: () => zip, ground: () => .13, tier: 'high', quiet: () => quiet, onSound: on });
const people = [[-3.9, 4.25], [3.35, 4], [2.48, 4.34], [2.13, 3.91], [-4.65, 1.15], [.35, .9, 1]], beds = [[-9.25, -2.05, -6.1, -1.69], [4.6, 7.85, -6.13, -2.31], [5.2, 8.72, 4.4, 6.2], [7.9, 8.72, 2.6, 4.6]];
const walk = (x, z) => Math.abs(x) < 8.6 && z > -11.6 && z < 9.6 && !people.some(([a, b, r = .35]) => Math.hypot(x - a, z - b) < r + .34) && !beds.some(([a, b, c, d]) => x > a - .34 && x < b + .34 && z > c - .34 && z < d + .34);
const A = buildGroundAnimal({ root, zip: () => zip, ground: () => .13, walkable: walk, quiet: () => quiet, onSound: on });
await new Promise(r => setTimeout(r, 50));
let near = 99, low = 99, vmax = 0, nan = 0, stone = 0, last = []; const dt = 1 / 60, log = [], modes = {}, aroute = [];
const step = (secs, f) => { for (let i = 0; i < secs * 60; i++) { f?.(i * dt); cam.position.set(zip.x, 2.2, zip.z + 3.4); S.tick(dt); A.tick(dt); const s = S.state; s.at.forEach((p, k) => { if (s.birds[k] === 'gone') return; if (p.some(Number.isNaN)) nan++; if (s.birds[k] === 'fly') { near = Math.min(near, Math.hypot(p[0] - cam.position.x, p[1] - cam.position.y, p[2] - cam.position.z)); if (Math.hypot(p[0], p[2]) < 12) low = Math.min(low, p[1]); if (p[0] > -1.3 && p[0] < 4.9 && p[1] < 4 && p[2] < -2.95 && p[2] > -7.5) stone++; } modes[s.birds[k]] = (modes[s.birds[k]] ?? 0) + 1; });
  const a = A.state; const key = a.mode + a.here + (a.high ? '^' : '') + (a.by ? 'by' : ''); if (last !== key) { aroute.push(key + '@' + a.at.map(v => v.toFixed(1)).join()); last = key; } if (a.mode === 'go' && !a.high && !walk(a.at[0], a.at[2])) modes.animalOffGround = (modes.animalOffGround ?? 0) + 1; } };
const say = w => log.push(w + ': ' + S.state.mode + ' ' + S.state.birds.join(' ') + ' | seats ' + S.state.seats + ' | animal ' + JSON.stringify(A.state));
say('start'); step(4); say('4 s'); step(12); say('16 s'); step(45); say('61 s'); S.home(); step(25); say('called home 25 s');
step(1.4, t => { zip.set(.4, .13, 5.6 - t * 5); }); step(1); say('ran beneath'); step(40); say('40 s later'); zip.set(-.2, .13, 4.2); step(40); say('he stood still 40 s');
quiet = true; step(1); say('the Warden 1 s'); step(9); say('10 s'); quiet = false; step(3); say('back 3 s'); step(12); say('15 s'); step(40); say('55 s');
A.visit({ x: -1, z: 1 }); step(15); say('visit'); step(10); say('stays'); A.home(); step(8); say('home');
console.log(log.join('\n')); console.log({ near: +near.toFixed(2), low, nan, throughStone: stone, modes, heard }); console.log('the animal went', aroute.join('  '));
