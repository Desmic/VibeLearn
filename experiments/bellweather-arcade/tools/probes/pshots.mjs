// Task P: the same fixed views from a build (capture mode: frames only when asked), for before/after looks and pixel diffs.
//   flock /tmp/claude-0/game.lock node tools/probes/pshots.mjs <root build dir> <outdir> [quality] [extra query]
// Writes <view>.png and info.json (camera, draws, the see-through things on screen and which layer they are on).
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [root, out, q = 'high', extra = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.ktx2': 'application/octet-stream' };
const srv = http.createServer((qq, r) => { let p = decodeURIComponent(new URL(qq.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz));
// [query, [[name, pose [x,z,yaw,pitch,zoom] | {mark, dx, dz, toward, pitch, zoom}]]]
const AOSET = [['&story=0', [['courtyard', [-3, 0, Math.PI / 2, .2, 6]], ['looking-back', [1, -8.5, Math.PI, .2, 6]], ['bell-close', [-2, 4, Math.PI, .12, 3.7]]]], ['&beat=spark', [['arch-reveal', [1.1, -3.4, yawTo(1.1, -3.4, -9.5, 60), .02, 5]], ['arch-close', [1.1, -3.4, yawTo(1.1, -3.4, -9.5, 60) + 2.6, .12, 3.7]]]]];
const SETS = process.env.AOSET ? AOSET : process.env.EDGE ? [['&story=0', Array.from({ length: 16 }, (_, k) => ['edge-' + String(k).padStart(2, '0'), [.3, -8.6, -.15 - k * .07, .15, 6]])]] : [
  ['&story=0', [['hero-vista', [.3, -11.2, 0, .2, 6]], ['pool', [2, 3, yawTo(2, 3, 6.2, 7.8), .25, 6]], ['looking-back', [1, -8.5, Math.PI, .2, 6]]]],
  ['&beat=spark', [['arch-reveal', [1.1, -3.4, yawTo(1.1, -3.4, -9.5, 60), .02, 5]], ['spark-pool', [2.5, 4, yawTo(2.5, 4, 6.2, 7.8), .2, 6]]]],
  ['&beat=skiff', [['skiff-court', { mark: 'pilot', dx: .6, dz: 3, toward: 'pilot', pitch: .15, zoom: 6 }]]],
  ['&beat=loom', [['loom-isle', { mark: 'loomLand', toward: 'loomAt', pitch: .18, zoom: 6 }]]],
];
const VW = +(process.env.VW ?? 640), VH = +(process.env.VH ?? 360);
const DSF = +(process.env.DSF ?? 1);
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [], info = {};
for (const [sq, views] of SETS.filter(([sq]) => !process.env.ONLY || process.env.ONLY.split(',').some(o => sq.includes(o)))) {
  const pg = await br.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF }); pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (/rror/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await pg.addInitScript(() => { window.__vlGpu = 'NVIDIA GeForce RTX 3060 Laptop GPU'; });
  await pg.goto(base + '/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&title=0&capture=1&adaptive=0&voices=0&music=0&quality=' + q + sq + extra, { timeout: 300000 });
  await pg.waitForFunction(() => !!window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 300000 });
  await pg.evaluate(() => window.__arcade.simulate(2));
  for (const [name, pose] of views) {
    await pg.evaluate(([pose, yawSrc]) => {
      const yawTo = new Function('return ' + yawSrc)();
      let p = pose;
      if (!Array.isArray(pose)) { const M = window.__vlStory?.bench?.marks ?? {}, m = M[pose.mark], t = M[pose.toward]; if (!m) throw new Error('no mark ' + pose.mark); const x = m.x + (pose.dx ?? 0), z = m.z + (pose.dz ?? 0); p = [x, z, t ? yawTo(x, z, t.x, t.z) : 0, pose.pitch, pose.zoom]; }
      const [x, z, y, pi, zm] = p; window.__arcade.pose(x, z, y, pi, zm, y); window.__arcade.simulate(1); for (let i = 0; i < 3; i++) window.__arcade.simulate(.05);
    }, [pose, yawTo.toString()]);
    await pg.evaluate(() => document.querySelectorAll('.bench-panel,.gpu-toast').forEach(e => e.remove()));
    await pg.screenshot({ path: path.join(out, name + '.png'), timeout: 240000 });
    info[name] = await pg.evaluate(() => {
      const post = window.__vlPost, cam = post?.ao?.camera;
      return { cam: cam?.position.toArray().map(v => +v.toFixed(3)), draws: window.__arcade.snapshot().draws, late: !!post?.late, transparencyAware: post?.ao?.configuration.transparencyAware ?? null, aoHalf: post?.ao?.configuration.halfRes ?? null, aoSamples: post?.ao?.configuration.aoSamples ?? null };
    });
    info[name].lateThings = await pg.evaluate(() => {
      const root = window.__vlPost?.ao?.scene; if (!root) return null; const out = {};
      root.traverse(o => { const m = o.material; if (!m || !o.visible) return; let v = true; for (let p = o.parent; p; p = p.parent) if (!p.visible) { v = false; break; } if (!v) return;
        const ms = Array.isArray(m) ? m : [m]; if (!ms.every(x => x.transparent)) return; const chain = []; for (let q = o; q && chain.length < 4; q = q.parent) if (q.name) chain.push(q.name); const dw = !ms.every(x => !x.depthWrite); const k = (dw ? chain.join('<') + ' {' + ms.map(x => x.type + ':' + (x.name || '') + ':o' + x.opacity).join(',') + '}' : (o.name || o.parent?.name || o.type)) + (dw ? ' [dw]' : '') + ' L' + o.layers.mask + (o.castShadow ? ' cast' : ''); out[k] = (out[k] ?? 0) + 1; });
      return out;
    });
    console.log(name, JSON.stringify(info[name]));
  }
  await pg.close();
}
fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify({ info, errors: errs }, null, 1));
console.log('errors', JSON.stringify(errs.slice(0, 5))); await br.close(); srv.close();
