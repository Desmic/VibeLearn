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

const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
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
      for (const [k, [p, t]] of Object.entries(shots)) {
        await pg.evaluate(([p, t]) => window.__arcade.frame(p, t), [p, t]); await pg.waitForTimeout(300);
        const info = await pg.evaluate(() => { const r = window.__vlDebug.renderer; window.__arcade.draw(); return { tris: r.info.render.triangles, calls: r.info.render.calls }; });
        const file = `${out}/close-${name}-${k}-${mood}-${w}x${h}.png`; await pg.screenshot({ path: file });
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
        sheet = Image.new('RGB', (cw * 2, (ch + 24) * len(ms)), (24, 22, 30)); d = ImageDraw.Draw(sheet)
        for i, m in enumerate(ms):
            for j, k in enumerate(['34', 'detail']):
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
