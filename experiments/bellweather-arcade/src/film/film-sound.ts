import { FILM } from '../worlds/first-words-film';
import { audio, canSound, onNewSound /* (task FS1) */, soundComes /* (task FS1, first sound) */ } from '../sfx';
import { roomAhead, roomAway } from '../kit/soundscape';   // (task FS1)
import { FIRST_WORDS_SOUND, RUN_SOUND } from '../worlds/first-words-sound';   // (task FS1)
import { VOICE_RATE, laugh as laughOf, wonder, whole, type Voice } from '../kit/voices';

// (task FL1) The opening film's own sound, made in the page (no clips): the lab's small room (a fan, a chair, a key), the
// sky's one sung note becoming many, wind, the town's held breath and the long chord built from many voices, a child's
// small sound. Everything goes through the game's master gain (so the game's mute is the film's), and stops at the
// hand-over except what is asked to ring out. Voices are synthesised vowels ("ah", "oh"), never words.

/** (task SN2, F05) who laughs under the tower: seven different people, from where, how far off, when (s after the light) */
const CROWD: (Voice & { pan: number; far: number; at: number; beats: number })[] = [
  // (task FS1, Astra 23 Dec: "the group starts and stops together and sounds staged") one of them laughs first, alone; it takes the others one by
  // one, and the last is still going when the rest have done
  { f0: 205, throat: 1.17, breath: .14, rate: 5, lively: 5, seed: 8, pan: -.35, far: 2600, at: -.1, beats: 4 },
  { f0: 116, throat: 1, breath: .1, rate: 4.4, lively: 4, seed: 3, pan: .5, far: 1700, at: .95, beats: 3 },
  { f0: 178, throat: 1.12, breath: .22, rate: 4.6, lively: 4, seed: 19, pan: .15, far: 1900, at: 1.5, beats: 8 },
  { f0: 290, throat: 1.31, breath: .16, rate: 4.4, lively: 6, seed: 33, pan: -.7, far: 2900, at: .62, beats: 6 },
  { f0: 98, throat: .97, breath: .14, rate: 3.8, lively: 3, seed: 41, pan: .8, far: 1300, at: 2.35, beats: 3 },
];
const CHILD: Voice = { f0: 305, throat: 1.34, breath: .2, rate: 4.4, lively: 6, seed: 5 };
type Node = AudioNode & { stop?: (t?: number) => void };
/** (task FS1, CR3c-05) not every browser can hold a gain where it is (cancelAndHoldAtTime): without it, from its level now */
const holdAt = (p: AudioParam, t: number) => { const q = p as AudioParam & { cancelAndHoldAtTime?: (t: number) => void }; if (q.cancelAndHoldAtTime) q.cancelAndHoldAtTime(t); else { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); } };
/** (task FS1, CR3c-04) the lab's room before the game's loop runs: the soundscape takes this same one over (kit/soundscape.ts) */
let roomAsked = false;   // (task FS1, first sound) it was asked for before there was any sound: it begins when there is
export const labRoom = () => { const A = audio(); roomAsked = !A; roomAhead(A, FIRST_WORDS_SOUND.quiet?.room.level ?? .02, RUN_SOUND.roomIn); };   // (task FS1, first sound)
onNewSound(() => { if (roomAsked) labRoom(); });   // (task FS1, first sound)
/** (task FS1) what the lab types and when, s from its first line (film/lab-first.ts `score`) */
export interface LabScore { strikes: { t: number; who: string; key: 'letter' | 'space' | 'back' }[]; waitAt: number; breath: number; since: number; talk: boolean }

export function filmSound() {
  let A = audio();   // (task FS1, first key: there may be none yet, or another one later)
  const live: { g: GainNode; srcs: Node[] }[] = [], UP = 10 ** (FILM.sound.lift / 20), HIT = 10 ** ((FILM.sound.strike - FILM.sound.lift) / 20);   // (task MU1, W1225-SUP-01)
  // the film's cues were written 13 to 17 dB under the morning's music, which has a lift of its own (kit/score.ts `loud`): theirs is one plain gain, so what is quiet among them stays as quiet beside the rest   // (task MU1)
  let up: GainNode | null = null; const bus = () => { const a = A!; if (up?.context !== a.ctx) { up = a.ctx.createGain(); up.gain.value = UP; up.connect(a.master); } return up!; };   // (task MU1)
  let labBus: { g: GainNode; srcs: Node[] } | null = null, labScore: LabScore | null = null, labZero = 0, labWatch = false;   // (task FS1)
  let labAsked: LabScore | null = null;   // (task FS1, first key)
  const labOff = (secs: number) => { const L = labBus; if (!A || !L) return; labBus = null; const t = A.ctx.currentTime; holdAt(L.g.gain, t); L.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of L.srcs) s.stop?.(t + secs + .05); setTimeout(() => L.g.disconnect(), secs * 1000 + 400); };   // (task FS1)
  let noiseBuf: AudioBuffer | null = null;
  const noise = (ctx: AudioContext) => {
    if (noiseBuf) return noiseBuf;
    const n = ctx.sampleRate * 11, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), x = Math.round(ctx.sampleRate * .4); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2 + w * .08; }   // brown, a little white
    for (let i = 0; i < x; i++) { const w = Math.random() * 2 - 1, k = i / x * Math.PI / 2; last = (last + .02 * w) / 1.02; d[i] = d[i] * Math.sin(k) + (last * 3.2 + w * .08) * Math.cos(k); }   // (task SN2) no seam where it goes round
    return (noiseBuf = b);
  };
  const out = (vol: number, at = 0) => { if (!A || !canSound()) return null; /* (task FS1, CR3c-03: before the first touch it would all wait and sound at once) */ const g = A.ctx.createGain(); g.gain.value = 0; g.connect(bus()); /* (task MU1) */ const t0 = A.ctx.currentTime + at; g.gain.setValueAtTime(0, t0); return { g, t0 }; };
  const env = (g: GainNode, t0: number, vol: number, attack: number, hold: number, release: number) => {
    g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.setValueAtTime(vol, t0 + attack + hold); g.gain.linearRampToValueAtTime(0, t0 + attack + hold + release);
  };
  const keep = (g: GainNode, srcs: Node[], until: number) => { const L = { g, srcs }; live.push(L); for (const s of srcs) s.stop?.(until + .05); const over = () => { const left = until - (A?.ctx.currentTime ?? 0); if (left > .05) { setTimeout(over, left * 1000 + 200); return; } /* (task FS1: the sound's clock stands while the game is paused or hidden) */ const i = live.indexOf(L); if (i >= 0) live.splice(i, 1); }; setTimeout(over, (until - (A?.ctx.currentTime ?? 0)) * 1000 + 200); };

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
    const srcs: Node[] = [];   // (task FS1)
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
    const o = out(vol, at); if (!o || !A) return; const c = A.ctx; const srcs: Node[] = [];   // (task FS1)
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
  let follow = 0, rising: { g: GainNode; srcs: Node[] }[] = [];   // (task HA1)
  const firstBreath = () => {
    const film = (window as Window & { __vlFilm?: { playing: boolean; t: number } }).__vlFilm;
    if (!film?.playing) return;
    if (rising.length && film.t >= FILM.cast.birth.land - FILM.sound.hold) all.hush(FILM.sound.hold * .6);   // (task MU1, W1225-SUP-01) quiet before the blow, so the blow is heard
    if (film.t < FILM.cast.birth.breath) { follow = requestAnimationFrame(firstBreath); return; }
    bed(.074, 1.15, 2150, .23, .64, .47);
    bed(.064, 1.05, 740, .3, .16, .87, 1.15);
    voice(midi(52), .021, 1.6, .85, 'oh', .35, 1.2);
    bed(.043, .45, 3200, 0, .12, .32, 2.18);
    bed(.052, .32, 1800, 0, .06, .25, 2.93);
  };
  const all = {   // (task FS1, first key)
    get on() { return !!A; },
    // (task SN2, G04) the lab's room is one sound, the soundscape's (worlds/first-words-sound.ts), from the title to the last shot. A
    // second one lay over it here, with a chair's two knocks 1.4 s in: the double tick heard on entering
    room(_secs: number) { /* heard there */ },
    /** (task FS1, F16, CR3c-04) the lab as long as the load lasts: its room; their keys, each hand its own; and if the city is still not there when they
     *  have done, the key, then the light: one far voice breathing with it, a second and a third joining. All of it is set ahead on the sound's own
     *  clock, so a page held by the building of the city holds none of it */
    lab(o: LabScore) {
      labAsked = o;   // (task FS1, first key)
      labRoom(); if (!A || !(canSound() || soundComes() /* (task FS1, first sound) */)) return; const c = A.ctx, now = c.currentTime, t0 = now - o.since, out = c.createGain(); out.connect(bus()); /* (task MU1) */ const srcs: Node[] = [];   // (task FS1)
      // (FS1-R2) the sound's clock stands while the page is hidden and the picture's does not: when it runs again, what is still to come is set anew from where they are   // (task FS1)
      if (labBus) labOff(.05); labBus = { g: out, srcs }; labScore = o; labZero = t0;   // (task FS1)
      // (twice, a moment apart: the first reading after the page was held may be an old one)   // (task FS1)
      if (!labWatch) { labWatch = true; const again = this.lab.bind(this), late = () => c.state === 'running' && !!labBus && !!labScore && Math.abs(c.currentTime - labScore.since - labZero) > .15;   // (task FS1)
        const look = () => { if (late()) setTimeout(() => { if (late()) again(labScore!); }, 120); }, every = setInterval(() => { if (labBus) look(); else { clearInterval(every); labWatch = false; c.removeEventListener('statechange', look); } }, 700); c.addEventListener('statechange', look); }   // (task FS1)
      if (o.talk) {
        // a key across a small room: the finger's dull knock, the bottom of its travel a moment after
        const dull = c.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 2300; dull.Q.value = .4; dull.connect(out);
        const keys = Array.from({ length: 6 }, (_, k) => { const r = c.sampleRate, n = Math.round(r * .075), b = c.createBuffer(1, n, r), d = b.getChannelData(0), f = 172 + 23 * k, gap = .011 + .002 * (k % 3);
          for (let i = 0; i < n; i++) { const t = i / r, u = t - gap; d[i] = (Math.random() * 2 - 1) * .5 * Math.exp(-t / .0035) + Math.sin(2 * Math.PI * f * t) * .32 * Math.exp(-t / .013) * Math.min(1, t / .0008) + (u > 0 ? (Math.random() * 2 - 1) * .34 * Math.exp(-u / .0055) + Math.sin(2 * Math.PI * f * .62 * u) * .4 * Math.exp(-u / .02) : 0); }
          return b; });
        for (const [i, s] of o.strikes.entries()) { const at = t0 + s.t; if (at < now + .01) continue; const n = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), gus = s.who === 'GUS';
          n.buffer = keys[(i * 5 + (i >> 2)) % 6]; n.playbackRate.value = (gus ? .88 : 1.12) * (s.key === 'space' ? .78 : 1) * (.96 + .08 * Math.random()); g.gain.value = (gus ? .085 : .066) * (s.key === 'space' ? 1.25 : s.key === 'back' ? 1.1 : .72 + .4 * Math.random()); p.pan.value = gus ? -.22 : .24;
          n.connect(g); g.connect(p); p.connect(dull); n.start(at); srcs.push(n); n.onended = () => { g.disconnect(); p.disconnect(); }; }
        const enter = t0 + o.waitAt; if (enter > now) for (const [d, v, r] of [[0, .121, .74], [.105, .042, 1]] /* (task MU1, F2: as loud as the key when the city is on time) */) { const n = c.createBufferSource(), g = c.createGain(); n.buffer = keys[1]; n.playbackRate.value = r; g.gain.value = v; n.connect(g); g.connect(dull); n.start(enter + d); srcs.push(n); }
      }
      // the light: sung, far off, never quite still; it swells as the light does (lab-first.ts begins its breath 1 s after the key)
      const lit = t0 + o.waitAt + 1, from = Math.max(now + .05, lit), beat = lit + o.breath / 4, far = c.createBiquadFilter(), sway = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();   // (task FS1)
      far.type = 'lowpass'; far.frequency.value = 900; far.Q.value = .4; sway.gain.value = .64; depth.gain.value = .3; lfo.frequency.value = 1 / o.breath; lfo.connect(depth).connect(sway.gain); lfo.start(beat + Math.max(0, Math.ceil((from - beat) / o.breath)) * o.breath); srcs.push(lfo); far.connect(sway).connect(out);   // (task FS1)
      for (const [n, at, v] of [[52, 0, .085], [59, 10.4, .06], [64, 20.8, .045]]) {
        const g = c.createGain(), mix = c.createGain(); const s0 = Math.max(from, lit + at); /* (a voice that should be there already comes in within 1.2 s) */ g.gain.value = 0; g.gain.setValueAtTime(0, s0); g.gain.linearRampToValueAtTime(v, Math.max(s0 + 1.2, lit + at + 5)); mix.gain.value = .3; for (const [ff, q] of [[500, 5], [850, 7]]) { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; mix.connect(bp).connect(g); }   // (task FS1)
        const dry = c.createGain(); dry.gain.value = .12; mix.connect(dry).connect(g); g.connect(far);
        for (const d of [-6, 5]) { const s = c.createOscillator(), vib = c.createOscillator(), vg = c.createGain(); s.type = 'sawtooth'; s.frequency.value = midi(n); s.detune.value = d; vib.frequency.value = 4.4 + Math.random() * .8; vg.gain.value = 5; vib.connect(vg).connect(s.detune); s.connect(mix); s.start(s0); vib.start(s0); srcs.push(s, vib); }   // (task FS1)
      }
      const air = c.createBufferSource(), af = c.createBiquadFilter(), ag = c.createGain(); air.buffer = noise(c); air.loop = true; af.type = 'bandpass'; af.frequency.value = 620; af.Q.value = .6; ag.gain.value = 0; ag.gain.setValueAtTime(0, from); ag.gain.linearRampToValueAtTime(.08, Math.max(from + 1.2, lit + 7)); air.connect(af).connect(ag).connect(far); air.start(from); srcs.push(air);   // (task FS1)
    },
    /** (task FZ1) the room goes in `secs`, whenever that is (it lasts as long as the city takes) */
    roomEnd(secs: number) { labAsked = null; roomAsked = false; /* (task FS1, first key, FS1-L3) */ if (!A) return; roomAway(A.ctx, secs); labOff(secs); },   // (task FS1)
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
    //  (task HA1, HA1-R1) three cues on the film's own clock (cast.ts): the voices are held until `hush` lets them go, and `strike` sounds when the light lands,
    //  however long the frames before it were
    arrival(down: number) {
      const n0 = live.length, over = 8;
      bed(.05, down + over, 420, .3, 2.6, .16); bed(.05, 2.9 + over, 2300, .5, 2.6, .14, down - 3);
      [45, 52, 57, 60, 64, 67, 69].forEach((n, i) => { const at = .2 + i * .78; voice(midi(n), .036, down - at + over, at, i % 2 ? 'oh' : 'ah', 1.3, .22); });
      rising = live.slice(n0); follow = requestAnimationFrame(firstBreath);
    },
    /** the breath before it strikes */
    hush(secs = .13) { if (!A) return; const t = A.ctx.currentTime; for (const L of rising) { holdAt(L.g.gain, t); L.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of L.srcs) s.stop?.(t + secs + .05); } rising = []; },
    strike(making: number) {
      this.hush(.05); const down = 0;
      const o = out(.3, down); if (o && A) { const c = A.ctx;
        const s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(92, o.t0); s.frequency.exponentialRampToValueAtTime(38, o.t0 + .5); g.gain.setValueAtTime(0, o.t0); g.gain.linearRampToValueAtTime(1, o.t0 + .012); g.gain.exponentialRampToValueAtTime(.001, o.t0 + 1.7); s.connect(g).connect(o.g); s.start(o.t0);
        o.g.gain.setValueAtTime(.3 * HIT, o.t0); /* (task MU1) */ keep(o.g, [s], o.t0 + 1.8); }
      bed(.16 * HIT, .9, 260, 0, .012, .85, down); /* (task MU1) */ bed(.05, 1.6, 900, .5, .12, 1.3, down + .05); bed(.02, making - .5, 5200, .4, .8, 1.2, down + .5);
      // the stones, as the ring passes them
      for (let i = 0; i < 22; i++) { const q = Math.pow(i / 21, 1.25) * 1.9 + .06, at = down + q, side = i % 2 ? 1 : -1, n = out(.03, at); if (!n || !A) continue; const c = A.ctx, s = c.createOscillator(), p = c.createStereoPanner(), g = c.createGain();
        s.type = 'triangle'; s.frequency.value = midi([57, 60, 64, 67, 69, 72][(i * 5) % 6]); p.pan.value = side * Math.min(.85, q * .5); g.gain.setValueAtTime(0, n.t0); g.gain.linearRampToValueAtTime(1, n.t0 + .004); g.gain.exponentialRampToValueAtTime(.001, n.t0 + .16); s.connect(g).connect(p).connect(n.g); s.start(n.t0);
        n.g.gain.setValueAtTime(.055 * (1 - .6 * i / 21), n.t0); keep(n.g, [s], n.t0 + .2); }
      // the plates coming home, thick at first and then one by one
      for (let i = 0; i < 60; i++) { const u = Math.pow((i + Math.random()) / 60, 1.5); click(.06 * (1 - .5 * u), 2600 + Math.random() * 3200, down + .7 + u * (making - .8)); }
    },
    /** he is whole: one low note, and one over it */
    whole() { voice(midi(45), .034, 3, 0, 'oh', .5, 2.2); voice(midi(60), .026, 3.4, .4, 'oh', .8, 2.4); },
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
      [0, 1, 3].forEach((i, k) => sayMade('w' + i, [.034, .024, .03][k], [0, .5, .23][k], CROWD[i].pan * .7, 1500));   // (task FS1: not three at once)
      CROWD.forEach((v, i) => sayMade('l' + i, [.062, .058, .05, .046, .05][i], .55 + v.at, v.pan, v.far));
    },
    /** everything still sounding fades in `secs` */
    stop(secs = .6) { cancelAnimationFrame(follow); if (!A) { labAsked = null; roomAsked = false; return; } /* (task FS1, FS1-L1) */ this.roomEnd(secs); /* (task FS1) */ const t = A.ctx.currentTime; for (const L of live) { holdAt(L.g.gain, t); /* (task FS1, CR3c-05) */ L.g.gain.linearRampToValueAtTime(0, t + secs); for (const s of L.srcs) s.stop?.(t + secs + .05); } live.length = 0; },
  };
  // (task FS1, first key) the sound came after the film had begun, or on another context: what is asked for from now on goes there, and the lab from where it is
  onNewSound(() => { A = audio(); live.length = 0; labBus = null; labWatch = false; if (labAsked) all.lab(labAsked); });
  return all;
}
export type FilmSound = ReturnType<typeof filmSound>;
