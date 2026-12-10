// Task H6: does the flight's first frame compile shaders? beat=skiff (the beat before the flight), let the warm-up
// (if any) run, then show the flight's objects and Blossom Isle as the flight does and time that frame. Software GL:
// the milliseconds are this machine's, not a phone's; the program counts are the point.
//   node tools/probes/h6probe.mjs --root dist [--quality high]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = arg('root', 'dist');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 640, height: 360 } });
await pg.goto(`http://localhost:${srv.address().port}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=${arg('quality', 'low')}&auto=0&title=0&capture=1&beat=skiff`);
await pg.waitForFunction(() => window.__arcade && window.__vlDebug, null, { timeout: 300000 });
const progs = () => pg.evaluate(() => window.__vlDebug.renderer.info.programs.length);
await pg.evaluate(() => window.__arcade.simulate(.1)); const p0 = await progs();
for (let i = 0; i < 20; i++) { await pg.evaluate(() => window.__arcade.simulate(.5)); await pg.waitForTimeout(500); }
const warm = await pg.evaluate(() => window.__vlWarm ?? null); const p1 = await progs();
// the flight's first second: its root shown, the camera out over the lane toward Blossom Isle
const frames = await pg.evaluate(() => {
  const s = window.__vlDebug.scene; const f = s.getObjectByName('flight'); f.visible = true; f.traverse(x => { x.visible = true; });
  window.__arcade.frame([2, 9, -30], [0, 2, 48]);
  const out = []; for (let i = 0; i < 6; i++) { const t0 = performance.now(); window.__arcade.simulate(.05); out.push(Math.round(performance.now() - t0)); }
  return out;
});
const p2 = await progs();
console.log(JSON.stringify({ root, programsAtLoad: p0, afterSkiffBeat: p1, warm, afterFlightShown: p2, compiledOnFlightFrames: p2 - p1, frameMs: frames, longest: Math.max(...frames) }));
await b.close(); srv.close();
