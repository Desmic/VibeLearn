// (task GP1) Pictures of the painted ground on its own page (tools/assets/groundview): headless, drawn in software, no game and no
// window, so it takes no turn in the look lane. Colour is near the game's, speed says nothing.
//   node tools/probes/gp1-page.mjs [--build] --dist <page> --out <dir> --shots hand:vermilion,close:vermilion:lt1 [--sizes 1920x1080,844x390] [--spec numbers.json]
// A shot is view:colour[:sun] (sun `now` or `lt1`); --build makes the page first, in this same process.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const dist = arg('dist'), out = arg('out'), shots = arg('shots', 'hand:vermilion').split(',').map(s => s.split(':')), sizes = arg('sizes', '1920x1080').split(',').map(s => s.split('x').map(Number));
fs.mkdirSync(out, { recursive: true });
if (process.argv.includes('--build')) { process.env.GROUNDVIEW_OUT = path.resolve(dist); const { build } = await import('vite'); await build({ configFile: 'tools/assets/groundview/vite.config.mjs' }); console.log('page built', new Date().toTimeString().slice(0, 8)); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); fs.readFile(path.join(dist, u === '/' ? 'index.html' : u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(u)] ?? 'text/html' }); r.end(e ? '' : b); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
let bad = 0;
try { for (const [w, h] of sizes) { const page = await browser.newPage({ viewport: { width: w, height: h } }); page.setDefaultTimeout(600000); if (arg('spec')) await page.addInitScript(`window.__gvSpec=${fs.readFileSync(arg('spec'), 'utf8')}`); const logs = []; page.on('console', m => logs.push(m.type() + ': ' + m.text().slice(0, 1500))); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await page.goto(`http://127.0.0.1:${port}/?w=${w}&h=${h}`); await page.waitForFunction(() => window.__gv && (window.__gv.ready || window.__gv.error), null, { timeout: 600000, polling: 1000 });
  const err = await page.evaluate(() => window.__gv.error); if (err) { bad = 1; console.log('ERROR', err); }
  for (const [view, colour, sun = 'now'] of shots) { const o = await page.evaluate(([view, colour, sun]) => { const i = window.__gv.set({ view, colour, sun }); return { i, d: document.querySelector('canvas').toDataURL('image/jpeg', .93) }; }, [view, colour, sun]);
    fs.writeFileSync(path.join(out, `${view}-${colour}-${sun}-${w}.jpg`), Buffer.from(o.d.split(',')[1], 'base64')); console.log(view, colour, sun, w, JSON.stringify(o.i.facts), 'calls', o.i.calls); }
  console.log([...new Set(logs)].join('\n')); await page.close(); } } finally { await browser.close(); server.close(); }
process.exit(bad);
