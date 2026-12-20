import { audio } from '../sfx';

// (task FL1) The opening film's own sound, made in the page (no clips): the lab's small room (a fan, a chair, a key), the
// sky's one sung note becoming many, wind, the town's held breath and the long chord built from many voices, a child's
// small sound. Everything goes through the game's master gain (so the game's mute is the film's), and stops at the
// hand-over except what is asked to ring out. Voices are synthesised vowels ("ah", "oh"), never words.

type Node = AudioNode & { stop?: (t?: number) => void };

export function filmSound() {
  const A = audio();
  const live: { g: GainNode; srcs: Node[] }[] = [];
  let noiseBuf: AudioBuffer | null = null;
  const noise = (ctx: AudioContext) => {
    if (noiseBuf) return noiseBuf;
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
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
    s.connect(f).connect(o.g); s.start(o.t0);
    const srcs: Node[] = [s];
    if (sway) { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .13; lg.gain.value = lp * sway; lfo.connect(lg).connect(f.frequency); lfo.start(o.t0); srcs.push(lfo); }
    env(o.g, o.t0, vol, attack, Math.max(0, secs - attack - release), release); keep(o.g, srcs, o.t0 + secs);
  };
  /** one sung vowel: a few detuned saws through two formants, a slow swell; f Hz */
  const voice = (f: number, vol: number, secs: number, at = 0, vowel: 'ah' | 'oh' = 'ah', attack = .9, release = 1.4) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx;
    const mix = c.createGain(); mix.gain.value = .33;
    const fs = vowel === 'ah' ? [[730, 6], [1090, 8], [2440, 10]] : [[500, 6], [850, 8], [2400, 10]];
    for (const [ff, q] of fs) { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; mix.connect(bp).connect(o.g); }
    const srcs: Node[] = [];
    for (const d of [-7, 0, 6]) { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = d;
      const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 4.6 + Math.random(); vg.gain.value = 6; vib.connect(vg).connect(s.detune);
      s.connect(mix); s.start(o.t0); vib.start(o.t0); srcs.push(s, vib); }
    env(o.g, o.t0, vol, attack, Math.max(0, secs - attack - release), release); keep(o.g, srcs, o.t0 + secs);
  };
  /** a struck glass: inharmonic partials, a long ring */
  const glass = (f: number, vol = .05, at = 0) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx; const srcs: Node[] = [];
    for (const [k, v, d] of [[1, 1, 2.4], [2.76, .45, 1.2], [5.4, .22, .6], [8.9, .1, .3]]) {
      const s = c.createOscillator(), g = c.createGain(); s.type = 'sine'; s.frequency.value = f * k; g.gain.setValueAtTime(0, o.t0); g.gain.linearRampToValueAtTime(v, o.t0 + .004); g.gain.exponentialRampToValueAtTime(.0005, o.t0 + d);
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

  return {
    get on() { return !!A; },
    /** board 1: the room (fan, a chair once), held for `secs` */
    room(secs: number) { bed(.05, secs, 260, .15, .3, .25); bed(.012, secs, 900, 0, .3, .25); click(.05, 380, 1.4); },
    key() { click(.16, 2600); click(.08, 900, .012); },
    /** board 2: one sung note, then many (a chord gathering on it), with the wind */
    sky(secs: number) {
      voice(midi(62), .05, secs, 0, 'ah', 1.4, 3);
      [[69, 2.2], [66, 3.4], [74, 4.6], [57, 5.4], [78, 6.6], [50, 7.4]].forEach(([n, at]) => voice(midi(n), .028, secs - at, at, at > 5 ? 'oh' : 'ah', 1.6, 3));
      bed(.06, secs + 4, 700, .45, 2.5, 3);
    },
    /** board 3: the city's air: wind lighter, a struck glass as each word makes its thing */
    word(f = 880, at = 0) { glass(f, .05, at); glass(f * 1.5, .025, at + .05); },
    air(secs: number) { bed(.035, secs, 1200, .3, 1, 2); [[62, 0], [69, .2], [74, .4], [78, .6], [81, 1.2]].forEach(([n, at]) => voice(midi(n), .02, secs - at, at, 'oh', 2, 3)); },
    /** board 4: one held note under the man's breath; then bells and many voices at once, warm */
    held(secs: number) { voice(midi(57), .03, secs, 0, 'oh', 1.2, 1.5); },
    bells() { [0, 4, 7, 12].forEach((n, i) => glass(midi(72 + n) / 2, .06, i * .22)); [57, 61, 64, 69, 73].forEach((n, i) => voice(midi(n), .022, 5.5, .1 + i * .08, 'ah', .5, 2.5)); },
    /** board 5: the long rising chord built from the town's voices; then silence as his feet touch */
    gather(secs: number) {
      const ns = [45, 52, 57, 61, 64, 69, 73, 76, 81];
      ns.forEach((n, i) => voice(midi(n), .016 + i * .002, secs - i * (secs * .07), i * (secs * .07), i % 2 ? 'oh' : 'ah', 2.4, .4));
      bed(.02, secs, 500, .2, 2, .4);
    },
    laugh(at = 0) { [79, 83, 81].forEach((n, i) => glass(midi(n), .02, at + i * .12)); },
    /** everything still sounding fades in `secs` */
    stop(secs = .6) { if (!A) return; const t = A.ctx.currentTime; for (const L of live) { L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of L.srcs) s.stop?.(t + secs + .05); } live.length = 0; },
  };
}
export type FilmSound = ReturnType<typeof filmSound>;
