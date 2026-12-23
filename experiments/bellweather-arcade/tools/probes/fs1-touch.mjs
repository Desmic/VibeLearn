// Task FS1, CR3c-03: the early title left alone for 20 s, then its Start pressed, in a headless Chrome that keeps the rule about sound before a
// touch. The city's files are withheld, so no game is built and no lock is needed.   node tools/probes/fs1-touch.mjs <build>/out [<compiled sources>]
import { chromium } from 'playwright'; import { existsSync, statSync } from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [root, src] = process.argv.slice(2).map(p => path.resolve(p)), { GAME } = await import(pathToFileURL(root + '/src/game.js').href);
const q = new URLSearchParams(GAME.testEntry); q.delete('film'); for (const [k, v] of Object.entries({ quality: 'low', level: 'city', city: 1, portal: 1, hud: 'world', dream: 1, title: 1, adaptive: 0, music: 1, voices: 1 })) q.set(k, v);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); let at = null, S = null;
  p.on('console', m => { const t = m.text(); if (t.startsWith('[at]')) at = JSON.parse(t.slice(4)); if (t.startsWith('[starts]')) S = JSON.parse(t.slice(8)); });
  await p.addInitScript(() => { const L = []; localStorage.setItem('bellweather.gpuhint', '1');
    for (const P of [OscillatorNode.prototype, AudioBufferSourceNode.prototype]) { const st = P.start; P.start = function (w = 0, ...a) { L.push({ w: +Math.max(w, this.context.currentTime).toFixed(3), asleep: this.context.state !== 'running', ms: Math.round(performance.now()) }); return st.call(this, w, ...a); }; }
    addEventListener('pointerdown', () => { const n = L.length; setTimeout(() => console.log('[starts]' + JSON.stringify({ before: n, piledOnTheFirstTenth: L.slice(0, n).filter(x => x.w < .1).length, afterTheTouch: L.length - n })), 1500); }, true);
    setInterval(() => { const r = document.querySelector('.title-screen [data-act=start]')?.getBoundingClientRect(); if (r) console.log('[at]' + JSON.stringify([r.x + r.width / 2, r.y + r.height / 2])); }, 200); });
  await p.route('**/*', r => { const u = new URL(r.request().url()), n = decodeURIComponent(u.pathname); if (u.origin !== 'http://gpu.test') return r.abort(); if (/\.(glb|gltf|bin|ktx2|hdr|exr)$/.test(n)) return; /* never answered */ const f = src && n.startsWith('/src/') ? path.join(src, n.slice(5)) : path.join(root, n === '/' ? 'index.html' : n); return existsSync(f) && statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  await p.goto('http://gpu.test/?' + q, { waitUntil: 'commit' }); for (let i = 0; i < 300 && !at; i++) await new Promise(r => setTimeout(r, 100)); if (!at) throw Error('no title');
  await new Promise(r => setTimeout(r, 20000)); await p.mouse.click(...at); await new Promise(r => setTimeout(r, 3000)); console.log(src ? 'before' : 'after ', S);
} finally { await b.close(); }
