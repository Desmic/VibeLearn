// Task HN1: does the launcher open (tools/probes/hn1-play.cmd), on the RTX, and how do the lit word and the listening line look at both sizes?
//   node tools/lock.mjs look hn1 -- node tools/probes/hn1-launch.mjs       stills and log: _scratch_review/hn1/launch
// The launcher is started as a person starts it, with the sound off and a port to talk to its Chrome; a pretend pad then plays from the title.
import { chromium } from 'playwright'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const S = 'E:/Projects/VibeLearn/_scratch_review/hn1', out = S + '/launch', here = path.dirname(fileURLToPath(import.meta.url)), PORT = 9374, sleep = ms => new Promise(r => setTimeout(r, ms));
if (process.env.VL_LOCK_HELD !== '1') { console.error('start it through tools/lock.mjs look'); process.exit(2); }
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/log.txt', ''); const T0 = Date.now(); let bad = 0;
const log = (...a) => { const s = `${((Date.now() - T0) / 1000).toFixed(0).padStart(4)} ` + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); fs.appendFileSync(out + '/log.txt', s + '\n'); }, say = (ok, ...a) => { if (!ok) bad++; log(ok ? 'PASS' : 'FAIL', ...a); };
const answers = async u => { try { return (await fetch(u, { signal: AbortSignal.timeout(4000) })).ok; } catch { return false; } };
if (await answers(`http://127.0.0.1:${PORT}/json/version`)) { log('port', String(PORT), 'is taken: nothing was started'); process.exit(2); }
spawn('cmd.exe', ['/c', path.join(here, 'hn1-play.cmd')], { stdio: 'ignore', env: { ...process.env, HN1_ARGS: `--mute-audio --remote-debugging-port=${PORT}`, TEMP: S.replaceAll('/', '\\') + '\\tmp', TMP: S.replaceAll('/', '\\') + '\\tmp' } });
let b = null;
try {
  for (let i = 0; i < 120 && !(await answers(`http://127.0.0.1:${PORT}/json/version`)); i++) await sleep(1000);
  b = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`, { timeout: 60000 }); const p = b.contexts()[0].pages().find(x => x.url().includes('8074')) ?? await b.contexts()[0].waitForEvent('page', { timeout: 60000 }); p.setDefaultTimeout(120000); p.on('pageerror', e => say(false, 'page error', e.message));
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const size = (w, h) => c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }), shot = async n => { const r = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(`${out}/${n}.jpg`, Buffer.from(r.data, 'base64')); };
  const until = async (what, f, max) => { for (const t = Date.now(); Date.now() - t < max;) { try { if (await p.evaluate(f)) { log(what); return true; } } catch { /* the page is still coming */ } await sleep(300); } say(false, 'waited in vain:', what); return false; };
  await until('the title is up', () => !!document.querySelector('.title-screen') && !!window.__vlHands, 180000);
  await p.evaluate(() => { const P = window.__pad = { axes: [0, 0, 0, 0], b: new Array(17).fill(0) }; Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ index: 0, id: 'Pretend pad', connected: true, mapping: 'standard', axes: P.axes.slice(), buttons: P.b.map(v => ({ pressed: v > .5, value: v })) }] });
    window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { const ws = ['a', 'red', 'kite']; let n = 0; this.t = setInterval(() => { if (n < 3) { n++; const r = [{ transcript: ws.slice(0, n).join(' ') }]; r.isFinal = false; this.onresult?.({ results: [r] }); } }, 200); } stop() { clearInterval(this.t); const r = [{ transcript: 'a red kite' }]; r.isFinal = true; this.onresult?.({ results: [r] }); setTimeout(() => this.onend?.(), 50); } }; });
  const set = (i, v) => p.evaluate(([i, v]) => { window.__pad.b[i] = v; }, [i, v]), tap = async i => { await set(i, 1); await sleep(130); await set(i, 0); await sleep(250); };
  await until('the city is built', () => !!window.__vlPlay && !!window.__vlDebug && document.getElementById('loading')?.hidden, 240000);
  const card = await p.evaluate(() => { const gl = window.__vlDebug.renderer.getContext(); return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); }); say(/RTX/.test(card), 'the launcher opens the game on', card); await shot('1-title');
  await p.evaluate(() => document.querySelector('.title-menu [data-act=start]').focus()); await tap(0); log('A on Start', await p.evaluate(() => window.__vlHands.state));
  for (let i = 0; i < 60 && !(await p.evaluate(() => ['walk', 'line'].includes(window.__vlHands.where()))); i++) { await tap(0); await sleep(1500); }
  say(await p.evaluate(() => ['walk', 'line'].includes(window.__vlHands.where())), 'from the title through the film to the court, with the pad alone', await p.evaluate(() => window.__vlHands.where())); await sleep(3500);
  if (await p.evaluate(() => window.__vlHands.where() === 'walk')) await tap(2);
  await until('a word is lit', () => !!window.__vlHands.state.lit, 15000);
  for (const [w, h] of [[844, 390], [1920, 1080]]) { await size(w, h); await sleep(1500); await shot(`2-lit-${w}`); await tap(15); await sleep(400); await shot(`3-lit-next-${w}`); log('lit', await p.evaluate(() => window.__vlHands.state.lit)); }
  await tap(1); await sleep(600); for (const [w, h] of [[844, 390], [1920, 1080]]) { await size(w, h); await sleep(1200); await set(5, 1); await sleep(1100); await shot(`4-talk-${w}`); log('talking', await p.evaluate(() => window.__vlDream.line.text)); if (w === 844) { await p.evaluate(() => window.__vlHands.letGo()); await set(5, 0); await sleep(600); } else { await set(5, 0); await sleep(3500); await shot(`5-kite-${w}`); } }
  log('things', await p.evaluate(() => window.__vlPlay.things.map(x => x.word)));
} catch (e) { say(false, 'stopped:', String(e.message).slice(0, 400)); } finally {
  // its own Chrome (its own profile) and its own server, and nothing else
  try { const s = await b?.newBrowserCDPSession(); await s?.send('Browser.close'); } catch { /* gone */ } await sleep(2500);
  if (await answers(`http://127.0.0.1:${PORT}/json/version`)) { const id = /\s(\d+)\s*$/m.exec(execSync(`netstat -ano -p tcp | findstr LISTENING | findstr 127.0.0.1:${PORT}`).toString())?.[1]; if (id) { log('closing its Chrome by its process id', id); try { execSync(`taskkill /PID ${id} /T /F`); } catch { /* gone */ } } }
  try { await fetch('http://127.0.0.1:8074/__quit'); } catch { /* gone */ } await sleep(800);
  say(!(await answers(`http://127.0.0.1:${PORT}/json/version`)) && !(await answers('http://127.0.0.1:8074/build.json')), 'its Chrome and its server are closed');
}
log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
