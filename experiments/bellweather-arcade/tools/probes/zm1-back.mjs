// Task ZM1: his back on a plain ground, drawn in software (no game window, no lock): close, at a talk, at the play's distance, and his front.
//   node tools/probes/zm1-back.mjs <a source folder>=<picture.jpg> [...]      (never to judge light or colour in the game: that is the RTX's)
import { chromium } from 'playwright'; import { stripTypeScriptTypes } from 'node:module'; import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const G = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), dirs = process.argv.slice(2);
const strip = s => stripTypeScriptTypes(s, { mode: 'transform' }).replace(/(from\s+|import\s+|import\()(['"])(\.[^'"]+)\2/g, (m, a, q, p) => /\.css$/.test(p) ? m : `${a}${q}${p}.js${q}`);
const TYPE = { js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', png: 'image/png', webp: 'image/webp', glb: 'model/gltf-binary' };
const inPage = async () => {
  const T = await import('three'), B = await import('/src/zip-rig.js'), rig = await (await import('/src/zip/zip-v5.js')).loadZipV5('high');
  rig.useClips((await B.loadBakedClips('/characters/zip-ual-clips.json')).filter(c => ['Idle', 'Walk', 'Jog'].includes(c.name))); await new Promise(r => setTimeout(r, 4000));
  const W = 520, H = 620, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping;
  const s = new T.Scene(); s.background = new T.Color('#c9b9a4'); const sun = new T.DirectionalLight('#fff0d8', 2.6); sun.position.set(1.5, 3, 2.5); s.add(sun, new T.HemisphereLight('#bfd4ff', '#c79a70', 1.3), rig.root); const cam = new T.PerspectiveCamera(35, W / H, .05, 50), c = document.createElement('canvas'); c.width = W * 4; c.height = H; const g = c.getContext('2d');
  const ring = new T.Vector3(); let n = 0, h = 0; rig.root.traverse(o => { if (o.name === 'ZipRing') { const b = new T.Box3().setFromObject(o); b.getCenter(ring); } });
  for (let i = 0; i < 60; i++) rig.update(1 / 60, 0, false);
  for (const [d, y, a] of [[1.1, 1.1, 0], [2.4, .95, .35], [4.2, .85, .2], [1.5, 1.0, Math.PI]]) { cam.position.set(Math.sin(a) * d, y + .1, Math.cos(a) * d); cam.lookAt(0, y, 0); rig.update(1 / 60, 0, false); r.render(s, cam); g.drawImage(r.domElement, n++ * W, 0); }
  return { jpg: c.toDataURL('image/jpeg', .9).split(',')[1], ring: ring.toArray().map(v => +v.toFixed(3)), programs: r.info.programs.length }; };
const browser = await chromium.launch({ timeout: 0, channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...offlineChromeArgs] });
try { for (const dir of dirs) { const [src, jpg] = dir.split('='), S = path.resolve(src), page = await browser.newPage(); page.setDefaultTimeout(0); page.on('console', m => { if (/error|warn/i.test(m.type())) console.log('  ', m.text().slice(0, 900)); }); page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await page.route('**/*', r => { const p = decodeURIComponent(new URL(r.request().url()).pathname); if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><div id=app></div>' });
    if (p.startsWith('/src/')) { const f = path.join(S, p.slice(5)), ts = f.replace(/\.js$/, '.ts'); return existsSync(ts) ? r.fulfill({ contentType: TYPE.js, body: strip(readFileSync(ts, 'utf8')) }) : r.fulfill({ status: 404, body: '' }); }
    const f = p.startsWith('/three/') ? path.join(G, 'node_modules', p) : path.join(G, 'public', p); return existsSync(f) ? r.fulfill({ contentType: TYPE[p.split('.').pop()] ?? 'application/octet-stream', body: readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  await page.goto('http://lab.test/'); const q = await page.evaluate(inPage); writeFileSync(jpg, Buffer.from(q.jpg, 'base64')); console.log(dir, 'ring at', q.ring, 'programs', q.programs); await page.close(); } } finally { await browser.close(); }
