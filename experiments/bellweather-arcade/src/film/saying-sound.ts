import { audio, canSound, onNewSound /* (task FM1, FM1-R4) */ } from '../sfx';
import { TOWN_SAYING as D, SAID, type Saying, type Syllable } from '../worlds/first-words-saying';

// (task FM1) What the morning saying sounds like without any recorded voice: the town's bells, and a crowd saying the same few words at
// once, with the words left out (the vowels, the beat and the leaning of the chosen line, spoken by sixteen different throats). Both are
// worked out ahead, a few milliseconds at a time while the lens is still in the lab, into two buffers, so nothing is made at the moment it
// sounds. They start on the film's own clock (`tick(t)`) and, begun late or after a seek, from where they should be by then.
//
// The film sings E G A and leaves out the C until Zip's voice comes back. So: the bells are E, G and A and have no third of their own
// (a cast bell's minor third would put the C into the A), and the crowd speaks on those three notes, falling to E.
// The pure part (`bakeBells`, `bakeCrowd`) knows nothing of the page: tools/probes/fm1-sound.mjs writes it to a file and measures it.

export const RATE = 24000;
type Work = Generator<void, [Float32Array, Float32Array]>;
const dice = (seed: number) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** which note each bell is, how far off it hangs (0 near … 1 far) and where (−1 … 1) */
const BELLS: Record<string, { n: number; far: number; pan: number }> = {
  2: { n: 64, far: 0, pan: 0 }, 1: { n: 67, far: .05, pan: -.22 }, 3: { n: 69, far: .05, pan: .22 }, 0: { n: 76, far: .1, pan: -.4 }, 4: { n: 79, far: .1, pan: .4 },
  t0: { n: 52, far: .5, pan: -.7 }, t1: { n: 57, far: .55, pan: -.85 }, t2: { n: 55, far: .6, pan: -.6 },
};
/** a bell: hum, prime, fifth, nominal and three above it: how loud, how long (s) */
const PARTIALS: [number, number, number][] = [[.5, .34, 4.6], [1, 1, 3.4], [1.503, .3, 2.2], [2.004, .62, 1.7], [3.011, .22, .9], [4.17, .14, .5], [5.43, .08, .28], [6.8, .05, .16]];
const TAIL = 4.4;

/** the open air of a street: a few late copies off the walls, duller each time */
function* street(L: Float32Array, R: Float32Array, wet: number): Generator<void, void> {
  for (const [secs, g, x] of [[.093, .5, 0], [.147, .42, 1], [.231, .34, 0], [.347, .26, 1]] as const) {
    const n = Math.round(secs * RATE); for (const [i, to, from] of [[0, L, x ? R : L], [1, R, x ? L : R]] as const) { let lp = 0; const k = .32 - .05 * i; for (let j = to.length - 1 - n; j >= 0; j--) { lp += (from[j] - lp) * k; to[j + n] += lp * g * wet; } yield; } }
}
const fadeOut = (x: Float32Array, secs: number) => { const n = Math.min(x.length, Math.round(secs * RATE)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; };

/** all the strikes, s from the first */
export function* bakeBells(strikes = D.strikes): Work {
  const t0 = strikes[0][0], secs = strikes[strikes.length - 1][0] - t0 + TAIL, n = Math.ceil(secs * RATE), L = new Float32Array(n), R = new Float32Array(n), r = dice(12);
  for (const [at, which, hard] of strikes) {
    const B = BELLS[String(which)]; if (!B) continue; const from = Math.round((at - t0 + B.far * .12) * RATE), gl = Math.cos((B.pan + 1) * Math.PI / 4), gr = Math.sin((B.pan + 1) * Math.PI / 4), f0 = hz(B.n) * (1 + (r() - .5) * .002);
    for (const [i, [k, a, d]] of PARTIALS.entries()) {
      const f = f0 * k; if (f > RATE * .42) continue; const w = 2 * Math.PI * f / RATE, c = 2 * Math.cos(w), amp = a * hard ** (1 + i * .22) * (1 - B.far * .55) * (1 - B.far * Math.min(.9, i * .2)), decay = Math.exp(-6.2 / (d * (B.n < 60 ? 1.25 : 1) * RATE)), ph = r() * 6.28;
      let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w), e = amp; const beat = 2 * Math.PI * (.7 + .5 * r()) / RATE, up = .004 * RATE * (1 + B.far * 4), end = Math.min(n, from + Math.ceil(d * 1.6 * RATE));
      for (let j = from, q = 0; j < end; j++, q++) { const y = c * y1 - y2; y2 = y1; y1 = y; e *= decay; const v = y * e * (q < up ? q / up : 1) * (i === 1 || i === 3 ? .86 + .14 * Math.cos(beat * q) : 1); L[j] += v * gl; R[j] += v * gr; }
      yield;
    }
  }
  yield* street(L, R, .5); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); for (let i = 0; i < n; i++) { L[i] /= m; R[i] /= m; } fadeOut(L, 1.6); fadeOut(R, 1.6);
  return [L, R];
}

const VOWEL: Record<Syllable['v'], [number, number, number]> = { ee: [330, 2050, 2700], eh: [530, 1750, 2500], ay: [470, 1950, 2600], ah: [720, 1180, 2500], aw: [560, 880, 2450], oh: [470, 860, 2400], oo: [340, 980, 2250], er: [500, 1400, 1750] };
/** who is in the street: throat (1 a man's, 1.17 a woman's, 1.33 a child's), octave of the three notes, how near, where, how late (s) */
const THROATS: { throat: number; oct: number; near: number; pan: number; late: number }[] = [
  { throat: 1.17, oct: 0, near: 1, pan: -.25, late: 0 }, { throat: .98, oct: -1, near: .95, pan: .2, late: .012 }, { throat: 1.36, oct: 1, near: .72, pan: -.5, late: -.09 }, { throat: 1.2, oct: 0, near: .8, pan: .45, late: .02 },
  { throat: 1.02, oct: 0, near: .7, pan: -.1, late: -.015 }, { throat: 1.14, oct: 0, near: .6, pan: -.7, late: .03 }, { throat: .95, oct: -1, near: .62, pan: .62, late: .035 }, { throat: 1.22, oct: 0, near: .5, pan: .1, late: -.03 },
  { throat: 1.05, oct: 0, near: .45, pan: .8, late: .045 }, { throat: 1.18, oct: 0, near: .4, pan: -.85, late: .05 }, { throat: 1.3, oct: 1, near: .3, pan: .7, late: .06 }, { throat: .97, oct: -1, near: .42, pan: -.4, late: .04 },
  { throat: 1.15, oct: 0, near: .3, pan: .3, late: .085 }, { throat: 1.04, oct: 0, near: .28, pan: -.95, late: .1 }, { throat: 1.2, oct: 0, near: .24, pan: .95, late: .12 }, { throat: 1, oct: -1, near: .26, pan: 0, late: .11 },
];
/** when each syllable begins (s from the first) and the whole length */
export const beats = (s: Saying = SAID) => { let t = 0; const at = s.syl.map(x => { const a = t; t += x.s + (x.gap ?? 0); return a; }); return { at, secs: t }; };
/** the note of each: E to begin, up where it is leaned on, home to E */
const tune = (s: Saying) => s.syl.map((x, i) => i === s.syl.length - 1 ? 52 : x.k >= .95 ? (i % 2 ? 55 : 57) : x.k >= .55 ? 55 : 52);

export function* bakeCrowd(s: Saying = SAID): Work {
  const lead = .12, B = beats(s), N = tune(s), n = Math.ceil((lead + B.secs + 1.5) * RATE), L = new Float32Array(n), R = new Float32Array(n), one = new Float32Array(n), step = 48;
  for (const [vi, V] of THROATS.entries()) {
    const r = dice(vi * 17 + 5), slow = 1 + (r() - .5) * .035, cents = (r() - .5) * .5, breath = .1 + .14 * r(), wide = 1 + (r() - .5) * .05; one.fill(0);
    const y1 = [0, 0, 0, 0], y2 = [0, 0, 0, 0], a = [0, 0, 0, 0], b = [0, 0, 0, 0], c = [0, 0, 0, 0], BW = [85, 100, 150, 280], f = [...VOWEL[s.syl[0].v]]; let ph = r(), jit = 0, env = 0, f0 = hz(N[0] + 12 * V.oct), tilt = 0, dc = 0, k = 0, hiss = 0;
    const jitterAt = B.at.map(() => (r() - .5) * .03), from = Math.max(0, Math.round((lead + V.late - .1) * RATE));
    for (let i = from; i < n - RATE * .6; i++) {
      if (i % 2400 === 0) yield;
      if ((i - from) % step === 0) {
        const t = (i / RATE - lead - V.late) / slow; while (k < s.syl.length - 1 && t >= B.at[k + 1] + jitterAt[k + 1]) k++;
        const q = s.syl[k], u = (t - B.at[k] - (k ? jitterAt[k] : 0)) / q.s, last = k === s.syl.length - 1, F = VOWEL[q.v];
        // each syllable opens out of a small closing of the mouth, and is let down before the next
        const want = u < 0 || u > (last ? 1.5 : 1.05) ? 0 : Math.min(1, .25 + u * 7) * (u > .7 ? Math.max(0, 1 - (u - .7) / (last ? .8 : .5)) : 1) * (.5 + .5 * q.k);
        env += (want - env) * (1 - Math.exp(-step / RATE / (want > env ? .012 : .028))); hiss += ((u > -.2 && u < .08 && k > 0 ? .5 : 0) - hiss) * .3;
        for (let j = 0; j < 3; j++) f[j] += (F[j] - f[j]) * (1 - Math.exp(-step / RATE / .032));
        // spoken, not sung: every syllable leans up into its note and lets go of it
        const st = N[k] + 12 * V.oct + cents + (u < .25 ? -1.1 * (1 - u / .25) : 0) - Math.max(0, u - .45) * (last ? 4.2 : 1.8); f0 += (hz(st) - f0) * (1 - Math.exp(-step / RATE / .03));
        for (let j = 0; j < 4; j++) { const h = Math.min(RATE * .45, (j < 3 ? f[j] : 3500) * V.throat * wide), g = Math.exp(-Math.PI * BW[j] / RATE); c[j] = -g * g; b[j] = 2 * g * Math.cos(2 * Math.PI * h / RATE); a[j] = 1 - b[j] - c[j]; }
      }
      ph += f0 * (1 + jit) / RATE; if (ph >= 1) { ph -= 1; jit = (r() - .5) * .02; }
      const flow = ph < .42 ? .5 - .5 * Math.cos(Math.PI * ph / .42) : ph < .62 ? Math.cos(Math.PI * (ph - .42) / .4) : 0, w = r() * 2 - 1;
      tilt += (flow - tilt) * .3; let x = (tilt - dc) * 3 * env; dc = tilt; x += w * (breath * env * (.02 + .05 * flow) + hiss * .012);
      for (let j = 0; j < 4; j++) { const y = a[j] * x + b[j] * y1[j] + c[j] * y2[j]; y2[j] = y1[j]; y1[j] = y; x = y; }
      one[i] = x;
    }
    // as loud as the others at one step away; then farther off: quieter, and the air takes the top
    let e = 0, m = 0; for (const x of one) if (Math.abs(x) > 1e-5) { e += x * x; m++; } const g = .2 * V.near ** 1.3 / Math.sqrt(e / Math.max(1, m)), lpK = 1 - Math.exp(-2 * Math.PI * (900 + 4600 * V.near) / RATE), gl = Math.cos((V.pan + 1) * Math.PI / 4), gr = Math.sin((V.pan + 1) * Math.PI / 4); let lp = 0;
    for (let i = 0; i < n; i++) { lp += (one[i] - lp) * lpK; const v = lp * g; L[i] += v * gl; R[i] += v * gr; }
    yield;
  }
  yield* street(L, R, .62); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); for (let i = 0; i < n; i++) { L[i] = Math.tanh(1.25 * L[i] / m); R[i] = Math.tanh(1.25 * R[i] / m); } fadeOut(L, .5); fadeOut(R, .5);
  return [L, R];
}

/** how loud each is on the film's own bus (the laughter under the tower is about .06, the strike in the paving .3) */
export const LEVEL = { bells: .15, crowd: .2 };
const LEAD = .12;

export function sayingSound() {
  let A = audio();   // (task FM1, FM1-R4: null until the device has answered, and another one if the context is replaced: `unhear` below)
  type Cue = { at: number; vol: number; buf: AudioBuffer | null; src: AudioBufferSourceNode | null; g: GainNode | null; begun: boolean; work: Work | null };
  const cues: Cue[] = [{ at: D.strikes[0][0], vol: LEVEL.bells, buf: null, src: null, g: null, begun: false, work: bakeBells() }, { at: D.words - LEAD, vol: LEVEL.crowd, buf: null, src: null, g: null, begun: false, work: bakeCrowd() }];
  let timer = 0, over = false;
  // (five milliseconds of it at a time, with the page's own work between)
  const make = () => { timer = 0; if (over || !A) return; const until = performance.now() + 5; for (const c of cues) while (c.work && performance.now() < until) { const r = c.work.next(); if (r.done) { c.work = null; const b = A.ctx.createBuffer(2, r.value[0].length, RATE); b.getChannelData(0).set(r.value[0]); b.getChannelData(1).set(r.value[1]); c.buf = b; } } if (cues.some(c => c.work)) timer = window.setTimeout(make, 24); };
  const quiet = (secs: number) => { for (const c of cues) { if (c.src && c.g && A) { const t = A.ctx.currentTime, p = c.g.gain, v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(0, t + secs); c.src.stop(t + secs + .05); const g = c.g; c.src.onended = () => g.disconnect(); } c.src = null; c.g = null; c.begun = false; } };
  const start = () => { if (A && !over && !timer && cues.some(c => c.work)) timer = window.setTimeout(make, 600); }; start();
  const unhear = onNewSound(() => { A = audio(); for (const c of cues) { c.src = c.g = null; c.begun = false; } start(); });   // (task FM1, FM1-R4)
  return {
    get ready() { return cues.every(c => !!c.buf); },
    tick(t: number) { if (!A || over || !canSound()) return; for (const c of cues) { if (c.begun || !c.buf || t < c.at || t > c.at + c.buf.duration - .3) continue; c.begun = true;
      const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), late = t - c.at, now = A.ctx.currentTime; s.buffer = c.buf; s.connect(g).connect(A.master); g.gain.setValueAtTime(late > .1 ? 0 : c.vol, now); if (late > .1) g.gain.linearRampToValueAtTime(c.vol, now + .15); s.start(now, late > .1 ? late : 0); c.src = s; c.g = g; s.onended = () => { g.disconnect(); if (c.src === s) c.src = c.g = null; }; } },
    /** a seek: what sounds goes, and may sound again */
    jump() { quiet(.12); },
    /** the film is over: let go of it all */
    end(secs = .5) { quiet(secs); over = true; unhear(); /* (task FM1, FM1-R4) */ clearTimeout(timer); for (const c of cues) { c.work = null; c.buf = null; } },
  };
}
