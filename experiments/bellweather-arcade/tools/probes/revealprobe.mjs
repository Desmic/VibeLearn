// Task H1: the reveal fires on the first crossing back through the garden arch after the attack (beat=spark), walking
// with the game's own pathing (walkTo), and the camera turns toward the view; frames before/after the crossing.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2] || 'dist', out = process.argv[3] || 'reveal'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 844, height: 390 } });
await pg.goto(`http://localhost:${srv.address().port}/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=low&auto=0&title=0&capture=1&beat=spark`);
await pg.waitForFunction(() => window.__arcade && window.__vlDebug, null, { timeout: 300000 }); await pg.waitForTimeout(3000);
await pg.evaluate(() => { window.__arcade.pose(2.4, -10, Math.PI * .1, .1, 6, Math.PI * .9); window.__arcade.simulate(.5); });
for (let i = 0; i < 24; i++) {
  const s = await pg.evaluate(() => { window.__arcade.simulate(.5, { walkTo: [-1.2, 2] }); const c = window.__vlDebug.camera, d = c.getWorldDirection(c.position.clone()); return { z: window.__arcade.snapshot().position, camYaw: Math.round(Math.atan2(d.x, d.z) * 180 / Math.PI), reveal: window.__vlReveal?.log ?? null }; });
  console.log(i, JSON.stringify(s)); if (i % 3 === 0 || (s.reveal?.length && i < 30)) await pg.screenshot({ path: `${out}/walk-${i}.png` });
}
await b.close(); srv.close();
