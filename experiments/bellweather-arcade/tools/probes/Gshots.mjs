// Task G (look): the 11 bench views (bench=full poses) at 1280x720 and the opening at 844x390, with the world
// image's numbers per view (canvas only, no page UI): mean saturation, % pixels over 0.98, p5-p95 luminance,
// draw calls and programs. Capture mode (the loop is manual) with lazy drawing (a frame only for a screenshot),
// one game load per stage.
//   flock /tmp/claude-0/game.lock node tools/probes/Gshots.mjs <root out dir> <outdir> [extra query, e.g. &look=0] [quality]
//   ONLY=town,skiff limits the stages. Several variants in one run: extra = 'a=&tone=aces|b=&tone=agx' (out/<name>/…)
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
const [root, out, extraArg = '', q = 'high'] = process.argv.slice(2);
// '@file': the variants (and an ONLY= first line, optional) read from a file when the run starts (edit it while queued)
const fileSpec = extraArg.startsWith('@') ? fs.readFileSync(extraArg.slice(1), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')) : null;
if (fileSpec?.[0]?.startsWith('ONLY=')) process.env.ONLY = fileSpec.shift().slice(5);
const extra = fileSpec ? fileSpec.join('|') : extraArg; fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.ktx2': 'application/octet-stream', '.txt': 'text/plain' };
const srv = http.createServer((qq, r) => { let p = decodeURIComponent(new URL(qq.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const ENTRY = 'study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&capture=1&draw=lazy&adaptive=0&voices=0&music=0&auto=0&quality=' + q;
// (from worlds/first-words-bench.ts BENCH_SPOTS / BENCH_STAGES; arch = ARCH_REVEAL.at + 1 z)
const STAGES = [
  ['town', '&title=0&story=0', [['hero-vista', { pose: [.3, -11.2, 0, .2, 6] }], ['looking-back', { pose: [1, -8.5, Math.PI, .2, 6] }], ['bell-garden', { pose: [-2, 4, Math.PI, .2, 6] }], ['courtyard', { pose: [-3, 0, Math.PI / 2, .2, 6] }]]],
  ['skiff', '&title=0&beat=skiff', [['skiff-court', { at: { mark: 'pilot', dx: .6, dz: 3, toward: 'pilot', pitch: .15 } }]]],
  ['spark', '&title=0&beat=spark', [['arch-reveal', { at: { mark: 'arch', toward: [-9.5, 60], pitch: .02, zoom: 5 } }]]],
  ['isle', '&title=0&beat=isle', [['word-road', { wait: 'flight-mid' }]]],
  ['gate', '&title=0&beat=gate-open', [['blossom-gate', { at: { mark: 'gate', dz: 3.4, toward: 'gate', pitch: .18 } }]]],
  ['loom', '&title=0&beat=loom', [['loom-isle', { wait: 'landed', at: { mark: 'loomLand', toward: 'loomAt', pitch: .18 } }]]],
  ['chime', '&title=0&beat=chime-done', [['chime-isle', { wait: 'landed', at: { mark: 'chimeLand', toward: 'chimeAt', pitch: .18 } }], ['dusk-ending', { wait: 'ending' }]]],
  ['opening', '&title=0', [['opening-03s', { opening: 3 }]], [844, 390]],
];
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const VARIANTS = extra.includes('=') && extra.split('|').every(v => /^[\w-]+=/.test(v)) ? extra.split('|').map(v => [v.slice(0, v.indexOf('=')), v.slice(v.indexOf('=') + 1)]) : [['', extra]];
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [], rows = [];
for (const [vname, vq] of VARIANTS) for (const [id, sq, views, vp] of STAGES.filter(s => !ONLY || ONLY.has(s[0]))) {
  const dir = path.join(out, vname); fs.mkdirSync(dir, { recursive: true });
  const [w, h] = vp ?? [1280, 720];
  const pg = await br.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errs.push(id + ': ' + String(e))); pg.on('console', m => { if (/rror|warn/i.test(m.type()) && !/GPU stall|swiftshader|WebGL-/i.test(m.text())) errs.push(id + ': ' + m.text().slice(0, 200)); });
  await pg.addInitScript(() => { window.__vlGpu = 'NVIDIA GeForce RTX 3060 Laptop GPU'; try { localStorage.clear(); } catch { } });
  await pg.goto(base + '/?' + ENTRY + sq + vq, { timeout: 300000 });
  await pg.waitForFunction(() => !!window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 300000 });
  for (const [name, v] of views) {
    const t0 = Date.now();
    const ok = await pg.evaluate(async (v) => {
      const A = window.__arcade, S = window.__vlStory, F = () => window.__vlFlight;
      // (real time between steps: isles load and some story steps wait on the page's own timers)
      const sim = async (ok, secs, step = .5) => { for (let s = 0; s < secs && !ok(); s += step) { A.simulate(step); await new Promise(r => setTimeout(r, 120)); } return ok(); };
      const V3 = (x, z) => ({ x, z });
      const marks = () => ({ ...(S?.bench?.marks ?? {}), arch: V3(1.1, -3.4) });
      const zipAt = () => { const p = A.snapshot().position; return { x: p[0], z: p[2] }; };
      const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
      const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz));
      await new Promise(r => setTimeout(r, 2500));   // (as flowcheck: the beat's own start settles in real time)
      if (v.opening) { A.simulate(v.opening, {}); return 'ok'; }
      if (v.wait === 'landed') { const m = marks()[v.at.mark]; if (!(await sim(() => dist(zipAt(), m) < 8, 120, 1))) return 'not landed'; await sim(() => !S.frozen, 30, 1); }
      if (v.wait === 'flight-mid') { if (!(await sim(() => !!F()?.active, 60, 1))) return 'no flight'; await sim(() => !F()?.active || (F().state?.next ?? 0) >= 3, 90, .5); if (!F()?.active) return 'flight over'; }
      if (v.wait === 'ending') { const m = marks().chimeLand; await sim(() => dist(zipAt(), m) < 12, 60, 1); await sim(() => !S.frozen, 20, 1); S.bench.ending(); await sim(() => false, 6, 1); if ((S.bench.endingT ?? -1) < 0) return 'no ending'; }
      if (v.pose) { const [x, z, y, p, zm] = v.pose; A.pose(x, z, y, p, zm, y); }
      else if (v.at) { const M = marks(), m = M[v.at.mark]; const x = m.x + (v.at.dx ?? 0), z = m.z + (v.at.dz ?? 0), t = typeof v.at.toward === 'string' ? M[v.at.toward] : V3(v.at.toward[0], v.at.toward[1]); const y = yawTo(x, z, t.x, t.z); A.pose(x, z, y, v.at.pitch ?? .2, v.at.zoom ?? 6, y); }
      if (!v.wait && !v.opening) A.simulate(1);
      A.simulate(.05);
      return 'ok';
    }, v);
    await pg.evaluate(() => { document.querySelectorAll('.bench-panel,.gpu-toast').forEach(e => e.remove()); window.__arcade.draw(); });
    await pg.screenshot({ path: path.join(dir, name + '.png'), timeout: 240000 });
    // the world image alone (canvas, drawn now and read in the same task): what the numbers are taken from
    const st = await pg.evaluate(() => {
      const D = window.__vlDebug, r = D.renderer; window.__arcade.draw();
      const url = r.domElement.toDataURL('image/png');
      return { url, draws: r.info.render.calls, programs: (r.info.programs ?? []).length, tris: r.info.render.triangles, pools: window.__vlPools?.count ?? null, place: getComputedStyle(document.getElementById('place')).opacity };
    });
    const wf = path.join(dir, name + '.world.png'); fs.writeFileSync(wf, Buffer.from(st.url.split(',')[1], 'base64'));
    const m = JSON.parse(execFileSync('python3', [path.join(path.dirname(new URL(import.meta.url).pathname), 'Gstats.py'), wf]).toString());
    const row = { variant: vname, view: name, ok, draws: st.draws, programs: st.programs, tris: st.tris, pools: st.pools, placeOpacity: st.place, ...m, secs: Math.round((Date.now() - t0) / 1000) };
    rows.push(row); console.log(JSON.stringify(row));
  }
  await pg.close();
}
fs.writeFileSync(path.join(out, 'stats.json'), JSON.stringify(rows, null, 1));
const known = /setDecoderConfig|cannot be cloned via cloneUniforms|KHR_parallel_shader_compile/;
console.log('errors', JSON.stringify(errs.filter(e => !known.test(e)).slice(0, 20))); await br.close(); srv.close();
