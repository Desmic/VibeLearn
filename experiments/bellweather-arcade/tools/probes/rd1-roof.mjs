// Task RD1 (26 Dec, AP1-21): the lens as a ride begins under a roof: "boat", "ride" by the red roof (Astra's own words before it), where the lens and the bow are every .25 s, and stills. One page load.
//   VL_LOOK=1 node tools/probes/rd1-roof.mjs --root <build>/out --out <folder> --size 1920x1080|844x390 [--words dragon,bigger,lantern,many,boat]
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('rd1'); let g;
try { g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, music: 0, voices: 0 } }));
  const st = () => g.ev(() => { const M = window.__vlPlay.rides.ride, c = window.__vlDebug.camera, f = v => v.toArray().map(n => +n.toFixed(2)); if (!M) return null; const L = M.lens, S = window.__vlPlay.rides.rider?.size ?? null; return { t: +window.__arcade.snapshot().elapsed.toFixed(2), pos: f(M.pos), yaw: +M.yaw.toFixed(2), cam: f(c.position), lift: +L.lift.toFixed(2), pull: +L.pull.toFixed(2), back: +L.back.toFixed(2), size: S }; });
  for (const w of arg('words', 'dragon,bigger,lantern,many,boat').split(',')) { await g.say(w); await g.wait(5000); } await g.say('ride');
  let s = null; for (let i = 0; i < 60 && !s; i++) { await g.wait(150); s = await st(); } if (!s) throw Error('WRONG he never got on'); g.log('ON', s); await g.page.keyboard.press('Space');
  const t0 = s.t, at = [.2, 1, 2, 3, 4.5, 6]; let n = 0; await g.page.keyboard.down('w'); while (s && s.t - t0 < 7) { g.log('LENS', JSON.stringify(s)); if (n < at.length && s.t - t0 >= at[n]) await g.still('ride-' + at[n++]); await g.wait(200); s = await st(); } await g.page.keyboard.up('w');
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); console.log('RD1 ROOF ENDED'); }
