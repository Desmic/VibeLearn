// Task RD1 (D8): a ride round the court over the tree and past the high bell, and down again, for looking.
//   VL_LOOK=1 node tools/probes/rd1-round.mjs --root <build>/out --out <folder> --size 1920x1080|844x390 [--words "red kite,dragon"]
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('rd1'); let bad = 0;
const WAY = [['up', -2, 5, 5], ['tree', -5, -3, 10], ['over', 2, -5, 10], ['bell', 12.8, -1.3, 6.7], ['past', 17, 4, 7], ['home', 4, 6, 4]];   // (name, x, z, how high his feet are, m)
for (const text of arg('words', 'red kite,dragon').split(',')) { const word = text.split(' ').at(-1); let g;
  try {
    g = await openGame({ root: arg('root'), out: `${arg('out')}/${word}`, size: arg('size', '844x390'), query: { film: 0, music: 0, voices: 0, zip: 'v5' } }); const ok = (w, v) => { g.log(v ? 'OK   ' : 'WRONG', w); if (!v) bad++; }; await g.wait(4000);
    const st = () => g.ev(() => { const r = window.__vlPlay.rides, a = window.__arcade.snapshot(), M = r.ride; return { t: a.elapsed, z: a.position, yaw: M?.yaw ?? 0, up: !!r.rider, step: r.step, offered: r.offered, rings: window.__vlHigh?.rings ?? 0, riding: !!window.__vlPlay.riding, log: r.log.filter(e => /bump|turned/.test(e.what)).length }; });
    await g.goTo(1, 3, 9000); await g.say(text); await g.wait(6000); let s = await st(); for (let i = 0; i < 12 && !s.offered; i++) { const t = await g.ev(() => window.__vlPlay.things.at(-1)?.at); if (t) await g.goTo(t[0], t[2], 3000); await g.wait(400); s = await st(); } if (!s.offered) { ok('offered', false); continue; }
    await g.still('offered'); await g.page.keyboard.press('e'); for (let i = 0; i < 60 && !s.up; i++) { await g.wait(200); s = await st(); } ok('he is on it', s.up);
    let held = new Set(); const want = async ks => { for (const k of held) if (!ks.has(k)) await g.page.keyboard.up(k); for (const k of ks) if (!held.has(k)) await g.page.keyboard.down(k); held = ks; };
    for (const [name, x, z, high] of WAY) { let away = false, least = 99; const t0 = Date.now(), r0 = s.rings; let shot = false;
      while (Date.now() - t0 < (name === 'bell' ? 45000 : 14000)) { s = await st(); if (!s.up) break; const d = Math.hypot(x - s.z[0], z - s.z[2]); least = Math.min(least, d); if (name === 'bell' ? s.rings > r0 : d < 2.5) break; if (!shot && d < 5) { shot = true; await want(new Set()); await g.still(name + '-near'); continue; }
        const a = away ? s.yaw : Math.atan2(s.z[0] - x, s.z[2] - z), off = Math.atan2(Math.sin(a - s.yaw), Math.cos(a - s.yaw)), k = new Set(); if (away) { if (d > 8) away = false; } else if (d < 5 && Math.abs(off) > .8) away = true; if (off > .15) k.add('a'); else if (off < -.15) k.add('d'); if (s.z[1] < high - .35) k.add('w'); else if (s.z[1] > high + .5) k.add('s'); await want(k); await g.wait(80); }
      await g.still(name); g.log(name, `nearest ${least.toFixed(1)} m, feet ${s.z[1].toFixed(1)}, rings ${r0} -> ${s.rings}, bumps so far ${s.log}`); if (name === 'bell') ok('it rang', s.rings > r0); if (!s.up) break; }
    await want(new Set(['s'])); const a = await st(); let n = 0; while ((s = await st()).riding && s.t - a.t < 40) { if (n++ === 6) await g.still('coming-down'); await g.wait(200); } await want(new Set()); await g.wait(900); const e = await g.ev(() => { const p = window.__arcade.snapshot().position; return { p, ground: window.__arcade.walkable(p[0], p[2]), open: window.__vlPlay.riding }; });
    g.log('down after game s', +(s.t - a.t).toFixed(1), e); ok('he came down', !s.riding); ok('on good ground', e.ground && e.p[1] < .8); await g.still('down');
  } catch (e) { console.error(e); bad++; } finally { await g?.close().catch(e => console.error(e)); } }
back(); console.log(bad ? `WRONG: ${bad}` : 'ALL OK'); process.exitCode = bad ? 1 : 0;
