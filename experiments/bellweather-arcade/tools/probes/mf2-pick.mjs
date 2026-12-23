// Task MF2: what is drawn as a light in one of the scene's shots: every glow-like thing in the frame, and the frame with each hidden in turn.
//   VL_LOOK=1 node tools/probes/mf2-pick.mjs --root <build>/out --out <dir> --at 49 --size 1920x1080
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const out = arg('out'), give = await takeLock('mf2'); let g;
setTimeout(async () => { console.log('too long: closed'); if (g) await g.close().catch(() => {}); process.exit(1); }, 200000).unref();
try {
  g = await openGame({ root: arg('root'), out, size: arg('size', '1920x1080'), query: { film: 0, run: 'warden' }, stills: false });
  await g.page.waitForFunction(t => window.__vlRun.t >= t, +arg('at', 49), { timeout: 120000, polling: 16 });
  const r = await g.ev(async () => {
    const A = window.__arcade, D = window.__vlDebug, T = D.THREE, cam = D.camera; A.hold(true); await new Promise(r => setTimeout(r, 200));
    const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const path = o => { const p = []; for (; o && p.length < 5; o = o.parent) p.push(o.name || o.type); return p.join(' < '); }, rows = [], v = new T.Vector3(), m4 = new T.Matrix4(), im = new T.Matrix4();
    const at = p => { v.copy(p).project(cam); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1 ? [+((v.x + 1) / 2).toFixed(3), +((1 - v.y) / 2).toFixed(3), +cam.position.distanceTo(p).toFixed(1)] : null; };
    D.scene.traverseVisible(o => { if (!o.isMesh && !o.isSprite && !o.isPoints) return; const m = [].concat(o.material)[0]; if (!m) return; const e = m.emissive ? (m.emissive.r + m.emissive.g + m.emissive.b) * (m.emissiveIntensity ?? 1) : 0;
      if (!(m.blending === T.AdditiveBlending || e > .8 || o.isPoints || o.isSprite || (m.isMeshBasicMaterial && m.color.r > .9))) return; const L = [];
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); m4.multiplyMatrices(o.matrixWorld, im); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const p = at(o.geometry.boundingSphere.center.clone().applyMatrix4(m4)); if (p) L.push(p); }
      else if (o.isPoints) { const P = o.geometry.attributes.position; for (let i = 0; i < Math.min(P.count, 400); i++) { const p = at(new T.Vector3().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld)); if (p) L.push(p); } }
      else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const p = at(o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)); if (p) L.push(p); }
      if (L.length) rows.push([path(o), o.type, m.type, o.layers.mask, L.slice(0, 12)]); });
    const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; A.frame([...cam.position.toArray()], cam.position.clone().add(cam.getWorldDirection(new T.Vector3()).multiplyScalar(3)).toArray()); c.getContext('2d').drawImage(gl, 0, 0, c.width, c.height); A.frame(null);
    return { rows, d: c.toDataURL('image/jpeg', .85), fov: cam.fov };
  });
  writeFileSync(`${out}/pick.jpg`, Buffer.from(r.d.split(',')[1], 'base64')); for (const x of r.rows) console.log(JSON.stringify(x));
} finally { if (g) await g.close(); give(); }
process.exit(0);
