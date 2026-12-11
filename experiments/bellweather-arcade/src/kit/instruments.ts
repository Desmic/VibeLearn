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
