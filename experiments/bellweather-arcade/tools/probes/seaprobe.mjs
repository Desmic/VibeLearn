// Task H2 probe: how much of the view is the sea of cloud (the world below the horizon) while walking the main path.
// At points along the path (out: garden -> arch -> outlook; back: outlook -> arch -> garden), Zip posed facing the way
// he walks, the camera behind him: a frame with the cloud sea, a frame with it hidden; the pixels that change are sea.
//   node tools/probes/seaprobe.mjs --root dist --out DIR [--size 844x390] ; then python3 tools/probes/seafrac.py DIR
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = arg('root', 'dist'), out = arg('out', 'seaprobe'), [W, H] = arg('size', '844x390').split('x').map(Number); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.goto(`http://localhost:${srv.address().port}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=${arg('quality', 'low')}&auto=0&title=0&capture=1&beat=skiff&mood=morning${arg('extra', '')}`);
await pg.waitForFunction(() => window.__arcade && window.__vlDebug && window.__vlSea, null, { timeout: 180000 }); await pg.waitForTimeout(3000);
await pg.addStyleTag({ content: 'body *:not(canvas):not(#app):not(#world){visibility:hidden!important}' });
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const route = [[-1.2, 4], [-0.5, -4.4], [3.4, -9.4]];
const pts = [];
for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const k = i / 4, p = lerp(route[s], route[s + 1], k); pts.push({ n: `out${s * 4 + i}`, p, to: route[s + 1] }); }
for (let s = 2; s > 0; s--) for (let i = 0; i < 4; i++) { const k = i / 4, p = lerp(route[s], route[s - 1], k); pts.push({ n: `back${(2 - s) * 4 + i}`, p, to: route[s - 1] }); }
for (const q of pts) {
  const yaw = Math.atan2(q.p[0] - q.to[0], q.p[1] - q.to[1]);
  await pg.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .12, 6, y); window.__arcade.simulate(1); }, [q.p[0], q.p[1], yaw]);
  await pg.evaluate(() => window.__arcade.simulate(.02)); await pg.screenshot({ path: `${out}/${q.n}-a.png` });
  await pg.evaluate(() => { window.__vlSea.mesh.visible = false; window.__arcade.simulate(.02); }); await pg.screenshot({ path: `${out}/${q.n}-b.png` });
  await pg.evaluate(() => { window.__vlSea.mesh.visible = true; });
  console.log(q.n, q.p.map(v => +v.toFixed(2)), 'heading', +(Math.atan2(q.to[0] - q.p[0], q.to[1] - q.p[1]) * 180 / Math.PI).toFixed(0));
}
await b.close(); srv.close();
