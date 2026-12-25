// (task TG1, TG1-D1) a weak tear still running when the strong one starts: how long the strong tears and the hold behind the eyes last, at their true length.
// VL_LOOK=1 node tools/probes/tg1-overlap.mjs <build>/out <out folder> <size>   Designed: tears 520 ms, hold 1500 ms.
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390'] = process.argv.slice(2), give = await takeLock('TG1'); let g;
try {
  g = await openGame({ root, out, size, trace: false, query: { title: null } }); const p = g.page;
  await p.waitForFunction(() => document.getElementById('loading')?.hidden && window.__vlTitle?.world, null, { timeout: 170000 }); await g.wait(4000);
  for (let i = 0; i < 6; i++) {
    const run = g.ev(() => new Promise(done => {
      const r = document.querySelector('.title-screen'), t0 = performance.now(), log = []; let was = r.className;
      const mo = new MutationObserver(() => { if (r.className !== was) { was = r.className; log.push([Math.round(performance.now() - t0), ['glitch', 'watched'].filter(c => r.classList.contains(c)).join('+') || 'none']); } }); mo.observe(r, { attributes: true, attributeFilter: ['class'] }); const glass = r.querySelector('.in-glass'), sinks = []; glass.addEventListener('animationstart', e => sinks.push([Math.round(performance.now() - t0), e.animationName]));
      window.__vlTitle.glitch(false); let strong = 0; setTimeout(() => { strong = Math.round(performance.now() - t0); window.__vlTitle.glitch(true); }, 60); for (const ms of [250, 1300]) setTimeout(() => window.__vlTitle.glitch(false), ms); /* TG1-D2: weak ones that start during its tears and its hold */
      setTimeout(() => { mo.disconnect(); const at = log.filter(l => l[0] >= strong), tears = at.find(l => l[1] === 'watched'), end = at.find(l => l[1] === 'none'); done({ strong, tears: tears && tears[0] - strong, hold: tears && end && end[0] - tears[0], sinks, log }); }, 2900);
    }));
    if (!i) { await g.wait(1100); await p.screenshot({ path: `${out}/overlap-hold.png` }); }
    g.log('overlap ' + i, await run); await g.wait(700);
  }
} catch (e) { console.log('FAILED', e.stack); } finally { await g?.close(); await give?.(); console.log('TG1 OVERLAP ENDED'); }
