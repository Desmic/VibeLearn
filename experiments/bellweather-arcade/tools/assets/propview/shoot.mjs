// Screenshots of propview (tools/assets/propview) through headless Chromium (software GL: colour, glow and speed
// here are not a real GPU's). Run under a game lock:
//   flock -n /tmp/claude-0/game.lock.1 node tools/assets/propview/shoot.mjs --dist /tmp/pv --asset DIR --out DIR \
//       [--glb stall.glb] [--nodivide stall-painted-nodivide.png] [--mask mask.png] [--size 640]
//       [--only morning:painted:45,dusk:painted:135]
// Writes <out>/<mood>-<mode>-<angle>.png for: the turntable (8 angles) in flat, painted and shell at morning and
// dusk; the relight set (nodivide and mask at 45/135/225/315, where two faces of the body show) and the mask frames; and <out>/shots.json.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const dist = arg('dist'), asset = arg('asset'), out = arg('out'), size = +arg('size', 640);
const glb = arg('glb', 'stall.glb'), nodivide = arg('nodivide'), mask = arg('mask');
// --only mood:mode:angle,... shoots just those frames (e.g. for before/after comparisons)
const only = arg('only') ? arg('only').split(',').map(t => t.split(':')) : null;
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const f = u.startsWith('/asset/') ? path.join(asset, u.slice(7)) : path.join(dist, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); res.end(b); });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: size, height: size } });
const logs = []; page.on('console', m => logs.push(m.type() + ': ' + m.text())); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
const qs = new URLSearchParams({ glb: '/asset/' + glb, w: size, h: size });
if (nodivide) qs.set('nodivide', '/asset/' + nodivide); if (mask) qs.set('mask', '/asset/' + mask);
await page.goto(`http://127.0.0.1:${port}/index.html?${qs}`);
await page.waitForFunction(() => window.__pv && (window.__pv.ready || window.__pv.error), null, { timeout: 120000 });
const err = await page.evaluate(() => window.__pv.error);
if (err) { console.error(err, logs); process.exit(1); }
const shots = [];
async function shot(mood, mode, angle) {
  const t0 = Date.now();
  const info = await page.evaluate(o => window.__pv.set(o), { mood, mode, angle });
  const file = `${mood}-${mode}-${angle}.png`;
  await page.locator('canvas').screenshot({ path: path.join(out, file) });
  shots.push({ file, mood, mode, angle, ms: Date.now() - t0, triangles: info.triangles, calls: info.calls });
}
if (only) for (const [mood, mode, a] of only) await shot(mood, mode, +a);
else for (const mood of ['morning', 'dusk'])
  for (const mode of ['flat', 'painted', 'shell'])
    for (let a = 0; a < 360; a += 45) await shot(mood, mode, a);
if (!only) for (const mood of ['morning', 'dusk'])
  for (const mode of [...(nodivide ? ['nodivide'] : []), ...(mask ? ['mask'] : [])])
    for (const a of [45, 135, 225, 315]) await shot(mood, mode, a);
const info = await page.evaluate(() => window.__pv.info());
fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify({ info, shots, logs, renderer: await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2'); const d = gl.getExtension('WEBGL_debug_renderer_info');
  return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown'; }) }, null, 1));
console.log(`[propview] ${shots.length} frames -> ${out}; console: ${logs.length} lines`);
await browser.close(); server.close();
