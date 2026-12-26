// (task ST4) what stands near a place, by name. Off the RTX: VL_CHIP=intel node tools/probes/st4-names.mjs --root <build>/out --out <folder>
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: '844x390', query: { film: 0, run: 'wall' } }));
  await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 90000); await g.wait(1500);
  const near = box => g.ev(([x0, x1, y0, y1, z0, z1, least, most]) => { const d = window.__vlDebug, out = {}; d.scene.updateMatrixWorld(); d.scene.traverseVisible(o => { if (!o.isMesh) return; const G = o.geometry; if (!G.boundingSphere) G.computeBoundingSphere(); const put = M => { const c = G.boundingSphere.center.clone().applyMatrix4(M), r = G.boundingSphere.radius * M.getMaxScaleOnAxis(); if (r < least || r > most || c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1 || c.z < z0 || c.z > z1) return; const p = []; for (let q = o; q && p.length < 4; q = q.parent) p.push(q.name || q.type); const k = p.join('/') + ' | ' + (o.material.name || o.material.type) + (o.material.transparent ? ' see-through' : ''); (out[k] ??= []).length < 4 && out[k].push([c.x, c.y, c.z, r].map(v => +v.toFixed(1))); };
    if (o.isInstancedMesh) { const M = o.matrixWorld.clone(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); put(M.clone().premultiply(o.matrixWorld)); } } else put(o.matrixWorld); }); return Object.entries(out).slice(0, 90).map(([k, v]) => k + ' ' + JSON.stringify(v)).join('\n'); }, box);
  g.log('AT THE LANDING\n' + await near([-6, 11, -4, 6, -62, -44, .3, 7]));
  g.log('SMALL THINGS IN THE AIR\n' + await near([-60, 120, 4, 90, -190, -60, 1.5, 16]));
  g.log('BEHIND THE GATE\n' + await near([-20, 20, 0, 14, 60, 110, .3, 5]));
} catch (e) { console.log('STOPPED', e.message.slice(0, 300)); } finally { await g?.close(); back(); console.log('ST4 NAMES ENDED'); process.exit(0); }
