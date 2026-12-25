// Task ZM1 (FT1-D1): his feet through FT1's moves (tools/probes/ft1-body.mjs `takes`, its page and its measure), for any zip-motion.ts: bones only, a small headless page, no game window, no lock.
//   node tools/probes/zm1-takes.mjs <a zip-motion.ts>[=today] [...]      `=today`: on the walk of before FT1's (full speed at once, a dead stop); [--trace <part of a move's name>] frame by frame
import { chromium } from 'playwright'; import { stripTypeScriptTypes } from 'node:module'; import { existsSync, readFileSync } from 'node:fs'; import path from 'node:path';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs'; import { G, source } from './ft1-lib.mjs';
const argv = process.argv.slice(2), ti = argv.indexOf('--trace'), trace = ti >= 0 ? argv.splice(ti, 2)[1] : null, S = path.join(G, 'src');
const strip = s => stripTypeScriptTypes(s, { mode: 'transform' }).replace(/(from\s+|import\s+|import\()(['"])(\.[^'"]+)\2/g, (m, a, q, p) => /\.css$/.test(p) ? m : `${a}${q}${p}.js${q}`);
const TYPE = { js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', png: 'image/png', webp: 'image/webp', glb: 'model/gltf-binary' };

const inPage = async ([job, src]) => {
  let seed = 4711; Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const T = await import('three'), Z = await import('/src/zip/zip-v5.js'), B = await import('/src/zip-rig.js');
  const rig = await Z.loadZipV5('low'); if (!rig) throw Error('his body did not load'); rig.useClips((await B.loadBakedClips('/characters/zip-ual-clips.json')).filter(c => ['Idle', 'Walk', 'Jog', 'Sprint', 'Interact', 'Dance'].includes(c.name)));
  await new Promise(r => setTimeout(r, 3000)); const root = rig.root, b = rig.bones, p = new T.Vector3(), at = n => b[n].getWorldPosition(p).toArray();
  for (let i = 0; i < 90; i++) rig.update(1 / 60, 0, false); root.updateMatrixWorld(true); const floor = Math.min(at('FootL')[1], at('FootR')[1]);
  // his sole: a point under the ball of the foot and one under the heel, fixed to the foot's bone as he stands
  const SOLE = {}; for (const F of ['FootL', 'FootR']) { const w = new T.Vector3(...at(F)); SOLE[F] = [[0, -.13], [0, .045]].map(([x, z]) => b[F].worldToLocal(new T.Vector3(w.x + x, 0, w.z + z))); } const sole = F => SOLE[F].map(v => b[F].localToWorld(v.clone()).toArray());
  const { createStride, STRIDE, STRIDE_SPEEDS, createToday } = new Function(src + '\nreturn { createStride, STRIDE, STRIDE_SPEEDS, createToday };')();
  const isNew = job !== 'today', P = (x, z, amount = 1) => ({ x, z, amount }), n = P(0, -1), s = P(0, 1), e = P(1, 0), soft = P(0, -1, .33), mid = P(0, -1, .7);
  const takes = [['from rest to the run', 1.6, [[.1, n]], 0], ['steady: a stroll', 3, [[0, soft]], 1.5], ['steady: the middle of the stick', 3, [[0, mid]], 1.5], ['steady: the rim', 3, [[0, n]], 1.5], ['let go at the rim', 1.5, [[0, n], [2, null]], 1.9], ['let go at two thirds', 1.5, [[0, P(0, -1, .55)], [2, null]], 1.9], ['let go of a key at .25 s', 1.2, [[0, { x: 0, z: -1, amount: 1, key: true }], [.25, null]], 0], ['let go at the middle', 1.5, [[0, mid], [2, null]], 1.9], ['let go at a stroll', 1.5, [[0, soft], [2, null]], 1.9], ['a quarter turn', 1.3, [[0, n], [2, e]], 1.9], ['thrown right round', 1.5, [[0, n], [2, s]], 1.9]];
  const only = globalThis.__only, table = [], strips = [], dt = 1 / 60, J = ['Head', 'Neck', 'Chest', 'Hips', 'UpperArmL', 'LowerArmL', 'HandL', 'UpperArmR', 'LowerArmR', 'HandR', 'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'];
  for (const [name, secs, hand, from] of takes) { if (only && !name.includes(only)) continue;
    const walk = isNew ? createStride(STRIDE) : createToday(); root.position.set(0, 0, 0); root.rotation.y = 0; for (let i = 0; i < 90; i++) rig.update(dt, 0, false); globalThis.__ft1Stops = 0;
    const frames = [], f = [[], []]; let slip = 0, slipT = 0, worst = 0;
    for (let i = 0; i < (from + secs) * 60; i++) { const t = i * dt, push = hand.filter(q => q[0] <= t + 1e-9).pop()?.[1] ?? null, o = walk.step(dt, push, root.rotation.y, root.position.x, root.position.z); root.position.x += o.dx; root.position.z += o.dz; root.rotation.y = o.heading; walk.took(1, root.position.x, root.position.z, dt);
      rig.update(dt, o.dist / dt, false); root.updateMatrixWorld(true); const so = ['FootL', 'FootR'].map(sole), fr = { t: t - from, v: o.dist / dt, j: Object.fromEntries(J.map(n => [n, at(n)])), x: root.position.x, z: root.position.z, so: so.map(q => { const l = q[0][1] < q[1][1] ? q[0] : q[1]; return [l[1], -l[2]]; }) };
      if (t >= from) frames.push(fr); so.forEach((q, k) => f[k].push(q)); }
    // a foot is down while its ball or its heel is within 3 cm of the ground; what the lower of the two moves along the ground then is slip, counted a landing at a time
    const lands = [], lows = []; f.forEach(F => { let run = 0, had = 0; for (let i = 1; i < F.length; i++) { const w = F[i][0][1] < F[i][1][1] ? 0 : 1, p = F[i - 1][w], q = F[i][w], down = q[1] < .03 && p[1] < .03; if (i * dt >= from) lows.push(q[1]); if (down) { const d = Math.hypot(q[0] - p[0], q[2] - p[2]); run += d; had++; if (i * dt >= from) { slip += d; slipT += dt; worst = Math.max(worst, d / dt); } } if (!down || i === F.length - 1) { if (had > 1 && i * dt >= from) lands.push(run); run = had = 0; } } });
    table.push([name, lands.length, +(100 * lands.reduce((a, v) => a + v, 0) / Math.max(1, lands.length)).toFixed(1), +(100 * Math.max(0, ...lands)).toFixed(1), +(slip / Math.max(slipT, .001)).toFixed(2), +(100 * Math.min(...lows)).toFixed(1), globalThis.__ft1Stops]); strips.push({ name, frames, stops: globalThis.__ft1Stops });
  }
  // (task ZM1) one stop, frame by frame, when asked for: speed, each foot's lower sole point (height, world z), his own z
  const trace = globalThis.__trace ? strips.filter(q => q.name.includes(globalThis.__trace)).flatMap(q => q.frames.map(f => [f.t.toFixed(2), f.v.toFixed(1), (-f.z).toFixed(2), ...f.so.flat().map(v => (v * 100).toFixed(0))].join(' '))) : [];
  return { table, trace };
};

const browser = await chromium.launch({ timeout: 0, channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try { for (const arg of argv) { const [file, walk] = arg.split('='), page = await browser.newPage(); page.setDefaultTimeout(0); page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await page.route('**/*', r => { const p = decodeURIComponent(new URL(r.request().url()).pathname); if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><div id=app></div>' });
    if (p.startsWith('/src/')) { let ts = path.join(S, p.slice(5)).replace(/\.js$/, '.ts'); if (/zip-motion\.ts$/.test(ts)) ts = path.resolve(file); if (!existsSync(ts)) return r.fulfill({ status: 404, body: '' }); let s = readFileSync(ts, 'utf8'); if (ts === path.resolve(file)) { const h = s.replace('held = true; holdK = 1;', 'held = true; holdK = 1; globalThis.__ft1Stops = (globalThis.__ft1Stops ?? 0) + 1;'); if (h === s) throw Error('no stop to hook'); s = h; } return r.fulfill({ contentType: TYPE.js, body: strip(s) }); }
    const f = p.startsWith('/three/') ? path.join(G, 'node_modules', p) : path.join(G, 'public', p); return existsSync(f) ? r.fulfill({ contentType: TYPE[p.split('.').pop()] ?? 'application/octet-stream', body: readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  await page.goto('http://lab.test/'); await page.evaluate(t => { globalThis.__trace = t; }, trace); const q = await page.evaluate(inPage, [walk === 'today' ? 'today' : 'new', source()]);
  console.log(arg + '\n  move | landings | slip a landing cm, mean | most | slip m/s | lowest sole cm | stops acted'); for (const t of q.table) console.log('  ' + t[0].padEnd(32) + t.slice(1).map(v => String(v).padStart(7)).join('')); if (q.trace.length) console.log('  t v his place | left sole high, along (cm) | right\n  ' + q.trace.join('\n  ')); await page.close(); } } finally { await browser.close(); }
