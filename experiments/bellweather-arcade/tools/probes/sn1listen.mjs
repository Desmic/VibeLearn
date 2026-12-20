// Task SN1: hear without ears. Plays a scene of the game in a real Chrome on the RTX (muted at the device: --mute-audio),
// taps the game's own audio graph just before the device (every node that connects to a context's destination is also
// fed to a recorder), and writes a mono 48 kHz WAV, a per-second table (level as dBFS RMS, a rough brightness as the
// spectral centroid in Hz) and every named sound event (sfx calls, the bed's birds/chimes/person sounds/held note, the
// run's steps) on the same clock.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high VL_DRAW=always node tools/probes/sn1listen.mjs --scene warden|morning|cues
//        --viewport 844x390 --input touch --out quality/sn1 --tag before [--secs 95]
// warden: the run with ?run=warden (he comes 2 s in): the whole scene, the after, part 3's start.
// morning: the run's morning: the bed by the pool, then a stop by each of the three scenes (glass, the friends, the group).
// cues: each made-thing and solve cue played alone, 1.6 s apart (sfx names from --names), measured one by one.
import { harness, arg } from '../harness.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const SCENE = arg('scene', 'warden'), OUT = arg('out', 'quality/sn1'), TAG = arg('tag', 'now');
mkdirSync(OUT, { recursive: true });
const h = await harness({ title: 'SN1 listen', outDefault: OUT + '/run-' + SCENE, tool: 'sn1listen', lane: 'art' });
const { page } = h;

// ── the tap: installed before the game's scripts run ──
await page.addInitScript(() => {
  window.__vlSfxLog = []; window.__vlSoundLog = []; window.__sn1 = { chunks: [], rate: 0, t0: null, on: false, steps: [] };
  const S = window.__sn1, conn = AudioNode.prototype.connect, taps = new WeakMap();
  const tapOf = c => { let t = taps.get(c); if (t) return t;
    const sp = c.createScriptProcessor(4096, 2, 1), mix = c.createGain(); conn.call(mix, sp); conn.call(sp, c.destination);
    S.rate = c.sampleRate; S.ctx = c;
    sp.onaudioprocess = e => { if (!S.on) return; const L = e.inputBuffer.getChannelData(0), R = e.inputBuffer.getChannelData(1), m = new Float32Array(L.length);
      for (let i = 0; i < L.length; i++) m[i] = (L[i] + R[i]) * .5;   // folded to mono
      if (S.t0 === null) S.t0 = e.playbackTime; S.chunks.push(m); };
    t = { mix }; taps.set(c, t); return t; };
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (dest instanceof AudioDestinationNode) { try { conn.call(this, tapOf(dest.context).mix); } catch { /* not ours to tap */ } }
    return conn.call(this, dest, ...rest);
  };
  S.take = () => { const n = S.chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n); let o = 0; for (const c of S.chunks) { all.set(c, o); o += c.length; } S.chunks = [];
    const i16 = new Int16Array(n); for (let i = 0; i < n; i++) i16[i] = Math.max(-32768, Math.min(32767, Math.round(all[i] * 32767)));
    const b = new Uint8Array(i16.buffer); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  // the run's steps and phases on the audio clock
  setInterval(() => { const r = window.__vlRun, c = S.ctx; if (!r || !c || !S.on) return; const k = r.phase + ':' + (r.step ?? '-'); if (S.steps.at(-1)?.k !== k) S.steps.push({ t: c.currentTime, k }); }, 100);
});

const base = '&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&simlife=1&music=1' + (SCENE === 'warden' ? '&run=warden' : '') + arg('extra', '');
await h.open(base);
await page.waitForFunction(() => !!window.__vlCity && !!window.__arcade, null, { timeout: 120000 }).catch(() => {});
console.log('renderer', await page.evaluate(() => { const gl = window.__vlDebug?.renderer?.getContext(); const i = gl?.getExtension('WEBGL_debug_renderer_info'); return i ? gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : '?'; }));
// the audio starts on a gesture (a tap where nothing listens)
await page.touchscreen.tap(page.viewportSize().width / 2, 8).catch(() => {});
await page.waitForFunction(() => window.__sn1.ctx && window.__sn1.ctx.state === 'running', null, { timeout: 15000 }).catch(() => console.log('audio context not running'));
const pcm = [];
const pull = async () => { const b64 = await page.evaluate(() => window.__sn1.take()); pcm.push(Buffer.from(b64, 'base64')); };
const start = async () => { await page.evaluate(() => { const S = window.__sn1; S.chunks = []; S.t0 = null; S.on = true; S.start = S.ctx.currentTime; }); };
const wait = async ms => { const end = Date.now() + ms; while (Date.now() < end) { await page.waitForTimeout(Math.min(4000, end - Date.now())); await pull(); } };
const marks = [];
const mark = async name => marks.push({ name, t: await page.evaluate(() => window.__sn1.ctx.currentTime) });

if (SCENE === 'warden') {
  // run=warden: he comes 2 s after the run starts; the load took a while, so the run may already be on: record from now
  await start(); await mark('start');
  await wait(+arg('secs', '95') * 1000);
} else if (SCENE === 'morning') {
  await page.waitForTimeout(3000);
  await start(); await mark('pool');
  await wait(14000);
  const actors = await page.evaluate(() => window.__vlCourtScene?.actors.map(a => ({ id: a.id, at: [a.p.root.position.x, a.p.root.position.z], face: a.p.root.rotation.y })) ?? []);
  for (const id of ['glass', 'friendA', 'child']) {
    const a = actors.find(x => x.id === id); if (!a) { console.log('no actor', id); continue; }
    const spot = await page.evaluate(([a, all]) => { for (const off of [.3, -.3, .7, -.7, 1.1, -1.1]) for (const d of [1.6, 1.9, 1.35]) {
      const y = a.face + off, x = a.at[0] - Math.sin(y) * d, z = a.at[1] - Math.cos(y) * d;
      if (!window.__arcade.walkable(x, z)) continue; if (all.some(b => b.id !== a.id && Math.hypot(b.at[0] - x, b.at[1] - z) < Math.max(1.0, Math.hypot(a.at[0] - x, a.at[1] - z) * .8))) continue; return [x, z]; } return null; }, [a, actors]);
    if (!spot) { console.log(id, 'no open ground'); continue; }
    const yaw = Math.atan2(spot[0] - a.at[0], spot[1] - a.at[1]);
    await page.evaluate(([x, z, y]) => { window.__vlCourtScene.release(); window.__arcade.pose(x, z, y, .2, 4.2, y); }, [spot[0], spot[1], yaw]);
    await mark('stop-' + id); await wait(+arg('stop', '14') * 1000);
    const c = await page.evaluate(() => ({ on: window.__vlCourtScene.on, k: +window.__vlCourtScene.k.toFixed(2) })); console.log('at', id, JSON.stringify(c));
  }
  await page.evaluate(() => { window.__vlCourtScene.release(); window.__arcade.pose(-1.2, 9.6, 0, .2, 4.2, 0); }); await mark('away'); await wait(8000);
} else if (SCENE === 'cues') {
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const s = window.__vlScape; s?.ambienceBus?.disconnect(); s?.musicTap?.disconnect(); s?.person('hum', 0); });   // the bed out of the way: each cue alone
  await page.waitForTimeout(6000);
  await start();
  const names = arg('names', 'chime,fanfare,catch,boing,thud,whoosh,tap,pop').split(',');
  for (const n of names) { if (n === 'noroute') { await page.evaluate(() => window.__vlSfx.route(null)); continue; } await mark('cue ' + n); await page.evaluate(n => { const [f, ...a] = n.split(':'); window.__vlSfx[f](...a.map(x => isNaN(+x) ? x : +x)); }, n); await wait(1600); }
}
await pull();
const S = await page.evaluate(() => ({ rate: window.__sn1.rate, t0: window.__sn1.t0, start: window.__sn1.start, sfx: window.__vlSfxLog, bed: window.__vlSoundLog, steps: window.__sn1.steps }));
await page.close().catch(() => {});

// ── the file and the numbers ──
const raw = Buffer.concat(pcm), inN = raw.length / 2, inRate = S.rate || 48000, src = new Float32Array(inN);
for (let i = 0; i < inN; i++) src[i] = raw.readInt16LE(i * 2) / 32768;
const R = 48000, outN = Math.floor(inN * R / inRate), x = new Float32Array(outN);
for (let i = 0; i < outN; i++) { const p = i * inRate / R, j = Math.floor(p), f = p - j; x[i] = (src[j] ?? 0) * (1 - f) + (src[j + 1] ?? 0) * f; }
const wav = Buffer.alloc(44 + outN * 2); wav.write('RIFF', 0); wav.writeUInt32LE(36 + outN * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(R, 24); wav.writeUInt32LE(R * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(outN * 2, 40);
for (let i = 0; i < outN; i++) wav.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
const name = `${OUT}/${SCENE}-${TAG}`; writeFileSync(name + '.wav', wav);
// a radix-2 FFT for the brightness
const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
const N = 2048, hann = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)));
const stats = (a, b) => { let s = 0, pk = 0; for (let i = a; i < b; i++) { s += x[i] * x[i]; pk = Math.max(pk, Math.abs(x[i])); }
  const rms = Math.sqrt(s / Math.max(1, b - a)); let num = 0, den = 0;
  for (let o = a; o + N <= b; o += N) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[o + i] * hann[i]; fft(re, im); for (let k = 1; k < N / 2; k++) { const m = Math.hypot(re[k], im[k]); num += m * k * R / N; den += m; } }
  return { db: rms > 1e-7 ? +(20 * Math.log10(rms)).toFixed(1) : -140, peak: pk > 1e-7 ? +(20 * Math.log10(pk)).toFixed(1) : -140, hz: den > 0 && rms > 1e-5 ? Math.round(num / den) : null }; };
const t0 = S.t0 ?? S.start, rel = t => +(t - t0).toFixed(2);
const secs = [];
for (let s = 0; (s + 1) * R <= outN; s++) secs.push({ s, ...stats(s * R, (s + 1) * R) });
const events = [...S.sfx.map(e => ({ t: rel(e.t), name: 'sfx.' + e.name })), ...S.bed.map(e => ({ t: rel(e.t), name: e.name })), ...S.steps.map(e => ({ t: rel(e.t), name: 'run ' + e.k })), ...marks.map(m => ({ t: rel(m.t), name: 'mark ' + m.name }))].filter(e => e.t >= -.5).sort((a, b) => a.t - b.t);
// per cue (scene cues): the second after its mark, alone: attack (ms to the peak), length above -30 dB of the peak, brightness
const cues = [];
if (SCENE === 'cues') for (const m of marks) { const first = S.sfx.find(e => e.t >= m.t - .05), a = Math.max(0, Math.round(((first?.t ?? m.t) - t0) * R)), b = Math.min(outN, a + Math.round(1.5 * R)); let pk = 0, pi = a; for (let i = a; i < b; i++) if (Math.abs(x[i]) > pk) { pk = Math.abs(x[i]); pi = i; }
  let on = a; while (on < b && Math.abs(x[on]) < pk * .1) on++; let last = on; for (let i = on; i < b; i++) if (Math.abs(x[i]) > pk * .0316) last = i;
  cues.push({ cue: m.name.slice(4), attackMs: Math.round((pi - on) / R * 1000), lengthMs: Math.round((last - on) / R * 1000), ...stats(on, Math.max(on + 2048, last)) }); }
writeFileSync(name + '.json', JSON.stringify({ scene: SCENE, tag: TAG, rate: inRate, seconds: secs, events, cues }, null, 1));
const lines = [`# ${SCENE} ${TAG}: ${secs.length} s, recorded at ${inRate} Hz, written at 48 kHz mono`, 's   dBFS  peak  centroid  events'];
for (const r of secs) lines.push(`${String(r.s).padStart(3)} ${String(r.db).padStart(6)} ${String(r.peak).padStart(6)} ${String(r.hz ?? '-').padStart(6)}  ${events.filter(e => e.t >= r.s && e.t < r.s + 1).map(e => e.name + '@' + (e.t - r.s).toFixed(1)).join(' ')}`);
if (cues.length) { lines.push('', 'cue  attack ms  length ms  dBFS  peak  centroid'); for (const c of cues) lines.push(`${c.cue.padEnd(22)} ${String(c.attackMs).padStart(5)} ${String(c.lengthMs).padStart(6)} ${String(c.db).padStart(6)} ${String(c.peak).padStart(6)} ${String(c.hz).padStart(6)}`); }
writeFileSync(name + '.txt', lines.join('\n') + '\n'); console.log(lines.join('\n'));
await h.browser.close(); process.exit(0);
