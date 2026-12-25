// Task CM1: what holds the follow lens when he stands at a place: the camera's own rays, the solids they meet, a still.
//   VL_LOOK=1 node tools/probes/cm1-ray.mjs <build label> [size] --at "x:z:yaw,..."
import { openGame, takeLock } from './lib/player.mjs';
const a = process.argv.slice(2), label = a[0], size = /^\d+x\d+$/.test(a[1] ?? '') ? a[1] : '844x390', at = a[a.indexOf('--at') + 1], out = `quality/cm1/ray-${label}-${size.split('x')[0]}`;
const back = await takeLock('cm1'); let g = null;
try { g = await openGame({ root: `E:/Projects/VibeLearn/_scratch_review/cm1/game-${label}/out`, out, size, query: { film: 0 }, stills: false }); await g.wait(6000);
  for (const [x, z, y] of at.split(',').map(q => q.split(':').map(Number))) { await g.ev(([x, z, y]) => window.__arcade.pose(x, z, y, .1, 4.8, 0), [x, z, y]); await g.wait(1200);
    const r = await g.ev(() => { const D = window.__vlDebug, G = window.__vlCameraGrid, p = D.camRay(), s = D.camSqueeze(), z = window.__arcade.snapshot().position; return { him: z, L: p.L, rays: p.rays, over: p.over, cls: p.cls, dist: p.dist, person: p.person, hits: s.hits, near: near(z) };
      function near(z) { // solid cells within 1.6 m of him at chest height, and the drawn pieces with a corner of a triangle beside one of them
        const V = D.camera.position.constructor, cells = []; for (let x = -1.6; x <= 1.6; x += .2) for (let k = -1.6; k <= 1.6; k += .2) for (const y of [1.2, 1.5, 1.9]) if (G.classAt(new V(z[0] + x, y, z[2] + k)) === 3) cells.push([+(z[0] + x).toFixed(1), y, +(z[2] + k).toFixed(1)]);
        const who = {}, v = new V(); for (const m of G.held) { const a = m.geometry.attributes.position; if (!a) continue; let n = 0; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (cells.some(c => Math.abs(c[0] - v.x) < .35 && Math.abs(c[2] - v.z) < .35)) n++; } if (n) { let q = m, s = ''; for (let i = 0; q && i < 4; q = q.parent, i++) s += (q.name || q.type) + '<'; const c = m.material.color?.getHexString?.(), b = m.geometry.boundingBox; who[s + ' ' + (m.material.name || c) + ' ' + (m.material.customProgramCacheKey?.() ?? '').slice(0, 40) + ' ' + [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map(v => v.toFixed(1))] = n; } }
        return { cells: cells.map(c => c.join(',')).join(' '), who }; } });
    g.log(JSON.stringify(r)); await g.page.screenshot({ path: `${out}/at${x}_${z}.jpg`, type: 'jpeg', quality: 85 }); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close(); back(); }
