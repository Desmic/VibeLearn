// (task PH1) The level opened as a visitor opens it, from a server on this computer, muted, landscape. Two pages:
//   node tools/lock.mjs logic ph1 -- node tools/probes/ph1-page.mjs phone  <vite build> <out> 844x390 low
//   node tools/lock.mjs look  ph1 -- node tools/probes/ph1-page.mjs hosted <hosted copy> <out> 844x390 1920x1080
// phone: the bare address of tools/serve-phone.mjs under a made-up name, so the page is plain http and "not secure", as on his phone.
// hosted: the copy served in a subfolder, with no #hash. Stills: the title, the lab's lines, the first moment of play. Lists every file
// that was not found. `all` runs phone and hosted, one browser after the other:  all <vite build> <hosted copy> <out>
import http from 'node:http'; import { chromium } from 'playwright'; import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'; import path from 'node:path';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms)), intel = process.env.VL_CHIP === 'intel';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

async function look({ label, url, rule, out, size, prep }) {
  const [width, height] = size.split('x').map(Number), touch = width < 1200, T0 = Date.now(), missing = new Set(), errors = [];
  mkdirSync(out, { recursive: true }); const log = (...a) => { const s = `${((Date.now() - T0) / 1000).toFixed(1).padStart(6)} ${label} ${size} ${a.join(' ')}`; console.log(s); appendFileSync(out + '/log.txt', s + '\n'); };
  const browser = await chromium.launch({ headless: false, channel: 'chrome', args: [intel ? '--force_low_power_gpu' : '--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check',
    ...offlineChromeArgs.filter(a => !a.startsWith('--host-resolver-rules')), `--host-resolver-rules=${rule}`] });
  try {
    const page = await (await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch })).newPage(); page.setDefaultTimeout(60000);
    page.on('response', r => { if (r.status() >= 400) missing.add(`${r.status()} ${new URL(r.url()).pathname}`); }); page.on('requestfailed', r => { const u = r.url(); if (!u.startsWith('blob:')) missing.add(`${r.failure()?.errorText} ${u.slice(0, 120)}`); });
    page.on('pageerror', e => { errors.push(e.message.slice(0, 200)); log('PAGE ERROR', e.message.slice(0, 200)); });
    page.on('console', m => { if (m.type() === 'error') log(m.type() + ':', m.text().slice(0, 180)); });
    if (prep) await page.addInitScript(prep);
    const still = async name => { const f = `${out}/${label}-${size}-${name}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); log('still', path.basename(f)); };
    log('open', url); await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForSelector('.title-menu button', { state: 'visible', timeout: 120000 }); await sleep(1500); await still('1-title');
    log('page', JSON.stringify(await page.evaluate(() => ({ address: location.href, settings: window.__vlSearch ?? location.search, secure: isSecureContext, microphone: !!navigator.mediaDevices, touch: matchMedia('(pointer: coarse)').matches, pills: !!document.querySelector('.variant') }))));
    const start = page.locator('.title-menu button').first(); log('first button:', (await start.innerText()).trim()); if (touch) await start.tap(); else await start.click();
    // the lab: words on the black
    await page.waitForFunction(() => !document.querySelector('.title-menu')?.checkVisibility?.(), null, { timeout: 60000 }).catch(() => log('the title is still there')); await sleep(5000); await still('2-lab'); await sleep(6000); await still('2-lab-b');
    await page.waitForFunction(() => window.__vlPlay && window.__vlRun && window.__vlDebug && document.getElementById('loading')?.hidden, null, { timeout: 240000 });
    log('card', await page.evaluate(() => { const g = window.__vlDebug.renderer.getContext(); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); }));
    const state = () => page.evaluate(() => { const r = window.__vlRun, p = window.__vlPlay, a = window.__arcade.snapshot(); return { phase: r.phase, step: r.step, playT: r.playT, play: p.phase, frames: a.frames, t: Math.round(a.elapsed), zip: a.position.map(v => +v.toFixed(1)) }; });
    // the film plays by itself; the first moment of play is when its clock runs
    let last = '', s; for (const t0 = Date.now(); Date.now() - t0 < 420000;) { s = await state(); const k = `${s.phase}/${s.step}/${s.play}`; if (k !== last) { last = k; log('state', JSON.stringify(s)); } if (s.playT > 1) break; await sleep(1000); }
    log(s.playT > 1 ? 'in play' : 'NEVER CAME TO PLAY', JSON.stringify(s)); await sleep(2500); await still('3-play');
    // a thumb on the stick (his say line is open by now, so keys would be typed into it)
    if (touch) {
      const a = await state(), c = await page.context().newCDPSession(page), at = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await at('touchStart', 92, height - 118); for (let i = 1; i <= 8; i++) { await at('touchMove', 92 + i * 4, height - 118 - i * 5); await sleep(40); } await sleep(2500); await still('4-walk'); await at('touchEnd');
      const b = await state(); log('walked by thumb', Math.hypot(b.zip[0] - a.zip[0], b.zip[2] - a.zip[2]).toFixed(1), 'm in', b.frames - a.frames, 'frames');
    } else {   // (PH1-R23) on a computer the W key, with his say line put away
      const a = await state(); await page.evaluate(() => window.__vlPlay.closeLine()); await sleep(200); await page.keyboard.down('w'); await sleep(2500); await still('4-walk'); await page.keyboard.up('w');
      const b = await state(); log('walked by the W key', Math.hypot(b.zip[0] - a.zip[0], b.zip[2] - a.zip[2]).toFixed(1), 'm in', b.frames - a.frames, 'frames');
    }
  } catch (e) { log('STOPPED', e.message.slice(0, 300)); errors.push(e.message); await browser.contexts()[0]?.pages()[0]?.screenshot({ path: `${out}/${label}-${size}-stopped.jpg`, type: 'jpeg' }).catch(() => {}); }
  finally { await browser.close().catch(() => {}); }
  log(`files not found: ${missing.size}${missing.size ? '\n   ' + [...missing].join('\n   ') : ''}`); log('page errors:', errors.length);
}

async function phone(built, out, size, quality) {
  const { makeServer } = await import('../serve-phone.mjs'), s = makeServer(built);   // (the launcher's own server; its window is tried by ph1-server.mjs)
  await new Promise(d => s.listen(0, '127.0.0.2', d));
  try { await look({ label: 'phone', url: `http://phone.test:${s.address().port}/` + (quality ? '?quality=' + quality : ''), rule: 'MAP phone.test 127.0.0.2,MAP * ~NOTFOUND', out, size }); } finally { s.close(); s.closeAllConnections(); }
}
async function hosted(copy, out, ...sizes) {
  const root = path.resolve(copy), at = '/some/folder/', s = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p.slice(at.length));
    if (!p.startsWith(at) || !f.startsWith(root + path.sep) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); });
  await new Promise(d => s.listen(0, '127.0.0.2', d));
  // (chosen Low on the Intel chip as a visitor would have: kept in the browser, so the address stays bare)
  try { for (const size of sizes) await look({ label: 'hosted', url: `http://127.0.0.2:${s.address().port}${at}`, rule: 'MAP * ~NOTFOUND, EXCLUDE 127.0.0.2', out, size, prep: intel ? () => localStorage.setItem('bellweather.graphics', 'low') : undefined }); } finally { s.close(); s.closeAllConnections(); }
}
const [what, ...a] = process.argv.slice(2);
if (what === 'phone') await phone(...a); else if (what === 'hosted') await hosted(...a);
else if (what === 'all') { await phone(a[0], a[2], '844x390', intel ? 'low' : ''); await hosted(a[1], a[2], '844x390', ...(intel ? [] : ['1920x1080'])); }
else { console.error('phone | hosted | all'); process.exit(2); }
process.exit(0);
