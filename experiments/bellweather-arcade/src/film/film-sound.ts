import { FILM } from '../worlds/first-words-film';
import { audio } from '../sfx';
import { VOICE_RATE, laugh as laughOf, wonder, whole, type Voice } from '../kit/voices';

// (task FL1) The opening film's own sound, made in the page (no clips): the lab's small room (a fan, a chair, a key), the
// sky's one sung note becoming many, wind, the town's held breath and the long chord built from many voices, a child's
// small sound. Everything goes through the game's master gain (so the game's mute is the film's), and stops at the
// hand-over except what is asked to ring out. Voices are synthesised vowels ("ah", "oh"), never words.

/** (task SN2, F05) who laughs under the tower: seven different people, from where, how far off, when (s after the light) */
const CROWD: (Voice & { pan: number; far: number; at: number; beats: number })[] = [
  { f0: 205, throat: 1.17, breath: .14, rate: 5, lively: 5, seed: 8, pan: -.35, far: 2600, at: .1, beats: 5 },
  { f0: 116, throat: 1, breath: .1, rate: 4.4, lively: 4, seed: 3, pan: .5, far: 1700, at: .42, beats: 4 },
  { f0: 178, throat: 1.12, breath: .22, rate: 4.6, lively: 4, seed: 19, pan: .15, far: 1900, at: .85, beats: 6 },
  { f0: 290, throat: 1.31, breath: .16, rate: 4.4, lively: 6, seed: 33, pan: -.7, far: 2900, at: .6, beats: 4 },
  { f0: 98, throat: .97, breath: .14, rate: 3.8, lively: 3, seed: 41, pan: .8, far: 1300, at: 1.3, beats: 3 },
];
const CHILD: Voice = { f0: 305, throat: 1.34, breath: .2, rate: 4.4, lively: 6, seed: 5 };
type Node = AudioNode & { stop?: (t?: number) => void };

export function filmSound() {
  const A = audio();
  const live: { g: GainNode; srcs: Node[] }[] = [];
  let roomBed: { g: GainNode; srcs: Node[] } | null = null;
  let noiseBuf: AudioBuffer | null = null;
  const noise = (ctx: AudioContext) => {
    if (noiseBuf) return noiseBuf;
    const n = ctx.sampleRate * 11, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), x = Math.round(ctx.sampleRate * .4); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2 + w * .08; }   // brown, a little white
    for (let i = 0; i < x; i++) { const w = Math.random() * 2 - 1, k = i / x * Math.PI / 2; last = (last + .02 * w) / 1.02; d[i] = d[i] * Math.sin(k) + (last * 3.2 + w * .08) * Math.cos(k); }   // (task SN2) no seam where it goes round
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
      const s = c.createOscillator(), g = c.createGain(); s.type = 'sine'; s.frequency.value = f * k; g.gain.value = 0; g.gain.setValueAtTime(0, o.t0); g.gain.linearRampToValueAtTime(v, o.t0 + .033); g.gain.exponentialRampToValueAtTime(.0005, o.t0 + d);
      s.connect(g).connect(o.g); s.start(o.t0); srcs.push(s); }
    o.g.gain.setValueAtTime(vol, o.t0); keep(o.g, srcs, o.t0 + 2.5);
  };
  /** one side of a key's travel: a dull tick with a small body under it */
  const click = (vol: number, f: number, at = 0) => {
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx;
    const s = c.createBufferSource(); s.buffer = noise(c); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = .8;
    const b = c.createOscillator(), bg = c.createGain(); b.frequency.value = f / 6; bg.gain.value = .16; b.connect(bg).connect(o.g); b.start(o.t0);
    s.connect(bp).connect(o.g); s.start(o.t0, 1 + Math.random() * 8); o.g.gain.linearRampToValueAtTime(vol, o.t0 + .002); o.g.gain.exponentialRampToValueAtTime(.0005, o.t0 + .045); keep(o.g, [s, b], o.t0 + .06);
  };
  /** (task SN2, F05) a made voice (kit/voices.ts), worked out ahead while the sky is up, one at a time */
  const made = new Map<string, AudioBuffer>();
  const makeVoice = (id: string) => { if (!A || made.has(id)) return made.get(id); const [k, i] = [id[0], +id.slice(1)], x = whole(k === 'l' ? laughOf(CROWD[i], CROWD[i].beats) : k === 'w' ? wonder(CROWD[i], .9 + .12 * i) : laughOf(CHILD, 4)), b = A.ctx.createBuffer(1, x.length, VOICE_RATE); b.getChannelData(0).set(x); made.set(id, b); return b; };
  const ahead = () => ['w0', 'w1', 'w3', 'l0', 'l1', 'l2', 'l3', 'l4', 'c0'].forEach((id, i) => setTimeout(() => makeVoice(id), 400 + i * 350));
  const sayMade = (id: string, vol: number, at: number, pan: number, far: number) => {
    const b = makeVoice(id), o = out(vol, at); if (!b || !o || !A) return; const c = A.ctx, s = c.createBufferSource(), lp = c.createBiquadFilter(), p = c.createStereoPanner();
    s.buffer = b; lp.type = 'lowpass'; lp.frequency.value = far; lp.Q.value = .4; p.pan.value = pan; s.connect(lp).connect(p).connect(o.g); s.start(o.t0); o.g.gain.setValueAtTime(vol, o.t0); keep(o.g, [s], o.t0 + b.duration);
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
    // (task SN2, G04) the lab's room is one sound, the soundscape's (worlds/first-words-sound.ts), from the title to the last shot. A
    // second one lay over it here, with a chair's two knocks 1.4 s in: the double tick heard on entering
    room(_secs: number) { /* heard there */ },
    /** (task FZ1) the room goes in `secs`, whenever that is (it lasts as long as the city takes) */
    roomEnd(secs: number) { if (!A || !roomBed) return; const t = A.ctx.currentTime; roomBed.g.gain.cancelAndHoldAtTime(t); roomBed.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of roomBed.srcs) s.stop?.(t + secs + .05); roomBed = null; },
    key() { click(.3, 1150); click(.12, 1700, .105); },   // down, and up (task SN2: it was three bare bursts of noise)
    sky(secs: number) {
      ahead();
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
    /** (task HA1) the arrival. Their voices rise one on another as the day goes and the stars come down; the breath before it strikes is
     *  empty; the strike is low and soft, more felt than heard; the ring goes out over the stone in small dull notes, quicker then
     *  slower, to both sides; then only a fine dry whisper, plates finding their places, closing up to one low note as he is whole */
    arrival(down: number, making: number) {
      bed(.05, down, 420, .3, 2.6, .16); bed(.05, 2.9, 2300, .5, 2.6, .14, down - 3);
      [45, 52, 57, 60, 64, 67, 69].forEach((n, i) => { const at = .2 + i * .78; voice(midi(n), .036, down - at - .12, at, i % 2 ? 'oh' : 'ah', 1.3, .22); });
      const o = out(.3, down); if (o && A) { const c = A.ctx;
        const s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(92, o.t0); s.frequency.exponentialRampToValueAtTime(38, o.t0 + .5); g.gain.setValueAtTime(0, o.t0); g.gain.linearRampToValueAtTime(1, o.t0 + .012); g.gain.exponentialRampToValueAtTime(.001, o.t0 + 1.7); s.connect(g).connect(o.g); s.start(o.t0);
        o.g.gain.setValueAtTime(.3, o.t0); keep(o.g, [s], o.t0 + 1.8); }
      bed(.16, .9, 260, 0, .012, .85, down); bed(.05, 1.6, 900, .5, .12, 1.3, down + .05); bed(.02, making - .5, 5200, .4, .8, 1.2, down + .5);
      // the stones, as the ring passes them
      for (let i = 0; i < 22; i++) { const q = Math.pow(i / 21, 1.25) * 1.9 + .06, at = down + q, side = i % 2 ? 1 : -1, n = out(.03, at); if (!n || !A) continue; const c = A.ctx, s = c.createOscillator(), p = c.createStereoPanner(), g = c.createGain();
        s.type = 'triangle'; s.frequency.value = midi([57, 60, 64, 67, 69, 72][(i * 5) % 6]); p.pan.value = side * Math.min(.85, q * .5); g.gain.setValueAtTime(0, n.t0); g.gain.linearRampToValueAtTime(1, n.t0 + .004); g.gain.exponentialRampToValueAtTime(.001, n.t0 + .16); s.connect(g).connect(p).connect(n.g); s.start(n.t0);
        n.g.gain.setValueAtTime(.055 * (1 - .6 * i / 21), n.t0); keep(n.g, [s], n.t0 + .2); }
      // the plates coming home, thick at first and then one by one
      for (let i = 0; i < 60; i++) { const u = Math.pow((i + Math.random()) / 60, 1.5); click(.06 * (1 - .5 * u), 2600 + Math.random() * 3200, down + .7 + u * (making - .8)); }
      voice(midi(45), .034, 3, down + making - .1, 'oh', .5, 2.2); voice(midi(60), .026, 3.4, down + making + .3, 'oh', .8, 2.4);
      follow = requestAnimationFrame(firstBreath);
    },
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
    /** (task SN2, F05) at the tower, a breath of wonder and then several people's own laughs, none together; at the tie, one child */
    laugh(at = 0) {
      if (!A) return; const film = (window as Window & { __vlFilm?: { t: number } }).__vlFilm;
      if ((film?.t ?? 0) >= FILM.cast.birth.start) { sayMade('c0', .1, .05, -.12, 3600); return; }
      if (at) return;   // (the second call was the same laugh a quarter of a second later)
      [0, 1, 3].forEach((i, k) => sayMade('w' + i, .034, .02 + .11 * k, CROWD[i].pan * .7, 1500));
      CROWD.forEach((v, i) => sayMade('l' + i, [.062, .058, .05, .046, .05][i], .55 + v.at, v.pan, v.far));
    },
    /** everything still sounding fades in `secs` */
    stop(secs = .6) { cancelAnimationFrame(follow); if (!A) return; const t = A.ctx.currentTime; for (const L of live) { L.g.gain.cancelAndHoldAtTime(t); L.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of L.srcs) s.stop?.(t + secs + .05); } live.length = 0; },
  };
}
export type FilmSound = ReturnType<typeof filmSound>;
