// Task CM2 (CR3b-01): the lens's glide by itself, in node: he stands, a glide begins, the player's view is dragged meanwhile. The largest turn of the lens round him in one frame, and the whole turn.
//   node tools/probes/cm2-glide.mjs <path to a built src/kit/lens-glide.js>
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const f = path.resolve(process.argv[2]), T = await import(pathToFileURL(createRequire(f).resolve('three')).href.replace('three.cjs', 'three.module.js')), { createLensGlide } = await import(pathToFileURL(f).href);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), deg = a => (a * 57.2958).toFixed(0);
for (const [name, start, drag, over, secs, blocked] of [['reviewer .7 s', .2, -.9, .35, .7], ['reviewer 1 s', .2, -.9, .35, 1], ['small drag', .2, -.3, .35, .7], ['drag past half round', 2.4, 1.6, .5, 1], ['long way, dragged on', 2.4, -2.6, .5, 1.5, 1], ['long way, dragged back', 2.4, 2.2, .5, 1.5, 1]]) {
  const cam = new T.PerspectiveCamera(56, 1.78, .1, 100), z = new T.Vector3(), put = a => { cam.position.set(Math.sin(a) * 4, 2, Math.cos(a) * 4); cam.lookAt(0, 1.2, 0); };
  const g = createLensGlide(cam, () => z, { haste: 1, cost: p => blocked && p.x > 1 && Math.abs(Math.atan2(p.x, p.z) - 1.2) < .6 ? 9 : 0 }); put(0); g.after(1 / 60); g.start(secs);
  let was = 0, most = 0, sum = 0; for (let t = 0; t < 3; t += 1 / 60) { g.back(); put(start + drag * Math.min(1, t / over)); g.after(1 / 60); const a = Math.atan2(cam.position.x, cam.position.z), d = wrap(a - was); most = Math.max(most, Math.abs(d)); sum += d; was = a; }
  console.log(name.padEnd(24), 'most in one frame', deg(most).padStart(4), 'deg; whole turn', deg(sum).padStart(5)); }
