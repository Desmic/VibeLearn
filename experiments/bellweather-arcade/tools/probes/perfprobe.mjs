// Task P: the same measurement before and after each change (software GL: times mean nothing, counts do).
//   flock /tmp/claude-0/game.lock node tools/probes/perfprobe.mjs <outdir> <bench mode: full|1|cost> <quality> [extra query]
// Serves out/ with three.module.js patched to report every renderer.render() and setRenderTarget(), runs the game's own
// benchmark (bench=<mode>, adaptive=0, benchsec=1) through its stage reloads, and writes per bench view:
//   the bench row (draws, tris, programs), the scene renders per frame (the most common per-frame pattern while that view
//   was current: which scene, into which target), and the render targets seen with an MB estimate (same formula as
//   kit/bench.ts targetBytes).
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [out = '/tmp/claude-0/P-probe', mode = 'full', q = 'high', extra = ''] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const ROOT = process.env.ROOT ?? 'out';   // the build served (a copy, so a rebuild during a run cannot mix builds)
function patchThree(src) {
  const a = 'this.info.render.frame ++;';
  if (!src.includes(a)) throw new Error('render patch');
  src = src.replace(a, a + '\n\t\t\tif ( window.__vlRC ) window.__vlRC( scene, _currentRenderTarget, camera );');
  const b = 'this.setRenderTarget = function ( renderTarget, activeCubeFace = 0, activeMipmapLevel = 0 ) {';
  if (!src.includes(b)) throw new Error('target patch');
  src = src.replace(b, b + '\n\t\t\tif ( window.__vlST && renderTarget ) window.__vlST( renderTarget );');
  return src;
}
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.ktx2': 'application/octet-stream' };
const three = patchThree(fs.readFileSync(path.join(ROOT, 'three/build/three.module.js'), 'utf8'));
const srv = http.createServer((qq, r) => { let p = decodeURIComponent(new URL(qq.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  if (p === '/three/build/three.module.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(three); return; }
  const f = path.join(ROOT, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const Q = '/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted' + (process.env.BASEQ ?? '&title=0&story=0') + '&quality=' + q + '&adaptive=0&voices=0&music=0&benchsec=1&bench=' + mode + extra;
const VW = +(process.env.VW ?? 480), VH = +(process.env.VH ?? 270);
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await br.newContext({ viewport: { width: VW, height: VH } });
const pg = await ctx.newPage(); const errs = [], log = [];
pg.on('pageerror', e => errs.push(String(e)));
pg.on('console', m => { const t = m.text(); if (/bench|error|warn/i.test(t)) log.push(t.slice(0, 300)); });
pg.on('framenavigated', f => { if (f === pg.mainFrame()) log.push('NAV ' + f.url().replace(/^.*?render=painted&?/, '')); });
await pg.addInitScript(() => {
  const W = window; W.__vlGpu = W.__vlGpu ?? 'NVIDIA GeForce RTX 3060 Laptop GPU';
  const P = W.__vlP = { views: {}, targets: new Map(), frame: 0 };
  let cur = null;   // this frame's renders
  const raf = W.requestAnimationFrame.bind(W);
  W.requestAnimationFrame = cb => raf(t => { if (cur && cur.n) { const v = W.__vlBenchView ?? '(none)'; const sig = Object.entries(cur.by).sort().map(([k, n]) => k + ' x' + n).join(' | '); const s = (P.views[v] ??= { frames: 0, sigs: {} }); s.frames++; s.sigs[sig] = (s.sigs[sig] ?? 0) + 1; }
    cur = null; P.frame++; cb(t); });
  const tname = rt => rt ? `${rt.width}x${rt.height}${rt.samples ? ' ms' + rt.samples : ''}` : 'screen';
  W.__vlRC = (scene, rt) => { if (!scene || !scene.isScene) return; cur ??= { n: 0, by: {} }; cur.n++; const k = (scene.name || (scene.background ? 'main' : 'scene')) + ' -> ' + tname(rt); cur.by[k] = (cur.by[k] ?? 0) + 1; };
  W.__vlST = rt => { if (P.targets.has(rt)) return; P.targets.set(rt, 1); };
  W.__vlPTargets = () => [...P.targets.keys()].map(rt => ({ w: rt.width, h: rt.height, samples: rt.samples ?? 0, type: rt.texture?.type ?? 0, format: rt.texture?.format ?? 1023, count: rt.textures?.length ?? 1, depth: !!rt.depthBuffer, depthTex: !!rt.depthTexture, cube: !!rt.isWebGLCubeRenderTarget }));
});
const t0 = Date.now(); await pg.goto(base + Q);
const views = {}; let targets = [], res = null;
while (Date.now() - t0 < 120 * 60e3) {
  await new Promise(r => setTimeout(r, 3000));
  try {
    const s = await pg.evaluate(() => ({ v: window.__vlP?.views ?? {}, t: window.__vlPTargets?.() ?? [], b: window.__vlBench ?? null, line: document.querySelector('.bench-panel pre')?.textContent?.split('\n').slice(-1)[0] ?? '' }));
    for (const [k, v] of Object.entries(s.v)) if (!views[k] || v.frames >= views[k].frames) views[k] = v;
    if (s.t.length >= targets.length) targets = s.t;
    if (s.b) { res = s.b; break; }
    if (Math.random() < .15) console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', s.line.slice(0, 110));
  } catch { /* navigating */ }
}
// MB estimate: colour bytes per pixel by type (half float 8, float 16, else 4), MSAA keeps a multisampled colour and depth
// renderbuffer plus the resolved texture; a depth buffer is 4 bytes a pixel (a depth texture counted the same once)
const bpp = (t, f) => ({ 1016: 2, 1015: 4 }[t] ?? 1) * ({ 1028: 1, 1030: 2 }[f] ?? 4);
const tb = d => { const px = d.w * d.h * (d.cube ? 6 : 1), s = d.samples > 0 ? d.samples : 0; return px * (bpp(d.type, d.format) * d.count * (1 + s) + (d.depth ? 4 * Math.max(1, s) + (d.depthTex && s ? 4 : 0) : 0)); };
const mb = targets.reduce((a, d) => a + tb(d), 0) / 1048576;
const summary = { mode, quality: q, viewport: [VW, VH], secs: (Date.now() - t0) / 1000, rtMB: +mb.toFixed(1), targets, errors: errs.slice(0, 8), views: {} };
for (const r of res?.rows ?? []) {
  const v = views[r.view]; const top = v ? Object.entries(v.sigs).sort((a, b) => b[1] - a[1])[0] : null;
  const renders = top ? top[0].split(' | ').reduce((n, x) => n + +x.split(' x').pop(), 0) : null;
  summary.views[r.view] = { draws: r.draws, tris: r.tris, programs: r.programs, compiled: r.compiled, reached: r.reached, sceneRenders: renders, pattern: top?.[0] ?? null, census: r.census ?? null };
}
if (res) fs.writeFileSync(path.join(out, 'bench.json'), JSON.stringify(res, null, 1));
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 1));
fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\nERRORS\n' + errs.join('\n'));
if (res) await pg.screenshot({ path: path.join(out, 'panel.png'), timeout: 240000 }).catch(() => {});
if (res) fs.writeFileSync(path.join(out, 'panel.txt'), await pg.evaluate(() => document.querySelector('.bench-panel pre')?.textContent ?? ''));
console.log(JSON.stringify({ ...summary, targets: summary.targets.length, views: Object.fromEntries(Object.entries(summary.views).map(([k, v]) => [k, `${v.draws} dr ${Math.round(v.tris / 1000)}k tri ${v.programs} prog, ${v.sceneRenders} scene renders: ${v.pattern}`])) }, null, 1));
await br.close(); srv.close(); process.exit(res ? 0 : 1);
