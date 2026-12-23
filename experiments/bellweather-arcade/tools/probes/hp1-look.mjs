// (task HP1, the whole file) the grey high place in the game, one run per size, muted: the first view with it and without it, the climb, the view back, the bell, the glide.
//   VL_LOOK=1 VL_VIDEO=<folder> node tools/probes/hp1-look.mjs --root <build>/out --out <folder> --size 1920x1080
// The climb and the glide are pushed by a PILOT inside the page (it gives the leap its push and its ask in the player's place). It is not a hand.
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }; const back = await takeLock('hp1'); let g;
const pilot = () => { const L = window.__vlLeap, begin = L.begin, P = window.__hp1 = { on: false, x: 0, z: 0, top: null, open: false, there: false, jumps: 0, backs: 0 }; let rest = 0, ask = 9, press = false, was = '';
  L.begin = (dt, dx, dz, s) => { if (!P.on) return begin(dt, dx, dz, s); const p = L.pose, ex = P.x - p.x, ez = P.z - p.z, d = Math.hypot(ex, ez), k = P.open ? 1 : Math.min(1, d / .4); press = false; ask += dt;
    if (!L.up) { rest += dt; if (P.top !== null && Math.abs(p.stand - P.top) < .06 && d < .45) P.there = true; else if (rest > .25 && !(P.open && P.jumps)) { press = true; P.jumps++; rest = 0; ask = 0; } } else rest = 0;
    if (P.open && P.jumps && !L.up && rest > 0) P.there = true; if (L.state === 'back' && was !== 'back') P.backs++; was = L.state; return begin(dt, d > .05 ? ex / d : 0, d > .05 ? ez / d : 0, d > .05 && !(P.there && !P.push) ? k : 0); };
  L.test(() => P.on ? { pressed: press, held: P.open ? !P.there : ask < .18 } : { pressed: false, held: false }); };
const to = (x, z, top, open = false, max = 25000) => g.ev(([x, z, top, open, max]) => new Promise(done => { const P = window.__hp1; Object.assign(P, { on: true, x, z, top, open, there: false, jumps: 0, push: false }); const t0 = performance.now(), go = () => { if (P.there || performance.now() - t0 > max) return done({ there: P.there, jumps: P.jumps, backs: P.backs, at: [window.__vlLeap.pose.x, window.__vlLeap.pose.y, window.__vlLeap.pose.z].map(v => +v.toFixed(2)) }); requestAnimationFrame(go); }; go(); }), [x, z, top, open, max]);
const show = v => g.ev(v => { window.__vlHigh.root.visible = v; }, v), frame = (p, t) => g.ev(([p, t]) => window.__arcade.frame(p, t), [p, t]);
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '844x390'), query: { film: 0, music: 0, voices: 0, zip: 'v5' } });
  await g.until('the play is there', () => window.__vlLeap && window.__vlHigh && window.__vlPlay && ['all', 'words'].includes(window.__vlPlay.phase), 90000); await g.wait(9000);
  await g.still('first-with'); await show(false); await g.wait(400); await g.still('first-without'); await show(true); await g.wait(2500); await g.still('first-with-later');
  await g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); }); await g.ev(pilot);
  await g.goTo(6.7, -1.4); await g.still('from-below'); g.log('on the bed', await to(6.7, -2.5, .68));
  const F = await g.ev(() => { const f = window.__vlHigh.form; return { lips: f.lips.map(s => [s.at[0], s.at[2], s.at[1]]), floor: [f.floor.at[0] - .25, f.floor.at[2] + .1, f.floor.at[1]] }; });
  for (const [i, [x, z, top]] of [...F.lips, F.floor].entries()) { const r = to(x, z, top); if (i === 2 || i === 4) { await g.wait(450); await g.still(`climb-in-the-air-${i + 1}`); } const q = await r; g.log(`step ${i + 1}`, q); if (i % 2 || i === 5) await g.still(`climb-on-${i + 1}`); if (!q.there) throw Error('the pilot did not get up step ' + (i + 1)); }
  await g.wait(900); await g.still('up-there-his-lens'); await g.lookAt(0, 3); await g.wait(900); await g.still('view-back-his-lens');
  await frame([12.7, 8.2, -.4], [0, .6, 2.6]); await g.still('view-back-placed'); await frame([-1, 2.2, 4.6], [11.6, 5.8, -1.7]); await g.still('him-up-there-from-the-court'); await frame([15.5, 7.2, 5.5], [11, 5.4, -1.9]); await g.still('him-up-there-from-the-water'); await frame(null);
  await g.ev(() => { window.__rang = []; window.__vlRang = k => window.__rang.push(+k.toFixed(2)); }); await g.ev(() => Object.assign(window.__hp1, { on: true, x: 12.05, z: -1.3, top: null, open: true, there: false, jumps: 1, push: true })); await g.wait(1100); await g.still('the-bell'); g.log('bell', await g.ev(() => window.__rang));
  await to(11.2, -1.4, 5.95); const fly = to(-3, 5, null, true); await g.wait(1300); await g.still('glide-1'); await g.wait(1500); await g.still('glide-2'); g.log('glide', await fly); await g.wait(500); await g.still('landed'); g.log('moments', await g.ev(() => window.__vlLeap.log.slice(-24))); g.log('HP1 LOOK DONE');
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
