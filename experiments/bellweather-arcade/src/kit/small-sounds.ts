// (task SD1) Small sounds of bodies and living things, made in code: a foot on a ground, a landing, cloth, a breath, a thing being
// made, a wingbeat, drops, paws, and the air round something that carries you. Game-agnostic: what sounds like what, and how loud,
// is data (worlds/first-words-small-sounds.ts); when it sounds is the listener's (city/living-sounds.ts).
// How each is built: a struck thing is a few resonances that die at their own pace, with the noise of the touch in front of them; what
// moves air is noise through a moving filter. Pitch, level and spacing are drawn afresh each time, so no two are alike.
// Every gain is 0 from the moment it is made (a gain stands at 1 until its first event: a click), and every sound lets its nodes go.
import { VOICE_RATE, type Made } from './voices';

/** where and how: `t` on the audio clock (default now), level, left to right (-1 … 1), `dull` a lowpass in Hz for what is far off,
 *  `echo` how much of it goes to the empty place's answer */
export interface Spot { t?: number; v?: number; pan?: number; dull?: number; echo?: number }
/** a ground under a foot. `thump`: the weight [Hz, level, seconds]; `click`: the edge of the touch [Hz, level]; `sole`: the rest of the
 *  foot coming down [Hz, level, seconds]; `modes`: what the ground itself rings with [Hz, level, seconds]; `gives`: a loose piece answers this
 *  much later (s) at this level; `motes`: what he is made of, settling */
export interface Ground { thump: [number, number, number]; click: [number, number]; sole: [number, number, number]; modes: [number, number, number][]; gives?: [number, number]; motes: number }
/** a breath: seconds in, held, out (0: none of it); how much voice-less force; `shake` 0 … 1 how unsteady; `throat` as in kit/voices.ts;
 *  `catches`: the in-breath is stopped short with the throat shut */
export interface Breath { wait?: number; in: number; hold: number; out: number; force: number; shake: number; throat: number; catches?: boolean; seed: number }
/** a thing being made: what gathers first [seconds, from Hz, to Hz, level], its weight [Hz, level, seconds], the noise of its stuff
 *  [filter, from Hz, to Hz, level, attack, seconds] each after a wait, its resonances, and drops */
export interface Making { gather: [number, number, number, number]; body: [number, number, number]; stuff: { at: number; type?: BiquadFilterType; from: number; to: number; v: number; a: number; d: number; q?: number }[]; modes: { at: number; f: number; v: number; d: number; a?: number; slide?: number }[]; drops?: number }

/** (task SD1, HP1) a bell. `hum`: its lowest partial (Hz); `parts`: [times the hum, level, seconds]; `wow`: how many Hz the two halves of a partial stand apart (an old
 *  casting is not round: it beats); `soft`: the body that goes into it, [Hz, level] */
export interface Bell { hum: number; parts: [number, number, number][]; wow: number; soft: [number, number] }
/** (task SD1, MW1) an arrival told from outside: seconds from now until the thing has its weight; 0 ... 1 how much of a thing it is; seconds until all of it is there. Where it
 *  lands well after it is all there, it drifts down: then it opens first and only touches at the end */
export interface Arrives { lands: number; force: number; length: number }

const rnd = (a: number, b: number) => a + Math.random() * (b - a), near1 = (by: number) => 1 + (Math.random() * 2 - 1) * by, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export function createSmallSounds(ctx: AudioContext, to: AudioNode) {
  const out = ctx.createGain(); out.gain.value = 1; out.connect(to);
  let white: AudioBuffer | null = null, live = 0, most = 0;
  const hiss = () => { if (!white) { white = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return white; };
  // the empty place answers: two late, dull returns, one to each side
  const echoIn = ctx.createGain(), echoOut = ctx.createGain(); echoOut.gain.value = 0; echoOut.connect(out);
  for (const [secs, g, pan, hz] of [[.171, .5, -.55, 1500], [.293, .3, .6, 1000]] as const) {
    const d = ctx.createDelay(1), l = ctx.createBiquadFilter(), k = ctx.createGain(), p = ctx.createStereoPanner(); d.delayTime.value = secs; l.type = 'lowpass'; l.frequency.value = hz; k.gain.value = g; p.pan.value = pan;
    echoIn.connect(d); d.connect(l); l.connect(k); k.connect(p); p.connect(echoOut);
  }
  /** one sound: everything in it shares a place, and goes when its last part has ended */
  const group = (s: Spot) => {
    const g = ctx.createGain(), p = ctx.createStereoPanner(), nodes: AudioNode[] = [g, p], srcs: AudioScheduledSourceNode[] = []; g.gain.value = s.v ?? 1; p.pan.value = clamp(s.pan ?? 0, -1, 1); let n = 0, last: AudioNode = g;
    if (s.dull && s.dull < 14000) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = s.dull; l.Q.value = .5; g.connect(l); last = l; nodes.push(l); }
    last.connect(p); p.connect(out); if (s.echo) { const e = ctx.createGain(); e.gain.value = s.echo; last.connect(e); e.connect(echoIn); nodes.push(e); }
    return { in: g, t: Math.max(ctx.currentTime + .004, s.t ?? 0), hold(src: AudioScheduledSourceNode, own: AudioNode[]) { srcs.push(src); n++; live++; most = Math.max(most, live); src.onended = () => { live--; for (const x of own) x.disconnect(); if (!--n) for (const x of nodes) x.disconnect(); }; },
      /** (task SD1) let it go early: what has not begun never does */ stop(secs = .15) { const t = ctx.currentTime; g.gain.setTargetAtTime(0, t, secs / 5); for (const x of srcs) x.stop(t + secs); } };
  };
  type Group = ReturnType<typeof group>;
  /** (task SD1) which of `n` shapes a sound takes this time: never the one it had last. Its pitch, level and spacing are drawn afresh on top of that */
  const last1 = new Map<string, number>(), shape = <X>(who: string, all: readonly X[]): X => { const was = last1.get(who) ?? -1; let i = Math.floor(Math.random() * (was < 0 ? all.length : all.length - 1)); if (was >= 0 && i >= was) i++; last1.set(who, i); return all[i]; };
  /** up in `a`, then down to nothing by `d` */
  const env = (g: AudioParam, t: number, v: number, a: number, d: number) => { g.value = 0; g.setValueAtTime(0, t); g.linearRampToValueAtTime(v, t + a); g.exponentialRampToValueAtTime(Math.max(1e-5, v * .001), t + Math.max(a + .012, d)); g.linearRampToValueAtTime(0, t + Math.max(a + .012, d) + .008); };
  const ping = (G: Group, at: number, f: number, v: number, a: number, d: number, slide = 0, type: OscillatorType = 'sine') => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = G.t + at; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(25, f + slide), t + d);
    env(g.gain, t, v, a, d); o.connect(g); g.connect(G.in); o.start(t); o.stop(t + Math.max(a + .012, d) + .02); G.hold(o, [o, g]);
  };
  const puff = (G: Group, at: number, type: BiquadFilterType, from: number, till: number, v: number, a: number, d: number, q = .8) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = G.t + at; s.buffer = hiss(); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(till, t + d);
    env(g.gain, t, v, a, d); s.connect(f); f.connect(g); g.connect(G.in); s.start(t, Math.random() * 2.5); s.stop(t + Math.max(a + .012, d) + .02); G.hold(s, [s, f, g]);
  };
  /** (task SD1) folds of cloth one after another, inside a sound that has more to it */
  const folds = (G: Group, at: number, n: number, quick: number, v = 1) => {
    let t = at; for (let i = 0; i < n; i++) { const k = v / (1 + .55 * i), d = (.2 - .09 * quick + .05 * i) * near1(.2), f = (1050 + 950 * quick) * near1(.15) * (1 - .1 * i);
      puff(G, t, 'bandpass', f * .55, f, .2 * k, d * .45, d, .55); puff(G, t + d * .3, 'lowpass', 460 + 240 * quick, 190, .22 * k, d * .3, d * 1.1, .5); t += d * rnd(.62, .95); }
  };
  /** motes finding their places: a few very small high grains */
  const motes = (G: Group, at: number, n: number, v: number, over: number) => { for (let i = 0; i < n; i++) ping(G, at + rnd(0, over), rnd(2300, 4300), v * rnd(.4, 1), .002, rnd(.02, .05), rnd(-300, 200)); };
  /** a bubble let go under water: it rises in pitch as it goes */
  const bubble = (G: Group, at: number, f: number, v: number) => ping(G, at, f, v, .003, .035 + 28 / f, f * rnd(.35, .8));

  return {
    out, get live() { return live; }, get most() { return most; },
    /** how much the empty place answers (0 … 1) */
    echo(k: number, secs = .6) { echoOut.gain.setTargetAtTime(clamp(k, 0, 1), ctx.currentTime, secs / 3); },
    /** one footfall. `weight` 0 (a shuffle) … 1 (a run); `tune` the ground's own pitch; `side` -1 left, 1 right: his two feet are not one foot */
    step(g: Ground, weight: number, side: number, s: Spot = {}, tune = 1) {
      const G = group(s), w = clamp(weight, 0, 1), k = .62 + .5 * w, p = tune * near1(.07) * (1 + .025 * side), late = .072 - .044 * w;
      ping(G, 0, g.thump[0] * p, g.thump[1] * k * k * near1(.14), .003, g.thump[2] * near1(.15), -g.thump[0] * .32);
      puff(G, 0, 'bandpass', g.click[0] * (.85 + .35 * w) * near1(.18), g.click[0] * .5, g.click[1] * k * near1(.3), .0012, .024, .7);
      for (const [f, v, d] of g.modes) ping(G, 0, f * p * near1(.012), v * k * near1(.3), .0015, d * near1(.2), -f * .05);
      puff(G, late * near1(.2), 'lowpass', g.sole[0] * near1(.2) * (1 + .3 * w), g.sole[0] * .4, g.sole[1] * k * near1(.25), .009 - .004 * w, g.sole[2] * near1(.2), .5);
      if (g.gives) { const d = g.gives[0] * near1(.35), m = g.modes[Math.floor(Math.random() * g.modes.length)]; if (m) ping(G, d, m[0] * p * rnd(1.08, 1.3), m[1] * g.gives[1] * k, .002, m[2] * .8, -m[0] * .06); puff(G, d, 'bandpass', g.click[0] * .7, g.click[0] * .4, g.click[1] * g.gives[1] * .6 * k, .002, .03); }
      if (g.motes) motes(G, .012, 2 + Math.round(2 * w), g.motes * k, .075);
    },
    /** he stops: the last foot is brought up beside the other and takes its half of him */
    settle(g: Ground, s: Spot = {}, tune = 1) {
      const G = group(s); puff(G, 0, 'bandpass', g.sole[0] * 1.5 * near1(.15), g.sole[0] * .75, g.sole[1] * .4, .045, .15, .6); const d = .12 * near1(.15);
      ping(G, d, g.thump[0] * .92 * tune, g.thump[1] * .3, .006, g.thump[2] * 1.2, -g.thump[0] * .25); for (const [f, v, l] of g.modes) ping(G, d, f * tune * near1(.02), v * .28, .004, l, -f * .04);
      if (g.motes) motes(G, d + .02, 6, g.motes * .8, .26);
    },
    /** he comes down from a height, both feet: `hard` 0 (off a letter) … 1 (from as high as he can bear). The knees take it, then the cloth */
    land(g: Ground, hard: number, s: Spot = {}, tune = 1) {
      const G = group(s), h = clamp(hard, 0, 1), k = .8 + .9 * h;
      ping(G, 0, g.thump[0] * .8 * near1(.05) * tune, g.thump[1] * 1.5 * k * near1(.1), .003, g.thump[2] * (1.6 + h), -g.thump[0] * .38); puff(G, 0, 'bandpass', g.click[0], g.click[0] * .45, g.click[1] * 1.3 * k, .0012, .03, .7);
      for (const [f, v, d] of g.modes) ping(G, 0, f * .94 * tune, v * 1.3 * k, .0015, d * 1.35, -f * .06);
      const [gap, share] = shape('land', [[.014, 1], [.03, .8], [.048, .62], [.066, .75]] as const), two = gap * near1(.15) /* (task SD1) how his two feet share it */; ping(G, two, g.thump[0] * 1.05 * near1(.05) * tune, g.thump[1] * share * k, .003, g.thump[2], -g.thump[0] * .3); puff(G, two, 'lowpass', g.sole[0] * 1.2, g.sole[0] * .3, g.sole[1] * 1.5 * k, .004, g.sole[2] * (1.5 + h), .5);
      if (g.gives) for (const x of [.7, 1.4]) for (const [f, v, d] of g.modes.slice(0, 1)) ping(G, g.gives[0] * x * near1(.2), f * tune * rnd(1.1, 1.35), v * g.gives[1] * k, .002, d);
      puff(G, .07, 'lowpass', 1500, 380, .06 * (.5 + h), .05, .3 + .16 * h, .5); if (g.motes) motes(G, .03, 8 + Math.round(8 * h), g.motes * 1.2, .34);
    },
    /** cloth: folds one after another, each softer and slower than the last. `quick` 0 (lazy) … 1 (snapped round) */
    cloth(n: number, quick: number, s: Spot = {}) { folds(group(s), 0, n, quick); },
    // (task SD1, JG1) off the ground, open, folded again, turned by the wind. Four, four, three and four shapes: [..] says what differs, and no shape comes twice running
    /** he pushes off: the ball of the foot leaves the ground (a sole's noise that rises, where a step's falls), then the cloth is pulled up after him. `pace` 0 (standing) … 1 (at a run) */
    leap(g: Ground, pace: number, s: Spot = {}, tune = 1) {
      const G = group(s), k = .8 + .3 * clamp(pace, 0, 1), [push, n, quick, after] = shape('leap', [[.07, 1, .6, .05], [.05, 2, .35, .085], [.1, 1, .9, .035], [.06, 2, .7, .12]] as const), p = tune * near1(.08);
      ping(G, 0, g.thump[0] * 1.1 * p, g.thump[1] * .7 * k, .006, g.thump[2] * .8, g.thump[0] * .3); puff(G, 0, 'bandpass', g.sole[0] * near1(.15), g.click[0] * 1.15 * near1(.12), g.sole[1] * .95 * k, push * .6, push + .05, .6);
      for (const [f, v, d] of g.modes.slice(0, 2)) ping(G, push * .5, f * 1.05 * p, v * .5 * k, .004, d * .8, f * .04); folds(G, after, n, quick, .8 * k); if (g.motes) motes(G, push, 6, g.motes, .22);
    },
    /** the flakes of his back lift into two wings, one row after another, and take the air */
    open(s: Spot = {}) {
      const G = group(s), [n, secs, bend, catches] = shape('open', [[11, .2, 1.5, .1], [8, .15, 1, .06], [14, .27, 1.9, .15], [10, .22, .7, .12]] as const);
      for (let i = 0; i < n; i++) { const u = i / n; ping(G, secs * u ** bend + rnd(0, .012), (900 + 1100 * u) * near1(.1), .03 * (1 - .4 * u) * near1(.35), .0015, rnd(.02, .045), 120); }
      puff(G, 0, 'bandpass', 700, 1900 * near1(.15), .1, secs * .8, secs + .08, .7); puff(G, catches, 'lowpass', 620 * near1(.12), 210, .4 * near1(.15), .07, .34, .6); folds(G, catches + .06, 1, .3, .5);
    },
    /** and lie down again: the same flakes, fewer and falling */
    fold(s: Spot = {}) {
      const G = group(s), [n, secs, bend] = shape('fold', [[7, .15, .8], [5, .1, 1], [8, .2, .6]] as const);
      for (let i = 0; i < n; i++) { const u = i / n; ping(G, secs * u ** bend + rnd(0, .012), (1700 - 800 * u) * near1(.1), .024 * near1(.35), .0015, rnd(.02, .04), -160); } puff(G, 0, 'lowpass', 900 * near1(.12), 260, .2, .03, secs + .08, .5);
    },
    /** the wind has him and swings him round: it swells under him, his cloth cracks once and streams, and it lets go */
    gust(s: Spot = {}) {
      const G = group(s), [up, secs, n, crack] = shape('gust', [[.34, 1.3, 3, .2], [.22, 1.05, 2, .12], [.48, 1.5, 3, .34], [.3, 1.4, 4, .1]] as const);
      puff(G, 0, 'bandpass', 230 * near1(.12), 640 * near1(.12), .42, up, secs, .7); puff(G, up * .5, 'lowpass', 520, 170, .3, up * .7, secs * .8, .5); folds(G, crack, n, .95, 1.1); folds(G, crack + secs * .45, 1, .2, .5);
    },
    /** the downstroke of one wing, or of a pair: `size` 0 (a moth) … 1 (a dragon) */
    wing(size: number, s: Spot = {}) {
      const G = group(s), z = clamp(size, 0, 1), d = (.13 + .34 * z) * near1(.12), f = 1150 - 800 * z;
      puff(G, 0, 'lowpass', f * near1(.12), f * .34, .34, d * .38, d, .7); puff(G, d * .1, 'bandpass', f * 2.6, f * 1.6, .055 * (1 - .6 * z), d * .3, d * .6, .9); if (z > .15) ping(G, 0, 150 - 88 * z, .21 * z * z, d * .35, d * .95, -(46 - 22 * z));
      if (z > .6) puff(G, d * .55, 'lowpass', 900, 260, .12, .02, d * .7, .5);   // (the skin of a big one lets go after the stroke)
    },
    /** many small wings at once, none of them told apart */
    flock(n: number, s: Spot = {}) { const G = group(s), m = Math.min(9, Math.round(2 + n * .6)); for (let i = 0; i < m; i++) { const at = rnd(0, .55), f = rnd(700, 1200); puff(G, at, 'lowpass', f, f * .4, .15, .045, rnd(.12, .2), .6); if (i % 2) puff(G, at, 'bandpass', rnd(2200, 3000), 1600, .02, .03, .09, 1); } },
    /** water moving over itself for `secs` */
    trickle(secs: number, s: Spot = {}) { const G = group(s); for (let t = 0; t < secs; t += rnd(.05, .19)) bubble(G, t, Math.random() < .25 ? rnd(330, 560) : rnd(620, 1650), rnd(.015, .06)); puff(G, 0, 'bandpass', 900, 720, .022, secs * .4, secs, .6); },
    /** a crown in leaves, moved once */
    leaves(k: number, s: Spot = {}) { const G = group(s), n = 5 + Math.round(5 * k); for (let i = 0; i < n; i++) puff(G, i * .11 * near1(.4), 'bandpass', rnd(2000, 3900), 1500, .035 * (.5 + .5 * k) * Math.sin(Math.PI * (i + .7) / (n + .4)), .07, rnd(.2, .5), .9); },
    /** a fire, close: two or three small cracks over a low draught */
    crackle(s: Spot = {}) { const G = group(s); puff(G, 0, 'lowpass', 260, 190, .11, .3, .95, .5); for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) { const at = rnd(.05, .8), v = rnd(.04, .14); puff(G, at, 'bandpass', rnd(1300, 3200), 900, v, .0008, .018, 1.4); ping(G, at, rnd(420, 800), v * .35, .001, .03, -120); } },
    /** four small feet, or two: the touch of claws if it has them */
    paws(size: number, claws: number, s: Spot = {}) { const G = group(s), f = 240 - 90 * size; for (const at of [0, rnd(.045, .075)]) { puff(G, at, 'lowpass', 850, 300, .13 * (.6 + size), .003, .05, .5); ping(G, at, f * near1(.1), .06 * (.5 + size), .003, .05, -f * .3); if (claws) puff(G, at + .008, 'bandpass', rnd(2800, 3800), 2400, .05 * claws, .001, .012, 1.5); } },
    /** something that carries him, in wood: a joint takes the load and lets it go in small slips */
    timber(k: number, s: Spot = {}) { const G = group(s), f = rnd(210, 300), n = 5 + Math.round(6 * k); let t = 0; for (let i = 0; i < n; i++) { const p = f * (1 + .035 * i); ping(G, t, p, .05 * (.6 + .4 * k), .002, .05, -14); ping(G, t, p * 2.76, .018, .001, .024, -30); t += (.018 + .055 * (1 - Math.sin(Math.PI * (i + .5) / n))) * near1(.25); } },
    /** a thing comes into being: what it is made of draws together, and then it is there, with its own weight. `size` 0 (in a hand) … 1 (a house) */
    make(m: Making, size: number, s: Spot = {}, how?: Arrives) {
      const G = group({ echo: .25, ...s }), z = clamp(size, 0, 1), [gs, gf, gt, gv] = m.gather, there = how ? Math.max(.03, Math.min(how.lands, how.length)) : 0, T = how ? there : gs * (.8 + .5 * z), slow = how ? Math.min(1, Math.sqrt(.35 / T)) : 1, down = how ? Math.max(T, how.lands) : T, drifts = down - T > .25, low = 1.22 - .5 * z, k = .78 + .5 * z;
      // gathering: air drawn in, brightening, and grains that come closer together until they meet
      // (a long gathering is no louder a hiss, only more grains)
      puff(G, 0, 'bandpass', gf, gt, gv * slow, T * .92, T + .035, 1.1); for (let i = 0, n = Math.round((6 + Math.round(6 * z)) * (how ? clamp(T / .3, .5, 2.2) : 1)); i < n; i++) ping(G, T * (1 - (1 - i / n) ** 1.9) * .97, rnd(1300, 1800) + 1500 * i / n, .012 + .016 * i / n, .002, .035);
      ping(G, down, m.body[0] * low, m.body[1] * k, .004, m.body[2] * (.8 + .9 * z), -m.body[0] * low * .4);
      ping(G, down, m.body[0] * low * 2.02, m.body[1] * .42 * k, .003, m.body[2] * .5, -m.body[0] * .3);   // (what a phone's speaker can still carry of the weight)
      for (const q of m.stuff) puff(G, T + q.at * (.85 + .4 * z) * near1(.06), q.type ?? 'bandpass', q.from * near1(.08) * (1.1 - .25 * z), q.to, q.v * k, q.a, q.d * (.85 + .5 * z), q.q ?? .8);
      for (const q of m.modes) ping(G, T + q.at, q.f * low * near1(.012), q.v * k, q.a ?? .002, q.d * (.8 + .5 * z), q.slide ?? 0);
      for (let i = 0; i < (m.drops ?? 0); i++) bubble(G, T + .1 + i * .07 * near1(.5), rnd(560, 1500), .05 * near1(.4)); motes(G, T + .06, 5, .011, how ? clamp(how.length - T, .3, .7) : .4);
      if (drifts) puff(G, down, 'lowpass', 700, 260, .09 * k, .012, .13, .5);   // (it settles)
      return G.stop;
    },
    /** (task SD1, HP1) a bell, gone into: `hard` 0 (a shoulder) ... 1 (a run); `near` 1 (beside it) ... 0 (across the place: the low of it and the blow stay behind, and it is thin). Returns what lets it go */
    bell(b: Bell, hard: number, near: number, s: Spot = {}) {
      const G = group(s), h = clamp(hard, 0, 1), q = clamp(near, 0, 1);
      for (const [m, v, d] of b.parts) { const high = clamp((m - 1) / 5, 0, 1), k = v * (.45 + .55 * h) * (1 - high * .75 * (1 - h)) * (m < 2 ? .3 + .7 * q : 1), secs = d * (.75 + .25 * h), a = .006 + .05 * (1 - q) + .012 * (1 - h);
        ping(G, 0, b.hum * m, k * .55, a, secs * near1(.04)); ping(G, 0, b.hum * m + b.wow * (.6 + .5 * m) * near1(.15), k * .45, a, secs * .93); }
      if (q > .25) { puff(G, 0, 'lowpass', b.soft[0], b.soft[0] * .35, b.soft[1] * (.4 + .6 * h) * q, .008, .12, .5); if (h > .4) puff(G, .004, 'bandpass', 1500, 800, .05 * h * q, .001, .03, .9); }
      return G.stop;
    },
    /** a small call: pitch points [seconds, Hz], level points, a reed's roughness through a band */
    call(pitch: [number, number][], level: [number, number][], band: [number, number], type: OscillatorType, s: Spot = {}) {
      const G = group(s), o = ctx.createOscillator(), g = ctx.createGain(), b = ctx.createBiquadFilter(), k = near1(.04), end = level[level.length - 1][0]; o.type = type; o.frequency.setValueAtTime(pitch[0][1] * k, G.t); for (const [t, f] of pitch.slice(1)) o.frequency.linearRampToValueAtTime(f * k, G.t + t);
      b.type = 'bandpass'; b.frequency.value = band[0]; b.Q.value = band[1]; g.gain.value = 0; g.gain.setValueAtTime(0, G.t); for (const [t, v] of level) g.gain.linearRampToValueAtTime(v, G.t + t); g.gain.linearRampToValueAtTime(0, G.t + end + .01); o.connect(b); b.connect(g); g.connect(G.in); o.start(G.t); o.stop(G.t + end + .02); G.hold(o, [o, b, g]);
    },
    /** a beak or a pebble through the skin of the water */
    plip(k: number, s: Spot = {}) { const G = group(s); puff(G, 0, 'bandpass', 2600, 700, .2 * k, .002, .16, .9); for (let i = 0; i < 4; i++) bubble(G, .02 + i * .05 * near1(.4), rnd(520, 1300), .07 * k); },
    /** crockery put down: the foot of a cup, and the cup */
    cup(s: Spot = {}) { const G = group(s), f = rnd(1050, 1250); puff(G, 0, 'bandpass', 1900, 1200, .1, .001, .02, 1.2); ping(G, 0, 240, .06, .002, .05, -60); for (const [m, v, d] of [[1, .05, .13], [2.31, .026, .08], [3.9, .012, .05]]) ping(G, .002, f * m, v, .001, d); ping(G, rnd(.07, .1), f * 1.01, .018, .001, .07); },
    /** a sound worked out beforehand (a breath, a laugh: kit/voices.ts and `breathe` below); `fast` its speed */
    play(b: AudioBuffer, s: Spot = {}, fast = 1) { const G = group(s), src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.playbackRate.value = fast; src.connect(g); g.connect(G.in); src.start(G.t); G.hold(src, [src, g]); return b.duration / fast; },
    buffer(x: Float32Array) { const b = ctx.createBuffer(1, x.length, VOICE_RATE); b.getChannelData(0).set(x); return b; },
    /** air that goes on: the wind of something moving. It must be told how it is several times a second; told nothing, it dies away by itself, so
     *  nobody has to remember to stop it (a pause, a cut, a scene that takes over) */
    air() {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), l = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = hiss(); s.loop = true; f.type = 'bandpass'; f.Q.value = .6; f.frequency.value = 300; l.type = 'lowpass'; l.frequency.value = 2400; g.gain.value = 0;
      s.connect(f); f.connect(l); l.connect(g); g.connect(p); p.connect(out); s.start(ctx.currentTime, Math.random()); let over = false; live++; s.onended = () => { over = true; live--; for (const x of [s, f, l, g, p]) x.disconnect(); };
      const tell = (v: number, tc: number) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, tc); g.gain.setTargetAtTime(0, t + .6, .12); };
      return { get over() { return over; },
        set(v: number, hz: number, pan = 0) { if (over) return; const t = ctx.currentTime; tell(v, .09); f.frequency.setTargetAtTime(hz, t, .12); p.pan.setTargetAtTime(pan, t, .1); s.stop(t + 1.6); },
        stop(secs = .25) { if (over) return; const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, secs / 4); s.stop(t + secs * 1.6 + .05); } };
    },
  };
}
export type SmallSounds = ReturnType<typeof createSmallSounds>;

/** a breath worked out sample by sample (a piece at a time, as in kit/voices.ts): moving air, rough as air is, through a throat and a mouth. In
 *  is brighter and narrower than out; out sinks as the chest empties. `shake`: the chest does not let it go evenly */
export function* breathe(b: Breath): Made {
  const R = VOICE_RATE, w0 = b.wait ?? 0, tail = .06, n = Math.ceil((w0 + b.in + b.hold + b.out + tail) * R), x = new Float32Array(n); let s = (b.seed * 2654435761) >>> 0 || 1; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  // four resonances side by side: how high, how wide, how much of each
  const F = [[620, 260, .8], [1500, 330, 1], [2650, 480, .62], [4100, 900, .34]], y1 = [0, 0, 0, 0], y2 = [0, 0, 0, 0], B = [0, 0, 0, 0], C = [0, 0, 0, 0], A = [0, 0, 0, 0]; let turb = 0, slow = 0, ph = r() * 6, last = 0, hp1 = 0, hp2 = 0, was = 0, peak = 0;
  for (let i = 0; i < n; i++) {
    if (i % 4000 === 3999) yield; const t = i / R - w0, inn = t >= 0 && t < b.in, o = t - b.in - b.hold, u = inn ? t / b.in : o >= 0 && o < b.out ? o / b.out : 0;
    if (i % 32 === 0) { const up = inn ? 1.14 + .16 * u : 1.02 - .2 * u; for (let j = 0; j < 4; j++) { const hz = Math.min(R * .45, F[j][0] * b.throat * up), q = Math.exp(-Math.PI * F[j][1] / R); C[j] = -q * q; B[j] = 2 * q * Math.cos(2 * Math.PI * hz / R); A[j] = (1 - q) * F[j][2]; } turb += (r() - .5 - turb) * .11; slow += (r() - .5) * .05 - slow * .01; ph += (2 * Math.PI * (6.1 + slow * 6) * 32) / R; }
    let e = 0; if (inn) e = Math.min(1, u / .35) ** 1.3 * (b.catches ? Math.min(1, (1 - u) / .035) : Math.min(1, (1 - u) / .3)); else if (o >= 0 && o < b.out) e = .85 * Math.min(1, u / .1) * (1 - u) ** 1.35;
    e *= (1 + turb * 1.5) * (1 - b.shake * (inn ? .45 : .8) * (.5 + .5 * Math.sin(ph))); const w = r() * 2 - 1; let sum = 0;
    for (let j = 0; j < 4; j++) { const y = A[j] * w + B[j] * y1[j] + C[j] * y2[j]; y2[j] = y1[j]; y1[j] = y; sum += y; } // (no rumble under it: twice through a highpass at about 420 Hz)
    hp1 = .85 * (hp1 + sum - last); last = sum; hp2 = .85 * (hp2 + hp1 - was); was = hp1; x[i] = hp2 * Math.max(0, e); peak = Math.max(peak, Math.abs(x[i]));
  }
  const k = .32 * b.force / (peak || 1); for (let i = 0; i < n; i++) x[i] *= k; return x;
}
