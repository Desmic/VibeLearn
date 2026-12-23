// Task FS1 (first key): the first key and the first click while the sound device does not answer, and how long the page stands still. No game, no window, no lock: the
// compiled sfx.js alone in a headless, muted Chrome. The device is really stuck: the audio process of this test's own Chrome is held still (Windows: NtSuspendProcess),
// and let go 25 s later. Then: does the note that hung on the bus from the first moment sound?
//   node tools/probes/fs1-hold-device.mjs <build>/out <stuck|well|http|httpstuck>      http: a plain http address, where the browser has no setSinkId
import { chromium } from 'playwright'; import { execFileSync } from 'node:child_process'; import { existsSync } from 'node:fs'; import path from 'node:path'; import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [root, mode] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms)), stuck = /stuck/.test(mode), at = /http/.test(mode) ? 'http://game.test/' : 'https://game.test/'; let pid = 0, page = '';
const hold = on => console.log(execFileSync('python', ['-c', `import ctypes as C\nh=C.c_void_p(C.windll.kernel32.OpenProcess(0x0800,False,${pid}))\nprint('audio process ${pid} ${on ? 'held still' : 'let go'}',C.windll.ntdll.${on ? 'NtSuspendProcess' : 'NtResumeProcess'}(h))`], { encoding: 'utf8' }).trim());
const b = await chromium.launch({ channel: 'chrome', headless: true, timeout: 400000, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try {
  const ctx = await b.newContext(), t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6), ...a);
  await ctx.route('**/*', r => { const n = new URL(r.request().url()).pathname, f = path.join(path.resolve(root), n); return n === '/' ? r.fulfill({ contentType: 'text/html', body: '<body style="height:100vh">x<script type=module>' + page + '</script>' }) : existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const other = await ctx.newPage(); await other.goto('https://other.test/'); await other.mouse.click(5, 5); await other.evaluate(async () => { window.w = new AudioContext(); while (!w.currentTime) await new Promise(r => setTimeout(r, 100)); });   // (it starts the audio process)
  pid = (await (await b.newBrowserCDPSession()).send('SystemInfo.getProcessInfo')).processInfo.find(x => /audio/i.test(x.type)).id;
  // (Playwright's evaluate counts as a touch: the page's script is in the page, the device is stuck before it opens, and nothing is asked of it before the key)
  page = `import * as S from '/src/sfx.js'; window.S = S; window.gap = 0; window.keyMs = []; let was = performance.now(); setInterval(() => { const t = performance.now(); gap = Math.max(gap, t - was); was = t; }, 10);
    addEventListener('keydown', e => { const t = e.timeStamp; keyMs.push(Math.round(performance.now() - t)); S.sfx.tap(); });
    window.hang = () => { const A = S.audio(); if (!A || window.n?.context === A.ctx) return; window.n = A.ctx.createAnalyser(); const o = A.ctx.createOscillator(); o.connect(n); n.connect(A.master); o.start(); }; S.onNewSound?.(hang); hang();
    window.look = () => { const c = window.n?.context, d = new Float32Array(2048); window.n?.getFloatTimeDomainData(d); const g = Math.round(gap); gap = 0; return { state: c?.state ?? 'none', clock: +(c?.currentTime ?? 0).toFixed(2), sink: c?.sinkId?.type ?? c?.sinkId, note: +Math.max(...d).toFixed(2), longestStop: g }; };`;
  if (stuck) hold(true); const p = await ctx.newPage(); p.on('pageerror', e => say('PAGE ERROR', e.message)); p.on('console', m => say('  page:', m.text().slice(0, 150))); await p.goto(at); await sleep(3000); const look = async n => say(n, JSON.stringify(await p.evaluate(() => look())));
  await p.keyboard.press('a'); say('the first key'); await sleep(300); await p.keyboard.press('b'); await look('.3 s on, a second key'); say('keys answered after, ms', JSON.stringify(await p.evaluate(() => keyMs)));
  for (const s of [1, 3, 8, 12]) { await sleep(s * 1000); await look(`${s} s more`); }
  if (stuck) { hold(false); for (let i = 0; i < 12; i++) { await sleep(5000); await look('let go'); if (await p.evaluate(() => window.n && window.n.context.sinkId !== undefined ? window.n.context.sinkId === '' && window.n.context.state === 'running' : !!window.n?.context.currentTime)) break; } await sleep(1500); await look('at the end'); }
} catch (e) { console.log('FAILED', e.message.slice(0, 400)); } finally { if (pid && stuck) try { hold(false); } catch { /* gone */ } await b.close(); }
