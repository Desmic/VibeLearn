// Task SB1: the title at several sizes, with and without a saved game (the longest lines put in by hand), and the credits. Look run: VL_LOOK=1 node tools/probes/sb1-title.mjs <build>/out <out dir>
import { chromium } from 'playwright'; import { takeLock, LEVEL } from './lib/player.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [root0, out] = process.argv.slice(2), root = path.resolve(root0); fs.mkdirSync(out, { recursive: true });
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const { GAME } = await import(pathToFileURL(path.join(root, 'src/game.js')).href), q = new URLSearchParams(GAME.testEntry); q.delete('film'); for (const [k, v] of Object.entries(LEVEL)) q.set(k, v); q.delete('title');
const back = await takeLock('sb1');
try { const b = await chromium.launch({ headless: false, channel: 'chrome', args: ['--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
  try { for (const [w, h] of [[844, 390], [667, 375], [1920, 1080]]) { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/?${q}`, { waitUntil: 'commit' });
    await p.locator('.title-screen [data-act=start]').waitFor({ timeout: 90000 }); await p.waitForTimeout(3500);
    const boxes = () => p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return [b.x, b.y, b.right, b.bottom].map(Math.round); }; return { mon: r('.title-monitor'), chat: r('.title-chat'), gus: r('.op-gus'), pim: r('.op-pim'), last: r('.title-menu button:last-child'), console: r('.title-console') }; });
    await p.screenshot({ path: `${out}/${w}-a.png` }); console.log(w, 'a', JSON.stringify(await boxes()));
    await p.locator('[data-act=credits]').click(); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/${w}-credits.png` }); console.log(w, 'credits', JSON.stringify(await boxes()));
    // the menu a returning player has: one more row
    await p.evaluate(() => { const n = document.querySelector('.title-menu'), x = n.firstElementChild.cloneNode(); x.textContent = '▶ Continue: the Bell Court'; n.prepend(x); document.querySelector('.title-chat').remove(); const c = document.createElement('div'); c.className = 'title-chat from-gus'; c.textContent = 'Gus: Amazing. Can we start the next run tomorrow?'; document.querySelector('.title-desk').prepend(c); });
    await p.screenshot({ path: `${out}/${w}-five.png` }); console.log(w, 'five', JSON.stringify(await boxes())); await c.close(); } } finally { await b.close(); }
} finally { back(); srv.close(); }
