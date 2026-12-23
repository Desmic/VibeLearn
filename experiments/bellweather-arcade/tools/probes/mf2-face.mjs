// Task MF2 (MF2-R30): Mira's face in the morning (as she stands, near, her lids shut by the game's own `lidHold`), and the court after the Warden's
// scene with the lake arch drawn again.   VL_LOOK=1 node tools/probes/mf2-face.mjs --root <build>/out --out <folder> --sizes 844x390,1920x1080
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const give = await takeLock('mf2'); let g;
const snap = async (file, how) => { const d = await g.ev(async how => {
  const A = window.__arcade, D = window.__vlDebug, T = D.THREE, S = D.scene, v = () => new T.Vector3(); let mira = null; S.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; });
  const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], out = { note: '' };
  if (how.arch) { const b = new T.Box3(); S.traverse(o => { if (o.name === 'garden-arch') { b.expandByObject(o); out.note += `arch visible ${o.visible} `; } }); const c = b.getCenter(v()), s = b.getSize(v()); out.note += `at ${c.toArray().map(q => q.toFixed(1))} size ${s.toArray().map(q => q.toFixed(1))}`;
    A.frame([c.x - 1.5, 1.9, c.z - 7], [c.x, c.y, c.z]); }
  // a long lens at 2.2 m (nearer than that people fade), aimed again on each frame, for she breathes and turns
  else { const p = mira.userData.person, cam = D.camera; cam.userData.was ??= cam.fov; const up = []; for (let o = mira; o; o = o.parent) up.push(`${o.name || o.type}:${o.visible ? '' : 'HIDDEN'}${o.layers.mask}:${o.scale.x.toFixed(1)}`);
    if (how.lid !== undefined) p.lidHold = how.lid; const fov = how.fov; Object.defineProperty(cam, 'fov', { get: () => fov, set() {}, configurable: true }); cam.updateProjectionMatrix();
    mira.userData.shotSubject = true;   // (else occluders.ts takes a person who fills the picture out of it: the morning's stills were empty)
    const aim = () => { const e = p.eyesAt(v()), f = v().set(0, 0, -1).applyQuaternion(p.bones.Head.getWorldQuaternion(new T.Quaternion())); f.y *= .3; f.normalize().applyAxisAngle(v().set(0, 1, 0), how.turn ?? 0); out.e = e.toArray().map(q => +q.toFixed(2)); A.frame([e.x + f.x * how.d, e.y + .05, e.z + f.z * how.d], [e.x, e.y + how.look, e.z]); };
    for (let i = 0; i < 30; i++) { aim(); await new Promise(r => requestAnimationFrame(r)); } aim(); out.note = `eyes ${out.e} zip ${A.snapshot().position.map(q => q.toFixed(1))} ready ${p.ready} up ${up.join(' < ')}`;
    const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; c.getContext('2d').drawImage(gl, 0, 0, c.width, c.height); out.d = c.toDataURL('image/jpeg', .9);
    delete mira.userData.shotSubject; p.lidHold = null; Object.defineProperty(cam, 'fov', { value: cam.userData.was, writable: true, configurable: true, enumerable: true }); cam.updateProjectionMatrix(); A.frame(null); return out; }
  await new Promise(r => setTimeout(r, 250)); await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r));
  const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; c.getContext('2d').drawImage(gl, 0, 0, c.width, c.height); out.d = c.toDataURL('image/jpeg', .9); A.frame(null); return out; }, how);
  writeFileSync(file, Buffer.from(d.d.split(',')[1], 'base64')); g.log(file.split('/').pop(), d.note); };
const face = async (dir, k) => { await snap(`${dir}/${k}-half.jpg`, { d: 3.4, look: -.35, fov: 24 }); await snap(`${dir}/${k}-near.jpg`, { d: 2.2, look: -.02, fov: 13, turn: .3 }); await snap(`${dir}/${k}-lids-shut.jpg`, { d: 2.2, look: -.02, fov: 11, lid: 1 }); await snap(`${dir}/${k}-lids-half.jpg`, { d: 2.2, look: -.02, fov: 11, lid: .5 }); };
try { for (const size of arg('sizes', '844x390').split(',')) { const n = size.split('x')[0], out = arg('out');
  if (arg('only', '') !== 'court') { g = await openGame({ root: arg('root'), out: `${out}/f-${n}`, size, query: { film: 0 }, stills: false }); await g.until('her model', () => { let p = null; window.__vlDebug.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) p = o.userData.person; }); return !!p?.ready; }, 120000); await new Promise(r => setTimeout(r, 6000));
  await face(`${out}/f-${n}`, 'a-morning'); await g.close(); g = null; } if (arg('only', '') === 'morning') continue;
  g = await openGame({ root: arg('root'), out: `${out}/g-${n}`, size, query: { film: 0, run: 'warden' }, stills: false });
  await g.until('scene', () => window.__vlRun.phase === 'scene' && window.__vlRun.t > 3, 90000); await face(`${out}/g-${n}`, 'b-court');
  if (arg('arch', '1') === '1') { await g.until('after', () => window.__vlRun.phase === 'after', 150000); await new Promise(r => setTimeout(r, 2500)); await snap(`${out}/g-${n}/e-court-after-arch.jpg`, { arch: true }); }
  await g.close(); g = null; }
} finally { if (g) await g.close(); give(); }
process.exit(0);
