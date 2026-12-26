// (task ST4, W1226-ST4-06) "ride" said soon after "red kite" at the water: he must be taken down the wall, whenever he says it.
//   VL_GPU=1 VL_LOOK=1 node tools/probes/st4-early.mjs --root <build>/out --out <folder> --size 1920x1080|844x390 [--first] [--gaps 0,2,4,late]
// Without --first: the finished game (the city is his), one browser, a kite and a "ride" for each of the gaps (s of the game's clock from the making to the word;
// `late`: once it waits); each ride is cut short with "Back to safe ground". --first: before his first ride, from run=wall, the first of the gaps only.
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, first = process.argv.includes('--first'), back = await takeLock('st4'); let g; const KEY = 'bellweather.first-level.save.v1';
const SAVE = { at: 'end', when: 1, level: { v: 1, stood: [2.5, -41.4], page: 'read', solved: { dark: 'light', door: 'latch', gap: 'stones' }, opened: 3, met: [['kite', 1], ['long', 2], ['bell', 1], ['light', 1], ['frog', 1]], borrowed: [], heard: ['meet me by the long bridge'], aloud: true } };
const bad = []; const check = (what, ok, saw) => { if (!ok) bad.push(what); g.log(ok ? 'ok  ' : 'FAIL', what, saw === undefined ? '' : JSON.stringify(saw)); };
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: first ? { film: 0, run: 'wall' } : { title: 1, film: null }, prep: first ? undefined : p => p.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [KEY, JSON.stringify(SAVE)]) }));
  const P = g.page, read = () => g.ev(() => { const r = window.__vlRun, p = window.__vlPlay, z = window.__arcade.snapshot().position; return { zip: z.map(v => +v.toFixed(1)), log: r.wall.log.slice(-4).map(x => x.t + ' ' + x.what), loop: !!p.riding, newest: p.newestThing(), last: r.wall.log.at(-1)?.what, on: r.wall.riding }; });
  if (first) { await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 60000); await g.wait(2500); }
  else {
    const b = P.locator('.title-screen [data-act=continue], .title-screen [data-act=resume]').first(); await b.waitFor({ state: 'visible', timeout: 90000 }); await g.wait(1200); await b.click(); await g.until('he is back', () => window.__vlRun.phase === 'after', 90000); await g.wait(5000);
    if (g.touch) await P.touchscreen.tap(420, 60);
    await g.goTo(2.5, -9.6, 30000); await g.goTo(2.5, -11.3, 9000); await g.say('bridge'); await g.wait(6500); check('over the bridge', await g.goTo(2.5, -21.6, 40000)); await g.goTo(2.5, -35.4, 40000);
  }
  for (const gap of arg('gaps', '0,2,4,late').split(',').slice(0, first ? 1 : 9)) {
    if (!first) { await g.goTo(2.5, -41.4, 30000); await g.goTo(2.5, -52, 20000); await g.wait(1500); }
    await g.ev(() => { const L = window.__st4 = []; clearInterval(window.__st4i); window.__st4i = setInterval(() => { const p = window.__vlPlay, w = window.__vlRun.wall, s = `${p.riding ? 'LOOP ' : ''}${w.log.at(-1)?.what}${w.riding ? ' ON' : ''}`; if (L.at(-1)?.[1] !== s) L.push([+performance.now().toFixed(0), s]); }, 30); });
    await g.say('red kite'); await g.until('the kite is there', () => (window.__vlPlay.newestThing()?.age ?? 99) < 3, 20000);
    if (gap === 'late') { await g.until('it waits', () => window.__vlRun.wall.log.at(-1).what === 'waits', 30000); await g.wait(4500); } else { const t = +gap; for (let i = 0; i < 200 && (await g.ev(() => window.__vlPlay.newestThing()?.age ?? 99)) < t; i++) await g.wait(30); }
    const a = await read(); await g.say('ride'); g.log('SAID', gap, 'kite was', a.newest?.age, a.last, '; now', await read()); await g.ev(() => window.__st4.push([+performance.now().toFixed(0), 'said'])); await g.still(`${gap}-a-said`); await g.wait(900); await g.still(`${gap}-b`); await g.wait(1300); await g.still(`${gap}-c`);
    const took = await g.until('he is on it', () => window.__vlRun.wall.riding && window.__vlRun.wall.log.some(x => x.what === 'rides') && window.__vlWall.active, 25000); check(`"ride" said at ${gap}: he is taken down the wall`, took, await read()); await g.wait(1500); await g.still(`${gap}-d-on`); g.log('WAY', gap, await g.ev(() => window.__st4)); check(`"ride" said at ${gap}: no short loop`, !(await g.ev(() => window.__st4.some(x => x[1].startsWith('LOOP')))));
    if (!first) { await g.ev(() => document.getElementById('restart')?.click()); await g.wait(4500); g.log('CUT SHORT', await read()); }
  }
} catch (e) { console.error(e); bad.push('probe: ' + e.message.slice(0, 200)); } finally { g?.log('RESULT', bad.length ? 'FAIL ' + bad.join(' | ') : 'all as it should be'); await g?.close().catch(e => console.error(e)); back(); console.log('ST4 EARLY ENDED'); }
