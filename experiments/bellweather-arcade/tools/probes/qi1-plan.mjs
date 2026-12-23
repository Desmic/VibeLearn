// (task QI1) The plan of the two quiet islands, on a bare page in software drawing (no game, no video card).
//   node tools/probes/qi1-plan.mjs <out folder> [new|old|heights] [view,view,...] [844|1920|both]
import { chromium } from 'playwright'; import { rolldown } from 'rolldown'; import { existsSync, mkdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), game = path.resolve(here, '../..'), out = path.resolve(process.argv[2]), mode = process.argv[3] ?? 'new', only = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null, sizes = process.argv[5] ?? 'both'; mkdirSync(out, { recursive: true });
const E = Math.PI / 2;
export const VIEWS = {
  'pool-top': { z: [2.5, -31.5], yaw: 0, top: 31 }, 'seal-top': { z: [2.5, -45.2], yaw: 0, top: 26 },
  'pool-arrive': { z: [2.4, -25.2], yaw: 0 }, 'pool-bank': { z: [.9, -27.6], yaw: -.42 }, 'pool-across': { z: [-1.2, -31.2], yaw: -E, up: 1.75 }, 'pool-low': { z: [3.6, -28.1], yaw: .5, up: 1.5, back: 3.2, look: .5 },
  'pool-back': { z: [2.4, -36.6], yaw: Math.PI }, 'pool-west': { z: [5.9, -29.4], yaw: E * .86 },
  'seal-far': { z: [2.5, -36.8], yaw: 0 }, 'seal-arrive': { z: [2.5, -41.6], yaw: 0 }, 'seal-argue': { z: [2.4, -44.6], yaw: 0 }, 'seal-words': { z: [2.4, -44.6], yaw: 0, words: true }, 'seal-floor': { z: [4.4, -42.6], yaw: .62, up: 2.6, look: .2 },
  'seal-face': { z: [2.5, -44], yaw: 0, at: [3.6, 2.1, -42.9], to: [2.5, 2.45, -47.7], hideZip: true, fov: 46 }, 'seal-thaw': { z: [2.5, -41.6], yaw: 0, thaw: 1 },
};
const bundle = await rolldown({ input: path.join(here, 'qi1-page.ts'), platform: 'browser', cwd: game, logLevel: 'warn' }), { output } = await bundle.generate({ format: 'esm', codeSplitting: false }); const code = output[0].code; console.log('bundled', code.length);
const b = await chromium.launch({ headless: true, channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const type = f => ({ '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' })[path.extname(f)] ?? 'application/octet-stream';
try {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.setDefaultTimeout(2400000); p.on('console', m => { if (m.type() !== 'debug') console.log(m.text().slice(0, 1500)); }); p.on('pageerror', e => console.log('ERR', e.stack?.slice(0, 900)));
  await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;overflow:hidden"><script type="module" src="/page.js"></script></body>' }); if (u.pathname === '/page.js') return r.fulfill({ contentType: 'text/javascript', body: code });
    const f = path.join(game, 'public', u.pathname); return existsSync(f) ? r.fulfill({ path: f, contentType: type(f) }) : (console.log('missing', u.pathname), r.abort()); });
  await p.goto('http://qi1.test/?quality=high', { waitUntil: 'commit' }); console.log('page open'); await p.waitForFunction(() => window.ready, null, { timeout: 2400000, polling: 1000 }); console.log('page ready');
  console.log(JSON.stringify(await p.evaluate(n => window.go(n), mode === 'new')));
  if (mode === 'heights') { for (const [n, a] of [['pool', [-8, 13, -42, -21, .75]], ['seal', [-8, 13, -58, -38, .75]]]) { const h = await p.evaluate(a => window.heights(...a), a); console.log(n, 'x from', a[0], 'by', a[4]); h.forEach((r, i) => console.log(String((a[2] + i * a[4]).toFixed(1)).padStart(6), r.map(v => v === null ? '  .  ' : v.toFixed(2).padStart(5)).join(' '))); } }
  for (const [n, v] of Object.entries(VIEWS)) { if (only && !only.includes(n)) continue; for (const [w, h] of [[1920, 1080], [844, 390]]) { if (sizes !== 'both' && String(w) !== sizes) continue; if (v.top && w === 844) continue; const t = Date.now(), s = await p.evaluate(([v, w, h]) => window.view(v, w, h), [v, w, h]);
    const url = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', .9)); writeFileSync(path.join(out, `${mode}-${n}-${w}.jpg`), Buffer.from(url.split(',')[1], 'base64')); console.log(n, w, JSON.stringify(s), Date.now() - t, 'ms'); } }
} finally { await b.close(); }
