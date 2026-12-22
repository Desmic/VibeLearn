// Tiny synthesized sound kit (no files to download) plus phone haptics.
// Every game in VibeLearn can reuse it: pop for taps, catch for success in the
// small, chime for a solved puzzle, boing for a funny mistake, whoosh, zap.
// Audio starts on the first user gesture (browser rule); muting is remembered.

import { onSetting } from './kit/settings';

let ctx: AudioContext | null = null, master: GainNode | null = null, fxBus: GainNode | null = null;
let vMaster = 1, vFx = 1;   // player volumes (kit/settings: 'volume.master', 'volume.effects')
let muted = (() => { try { return localStorage.getItem('bellweather.mute') === '1'; } catch { return false; } })();
const ensure = () => {
  if (!ctx) { try { ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = muted ? 0 : .5 * vMaster; master.connect(ctx.destination); fxBus = ctx.createGain(); fxBus.gain.value = vFx; fxBus.connect(master); } catch { return null; } }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};
onSetting('volume.master', 1, v => { vMaster = v; if (master && !muted) master.gain.value = .5 * v; });
onSetting('volume.effects', 1, v => { vFx = v; if (fxBus) fxBus.gain.value = v; });
if (typeof window !== 'undefined') for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => ensure(), { once: false, passive: true });

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = .3, slide = 0, delay = 0) {
  const c = ensure(); if (!c || !master || muted) return;
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  const log = (globalThis as { __vlToneLog?: object[] }).__vlToneLog; if (log && log.length < 2000) log.push({ t: +t0.toFixed(3), f: Math.round(freq), vol, dur });   // tests: what sounded
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  o.connect(g); g.connect(fxBus ?? master); o.start(t0); o.stop(t0 + dur + .02);
}
function noise(dur: number, vol = .2, from = 1800, to = 300, delay = 0) {
  const c = ensure(); if (!c || !master || muted) return;
  const t0 = c.currentTime + delay, b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(fxBus ?? master); s.start(t0);
}
// (task SN1) the materials' voices: an oscillator with its own attack and curve, and shaped noise (any filter, its own
// attack, an optional flutter: the gain beating `beat` times a second)
let white: AudioBuffer | null = null;
function osc(f: number, dur: number, o: { type?: OscillatorType; vol?: number; attack?: number; slide?: number; delay?: number; lp?: number } = {}) {
  const c = ensure(); if (!c || !master || muted) return;
  const t0 = c.currentTime + (o.delay ?? 0), n = c.createOscillator(), g = c.createGain(), v = o.vol ?? .2, a = o.attack ?? .005;
  n.type = o.type ?? 'sine'; n.frequency.setValueAtTime(f, t0); if (o.slide) n.frequency.exponentialRampToValueAtTime(Math.max(30, f + o.slide), t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(.0005, t0 + Math.max(a + .01, dur));
  let last: AudioNode = n; if (o.lp) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp; n.connect(lp); last = lp; }
  last.connect(g); g.connect(fxBus ?? master); n.start(t0); n.stop(t0 + dur + .05); n.onended = () => { n.disconnect(); g.disconnect(); };
}
function shaped(dur: number, o: { vol?: number; type?: BiquadFilterType; from?: number; to?: number; q?: number; attack?: number; delay?: number; beat?: number } = {}) {
  const c = ensure(); if (!c || !master || muted) return;
  if (!white || white.sampleRate !== c.sampleRate) { white = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t0 = c.currentTime + (o.delay ?? 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), v = o.vol ?? .15, a = o.attack ?? .003;
  s.buffer = white; s.loop = true; f.type = o.type ?? 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.from ?? 1200, t0); f.frequency.exponentialRampToValueAtTime(o.to ?? o.from ?? 1200, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a);
  if (o.beat) { const step = 1 / o.beat; for (let t = a; t < dur - step; t += step) { const k = Math.max(.05, 1 - t / dur); g.gain.setValueAtTime(v * k, t0 + t); g.gain.linearRampToValueAtTime(v * k * .18, t0 + t + step * .55); } }
  g.gain.exponentialRampToValueAtTime(.0005, t0 + Math.max(a + .01, dur));
  s.connect(f); f.connect(g); g.connect(fxBus ?? master); s.start(t0, Math.random()); s.stop(t0 + dur + .05); s.onended = () => { s.disconnect(); g.disconnect(); };
}
/** what a made thing is made of (task SN1): each its own attack and brightness */
export type Material = 'cloth' | 'glass' | 'wood' | 'wings' | 'water' | 'stone' | 'light' | 'thing';
/** the solved problem's small cadences (felt notes, MIDI): one at a time, never the same twice running */
const CADENCES: number[][] = [[67, 72], [76, 74, 72], [69, 72]];
let lastCadence = -1, cadenceAt = -1e9;
const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** a felt note: a soft hammer, two partials, a long fall (not a bell) */
const felt = (m: number, v: number, delay: number, len = 1.4) => { const f = midiHz(m); osc(f, len, { vol: v, attack: .008, delay, lp: 1800, type: 'triangle' }); osc(f * 2, len * .45, { vol: v * .22, attack: .006, delay }); };
/** the shared audio graph (voices play through the same master, so Sound off mutes them too) */
export function audio(): { ctx: AudioContext; master: GainNode } | null { const c = ensure(); return c && master ? { ctx: c, master } : null; }
const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* not on this device */ } };

export const sfx = {
  // (task AV5) The wall gathers pressure. The opening shares its fifth, with air above it.
  wallPress() {
    osc(110, 1.92, { vol: .082, attack: 1.48, slide: 6 });
    osc(220, 1.85, { vol: .042, attack: 1.4, slide: 15 });
    osc(165, .94, { vol: .035, attack: .12 });
  },
  wallBack() {
    osc(116, .73, { vol: .067, attack: .058, slide: -19 });
    shaped(.52, { vol: .061, from: 470, to: 210, attack: .055 });
  },
  seamPress() {
    shaped(2.28, { vol: .047, from: 520, to: 1510, q: 2, attack: .74 });
    osc(294, 2.37, { vol: .046, attack: .34 });
    osc(440, 1.95, { vol: .029, attack: .76, delay: .29 });
  },
  seamBack() { osc(220, 1.05, { vol: .043, attack: .1 }); },
  seamAnswer() {
    osc(440, 1.61, { vol: .048, attack: .11, delay: .05 });
    osc(587.3, 1.7, { vol: .031, attack: .21, delay: .24 });
    shaped(1.24, { vol: .033, from: 890, to: 1720, attack: .29, q: 2 });
  },
  get muted() { return muted; },
  setMuted(v: boolean) { muted = v; if (master) master.gain.value = v ? 0 : .5 * vMaster; try { localStorage.setItem('bellweather.mute', v ? '1' : '0'); } catch { /* private mode */ } },
  tap() { tone(660, .08, 'triangle', .18); },
  pop() { tone(420, .12, 'sine', .28, 380); },
  catch() { tone(520, .09, 'triangle', .25); tone(780, .14, 'triangle', .25, 0, .07); buzz(15); },
  place() { tone(300, .1, 'square', .08); tone(600, .12, 'sine', .2, 0, .04); },
  /** a hand bell: note is a step on a pentatonic scale (0 = C5); bells ring with inharmonic partials */
  bell(note = 0, v = 1, delay = 0) { sfx.bellAt(523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14][((note % 7) + 7) % 7] / 12), v, delay); },
  /** a bell at any pitch (Hz), after `delay` seconds */
  bellAt(f: number, v = 1, delay = 0) { tone(f, 1.3, 'sine', .12 * v, 0, delay); tone(f * 2.76, .55, 'sine', .04 * v, 0, delay); tone(f * 5.4, .22, 'sine', .02 * v, 0, delay); },
  chime() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'sine', .22, 0, i * .09)); buzz([20, 40, 20]); },
  star(i: number) { tone(880 + i * 220, .25, 'sine', .25); tone(1320 + i * 330, .2, 'triangle', .1, 0, .05); buzz(12); },
  boing() { tone(220, .45, 'sine', .35, -120); tone(330, .3, 'triangle', .12, -160, .05); buzz(40); },
  surf(turn: boolean) {
    noise(turn ? .78 : 1.18, turn ? .17 : .066, turn ? 4300 : 1750, 460);
    if (turn) noise(.56, .085, 620, 2850, .18);
  },
  whoosh() { noise(.6, .25, 2500, 300); },
  zap() { noise(.3, .3, 4000, 900); tone(1200, .25, 'sawtooth', .08, -1000); buzz([30, 20, 60]); },
  static() { noise(.9, .12, 3000, 2800); noise(.5, .08, 1200, 1100, .3); },
  hum(k = 1) { tone(110 + 40 * k, .5, 'sine', .08 * k); },
  whisper() {
    osc(147, 1.1, { vol: .061, slide: -32, attack: .065 });
    shaped(.76, { vol: .069, from: 1040, to: 420, attack: .12 });
  },
  /** a word arriving: a small round tock, low (task SN1: under 1.1 kHz, never in the birds' register, 2.4 kHz up) */
  tick() { osc(620 + Math.random() * 180, .07, { vol: .06, attack: .004, slide: -90 }); osc(1240 + Math.random() * 200, .03, { vol: .012, attack: .002 }); },
  glitch() { noise(.18, .12, 5000, 1500); tone(90, .15, 'sawtooth', .05); },
  hmm() { tone(330, .12, 'sine', .07); tone(262, .16, 'sine', .07, 0, .1); },
  /** walking into an edge: a soft, low knock */
  bump() { tone(170, .09, 'sine', .14, -50); buzz(8); },
  /** distant thunder / an engine's rumble: low and long */
  rumble(k = 1) { noise(1.8, .32 * k, 260, 50); tone(48, 1.4, 'sine', .22 * k, -10); buzz([40, 60, 80]); },
  thud() { tone(90, .25, 'sine', .4, -40); buzz(60); },
  speak(n = 3) { for (let i = 0; i < n; i++) tone(500 + Math.random() * 400, .07, 'square', .06, 0, i * .09); },
  // (task PF1) the limits: beads, the ribbon, the ghosts. `wild` (0..1) puts them out of tune.
  /** one bead leaving the chest: a soft pluck, rising along the sentence */
  pluck(i: number, n: number, wild = 0, delay = 0) { const step = [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5), cents = (Math.random() - .5) * wild * 90;
    const f = 392 * 2 ** ((step + cents / 100) / 12); tone(f, .16, 'triangle', .1 + .02 * Math.min(1, n / 12), 0, delay); tone(f * 2, .08, 'sine', .03, 0, delay); },
  /** a bead coming back from the bell */
  refill(i: number, n: number) { tone(880 * 2 ** ((i / Math.max(1, n)) * 12 / 12), .05, 'sine', .035); },
  /** a thread snaps: a snap, and the oldest note fading */
  snap() { noise(.09, .16, 5200, 2400); tone(1250, .06, 'square', .04, -500); tone(330, 1.3, 'sine', .07, -90, .05); },
  /** the piece underfoot creaks while it is pale */
  creak() { tone(118 + Math.random() * 20, .22, 'triangle', .07, -40); },
  /** a likely thing lands on a chord */
  chord(wild = 0, delay = 0) { [262, 330, 392, 523].forEach((f, i) => tone(f * (1 + (Math.random() - .5) * wild * .05), .9, 'sine', .09, 0, delay + i * .02)); },
  /** an unlikely thing sparkles in out of tune */
  offKey(delay = 0) { [1480, 1567, 1397, 1661].forEach((f, i) => tone(f * (1 + (Math.random() - .5) * .04), .14, 'triangle', .045, 0, delay + i * .06)); },
  /** a short run of notes along a thread to what shaped a thing */
  run(share = 1, delay = 0) { [523, 659, 784].forEach((f, i) => tone(f * (1 + share * .5), .09, 'sine', .05, 0, delay + i * .07)); },
  /** a ghost's hum (likelier: lower) */
  ghostHum(f: number, v = 1, delay = 0) { tone(f, 1.1, 'sine', .07 * v, 0, delay); tone(f * 2, .8, 'sine', .02 * v, 0, delay + .03); },
  /** the loud end of a challenge */
  fanfare() { [[392, 494, 587], [440, 554, 659], [523, 659, 784, 1047]].forEach((c, k) => c.forEach(f => { tone(f, k === 2 ? 1.4 : .32, 'sawtooth', .035, 0, k * .26); tone(f, k === 2 ? 1.6 : .36, 'sine', .07, 0, k * .26); })); buzz([30, 40, 30, 40, 90]); },
  // ── (task SN1) a made thing sounds like what it is; a solve has its own small cadence ──
  air() { shaped(.75, { vol: .038, from: 750, to: 390, q: .66, attack: .2 }); }, // (task AV5) P05
  expand() {
    osc(78, .83, { vol: .105, attack: .19, slide: 90, type: 'triangle', lp: 440 });
    shaped(.7, { vol: .12, from: 290, to: 1200, attack: .23 });
    buzz(35);
  },
  scatter() {
    [0, .088, .164, .29, .48].forEach((delay, i) => {
      osc(245 + 37 * i, .13, { vol: .061 - .007 * i, slide: -55, delay });
      shaped(.08, { vol: .08, from: 1800, to: 710, delay });
    });
  },
  paper() {
    shaped(.18, { vol: .128, from: 3700, to: 1400, attack: .032 });
    shaped(.83, { vol: .15, from: 1300, to: 3100, attack: .14, delay: .11, beat: 12 });
  },
  syllable() {
    shaped(.14, { vol: .052, from: 850, to: 1600, attack: .024 });
    osc(205 + Math.random() * 28, .18, { vol: .029, attack: .026, slide: 55, type: 'triangle' });
  },
  /** a thing made of `m` arrives: cloth snaps and flutters; glass rings; wood knocks; wings beat; water splashes; stone is
   *  a dull knock; light a soft slow shimmer; a thing of nothing in particular a soft pop */
  made(m: Material = 'thing') {
    switch (m) {
      case 'cloth': shaped(.05, { vol: .34, from: 1900, to: 1100, q: 1.6, attack: .002 }); shaped(.55, { vol: .2, from: 760, to: 520, q: 1.2, attack: .03, delay: .05, beat: 15 }); break;
      case 'glass': for (const [k, v, d] of [[1, .07, 1.5], [2.32, .03, .8], [3.96, .016, .4]]) osc(784 * k, d, { vol: v, attack: .0015 }); shaped(.006, { vol: .05, type: 'highpass', from: 6000, attack: .001 }); break;
      case 'wood': for (const [d, f, v] of [[0, 360, .135], [.12, 420, .084]]) { osc(f, .1, { vol: v, attack: .002, slide: -50, delay: d }); osc(f * 2.9, .03, { vol: v * .2, attack: .001, delay: d }); shaped(.02, { vol: v * .4, from: 900, q: 1.5, attack: .001, delay: d }); } break;
      case 'wings': // (task AV5) P05
        for (const [delay, v] of [[0, 1], [.23, .7], [.415, .41]]) {
          shaped(.26, { vol: .14 * v, from: 690, to: 260, q: .72, attack: .059, delay });
          osc(157, .16, { vol: .042 * v, attack: .039, slide: -57, delay });
        }
        break;
      case 'water': shaped(.38, { vol: .22, from: 1900, to: 520, q: 1.6, attack: .004 }); for (const d of [.14, .22, .33]) osc(900 + Math.random() * 300, .05, { vol: .035, attack: .002, slide: 700, delay: d }); break;
      case 'stone': sfx.knock(); break;
      case 'light': for (const [f, d] of [[659.25, 0], [987.75, .11]]) osc(f, 1.1, { vol: .028, attack: .09, delay: d }); break;
      default: osc(330, .14, { vol: .16, attack: .006, slide: 190 }); break;
    }
    buzz(12);
  },
  /** a letter block meets stone: a dull knock */
  knock(v = 1) { osc(135 + Math.random() * 20, .13, { vol: .17 * v, attack: .002, slide: -45 }); shaped(.06, { vol: .07 * v, type: 'lowpass', from: 420, attack: .001 }); buzz(6); },
  /** a latch lifts: two small clicks and the catch ringing once, short */
  latch() {
    shaped(.043, { vol: .13, from: 2700, to: 1200, attack: .002 });
    osc(460, .088, { vol: .078, attack: .002, slide: -70, delay: .085 });
    osc(1460, .21, { vol: .024, attack: .002, delay: .09 });
  },
  // (task AV5) N07. Each lock adds a voice.
  grain() {
    const f = [294, 330, 392, 440, 523][Math.floor(Math.random() * 5)];
    osc(f, .32, { vol: .031, attack: .016 });
    osc(f * 2.04, .14, { vol: .009, attack: .009 });
  },
  ripple(index: number) {
    felt([62, 67, 69][index] ?? 69, .074, 0);
    osc(294, 1.62, { vol: .037, attack: .14 });
    if (index >= 1) osc(587, 1.18, { vol: .039, attack: .08, delay: .19 });
    if (index === 2) felt(72, .064, .41);
  },
  // (task AV5) S02. The seal draws nearer with each word.
  advance(beat: number) {
    const k = Math.min(beat, 4);
    osc(147, 1.45, { vol: .052 + k * .011, attack: .096, slide: -12 });
    osc(294, .82, { vol: .016 + k * .008, attack: .046, slide: -17 });
    shaped(.76, { from: 440, to: 730 + k * 180, vol: .066, attack: .22 });
  },
  setback(losses: number) {
    const last = losses >= 2;
    felt(last ? 45 : 50, .12, .12);
    shaped(.68, { from: 1310, to: 210, vol: .115, attack: .034, delay: .08 });
    if (last) osc(110, 1.9, { vol: .092, attack: .19, slide: -24, delay: .28 });
  },
  fracture(index: number) {
    shaped(.28, { vol: .14, from: 1560, to: 200, attack: .006, delay: .12 });
    osc(184 - 24 * index, .74, { vol: .082, slide: -45, delay: .12, type: 'triangle' });
    shaped(.51, { vol: .07, from: 2700, to: 650, attack: .045, delay: .26, beat: 19 });
  },
  /** a lift into flight: air rising under it, slow to start */
  lift() { shaped(1.15, { vol: .1, from: 320, to: 2100, q: .9, attack: .45 }); osc(196, 1.1, { vol: .045, attack: .4, slide: 196 }); },
  /** a solved problem: one small cadence of felt notes (three figures in turn, never the same twice running; a second one
   *  within `gap` s of the last is left out, so the first lands alone) */
  cadence(gap = 5) {
    const c = ensure(); if (!c) return; if (c.currentTime - cadenceAt < gap) return; cadenceAt = c.currentTime;
    let i = Math.floor(Math.random() * CADENCES.length); if (i === lastCadence) i = (i + 1) % CADENCES.length; lastCadence = i;
    CADENCES[i].forEach((m, j, a) => felt(m, j === a.length - 1 ? .09 : .07, j * .2, j === a.length - 1 ? 1.8 : .9)); buzz([15, 30, 15]);
  },
  /** a word kept (read, met): one low felt note and a breath of air, no figure */
  kept() { felt(64, .055, 0, 1.1); shaped(.25, { vol: .025, from: 700, to: 1100, q: .8, attack: .06 }); },
  /** a soft low swell, no chime (a thing rising in a hushed scene) */
  swell(level = 1) { for (const [f, v] of [[98, .011], [147, .006]]) osc(f, 2.8, { vol: v * level, attack: 1.2, lp: 500, type: 'triangle' }); },
  /** (task SN1) a game may re-voice a call by name (`[name, args]`, null: silence, undefined: as called), without changing
   *  the caller (worlds/first-words-sound.ts) */
  route(fn: ((name: string, args: unknown[]) => [string, unknown[]] | null | undefined) | null) { router = fn; },
};
let router: ((name: string, args: unknown[]) => [string, unknown[]] | null | undefined) | null = null, routing = false;
// (task SN1) what sounded, by name, on the audio clock: a probe sets `__vlSfxLog = []` to hear without ears
// (tools/probes/sn1listen.mjs); nothing is kept otherwise. A routed call is logged as `asked>played`.
const raw: Record<string, (...a: unknown[]) => unknown> = {};
const logSfx = (name: string) => { const L = (globalThis as { __vlSfxLog?: { t: number; name: string }[] }).__vlSfxLog; if (L && ctx && L.length < 5000) L.push({ t: +ctx.currentTime.toFixed(3), name }); };
for (const k of Object.keys(sfx) as (keyof typeof sfx)[]) {
  const d = Object.getOwnPropertyDescriptor(sfx, k); if (!d || typeof d.value !== 'function' || k === 'setMuted' || k === 'route') continue;
  const f = raw[k] = d.value as (...a: unknown[]) => unknown;
  (sfx as Record<string, unknown>)[k] = (...a: unknown[]) => {
    if (router && !routing) {
      let to: [string, unknown[]] | null | undefined; routing = true; try { to = router(k, a); } catch { to = undefined; } finally { routing = false; }
      if (to === null) { ensure(); logSfx(k + '>none'); return; }
      if (to && raw[to[0]]) { routing = true; try { const r = raw[to[0]](...to[1]); logSfx(to[0] === k ? k : k + '>' + to[0]); return r; } finally { routing = false; } }
    }
    const r = f(...a); logSfx(k); return r;
  };
}
if (typeof window !== 'undefined') (window as unknown as { __vlSfx?: typeof sfx }).__vlSfx = sfx;
