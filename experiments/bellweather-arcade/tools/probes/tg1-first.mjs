// (task TG1, W1226-JB1-09) a new player's first strong glitch, and one with a save: VL_LOOK=1 node tools/probes/tg1-first.mjs <build>/out <out folder> <size>
// The title's own; only its half second is stretched to 3 s (the 520 ms timer), so that a still can be taken.
import { openGame, takeLock, ORIGIN } from './lib/player.mjs';
const [root, out, size = '844x390'] = process.argv.slice(2), give = await takeLock('TG1'); let g, shot = null, name = 'nothing-saved';
const watchFor = async page => { const n = name; try { await page.waitForSelector('.title-screen.watched', { timeout: 150000, state: 'attached' }); await page.waitForTimeout(350); await page.screenshot({ path: `${out}/${n}-first-strong.png` }); await page.waitForFunction(() => document.querySelector('.title-world.stays'), null, { timeout: 20000 }); await page.waitForTimeout(150); await page.screenshot({ path: `${out}/${n}-first-hold.png` }); } catch (e) { console.log('no still', e.message.slice(0, 200)); } };
try {
  g = await openGame({ root, out, size, trace: false, query: { title: null }, prep: async page => {
    await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms === 520 ? 3000 : ms, ...a); const T = window.__first = { weak: [] }; let tear = false;
      const tick = () => { const now = Math.round(performance.now()), r = document.querySelector('.title-screen'), room = document.querySelector('.title-world:not(.in-glass)'), glass = document.querySelector('.title-world.in-glass'); if (r) T.title ??= now; if (document.getElementById('loading')?.hidden) T.cityReady ??= now; if (window.__vlTitle?.world) T.world ??= now;
        const g = !!r?.classList.contains('glitch'), w = !!r?.classList.contains('watched'); if (g && w && !T.strong) T.strong = { at: now, room: !!room && !room.hidden, glass: !!glass && !glass.hidden }; else if (g && !w && !tear) T.weak.push({ at: now, world: !!room && !room.hidden }); tear = g; if (glass?.classList.contains('stays') && !T.stays) T.stays = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    page.once('domcontentloaded', () => { shot = watchFor(page); }); } });
  const p = g.page, base = new URL(p.url()).searchParams;
  await shot; await g.wait(1000); g.log('nothing saved, ms from the page (a look run: order only)', await g.ev(() => window.__first));
  await g.ev(() => window.__vlTitle.glitch(true, 1500)); await g.wait(400); await p.screenshot({ path: `${out}/nothing-saved-later.png` });
  const go = async over => { const q = new URLSearchParams(base); for (const [k, v] of Object.entries(over)) q.set(k, v); await p.goto(ORIGIN + '/?' + q, { waitUntil: 'domcontentloaded', timeout: 120000 }); };
  await go({ title: 0, film: 0, keep: 1 }); await p.waitForFunction(() => window.__vlRun?.phase === 'play' && document.getElementById('loading')?.hidden, null, { timeout: 180000 }); await g.wait(3000); await g.say('bird'); await g.until('a picture', () => localStorage.getItem('bellweather.first-level.look.v1'), 60000); await g.wait(3000);
  name = 'saved'; p.once('domcontentloaded', () => { shot = watchFor(p); }); await go({}); await shot; await g.wait(1000); g.log('with a save', await g.ev(() => ({ ...window.__first, from: window.__vlTitle.world, row: document.querySelector('.title-menu button').textContent })));
} catch (e) { console.log('FAILED', e.stack); } finally { await g?.close(); await give?.(); console.log('TG1 FIRST ENDED'); }
