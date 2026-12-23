// Task FS1 (MU1-D2): the sound device is lost under the game's own sound (src/sfx.ts), and what becomes of what was playing. No game, no window, no lock: the
// compiled sfx.js alone in a headless, muted Chrome. The failure is a real one: the audio process of this test's own Chrome is stopped.
//   node tools/probes/fs1-device.mjs <build>/out <kill|fail|old|closed>
//   kill    the process stopped (Chrome starts another): silence, then sound again      fail    a Chrome that never gets a device: the clock goes on unheard
//   old     as kill, in a browser without setSinkId: a new context, and onNewSound     closed  the context closed by somebody, then the same
import { chromium } from 'playwright'; import { existsSync } from 'node:fs'; import path from 'node:path'; import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [root, mode] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs, ...(mode === 'fail' ? ['--fail-audio-stream-creation'] : [])] });
try {
  const p = await b.newPage(), t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6), ...a);
  p.on('pageerror', e => say('PAGE ERROR', e.message)); p.on('console', m => say('  page:', m.text().slice(0, 150)));
  await p.route('**/*', r => { const n = new URL(r.request().url()).pathname, f = path.join(path.resolve(root), n); return n === '/' ? r.fulfill({ contentType: 'text/html', body: '<body style="height:100vh">x' }) : existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  if (mode === 'old') await p.addInitScript(() => { delete AudioContext.prototype.setSinkId; });
  await p.goto('http://localhost/'); await p.evaluate(async () => { window.S = await import('/src/sfx.js'); window.news = 0; S.onNewSound(() => { news++; }); }); await p.mouse.click(50, 50);
  // a long note such as the score's, hung on the shared bus once and never touched again, and its level
  await p.waitForFunction(() => S.audio(), null, { timeout: 60000 });
  await p.evaluate(() => { const A = S.audio(), o = A.ctx.createOscillator(), n = A.ctx.createAnalyser(); o.connect(n); n.connect(A.master); o.start(); const first = A.ctx; window.look = async () => { const c = S.audio()?.ctx; if (!c) return { state: 'none', goes: false, news }; const a = c.currentTime; await new Promise(r => setTimeout(r, 400)); const d = new Float32Array(n.fftSize); n.getFloatTimeDomainData(d); return { state: c.state, clock: +c.currentTime.toFixed(2), goes: c.currentTime > a, sink: c.sinkId?.type ?? c.sinkId, note: +Math.max(...d).toFixed(2), sameContext: c === first, news }; }; });
  const look = async n => { const r = await p.evaluate(() => look()); say(n, JSON.stringify(r)); return r; };
  // on the device first: since the first-key mend the sound begins on none, and a kill before the move would lose nothing
  for (let i = 0; i < 150 && mode !== 'fail'; i++) { const r = await p.evaluate(() => look()); if (r.goes && !r.sink) break; await sleep(200); } await look('at first');
  if (mode === 'kill' || mode === 'old') { const { processInfo } = await (await b.newBrowserCDPSession()).send('SystemInfo.getProcessInfo'), id = processInfo.find(x => /audio/i.test(x.type)).id; say('the audio process', id, 'of this Chrome is stopped'); process.kill(id); }
  if (mode === 'closed') { say('the context is closed'); await p.evaluate(() => S.audio().ctx.close()); await sleep(300); await p.mouse.click(60, 60); }
  let was = '', good = 0; for (const end = Date.now() + 240000; Date.now() < end;) { const r = await p.evaluate(() => look()), k = [r.state, r.goes, r.sink, r.sameContext, r.news].join(); if (k !== was) { was = k; say('now', JSON.stringify(r)); }
    good = r.goes && r.sink === '' ? good + 1 : 0; if (good > 25) { say('THE CLOCK RUNS ON THE DEVICE AGAIN'); break; } await sleep(200); }
  await p.evaluate(() => S.sfx.block()); await look('at the end');
} finally { await b.close(); }
