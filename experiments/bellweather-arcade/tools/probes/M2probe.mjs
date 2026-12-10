// Task M2: the same census and shots before and after (software GL: times mean nothing; draws, passes and MB do).
//   flock /tmp/claude-0/game.lock node tools/probes/M2probe.mjs <outdir> <quality> <WxH> [views,comma] [extra query]
// ROOT=<built copy> (default out). Serves it with three.module.js patched to log every renderer.render() (scene or
// full-screen quad, into which target) and every target set, then visits the benchmark's views (as
// src/worlds/first-words-bench.ts places them) stage by stage in lazy-draw mode: per view the draws and triangles of one
// frame, the renders of that frame by kind and target, the render-target MB (kit/bench.ts targetBytes' formula), and a
// screenshot (DPR 1.5, the RTX check's ratio and the phones' cap).
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [out = '/tmp/claude-0/M2/probe', q = 'medium', size = '844x390', only = '', extra = ''] = process.argv.slice(2);
const [VW, VH] = size.split('x').map(Number), DPR = +(process.env.DPR ?? 1.5);
fs.mkdirSync(out, { recursive: true });
const ROOT = process.env.ROOT ?? 'out';
function patchThree(src) {
  const a = 'this.info.render.frame ++;';
  if (!src.includes(a)) throw new Error('render patch');
  src = src.replace(a, a + '\n\t\t\tif ( window.__vlRC ) window.__vlRC( scene, _currentRenderTarget, camera );');
  const b = 'this.setRenderTarget = function ( renderTarget, activeCubeFace = 0, activeMipmapLevel = 0 ) {';
  if (!src.includes(b)) throw new Error('target patch');
  return src.replace(b, b + '\n\t\t\tif ( window.__vlST && renderTarget ) window.__vlST( renderTarget );');
}
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.ktx2': 'application/octet-stream' };
const three = patchThree(fs.readFileSync(path.join(ROOT, 'three/build/three.module.js'), 'utf8'));
const srv = http.createServer((qq, r) => { let p = decodeURIComponent(new URL(qq.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  if (p === '/three/build/three.module.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(three); return; }
  const f = path.join(ROOT, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const ENTRY = 'study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&auto=0&title=0&adaptive=0&voices=0&music=0&draw=lazy&quality=' + q;
const STAGES = { town: '&story=0', skiff: '&beat=skiff', spark: '&beat=spark', isle: '&beat=isle', gate: '&beat=gate-open', loom: '&beat=loom', chime: '&beat=chime-done' };
const SPOTS = [
  { name: 'hero-vista', stage: 'town', pose: [.3, -11.2, 0, .2, 6] },
  { name: 'looking-back', stage: 'town', pose: [1, -8.5, Math.PI, .2, 6] },
  { name: 'bell-garden', stage: 'town', pose: [-2, 4, Math.PI, .2, 6] },
  { name: 'courtyard', stage: 'town', pose: [-3, 0, Math.PI / 2, .2, 6] },
  { name: 'skiff-court', stage: 'skiff', at: { mark: 'pilot', dx: .6, dz: 3, toward: 'pilot', pitch: .15 } },
  { name: 'arch-reveal', stage: 'spark', at: { mark: 'arch', toward: [-9.5, 60], pitch: .02, zoom: 5 } },
  { name: 'word-road', stage: 'isle', wait: 'flight-mid' },
  { name: 'blossom-gate', stage: 'gate', at: { mark: 'gate', dz: 3.4, toward: 'gate', pitch: .18 } },
  { name: 'loom-isle', stage: 'loom', wait: 'landed', at: { mark: 'loomLand', toward: 'loomAt', pitch: .18 } },
  { name: 'chime-isle', stage: 'chime', wait: 'landed', at: { mark: 'chimeLand', toward: 'chimeAt', pitch: .18 } },
  { name: 'dusk-ending', stage: 'chime', wait: 'ending' },
  // (not a bench view) the ending's close-up on the Warden's window as he turns (task M2 part 3: 47 fps on the RTX)
  { name: 'ending-window', stage: 'chime', wait: 'ending', endAt: 11.9 },
].filter(s => !only || only.split(',').includes(s.name));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await br.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR });
const result = { quality: q, size, dpr: DPR, root: ROOT, extra, views: {}, errors: [] };
const t0 = Date.now();
for (const stage of [...new Set(SPOTS.map(s => s.stage))]) {
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error' || /painted:|cloud-sea|\[sea\]/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await pg.addInitScript(() => {
    const W = window; W.__vlGpu = 'NVIDIA GeForce RTX 3060 Laptop GPU';
    const P = W.__vlP = { renders: [], targets: new Set() };
    const tname = rt => rt ? `${rt.width}x${rt.height}${rt.samples ? ' ms' + rt.samples : ''}` : 'screen';
    W.__vlRC = (scene, rt) => { P.renders.push(`${scene && scene.isScene ? 'scene' + (scene.background ? '(main)' : '') : 'quad'} -> ${tname(rt)}`); };
    W.__vlST = rt => { if (!P.targets.has(rt)) { P.targets.add(rt); rt.addEventListener?.('dispose', () => P.targets.delete(rt)); } };
    W.__vlPTargets = () => [...P.targets].map(rt => ({ w: rt.width, h: rt.height, samples: rt.samples ?? 0, type: rt.texture?.type ?? 0, format: rt.texture?.format ?? 1023, count: rt.textures?.length ?? 1, depth: !!rt.depthBuffer, depthTex: !!rt.depthTexture, cube: !!rt.isWebGLCubeRenderTarget }));
  });
  await pg.goto(`${base}/?${ENTRY}${STAGES[stage]}${extra}`, { timeout: 600000 });
  await pg.waitForFunction(() => !!window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 600000, polling: 1000 });
  await pg.evaluate(() => window.__arcade.simulate(2));
  for (const spot of SPOTS.filter(s => s.stage === stage)) {
    let reached = true, why = '';
    try {
      await pg.evaluate(async s => {
        const A = window.__arcade, St = window.__vlStory;
        const marks = () => { const m = { ...(St?.bench?.marks ?? {}) }; m.arch = { x: 1.1, y: .13, z: -3.4 }; return m; };
        const zipAt = () => { const p = A.snapshot().position; return { x: p[0], y: p[1], z: p[2] }; };
        const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
        const frozen = () => !!St?.frozen;
        const sim = (ok, secs) => { for (let t = 0; t < secs && !ok(); t += .5) A.simulate(.5); return ok(); };
        const poll = async (ok, ms) => { const t = performance.now(); while (!ok() && performance.now() - t < ms) { A.simulate(.25); await new Promise(r => setTimeout(r, 100)); } return ok(); };
        if (s.wait === 'landed') { const m = marks()[s.at.mark]; await poll(() => !!m && dist(zipAt(), m) < 8, 60000); sim(() => !frozen(), 30); if (!m || dist(zipAt(), m) >= 8) throw new Error('not landed'); }
        if (s.wait === 'flight-mid') { const F = () => window.__vlFlight; if (!await poll(() => !!F()?.active, 60000)) throw new Error('no flight'); sim(() => !F()?.active || (F().state?.next ?? 0) >= 3, 90); if (!F()?.active) throw new Error('flight over'); }
        if (s.wait === 'ending') { const m = marks().chimeLand; await poll(() => !!m && dist(zipAt(), m) < 12, 60000); sim(() => !frozen(), 20); St.bench.ending(); if (s.endAt) sim(() => (window.__vlEnding?.t ?? 0) >= s.endAt, 30); else sim(() => false, 6); if ((St.bench.endingT ?? -1) < 0) throw new Error('no ending'); }
        if (s.pose) { const [x, z, y, p, zm] = s.pose; A.pose(x, z, y, p, zm, y); }
        else if (s.at) { const M = marks(), m = M[s.at.mark]; if (!m) throw new Error('no mark ' + s.at.mark); const x = m.x + (s.at.dx ?? 0), z = m.z + (s.at.dz ?? 0), t = typeof s.at.toward === 'string' ? M[s.at.toward] : { x: s.at.toward[0], z: s.at.toward[1] }; const y = t ? Math.atan2(-(t.x - x), -(t.z - z)) : 0; A.pose(x, z, y, s.at.pitch ?? .2, s.at.zoom ?? 6, y); }
      }, spot);
    } catch (e) { reached = false; why = String(e).slice(0, 200); }
    // (FILL views hold the game's clock from here: on this renderer a frame takes seconds, and the clock runs on)
    const holdIt = (process.env.FILL ?? '').split(',').includes(spot.name);
    await pg.evaluate(h => { window.__arcade.simulate(.5); if (h) window.__arcade.hold(true); window.__arcade.draw(); }, holdIt);
    const m = await pg.evaluate(() => { window.__vlP.renders = []; window.__arcade.draw(); const s = window.__arcade.snapshot(); const by = {}; for (const r of window.__vlP.renders) by[r] = (by[r] ?? 0) + 1;
      return { draws: s.draws, tris: s.triangles, renders: by, targets: window.__vlPTargets(), canvas: [document.querySelector('canvas')?.width, document.querySelector('canvas')?.height], seaSkip: window.__vlSea?.skipping?.() ?? null }; });
    const bpp = (t, f) => ({ 1016: 2, 1015: 4 }[t] ?? 1) * ({ 1028: 1, 1030: 2 }[f] ?? 4);
    const tb = d => { const px = d.w * d.h * (d.cube ? 6 : 1), s = d.samples > 0 ? d.samples : 0; return px * (bpp(d.type, d.format) * Math.max(1, d.count) * (1 + s) + (d.depth ? (s ? 4 * s + (d.depthTex ? 4 : 0) : 4) : 0)); };
    const rtMB = +(m.targets.reduce((a, d) => a + tb(d), 0) / 1048576).toFixed(1);
    const scenes = Object.entries(m.renders).filter(([k]) => k.startsWith('scene')).reduce((n, [, v]) => n + v, 0);
    const quads = Object.entries(m.renders).filter(([k]) => k.startsWith('quad')).map(([k, v]) => ({ k, v }));
    const fullQuads = quads.filter(x => x.k.endsWith(`${m.canvas[0]}x${m.canvas[1]}`) || x.k.endsWith('screen')).reduce((n, x) => n + x.v, 0);
    await pg.screenshot({ path: path.join(out, spot.name + '.png'), timeout: 600000 });
    // FILL=1: fragments each named thing shades in this frame (its own shader, counted by additive blending against the
    // scene's depth), the screen's pixels as the unit: where fill (overdraw) goes, which draws and triangles don't show
    if ((process.env.FILL ?? '').split(',').includes(spot.name)) {
      const fill = await pg.evaluate(() => {
        const post = window.__vlPost, sea = window.__vlSea; let scene = sea?.mesh; while (scene?.parent) scene = scene.parent;
        const r = post?.composer?.renderer, cam = post?.ao?.camera ?? post?.composer?.passes?.[0]?.camera;
        if (!r || !scene || !cam) return null;
        const T = { W: r.domElement.width, H: r.domElement.height };
        const three = Object.getPrototypeOf(post.composer.renderTarget1).constructor;   // WebGLRenderTarget
        const rt = new three(T.W, T.H, { type: 1016, depthBuffer: true });
        const keyOf = o => { const names = []; for (let x = o; x && x !== scene; x = x.parent) if (x.name) names.push(x.name); return names.slice(0, 2).join(' < ') || '(unnamed ' + o.type + ')'; };
        const groups = new Map(); scene.traverseVisible(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return; const k = keyOf(o); (groups.get(k) ?? groups.set(k, []).get(k)).push(o); });
        const prevT = r.getRenderTarget(), mask = cam.layers.mask, ac = r.autoClear;
        const bg = scene.background; scene.background = null;
        r.setRenderTarget(rt); r.autoClear = false; r.clear(true, true, true); r.render(scene, cam);
        const buf = new Uint16Array(T.W * T.H * 4), half = h => { const e = (h >> 10) & 31, m = h & 1023; return e === 0 ? m / 16777216 : e === 31 ? 0 : (1 + m / 1024) * 2 ** (e - 15); };
        const out = [];
        for (const [k, objs] of groups) {
          const saved = objs.map(o => [o, o.material, o.layers.mask]);
          for (const o of objs) {
            const ms = Array.isArray(o.material) ? o.material : [o.material];
            const cm = ms.map(m => { const c = m.clone(); c.transparent = true; c.depthWrite = false; c.blending = 5; c.blendSrc = 201; c.blendDst = 201; c.blendEquation = 100; c.blendSrcAlpha = null; c.blendDstAlpha = null; c.blendEquationAlpha = null;
              const prev = m.onBeforeCompile; c.onBeforeCompile = (sh, rr) => { prev?.call(c, sh, rr); const i = sh.fragmentShader.lastIndexOf('}'); sh.fragmentShader = sh.fragmentShader.slice(0, i) + '\ngl_FragColor = vec4(1.0);\n}'; };
              c.customProgramCacheKey = () => 'vl-fill:' + m.customProgramCacheKey(); return c; });
            o.material = Array.isArray(o.material) ? cm : cm[0]; o.layers.set(30);
          }
          cam.layers.set(30); r.clear(true, false, false); r.render(scene, cam);
          r.readRenderTargetPixels(rt, 0, 0, T.W, T.H, buf);
          let n = 0, px = 0; for (let i = 0; i < buf.length; i += 4) { const v = half(buf[i]); if (v > 0) { n += v; px++; } }
          for (const [o, m, l] of saved) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(x => x.dispose()); o.material = m; o.layers.mask = l; }
          cam.layers.mask = mask;
          out.push({ k, frags: +(n / (T.W * T.H)).toFixed(3), cover: +(px / (T.W * T.H)).toFixed(3), objs: objs.length });
        }
        scene.background = bg; r.autoClear = ac; r.setRenderTarget(prevT); rt.dispose();
        return out.sort((a, b) => b.frags - a.frags).slice(0, 16);
      });
      fs.writeFileSync(path.join(out, spot.name + '-fill.json'), JSON.stringify(fill, null, 1));
      console.log('fill', spot.name, JSON.stringify(fill?.slice(0, 8)));
    }
    // SEAM=1: the same frame (clock held) with the cloud sea skipping hidden pixels and marching them all
    if (process.env.SEAM) {
      // (skip, all, skip again: a difference that is only in the first pair came from something else changing between draws)
      for (const [on, tag] of [[true, '-skip'], [false, '-all'], [true, '-skip2']]) { await pg.evaluate(on => { window.__arcade.hold(true); window.__vlSea?.setSkip?.(on); window.__arcade.draw(); }, on); await pg.screenshot({ path: path.join(out, spot.name + tag + '.png'), timeout: 600000 }); }
      await pg.evaluate(() => { window.__vlSea?.setSkip?.(true); window.__arcade.hold(false); });
    }
    result.views[spot.name] = { reached, why, draws: m.draws, tris: m.tris, sceneRenders: scenes, quadRenders: quads.reduce((n, x) => n + x.v, 0), fullResQuads: fullQuads, renders: m.renders, rtMB, targets: m.targets.length, canvas: m.canvas, seaSkip: m.seaSkip };
    console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', spot.name, reached ? '' : 'NOT REACHED ' + why, `${m.draws} dr, ${scenes} scene + ${quads.reduce((n, x) => n + x.v, 0)} quad renders (${fullQuads} full-res), RT ${rtMB} MB`);
  }
  result.errors.push(...errs.slice(0, 10).map(e => stage + ': ' + e));
  await pg.close();
}
result.secs = (Date.now() - t0) / 1000;
fs.writeFileSync(path.join(out, 'census.json'), JSON.stringify(result, null, 1));
console.log('errors', result.errors.length, result.errors.slice(0, 5).join('\n'));
await br.close(); srv.close();
