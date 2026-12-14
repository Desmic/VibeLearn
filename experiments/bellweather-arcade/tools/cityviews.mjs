// Task C1: the city's four fixed views (look-dev, not a check). Each view at each screen size, morning and dusk, with the
// city switch off and on, with the renderer's counts (triangles, draw calls, geometry and texture memory) for each frame,
// and one labelled sheet per size (rows: views; columns: mood x switch).
//   V1 arriving: behind Zip at the arrival canopy, toward the Conservatory's arch
//   V2 the outlook rail: looking out and down over the lower town
//   V3 the bell garden: back across the court to the skyline
//   V4 high and wide: the court as one district among others (the game's free camera, __arcade.frame)
//   node tools/cityviews.mjs --root out --out DIR [--sizes 1280x720,844x390] [--quality high] [--moods morning,dusk]
//        [--switch off,on] [--views V1,V2,V3,V4] [--label before] [--close foundry,...] (C1b: the hero buildings alone, close)
//        [--beside targets] (C1c: each view beside its target picture, grey-scale pairs and value measures for V2 and V4)
// Writes DIR/<view>-<mood>-<switch>-<WxH>.png, DIR/counts.json and DIR/sheet-<WxH>.jpg (python3 + PIL compose the sheet).
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadGame } from './lib/game.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain' };
const root = arg('root', 'out'), out = arg('out', 'cityviews'), Q = arg('quality', 'high'), label = arg('label', '');
const sizes = arg('sizes', '1280x720,844x390').split(','), moods = arg('moods', 'morning,dusk').split(','), switches = arg('switch', 'off,on').split(',');
fs.mkdirSync(out, { recursive: true });
const { GAME } = await loadGame(root);
// the town in free play (no story) at the chosen tier, with everything a tier draws (the checks' entry turns the sea and
// meadows off for speed: here they stay on)
const entry = GAME.testEntry.replace(/quality=\w+/, 'quality=' + Q).replace(/&sea=0|&grass=0/g, '') + '&title=0&story=0&capture=1&adaptive=0&draw=lazy';

/** the views: `pose` stands Zip and puts the camera behind him (as __arcade.pose: x, z, yaw, pitch, zoom); `frame` holds the
 *  camera at p looking at t (the look-dev free camera) */
export const VIEWS = {
  V1: { what: 'arriving, behind Zip, toward the Conservatory arch', pose: [.2, -7.2, Math.atan2(.2 - -1.2, -7.2 - 4), .14, 4.8] },
  V2: { what: 'the outlook rail, looking out and down (Zip at the rail, the camera over his shoulder)', pose: [2.4, -10.9, 0, .42, 5.2], frame: [[1.2, 3.4, -7.4], [6, -22, -50]] },
  V3: { what: 'from the bell garden back across the court to the skyline', pose: [-2, 4, 0, .16, 6] },
  V4: { what: 'high and wide: the court as one district of the city', frame: [[48, 40, 44], [-4, -8, -34]] },
};
// extra free-camera frames for looking around (--frames "name:px,py,pz,tx,ty,tz;..."): not part of the four views
for (const f of arg('frames', '').split(';').filter(Boolean)) { const [n, v] = f.split(':'), a = v.split(',').map(Number); VIEWS[n] = { what: 'look-around', frame: [a.slice(0, 3), a.slice(3, 6)] }; }
const pick = (arg('views', '') || Object.keys(VIEWS).join(',')).split(',');
// (task C1b) --close foundry,signworks: each hero building alone (the rest of the city hidden) at a clear spot in the air,
// a three-quarter view at 25 m and a detail view at 6 m of its focal feature (window.__vlCity.heroes), at each size and
// mood, with the switch on; written as close-<name>-<34|detail>-<mood>-<WxH>.png and a pair sheet close-<name>-<WxH>.jpg.
// With --close the four views are not taken.
const close = arg('close', '').split(',').filter(Boolean), CLOSE_AT = [0, 90, 0];   // high over the court: sky and cloud behind, nothing in front
// (C2b) --close also takes each piece from its sun side (the sun behind the camera, 25 degrees round) and from its shade side
// (the opposite), the whole piece in frame: close-<name>-<sun|shade>-<mood>-<WxH>.png.
// --measure: after each view and each close shot, an id pass (every opaque surface drawn flat: its class and the cosine
// between its world normal, turned toward the camera, and the sun) written beside the screenshot as <png>.id (raw RGBA,
// header w h); then per frame and class (each generated hero, the Conservatory's walls) the mean sRGB luminance and HSV
// saturation of its sun-facing pixels (cosine > .35) and its away-facing pixels (cosine < -.1), and their ratio; for each
// hero the same of its neutral render (--neutral DIR: <name>-v0..3.png on a flat grey); DIR/measure.json and a sheet per
// hero, neutral | sun side | shade side: DIR/hero-<name>-<WxH>.jpg.
const measure = process.argv.includes('--measure'), HERO_IDS = ['foundry', 'market', 'courier', 'signworks', 'homestack'];
const idPass = async (pg, file) => {
  const r = await pg.evaluate(heroIds => {
    const D = window.__vlDebug, R = D.renderer, sc = D.scene, cam = window.__vlCity?.camera ?? D.camera, T3 = D.THREE;
    const L = D.sun.position.clone().sub(D.sun.target.position).normalize();
    const mat = new T3.ShaderMaterial({ uniforms: { cls: { value: 0 }, L: { value: L } }, side: T3.DoubleSide,
      vertexShader: `varying vec3 vN; void main(){ vec3 n = normal, p = position;
        #ifdef USE_INSTANCING
        n = mat3(instanceMatrix) * n; p = (instanceMatrix * vec4(p, 1.)).xyz;
        #endif
        vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform float cls; uniform vec3 L; varying vec3 vN; void main(){ float l = length(vN); vec3 n = l > 1e-3 ? vN / l : vec3(0.);
        if (!gl_FrontFacing) n = -n; gl_FragColor = vec4(cls / 255., dot(n, L) * .5 + .5, l > 1e-3 ? 1. : 0., 1.); }` });
    const clsOf = name => { if (/^city_street_/.test(name ?? '')) return 20; if (/^city_gen_(isle|town)/.test(name ?? '')) return 21;
      const g = /^city_gen_(\w+)/.exec(name ?? ''); if (g) return 10 + heroIds.indexOf(g[1]) + 1;
      if (/^Atelier Porcelain/.test(name ?? '')) return 2; if (/^Atelier/.test(name ?? '')) return 3; if (/^city_/.test(name ?? '')) return 4; return 1; };
    const hidden = [], hooks = [];
    sc.traverse(o => {
      if (!o.visible) return;
      const ms = [].concat(o.material ?? []);
      if (o.isSprite || o.isPoints || o.isLine || (o.isMesh && ms.length && ms.every(m => m.transparent || m.depthWrite === false || m.visible === false || m.colorWrite === false))) { hidden.push(o); o.visible = false; return; }
      if (!o.isMesh) return;
      hooks.push([o, o.onBeforeRender]);
      o.onBeforeRender = (rr, s, c, g, m, grp) => { const mm = Array.isArray(o.material) ? o.material[grp?.materialIndex ?? 0] : o.material; mat.uniforms.cls.value = clsOf(mm?.name); mat.uniformsNeedUpdate = true; };
    });
    const size = R.getDrawingBufferSize(new T3.Vector2()), rt = new T3.WebGLRenderTarget(size.x, size.y);
    const bg = sc.background, cc = R.getClearColor(new T3.Color()), ca = R.getClearAlpha(), prevRT = R.getRenderTarget();
    sc.background = null; sc.overrideMaterial = mat; R.setClearColor(0x000000, 1); R.setRenderTarget(rt); R.clear(); R.render(sc, cam);
    const px = new Uint8Array(size.x * size.y * 4); R.readRenderTargetPixels(rt, 0, 0, size.x, size.y, px);
    sc.overrideMaterial = null; sc.background = bg; R.setRenderTarget(prevRT); R.setClearColor(cc, ca); rt.dispose(); mat.dispose();
    for (const o of hidden) o.visible = true; for (const [o, f] of hooks) o.onBeforeRender = f;
    let s = ''; for (let i = 0; i < px.length; i += 8192) s += String.fromCharCode.apply(null, px.subarray(i, i + 8192));
    return { w: size.x, h: size.y, b64: btoa(s) };
  }, HERO_IDS);
  const head = Buffer.alloc(8); head.writeUInt32LE(r.w, 0); head.writeUInt32LE(r.h, 4);
  fs.writeFileSync(file + '.id', Buffer.concat([head, Buffer.from(r.b64, 'base64')]));
};

// (C3) --bands: after each view a distance pass (every opaque surface drawn as its distance from the camera, decimetres in
// two bytes; nothing drawn: 0, the sky and the cloud sea) written beside the screenshot as <png>.dist (raw RGBA, header w h);
// then per frame three depth bands (BANDS: near, middle, far; far takes the sky and the sea) with each band's mean sRGB
// luminance, HSV saturation, hue (the circular mean weighted by saturation, degrees) and, in the middle band, the contrast
// (the luminance's standard deviation and its 5-95% spread); the targets the same with hand-drawn band masks (TARGET_BANDS,
// the frame as 0..1 from the top left): DIR/bands.json and DIR/bands-<WxH>.jpg (each frame, its bands tinted, beside its target).
const bands = process.argv.includes('--bands');
export const BANDS = { V1: [12, 60], V2: [25, 180], V3: [14, 70], V4: [100, 230] };
const distPass = async (pg, file) => {
  const r = await pg.evaluate(() => {
    const D = window.__vlDebug, R = D.renderer, sc = D.scene, cam = window.__vlCity?.camera ?? D.camera, T3 = D.THREE;
    const mat = new T3.ShaderMaterial({ side: T3.DoubleSide,
      vertexShader: `varying vec3 vW; void main(){ vec3 p = position;
        #ifdef USE_INSTANCING
        p = (instanceMatrix * vec4(p, 1.)).xyz;
        #endif
        vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vW; void main(){ float d = min(length(vW - cameraPosition) * 10., 65535.); float hi = floor(d / 256.);
        gl_FragColor = vec4(hi / 255., (d - hi * 256.) / 255., 1., 1.); }` });
    const hidden = [];
    sc.traverse(o => { if (!o.visible) return; const ms = [].concat(o.material ?? []);
      if (o.isSprite || o.isPoints || o.isLine || (o.isMesh && ms.length && ms.every(m => m.transparent || m.depthWrite === false || m.visible === false || m.colorWrite === false))) { hidden.push(o); o.visible = false; } });
    const size = R.getDrawingBufferSize(new T3.Vector2()), rt = new T3.WebGLRenderTarget(size.x, size.y);
    const bg = sc.background, cc = R.getClearColor(new T3.Color()), ca = R.getClearAlpha(), prevRT = R.getRenderTarget();
    sc.background = null; sc.overrideMaterial = mat; R.setClearColor(0x000000, 0); R.setRenderTarget(rt); R.clear(); R.render(sc, cam);
    const px = new Uint8Array(size.x * size.y * 4); R.readRenderTargetPixels(rt, 0, 0, size.x, size.y, px);
    sc.overrideMaterial = null; sc.background = bg; R.setRenderTarget(prevRT); R.setClearColor(cc, ca); rt.dispose(); mat.dispose();
    for (const o of hidden) o.visible = true;
    let s = ''; for (let i = 0; i < px.length; i += 8192) s += String.fromCharCode.apply(null, px.subarray(i, i + 8192));
    return { w: size.x, h: size.y, b64: btoa(s) };
  });
  const head = Buffer.alloc(8); head.writeUInt32LE(r.w, 0); head.writeUInt32LE(r.h, 4);
  fs.writeFileSync(file + '.dist', Buffer.concat([head, Buffer.from(r.b64, 'base64')]));
};

const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
// --gpu: the machine's real graphics card through installed Chrome (Desmic's RTX), headless unless --headed; without it the software renderer
const GPU = process.argv.includes('--gpu');
const b = GPU
  ? await chromium.launch({ channel: 'chrome', headless: !process.argv.includes('--headed'), args: ['--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] })
  : await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const results = [];
for (const size of sizes) {
  const [w, h] = size.split('x').map(Number);
  for (const mood of moods) for (const sw of switches) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); const errs = [], logs = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { const t = m.text(); if (m.type() === 'error') errs.push(t); if (/^\[(kit|city)\]/.test(t)) logs.push(t); });
    const url = `${base}/?${entry}&mood=${mood}${sw === 'on' ? '&city=1' : ''}${arg('extra', '')}`;
    const t0 = Date.now();
    await pg.goto(url, { timeout: 240000 });
    await pg.waitForFunction(() => window.__arcade && window.__vlDebug && document.getElementById('loading')?.hidden, null, { timeout: 300000 });
    // wait for the court's kit and (switch on) the city to be dressed, not for a timer
    for (let i = 0; i < 240 && !(logs.some(l => l.startsWith('[kit] court dressed')) && (sw !== 'on' || logs.some(l => l.startsWith('[city] ready')))); i++) await pg.waitForTimeout(500);
    const loadS = (Date.now() - t0) / 1000;
    if (GPU) { // which card drew it, and the frame time over 3 s of the page's own frames
      const gpu = await pg.evaluate(async () => { const c = document.createElement('canvas').getContext('webgl2'); const e = c?.getExtension('WEBGL_debug_renderer_info'); const card = e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown';
        const ms = await new Promise(done => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 3000 ? requestAnimationFrame(f) : done((performance.now() - t) / n); }; requestAnimationFrame(f); }); return { card, ms: +ms.toFixed(2) }; });
      console.log('gpu', size, mood, sw, JSON.stringify(gpu), 'load', loadS.toFixed(1) + ' s'); }
    await pg.evaluate(() => window.__arcade.simulate(2));
    await pg.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.joystick,.stick,.pause-btn,.menu-btn,#route{visibility:hidden!important}' });
    // --eval "<js expression>": print what it gives once the views' page is ready (looking around, not part of the views)
    if (arg('eval', '')) console.log('eval', JSON.stringify(await pg.evaluate(arg('eval', ''))).slice(0, 4000));
    for (const name of sw === 'on' ? close : []) {
      // (C1c) a name that is a piece (city-isle-m1-a) is looked at the same way, its focal point the middle of its box
      const hero = await pg.evaluate(n => window.__vlCity.heroes?.[n] ?? (n.startsWith('city-') ? { piece: n, focal: null } : null), name); if (!hero) { console.log('close: no hero', name); continue; }
      const box = await pg.evaluate(([p, at, parts]) => window.__vlCity.alone(p, at, 0, true, parts), [hero.piece, CLOSE_AT, hero.parts ?? null]);
      const c = [(box.min[0] + box.max[0]) / 2, box.min[1] + (box.max[1] - box.min[1]) * .42, (box.min[2] + box.max[2]) / 2];
      const a34 = 35 * Math.PI / 180, far = hero.focal ? 25 : Math.max(25, (box.max[1] - box.min[1]) * 1.25);
      const f = hero.focal ? hero.focal.map((x, i) => x + CLOSE_AT[i]) : [c[0], box.max[1] - (box.max[1] - box.min[1]) * .3, c[2]];
      // (a piece: from a little above its top, as the wide target looks at the isles, and a closer look at its wall and rock)
      const shots = hero.focal ? { '34': [[c[0] + Math.sin(a34) * far, c[1] + 4, c[2] + Math.cos(a34) * far], c], detail: [[f[0] + Math.sin(.35) * 6, f[1] + 1.2, f[2] + Math.cos(.35) * 6], f] }
        : { '34': [[c[0] + Math.sin(a34) * far, box.max[1] + far * .15, c[2] + Math.cos(a34) * far], c], detail: [[f[0] + Math.sin(.6) * far * .45, f[1] - far * .05, f[2] + Math.cos(.6) * far * .45], f] };
      // (C2b) the sun side and the shade side: the whole piece at a distance that holds its height, a little above its middle
      { const sa = await pg.evaluate(() => { const s = window.__vlDebug.sun, d = s.position.clone().sub(s.target.position); return Math.atan2(d.x, d.z); });
        const hgt = box.max[1] - box.min[1], cm = [c[0], box.min[1] + hgt * .5, c[2]], d = Math.max(25, hgt * 1.6);
        for (const [k, a] of [['sun', sa + .44], ['shade', sa + Math.PI + .44]]) shots[k] = [[cm[0] + Math.sin(a) * d, cm[1] + d * .18, cm[2] + Math.cos(a) * d], cm]; }
      for (const [k, [p, t]] of Object.entries(shots)) {
        await pg.evaluate(([p, t]) => window.__arcade.frame(p, t), [p, t]); await pg.waitForTimeout(300);
        const info = await pg.evaluate(() => { const r = window.__vlDebug.renderer; window.__arcade.draw(); return { tris: r.info.render.triangles, calls: r.info.render.calls }; });
        const file = `${out}/close-${name}-${k}-${mood}-${w}x${h}.png`; await pg.screenshot({ path: file });
        if (measure) await idPass(pg, file);
        console.log(JSON.stringify({ close: name, shot: k, mood, size, ...info, box }));
      }
      await pg.evaluate(() => window.__vlCity.alone(null));
    }
    // (C1b) --beside "signworks:x,y,z,yaw": that hero alone (the rest of the city hidden) at a spot beside the court, for
    // the frames (--frames) that put it beside the Conservatory
    if (arg('beside', '').includes(':') && sw === 'on') { const [n, v] = arg('beside', '').split(':'), q = v.split(',').map(Number);
      console.log('beside', JSON.stringify(await pg.evaluate(([n, q]) => { const h = window.__vlCity.heroes[n]; return window.__vlCity.alone(h.piece, q.slice(0, 3), q[3] ?? 0, true, h.parts ?? null); }, [n, q]))); }
    for (const v of close.length ? [] : pick) {
      const V = VIEWS[v];
      await pg.evaluate(() => window.__arcade.frame(null));
      if (V.pose) await pg.evaluate(p => window.__arcade.pose(p[0], p[1], p[2], p[3], p[4], p[2] + Math.PI), V.pose);
      await pg.evaluate(() => window.__arcade.simulate(1));
      if (V.frame) await pg.evaluate(f => window.__arcade.frame(f[0], f[1]), V.frame);
      await pg.waitForTimeout(400);
      const info = await pg.evaluate(() => {
        const A = window.__arcade, r = window.__vlDebug.renderer; A.draw(); const i = r.info;
        const o = { tris: i.render.triangles, calls: i.render.calls, programs: i.programs?.length ?? null, geometries: i.memory.geometries, textures: i.memory.textures };
        // memory by walking the scene: unique geometries' attribute and index bytes, unique textures at 4 bytes a texel
        // plus a third for mips (an estimate of what is uploaded); and the city's own share
        const sc = window.__vlDebug.scene;
        const gs = new Set(), ts = new Set(), cg = new Set(), ct = new Set();
        const texOf = m => Object.values(m ?? {}).filter(x => x && x.isTexture);
        sc?.traverse(x => { if (!x.geometry) return; let city = false; for (let q = x; q; q = q.parent) if (q.userData?.city) { city = true; break; }
          gs.add(x.geometry); if (city) cg.add(x.geometry);
          for (const m of [].concat(x.material ?? [])) for (const t of texOf(m)) { ts.add(t); if (city) ct.add(t); } });
        const gb = set => { let n = 0; for (const g of set) { for (const a of Object.values(g.attributes)) n += a.array.byteLength; if (g.index) n += g.index.array.byteLength; } return n; };
        const tb = set => { let n = 0; for (const t of set) { const im = t.image; const W = im?.width ?? im?.videoWidth ?? 0, H = im?.height ?? im?.videoHeight ?? 0; n += W * H * 4 * (t.generateMipmaps !== false ? 4 / 3 : 1); } return n; };
        o.geomMB = +(gb(gs) / 1e6).toFixed(2); o.texMB = +(tb(ts) / 1e6).toFixed(2); o.cityGeomMB = +(gb(cg) / 1e6).toFixed(2); o.cityTexMB = +(tb(ct) / 1e6).toFixed(2);
        o.city = window.__vlCity?.stats ?? null;
        // (C1c) the city's triangles in this frame by district (meshes whose bounds the camera's frustum touches), for the budget
        { const c = window.__vlCity?.camera, by = {};
          const T3 = window.__vlCity?.THREE; if (c && T3) { const fr = new T3.Frustum().setFromProjectionMatrix(new T3.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
            window.__vlCity.root.traverse(x => { if (!x.isMesh || !x.visible || !x.geometry) return; if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere();
              const s = x.geometry.boundingSphere.clone().applyMatrix4(x.matrixWorld); if (x.frustumCulled !== false && !fr.intersectsSphere(s)) return;
              const n = (x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count) / 3 * (x.isInstancedMesh ? x.count : 1);
              const d = (x.name.split(':')[1] ?? x.name); by[d] = (by[d] ?? 0) + Math.round(n); }); o.cityByDistrict = by; } }
        return o;
      });
      // (C1b) --probe "x,y,z;...": where world points fall in this view (screen fractions 0..1 from the top left; behind: null)
      if (arg('probe', '')) console.log('probe', v, JSON.stringify(await pg.evaluate(ps => { const c = window.__vlCity?.camera; if (!c) return null; c.updateMatrixWorld();
        return ps.map(p => { const V = { x: p[0], y: p[1], z: p[2] }; const e = c.matrixWorldInverse.elements, q = c.projectionMatrix.elements;
          const x = e[0] * V.x + e[4] * V.y + e[8] * V.z + e[12], y = e[1] * V.x + e[5] * V.y + e[9] * V.z + e[13], z = e[2] * V.x + e[6] * V.y + e[10] * V.z + e[14];
          const cx = q[0] * x + q[4] * y + q[8] * z + q[12], cy = q[1] * x + q[5] * y + q[9] * z + q[13], cw = q[3] * x + q[7] * y + q[11] * z + q[15];
          return cw <= 0 ? null : [+((cx / cw + 1) / 2).toFixed(3), +((1 - cy / cw) / 2).toFixed(3)]; }); }, arg('probe', '').split(';').map(t => t.split(',').map(Number)))));
      const file = `${out}/${v}-${mood}-${sw}-${w}x${h}.png`; await pg.screenshot({ path: file });
      if (measure) await idPass(pg, file);
      if (bands) await distPass(pg, file);
      const row = { view: v, mood, switch: sw, size, loadS, ...info }; results.push(row); console.log(JSON.stringify(row));
    }
    if (errs.length) console.log('errors', JSON.stringify(errs.slice(0, 4)));
    console.log('logs', JSON.stringify(logs.filter(l => /city|court dressed/.test(l)).map(l => l.slice(0, 160))));
    await pg.close();
  }
}
if (results.length) fs.writeFileSync(`${out}/counts.json`, JSON.stringify(results, null, 1));
await b.close(); srv.close();
// the sheets: rows are views, columns mood x switch, each cell labelled; written as JPG (cells 640 px wide)
const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
out, label = sys.argv[1], sys.argv[2]
rows = json.load(open(out + '/counts.json'))
sizes = sorted(set(r['size'] for r in rows), key=lambda s: -int(s.split('x')[0]))
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception: font = ImageFont.load_default()
for size in sizes:
    rs = [r for r in rows if r['size'] == size]
    views = list(dict.fromkeys(r['view'] for r in rs)); cols = list(dict.fromkeys((r['mood'], r['switch']) for r in rs))
    w, h = map(int, size.split('x')); cw = 640; ch = round(h * cw / w); top = 30
    sheet = Image.new('RGB', (cw * len(cols), top + (ch + 24) * len(views)), (24, 22, 30)); d = ImageDraw.Draw(sheet)
    d.text((8, 6), f'cityviews {label} {size}  columns: ' + '  |  '.join(f'{m} city={s}' for m, s in cols), fill=(255, 255, 255), font=font)
    for i, v in enumerate(views):
        for j, (m, s) in enumerate(cols):
            r = next((x for x in rs if x['view'] == v and x['mood'] == m and x['switch'] == s), None)
            if not r: continue
            im = Image.open(f"{out}/{v}-{m}-{s}-{size}.png").convert('RGB').resize((cw, ch), Image.LANCZOS)
            y = top + i * (ch + 24); sheet.paste(im, (j * cw, y + 24))
            d.text((j * cw + 6, y + 3), f"{v} {m} city={s}  {r['tris']:,} tris  {r['calls']} draws", fill=(255, 230, 160), font=font)
    sheet.save(f'{out}/sheet-{size}.jpg', quality=88)
    small = sheet.copy(); small.thumbnail((1800, 100000)); small.save(f'{out}/sheet-{size}-view.jpg', quality=85)
    print('sheet', f'{out}/sheet-{size}.jpg', sheet.size)
`;
if (results.length) try { console.log(execFileSync('python3', ['-c', py, out, label]).toString().trim()); } catch (e) { console.log('sheet failed', String(e).slice(0, 300)); }
// (C1b) the close pairs: three-quarter and detail side by side, moods as rows
const pyClose = `
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
out, names, sizes, moods = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(','), sys.argv[4].split(',')
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception: font = ImageFont.load_default()
for n in names:
    for size in sizes:
        w, h = map(int, size.split('x')); cw = 880; ch = round(h * cw / w)
        ms = [m for m in moods if os.path.exists(f'{out}/close-{n}-34-{m}-{size}.png')]
        if not ms: continue
        ks = [k for k in ('34', 'detail', 'sun', 'shade') if os.path.exists(f'{out}/close-{n}-{k}-{ms[0]}-{size}.png')]
        sheet = Image.new('RGB', (cw * len(ks), (ch + 24) * len(ms)), (24, 22, 30)); d = ImageDraw.Draw(sheet)
        for i, m in enumerate(ms):
            for j, k in enumerate(ks):
                im = Image.open(f'{out}/close-{n}-{k}-{m}-{size}.png').convert('RGB').resize((cw, ch), Image.LANCZOS)
                sheet.paste(im, (j * cw, i * (ch + 24) + 24)); d.text((j * cw + 6, i * (ch + 24) + 3), f'{n} {k} {m} {size}', fill=(255, 230, 160), font=font)
        sheet.save(f'{out}/close-{n}-{size}.jpg', quality=88); print('close sheet', f'{out}/close-{n}-{size}.jpg', sheet.size)
`;
if (close.length) try { console.log(execFileSync('python3', ['-c', pyClose, out, close.join(','), sizes.join(','), moods.join(',')]).toString().trim()); } catch (e) { console.log('close sheet failed', String(e).slice(0, 300)); }
// (C1c) --beside targets: each view (morning, switch on) beside its target picture (authoring/concepts/out/2x-city-*), per
// size: DIR/targets-<WxH>.jpg; and for V2 and V4 a grey-scale pair with each frame's value groups (the share of pixels in
// the dark, mid and light thirds of value) and its quiet share (16 px blocks, of a 640 px wide copy blurred a little, whose
// value spread is under 4%: sky, plain wall, still cloud), the same measures for the target: DIR/grey-<WxH>.jpg, values.json.
const pyBeside = `
import sys, json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageStat
out, sizes, cdir = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
tg = {'V1': '22-city-arrival', 'V3': '22-city-arrival', 'V2': '23-city-outlook', 'V4': '24-city-wide'}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
def measure(im):
    g = im.convert('L').resize((640, round(im.height * 640 / im.width)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    h = g.histogram(); n = sum(h)
    thirds = [round(100 * sum(h[a:b]) / n, 1) for a, b in ((0, 85), (85, 170), (170, 256))]
    q = t = 0
    for y in range(0, g.height - 15, 16):
        for x in range(0, g.width - 15, 16):
            t += 1; q += ImageStat.Stat(g.crop((x, y, x + 16, y + 16))).stddev[0] < 10.2
    return {'dark_mid_light': thirds, 'quiet': round(100 * q / t, 1), 'mean': round(ImageStat.Stat(g).mean[0], 1)}
vals = {}
for size in sizes:
    W = 880; rows = []; grey = []
    for v, t in tg.items():
        f = f'{out}/{v}-morning-on-{size}.png'
        if not os.path.exists(f): continue
        tp = [x for x in sorted(os.listdir(cdir)) if x.startswith(t) and x.endswith('.jpg')][0]
        a = Image.open(f).convert('RGB'); b = Image.open(os.path.join(cdir, tp)).convert('RGB')
        H = round(a.height * W / a.width); a = a.resize((W, H), Image.LANCZOS); b = b.resize((round(b.width * H / b.height), H), Image.LANCZOS)
        r = Image.new('RGB', (W + b.width, H + 26), (24, 22, 30)); r.paste(a, (0, 26)); r.paste(b, (W, 26))
        ma, mb = measure(a), measure(b); vals[f'{v}-{size}'] = {'frame': ma, 'target': mb}
        ImageDraw.Draw(r).text((6, 3), f'{v} (morning, city on, {size}) quiet {ma["quiet"]}%  |  target {tp[:16]} quiet {mb["quiet"]}%', fill=(255, 230, 160), font=font); rows.append(r)
        if v in ('V2', 'V4'):
            gr = Image.new('RGB', r.size, (24, 22, 30)); gr.paste(a.convert('L').convert('RGB'), (0, 26)); gr.paste(b.convert('L').convert('RGB'), (W, 26))
            ImageDraw.Draw(gr).text((6, 3), f'{v} grey: dark/mid/light {ma["dark_mid_light"]} quiet {ma["quiet"]}%  |  target {mb["dark_mid_light"]} quiet {mb["quiet"]}%', fill=(255, 230, 160), font=font); grey.append(gr)
    for name, rs in (('targets', rows), ('grey', grey)):
        if not rs: continue
        o = Image.new('RGB', (max(r.width for r in rs), sum(r.height for r in rs)), (24, 22, 30)); y = 0
        for r in rs: o.paste(r, (0, y)); y += r.height
        o.thumbnail((1800, 4000)); o.save(f'{out}/{name}-{size}.jpg', quality=86); print(name, f'{out}/{name}-{size}.jpg', o.size)
json.dump(vals, open(f'{out}/values.json', 'w'), indent=1); print('values', json.dumps(vals))
`;
if (arg('beside', '') === 'targets' && results.length) try { console.log(execFileSync('python3', ['-c', pyBeside, out, sizes.join(','), path.resolve('authoring/concepts/out')]).toString().trim()); } catch (e) { console.log('beside sheet failed', String(e).slice(0, 300)); }
// (C2b) --measure: per frame with an id pass, per class, the sun-facing and away-facing pixels' mean luminance (sRGB, Rec.709
// weights) and saturation (HSV), eroded a pixel so edges blended with what is behind do not count; each hero's neutral render
// (--neutral DIR) the same over all its pixels (four views); and a sheet per hero: neutral | sun side | shade side.
const pyMeasure = `
import sys, os, json, glob, struct
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
out, neutral = sys.argv[1], sys.argv[2]
HEROES = ['foundry', 'market', 'courier', 'signworks', 'homestack']
CLS = {**{10 + i + 1: h for i, h in enumerate(HEROES)}, 2: 'conservatory-wall', 20: 'streets', 21: 'gen-isles', 4: 'city-other'}
def lumsat(rgb):
    f = rgb.astype(np.float32) / 255.; lum = f @ np.array([.2126, .7152, .0722], np.float32)
    mx, mn = f.max(1), f.min(1); sat = np.where(mx > 1e-4, (mx - mn) / np.maximum(mx, 1e-4), 0)
    return lum, sat
def stats(rgb, m):
    n = int(m.sum())
    if n < 40: return None
    l, s = lumsat(rgb[m]); return {'n': n, 'lum': round(float(l.mean()), 3), 'sat': round(float(s.mean()), 3)}
res = {'frames': {}, 'neutral': {}}
for f in sorted(glob.glob(out + '/*.png.id')):
    png = f[:-3]; raw = open(f, 'rb').read(); w, h = struct.unpack('<II', raw[:8])
    idb = np.frombuffer(raw[8:], np.uint8).reshape(h, w, 4)[::-1]
    im = np.asarray(Image.open(png).convert('RGB'))
    if im.shape[:2] != (h, w): im = np.asarray(Image.open(png).convert('RGB').resize((w, h), Image.NEAREST))
    cls, nl, ok = idb[..., 0], idb[..., 1].astype(np.float32) / 255. * 2 - 1, idb[..., 2] > 127
    fr = {}
    for c, name in CLS.items():
        m = cls == c
        if m.sum() < 40: continue
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 127
        sun, shade = stats(im, m & ok & (nl > .35)), stats(im, m & ok & (nl < -.1))
        e = {'all': stats(im, m), 'sun': sun, 'shade': shade}
        if sun and shade: e['ratio'] = round(sun['lum'] / max(shade['lum'], 1e-3), 2)
        fr[name] = e
    # (C4) the five heroes together, beside the streets: all their pixels (for B's .05 rule)
    hm = (cls >= 11) & (cls <= 15)
    if hm.sum() >= 40:
        hm = np.asarray(Image.fromarray((hm * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 127
        fr['heroes-all'] = {'all': stats(im, hm)}
    res['frames'][os.path.basename(png)] = fr
    print('measure', os.path.basename(png), ' '.join(f"{k} {v['all']['lum']}/{v['all']['sat']} n{v['all']['n']}" for k, v in fr.items() if v.get('all') and k in ('streets', 'heroes-all', 'gen-isles', 'city-other')))
for hname in HEROES:
    ls, ss, n = [], [], 0
    for p in sorted(glob.glob(f'{neutral}/{hname}-v[0-3].png')):
        a = np.asarray(Image.open(p).convert('RGB')).astype(np.int16); bg = a[3, 3]
        m = np.abs(a - bg).max(2) > 14
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 127
        l, s = lumsat(a[m].astype(np.uint8)); ls.append(l); ss.append(s)
    if ls: l, s = np.concatenate(ls), np.concatenate(ss); res['neutral'][hname] = {'n': int(l.size), 'lum': round(float(l.mean()), 3), 'sat': round(float(s.mean()), 3)}
json.dump(res, open(out + '/measure.json', 'w'), indent=1)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: font = ImageFont.load_default()
for hname in HEROES:
    for sunf in sorted(glob.glob(f'{out}/close-{hname}-sun-*.png')):
        tail = sunf.split(f'close-{hname}-sun-')[1]; shf = f'{out}/close-{hname}-shade-{tail}'
        if not os.path.exists(shf): continue
        H = 540; cells, labels = [], []
        nv = f'{neutral}/{hname}-v0.png'
        if os.path.exists(nv): cells.append(Image.open(nv).convert('RGB')); N = res['neutral'].get(hname, {}); labels.append(f"neutral render  lum {N.get('lum')} sat {N.get('sat')}")
        for k, p in (('sun side', sunf), ('shade side', shf)):
            e = res['frames'].get(os.path.basename(p), {}).get(hname, {}); a = e.get('all') or {}; s = e.get('sun') or {}; d = e.get('shade') or {}
            cells.append(Image.open(p).convert('RGB')); labels.append(f"{k}: all {a.get('lum')}/{a.get('sat')}  sun-facing {s.get('lum')}/{s.get('sat')}  away {d.get('lum')}/{d.get('sat')}")
        cells = [c.resize((round(c.width * H / c.height), H), Image.LANCZOS) for c in cells]
        sheet = Image.new('RGB', (sum(c.width for c in cells), H + 26), (24, 22, 30)); dr = ImageDraw.Draw(sheet); x = 0
        for c, t in zip(cells, labels): sheet.paste(c, (x, 26)); dr.text((x + 6, 5), t, fill=(255, 230, 160), font=font); x += c.width
        sheet.save(f'{out}/hero-{hname}-{tail[:-4]}.jpg', quality=88); print('hero sheet', f'{out}/hero-{hname}-{tail[:-4]}.jpg')
print('measure', out + '/measure.json')
`;
if (measure) try { console.log(execFileSync('python3', ['-c', pyMeasure, out, arg('neutral', '')]).toString().trim()); } catch (e) { console.log('measure failed', String(e).slice(0, 600)); }
// (C3) --bands: the depth bands' measures (see distPass) for every frame with a distance pass and for the targets
const pyBands = `
import sys, os, glob, json, struct
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFont
out, cdir, bandsj = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
TG = {'V2': '23-city-outlook', 'V4': '24-city-wide', 'V1': '22-city-arrival', 'V3': '22-city-arrival'}
# the targets' bands, drawn by hand on the pictures (x, y as 0..1 from the top left); what no near or middle shape covers is far
TB = {
 '23-city-outlook': {'near': [[(0,.74),(1,.74),(1,1),(0,1)], [(.91,0),(1,0),(1,.74),(.91,.74)]],
                     'middle': [[(.30,.74),(.36,.50),(.44,.38),(.52,.30),(.62,.27),(.75,.12),(.91,.12),(.91,.74)], [(0,.53),(.19,.53),(.24,.74),(0,.74)], [(.19,.56),(.45,.55),(.45,.63),(.19,.69)]]},
 '24-city-wide': {'near': [[(0,.3),(.08,.12),(.25,.03),(.47,.05),(.6,.4),(.58,.62),(.5,.8),(.45,1),(0,1)]],
                  'middle': [[(.58,.22),(.8,.22),(.8,.68),(.58,.68)], [(.74,.38),(.97,.38),(.97,.95),(.74,.95)], [(.45,.14),(.6,.14),(.6,.42),(.45,.42)]]},
}
def hsv(f):
    mx, mn = f.max(-1), f.min(-1); d = mx - mn; s = np.where(mx > 1e-4, d / np.maximum(mx, 1e-4), 0)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]; dd = np.maximum(d, 1e-6)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    return np.where(d > 1e-4, h, 0), s
def meas(rgb, m):
    n = int(m.sum())
    if n < 50: return None
    f = rgb[m].astype(np.float32) / 255.; lum = f @ np.array([.2126, .7152, .0722], np.float32); h, s = hsv(f)
    a = np.deg2rad(h); hx, hy = (np.cos(a) * s).sum(), (np.sin(a) * s).sum()
    return {'share': None, 'lum': round(float(lum.mean()), 3), 'sat': round(float(s.mean()), 3), 'hue': round(float(np.rad2deg(np.arctan2(hy, hx)) % 360), 1),
            'lumSd': round(float(lum.std()), 3), 'lum5_95': round(float(np.percentile(lum, 95) - np.percentile(lum, 5)), 3), 'n': n,
            'clip': round(float((lum > .92).mean()), 4)}
# (C4) lit points: connected blobs (2 px and more) of warm lit pixels (sRGB luminance over .6, saturation over .3, hue 15-65:
# lamp gold, lit windows) in mask m, counted at the frame's own size scaled to 1920 wide (a blob's area by (1920 / w)^2)
def lit(rgb, m):
    f = rgb.astype(np.float32) / 255.; lum = f @ np.array([.2126, .7152, .0722], np.float32); h, s = hsv(f)
    L = m & (lum > .6) & (s > .3) & (h >= 15) & (h <= 65)
    lab, n = ndimage.label(L); sizes = np.bincount(lab.ravel())[1:] if n else np.array([])
    return {'count': int((sizes >= 2).sum()), 'share': round(float(L.mean()), 4)}
def poly_mask(w, h, polys):
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
    for p in polys: d.polygon([(x * w, y * h) for x, y in p], fill=255)
    return np.asarray(im) > 127
res = {'frames': {}, 'targets': {}}
COL = {'near': (255, 90, 60), 'middle': (60, 220, 120), 'far': (80, 120, 255)}
def tinted(rgb, masks):
    o = rgb.astype(np.float32).copy()
    for k, m in masks.items(): o[m] = o[m] * .6 + np.array(COL[k], np.float32) * .4
    return Image.fromarray(o.clip(0, 255).astype(np.uint8))
for t, polys in TB.items():
    tp = [x for x in sorted(os.listdir(cdir)) if x.startswith(t) and x.endswith('.jpg')][0]
    rgb = np.asarray(Image.open(os.path.join(cdir, tp)).convert('RGB')); h, w = rgb.shape[:2]
    near = poly_mask(w, h, polys['near']); mid = poly_mask(w, h, polys['middle']) & ~near; far = ~near & ~mid
    ms = {'near': near, 'middle': mid, 'far': far}; e = {}
    for k, m in ms.items(): e[k] = meas(rgb, m); e[k] and e[k].update(share=round(float(m.mean()), 3))
    e['lit'] = lit(rgb, near | mid)
    res['targets'][t] = e; tinted(rgb, ms).save(f'{out}/bands-target-{t}.jpg', quality=85)
for f in sorted(glob.glob(out + '/*.png.dist')):
    png = f[:-5]; v = os.path.basename(png).split('-')[0]; nb = bandsj.get(v)
    if not nb: continue
    raw = open(f, 'rb').read(); w, h = struct.unpack('<II', raw[:8]); px = np.frombuffer(raw[8:], np.uint8).reshape(h, w, 4)[::-1]
    dist = (px[..., 0].astype(np.float32) * 256 + px[..., 1]) / 10.; geo = px[..., 2] > 127
    rgb = np.asarray(Image.open(png).convert('RGB'))
    if rgb.shape[:2] != (h, w): rgb = np.asarray(Image.open(png).convert('RGB').resize((w, h), Image.NEAREST))
    near = geo & (dist < nb[0]); mid = geo & (dist >= nb[0]) & (dist < nb[1]); far = ~near & ~mid
    ms = {'near': near, 'middle': mid, 'far': far}; e = {'bands_m': nb}
    for k, m in ms.items(): e[k] = meas(rgb, m); e[k] and e[k].update(share=round(float(m.mean()), 3))
    e['lit'] = lit(rgb, geo)
    res['frames'][os.path.basename(png)] = e; tinted(rgb, ms).save(png[:-4] + '-bands.jpg', quality=85)
json.dump(res, open(out + '/bands.json', 'w'), indent=1)
def row(name, e):
    return name + ' | ' + ' | '.join(f"{k}: {e[k]['share']:.2f} lum {e[k]['lum']:.3f} sat {e[k]['sat']:.3f} hue {e[k]['hue']:.0f}" + (f" sd {e[k]['lumSd']:.3f} 5-95 {e[k]['lum5_95']:.3f}" if k == 'middle' else '') + f" clip {e[k]['clip']:.4f}" if e.get(k) else f'{k}: -' for k in ('near', 'middle', 'far')) + f" | lit {e['lit']['count']} ({e['lit']['share']:.4f})"
for t, e in res['targets'].items(): print('bands target', row(t, e))
for fn, e in res['frames'].items(): print('bands', row(fn, e))
`;
if (bands) try { console.log(execFileSync('python3', ['-c', pyBands, out, path.resolve('authoring/concepts/out'), JSON.stringify(BANDS)]).toString().trim()); } catch (e) { console.log('bands failed', String(e).slice(0, 600)); }
