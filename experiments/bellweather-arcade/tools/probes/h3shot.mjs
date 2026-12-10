// Task H3: the horizon in every mood (kit/sky-mood.ts moods forced), from fixed cameras (__arcade.frame), plus the
// brightest band of the horizon (95th percentile luminance of a strip just above it) for the before/after numbers.
//   node tools/probes/h3shot.mjs --root dist --out DIR --quality low|high [--size 844x390]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = arg('root', 'dist'), out = arg('out', 'h3'), [W, H] = arg('size', '844x390').split('x').map(Number); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.goto(`http://localhost:${srv.address().port}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=${arg('quality', 'low')}&auto=0&title=0&capture=1&beat=skiff${arg('extra', '')}`);
await pg.waitForFunction(() => window.__arcade && window.__vlDebug && window.__vlMood, null, { timeout: 300000 }); await pg.waitForTimeout(3000);
await pg.addStyleTag({ content: 'body *:not(canvas):not(#app):not(#world):not(.dream-veil){visibility:hidden!important}' });
const views = arg('views', '') ? JSON.parse(arg('views', '')) : { south: [[2, 3.2, -11], [2, 1.4, -120]], west: [[-6, 3.2, -10], [-120, 6, 60]] };
const res = [];
for (const m of arg('moods', 'morning,afternoon,dusk').split(',')) for (const [vn, [p, t]] of Object.entries(views)) {
  await pg.evaluate(([m, p, t]) => { const A = window.__arcade; window.__vlMood.force(m, 1); A.frame(p, t); A.simulate(.5); A.simulate(.02); }, [m, p, t]);
  const file = `${out}/${m}-${vn}.png`; await pg.screenshot({ path: file });
  const info = await pg.evaluate(() => { const r = window.__vlDebug.renderer; r.info.autoReset = false; r.info.reset(); window.__arcade.simulate(.02); const i = r.info; const o = { tris: i.render.triangles, calls: i.render.calls, programs: i.programs?.length ?? null }; r.info.autoReset = true; return o; });
  res.push({ m, vn, ...info }); console.log(JSON.stringify({ m, vn, ...info }));
}
fs.writeFileSync(`${out}/counts.json`, JSON.stringify(res, null, 1));
await b.close(); srv.close();
