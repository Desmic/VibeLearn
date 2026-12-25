// (task ST4) the Gate and the last picture: a still at each shot, and what stands in the picture by name (rays through a grid of the lens).
//   VL_LOOK=1 node tools/probes/st4-gate.mjs --root <build>/out --out <folder> --size 1920x1080 [--secs 60] [--query "a=1"]
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, run: 'gate', ...Object.fromEntries(new URLSearchParams(arg('query', ''))) } });
  const rays = async at => g.log('RAYS', at, JSON.stringify(await g.ev(async () => { const T = await import('three'), d = window.__vlDebug, r = new T.Raycaster(), n = {}; r.camera = d.camera; d.scene.updateMatrixWorld();
    const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) { r.setFromCamera(new T.Vector2((i + .5) / 12 - 1, 1 - (j + .5) / 7), d.camera); let h = null; try { h = r.intersectObjects(d.scene.children, true).find(x => seen(x.object) && !/sky|cloud/i.test(x.object.name)); } catch (e) { return String(e); } if (!h) continue;
      let o = h.object, path = []; for (; o && path.length < 4; o = o.parent) if (o.name) path.push(o.name); (n[path.join(' < ') || h.object.type] ??= []).push([i, j, Math.round(h.distance), h.point.toArray().map(Math.round)]); }
    return { lens: d.camera.position.toArray().map(v => +v.toFixed(2)), seen: Object.entries(n).sort((a, b) => b[1].length - a[1].length).slice(0, 30).map(([k, v]) => [k, v.length, v[0], v[v.length >> 1]]) }; })));
  const t0 = Date.now(), done = new Set(); let id = '', n = 0;
  while (Date.now() - t0 < 1000 * arg('secs', 75)) { const s = await g.ev(() => ({ p: window.__vlRun?.phase, ...window.__vlRun?.gateShot })), k = s.shot || s.p; if (k !== id) { id = k; n = 0; g.log('SHOT', JSON.stringify(s)); }
    if (n < 4) await g.still(`${k}-${n}`); n++; if (n === 2 && /two|wide|last/.test(k) && !done.has(k)) { done.add(k); await rays(k); } await g.wait(900); if (s.end > 13.5) break; }
} catch (e) { console.error(e); } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST4 GATE ENDED'); }
