// Task MU1: the takes in a small form for git (Ogg Opus, by Chrome's own encoder: nothing installed), and what that costs, measured by decoding them again.
//   node tools/probes/mu1-small.mjs [folder = quality/mu1 [one name]]      96 kb/s for a pair, 48 kb/s for one channel
import { chromium } from 'playwright'; import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'; import path from 'node:path'; import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const dir = process.argv[2] ?? 'quality/mu1';
const table = Array.from({ length: 256 }, (_, i) => { let r = i << 24; for (let k = 0; k < 8; k++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; return r >>> 0; }), crc = b => { let c = 0; for (const x of b) c = ((c << 8) ^ table[(c >>> 24) ^ x]) >>> 0; return c; };
const ogg = (head, packets, total) => {
  let seq = 0; const pages = [], put = (ps, gran, flag) => { const lace = ps.flatMap(p => [...Array(Math.floor(p.length / 255)).fill(255), p.length % 255]), h = Buffer.alloc(27 + lace.length); h.write('OggS', 0); h[5] = flag; h.writeBigUInt64LE(BigInt(gran), 6); h.writeUInt32LE(0x4d5531, 14); h.writeUInt32LE(seq++, 18); h[26] = lace.length; Buffer.from(lace).copy(h, 27); const b = Buffer.concat([h, ...ps]); b.writeUInt32LE(crc(b), 22); pages.push(b); };
  const skip = head.readUInt16LE(10), v = Buffer.from('mu1'), tags = Buffer.concat([Buffer.from('OpusTags'), Buffer.from([3, 0, 0, 0]), v, Buffer.alloc(4)]); put([head], 0, 2); put([tags], 0, 0);
  let g = 0; for (let i = 0; i < packets.length; i += 40) { const s = packets.slice(i, i + 40), last = i + 40 >= packets.length; g += s.length * 960; put(s, last ? Math.min(g, total + skip) : g, last ? 4 : 0); } return Buffer.concat(pages); };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try { const page = await browser.newPage(); let small = null;
  await page.route('**/*', r => { const p = decodeURIComponent(new URL(r.request().url()).pathname); return p === '/' ? r.fulfill({ contentType: 'text/html', body: '' }) : p === '/small' ? r.fulfill({ body: small }) : r.fulfill({ body: readFileSync(path.join(dir, p)) }); });
  await page.goto('https://lab.test/');
  for (const f of readdirSync(dir).filter(x => x.endsWith('.wav') && (!process.argv[3] || x === process.argv[3] + '.wav'))) {
    const E = await page.evaluate(async f => { const b = await (await fetch('/' + f)).arrayBuffer(), ch = new DataView(b).getUint16(22, true), pcm = new Int16Array(b, 44), n = pcm.length / ch, out = []; let head = null, bad = null;
      const e = new AudioEncoder({ output: (c, m) => { if (m?.decoderConfig?.description) { const d = m.decoderConfig.description; head = [...new Uint8Array(d.buffer ?? d)]; } const u = new Uint8Array(c.byteLength); c.copyTo(u); out.push(btoa(String.fromCharCode(...u))); }, error: x => { bad = x.message; } });
      e.configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: ch, bitrate: ch === 1 ? 48000 : 96000 });
      for (let i = 0; i < n + 1920; i += 48000) { const len = Math.min(48000, n + 1920 - i), d = new Int16Array(len * ch); d.set(pcm.subarray(i * ch, Math.min(n, i + len) * ch)); const a = new AudioData({ format: 's16', sampleRate: 48000, numberOfFrames: len, numberOfChannels: ch, timestamp: Math.round(i / 48000 * 1e6), data: d }); e.encode(a); a.close(); }
      await e.flush(); if (bad) throw Error(bad); return { head, out, n }; }, f);
    small = ogg(Buffer.from(E.head), E.out.map(x => Buffer.from(x, 'base64')), E.n); const to = path.join(dir, f.replace('.wav', '.ogg')); writeFileSync(to, small);
    const M = await page.evaluate(async f => { const O = new OfflineAudioContext(2, 48000, 48000), get = async u => O.decodeAudioData(await (await fetch(u)).arrayBuffer()), a = await get('/' + f), b = await get('/small'), x = a.getChannelData(0), y = b.getChannelData(0); let best = 0, at = 0; const s = Math.floor(x.length / 3);
      for (let l = -100; l <= 100; l++) /* (under one turn of the seal's held A: a longer look finds the next turn) */ { let c = 0; for (let i = s; i < s + 24000; i++) c += x[i] * (y[i + l] || 0); if (c > best) { best = c; at = l; } } let e = 0, p = 0, q = 0, pk = 0; for (let i = 1000; i < x.length - 1000; i++) { const v = y[i + at] || 0; e += (x[i] - v) ** 2; p += x[i] ** 2; q += v * v; pk = Math.max(pk, Math.abs(v)); }
      return `${a.duration.toFixed(2)} s, back ${b.duration.toFixed(2)} s, ${at} samples off; level ${(10 * Math.log10(q / p)).toFixed(2)} dB, difference ${(10 * Math.log10(e / p)).toFixed(1)} dB of the music, peak ${(20 * Math.log10(pk)).toFixed(1)}`; }, f);
    console.log(f, (statSync(path.join(dir, f)).size / 1e6).toFixed(1), 'MB ->', (small.length / 1e6).toFixed(2), 'MB |', M); }
} finally { await browser.close(); }
