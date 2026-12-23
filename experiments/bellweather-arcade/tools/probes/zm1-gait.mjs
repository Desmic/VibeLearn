// Task ZM1 (FT1-D1; the page is ft1-body.mjs's): do his feet reach the ground? Zip's own rig and motion at steady paces, bones only, in a small headless page: no game window, no lock.
//   node tools/probes/zm1-gait.mjs <a source folder> [<another> ...]      each folder's zip-motion.ts on bodies v5 and v4
import { chromium } from 'playwright'; import { stripTypeScriptTypes } from 'node:module'; import { existsSync, readFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const G = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), dirs = process.argv.slice(2);
const strip = s => stripTypeScriptTypes(s, { mode: 'transform' }).replace(/(from\s+|import\s+|import\()(['"])(\.[^'"]+)\2/g, (m, a, q, p) => /\.css$/.test(p) ? m : `${a}${q}${p}.js${q}`);
const TYPE = { js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', png: 'image/png', webp: 'image/webp', glb: 'model/gltf-binary' };
const inPage = async which => {
  const T = await import('three'), B = await import('/src/zip-rig.js'), rig = which === 'v5' ? await (await import('/src/zip/zip-v5.js')).loadZipV5('low') : await (await import('/src/zip/zip-v4.js')).loadZipV4(undefined, true);
  rig.useClips((await B.loadBakedClips('/characters/zip-ual-clips.json')).filter(c => ['Idle', 'Walk', 'Jog', 'Sprint'].includes(c.name))); await new Promise(r => setTimeout(r, 3000));
  const root = rig.root, b = rig.bones, dt = 1 / 60, rows = []; for (let i = 0; i < 90; i++) rig.update(dt, 0, false); root.updateMatrixWorld(true);
  const SOLE = ['FootL', 'FootR'].map(F => { const w = b[F].getWorldPosition(new T.Vector3()); return [-.13, .045].map(z => b[F].worldToLocal(new T.Vector3(w.x, 0, w.z + z))); });
  for (const v of [0, 1.5, 2.2, 3.15, 4.8]) { root.position.set(0, 0, 0); let lo = 9, down = 0, n = 0, hSum = 0, hLo = 9, hHi = 0, was = null, jerk = 0, wasV = 0, bend = 0; const low = [];
    for (let i = 0; i < 420; i++) { root.position.z -= v * dt; rig.update(dt, v, false); root.updateMatrixWorld(true); if (i < 180) continue; const y = Math.min(...['FootL', 'FootR'].flatMap((F, k) => SOLE[k].map(p => b[F].localToWorld(p.clone()).y))), h = b.Hips.getWorldPosition(new T.Vector3()).y; low.push(y); n++; lo = Math.min(lo, y); if (y < .03) down++; hSum += h; hLo = Math.min(hLo, h); hHi = Math.max(hHi, h); if (was !== null) { const w = (h - was) / dt; if (i > 182) jerk = Math.max(jerk, Math.abs(w - wasV) / dt); wasV = w; } was = h; }
    rows.push({ speed: v, 'lowest sole cm': +(lo * 100).toFixed(1), 'a foot down, share': +(down / n).toFixed(2), 'hips cm: mean': +(hSum / n * 100).toFixed(1), least: +(hLo * 100).toFixed(1), most: +(hHi * 100).toFixed(1), 'hips hardest m/s2': +jerk.toFixed(0) }); }
  return rows; };
const browser = await chromium.launch({ timeout: 0, channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try { for (const dir of dirs) for (const body of ['v5', 'v4']) { const S = path.resolve(dir), page = await browser.newPage(); page.setDefaultTimeout(0); page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await page.route('**/*', r => { const p = decodeURIComponent(new URL(r.request().url()).pathname); if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><div id=app></div>' });
    if (p.startsWith('/src/')) { const f = path.join(S, p.slice(5)), ts = f.replace(/\.js$/, '.ts'); return existsSync(ts) ? r.fulfill({ contentType: TYPE.js, body: strip(readFileSync(ts, 'utf8')) }) : r.fulfill({ status: 404, body: '' }); }
    const f = p.startsWith('/three/') ? path.join(G, 'node_modules', p) : path.join(G, 'public', p); return existsSync(f) ? r.fulfill({ contentType: TYPE[p.split('.').pop()] ?? 'application/octet-stream', body: readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  await page.goto('http://lab.test/'); console.log(dir, body); for (const q of await page.evaluate(inPage, body)) console.log('  ' + Object.entries(q).map(([k, v]) => `${k} ${v}`).join(' | ')); await page.close(); } } finally { await browser.close(); }
