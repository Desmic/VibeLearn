// Theme renders (task P1-M): every written theme and arrangement of the game's score, each instrument of the kit, and a
// 60-90 s walk through the story, rendered to 44.1 kHz 16-bit stereo WAVs by the game's own soundscape
// (out/src/kit/soundscape.js, kit/instruments.js) in an OfflineAudioContext in headless Chromium, so a person can hear
// what the game plays. Each render is checked: peak under -1 dBFS, no clipped samples, loudness (gated RMS) within 3 dB
// of the others, the first notes' fundamentals where the data says (FFT), silence at the end. The walk-through is also
// made an mp3 when ffmpeg is installed. Nothing here can judge how it sounds: that is a person's.
//   bash tools/build.sh && node tools/themerender.mjs [--root out] [--out authoring/music/renders]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawnSync } from 'node:child_process';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = arg('root', 'out'), OUT = arg('out', 'authoring/music/renders'); fs.mkdirSync(OUT, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><title>themes</title>'); return; } const f = path.join(ROOT, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const browser = await chromium.launch(); const page = await browser.newPage();
page.on('pageerror', e => console.log('page error:', e.message));
await page.goto(`http://localhost:${srv.address().port}/`);

/** the in-game master is 0.5 (src/sfx.ts); renders use this one gain for every file, so their levels compare as in the game */
const RENDER_GAIN = 2.4, SR = 44100;
// in the page: render one job; returns the WAV as base64, the theme log and the most oscillators sounding at once
await page.evaluate(({ RENDER_GAIN, SR }) => {
  window.__render = async job => {
    const { createSoundscape } = await import('/src/kit/soundscape.js');
    const { createInstruments } = await import('/src/kit/instruments.js');
    const { FIRST_WORDS_SOUND: SPEC } = await import('/src/worlds/first-words-sound.js');
    // repeatable: the soundscape's random choices from a fixed seed
    let seed = job.seed ?? 12345; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const ctx = new OfflineAudioContext(2, Math.ceil(job.secs * SR), SR), master = ctx.createGain(); master.gain.value = .5 * RENDER_GAIN; master.connect(ctx.destination);
    // the soundscape ticks on the audio clock; a context suspended to run it reads as running
    const live = new Proxy(ctx, { get: (t, k) => k === 'state' ? 'running' : (v => typeof v === 'function' ? v.bind(t) : v)(Reflect.get(t, k, t)) });
    let scape = null, inst = null;
    if (job.kind === 'instrument') {
      inst = createInstruments({ ctx, dry: master });
      job.notes.forEach(([m, at, d]) => inst.get(job.name).play(440 * 2 ** ((m - 69) / 12), at, job.name === 'piano' ? d + .9 : d, .1));
    } else {
      scape = createSoundscape(() => ({ ctx: live, master }), { ...SPEC, places: { ...SPEC.places, none: {} } }, { music: true });
      scape.setPlace(job.place ?? 'none'); scape.setMood(job.mood ?? null);
      const events = (job.events ?? []).slice().sort((a, b) => a[0] - b[0]);
      const step = .05;
      for (let t = step; t < job.secs - .01; t += step) {
        const at = +t.toFixed(3);
        ctx.suspend(at).then(() => {
          while (events.length && events[0][0] <= at + 1e-6) { const [, fn, ...a] = events.shift(); if (fn === 'mood') scape.setMood(a[0]); else if (fn === 'place') scape.setPlace(a[0]); else scape[fn](...a); }
          scape.tick(step); ctx.resume();
        });
      }
    }
    const buf = await ctx.startRendering();
    // 16-bit PCM WAV
    const n = buf.length, ch = [buf.getChannelData(0), buf.getChannelData(1)], bytes = new ArrayBuffer(44 + n * 4), v = new DataView(bytes);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); str(8, 'WAVE'); str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 4, true);
    for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < 2; c++, o += 2) { const s = Math.max(-1, Math.min(1, ch[c][i])); v.setInt16(o, s < 0 ? s * 32768 : s * 32767, true); }
    const u = new Uint8Array(bytes); let b64 = ''; for (let i = 0; i < u.length; i += 0x8000) b64 += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return { wav: btoa(b64), log: scape ? scape.themeLog : [], phrases: scape ? scape.phraseLog : [], voices: scape ? scape.themeVoices : inst.peak };
  };
}, { RENDER_GAIN, SR });

// ── the jobs ──
const spec = await page.evaluate(async () => { const { FIRST_WORDS_SOUND: S } = await import('/src/worlds/first-words-sound.js'); const { themeNotes } = await import('/src/kit/soundscape.js');
  return Object.fromEntries(Object.entries(S.themes).map(([k, t]) => [k, Object.fromEntries(Object.keys(t.arrangements).map(a => { const tn = themeNotes(t, a); return [a, tn.beats * 60 / tn.tempo]; }))])); });
const jobs = [];
// each instrument: C4 E4 G4 C5, a second each (the celesta and glass an octave up, in their range)
for (const name of ['piano', 'celesta', 'glass', 'brass', 'viola', 'alto']) {
  const up = name === 'celesta' ? 12 : 0, notes = [60, 64, 67, 72].map((m, i) => [m + up, .2 + i * 1.1, .9]);
  jobs.push({ file: `instrument-${name}.wav`, kind: 'instrument', name, notes, secs: 6.5, expect: notes.map(([m, at]) => ({ midi: m, t: at })) });
}
// each theme and arrangement, in its own key, alone
for (const [name, arrs] of Object.entries(spec)) for (const [arr, secs] of Object.entries(arrs))
  jobs.push({ file: `theme-${name}-${arr}.wav`, kind: 'theme', theme: name, arrangement: arr, secs: Math.ceil(secs + 3.5), events: [[.2, 'theme', name, arr]] });
// the walk through the story (75 s): the town's morning with a quote of Zip's theme; a compile (stages at the compile's
// own pace: 1.6 s, kit/compile.ts COMPILE_STAGES); Mira's theme after her first line; the attack: the Warden's ship
// (Hush, the town's music resting) and the fray; the first flight as the skiff rises. No voices (clips are not music)
const C = 1.6, at0 = 9;
jobs.push({ file: 'walkthrough.wav', kind: 'walk', secs: 75, place: 'town', mood: 'town', seed: 777, events: [
  [1, 'testPhrase', true],
  ...[0, .22, .42, .62].map((k, i) => [at0 + k * C, 'cue', 'compile', { step: i, key: 1 }]),
  // (P1-M2) a second compile 1.2 s after the first: it starts at once, the first one's last note ringing on (voice cap 12)
  ...[0, .22, .42, .62].map((k, i) => [at0 + 1.2 + k * C, 'cue', 'compile', { step: i, key: 2 }]),
  [17, 'cue', 'mira-first'],
  [27, 'mood', null], [27.5, 'place', 'town-after'], [27.6, 'cue', 'warden-ship'], [41, 'cue', 'fray'],
  [47, 'mood', 'tension'],
  [54, 'mood', 'flight'], [54, 'place', 'sky'], [54.5, 'cue', 'first-flight'],
  [65, 'mood', null], [65, 'place', 'none'],   // (the end: everything fades, so the file ends in silence)
] });

// ── measures ──
const readWav = f => { const b = fs.readFileSync(f), n = (b.length - 44) / 4, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = b.readInt16LE(44 + i * 4) / 32768; R[i] = b.readInt16LE(46 + i * 4) / 32768; } return { L, R, n }; };
const db = x => 20 * Math.log10(Math.max(1e-9, x));
function loudness({ L, R, n }) {   // gated RMS (dBFS), 400 ms blocks: blocks under -70 dBFS, then under the mean -10 dB, left out (K-weighting not applied)
  const B = Math.floor(.4 * SR), blocks = [];
  for (let s = 0; s + B <= n; s += B / 2) { let e = 0; for (let i = s; i < s + B; i++) e += (L[i] * L[i] + R[i] * R[i]) / 2; blocks.push(e / B); }
  const a = blocks.filter(e => 10 * Math.log10(e + 1e-20) > -70), m1 = a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  const b = a.filter(e => e > m1 / 10); return 10 * Math.log10(b.reduce((x, y) => x + y, 0) / Math.max(1, b.length) + 1e-20);
}
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } }
/** the strongest frequency near `f` (± 6%), and how strong it is against the strongest anywhere from 80 Hz to 5 kHz */
function pitchAt({ L, R, n }, t, f, len = .16) {
  const N = 32768, W = Math.min(Math.floor(len * SR), 8192), s0 = Math.floor((t + .04) * SR), re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < W && s0 + i < n; i++) re[i] = (L[s0 + i] + R[s0 + i]) / 2 * (.5 - .5 * Math.cos(2 * Math.PI * i / (W - 1)));
  fft(re, im); const mag = k => Math.hypot(re[k], im[k]), bin = SR / N;
  let best = 0, bk = 0, all = 0; for (let k = Math.floor(80 / bin); k < 5000 / bin; k++) { const m = mag(k); if (m > all) all = m; if (k * bin >= f * .94 && k * bin <= f * 1.06 && m > best) { best = m; bk = k; } }
  const k = bk, y0 = mag(k - 1), y1 = mag(k), y2 = mag(k + 1), d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1);   // parabolic peak
  return { hz: +((k + d) * bin).toFixed(1), want: +f.toFixed(1), rel: +(best / (all || 1)).toFixed(2) };
}
const results = [];
for (const j of jobs) {
  const t0 = Date.now(); const r = await page.evaluate(j => window.__render(j), j);
  const file = path.join(OUT, j.file); fs.writeFileSync(file, Buffer.from(r.wav, 'base64'));
  const w = readWav(file); let peak = 0, clip = 0; for (let i = 0; i < w.n; i++) for (const x of [w.L[i], w.R[i]]) { const a = Math.abs(x); if (a > peak) peak = a; if (a >= 32767 / 32768) clip++; }
  let te = 0; const T = Math.floor(.3 * SR); for (let i = w.n - T; i < w.n; i++) te += (w.L[i] ** 2 + w.R[i] ** 2) / 2;
  // the first notes as the theme log has them (theirs is the tune's line), or as the instrument job wrote them
  const firsts = j.expect ?? (r.log.find(e => e.t >= 0 && e.notes.length)?.notes ?? []).slice(0, 3).map(x => ({ midi: x.midi, t: x.t }));
  const gap = (i, a) => a[i + 1] ? a[i + 1].t - a[i].t : .3;
  const pitches = firsts.map((x, i, a) => pitchAt(w, x.t, 440 * 2 ** ((x.midi - 69) / 12), Math.max(.08, Math.min(.18, gap(i, a) - .05))));
  results.push({ file: j.file, secs: +(w.n / SR).toFixed(2), peakDb: +db(peak).toFixed(2), clipped: clip, loud: +loudness(w).toFixed(2), endDb: +(10 * Math.log10(te / T + 1e-20)).toFixed(1),
    pitches, voices: r.voices, themes: r.log.filter(e => j.kind === 'walk').map(e => `${e.cue ?? e.theme}${e.dropped ? '(dropped: ' + e.dropped + ')' : ''}@${e.t}`), quotes: j.kind === 'walk' ? r.phrases.filter(p => p.quote).length : undefined, ms: Date.now() - t0 });
  console.log(JSON.stringify(results[results.length - 1]));
}
// ── checks ──
let fails = 0; const say = (ok, claim, detail) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${claim}${detail ? ' — ' + detail : ''}`); };
const music = results.filter(r => !r.file.startsWith('instrument-')), louds = music.map(r => r.loud), lo = Math.min(...louds), hi = Math.max(...louds);
say(results.every(r => r.peakDb < -1), 'every render peaks under -1 dBFS', results.map(r => `${r.file} ${r.peakDb}`).join(', '));
say(results.every(r => r.clipped === 0), 'no clipped samples', results.filter(r => r.clipped).map(r => r.file).join(', ') || 'none');
say(hi - lo <= 3, 'the themes and the walk-through within 3 dB of each other (gated RMS)', `${lo.toFixed(1)} … ${hi.toFixed(1)} dBFS (${(hi - lo).toFixed(1)} dB): ${music.map(r => `${r.file} ${r.loud}`).join(', ')}`);
const badP = results.flatMap(r => r.pitches.filter(p => Math.abs(p.hz / p.want - 1) > .015 || p.rel < .25).map(p => `${r.file} ${p.want}→${p.hz} (${p.rel})`));
say(!badP.length, 'the first notes sound at the written pitches (within 1.5%, a strong peak)', badP.join('; ') || `${results.reduce((n, r) => n + r.pitches.length, 0)} notes`);
say(results.every(r => r.endDb < -60), 'silence at the end (last 0.3 s under -60 dBFS)', results.filter(r => r.endDb >= -60).map(r => `${r.file} ${r.endDb}`).join(', ') || 'all');
say(results.every(r => r.voices <= 12), 'at most 12 oscillators sounding at once', results.map(r => `${r.file} ${r.voices}`).join(', '));
fs.writeFileSync(path.join(OUT, 'renders.json'), JSON.stringify({ gain: RENDER_GAIN, sampleRate: SR, results }, null, 1));
// the walk-through, small, to send
if (spawnSync('ffmpeg', ['-version']).status === 0) {
  const mp3 = path.join(OUT, 'walkthrough.mp3'), r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(OUT, 'walkthrough.wav'), '-codec:a', 'libmp3lame', '-b:a', '128k', mp3]);
  console.log(r.status === 0 ? `walk-through: ${mp3} (${(fs.statSync(mp3).size / 1024).toFixed(0)} KB)` : 'ffmpeg failed: ' + r.stderr);
} else console.log('ffmpeg not installed: no mp3');
await browser.close(); srv.close();
console.log(`\n${fails} failures`); process.exit(fails ? 1 : 0);
