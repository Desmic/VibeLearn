// A small kit of synthesized instruments for written music (no files, light enough for a low-end phone): a felt piano
// (the soundscape's own note, kept), a celesta, a glass harmonica, a soft brass choir voice, a solo viola and a wordless
// alto "ah". Each is a few oscillators per note into one gain, every node stopped and let go when the note ends, so a
// score can be sent ahead in time and cost nothing once it has sounded. They are told apart by their envelopes and
// spectra more than by their low end (a phone speaker has none): a piano strikes and fades; a celesta strikes bright
// and short with inharmonic partials; glass swells slowly and beats; brass swells as its filter opens; a viola bows,
// its vibrato arriving late; the alto sings through vowel formants. Game-agnostic: what is played is the caller's.

export type InstrumentName = 'piano' | 'celesta' | 'glass' | 'brass' | 'viola' | 'alto';
export const INSTRUMENTS: InstrumentName[] = ['piano', 'celesta', 'glass', 'brass', 'viola', 'alto'];
/** where a note goes: the dry bus and, optionally, a reverb send */
export interface InstrumentOut { ctx: BaseAudioContext; dry: AudioNode; wet?: AudioNode }
/** `freq` Hz; `when` on the context's clock; `dur` the written length in seconds (the piano's: how long it rings);
 *  `level` 0 … ~0.2; `pan` -1 … 1 */
export interface Instrument { play(freq: number, when: number, dur: number, level: number, pan?: number): void }

/** the playable range of each (MIDI note numbers): written music outside it is an error (tests check the themes) */
export const RANGE: Record<InstrumentName, [number, number]> = {
  piano: [21, 108], celesta: [60, 108], glass: [55, 96], brass: [34, 77], viola: [48, 88], alto: [53, 77],
};

/** how long a note written `dur` seconds long sounds: a piano rings on past its written length (its own decay); the
 *  others are held for it */
export const ringFor = (name: InstrumentName, dur: number) => name === 'piano' ? Math.min(3.2, Math.max(.8, dur + .5)) : dur;

/** the oscillators one note starts, each as [start, stop] seconds after `when`, for a note `dur` long: what a score
 *  costs at most at once is counted from these (tests), and the live count below uses the same */
export function voicesOf(name: InstrumentName, dur: number): [number, number][] {
  switch (name) {
    case 'piano': return [[0, dur + .05], [0, dur + .05], [0, dur + .05]];
    case 'celesta': return CELESTA.map(([, , len]) => [0, Math.min(len, dur + 1) + .05] as [number, number]);
    case 'glass': return [[0, dur + GLASS_REL + .05], [0, dur + GLASS_REL + .05]];
    case 'brass': return [[0, dur + BRASS_REL + .05]];
    case 'viola': return [[0, dur + BOW_REL + .05], [0, dur + BOW_REL + .05]];
    case 'alto': return [[0, dur + ALTO_REL + .05], [0, dur + ALTO_REL + .05]];
  }
}
// celesta: [ratio, amplitude, ring seconds at most]: a struck bar's inharmonic partials, the upper ones gone at once
const CELESTA: [number, number, number][] = [[1, 1, 1.7], [3.98, .26, .34], [9.07, .07, .1]];
const GLASS_REL = .9, BRASS_REL = .4, BOW_REL = .28, ALTO_REL = .35;

/** a note's sound and its oscillators' [start, stop] (a stolen note stops early) */
interface Held { g: GainNode; ivs: [number, number][]; oscs: OscillatorNode[] }
/** oscillators counted over time (shared by several sets of instruments that should be counted together). With a
 *  `cap`, a note that would sound more than `cap` oscillators at once first silences the oldest notes still sounding
 *  (a quick fade; P1-M2: a compile's notes overlap the last one's ring, never past the cap) */
export interface VoiceCount { live: [number, number][]; peak: number; cap?: number; held: Held[]; stolen: number }
export const voiceCount = (cap?: number): VoiceCount => ({ live: [], peak: 0, cap, held: [], stolen: 0 });

/** the instruments on one context; `sounding` counts oscillators started and not yet stopped (the most at once since
 *  the last reset: `peak`), to prove what a score costs on the device */
export function createInstruments(out: InstrumentOut, count: VoiceCount = voiceCount()) {
  const ctx = out.ctx;
  let cur: Held | null = null;
  const at = (x: number) => count.live.filter(([a, b]) => a <= x && b > x).length;
  /** a note begins at s with `need` oscillators: under a cap, the oldest notes sounding then give way first */
  const begin = (g: GainNode, s: number, need: number) => {
    const t = ctx.currentTime; count.held = count.held.filter(h => h.ivs.some(([, b]) => b > t));
    if (count.cap) while (at(s) + need > count.cap) {
      const h = count.held.find(x => x.ivs.some(([a, b]) => a <= s && b > s)); if (!h) break;
      const w = Math.max(s, t), end = w + .08, gp = h.g.gain as AudioParam & { cancelAndHoldAtTime?: (t: number) => void };
      if (gp.cancelAndHoldAtTime) gp.cancelAndHoldAtTime(w); else gp.cancelScheduledValues(w);
      gp.setTargetAtTime(0, w, .015);
      for (const o of h.oscs) try { o.stop(end); } catch { /* already stopped */ }
      for (const iv of h.ivs) iv[1] = Math.min(iv[1], end);
      count.held.splice(count.held.indexOf(h), 1); count.stolen++;
    }
    cur = { g, ivs: [], oscs: [] }; count.held.push(cur);
  };
  /** count an oscillator over [s, e] and stop it at e; its chain is let go when it ends */
  const run = (o: OscillatorNode, s: number, e: number, release: AudioNode[]) => {
    const t = ctx.currentTime; count.live = count.live.filter(([, b]) => b > Math.min(t, s));
    const iv: [number, number] = [s, e]; count.live.push(iv); cur?.ivs.push(iv); cur?.oscs.push(o);
    const n = at(s); if (n > count.peak) count.peak = n;
    o.start(s); o.stop(e);
    o.onended = () => { o.disconnect(); for (const r of release) r.disconnect(); };
  };
  /** the note's output: a gain into the dry bus (panned if asked) and the reverb send */
  const voiceOut = (pan?: number) => {
    const g = ctx.createGain(); g.gain.value = 0;
    if (pan) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(out.dry); if (out.wet) p.connect(out.wet); return { g, chain: [g, p] as AudioNode[] }; }
    g.connect(out.dry); if (out.wet) g.connect(out.wet); return { g, chain: [g] as AudioNode[] };
  };
  const sine = (f: number, type: OscillatorType = 'sine') => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; };

  const piano: Instrument = {
    // a soft piano-like note: three partials, quick attack, long natural decay (the soundscape's note since 4 Oct)
    play(f, t, len, v, pan) {
      const { g, chain } = voiceOut(pan), lp = ctx.createBiquadFilter(); begin(g, t, 3);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(5000, f * 6), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 1.5), t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(v * .25, t + .4); g.gain.exponentialRampToValueAtTime(.0005, t + len);
      lp.connect(g);
      for (const [k, a] of [[1, 1], [2, .28], [3, .08]] as const) {
        const o = sine(f * k * (1 + (k - 1) * .0015)), og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(lp);
        run(o, t, t + len + .05, k === 1 ? [og, lp, ...chain] : [og]);
      }
    },
  };
  const celesta: Instrument = {
    // struck and bright, then only its fundamental rings, short
    play(f, t, dur, v, pan) {
      const { g, chain } = voiceOut(pan); g.gain.value = v * 1.45; begin(g, t, CELESTA.length);
      CELESTA.forEach(([k, a, len], i) => {
        const L = Math.min(len, dur + 1), o = sine(f * k), og = ctx.createGain();
        og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(a, t + .003); og.gain.exponentialRampToValueAtTime(.0004, t + L);
        o.connect(og); og.connect(g); run(o, t, t + L + .05, i === 0 ? [og, ...chain] : [og]);
      });
    },
  };
  const glass: Instrument = {
    // pure and slow: two sines a few cents apart (it beats about twice a second), a slow swell, a long release
    play(f, t, dur, v, pan) {
      const { g, chain } = voiceOut(pan), sw = Math.min(.4, dur * .5); begin(g, t, 2);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .38, t + sw); g.gain.setValueAtTime(v * .38, t + dur); g.gain.setTargetAtTime(0, t + dur, GLASS_REL / 4);
      const a = sine(f), b = sine(f * 1.0035); a.connect(g); b.connect(g);
      run(a, t, t + dur + GLASS_REL + .05, chain); run(b, t, t + dur + GLASS_REL + .05, []);
    },
  };
  const brass: Instrument = {
    // one voice of a soft brass choir: a saw behind a low-pass that opens as it swells, a small scoop up into the pitch
    play(f, t, dur, v, pan) {
      const { g, chain } = voiceOut(pan), lp = ctx.createBiquadFilter(), sw = Math.min(.5, dur * .6); begin(g, t, 1);
      lp.type = 'lowpass'; lp.Q.value = .8; lp.frequency.setValueAtTime(f * 1.1, t); lp.frequency.linearRampToValueAtTime(f * 3.4, t + sw); lp.frequency.setTargetAtTime(f * 2.4, t + sw, .3);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .8, t + sw); g.gain.setValueAtTime(v * .8, t + dur); g.gain.setTargetAtTime(0, t + dur, BRASS_REL / 4);
      const o = sine(f, 'sawtooth'); o.detune.setValueAtTime(-14, t); o.detune.linearRampToValueAtTime(0, t + .12);
      o.connect(lp); lp.connect(g); run(o, t, t + dur + BRASS_REL + .05, [lp, ...chain]);
    },
  };
  const viola: Instrument = {
    // bowed: a saw through a body resonance, the bow's quick swell, a vibrato that arrives late in a held note
    play(f, t, dur, v, pan) {
      const { g, chain } = voiceOut(pan), body = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(); begin(g, t, 2);
      body.type = 'peaking'; body.frequency.value = 1050; body.Q.value = 1.4; body.gain.value = 7; lp.type = 'lowpass'; lp.frequency.value = 3200;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .58, t + .09); g.gain.linearRampToValueAtTime(v * .5, t + .3); g.gain.setValueAtTime(v * .5, t + dur); g.gain.setTargetAtTime(0, t + dur, BOW_REL / 4);
      const o = sine(f, 'sawtooth'), lfo = sine(5.6), depth = ctx.createGain(), late = Math.min(.4, dur * .45);
      depth.gain.setValueAtTime(0, t); depth.gain.setValueAtTime(0, t + late); depth.gain.linearRampToValueAtTime(f * .0075, t + late + .45);
      lfo.connect(depth); depth.connect(o.frequency); o.connect(body); body.connect(lp); lp.connect(g);
      const e = t + dur + BOW_REL + .05; run(o, t, e, [body, lp, ...chain]); run(lfo, t, e, [depth]);
    },
  };
  const alto: Instrument = {
    // a wordless "ah": a buzz through the vowel's formants, a breathy swell, a gentle late vibrato
    play(f, t, dur, v, pan) {
      const { g, chain } = voiceOut(pan), mix = ctx.createGain(); mix.gain.value = 1; begin(g, t, 2);
      const fm: AudioNode[] = [];
      for (const [fq, q, a] of [[800, 5, 1], [1150, 7, .7], [2800, 9, .25]] as const) { const bp = ctx.createBiquadFilter(), ga = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; ga.gain.value = a * 2.6; mix.connect(bp); bp.connect(ga); ga.connect(g); fm.push(bp, ga); }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .8, t + Math.min(.16, dur * .4)); g.gain.setValueAtTime(v * .8, t + dur); g.gain.setTargetAtTime(0, t + dur, ALTO_REL / 4);
      const o = sine(f, 'sawtooth'), lfo = sine(5.1), depth = ctx.createGain(), late = Math.min(.3, dur * .4);
      depth.gain.setValueAtTime(0, t); depth.gain.setValueAtTime(0, t + late); depth.gain.linearRampToValueAtTime(f * .006, t + late + .4);
      lfo.connect(depth); depth.connect(o.frequency); o.connect(mix);
      const e = t + dur + ALTO_REL + .05; run(o, t, e, [mix, ...fm, ...chain]); run(lfo, t, e, [depth]);
    },
  };
  return {
    piano, celesta, glass, brass, viola, alto,
    get(name: InstrumentName): Instrument { return { piano, celesta, glass, brass, viola, alto }[name] ?? piano; },
    /** oscillators sounding (started, not yet stopped) at this moment */
    get sounding() { const t = ctx.currentTime; return count.live.filter(([a, b]) => a <= t && b > t).length; },
    /** the most oscillators sounding at once since the last reset */
    get peak() { return count.peak; },
    resetPeak() { count.peak = 0; },
    /** notes silenced early to keep under the cap */
    get stolen() { return count.stolen; },
  };
}
export type Instruments = ReturnType<typeof createInstruments>;

/** the most oscillators sounding at once for notes [instrument, start seconds, written seconds] (static: tests; the
 *  player sounds each for ringFor(instrument, written)) */
export function peakVoices(notes: [InstrumentName, number, number][]) {
  const iv = notes.flatMap(([n, s, d]) => voicesOf(n, ringFor(n, d)).map(([a, b]) => [s + a, s + b] as [number, number]));
  let peak = 0; for (const [s] of iv) { let n = 0; for (const [a, b] of iv) if (a <= s && b > s) n++; peak = Math.max(peak, n); }
  return peak;
}

// ── made sounds: each worked out once from its physics into a short buffer, then played back at any pitch near it. A struck string or bar (task MU1)
// is a few dozen partials, each with its own fall, which is far too many oscillators to run live and costs one buffer player here; a section (task MU1)
// of strings, a choir, glass are a spectrum of many slightly spread partials with random phases, turned into a loop that has no seam (it is (task MU1)
// one whole turn of an inverse transform). No recordings: everything is computed. 18 MB for a long piece, 28 for a whole level, kept until the page goes; worked out a slice at a time ── (task MU1)
export type MadeName = 'felt' | 'harp' | 'chime' | 'strings' | 'choir' | 'halo' | 'bow' | 'horn' | 'low' | 'drum';   // (task MU1)
/** what a made sound is. `struck`: partials [ratio, level, seconds to fall 60 dB] for a note; `held`: the level of a partial at `f` Hz, `n`th, (task MU1)
 *  and how wide each is spread (cents). `gain` balances them by ear-weighted loudness (set by measurement, tools/probes/mu1-render.mjs) */ // (task MU1)
interface Recipe { gain: number; every: number; range: [number, number]; attack: number; release: number; bright: [number, number];   // (task MU1)
  struck?: { secs: number; knock: number; partials: (f: number, m: number) => [number, number, number][] };   // (task MU1)
  held?: { spread: number; level: (f: number, n: number) => number; wide: number; vibrato?: [number, number]; breath?: number } }   // (task MU1)
const peakAt = (f: number, at: number, w: number) => Math.exp(-(((Math.log2(f / at)) / w) ** 2));   // (task MU1)
const MADE: Record<MadeName, Recipe> = {   // (task MU1)
  // a piano with felt between hammer and string: soft edge, the upper partials gone first, two strings a hair apart so the tail breathes (task MU1)
  felt: { gain: 1, every: 4, range: [29, 96], attack: .007, release: .32, bright: [900, 5200], struck: { secs: 5, knock: .28, partials: (f, m) => {   // (task MU1)
    const out: [number, number, number][] = [], B = .00032 * 2 ** ((m - 60) / 14), T = 9.5 * 2 ** (-(m - 45) / 20);   // (task MU1)
    for (let n = 1; n <= 22; n++) { const r = n * Math.sqrt(1 + B * n * n); if (r * f > 7000) break; const a = Math.abs(Math.sin(n * Math.PI / 7.6)) / n ** .75 * Math.exp(-r * f / 1250); out.push([r, a * .72, T * .3 / (1 + .3 * n)], [r * 1.00055, a * .28, T / (1 + .22 * n)]); }   // (task MU1)
    return out; } } },   // (task MU1)
  // a plucked string, nylon-soft (task MU1)
  harp: { gain: .9, every: 4, range: [36, 98], attack: .0035, release: .5, bright: [1400, 8000], struck: { secs: 3.6, knock: .12, partials: (f, m) => {   // (task MU1)
    const out: [number, number, number][] = [], T = 5 * 2 ** (-(m - 50) / 22);   // (task MU1)
    for (let n = 1; n <= 20; n++) { if (n * f > 8000) break; out.push([n * (1 + .00004 * n * n), Math.abs(Math.sin(n * Math.PI * .37)) / n ** 1.15 * Math.exp(-n * f / 3600), T / (1 + .32 * n)]); }   // (task MU1)
    return out; } } },   // (task MU1)
  // a small struck bar over a wooden box (a celesta's family), warmer than the oscillator one (task MU1)
  chime: { gain: .8, every: 5, range: [60, 103], attack: .002, release: .9, bright: [3000, 9500], struck: { secs: 3.4, knock: .16, partials: (_f, m) => {   // (task MU1)
    const T = 3.6 * 2 ** (-(m - 72) / 26); return [[1, .8, T], [1.0012, .2, T * 1.4], [2.003, .11, T * .5], [3.97, .17, T * .24], [6.1, .035, T * .12], [9.2, .03, .12]]; } } },   // (task MU1)
  // many strings, bowed softly (task MU1)
  strings: { gain: 1, every: 5, range: [36, 91], attack: .55, release: .9, bright: [900, 4200], held: { spread: 26, wide: .75, level: (f, n) => n ** -1.25 * (.5 + 1.1 * peakAt(f, 290, .7) + .8 * peakAt(f, 620, .6) + .5 * peakAt(f, 1500, .7)) * Math.exp(-f / 3300) } },   // (task MU1)
  // many voices on "ah" (task MU1)
  choir: { gain: 1, every: 4, range: [45, 84], attack: .7, release: 1.1, bright: [1100, 4600], held: { spread: 34, wide: .85, breath: .0024, level: (f, n) => n ** -.9 * (.12 + 1.5 * peakAt(f, 690, .36) + .85 * peakAt(f, 1130, .24) + .22 * peakAt(f, 2650, .2)) } },   // (task MU1)
  // wet glass, sung with a finger: nearly pure, slowly beating (task MU1)
  halo: { gain: .8, every: 7, range: [55, 96], attack: .8, release: 1.6, bright: [2400, 7000], held: { spread: 5, wide: .6, level: (_f, n) => [0, 1, .13, .05, .012][n] ?? 0 } },   // (task MU1)
  // one bowed string (between a viola and a voice), its vibrato arriving late (task MU1)
  bow: { gain: 1, every: 4, range: [48, 93], attack: .16, release: .4, bright: [1100, 4400], held: { spread: 3.5, wide: .12, vibrato: [5.3, 13], breath: .0009, level: (f, n) => n ** -1.15 * (.4 + 1.2 * peakAt(f, 420, .5) + .9 * peakAt(f, 1050, .4) + .35 * peakAt(f, 2300, .35)) * Math.exp(-f / 3600) } },   // (task MU1)
  // soft horns, three or four together (task MU1)
  horn: { gain: 1, every: 5, range: [41, 77], attack: .24, release: .45, bright: [420, 2300], held: { spread: 9, wide: .4, level: (f, n) => n ** -.7 * Math.exp(-f / 760) * (.6 + .7 * peakAt(f, 440, .7)) } },   // (task MU1)
  // low strings: enough overtones that a small speaker still tells the note (task MU1)
  low: { gain: .62, every: 5, range: [28, 55], attack: .3, release: .7, bright: [800, 2200], held: { spread: 12, wide: .15, level: (f, n) => (n === 1 ? .5 : n ** -.6) * (1 + .7 * peakAt(f, 380, .8)) * Math.exp(-f / 760) } },   // (task MU1, G1225-01: more of it between 200 and 800 Hz)
  // a big soft skin struck with a felt beater: the skin's own uneven partials, the upper ones gone at once (task MU1)
  drum: { gain: .95, every: 6, range: [34, 60], attack: .003, release: .3, bright: [700, 3200], struck: { secs: 1.5, knock: .5, partials: (_f, m) => {   // (task MU1)
    const T = 1.1 * 2 ** (-(m - 40) / 24); return [[1, .8, T], [1.007, .3, T * .8], [1.594, .5, T * .5], [2.136, .34, T * .36], [2.296, .24, T * .3], [2.653, .2, T * .24], [2.918, .15, T * .2], [3.5, .11, T * .14], [4.06, .08, T * .1]]; } } },   // (task MU1)
};   // (task MU1)
export const MADE_RANGE: Record<MadeName, [number, number]> = Object.fromEntries(Object.entries(MADE).map(([k, r]) => [k, r.range])) as Record<MadeName, [number, number]>;   // (task MU1)
const MADE_RATE = 24000, LOOP = 1 << 17;   // (task MU1)
/** a struck note, a slice of partials at a time */ // (task MU1)
function* strike(R: Recipe, m: number, rnd: () => number): Generator<void, Float32Array> {   // (task MU1)
  const S = R.struck!, f = 440 * 2 ** ((m - 69) / 12), n = Math.round(S.secs * MADE_RATE), x = new Float32Array(n);   // (task MU1)
  for (const [r, a, T] of S.partials(f, m)) {   // (task MU1)
    // a turning pair of numbers gives a falling sine for two products a sample (task MU1)
    const w = 2 * Math.PI * f * r / MADE_RATE, d = Math.exp(-6.91 / (T * MADE_RATE)), c = Math.cos(w) * d, s = Math.sin(w) * d, p = rnd() * .6; let re = a * Math.cos(p), im = a * Math.sin(p);   // (task MU1)
    const end = Math.min(n, Math.round(T * 1.6 * MADE_RATE)); for (let i = 0; i < end; i++) { x[i] += im; const q = re * c - im * s; im = re * s + im * c; re = q; }   // (task MU1)
    yield;   // (task MU1)
  }   // (task MU1)
  // the hammer (or finger): a short dull knock under the note's start (task MU1)
  let l = 0, l2 = 0; const k = .06 + .1 * Math.min(1, f / 1500); for (let i = 0; i < MADE_RATE * .05; i++) { l += k * (rnd() * 2 - 1 - l); l2 += k * (l - l2); x[i] += l2 * S.knock * 2.2 * Math.exp(-i / MADE_RATE / .011); }   // (task MU1)
  const up = Math.round(MADE_RATE * R.attack), out = Math.round(MADE_RATE * .4); for (let i = 0; i < up; i++) x[i] *= .5 - .5 * Math.cos(Math.PI * i / up); for (let i = 0; i < out; i++) x[n - 1 - i] *= i / out;   // (task MU1)
  let e = 0; const h = Math.round(.35 * MADE_RATE); for (let i = 0; i < h; i++) e += x[i] * x[i]; const g = .16 / Math.sqrt(e / h + 1e-12); for (let i = 0; i < n; i++) x[i] *= g;   // (task MU1)
  return x;   // (task MU1)
}   // (task MU1)
/** a held sound that goes round without a seam: partials spread like many players', random phases, one inverse transform */ // (task MU1)
function* hold(R: Recipe, m: number, rnd: () => number): Generator<void, Float32Array> {   // (task MU1)
  const H = R.held!, N = LOOP, re = new Float32Array(N), im = new Float32Array(N), f0 = 440 * 2 ** ((m - 69) / 12), bin = MADE_RATE / N;   // (task MU1)
  for (let n = 1; n * f0 < MADE_RATE * .42; n++) {   // (task MU1)
    const a = H.level(n * f0, n); if (a < 1e-5) continue;   // (task MU1)
    const c = n * f0 / bin, w = Math.max(.7, c * (2 ** (H.spread / 1200) - 1)), lo = Math.max(1, Math.floor(c - 3.2 * w)), hi = Math.min(N / 2 - 1, Math.ceil(c + 3.2 * w)); let sum = 0;   // (task MU1)
    for (let i = lo; i <= hi; i++) sum += Math.exp(-(((i - c) / w) ** 2) * 2) ; const k = a / Math.sqrt(sum);   // (task MU1)
    for (let i = lo; i <= hi; i++) { const v = k * Math.exp(-(((i - c) / w) ** 2)), p = rnd() * Math.PI * 2; re[i] += v * Math.cos(p); im[i] += v * Math.sin(p); }   // (task MU1)
    yield;   // (task MU1, MU1-R2: one partial at a stroke, or the picture is held)
  }   // (task MU1)
  if (H.breath) for (let i = Math.round(300 / bin); i < 5200 / bin; i++) { if (!(i & 4095)) yield; const v = H.breath * (.3 + H.level(i * bin, 1)) * Math.sqrt(bin) * .9, p = rnd() * Math.PI * 2; re[i] += v * Math.cos(p); im[i] += v * Math.sin(p); }   // (task MU1)
  yield;   // (task MU1)
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }   // (task MU1)
  yield;   // (task MU1)
  for (let len = 2; len <= N; len <<= 1) {   // (task MU1)
    const h = len >> 1, co = new Float32Array(h), si = new Float32Array(h); for (let k = 0; k < h; k++) { co[k] = Math.cos(2 * Math.PI * k / len); si[k] = Math.sin(2 * Math.PI * k / len); }   // (task MU1)
    for (let i = 0; i < N; i += len) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, tr = re[b] * co[k] - im[b] * si[k], ti = re[b] * si[k] + im[b] * co[k]; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; }   // (task MU1)
    yield;   // (task MU1)
  }   // (task MU1)
  let e = 0; for (let i = 0; i < N; i++) e += re[i] * re[i]; const g = .16 / Math.sqrt(e / N + 1e-12); for (let i = 0; i < N; i++) re[i] *= g;   // (task MU1)
  return re;   // (task MU1)
}   // (task MU1)
/** the made sounds for one context: ask for the notes a piece needs well before it plays; each is worked out a slice at a time between frames */ // (task MU1)
export function createMadeBank(ctx: BaseAudioContext) {   // (task MU1)
  const bank = new Map<string, AudioBuffer>(), asked = new Set<string>(), jobs: { key: string; g: Generator<void, Float32Array> }[] = [];   // (task MU1)
  let air: AudioBuffer | null = null;   // (task MU1)
  let seed = 20261223, timer = 0; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };   // (task MU1)
  const rootOf = (name: MadeName, m: number) => { const e = MADE[name].every; return Math.round(m / e) * e; };   // (task MU1)
  const step = (ms: number) => { const t0 = performance.now(); while (jobs.length && performance.now() - t0 < ms) { const j = jobs[0], r = j.g.next(); if (r.done) { const b = ctx.createBuffer(1, r.value.length, MADE_RATE); b.getChannelData(0).set(r.value); bank.set(j.key, b); jobs.shift(); } } return jobs.length; };   // (task MU1)
  const later = () => { if (timer || !jobs.length) return; timer = setTimeout(() => { timer = 0; step(3); later(); }, 14) as unknown as number; };   // (task MU1)
  return {   // (task MU1)
    /** work these out (`now`: at once, for an offline render) */ // (task MU1)
    ask(notes: Iterable<[MadeName, number]>, now = false) { for (const [name, m] of notes) { const r = rootOf(name, m), key = name + r; if (asked.has(key)) continue; asked.add(key); jobs.push({ key, g: MADE[name].struck ? strike(MADE[name], r, rnd) : hold(MADE[name], r, rnd) }); } if (now) while (step(1e9)); else later(); },   // (task MU1)
    get: (name: MadeName, m: number) => { const r = rootOf(name, m), b = bank.get(name + r); return b ? { b, rate: 2 ** ((m - r) / 12) } : null; },   // (task MU1)
    /** a second of plain noise: what a finger, a felt, a bow's hair or a breath adds at the start of a played note */ // (task MU1)
    get air() { if (!air) { air = ctx.createBuffer(1, MADE_RATE, MADE_RATE); const d = air.getChannelData(0); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { a += .25 * (rnd() * 2 - 1 - a); b += .25 * (a - b); d[i] = b * 3; } /* dark: no hiss */ } return air; },   // (task MU1)
    get left() { return jobs.length; }, get bytes() { let n = 0; for (const b of bank.values()) n += b.length * 4; return n; },   // (task MU1)
  };   // (task MU1)
}   // (task MU1)
export type MadeBank = ReturnType<typeof createMadeBank>;   // (task MU1)
/** how a played note begins: the touch's own small noise [centre Hz at least, times the note's pitch, how narrow, level, seconds], how far under the pitch it starts (cents), and what noise stays in it */ // (task MU1)
const TOUCH: Partial<Record<MadeName, { noise: [number, number, number, number, number]; under?: number; stays?: number }>> = {   // (task MU1)
  felt: { noise: [240, 1, 1.4, .16, .05] }, harp: { noise: [700, 1.5, 1.4, .1, .03] }, chime: { noise: [900, 1, 1.4, .07, .03] },   // (task MU1)
  bow: { noise: [900, 2, 1.4, .12, .08], under: 26, stays: .01 }, horn: { noise: [520, 1.5, 1.4, .1, .07], under: 24, stays: .006 },   // (task MU1)
};   // (task MU1)
/** one made note into `to`: `vel` 0 … 1 is how hard (louder and brighter together). Held sounds are played twice from different places in the (task MU1)
 *  loop, one to each side: width from one buffer. Returns the players it started (0: not worked out yet) and when they stop */ // (task MU1)
export function playMade(ctx: BaseAudioContext, bank: MadeBank, to: AudioNode, name: MadeName, m: number, t: number, dur: number, vel: number, pan = 0, o: { attack?: number; release?: number; /** somebody plays it, by itself: its touch is heard, it leans into its pitch, a long one swells and gives */ lead?: boolean } = {}) {   // (task MU1)
  const R = MADE[name], got = bank.get(name, m); const off: (() => void)[] = []; if (!got) return { players: 0, end: t, off };   // (task MU1)
  const g = ctx.createGain(), lp = ctx.createBiquadFilter(), v = R.gain * vel ** 1.5, rel = o.release ?? R.release, nodes: AudioNode[] = [g, lp], clamp = (x: number) => Math.max(-1, Math.min(1, x));   // (task MU1)
  lp.type = 'lowpass'; lp.Q.value = .3; const top = R.bright[0] + (R.bright[1] - R.bright[0]) * vel; lp.connect(g); g.connect(to); g.gain.value = 0;   // (task MU1)
  let end: number; const srcs: AudioBufferSourceNode[] = [];   // (task MU1)
  const src = (p: number, at: number) => { const s = ctx.createBufferSource(), q = ctx.createStereoPanner(); s.buffer = got.b; s.playbackRate.value = got.rate; q.pan.value = clamp(p); s.connect(q); q.connect(lp); nodes.push(q); srcs.push(s); if (R.held) { s.loop = true; s.start(t, at); } else s.start(t); return s; };   // (task MU1)
  if (R.struck) {   // (task MU1)
    // struck: it rings by itself; when its written length is over the damper comes down (task MU1)
    end = Math.min(t + R.struck.secs / got.rate, t + dur + rel * 5); lp.frequency.value = top;   // (task MU1)
    g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + dur, rel); src(pan, 0);   // (task MU1)
  } else {   // (task MU1)
    const a = Math.min(o.attack ?? R.attack, dur * .6); end = t + dur + rel * 1.5; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, a / 2.6); g.gain.setTargetAtTime(0, t + dur, rel / 3.2); g.gain.setTargetAtTime(0, end - .12, .02);   // (task MU1)
    lp.frequency.setValueAtTime(top * .55, t); lp.frequency.linearRampToValueAtTime(top, t + Math.max(.05, a * 1.4)); lp.frequency.setTargetAtTime(top * .6, t + dur, rel / 2);   // (task MU1)
    const L = LOOP / MADE_RATE, at = (m * .731 + t * .377) % 1 * L, w = R.held!.wide; if (w < .2) src(pan, at); else { src(pan - w, at); src(pan + w, (at + L * .47) % L); g.gain.cancelScheduledValues(0); const half = v * .72; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(half, t, a / 2.6); g.gain.setTargetAtTime(0, t + dur, rel / 3.2); g.gain.setTargetAtTime(0, end - .12, .02); }   // (task MU1)
    if (o.lead && dur > 1.1) { const full = w < .2 ? v : v * .72; g.gain.setTargetAtTime(full * 1.16, t + a + dur * .12, dur * .16); g.gain.setTargetAtTime(full * .8, t + dur * .66, dur * .16); g.gain.setTargetAtTime(0, t + dur, rel / 3.2); }   // (task MU1)
    const V0 = R.held!.vibrato, V = V0 && o.lead ? [V0[0] * (.92 + .16 * Math.random()), V0[1] * (.65 + .6 * Math.random())] : V0; if (V && dur > .5) { const l = ctx.createOscillator(), d = ctx.createGain(), late = Math.min(.55, dur * .4); l.frequency.value = V[0]; d.gain.setValueAtTime(0, t); d.gain.setValueAtTime(0, t + late); d.gain.linearRampToValueAtTime(V[1], t + late + .7); l.connect(d); for (const s of srcs) d.connect(s.detune); l.start(t); l.stop(end); nodes.push(d); off.push(() => { l.disconnect(); l.connect(lp); l.stop(); } /* (AHEAD-1: it was pulled through the note alone, and would never end; through the note's own silent way it does) */); }   // (task MU1)
  }   // (task MU1)
  const H = o.lead ? TOUCH[name] : undefined; if (H) {   // (task MU1)
    const [hz, k, q, lv, secs] = H.noise, f = 440 * 2 ** ((m - 69) / 12), n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(), p = ctx.createStereoPanner(), stay = (H.stays ?? 0) * v; n.buffer = bank.air; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = Math.max(hz, f * k); bp.Q.value = q; p.pan.value = clamp(pan);   // (task MU1)
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(v * lv * (.75 + .5 * Math.random()), t + secs * .3); ng.gain.setTargetAtTime(stay, t + secs * .3, secs * .6); const stop = stay ? t + dur + .3 : t + secs * 6; if (stay) ng.gain.setTargetAtTime(0, t + dur, .06); n.connect(bp); bp.connect(ng); ng.connect(p); p.connect(to); n.start(t, Math.random() * .9); n.stop(stop); n.onended = () => { for (const x of [bp, ng, p]) x.disconnect(); }; off.push(() => n.stop());   // (task MU1)
    if (H.under) for (const s of srcs) { s.detune.setValueAtTime(-H.under * (.6 + .7 * Math.random()), t); s.detune.setTargetAtTime(0, t + .015, .045); }   // (task MU1)
  }   // (task MU1)
  for (const s of srcs) s.stop(end); srcs[0].onended = () => { for (const n of nodes) n.disconnect(); };   // (task MU1)
  off.push(() => { for (const s of srcs) s.stop(); } /* (AHEAD-1: only stopped; what is let go of here is never pulled again, so it never ends and stays for good. `onended` lets go) */); return { players: srcs.length, end, /** take it back: it has not sounded yet */ off };   // (task MU1)
}   // (task MU1)
/** a small hall for a score of its own: eight delays that feed each other, dulling as they go round, half to each side (no convolver: phones) */ // (task MU1)
export function createHall(ctx: BaseAudioContext, to: AudioNode, o: { secs?: number; dark?: number; level?: number } = {}) {   // (task MU1)
  const secs = o.secs ?? 2.6, input = ctx.createGain(), sum = ctx.createGain(), out = ctx.createGain(), first = ctx.createDelay(.2), cut = ctx.createBiquadFilter(); out.gain.value = o.level ?? 1; out.connect(to);   // (task MU1)
  cut.type = 'highpass'; cut.frequency.value = 170; first.delayTime.value = .019; input.connect(cut); cut.connect(first); sum.gain.value = -2 / 8;   // (task MU1)
  const L = ctx.createStereoPanner(), Rr = ctx.createStereoPanner(); L.pan.value = -.8; Rr.pan.value = .8; L.connect(out); Rr.connect(out);   // (task MU1)
  [.0311, .0373, .0421, .0467, .0533, .0593, .0677, .0733].forEach((d, i) => {   // (task MU1)
    const dl = ctx.createDelay(.2), lp = ctx.createBiquadFilter(), g = ctx.createGain(), mix = ctx.createGain(), inG = ctx.createGain(); dl.delayTime.value = d; lp.type = 'lowpass'; lp.Q.value = -3; lp.frequency.value = o.dark ?? 3000; g.gain.value = 10 ** (-3 * d / secs); inG.gain.value = i % 3 === 1 ? -.35 : .35;   // (task MU1)
    first.connect(inG); inG.connect(mix); mix.connect(dl); dl.connect(lp); lp.connect(g); g.connect(mix); g.connect(sum); sum.connect(mix); g.connect(i % 2 ? L : Rr);   // (task MU1)
  });   // (task MU1)
  return { input, out };   // (task MU1)
}   // (task MU1)
