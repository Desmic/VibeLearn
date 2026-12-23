// (task HA1) Lens scouting for the arrival: node tools/probes/ha1-scout.mjs <build>/out <out> <size> <film t> "<name>:px,py,pz:lx,ly,lz:fov:mood:k:exposure" ...
// Holds the film near a moment and looks from lenses of the caller's choosing under a mood. A look run.
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size, at, ...views] = process.argv.slice(2);
const back = await takeLock('ha1'); let g;
try {
  g = await openGame({ root, out, size, query: { film: 1, ...(process.env.HA1_Q ? Object.fromEntries(new URLSearchParams(process.env.HA1_Q)) : {}) } });
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 5, 90000); await g.wait(6000);
  await g.ev(at => { const F = window.__vlFilm, M = window.__vlMood, was = M.tick, cam = window.__vlDebug.camera, R = window.__vlDebug.renderer; F.seek(at); const force = M.force; M.force = () => {};
    M.tick = (e, a, c) => { if (F.t > at + 1.5) F.seek(at); const V = window.__ha1v; if (V) force(V.mood === '-' ? null : V.mood, V.k); const r = was(e, a, c); if (!V) return r;
      cam.position.set(...V.p); cam.up.set(0, 1, 0); cam.lookAt(...V.l); cam.fov = V.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R.toneMappingExposure *= V.ex; return r; }; }, +at);
  for (const v of views) { const [name, p, l, fov, mood, k, ex] = v.split(':'); await g.ev(V => { window.__ha1v = V; }, { p: p.split(',').map(Number), l: l.split(',').map(Number), fov: +fov, mood: mood || '-', k: +(k ?? 1), ex: +(ex ?? 1) }); await g.wait(1300); await g.still(name); }
} catch (e) { console.error(e); } finally { await g?.close(); back(); }
