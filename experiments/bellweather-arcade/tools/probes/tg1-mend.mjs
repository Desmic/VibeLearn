// (task TG1) the review's four mends: VL_LOOK=1 node tools/probes/tg1-mend.mjs <build>/out <out folder> 1920x1080
import { writeFileSync } from 'node:fs';
import { openGame, takeLock, ORIGIN } from './lib/player.mjs';
const [root, out, size = '1920x1080'] = process.argv.slice(2), give = await takeLock('TG1'); let g;
try {
  g = await openGame({ root, out, size, trace: false, query: { film: 0, keep: 1 } }); const base = new URL(g.page.url()).searchParams, p = g.page;
  const go = async over => { const q = new URLSearchParams(base); for (const [k, v] of Object.entries(over)) if (v === null) q.delete(k); else q.set(k, v); await p.goto(ORIGIN + '/?' + q, { waitUntil: 'domcontentloaded', timeout: 120000 }); };
  const ready = () => p.waitForFunction(() => window.__vlTitle?.world && document.getElementById('loading')?.hidden, null, { timeout: 180000 });
  const kept = () => g.ev(() => { const s = JSON.parse(localStorage.getItem('bellweather.first-level.save.v1') || 'null'), l = JSON.parse(localStorage.getItem('bellweather.first-level.look.v1') || 'null'); return { save: s && s.at, saved: s && s.when, look: l && l.at, looked: l && l.when, chars: l && l.pic.length }; });
  await g.until('play', () => window.__vlRun.phase === 'play', 90000); await g.wait(3000); await g.say('bird'); await g.until('a picture', () => localStorage.getItem('bellweather.first-level.look.v1'), 60000); await g.wait(4000);
  g.log('names of the signs in the scene', await g.ev(() => { const n = {}; window.__vlDebug.scene?.traverse(o => { if (['hand-mark', 'sign-F', 'touch-mark'].includes(o.name)) n[o.name] = (n[o.name] ?? 0) + 1; }); return n; }));
  // the cost, from outside the game's code: what it calls is timed (indicative only: a look run)
  for (let i = 0; i < 3; i++) { g.log('capture', i + 1, 'ms, INDICATIVE ONLY', await g.ev(async n => {
    const { levelSaved } = await import('/src/save.js'), C = CanvasRenderingContext2D.prototype, H = HTMLCanvasElement.prototype, S = Storage.prototype, game = window.__vlDebug.renderer.domElement, d0 = C.drawImage, b0 = H.toBlob, s0 = S.setItem, r = {}, f = x => +x.toFixed(2); let t0 = 0;
    const end = new Promise(done => {
      C.drawImage = function (...a) { if (a[0] !== game) return d0.apply(this, a); const t = t0 = performance.now(); d0.apply(this, a); r.drawImage = f(performance.now() - t); };
      H.toBlob = function (...a) { const t = performance.now(); b0.apply(this, a); r.toBlobCall = f(performance.now() - t); r.smallAndToBlobOnTheFrame = f(performance.now() - t0); };
      S.setItem = function (k, v) { const t = performance.now(); s0.call(this, k, v); if (k.includes('look')) { r.store = f(performance.now() - t); r.wholeUntilKept = f(performance.now() - t0); done(); } }; });
    const gaps = []; let on = true, last = performance.now(); const tick = t => { gaps.push(f(t - last)); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    const t = performance.now(); levelSaved.told('probe' + n); r.askedWithSceneSearch = f(performance.now() - t);
    await Promise.race([end, new Promise(x => setTimeout(x, 30000))]); await new Promise(x => setTimeout(x, 300)); on = false; C.drawImage = d0; H.toBlob = b0; S.setItem = s0; r.longestFrameGap = Math.max(...gaps.slice(1)); r.medianFrameGap = gaps.slice(1).sort((a, b) => a - b)[gaps.length >> 1]; return r; }, i)); await g.wait(1500); }
  // the strong one by itself: his line over the world in the glass
  await go({ title: null, film: null, keep: null }); g.log('left', await kept());
  await p.waitForFunction(() => /someone watching/.test(document.querySelector('.title-console')?.textContent ?? ''), null, { timeout: 180000, polling: 50 }); await g.wait(600); await p.screenshot({ path: `${out}/hold-own.png` });
  await g.wait(4000); await ready(); await g.ev(() => { document.querySelector('.title-console').textContent = '> zip.v15: \u2026is someone watching me?'; window.__vlTitle.glitch(true, 300); }); await g.wait(550); await p.screenshot({ path: `${out}/hold-asked.png` }); await g.wait(2500);
  // a new run, left during its film
  const before = await kept(); g.log('before Start', before, await g.ev(() => window.__vlTitle.world)); await g.ev(() => document.querySelector('.title-menu [data-act=start]').click());
  await g.until('the film', () => window.__vlFilm?.playing, 60000); await g.wait(1500); g.log('in the film', await kept()); await p.screenshot({ path: `${out}/film.png` });
  await go({ title: null, film: null, keep: null }); await ready(); g.log('came back', await kept(), await g.ev(() => ({ world: window.__vlTitle.world, row: document.querySelector('.title-menu button').textContent })));
  writeFileSync(`${out}/kept.jpg`, Buffer.from((await g.ev(() => JSON.parse(localStorage.getItem('bellweather.first-level.look.v1')).pic)).split(',')[1], 'base64'));
  await g.ev(() => window.__vlTitle.glitch(true, 2500)); await g.wait(500); await p.screenshot({ path: `${out}/came-back.png` }); await g.wait(5000);
  // Continue, and a glitch as the monitor goes out
  g.log('a glitch on the black after Continue', await g.ev(() => new Promise(done => { document.querySelector('.title-menu [data-act=continue]').click(); setTimeout(() => { window.__vlTitle.glitch(false, 500); const c = document.querySelector('.title-world:not(.in-glass)'); done({ leaving: document.querySelector('.title-screen').classList.contains('leaving'), drawn: !c.hidden, display: getComputedStyle(c).display }); }, 1500); }))); await p.screenshot({ path: `${out}/continue-black.png` });
} catch (e) { console.log('FAILED', e.stack); } finally { await g?.close(); await give?.(); console.log('TG1 MEND ENDED'); }
