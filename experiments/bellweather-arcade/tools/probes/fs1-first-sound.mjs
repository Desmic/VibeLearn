// Task FS1 (first sound): a healthy device, and the sound asked for by the first key itself. How long from the key until the sound's clock runs on the device, and was the
// clock still at or before that sound's start by then (else its beginning went to no device)? No game, no window, no lock: the compiled sfx.js alone in a headless, muted
// Chrome. It reads clocks; nobody listens.
//   node tools/probes/fs1-first-sound.mjs <build>/out [https|http] [warm|cold] [runs] [s before the key]      cold: a browser that has played nothing yet, as on a first visit
import { chromium } from 'playwright'; import { existsSync } from 'node:fs'; import path from 'node:path'; import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [root, how = 'https', start = 'cold', runs = '5', wait = '6'] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const page = `const T = window.T = { ev: [] }, A0 = window.Audio, t0 = performance.now(); window.Audio = function (u) { const a = new A0(u); if (T.fileReady === undefined) { T.fileReady = 0; a.addEventListener('canplaythrough', () => { T.fileReady ||= Math.round(performance.now() - t0); }); } return a; }; let key = 0; const at = () => Math.round(performance.now() - key), P = AudioContext.prototype;
  const note = (o, n, what) => { const f = o[n]; if (f) o[n] = function (...a) { if (key) T.ev.push(what + ' ' + at()); const r = f.apply(this, a); r?.then?.(() => { if (key) T.ev.push(what + ' done ' + at()); if (what === 'setSinkId' && a[0] === '' && T.device === undefined) { T.device = at(); T.clockThen = this.currentTime; } }, () => {}); return r; }; };
  note(P, 'setSinkId', 'setSinkId'); note(HTMLMediaElement.prototype, 'play', 'play');
  const s = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t = 0) { if (key && T.tone === undefined) { T.tone = t; T.toneAsked = at(); window.c = this.context; } return s.call(this, t); };
  addEventListener('keydown', e => { if (!key) key = e.timeStamp; }, true);
  let was = performance.now(); T.stop = 0; setInterval(() => { const t = performance.now(); if (key) T.stop = Math.max(T.stop, Math.round(t - was)); was = t; const c = window.c; if (c && T.runs === undefined && c.currentTime > 0) { T.runs = at(); T.on = c.sinkId === undefined ? 'device' : c.sinkId === '' ? 'device' : 'none'; } }, 5);
  const S = await import('/src/sfx.js'); S.audio(); addEventListener('keydown', () => S.sfx.tap()); T.ready = 1;`;
for (let i = 0; i < +runs; i++) {
  const b = await chromium.launch({ channel: 'chrome', headless: true, timeout: 400000, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
  try {
    const ctx = await b.newContext(); await ctx.route('**/*', r => { const n = new URL(r.request().url()).pathname, f = path.join(path.resolve(root), n); return n === '/' ? r.fulfill({ contentType: 'text/html', body: '<body>x<script type=module>' + page + '</script>' }) : existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    if (start === 'warm') { const o = await ctx.newPage(); await o.goto('https://other.test/'); await o.mouse.click(5, 5); await o.evaluate(async () => { window.w = new AudioContext(); while (!w.currentTime) await new Promise(r => setTimeout(r, 100)); }); }
    const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto((how === 'http' ? 'http' : 'https') + '://game.test/'); await sleep(+wait * 1000); const cdp = await b.newBrowserCDPSession(), audio = async () => (await cdp.send('SystemInfo.getProcessInfo')).processInfo.some(x => /audio/i.test(x.type)), before = await audio(); await p.keyboard.press('a'); await sleep(8000);
    const t = await p.evaluate(() => T); const whole = t.tone === undefined ? 'NEVER ASKED' : t.runs === undefined ? 'NO CLOCK' : t.device === undefined ? (t.on === 'device' ? 'WHOLE' : 'LOST') : t.clockThen <= t.tone + .001 ? 'WHOLE' : 'LOST';
    console.log(how, start, whole, 'audio process before the key:', before, JSON.stringify(t));
  } catch (e) { console.log('FAILED', e.message.slice(0, 300)); } finally { await b.close(); }
}
