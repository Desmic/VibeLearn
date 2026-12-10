// Task G audio probe: the Peal's music layers in the real soundscape (out/src/kit/soundscape.js), in headless Chromium's
// audio graph. Audio can't be heard here: this proves which voices start, when, and at what gain, and the RMS of the
// mix as each layer joins (music bus only; mood 'isle'). node tools/probes/audioprobe.mjs [root=out]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2] || 'out', types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><title>a</title>'); return; } const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await b.newPage();
await pg.goto(`http://localhost:${srv.address().port}/`);
const out = await pg.evaluate(async () => {
  const { createSoundscape } = await import('/src/kit/soundscape.js'); const { FIRST_WORDS_SOUND } = await import('/src/worlds/first-words-sound.js'); const { FIRST_WORDS_PEAL } = await import('/src/worlds/first-words-peal.js');
  const ctx = new AudioContext(); await ctx.resume(); const master = ctx.createGain(); const an = ctx.createAnalyser(); an.fftSize = 2048; master.connect(an); an.connect(ctx.destination);
  const sc = createSoundscape(() => ({ ctx, master }), { ...FIRST_WORDS_SOUND, places: { none: {} } }, { music: true });
  sc.setPlace('none'); sc.setMood('isle');
  const buf = new Float32Array(an.fftSize), rows = []; let last = performance.now();
  const rmsWindow = async secs => { let sum = 0, n = 0, peak = 0; const end = performance.now() + secs * 1000; while (performance.now() < end) { const now = performance.now(); sc.tick((now - last) / 1000); last = now; an.getFloatTimeDomainData(buf); for (const v of buf) { sum += v * v; n++; peak = Math.max(peak, Math.abs(v)); } await new Promise(r => setTimeout(r, 50)); } return { rms: +Math.sqrt(sum / n).toFixed(4), peak: +peak.toFixed(3) }; };
  rows.push({ step: 'none', layers: [], ...(await rmsWindow(6)) });
  for (const s of FIRST_WORDS_PEAL.steps) { const t0 = ctx.currentTime; sc.addLayer(s.layer); const r = await rmsWindow(6); rows.push({ step: s.id, layer: s.layer, joinedAt: +t0.toFixed(2), layers: sc.layers.slice(), ...r, voices: sc.layerLog.filter(x => x.t >= t0 - .1 && x.layer === s.layer).length }); }
  sc.setMood(null); const rest = await rmsWindow(4); rows.push({ step: 'music rests (cutscene)', ...rest });
  return { rows, log: sc.layerLog.slice(0, 60) };
});
for (const r of out.rows) console.log(JSON.stringify(r));
console.log('first voices:', JSON.stringify(out.log.slice(0, 25)));
await b.close(); srv.close();
