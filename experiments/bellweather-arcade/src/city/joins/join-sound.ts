import { audio, canSound, sfx } from '../../sfx';

// (task JN1) The sounds of the joined things, made here with what src/sfx.ts gives out. The sound's owner may take any of them over
// (the list is in TASK-JN1-NOTES.md). None is louder than a made bell.
const hiss = new WeakMap<AudioContext, AudioBuffer>();
function noiseOf(c: AudioContext) { let b = hiss.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hiss.set(c, b); } return b; }
type Env = [at: number, level: number][];
function out(env: Env, to?: AudioNode) { const A = canSound() ? audio() : null; if (!A) return null; const g = A.ctx.createGain(), t = A.ctx.currentTime; g.gain.setValueAtTime(0, t); for (const [s, v] of env) g.gain.linearRampToValueAtTime(v, t + s); g.connect(to ?? A.master); return { c: A.ctx, g, t, end: t + env[env.length - 1][0] + .05 }; }
/** a tone that slides through the pitches given ([second, hertz]) */
function voice(type: OscillatorType, pitch: Env, env: Env, band?: [hz: number, q: number]) {
  const A = out(env); if (!A) return; const s = A.c.createOscillator(); s.type = type; s.frequency.setValueAtTime(pitch[0][1], A.t); for (const [at, f] of pitch) s.frequency.linearRampToValueAtTime(f, A.t + at);
  if (band) { const f = A.c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = band[0]; f.Q.value = band[1]; s.connect(f); f.connect(A.g); } else s.connect(A.g); s.start(A.t); s.stop(A.end); }
function air(env: Env, from: number, to: number, q = .8) { const A = out(env); if (!A) return; const s = A.c.createBufferSource(), f = A.c.createBiquadFilter(); s.buffer = noiseOf(A.c); s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, A.t); f.frequency.exponentialRampToValueAtTime(to, A.end); s.connect(f); f.connect(A.g); s.start(A.t, Math.random()); s.stop(A.end); }

export const joinSound = {
  /** one ring of a telephone made of two of the town's bells */
  phone(v = 1) { for (let i = 0; i < 9; i++) sfx.bellAt(i % 2 ? 1174.7 : 932.3, .3 * v, i * .047); },
  /** hung up: both bells once, small */
  ting() { sfx.bellAt(932.3, .28); sfx.bellAt(1174.7, .2, .05); },
  /** somebody talking on the other end, no words */
  murmur(v = 1) { const n = 5 + Math.floor(Math.random() * 3), env: Env = [], pitch: Env = []; let t = 0; for (let i = 0; i < n; i++) { const L = .09 + Math.random() * .1; env.push([t + .02, .1 * v], [t + L, .05 * v], [t + L + .04, .001]); pitch.push([t, 170 + Math.random() * 90], [t + L, 150 + Math.random() * 60]); t += L + .05; } voice('sawtooth', pitch, env, [1150, 3.2]); },
  /** a rooster whose chest is a bell */
  crow() { voice('sawtooth', [[0, 430], [.1, 560], [.2, 520], [.26, 640], [.4, 610], [.46, 760], [.62, 900], [1.0, 860], [1.45, 470]], [[.03, .1], [.17, .07], [.2, .01], [.25, .11], [.38, .07], [.42, .01], [.5, .15], [1.05, .13], [1.45, .001]], [1500, 1.3]);
    voice('triangle', [[0, 860], [.2, 1040], [.46, 1520], [.62, 1800], [1.0, 1720], [1.45, 940]], [[.03, .02], [.4, .02], [.55, .05], [1.1, .04], [1.45, .001]]); sfx.bellAt(392, .5, .46); sfx.bellAt(587, .3, .5); },
  /** the small bird on its spring; each call a little higher */
  cuckoo(i = 0) { const k = 2 ** (Math.min(i, 9) / 24); for (const [d, f] of [[0, 830], [.19, 659]] as const) { const e: Env = d ? [[d, 0.0001], [d + .02, .13], [d + .16, .08], [d + .26, .001]] : [[.02, .15], [.12, .1], [.17, .001]]; voice('triangle', [[0, f * k], [.4, f * k * .985]], e); } },
  spring() { voice('square', [[0, 170], [.05, 420], [.12, 240], [.2, 360], [.3, 290]], [[.01, .025], [.3, .001]]); },
  cheep(i = 0) { const f = 2300 + i * 330; voice('sine', [[0, f], [.05, f * 1.4], [.09, f * 1.1]], [[.01, .07], [.09, .001]]); voice('sine', [[0, f * 1.1], [.14, f * 1.1], [.19, f * 1.55], [.24, f * 1.2]], [[.13, .0001], [.15, .06], [.24, .001]]); },
  crack(v = 1) { for (let i = 0; i < 4; i++) setTimeout(() => air([[.002, .2 * v], [.03, .001]], 3400 - i * 400, 1500, 1.2), i * 34 + Math.random() * 20); },
  /** something on a string going round: one pass */
  whirl(k: number) { air([[.09, .06 + .1 * k], [.2, .001]], 700 + 900 * k, 380 + 500 * k, 1.6); voice('sine', [[0, 392 + 200 * k], [.2, 330 + 180 * k]], [[.08, .03 + .02 * k], [.2, .001]]); },
  loose() { air([[.02, .24], [.5, .001]], 3600, 700, .9); voice('sine', [[0, 1500], [.5, 700]], [[.02, .07], [.5, .001]]); },
  through() { sfx.thud(); air([[.004, .3], [.35, .001]], 2600, 420, .7); sfx.bellAt(1318, .4); },
  drawIn(secs: number) { voice('sine', [[0, 210], [secs, 52]], [[secs * .3, .09], [secs * .85, .13], [secs, .001]]); air([[secs * .6, .06], [secs * .95, .15], [secs, .001]], 300, 2400, 1.4); },
  shut() { voice('sine', [[0, 120], [.16, 46]], [[.006, .3], [.22, .001]]); setTimeout(() => sfx.bellAt(1568, .35), 240); },
  groan(secs: number) { const env: Env = [], n = 9; for (let i = 0; i < n; i++) { const t = secs * (1 - Math.pow(1 - i / n, 1.8)); env.push([t + .01, .1 + i * .008], [t + .05, .02]); } env.push([secs, .001]); voice('sawtooth', [[0, 72], [secs, 104]], env, [380, 2]); },
  crown() { air([[.03, .34], [.3, .14], [1.1, .001]], 1900, 520, .5); sfx.thud(); },
  clank(v = 1) { voice('triangle', [[0, 540], [.2, 532]], [[.003, .1 * v], [.22, .001]]); voice('square', [[0, 1370], [.08, 1360]], [[.002, .025 * v], [.09, .001]]); },
  strike() { air([[.004, .4], [.1, .05], [.24, .001]], 4200, 900, .6); sfx.rumble(1); sfx.bellAt(98, .8); },
  splash() { air([[.02, .16], [.4, .001]], 900, 2600, 1); sfx.pop(); },
};
