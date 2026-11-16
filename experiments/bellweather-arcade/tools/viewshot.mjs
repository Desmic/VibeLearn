// Task H views: frames from the player's eye along the main path (Zip posed, the camera behind him looking the way he
// walks), at several screen sizes, with the renderer's counts (triangles, draw calls, programs) for each frame.
//   npx vite build && node viewshot.mjs --root dist --out DIR --quality low|medium|high --sizes 844x390,393x760,1600x900
//     --spots "name:x,z,lookX,lookZ[,pitch,zoom];..." [--beat skiff] [--mood morning] [--extra "&sea=0"]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const root = arg('root', 'dist'), out = arg('out', 'views'), Q = arg('quality', 'low'), beat = arg('beat', 'skiff'), mood = arg('mood', '');
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const spots = arg('spots', '').split(';').filter(Boolean).map(s => { const [n, v] = s.split(':'); const a = v.split(',').map(Number); return { n, x: a[0], z: a[1], lx: a[2], lz: a[3], pitch: a[4] ?? .12, zoom: a[5] ?? 6 }; });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const results = [];
for (const size of arg('sizes', '844x390').split(',')) {
  const [w, h] = size.split('x').map(Number);
  const pg = await b.newPage({ viewport: { width: w, height: h } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(`${base}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=${Q}&auto=0&title=0&capture=1&beat=${beat}${mood ? '&mood=' + mood : ''}${arg('extra', '')}`);
  await pg.waitForFunction(() => window.__arcade && window.__vlDebug, null, { timeout: 180000 }); await pg.waitForTimeout(4000);
  await pg.evaluate(() => window.__arcade.simulate(2));
  // hide the UI layer: the frames are about the world (prompts are checked elsewhere)
  if (arg('ui', '0') === '0') await pg.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint{visibility:hidden!important}' });
  for (const s of spots) {
    const yaw = Math.atan2(s.x - s.lx, s.z - s.lz);   // (pose: the camera sits at +sin/cos(yaw) from Zip, looking the other way)
    await pg.evaluate(([x, z, y, p, zm]) => window.__arcade.pose(x, z, y, p, zm, y), [s.x, s.z, yaw, s.pitch, s.zoom]);
    await pg.evaluate(() => window.__arcade.simulate(1.5)); await pg.waitForTimeout(300); await pg.evaluate(() => window.__arcade.simulate(.05)); await pg.waitForTimeout(300);
    const info = await pg.evaluate(() => { const r = window.__vlDebug.renderer; r.info.autoReset = false; r.info.reset(); window.__arcade.simulate(.02); const i = r.info; const o = { tris: i.render.triangles, calls: i.render.calls, programs: i.programs?.length ?? null }; r.info.autoReset = true; return o; });
    const file = `${out}/${s.n}-${w}x${h}.png`; await pg.screenshot({ path: file });
    results.push({ spot: s.n, size, ...info }); console.log(JSON.stringify({ spot: s.n, size, ...info }));
  }
  if (errs.length) console.log('errors', errs.slice(0, 3));
  await pg.close();
}
fs.writeFileSync(`${out}/counts.json`, JSON.stringify(results, null, 1));
await b.close(); srv.close();
