// Task MU1 (26 Dec): which lift and which strike. The film's sound before the last stage, rendered twice (without the blow, and with it), is put together at each
// pair and sent through the real last stage (kit/loudness.ts with sfx.ts's LOUD). A pair takes a second instead of three minutes.
//   node tools/probes/mu1-render.mjs src <dir>/others film --dry --set=lift:0,strike:-200 ; ... <dir>/blow film --dry --set=lift:0,strike:0
//   node tools/probes/mu1-strike.mjs <src> <dir> <lift:strike> ...
// Out per pair: the film's sounding passages (as mu1-film.py), the stars (44 to 50.2), the last 1.5 s of them before they let go, the blow (its 1.5 s; its loudest .4 s), true peak, and the blow before the last stage.
import { chromium } from 'playwright'; import { stripTypeScriptTypes } from 'node:module'; import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [src, dir, ...pairs] = process.argv.slice(2), S = path.resolve(src);
const js = f => stripTypeScriptTypes(readFileSync(f, 'utf8'), { mode: 'transform' }).replace(/(from\s+|import\s+)(['"])(\.[^'"]+)\2/g, (_, a, q, p) => `${a}${q}${p}.js${q}`);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try {
  const page = await browser.newPage(); page.setDefaultTimeout(0); page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  const parts = []; await page.exposeFunction('__part', s => { parts.push(Buffer.from(s, 'base64')); });
  await page.route('**/*', r => { const p = new URL(r.request().url()).pathname; if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<div id=app></div>' }); if (p.startsWith('/wav/')) return r.fulfill({ contentType: 'audio/wav', body: readFileSync(`${dir}/${p.slice(5)}/film.wav`) }); const f = path.join(S, p.replace(/^\/src\//, '').replace(/\.js$/, '.ts')); return existsSync(f) ? r.fulfill({ contentType: 'text/javascript', body: js(f) }) : r.fulfill({ status: 404, body: '' }); });
  await page.goto('http://lab.test/');
  for (const pair of pairs) {
    const [lift, strike] = pair.split(':').map(Number); parts.length = 0;
    await page.evaluate(async ({ lift, strike }) => {
      const R = 48000, SECS = 65, O = new OfflineAudioContext(2, SECS * R, R), { LOUD } = await import('/src/sfx.js'), { createLoudness } = await import('/src/kit/loudness.js');
      const W = window.__w ??= await Promise.all(['others', 'blow'].map(async n => O.decodeAudioData(await (await fetch('/wav/' + n)).arrayBuffer())));
      const last = createLoudness(O, O.destination, LOUD).input, put = (b, db, sign = 1) => { const s = O.createBufferSource(), g = O.createGain(); s.buffer = b; g.gain.value = sign * 10 ** (db / 20); s.connect(g).connect(last); s.start(); };
      put(W[0], lift); put(W[1], strike); put(W[0], strike, -1);   // (the blow alone is the second less the first)
      const b = await O.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), pcm = new Int16Array(l.length * 2); for (let i = 0; i < l.length; i++) { pcm[i * 2] = Math.max(-1, Math.min(1, l[i])) * 32767; pcm[i * 2 + 1] = Math.max(-1, Math.min(1, r[i])) * 32767; }
      const u = new Uint8Array(pcm.buffer); for (let a = 0; a < u.length; a += 3 << 20) { const z = u.subarray(a, a + (3 << 20)); let s = ''; for (let i = 0; i < z.length; i += 0x8000) s += String.fromCharCode.apply(null, z.subarray(i, i + 0x8000)); await window.__part(btoa(s)); }
    }, { lift, strike });
    const pcm = Buffer.concat(parts), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
    const f = `${dir}/pair.wav`; writeFileSync(f, Buffer.concat([h, pcm])); console.log(`lift ${lift} strike ${strike}: ` + execFileSync('python', ['tools/probes/mu1-film.py', f, '1', '61.2', '--blow'], { encoding: 'utf8' }).trim());
  }
} finally { await browser.close(); }
