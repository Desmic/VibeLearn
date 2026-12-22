import { FILM } from '../worlds/first-words-film';
import { audio } from '../sfx';

// (task FL1) The opening film's own sound, made in the page (no clips): the lab's small room (a fan, a chair, a key), the
// sky's one sung note becoming many, wind, the town's held breath and the long chord built from many voices, a child's
// small sound. Everything goes through the game's master gain (so the game's mute is the film's), and stops at the
// hand-over except what is asked to ring out. Voices are synthesised vowels ("ah", "oh"), never words.

type Node = AudioNode & { stop?: (t?: number) => void };

export function filmSound() {
  const A = audio();
  const live: { g: GainNode; srcs: Node[] }[] = [];
  let roomBed: { g: GainNode; srcs: Node[] } | null = null;
  let noiseBuf: AudioBuffer | null = null;
  const noise = (ctx: AudioContext) => {
    if (noiseBuf) return noiseBuf;
    const n = ctx.sampleRate * 11, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2 + w * .08; }   // brown, a little white
    return (noiseBuf = b);
  };
  const out = (vol: number, at = 0) => { if (!A) return null; const g = A.ctx.createGain(); g.gain.value = 0; g.connect(A.master); const t0 = A.ctx.currentTime + at; g.gain.setValueAtTime(0, t0); return { g, t0 }; };
  const env = (g: GainNode, t0: number, vol: number, attack: number, hold: number, release: number) => {
    g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.setValueAtTime(vol, t0 + attack + hold); g.gain.linearRampToValueAtTime(0, t0 + attack + hold + release);
  };
  const keep = (g: GainNode, srcs: Node[], until: number) => { const L = { g, srcs }; live.push(L); for (const s of srcs) s.stop?.(until + .05); setTimeout(() => { const i = live.indexOf(L); if (i >= 0) live.splice(i, 1); }, (until - (A?.ctx.currentTime ?? 0)) * 1000 + 200); };

  /** a bed of filtered noise (the fan, the wind): `lp` Hz, swaying `sway` */
  const bed = (vol: number, secs: number, lp: number, sway = 0, attack = .6, release = .8, at = 0) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx;
    const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .7;
    s.connect(f).connect(o.g); s.start(o.t0, Math.random() * 1.9);
    const srcs: Node[] = [s];
    if (sway) { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .13; lg.gain.value = lp * sway; lfo.connect(lg).connect(f.frequency); lfo.start(o.t0); srcs.push(lfo); }
    env(o.g, o.t0, vol, attack, Math.max(0, secs - attack - release), release); keep(o.g, srcs, o.t0 + secs);
  };
  /** one sung vowel: a few detuned saws through two formants, a slow swell; f Hz */
  const voice = (f: number, vol: number, secs: number, at = 0, vowel: 'ah' | 'oh' = 'ah', attack = .9, release = 1.4, fall = 0) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx;
    const mix = c.createGain(); mix.gain.value = .27;
    const fs = vowel === 'ah' ? [[730, 6], [1090, 8], [2440, 10]] : [[500, 6], [850, 8], [2400, 10]];
    for (const [ff, q] of fs) { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; mix.connect(bp).connect(o.g); }
    const srcs: Node[] = [];
    for (const d of [-7, 0, 6]) { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f, o.t0); s.detune.value = d;
      if (fall) s.frequency.exponentialRampToValueAtTime(f * (1 - fall), o.t0 + secs);
      const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 4.6 + Math.random(); vg.gain.value = 6; vib.connect(vg).connect(s.detune);
      const body = c.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 680; body.Q.value = .5;
      s.connect(body).connect(mix);
      const dry = c.createGain(); dry.gain.value = .14; body.connect(dry).connect(o.g);
      s.start(o.t0); vib.start(o.t0); srcs.push(s, vib);
    }
    env(o.g, o.t0, vol, attack, Math.max(0, secs - attack - release), release); keep(o.g, srcs, o.t0 + secs);
  };
  /** a struck glass: inharmonic partials, a long ring */
  const glass = (f: number, vol = .05, at = 0) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx; const srcs: Node[] = [];
    for (const [k, v, d] of [[1, 1, 2.4], [2.76, .17, 1.2], [5.4, .055, .6], [8.9, .018, .3]]) {
      const s = c.createOscillator(), g = c.createGain(); s.type = 'sine'; s.frequency.value = f * k; g.gain.setValueAtTime(0, o.t0); g.gain.linearRampToValueAtTime(v, o.t0 + .033); g.gain.exponentialRampToValueAtTime(.0005, o.t0 + d);
      s.connect(g).connect(o.g); s.start(o.t0); srcs.push(s); }
    o.g.gain.setValueAtTime(vol, o.t0); keep(o.g, srcs, o.t0 + 2.5);
  };
  /** a short dry click (a key; a chair's knock lower) */
  const click = (vol: number, f: number, at = 0) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx;
    const s = c.createBufferSource(); s.buffer = noise(c); const hp = c.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = f; hp.Q.value = 1.4;
    s.connect(hp).connect(o.g); s.start(o.t0); o.g.gain.setValueAtTime(vol, o.t0); o.g.gain.exponentialRampToValueAtTime(.0005, o.t0 + .05); keep(o.g, [s], o.t0 + .08);
  };
  const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

  // First Word, E G A C. Leave the last note out until the city answers.
  const phrase = (at: number, beat: number, gain: number, count = 4) =>
    [52, 55, 57, 60].slice(0, count).forEach((n, i) =>
      voice(midi(n), gain, beat * 2.1, at + beat * i, i === 3 ? 'ah' : 'oh', beat * .43, beat * 1.2));
  // Follow the actor even if a frame stalls. A skip cancels the pending breath.
  let follow = 0;
  const firstBreath = () => {
    const film = (window as Window & { __vlFilm?: { playing: boolean; t: number } }).__vlFilm;
    if (!film?.playing) return;
    if (film.t < FILM.cast.birth.breath) { follow = requestAnimationFrame(firstBreath); return; }
    bed(.074, 1.15, 2150, .23, .64, .47);
    bed(.064, 1.05, 740, .3, .16, .87, 1.15);
    voice(midi(52), .021, 1.6, .85, 'oh', .35, 1.2);
    bed(.043, .45, 3200, 0, .12, .32, 2.18);
    bed(.052, .32, 1800, 0, .06, .25, 2.93);
  };
  return {
    get on() { return !!A; },
    room(secs: number) {
      const n = live.length; bed(.007, secs, 420, 0, .3, .25); roomBed = live[n] ?? null;
      click(.16, 380, 1.4); click(.08, 540, 1.48);
    },
    /** (task FZ1) the room goes in `secs`, whenever that is (it lasts as long as the city takes) */
    roomEnd(secs: number) { if (!A || !roomBed) return; const t = A.ctx.currentTime; roomBed.g.gain.cancelAndHoldAtTime(t); roomBed.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of roomBed.srcs) s.stop?.(t + secs + .05); roomBed = null; },
    key() { click(.38, 2200); click(.23, 750, .018); click(.17, 1600, .09); },
    sky(secs: number) {
      bed(.053, secs + 3, 830, .48, 3, 4);
      bed(.049, 5, 1850, .38, 2.7, 2.3, 2);
      voice(midi(48), .043, secs, 0, 'oh', 3, 4);
      phrase(1.4, 2.45, .065, 3);
      voice(midi(67), .032, 7, 5, 'ah', 2, 3);
    },
    word(f = 880, at = 0) {
      glass(f / 3, .029, at);
      bed(.052, .84, 1750, .2, .17, .66, at);
      if (f === 988) phrase(at + .12, 1.08, .049);
    },
    air(secs: number) {
      bed(.034, secs + 3, 630, .48, 1, 3);
      voice(midi(60), .048, 6, 0, 'oh', 1.4, 3);
      phrase(7, 1.47, .037);
    },
    held(secs: number) { voice(midi(52), .031, secs, 0, 'oh', 1.2, 1.5); },
    bells() { phrase(0, .65, .042); },
    gather(secs: number) {
      bed(.048, secs, 520, .3, 3, 1);
      [45, 52, 55, 57, 60, 64, 67].forEach((n, i) => {
        const at = i * .83;
        voice(midi(n), .038, secs - at, at, i % 2 ? 'oh' : 'ah', 1.5, .9);
      });
      // Leave the closed eyes in silence after a final, single voice.
      voice(midi(60), .028, 3.6, secs - .8, 'oh', .7, 2.8);
      follow = requestAnimationFrame(firstBreath);
    },
    laugh(at = 0) {
      // A breath catches, then releases in progressively shorter pulses. No sustained choir vowels.
      if (!A) return;
      const ctx = A.ctx;
      [0, .19, .326].forEach((d, i) => {
        const length = [.15, .11, .085][i], peak = [.016, .011, .006][i];
        bed(.042 - i * .009, length, 2150, 0, .018, length - .018, at + d);
        const pulse = out(peak, at + d + .014); if (!pulse) return;
        const s = ctx.createOscillator(), f = [304, 339, 282][i] * (at ? .78 : 1);
        s.type = 'triangle'; s.frequency.setValueAtTime(f * .76, pulse.t0);
        s.frequency.exponentialRampToValueAtTime(f, pulse.t0 + .025);
        s.frequency.exponentialRampToValueAtTime(f * .55, pulse.t0 + length);
        s.connect(pulse.g); s.start(pulse.t0);
        env(pulse.g, pulse.t0, peak, .018, 0, length - .018); keep(pulse.g, [s], pulse.t0 + length);
      });
    },
    /** everything still sounding fades in `secs` */
    stop(secs = .6) { cancelAnimationFrame(follow); if (!A) return; const t = A.ctx.currentTime; for (const L of live) { L.g.gain.cancelAndHoldAtTime(t); L.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of L.srcs) s.stop?.(t + secs + .05); } live.length = 0; },
  };
}
export type FilmSound = ReturnType<typeof filmSound>;
