// Task CM1: does he stand on the ground? Along the level's walk, the drawn surface under each walkable point against the soles of his feet, by rays; then stills of him from the side at the worst.
//   VL_LOOK=1 node tools/probes/cm1-ground.mjs <build label> [size] [--at "2.5:-41.4,..."]
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const [label, size = '844x390'] = process.argv.slice(2), val = (f, d) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : d; };
const S0 = 'E:/Projects/VibeLearn/_scratch_review/cm1', out = `quality/cm1/ground-${label}-${size.split('x')[0]}`; const back = await takeLock('cm1'); let g = null;
try { g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query: { film: 0 } }); await g.wait(8000);
  const r = await g.ev(async () => { const T = await import('three').catch(() => null); if (!T) return { err: 'no three' }; const { INWARD_WAY: IW } = await import('/src/worlds/first-words-inward.js'), way = [...IW.path, ...IW.path2, ...IW.beyond, [IW.seal.at[0], IW.seal.at[1], 1.6], ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, P = IW.pool, q = (P.r + P.rim) / 2 + .05; return [P.at[0] + Math.cos(a) * q, P.at[1] + Math.sin(a) * q, (P.rim - P.r) / 2 + .1]; })]; const S = window.__vlDebug.scene, W = window.__arcade.walkable, feet = window.__arcade.snapshot().contactY; S.updateMatrixWorld(true);
    const name = o => { const p = []; for (let q = o; q && p.length < 4; q = q.parent) if (q.name) p.push(q.name); return p.join('<') || o.type; }, vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const L = []; S.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !vis(o)) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.transparent || m.visible === false) return; for (let q = o; q; q = q.parent) if (/zip/i.test(q.name) || q.name === 'Townsperson') return; L.push(o); });
    const near = L.filter(o => { const b = new T.Box3().setFromObject(o); return b.max.x > -14 && b.min.x < 16 && b.max.z > -60 && b.min.z < 14 && b.max.y > -.3 && b.min.y < 2; });
    const R = new T.Raycaster(), down = new T.Vector3(0, -1, 0), rows = []; R.layers.enableAll?.();
    for (let z = 13; z >= -58; z -= .5) for (let x = -10; x <= 13; x += .5) { if (z > -12 ? !W(x, z) : !way.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue; R.set(new T.Vector3(x, 1.1, z), down); R.far = 3; const h = R.intersectObjects(near, false)[0]; rows.push([+x.toFixed(1), +z.toFixed(1), h ? +(h.point.y - feet).toFixed(3) : null, h ? name(h.object) + '|' + (h.object.material.name ?? '') : null]); }
    return { feet, rows, n: near.length }; });
  writeFileSync(out + '/ground.json', JSON.stringify(r)); if (r.err) throw Error(r.err); const by = {}; for (const [x, z, h, n] of r.rows) { const b = by[n] ??= { n: 0, hi: -9, lo: 9, at: null }; b.n++; if (h !== null) { if (h > b.hi) { b.hi = h; b.at = [x, z]; } b.lo = Math.min(b.lo, h); } }
  for (const [n, b] of Object.entries(by).sort((a, b) => b[1].hi - a[1].hi)) g.log(JSON.stringify(b), n);
  let i = 0; for (const [x, z] of val('--at', '2.5:-41.4,2.5:-37.2,.9:-44.4,4.6:-43.8,2.5:-46').split(',').map(q => q.split(':').map(Number))) { for (const yaw of [0, 1.3]) { await g.ev(([a, b, y]) => window.__arcade.pose(a, b, y, .1, 3, 0), [x, z, yaw]); await g.wait(1300); await g.still(`${i++}-${x}_${z}`); } }
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close(); back(); }
