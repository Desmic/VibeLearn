// Task FS1: the start and its sound, played in a Chrome that keeps the browser's own rule about sound before a touch (no --autoplay-policy switch).
//   VL_LOOK=1 node tools/probes/fs1-start.mjs <build>/out <out folder> <844x390|1920x1080> <scene ...>
//   first    the title left alone 20 s, Start pressed (early or not), the lab's lines, the film's first seconds; its sound recorded
//   escape   Start pressed at once, Escape in the lab's black before the film has the picture
//   lost     the graphics taken away in the film; the button pressed after 6 s       lablost  the same in the lab's last shot
//   skip     a browser without cancelAndHoldAtTime; the film skipped while his eyes are shut (52 s)
//   pause    play: paused, a volume moved, resumed, the page hidden and shown; its sound recorded
//   blocks   play: two words of letters fall, a third settles them; what knocked and when
//   folk     the court's voices taken away, and given back: how many looping sources go on       settings  Settings pressed on the early title
//   early    Start pressed the moment it stands there: the lab, the wait, the sky (VL_VIDEO=<folder>: filmed)      cont     Continue pressed the same way
// VL_CHIP=intel in place of VL_LOOK=1: what the game does, on the other chip at 844x390 (never its look, loudness or speed).
// Playwright's own evaluate() counts as a touch: nothing is asked of the page before the first press (the page reports by console).
import { chromium } from 'playwright';
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
import { LEVEL, logicRun, ORIGIN, takeLock } from './lib/player.mjs';   // (task FS1: VL_ORIGIN)
const [root, out, size, ...scenes] = process.argv.slice(2), folder = path.resolve(root), [width, height] = size.split('x').map(Number), touch = width < 1200;
// FS1_SRC=<folder>: the compiled sources served from there instead (the build before the task, kept without its models)
const logic = logicRun(), slow = logic ? 4 : 1; if (logic && width > 1000) throw Error('VL_CHIP=intel is for 844x390 only');
const SRC = process.env.FS1_SRC && path.resolve(process.env.FS1_SRC);
const S0 = 'E:/Projects/VibeLearn/_scratch_review/fs1', sleep = ms => new Promise(r => setTimeout(r, ms));
process.env.TMP = process.env.TEMP = S0 + '/tmp'; mkdirSync(S0 + '/tmp', { recursive: true });
const { GAME } = await import(pathToFileURL(folder + '/src/game.js').href);
const hooks = () => {
  localStorage.setItem('bellweather.gpuhint', '1'); sessionStorage.loads = +(sessionStorage.loads ?? 0) + 1;
  const F = window.__fs1 = { starts: [], loops: new Set(), sung: new Set(), long: [] };
  for (const P of [OscillatorNode.prototype, AudioBufferSourceNode.prototype]) { const st = P.start, sp = P.stop;
    P.start = function (w = 0, ...a) { F.starts.push({ w: +Math.max(w, this.context.currentTime).toFixed(3), state: this.context.state, wall: Math.round(performance.now()) }); if (this.loop) F.loops.add(this); if (this.type === 'sawtooth') { F.sung.add(this); this.addEventListener('ended', () => F.sung.delete(this)); } return st.call(this, w, ...a); };
    P.stop = function (...a) { F.loops.delete(this); return sp.call(this, ...a); }; }
  let said = ''; setInterval(() => { const b = document.querySelector('.title-screen [data-act=start]'), r = b?.getBoundingClientRect(), c = document.querySelector('.title-screen [data-act=graphics]')?.getBoundingClientRect();
    const k = document.querySelector('.title-screen [data-act=continue], .title-screen [data-act=resume]')?.getBoundingClientRect(); const s = JSON.stringify({ cont: k ? [Math.round(k.x + k.width / 2), Math.round(k.y + k.height / 2)] : null, start: r ? [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)] : null, settings: c ? [Math.round(c.x + c.width / 2), Math.round(c.y + c.height / 2)] : null, loading: !document.getElementById('loading')?.hidden, keys: !!window.__arcade, film: !!window.__vlFilm?.playing, black: document.getElementById('app')?.classList.contains('vl-film') });
    if (s !== said) { said = s; console.log('[fs1] ' + s); } }, 100);
};
// FS1_WIN=1: the window filmed from outside the browser too (fs1-window.py), and what it should show and when written beside it (task FS1, FS1-D2)
const run = async scene => {
  const dir = `${out}/${scene}-${width}`; mkdirSync(dir, { recursive: true }); writeFileSync(dir + '/log.txt', ''); const T0 = Date.now();
  const log = (...a) => { const s = [((Date.now() - T0) / 1000).toFixed(1).padStart(6), ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))].join(' '); console.log(s); appendFileSync(dir + '/log.txt', s + '\n'); };
  const extra = { first: { title: 1 }, early: { title: 1 }, cont: { title: 1 }, escape: { title: 1 }, settings: { title: 1 }, lost: { film: 1 }, skip: { film: 1 }, lablost: { film: 0, run: 'gate' }, folk: { film: 0 }, pause: { film: 0 }, blocks: { film: 0 } }[scene];
  const q = new URLSearchParams(GAME.testEntry.replace(/&sea=0|&grass=0/g, '')); q.delete('film'); for (const [k, v] of Object.entries({ ...LEVEL, ...extra })) q.set(k, v); if (logic) q.set('quality', 'low');
  const browser = await chromium.launch({ headless: false, channel: 'chrome', args: [logic ? '--force_low_power_gpu' : '--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', ...offlineChromeArgs] });
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch, ...(process.env.VL_VIDEO ? { recordVideo: { dir: process.env.VL_VIDEO, size: { width, height } } } : {}) }); await ctx.setOffline(true);
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== ORIGIN) return r.abort(); const n = decodeURIComponent(u.pathname), f = SRC && n.startsWith('/src/') ? path.join(SRC, n.slice(5)) : path.resolve(folder, '.' + (n === '/' ? '/index.html' : n)); return (f.startsWith(folder + path.sep) || (SRC && f.startsWith(SRC + path.sep))) && existsSync(f) && statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    // FS1_HOLD=<s>: the city's models are kept back until so long after Start or Continue (a slow line), so that the wait is met inside the game at a size whose load is short
    const hold = +(process.env.FS1_HOLD ?? 0) * 1000; let pressed = 0; if (hold) { log('THE CITY IS HELD BACK', hold / 1000, 's after the press'); await ctx.route(/\.glb/, async r => { while (!pressed || Date.now() - pressed < hold) await sleep(100); await r.fallback().catch(() => {}); }); }
    const page = await ctx.newPage(); page.setDefaultTimeout(60000); let now = {}, loads = 0;
    page.on('pageerror', e => log('PAGE ERROR', e.message.slice(0, 300))); page.on('framenavigated', () => loads++);
    page.on('console', m => { const t = m.text(); if (t.startsWith('[fs1] ')) { now = JSON.parse(t.slice(6)); log('page', now); } else if (m.type() === 'error' || /context (lost|restored)/.test(t)) log('console:', t.slice(0, 200)); });
    await page.addInitScript({ path: 'tools/probes/sn2-tap.js' }); await page.addInitScript(hooks); if (scene === 'cont') await page.addInitScript(() => localStorage.setItem('bellweather.save.v1', JSON.stringify({ at: 'spark', when: 1 })));
    if (process.env.FS1_WIN) { const { processInfo } = await (await browser.newBrowserCDPSession()).send('SystemInfo.getProcessInfo'), pid = processInfo.find(p => p.type === 'browser').id;
      const r = spawn('python', ['tools/probes/fs1-window.py', String(pid), `${S0}/video/win-${scene}-${width}.avi`, '960', '12', '170'], { stdio: ['ignore', 'pipe', 'pipe'] }); for (const s of [r.stdout, r.stderr]) s.on('data', d => log('window:', String(d).trim())); log('the browser is process', pid);
      await Promise.race([new Promise(ok => r.stdout.on('data', d => /rows/.test(d) && ok())), sleep(120000)]); }   // (it takes its time to begin on a busy PC)
    if (scene === 'skip') await page.addInitScript(() => { delete AudioParam.prototype.cancelAndHoldAtTime; });
    log('open', size, scene, readFileSync(folder + '/build.json', 'utf8').trim()); await page.goto(ORIGIN + '/?' + q, { waitUntil: 'commit', timeout: 120000 });
    const till = async (what, f, max = 120000) => { for (const t0 = Date.now(); Date.now() - t0 < max * slow;) { if (await f()) return true; await sleep(50); } log('TIMEOUT', what); return false; };
    const ev = (f, a) => page.evaluate(f, a), still = async n => { await page.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 80 }); log('still', n); };
    const press = async p => touch ? page.touchscreen.tap(...p) : page.mouse.click(...p);
    const film = () => ev(() => ({ playing: __vlFilm.playing, t: __vlFilm.t, paused: document.getElementById('app').classList.contains('is-paused'), ctx: __sn2.ctx?.state })), mark = n => ev(n => __sn2.mark(n), n);
    const ready = () => till('ready', () => now.keys && !now.loading), play = async () => { await ready(); await press([width / 2, 6]); await sleep(2500); await going(); };
    // (another window over this one hides the page, and a hidden page pauses the game)
    const going = async () => { if (await ev(() => __arcade.snapshot().paused)) { log('it was paused: the window was covered'); await ev(() => document.getElementById('resume').click()); await sleep(600); } };
    if (scene === 'first') {
      await till('the title', () => now.start); await sleep(20000); const early = !now.keys;
      await press(now.start); await mark('start pressed'); log('Start pressed', early ? 'early' : 'after the load');
      const S = await ev(() => { const s = __fs1.starts; return { asleep: s.filter(x => x.state !== 'running').length, atOnce: s.filter(x => x.state !== 'running' && x.w < .02).length }; }); log('sources started while the page could not sound', S);
      await sleep(600); await still('1-lab'); if (await till('the film', () => now.film)) { await mark('film plays'); await till('9 s', async () => (await film()).t > 9, 40000); await still('2-sky'); }
    }
    if (scene === 'early') {
      await till('the title', () => now.start); await sleep(1200); await press(now.start); pressed = Date.now(); log('Start pressed', now); await mark('start pressed'); let last = -1, n = 0; const t0 = Date.now();
      await till('9 s of film', async () => { const s = await ev(() => { const o = q => { const e = document.querySelector(q); return e ? +getComputedStyle(e).opacity : 0; }; return { t: window.__vlFilm?.t ?? -1, wait: o('.vl-wait'), field: o('.vl-wait-field'), open: !!document.querySelector('.vl-wait.open') }; });
        const at = Math.floor((Date.now() - t0) / 3000); if (at !== last || s.open !== n) { last = at; n = s.open; log('s', ((Date.now() - t0) / 1000).toFixed(1), s); await still('e' + ((Date.now() - t0) / 1000).toFixed(1).padStart(5, '0')); } return s.t > 13; }, 150000);
      const due = await ev(async () => { const { lab } = await import('/src/film/lab-first.js'); return { from: Date.now() - lab.score.since * 1000, waitAt: lab.score.waitAt, strikes: lab.score.strikes }; }).catch(e => String(e).slice(0, 200)); writeFileSync(dir + '/typed.json', JSON.stringify(due));
      await still('z-sky'); log('the load (s from the page\'s opening)', await ev(() => performance.getEntriesByType('mark').filter(m => m.name.startsWith('vl:')).map(m => `${(m.startTime / 1000).toFixed(1)} ${m.name.slice(3)}`)));
    }
    if (scene === 'early' && process.env.FS1_MIST) for (const m of process.env.FS1_MIST.split(',')) { await ev(async m => { (await import('/src/opening-film.js')).AFTER_WAIT.mist = +m; __vlFilm.seek(8.3); }, m); for (let i = 0; i < 9; i++) { const t = await ev(() => __vlFilm.t); await still(`m${m}-${t.toFixed(2).padStart(5, '0')}`); if (t > 12) break; } }   // (task FS1, FS1-R15)
    if (scene === 'cont') {
      const c = () => now.cont; await till('Continue', c); await sleep(800); await press(now.cont); pressed = Date.now(); log('Continue pressed', now); await mark('continue pressed'); const s = () => ((Date.now() - pressed) / 1000).toFixed(1).padStart(4, '0'); for (let i = 0; i < 40; i++) { await sleep(i < 2 ? 1200 : 2500); if (await ev(() => !document.getElementById('app').classList.contains('vl-film'))) break; await still('1-load-' + s()); } await mark('lifted'); for (let i = 0; i < 5; i++) { await still('2-lift-' + s()); await sleep(150); } const sung = () => ev(() => ({ sung: __fs1.sung.size, ctx: __sn2.ctx?.state, t: +(__sn2.ctx?.currentTime ?? 0).toFixed(1) })); log('sung notes sounding just after the lift', await sung()); await sleep(9000); log('and 9 s later', await sung()); await still('3-play'); log('and', await ev(() => ({ app: document.getElementById('app').className, layer: getComputedStyle(document.querySelector('.vl-wait')).display, phase: __vlRun.phase, paused: __arcade.snapshot().paused })));
    }
    if (scene === 'escape') {
      await till('the title', () => now.start); await sleep(500); await press(now.start); log('Start pressed', now); await till('the keys', () => now.keys || now.film, 90000);
      await page.keyboard.press('Escape'); log('Escape', now, await film()); await still('1-after-escape'); await till('the film', () => now.film, 60000); const a = await film(); await sleep(12000); const b = await film(); log('film 12 s apart', a, b); await still('2-later');
      log(b.t > a.t ? 'THE FILM GOES ON' : 'LOCKED');
      for (const k of ['Escape', 'Enter', 'a']) { await page.keyboard.press(k); await sleep(700); } log('three keys later', await film()); await sleep(2500); await still('3-keys'); log('and', await film());
    }
    if (scene === 'settings') { await till('the title', () => now.settings); await sleep(400); await press(now.settings); log('Settings pressed', now); await sleep(300); await still('1-pressed'); await ready(); await sleep(1500); await still('2-ready'); }
    if (scene === 'lost' || scene === 'lablost') {
      if (scene === 'lost') { await till('the film', () => now.film); await till('10 s', async () => (await film()).t > 10, 60000); } else { await play(); await ev(() => __vlLab.play()); await till('the lab', () => ev(() => __vlLab.playing && __vlLab.t > 2), 60000); }
      await still('1-before'); const n = loads; await ev(() => __vlDebug.renderer.getContext().getExtension('WEBGL_lose_context').loseContext()); await sleep(7500); await still('2-lost');
      const b = await ev(() => { const e = document.querySelector('#loading button'), r = e?.getBoundingClientRect(); return r ? [r.x + r.width / 2, r.y + r.height / 2] : null; }); log('the button', b); if (b) await press(b); await sleep(4000); log(loads > n ? 'THE PAGE OPENED AGAIN' : 'THE BUTTON DID NOTHING'); await sleep(500); await still('3-pressed');
    }
    if (scene === 'skip') {
      await till('the film', () => now.film); await press([width / 2, 6]); await ev(() => __vlFilm.seek(49)); await till('eyes shut', () => ev(() => __vlZipV3?.state?.().expression === 'closed' && __vlFilm.t > 51), 30000); await still('1-shut');
      log('before', await film(), await ev(() => __vlZipV3.state().expression)); await page.keyboard.press('a'); await sleep(3000); log('after the skip', await film(), await ev(() => ({ handed: __vlFilm.handed, look: __vlZipV3.state().expression, app: document.getElementById('app').className, frames: __arcade.snapshot().frames }))); await still('2-play'); await sleep(3000); log('3 s on', await ev(() => ({ look: __vlZipV3.state().expression, frames: __arcade.snapshot().frames }))); await still('3-play');
    }
    if (scene === 'pause') {
      await play(); await sleep(12000); await going(); for (let i = 0; i < 3 && !await ev(() => __arcade.snapshot().paused); i++) { await mark('pause'); await page.keyboard.press('Escape'); await sleep(150); }   // (the first may only close the line he is about to say)
      await sleep(5000); await still('1-paused');
      log('paused', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime }))); for (let i = 0; i < 3; i++) { await ev(() => window.dispatchEvent(new Event('pointerdown'))); await sleep(1500); } log('three touches on the menu later', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime }))); await mark('volume moved'); await ev(() => { const s = [...document.querySelectorAll('#menu input[type=range]')]; for (const i of s.slice(1, 2) /* Master: the first is the resolution */) { i.value = String((+i.max + +i.min) * .7); i.dispatchEvent(new Event('input', { bubbles: true })); } return s.length; }).then(n => log('sliders', String(n))); await sleep(800); log('sliding', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime }))); await sleep(3500);
      log('after it', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime }))); await page.keyboard.press('Escape'); await mark('resumed'); await sleep(6000); log('resumed', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime, paused: __arcade.snapshot().paused })));
      const hide = h => ev(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); }, h);
      await mark('hidden'); await hide(true); await sleep(5000); log('hidden', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime }))); await hide(false); await mark('shown'); await sleep(4000); log('shown', await ev(() => ({ ctx: __sn2.ctx.state, t: __sn2.ctx.currentTime }))); await still('2-shown');
    }
    if (scene === 'blocks') {
      await play(); await going(); await ev(() => __vlPlay.lose()); await sleep(2500); log('phase', await ev(() => __vlPlay.phase)); const say = async w => { await mark('say ' + w); await ev(w => __vlPlay.say(w), w); };
      await say('zorble'); await sleep(2600); await still('1-fallen'); await sleep(8000); await mark('nothing falls until here'); await say('blum'); await sleep(2600); await still('2-second'); await sleep(8000); await mark('end');
      log('knocks and marks', await ev(() => [...__vlSfxLog.filter(e => /block/.test(e.name)), ...__sn2.marks].sort((a, b) => a.t - b.t).map(e => `${e.t.toFixed(2)} ${e.name}`)));
    }
    if (scene === 'folk') { await play(); await going(); await till('their voices', () => ev(() => __fs1.loops.size > 4), 30000); log('in the court', await ev(() => __fs1.loops.size)); await ev(() => { const s = window.__vlScape, f = s.folk; window.__fs1.folk = () => { s.folk = f; }; s.folk = () => f.call(s, 0); }); log('the town falls silent (as the Warden leaves it)'); for (let i = 0; i < 5; i++) { await sleep(4000); log('looping sources', await ev(() => ({ n: __fs1.loops.size, secs: [...__fs1.loops].map(s => +s.buffer.duration.toFixed(1)), phase: __vlRun.phase }))); } await ev(() => __fs1.folk()); await sleep(3000); log('they are back', await ev(() => __fs1.loops.size)); await still('1'); }
    if (['first', 'early', 'cont', 'pause', 'blocks', 'skip'].includes(scene)) {
      const E = await ev(() => __sn2.stop()), parts = []; if (E) { for (let a = 0; a < E.size; a += 6e6) parts.push(Buffer.from(await ev(([a, n]) => __sn2.piece(a, n), [a, 6e6]), 'base64'));
        writeFileSync(`${S0}/${scene}.webm`, Buffer.concat(parts)); writeFileSync(dir + '/events.json', JSON.stringify(E)); try { log(execFileSync('python', ['tools/probes/sn2-unpack.py', `${S0}/${scene}.webm`, dir], { encoding: 'utf8' }).trim()); } catch (e) { log('unpack', e.message.slice(0, 200)); } }
    }
  } catch (e) { log('FAILED', e.message.slice(0, 400)); } finally { for (const c of browser.contexts()) await c.close().catch(() => {}); await browser.close().catch(() => {}); }
};
const back = await takeLock('fs1'); try { for (const s of scenes) await run(s); } finally { back(); }
