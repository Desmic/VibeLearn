// Task CM1: what the follow camera knows of the court against what is drawn there. Is the camera's grid (built once at load) stale?
//   VL_LOOK=1 node tools/probes/cm1-grid.mjs <build label>
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const label = process.argv[2], S0 = 'E:/Projects/VibeLearn/_scratch_review/cm1', out = `quality/cm1/grid-${label}`; const back = await takeLock('cm1'); let g = null;
try { g = await openGame({ root: `${S0}/game-${label}/out`, out, size: '844x390', query: { film: 0 }, stills: false }); await g.wait(6000);
  const r = await g.ev(() => { const G = window.__vlCameraGrid, S = window.__vlDebug.scene, V = window.__vlDebug.camera.position.constructor, name = o => { const p = []; for (let q = o; q && p.length < 5; q = q.parent) if (q.name) p.push(q.name); return p.join('<') || o.type; }, vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const inScene = o => { let q = o; while (q.parent) q = q.parent; return q === S; }, box = o => { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); return [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map(v => +v.toFixed(1)); };
    const gone = [], cut = [], unknown = []; for (const o of G.held) if (!vis(o) || !inScene(o)) gone.push([name(o), box(o).join(',')]); else if (o.userData.oaCut) cut.push([name(o), box(o).join(',')]);
    S.traverse(o => { if (!o.isMesh || !vis(o) || G.held.has(o) || o.isSkinnedMesh) return; const m = o.material; if (!m || Array.isArray(m)) return; const b = o.isInstancedMesh ? null : box(o); if (b && (b[3] < -13 || b[0] > 13 || b[5] < -16 || b[2] > 14 || b[4] < .5)) return; if (b && (b[3] - b[0] > 40)) return; unknown.push([name(o), o.isInstancedMesh ? 'instanced ' + o.count + ' at ' + o.getWorldPosition(new V()).toArray().map(v => +v.toFixed(1)) : b.join(','), `${m.name || m.type}${m.transparent ? ' transparent' : ''}${m.alphaTest ? ' cut' : ''}`, m.customProgramCacheKey?.().match(/vl-(sight|fade)[^|]*/g)?.join(' ') ?? '']); });
    // the grid's rows at three heights, and which solid cells have no drawn surface near them is read from the two lists
    const rows = {}; for (const y of [.8, 1.6, 2.4, 3.2]) { rows[y] = []; for (let z = -16; z <= 14; z += .4) { let s = ''; for (let x = -13; x <= 13; x += .4) s += ' .o#'[G.classAt(new V(x, y, z))]; rows[y].push(String(z.toFixed(1)).padStart(6) + ' ' + s); } }
    const solids = window.__vlDebug.camState; return { held: G.held.size, gone, cut, unknown, rows, solids, classes: window.__vlDebug.camClasses().kinds }; });
  writeFileSync(out + '/grid.json', JSON.stringify(r)); console.log('held', r.held, 'gone', r.gone.length, 'cut', r.cut.length, 'unknown', r.unknown.length, r.classes);
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close(); back(); }
