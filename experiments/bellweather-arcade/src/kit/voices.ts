// (task SN2) People heard without words: a murmur, a laugh, a delighted breath, a voice that is taken in the middle of a word.
// No clips and no language: a small formant voice (a glottal pulse with its own unsteadiness, breath in it, four resonances
// that move from one mouth shape to the next, consonants as closures, hisses and hums), worked out sample by sample into
// buffers, a few milliseconds a piece, and played from there. A voice is a body: its pitch and the length of its throat.
// Game-agnostic; it knows nothing of the audio graph (tools/probes/sn2-voices.mjs writes them to files and measures them).

/** a voice: its pitch at rest (Hz), its throat (1: a man's; 1.17 a woman's; 1.3 a child's), how much breath is in it (0 … 1),
 *  how fast it talks (syllables a second) and how lively its pitch is (semitones, about) */
export interface Voice { f0: number; throat: number; breath: number; rate: number; lively: number; seed: number }
export const VOICE_RATE = 16000;

type Mouth = [number, number, number];
const VOWELS: Mouth[] = [[660, 1200, 2450], [530, 1750, 2500], [390, 2000, 2600], [500, 1450, 2450], [570, 900, 2450], [440, 1050, 2300], [330, 950, 2250], [620, 1500, 2480]];
const NASAL: Mouth = [260, 1100, 2200], OPEN: Mouth = [720, 1250, 2500], ROUND: Mouth = [480, 880, 2400];
const dice = (seed: number) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

/** what the mouth does over time: each point holds from `t` until the next, everything glides between */
interface Point { t: number; f: Mouth; voice: number; breath: number; hiss: number; st: number }

/** work done a piece at a time: it gives the thread back every so often, so a picture is never late for it */
export type Made = Generator<void, Float32Array>;
/** all of it now */
export const whole = (g: Made) => { for (;;) { const r = g.next(); if (r.done) return r.value; } };

/** the points of a voice into samples */
function* speak(v: Voice, P: Point[], secs: number): Made {
  const R = VOICE_RATE, n = Math.ceil(secs * R), out = new Float32Array(n), rnd = dice(v.seed + 77), step = 64;
  // four resonators in a row (the fourth stands still), a hiss beside them
  const y1 = [0, 0, 0, 0], y2 = [0, 0, 0, 0], A = [0, 0, 0, 0], B = [0, 0, 0, 0], C = [0, 0, 0, 0], BW = [80, 95, 140, 260];
  let ph = 0, jit = 0, drift = 0, k = 0, tilt = 0, dc = 0, hp = 0, hl = 0, voice = 0, breath = 0, hiss = 0, f0 = v.f0; const f: Mouth = [...P[0].f];
  for (let i = 0; i < n; i++) {
    if (i % 8000 === 7999) yield;
    if (i % step === 0) {
      const t = i / R; while (k < P.length - 1 && P[k + 1].t <= t) k++; const q = P[k], g = 1 - Math.exp(-step / R / .028), ga = 1 - Math.exp(-step / R / .012);
      for (let j = 0; j < 3; j++) f[j] += (q.f[j] - f[j]) * g;
      voice += (q.voice - voice) * ga; breath += (q.breath - breath) * ga; hiss += (q.hiss - hiss) * ga;
      drift += (rnd() - .5) * .16 - drift * .04; f0 += (v.f0 * 2 ** ((q.st + drift) / 12) - f0) * (1 - Math.exp(-step / R / .045));
      for (let j = 0; j < 4; j++) { const hz = Math.min(R * .46, (j < 3 ? f[j] : 3500) * v.throat), r = Math.exp(-Math.PI * BW[j] * (1 + breath * .8) / R); C[j] = -r * r; B[j] = 2 * r * Math.cos(2 * Math.PI * hz / R); A[j] = 1 - B[j] - C[j]; }
    }
    ph += f0 * (1 + jit) / R; if (ph >= 1) { ph -= 1; jit = (rnd() - .5) * .022; }
    // the folds: opening slowly, closing quicker; what the throat hears is the change of the flow
    const flow = ph < .42 ? .5 - .5 * Math.cos(Math.PI * ph / .42) : ph < .62 ? Math.cos(Math.PI * (ph - .42) / .4) : 0, w = rnd() * 2 - 1;
    tilt += (flow - tilt) * .34; let x = (tilt - dc) * voice * 3; dc = tilt; x += w * breath * (voice > .05 ? .02 + .06 * flow : .05);
    for (let j = 0; j < 4; j++) { const y = A[j] * x + B[j] * y1[j] + C[j] * y2[j]; y2[j] = y1[j]; y1[j] = y; x = y; }
    hl += (w - hl) * .55; hp = w - hl; out[i] = x + hp * hiss * .06;
  }
  return out;
}
const level = (x: Float32Array, to: number) => { let s = 0, m = 0; for (const v of x) if (Math.abs(v) > 1e-4) { s += v * v; m++; } const k = to / Math.sqrt(s / Math.max(1, m)); for (let i = 0; i < x.length; i++) { x[i] = Math.tanh(x[i] * k); } const e = Math.min(x.length, 160); for (let i = 0; i < e; i++) { x[i] *= i / e; x[x.length - 1 - i] *= i / e; } return x; };

/** talk with no words in it: phrases of a few syllables, then a listener's silence, `secs` long; it ends silent, so it can go round */
export function* murmur(v: Voice, secs: number, rest: [number, number] = [.7, 2.6]): Made {
  const r = dice(v.seed), P: Point[] = [{ t: 0, f: VOWELS[3], voice: 0, breath: 0, hiss: 0, st: 0 }]; let t = .1 + r() * rest[1];
  while (t < secs - 1.6) {
    const n = 3 + Math.floor(r() * 8), lift = r() < .3 ? 3 : -2, base = (r() - .3) * v.lively * .5;
    for (let i = 0; i < n && t < secs - .7; i++) {
      const u = i / n, st = base + v.lively * (.5 - u) * .9 + (r() < .35 ? v.lively * .6 : 0) + (i === n - 1 ? lift : 0), k = r(), loud = (.65 + .5 * r()) * (1 - .35 * u), S = 1 / v.rate, f = VOWELS[Math.floor(r() * VOWELS.length)];
      if (k < .3) { P.push({ t, f, voice: 0, breath: 0, hiss: 0, st }, { t: t + S * .22, f, voice: 0, breath: .5, hiss: .35, st }); t += S * .3; }        // stopped, let go
      else if (k < .5) { P.push({ t, f, voice: .05, breath: .3, hiss: .5 + .4 * r(), st }); t += S * .38; }                                              // a hiss
      else if (k < .78) { P.push({ t, f: NASAL, voice: loud * .4, breath: 0, hiss: 0, st }); t += S * .32; }                                             // hummed
      const long = S * (.5 + .35 * r()) * (i === n - 1 ? 1.25 : 1); P.push({ t, f, voice: loud, breath: v.breath, hiss: 0, st }, { t: t + long * .55, f: [f[0] * .93, f[1] * .97, f[2]], voice: loud * .7, breath: v.breath, hiss: 0, st: st - (i === n - 1 ? 1.6 * Math.sign(-lift) : .7) }); t += long;
      if (i === n - 1) { P.push({ t, f, voice: 0, breath: v.breath * .3, hiss: 0, st: st - 1 }, { t: t + .12, f, voice: 0, breath: 0, hiss: 0, st }); }
    }
    P.push({ t, f: P[P.length - 1].f, voice: 0, breath: 0, hiss: 0, st: 0 }); t += rest[0] + r() * (rest[1] - rest[0]);
  }
  return level(yield* speak(v, P, secs), .16);
}

/** a laugh: breath let go in beats that shorten, sink and soften, the voice only touching each, and a breath in after it */
export function* laugh(v: Voice, beats = 5): Made {
  const r = dice(v.seed + 5), P: Point[] = [{ t: 0, f: OPEN, voice: 0, breath: .5, hiss: 0, st: 11 }]; let t = .09 + r() * .05;
  for (let i = 0; i < beats; i++) {
    const u = i / beats, loud = (1 - .72 * u) * (.8 + .3 * r()), st = 13 - 8 * u + (r() - .5) * 1.6, f: Mouth = [OPEN[0] - 130 * u, OPEN[1] + 120 * r(), OPEN[2]], on = .085 + .03 * r();
    P.push({ t, f, voice: loud, breath: .2 + v.breath, hiss: 0, st: st + 1.2 }, { t: t + on * .5, f, voice: loud * .8, breath: .25 + v.breath, hiss: 0, st: st - .8 }, { t: t + on, f, voice: 0, breath: .42 * loud, hiss: 0, st: st - 1.5 });
    t += on + .075 + .02 * i * r();
  }
  P.push({ t, f: OPEN, voice: 0, breath: 0, hiss: 0, st: 0 }, { t: t + .16, f: VOWELS[1], voice: 0, breath: .2, hiss: .02, st: 0 }, { t: t + .5, f: VOWELS[1], voice: 0, breath: 0, hiss: 0, st: 0 });
  return level(yield* speak(v, P, t + .7), .15);
}

/** wonder: a breath caught, then an open sound that rises and is let down */
export function* wonder(v: Voice, secs = 1.1): Made {
  const r = dice(v.seed + 9), F = r() < .5 ? OPEN : ROUND, P: Point[] = [{ t: 0, f: VOWELS[1], voice: 0, breath: .5, hiss: .05, st: 2 }, { t: .22, f: F, voice: 0, breath: .1, hiss: 0, st: 1 }];
  for (let i = 0; i <= 8; i++) { const u = i / 8; P.push({ t: .3 + u * secs, f: F, voice: Math.sin(Math.PI * (.12 + .88 * u) ** .8) * .9, breath: .25 + v.breath, hiss: 0, st: v.lively * (1.4 * Math.sin(Math.PI * Math.min(1, u * 1.25)) - .8 * u) }); }
  P.push({ t: .32 + secs, f: F, voice: 0, breath: 0, hiss: 0, st: 0 });
  return level(yield* speak(v, P, .5 + secs), .15);
}

/** a voice taken: a syllable or two of talk, and in the open middle of the next the sound itself goes up out of it: the mouth
 *  goes on, the breath goes on a little, and there is nothing in it */
export function* taken(v: Voice, before = 2): Made {
  const r = dice(v.seed + 21), P: Point[] = [{ t: 0, f: NASAL, voice: 0, breath: 0, hiss: 0, st: 0 }]; let t = .03;
  for (let i = 0; i < before; i++) { const f = VOWELS[Math.floor(r() * VOWELS.length)]; P.push({ t, f: NASAL, voice: .35, breath: 0, hiss: 0, st: 1 }, { t: t + .06, f, voice: .85, breath: v.breath, hiss: 0, st: 2 - i }); t += .2 + .06 * r(); }
  const f = OPEN; for (let i = 0; i <= 6; i++) { const u = i / 6; P.push({ t: t + u * .5, f: [f[0] - 120 * u, f[1] + 250 * u, f[2] + 200 * u], voice: .9 * (1 - u) ** 1.7, breath: v.breath + .6 * Math.sin(Math.PI * Math.min(1, u * .9)), hiss: 0, st: 1 + 5 * u * u }); }
  P.push({ t: t + .55, f: VOWELS[2], voice: 0, breath: .22, hiss: .03, st: 6 }, { t: t + .95, f: VOWELS[2], voice: 0, breath: 0, hiss: 0, st: 6 });
  return level(yield* speak(v, P, t + 1.25), .13);
}
