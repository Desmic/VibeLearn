// (task PT1) builds tools/probes/pt1-page and takes its pictures in a headless browser with software drawing: no window, no card,
// no place in the look queue. Colour is the game's shaders without its glow and contact shadow; nothing here is a speed.
//   node tools/probes/pt1-shoot.mjs tree:view:WxH[:black][:t=SECONDS][:mood=NAME] ...
// Pictures and counts.json go to _scratch_review/pt1/shots.
import { chromium } from 'playwright';
import { build } from 'vite';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const game = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), scratch = path.resolve(game, '../../_scratch_review/pt1'), dist = path.join(scratch, 'page'), out = path.join(scratch, 'shots');
fs.mkdirSync(out, { recursive: true }); process.env.TEMP = process.env.TMP = path.join(scratch, 'tmp'); fs.mkdirSync(process.env.TEMP, { recursive: true });
const make = () => build({ configFile: false, root: path.join(game, 'tools/probes/pt1-page'), base: './', publicDir: false, logLevel: 'warn', build: { outDir: dist, emptyOutDir: true, chunkSizeWarningLimit: 9000 } });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = http.createServer((q, s) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = /^\/(props|draco)\//.test(u) ? path.join(game, 'public', u) : path.join(dist, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); s.end(b); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const say = (...a) => console.log(new Date().toTimeString().slice(0, 8), ...a);
const browser = await chromium.launch({ channel: 'chrome', headless: true, timeout: 1200000, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
let rows = {};
async function round(list) {
  await make(); say('built');
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } }); page.setDefaultTimeout(600000);
  try {
    page.on('console', m => { if (m.type() !== 'log' && !/GPU stall/.test(m.text())) say(m.type(), m.text().slice(0, 1500)); }); page.on('pageerror', e => say('pageerror', e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?render=painted&quality=high`, { timeout: 300000 });
    await page.waitForFunction(() => window.__pt1 && (window.__pt1.ready || window.__pt1.error), null, { timeout: 600000, polling: 1000 });
    const err = await page.evaluate(() => window.__pt1.error); if (err) throw Error(err);
    rows.made = await page.evaluate(() => window.__pt1.counts); say(JSON.stringify(rows.made));
    for (const a of list) {
      const [tree, view, size, ...rest] = a.split(':'), [w, h] = size.split('x').map(Number), o = { tree, view, w, h };
      for (const r of rest) if (r === 'black') o.black = true; else { const [k, v] = r.split('='); o[k] = k === 't' ? +v : v; }
      const t0 = Date.now(), r = await page.evaluate(o => window.__pt1.shot(o), o), file = a.replace(/[:=]/g, '-') + '.png';
      fs.writeFileSync(path.join(out, file), Buffer.from(r.url.split(',')[1], 'base64')); rows[file] = { triangles: r.triangles, calls: r.calls }; say(file, r.triangles, r.calls, Date.now() - t0, 'ms');
    }
    fs.writeFileSync(path.join(out, 'counts.json'), JSON.stringify(rows, null, 1));
  } catch (e) { say('FAILED', String(e?.message ?? e).slice(0, 2500)); }
  await page.close(); say('ROUND DONE');
}
// a start costs minutes on the full machine, so the browser stays: the next list goes into _scratch_review/pt1/job.txt (one a word), "quit" ends it; it ends by itself after 90 idle minutes
const job = path.join(scratch, 'job.txt');
try {
  await round(process.argv.slice(2));
  for (let idle = Date.now(); Date.now() - idle < 5.4e6;) {
    await new Promise(r => setTimeout(r, 5000)); let t = ''; try { t = fs.readFileSync(job, 'utf8').trim(); } catch { /* none yet */ }
    if (!t) continue; fs.writeFileSync(job, ''); if (t === 'quit') break; await round(t.split(/\s+/)); idle = Date.now();
  }
} finally { await browser.close(); server.close(); say('closed'); }
