// Task I: headless proof of the frame-rate benchmark's flow (software GL: the times mean nothing).
//   node tools/benchrun.mjs <mode: 1|full|cost|show> <outdir> [extra query]      (env: ROOT=out Q=low|medium|high DPR=1 TIER_GPU=...)
// Serves ROOT (default out/), opens the game with bench=<mode>, follows the stage reloads, waits for window.__vlBench,
// saves the JSON, the panel at 844x390 and 1280x720, and checks "Copy results" (clipboard, then the text box).
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [mode = '1', out = '/tmp/claude-0/I-bench', extra = ''] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const ROOT = process.env.ROOT ?? 'out';   // (until 10 Dec 2026 this read dist/, which the build no longer makes)
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.ktx2': 'application/octet-stream' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const Q = '/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&title=0&story=0&quality=' + (process.env.Q ?? 'low') + '&voices=0&music=0&benchsec=1&bench=' + mode + extra;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: +(process.env.DPR ?? 1) });
const pg = await ctx.newPage(); const errs = [], log = [];
pg.on('pageerror', e => errs.push(String(e)));
pg.on('console', m => { const t = m.text(); if (/\[bench\]|view failed|stage|bench/.test(t)) log.push(t.slice(0, 300)); });
pg.on('framenavigated', f => { if (f === pg.mainFrame()) log.push('NAV ' + f.url().replace(/^.*\?/, '?').replace(/study=.*?render=painted&?/, '')); });
await pg.addInitScript(() => { window.__vlGpu = 'Intel(R) UHD Graphics'; });
const t0 = Date.now();
await pg.goto(base + Q);
let res = null, shot = 0; const seen = new Set();
while (Date.now() - t0 < 80 * 60e3) {
  for (let k = 0; k < 15; k++) { await new Promise(r => setTimeout(r, 1000)); try { const v = await pg.evaluate(() => window.__vlBenchView ?? null); if (v && !seen.has(v)) { seen.add(v); await new Promise(r => setTimeout(r, 2500)); await pg.evaluate(() => { const w = document.querySelector('.bench-panel'); if (w) w.style.visibility = 'hidden'; }); await pg.screenshot({ path: path.join(out, 'view-' + v + '.png'), timeout: 240000 }); await pg.evaluate(() => { const w = document.querySelector('.bench-panel'); if (w) w.style.visibility = ''; }); } } catch { /* navigating */ } }
  try {
    res = await pg.evaluate(() => window.__vlBench ?? null);
    const txt = await pg.evaluate(() => document.querySelector('.bench-panel pre')?.textContent?.split('\n').slice(-1)[0] ?? '');
    console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', txt.slice(0, 120));
    if (shot++ % 8 === 0) await pg.screenshot({ path: path.join(out, 'progress.png'), timeout: 240000 }).catch(() => {});
  } catch { /* navigating */ }
  if (res) break;
}
fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\nERRORS\n' + errs.join('\n'));
if (!res) { console.log('NO RESULT', errs.slice(0, 5)); await pg.screenshot({ path: path.join(out, 'fail.png'), timeout: 240000 }); await b.close(); srv.close(); process.exit(1); }
fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify(res, null, 1));
fs.writeFileSync(path.join(out, 'panel.txt'), await pg.evaluate(() => document.querySelector('.bench-panel pre').textContent));
await pg.screenshot({ path: path.join(out, 'panel-844x390.png'), timeout: 240000 });
await pg.setViewportSize({ width: 1280, height: 720 }); await new Promise(r => setTimeout(r, 1500));
await pg.screenshot({ path: path.join(out, 'panel-1280x720.png'), timeout: 240000 });
// Copy results: with clipboard permission it copies; without (a web view), the text box appears
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
await pg.click('.bench-copy', { timeout: 240000 }); await new Promise(r => setTimeout(r, 800));
const label = await pg.textContent('.bench-copy', { timeout: 240000 }); let clip = null; try { clip = await pg.evaluate(() => navigator.clipboard.readText()); } catch (e) { clip = 'read failed ' + e; }
let parsed = false; try { parsed = JSON.parse(clip).rows.length === res.rows.length; } catch { /* not json */ }
await pg.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) }, configurable: true }); });
await pg.evaluate(() => { const b = document.querySelector('.bench-copy'); b.textContent = 'Copy results'; b.click(); });
await new Promise(r => setTimeout(r, 800));
const box = await pg.evaluate(() => { const t = document.querySelector('.bench-json'); return t ? { len: t.value.length, selected: t.selectionEnd - t.selectionStart, label: document.querySelector('.bench-copy').textContent } : null; });
await pg.setViewportSize({ width: 844, height: 390 }); await new Promise(r => setTimeout(r, 800));
await pg.evaluate(() => { const w = document.querySelector('.bench-panel'); w.scrollTop = w.scrollHeight; });
await pg.screenshot({ path: path.join(out, 'panel-844x390-textbox.png'), timeout: 240000 });
const old = ['view', 'fps', 'medianMs', 'p90Ms', 'costMs', 'res', 'draws', 'tris'].every(k => res.rows.every(r => k in r)) && ['label', 'gpu', 'screen', 'where', 'awake', 'rows', 'meanFps', 'meanCostMs', 'sweep'].every(k => k in res);
console.log(JSON.stringify({ secs: (Date.now() - t0) / 1000, views: res.rows.map(r => r.view + (r.reached ? '' : '(NOT REACHED)')), cost: res.cost.map(c => c.view + ':' + c.effects.map(e => e.effect).join('/')), sweep: res.sweep.length, oldFields: old, copied: { label, parsed }, textBox: box, errors: errs.slice(0, 5) }, null, 1));
await b.close(); srv.close();
