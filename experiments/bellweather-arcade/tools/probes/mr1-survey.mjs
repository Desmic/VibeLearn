// Task MR1: a moment of the Warden's scene held, and looked at from round a person: where a close shot has nothing before the face and
// nothing bright by it. Each lens: a still, and what a grid of rays through the picture meets (names), so a thing in the way has a name.
//   node tools/probes/mr1-survey.mjs --root <build>/out --out <dir> --size 844x390 --at 41 --who zip|mira --lens 24 --dist 1.65 --up 1.42 --eye 1.38 --az 0,20,40 (degrees from the Warden, + toward the other of the two)
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, num = (n, d) => +arg(n, d);
const out = arg('out'), give = await takeLock('mr1'); let g;
setTimeout(async () => { console.log('too long: closed'); if (g) await g.close().catch(() => {}); process.exit(1); }, 260000).unref();   // never holds the lock past this
try {
  g = await openGame({ root: arg('root'), out, size: arg('size', '844x390'), query: { film: 0, run: 'warden', ...Object.fromEntries(new URLSearchParams(arg('extra', ''))) }, stills: false });
  for (const at of arg('at', '41').split(',').map(Number)) {
    await g.page.waitForFunction(t => window.__vlRun.t >= t, at, { timeout: 120000, polling: 16 });
    const r = await g.ev(async ([who, lens, dist, up, eye, azs, at]) => {
      const A = window.__arcade, D = window.__vlDebug, T = D.THREE, cam = D.camera; A.hold(true); await new Promise(r => setTimeout(r, 120));
      let mira, W; D.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; if (o.name === 'warden-court') W = o; });
      const z = new T.Vector3(...A.snapshot().position), m = mira.position, S = who === 'zip' ? z : m, O = who === 'zip' ? m : z, wa = new T.Vector3(.6, 0, 17.5);
      const b0 = Math.atan2(wa.x - S.x, wa.z - S.z), bo = Math.atan2(O.x - S.x, O.z - S.z), sg = Math.sign(Math.atan2(Math.sin(bo - b0), Math.cos(bo - b0)));
      const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], out = [], was = cam.fov;
      Object.defineProperty(cam, 'fov', { get: () => lens, set() {}, configurable: true }); cam.updateProjectionMatrix();
      // where her head and eyes point (degrees of yaw in the world, 0 = +z, + toward +x) and where Zip is
      const wd = b => { const q = new T.Quaternion(); b.getWorldQuaternion(q); const v = new T.Vector3(0, 0, -1).applyQuaternion(q); return [Math.round(Math.atan2(v.x, v.z) * 57.3), Math.round(Math.asin(v.y) * 57.3)]; }, B = {}; mira.traverse(b => { if (b.isBone && /^(Head|Neck|Chest|EyeL|EyeR)$/.test(b.name)) B[b.name] = wd(b); }); B.toZip = Math.round(Math.atan2(z.x - m.x, z.z - m.z) * 57.3); B.root = Math.round(mira.rotation.y * 57.3); B.directed = JSON.stringify(mira.userData.directed); out.push({ az: 'eyes', hits: B });
      for (const az of azs) { const a = b0 + sg * az * Math.PI / 180, p = [S.x + Math.sin(a) * dist, S.y + up, S.z + Math.cos(a) * dist]; A.frame(p, [S.x, S.y + eye, S.z]);
        const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; c.getContext('2d').drawImage(gl, 0, 0, c.width, c.height);
        const hits = {}; cam.updateMatrixWorld(true);
        // what is in the picture, by name: the near things whose bounds cross the picture, no rays (rays through this scene took minutes and held the lock)
        const M = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), F = new T.Frustum().setFromProjectionMatrix(M), sp = new T.Sphere(), v = new T.Vector3();
        D.scene.traverseVisible(o => { if (!(o.isMesh || o.isSprite || o.isPoints)) return; const gm = o.geometry; if (!gm) return; if (o.isInstancedMesh) { if (!o.boundingSphere) return; sp.copy(o.boundingSphere); } else { if (!gm.boundingSphere) return; sp.copy(gm.boundingSphere); } sp.applyMatrix4(o.matrixWorld);
          if (sp.radius > 6 || !F.intersectsSphere(sp)) return; const dd = sp.center.distanceTo(cam.position); if (dd > 22) return; v.copy(sp.center).project(cam); const ns = []; let q = o; while (q && q.parent) { if (q.name) ns.push(q.name); q = q.parent; } const k = (ns.slice(0, 3).join('<') || o.type) + (o.material?.blending === T.AdditiveBlending ? '+' : ''); (hits[k] ??= []).push(`${v.x.toFixed(2)},${v.y.toFixed(2)} r${sp.radius.toFixed(2)} @${dd.toFixed(1)}`); });
        for (const k in hits) if (hits[k].length > 4) hits[k] = [...hits[k].slice(0, 4), '+' + (hits[k].length - 4)];
        out.push({ az, d: c.toDataURL('image/jpeg', .9), hits }); }
      Object.defineProperty(cam, 'fov', { value: was, writable: true, configurable: true, enumerable: true }); cam.updateProjectionMatrix(); A.frame(null); A.hold(false); return out;
    }, [arg('who', 'zip'), num('lens', 24), num('dist', 1.65), num('up', 1.42), num('eye', 1.38), arg('az', '0,20,40,60,80').split(',').map(Number), at]);
    for (const s of r) { if (s.d) writeFileSync(`${out}/t${at}-az${s.az}.jpg`, Buffer.from(s.d.split(',')[1], 'base64')); g.log('az', s.az, JSON.stringify(s.hits)); }
  }
} finally { if (g) await g.close(); give(); }
process.exit(0);
