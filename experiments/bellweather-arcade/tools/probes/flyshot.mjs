// Task H5: flight frames on Low: the drones and their searchlights, from fixed cameras near each drone and from the
// chase camera, with the renderer's counts.   node tools/probes/flyshot.mjs --root dist --out DIR [--quality low]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = arg('root', 'dist'), out = arg('out', 'fly'), [W, H] = arg('size', '844x390').split('x').map(Number); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
await pg.goto(`http://localhost:${srv.address().port}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=${arg('quality', 'low')}&auto=0&title=0&capture=1&beat=isle`);
await pg.waitForFunction(() => window.__arcade && window.__vlDebug, null, { timeout: 300000 }); await pg.waitForTimeout(3000);
for (let i = 0; i < 60 && !(await pg.evaluate(() => !!window.__vlFlight?.active)); i++) await pg.evaluate(() => window.__arcade.simulate(.5));
console.log('flying', await pg.evaluate(() => !!window.__vlFlight?.active));
const counts = async () => pg.evaluate(() => { const r = window.__vlDebug.renderer; r.info.autoReset = false; r.info.reset(); window.__arcade.simulate(.02); const i = r.info; const o = { tris: i.render.triangles, calls: i.render.calls, programs: i.programs?.length ?? null }; r.info.autoReset = true; return o; });
// chase frames
for (let k = 0; k < 4; k++) { await pg.evaluate(() => window.__arcade.simulate(2.5, { keys: ['KeyW'] })); await pg.screenshot({ path: `${out}/chase-${k}.png` }); console.log('chase', k, JSON.stringify(await counts())); }
// fixed cameras at the drones (their lights sweep: two moments each)
const D = [[-8, 13, -58], [-44, 16, -2], [-20, 14, 38]];
for (const [i, d] of D.entries()) for (const t of [0, 1.3]) {
  await pg.evaluate(([d, t]) => { window.__arcade.simulate(t || .02); window.__arcade.frame([d[0] + 9, d[1] + 3, d[2] + 11], [d[0], d[1] - 2.5, d[2]]); }, [d, t]);
  await pg.screenshot({ path: `${out}/drone${i}-${t}.png` }); console.log('drone', i, t, JSON.stringify(await counts()));
}
if (errs.length) console.log('errors', errs.slice(0, 3));
await b.close(); srv.close();
