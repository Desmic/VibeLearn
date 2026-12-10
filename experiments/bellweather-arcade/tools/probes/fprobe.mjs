// Task F: where the lantern's light is during the ending's flight (projected), with frames. node tools/probes/fprobe.mjs OUTDIR
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2] ?? 'fprobe'; fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ktx2': 'image/ktx2', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join('out', p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 844, height: 390 } }); pg.on('pageerror', e => console.log('ERR', String(e)));
await pg.goto(`http://localhost:${srv.address().port}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=low&auto=0&grass=0&title=0&capture=1&voices=0&music=0&beat=chime-done`, { timeout: 300000 });
await pg.waitForFunction(() => window.__arcade && window.__vlStory && window.__vlEnding, null, { timeout: 300000 });
const sim = s => pg.evaluate(s => window.__arcade.simulate(s), s);
for (let i = 0; i < 80 && !(await pg.evaluate(() => window.__vlEnding.calling)); i++) await sim(.5);
await pg.evaluate(() => window.__vlStory.bench.ending());
for (const t of [2, 3, 4, 5, 6, 6.6]) {
  while ((await pg.evaluate(() => window.__vlEnding.t)) < t) await sim(.25);
  const h = await pg.evaluate(() => { const e = window.__vlEnding.head; if (!e) return null; const C = window.__vlDebug.camera, v = new C.position.constructor(...e.at).project(C); return { ...e, scr: [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight), +v.z.toFixed(3)], cam: C.position.toArray().map(x => +x.toFixed(1)) }; });
  console.log(t, JSON.stringify(h)); await pg.screenshot({ path: `${out}/light-${t}.png` });
}
await b.close(); srv.close();
