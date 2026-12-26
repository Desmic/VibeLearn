// (task ST4) the ways on and back round the water's edge, one case at a time:
//   on: after the seal (run=wall) he says a word, it waits over the water, he walks on to the end of the bridge of light: does the Gate come? (G-WAYBACK-3)
//   ground: a finished game by Continue: he walks a little in the court and asks "Back to safe ground": how far is he put? (G-WAYBACK-4)
//   home: a finished game, a kite waits; he walks home as soon as he can and after its picture: which way he goes, as a share of straight at it, when it takes him
//   at: the same, and he walks at the kite: it takes him
//   VL_GPU=1 VL_LOOK=1 node tools/probes/st4-wayback.mjs --root <build>/out --out <folder> --size 844x390|1920x1080 --case on|ground|home|at
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, only = arg('case', 'on'), back = await takeLock('st4'); let g; const KEY = 'bellweather.first-level.save.v1';
const SAVE = { at: 'end', when: 1, level: { v: 1, stood: [2.5, -41.4], page: 'read', solved: { dark: 'light', door: 'latch', gap: 'stones' }, opened: 3, met: [['kite', 1], ['long', 2], ['bell', 1], ['light', 1], ['frog', 1]], borrowed: [], heard: ['meet me by the long bridge'], aloud: true } };
const bad = [], check = (what, ok, saw) => { if (!ok) bad.push(what); g.log(ok ? 'ok  ' : 'FAIL', what, saw === undefined ? '' : JSON.stringify(saw)); };
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '844x390'), query: only === 'on' ? { film: 0, run: 'wall' } : { title: 1, film: null }, prep: only === 'on' ? undefined : p => p.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [KEY, JSON.stringify(SAVE)]) }));
  const P = g.page, zip = () => g.ev(() => window.__arcade.snapshot().position.map(v => +v.toFixed(2))), wlog = () => g.ev(() => window.__vlRun.wall.log.map(x => x.t + ' ' + x.what).filter(x => !/lens/.test(x)).slice(-8)), waits = () => g.until('it waits', () => window.__vlRun.wall.log.at(-1).what === 'waits', 40000);
  if (only === 'on') {
    await g.wait(6000); await g.goTo(2.5, -47, 20000); await g.say('red kite'); check('the kite waits', await waits()); await g.wait(6500); await g.still('waits');
    for (let i = 0; i < 6 && (await zip())[2] > -55.6; i++) await g.goTo(2.5, -56.5, 6000); g.log('AT THE END', await zip(), await wlog()); await g.still('end');
    const came = await g.until('the Gate comes', () => window.__vlRun.phase !== 'after', 15000); check('he walked on: the Gate comes', came, { phase: await g.ev(() => window.__vlRun.phase), holds: await g.ev(() => window.__vlRun.wall.holds), log: await wlog(), zip: await zip() }); await g.wait(1500); await g.still('after');
  } else {
    const b = P.locator('.title-screen [data-act=continue], .title-screen [data-act=resume]').first(); await b.waitFor({ state: 'visible', timeout: 90000 }); await g.wait(1200); await b.click(); await g.until('he is back', () => window.__vlRun.phase === 'after', 90000); await g.wait(3000);
    if (only === 'ground') { await g.goTo(-1, -5, 9000); const a = await zip(); await g.ev(() => document.getElementById('restart')?.click()); await g.wait(3500); const c = await zip(); await g.still('ground'); check('"Back to safe ground" keeps him in the court', Math.hypot(a[0] - c[0], a[2] - c[2]) < 15, { from: a, to: c }); }
    else {
      await g.goTo(2.5, -9.6, 30000); await g.goTo(2.5, -11.3, 9000); await g.say('bridge'); await g.wait(6500); await g.goTo(2.5, -21.6, 40000); await g.goTo(2.5, -41.4, 40000);
      if (only === 'at') {   // the other way about: he walks straight at it and keeps pushing
        await g.goTo(2.5, -52, 20000); await g.wait(800); await g.say('red kite'); check('the kite waits', await waits()); await g.wait(5500); const W = [], t = Date.now(); while (Date.now() - t < 6000 && !(await g.ev(() => window.__vlRun.wall.riding || window.__vlRun.wall.log.at(-1).what === 'comes'))) { const s = await g.ev(() => { const a = window.__arcade.snapshot(); const v = window.__vlDebug.camera.position.clone(); window.__vlDebug.camera.getWorldDirection(v); return { p: a.position, c: a.camera, v: v.toArray() }; }), X = s.v[0], Z = s.v[2], l = Math.hypot(X, Z), dx = 6.5 - s.p[0], dz = -47.2 - s.p[2], d = Math.hypot(dx, dz), f = (dx * X + dz * Z) / l / d, r = (-dx * Z + dz * X) / l / d; W.push([+s.p[0].toFixed(2), +s.p[2].toFixed(2), +d.toFixed(2), +f.toFixed(2)]); for (const [k, on] of [['w', f > .38], ['a', r < -.38], ['d', r > .38]]) await P.keyboard[on ? 'down' : 'up'](k); await g.wait(60); }
        for (const k of 'wad') await P.keyboard.up(k); g.log('WALK AT IT', JSON.stringify(W));
        check('walking at it, it takes him', await g.until('on it', () => window.__vlRun.wall.riding, 5000), { secs: (Date.now() - t) / 1000, log: await wlog() }); await g.wait(800); await g.still('at');
      } else
      for (const hold of [0, 2500, 7000]) {
        await g.goTo(2.5, -52, 20000); await g.wait(800); await g.say('red kite'); if (!(await waits())) { check('the kite waits', false); break; } await g.wait(hold);
        await g.ev(() => { const L = window.__walk = [], S = [6.5, -47.2]; let p = null; const f = () => { const s = window.__arcade.snapshot(), z = s.position, c = s.camera, w = window.__vlRun.wall.log.at(-1).what; if (p) { const dx = z[0] - p[0], dz = z[2] - p[2], l = Math.hypot(dx, dz), sx = S[0] - z[0], sz = S[1] - z[2], d = Math.hypot(sx, sz), cx = z[0] - c[0], cz = z[2] - c[2], cl = Math.hypot(cx, cz); L.push([w, +z[0].toFixed(2), +z[2].toFixed(2), +d.toFixed(2), l > .01 ? +((dx * sx + dz * sz) / l / d).toFixed(2) : null, +((cx * sx + cz * sz) / cl / d).toFixed(2), +s.view.yaw.toFixed(2)]); } p = z.slice(); if (L.length < 160 && w === 'waits') setTimeout(f, 100); }; f(); });
        await g.goTo(2.5, -36.5, 15000); const L = await g.ev(() => window.__walk); g.log(`HOME after ${hold}`, JSON.stringify(L.filter((x, i) => i % 5 === 0 || i > L.length - 6).slice(0, 40))); check(`walks home ${hold} ms after it waits, not taken`, L.at(-1)[0] === 'waits', await wlog());
        if (await g.ev(() => window.__vlWall.active)) { await g.ev(() => document.getElementById('restart')?.click()); await g.wait(5000); } await g.say('undo'); await g.wait(2500); await g.goTo(2.5, -41.4, 20000);
      }
    }
  }
} catch (e) { console.error(e); bad.push('probe: ' + e.message.slice(0, 200)); } finally { g?.log('RESULT', bad.length ? 'FAIL ' + bad.join(' | ') : 'all as it should be'); await g?.close().catch(e => console.error(e)); back(); console.log('ST4 WAYBACK ENDED'); }
