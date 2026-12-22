// Task SB1: fz1-load.mjs with its pictures at full size.
// (task FZ1) What a player sees from a cold start, second by second: node tools/probes/fz1-load.mjs <game folder with dist/ or out/> <out folder> <size> [runs] [k=v&k=v] [--until lit|title|start] [--site dist|out]
// A fresh Chrome profile each run (cold cache), served over HTTP on this machine, every picture the window showed (screencast), no
// question asked of the page while it loads. Then tools/probes/fz1-load.py makes the 250 ms strip and finds the first lit picture.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { takeLock, LEVEL } from './lib/player.mjs';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A.splice(i, 2)[1] : d; }, until = opt('until', 'lit'), site = opt('site', 'dist'), prof = opt('profile', ''), links = opt('links', ''), pressAfter = +opt('press', 5000);   // --profile 1: the main thread's own account of the load (load.cpuprofile; use --site out for names)
const [folder, out, size, runs = '1', extra = ''] = A, root = path.resolve(folder, site), [width, height] = size.split('x').map(Number), touch = width < 1200;
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (p === '/__gpu') { r.writeHead(204); r.end(); return; } if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const { GAME } = await import(pathToFileURL(path.resolve(folder, 'out/src/game.js')).href), q = new URLSearchParams(GAME.testEntry.replace(/&sea=0|&grass=0/g, '')); q.delete('film');
for (const [k, v] of [...Object.entries(LEVEL), ...new URLSearchParams(extra)]) if (v === 'null') q.delete(k); else q.set(k, v);
const back = await takeLock('sb1');
try { for (let n = 1; n <= +runs; n++) {
  const dir = `${out}/run${n}`; fs.mkdirSync(dir + '/f', { recursive: true });
  const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', ...offlineChromeArgs.filter(a => !/host-resolver/.test(a)), '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
    // the page writes down only its own milestones (no polling from outside)
    await page.addInitScript(() => { localStorage.setItem('bellweather.gpuhint', '1'); const L = window.__fz1 = {}, mark = k => { if (!(k in L)) L[k] = performance.now(); }; L.origin = performance.timeOrigin; const long = L.long = [];
      try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > 150) long.push([Math.round(e.startTime), Math.round(e.duration), (e.scripts ?? []).filter(s => s.duration > 50).map(s => `${Math.round(s.duration)} ${s.sourceFunctionName || s.invoker}`.slice(0, 80))]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch {}
      const each = () => { requestAnimationFrame(each); if (document.getElementById('loading')?.hidden) mark('loadingHidden'); const F = window.__vlFilm; if (F) mark('filmModule'); if (F?.playing) { mark('filmPlays'); if (F.t >= 6.9) mark('film6.9'); if (F.t >= 9) mark('film9'); if (F.t >= 14) mark('film14'); } if (document.querySelector('.title-screen,.vl-title,#title')) mark('title'); }; each(); });
    // --links 1: every program asked for (when, in what order) and every wait for one over 15 ms, in load.json
    if (links) await page.addInitScript(() => { const P = WebGL2RenderingContext.prototype, L = window.__fz1.links = [], W = window.__fz1.waits = [], id = new WeakMap(), sh = new WeakMap(), src = new WeakMap(), now = () => Math.round(performance.now());
      const ss = P.shaderSource, at = P.attachShader, li = P.linkProgram; P.shaderSource = function (a, b) { src.set(a, b); return ss.call(this, a, b); }; P.attachShader = function (p, a) { (sh.get(p) ?? sh.set(p, []).get(p)).push(src.get(a) ?? ''); return at.call(this, p, a); };
      P.linkProgram = function (p) { const t = (sh.get(p) ?? []).join(' '), n = (t.match(/#define SHADER_NAME (.*)/) ?? [])[1] ?? '?'; id.set(p, L.length); L.push([now(), n, t.length, /city_rock|kit_bellbrass/.test(n) ? t : '']); return li.call(this, p); };
      for (const k of ['getProgramInfoLog', 'getProgramParameter', 'getParameter', 'getError', 'finish', 'readPixels', 'clientWaitSync', 'texSubImage2D', 'drawElements']) { const f = P[k]; P[k] = function (...a) { const t = performance.now(), r = f.apply(this, a), d = performance.now() - t; if (d > 15) W.push([Math.round(t), Math.round(d), k, id.get(a[0]) ?? null]); return r; }; } });
    const cdp = await ctx.newCDPSession(page), frames = []; let writing = Promise.resolve();
    cdp.on('Page.screencastFrame', f => { void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); frames.push(f.metadata.timestamp); fs.writeFileSync(`${dir}/f/${String(frames.length).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
    if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
    const t0 = Date.now() / 1000; await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: 'commit', timeout: 120000 });
    // --until start: the title is left standing 5 s, then Start is clicked as a player would, and the film followed to 14 s
    if (until === 'start') { const b = page.locator('.title-screen [data-act=start]'); await b.waitFor({ state: 'visible', timeout: 120000 }); await page.waitForTimeout(pressAfter); await page.evaluate(() => { window.__fz1.startPressed = performance.now(); }); await b.click({ timeout: 60000 }); }
    await page.waitForFunction(u => window.__fz1 && (u === 'title' ? performance.now() > 22000 && window.__fz1.loadingHidden && performance.now() - window.__fz1.loadingHidden > 6000 : window.__fz1.film14), until, { timeout: 180000, polling: 1000 });
    if (prof) fs.writeFileSync(dir + '/load.cpuprofile', JSON.stringify((await cdp.send('Profiler.stop')).profile));
    await cdp.send('Page.stopScreencast'); const info = await page.evaluate(() => ({ ...window.__fz1, marks: performance.getEntriesByType('mark').map(m => [m.name, Math.round(m.startTime)]), res: performance.getEntriesByType('resource').length, bytes: performance.getEntriesByType('resource').reduce((a, r) => a + r.encodedBodySize, 0),
      card: (g => g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL))(window.__vlDebug.renderer.getContext()) }));
    fs.writeFileSync(dir + '/load.json', JSON.stringify({ t0, frames, info, errors, address: q.toString() }, null, 1));
    const s = k => info[k] ? ((info.origin + info[k]) / 1000 - t0).toFixed(1) : '-';
    console.log(`run ${n} ${size} ${/RTX/.test(info.card) ? 'RTX' : info.card}: loading gone ${s('loadingHidden')} s, film plays ${s('filmPlays')}, film 6.9 at ${s('film6.9')}, 9 at ${s('film9')}${info.startPressed ? `, title ${s('title')}, start pressed ${s('startPressed')}` : ''}; ${frames.length} pictures; ${info.res} files ${(info.bytes / 1e6).toFixed(0)} MB; errors ${errors.length}`, errors.slice(0, 3)); console.log('   marks', info.marks.map(m => m.join(' ')).join(', ')); console.log('   long', JSON.stringify(info.long.filter(l => l[1] > 400)));
  } finally { await browser.close().catch(() => {}); }
} } finally { back(); server.close(); }
