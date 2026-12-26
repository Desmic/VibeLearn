// Tiny synthesized sound kit (no files to download) plus phone haptics.
// Every game in VibeLearn can reuse it: pop for taps, catch for success in the
// small, chime for a solved puzzle, boing for a funny mistake, whoosh, zap.
// Audio starts on the first user gesture (browser rule); muting is remembered.

import { onSetting } from './kit/settings';
import { createLoudness, type Loudness } from './kit/loudness';   // (task MU1)

let ctx: AudioContext | null = null, master: GainNode | null = null, fxBus: GainNode | null = null;
/** (task FS1, CR3c-07) everything but the effects (the soundscape, the film, the voices) goes through here, so a pause can put it down */
let world: GainNode | null = null, held = false, restT = 0, showT = 0;
/** (task FS1, CR3c-03) before the first touch the browser holds the audio clock at 0, and whatever is asked for piles up on that instant and
 *  sounds all at once at the touch. So nothing sounds until it can: `waking` is true from a touch that wakes it until it runs, so that
 *  touch's own sound is still heard */
let touching = false, waking = false;
const gestured = () => navigator.userActivation ? navigator.userActivation.isActive : touching;
const heard = (c: AudioContext) => c.state === 'running' || waking;   // (task FS1)
let vMaster = 1, vFx = 1;   // player volumes (kit/settings: 'volume.master', 'volume.effects')
let muted = (() => { try { return localStorage.getItem('bellweather.mute') === '1'; } catch { return false; } })();
// (task FS1, MU1-D2, FS1-D3) the browser can lose the sound device (a machine too busy to feed it; a headset pulled out). Its context then stands
// for good: asking it to resume waits for ever. What does work, tried with the browser's audio process stopped under it (tools/probes/fs1-device.mjs):
// the same context is moved to no device at all, where its clock goes on at once, unheard, with everything that hangs on it (score, voices, the
// town); a second, empty context finds out when the device can be had again; then the first is moved back, and is heard from where it is by then.
type Sink = AudioContext & { setSinkId?: (id: string | { type: 'none' }) => Promise<void> };
const TRY_AGAIN = [.8, 3, 8, 15, 30];   // s between two tries (the last one goes on)
let lost: AudioContext | null = null, tries = 0, tryT = 0, lostAt = -1e9; const renewed = new Set<() => void>();
// (task FS1, first key) in Chrome everything that opens the sound device from script (new AudioContext(), setSinkId('')) holds the whole page until the device
// answers, 10 s at a time when it does not, and the first touch did that. Two things never hold it (tools/probes/fs1-hold-device.mjs): a context
// on no device, and a silent <audio>, which plays only once the device has answered. So the context is born on no device, the <audio> asks, and the context is
// moved onto the device after that. The sound may come late, or not at all; the picture and the keys do not wait for it
const CHROME = typeof navigator !== 'undefined' && /Chrome\//.test(navigator.userAgent), HOLD = 1200;   // (task FS1, first key)
let SINKS = CHROME && typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype;   // (task FS1, first key: a plain http address has no setSinkId; first sound: nor does a browser that refuses a context on no device)
let fresh = false, opening = false, asking = false, answered = false;   // (task FS1, first key)
const touched = () => navigator.userActivation ? navigator.userActivation.hasBeenActive : touching;   // (task FS1, first key)
/** (task FS1, first sound) a quarter of a second of nothing (public/silence.wav), loaded before the first touch: loading it already makes Chrome start the
 *  program that plays its sound, which took 2 to 8 s on a full PC, and holds nothing. A touch before it is ready may still lose its sound */
const silent = () => { const a = new Audio('/silence.wav'); a.preload = 'auto'; a.loop = true; return a; };
let asker: HTMLAudioElement | null = null;   // (task FS1, first sound)
// (task FS1, first sound) only once the page has loaded: the page's own `load` waits for a sound file that is being loaded, and so for a device that does not answer
if (CHROME) { const get = () => { if (!ctx || fresh) asker ??= silent(); }; if (document.readyState === 'complete') get(); else addEventListener('load', get, { once: true }); }
/** (task FS1, first sound) where there is no context until the device answers: what was asked for meanwhile, by whoever plays an effect */
let early: { at: number; go: () => void }[] = [];
/** (task FS1, first key) does the sound device answer? null: the page may not sound yet (no touch) */
async function answers(secs = 9): Promise<boolean | null> {
  const a = asker ?? silent(); asker = null;   // (task FS1, first sound)
  let no: string | null = null; a.play().catch((e: Error) => { no = e.name; });
  try { for (const end = performance.now() + secs * 1000; performance.now() < end;) { await new Promise(r => setTimeout(r, 10)); if (no) return no === 'NotAllowedError' ? null : true; /* (it cannot be asked so: as before) */ if (a.currentTime > .01) return true; } return false; }
  finally { setTimeout(() => { a.pause(); a.removeAttribute('src'); a.load(); }, 1500); }   // (task FS1, first sound) the device stays open until the context is on it
}
/** (task FS1, first key) the first touch: onto the device as soon as it answers. The clock waits a moment for it, so that the first sounds are not lost; then it goes on unheard */
async function begin(c: AudioContext) {
  opening = true; void c.suspend().catch(() => {}); /* (task FS1, first sound) else Chrome starts the clock at the touch by itself, and the first sounds run on no device */ const t = setTimeout(() => { opening = false; goOn(c); }, HOLD), ok = await answers(); if (c !== ctx) { clearTimeout(t); opening = false; return; }
  if (ok) { lost = null; try { await (c as Sink).setSinkId!(''); } catch { clearTimeout(t); opening = false; void lose(c); return; } clearTimeout(t); /* (task FS1, first sound: the move counts in the wait too) */ opening = false; goOn(c); setTimeout(() => goOn(c), 300); return; }
  clearTimeout(t); opening = false; if (ok === null) { fresh = true; return; } goOn(c); tryT = window.setTimeout(() => void find(c), 1000 * TRY_AGAIN[Math.min(tries++, TRY_AGAIN.length - 1)]);
}
/** (task FS1, first key) without setSinkId there is no context until the device answers; whoever asked in vain is told when there is one */
async function first() {
  if (asking) return; asking = true; const ok = await answers(); asking = false;
  if (ok) { answered = true; const now = performance.now(), kept = early.filter(k => now - k.at < HOLD); early = []; if (!ensure()) return; waking = true; for (const f of renewed) f(); for (const k of kept) setTimeout(k.go, k.at - kept[0].at); }   // (task FS1, first sound)
  else if (ok === false) setTimeout(() => ensure(), 3000);
}
/** (task MU1, G1225-01) the whole game's level: raised, the rumble under 38 Hz gone, no peak above -1.5 dBFS (kit/loudness.ts) */
export const LOUD: Loudness = { gain: 7.5, cut: 38, ceiling: -1.6 };
const up = (c: AudioContext) => opening && c === ctx ? undefined : void c.resume().catch(() => { /* closed meanwhile */ });
const goOn = (c: AudioContext) => { if (c === ctx && c.state !== 'running' && c.state !== 'closed' && !held && !document.hidden) up(c); };
/** where a context cannot be moved (another browser), or is closed: a new one at the next sound, and whoever keeps nodes of the old one is told */
const renew = (c: AudioContext) => { if (c !== ctx) return; clearTimeout(tryT); lost = null; ctx = master = fxBus = world = press = white = null; into = null; blockAt = 0; brokenAt = -9; cadenceAt = -1e9; void c.close?.().catch(() => {}); answered = opening = false; if (ensure()) for (const f of renewed) f(); };   // (task FS1, first key: answered)
async function lose(c: AudioContext) {
  if (c !== ctx || lost) return; lost = c; clearTimeout(tryT); if (performance.now() - lostAt > 12e4) tries = 0; lostAt = performance.now(); const s = c as Sink;
  try { if (!s.setSinkId || c.state === 'closed') throw 0; await s.setSinkId({ type: 'none' }); } catch { if (c.state !== 'closed') SINKS = false; /* (task FS1, first sound) */ setTimeout(() => renew(c), 1000 * TRY_AGAIN[Math.min(tries++, TRY_AGAIN.length - 1)]); return; }
  goOn(c); tryT = window.setTimeout(() => void find(c), 1000 * TRY_AGAIN[Math.min(tries++, TRY_AGAIN.length - 1)]);
}
async function find(c: AudioContext) {
  if (c !== ctx || lost !== c) return; let there = false;
  if (await answers()) /* (task FS1, first key: no context is made before the device answers) */
  try { const e = new AudioContext(); let bad = false; e.addEventListener('error', () => { bad = true; }); for (let i = 0; i < 80 && !bad && !there; i++) { await new Promise(r => setTimeout(r, 250)); there = e.currentTime > .1; } void e.close().catch(() => {}); } catch { /* none to be had */ }
  if (c !== ctx) return; if (there) { lost = null; try { await (c as Sink).setSinkId!(''); goOn(c); } catch { void lose(c); } return; }   // (gone again meanwhile: lose() begins anew)
  tryT = window.setTimeout(() => void find(c), 1000 * TRY_AGAIN[Math.min(tries++, TRY_AGAIN.length - 1)]);
}
/** (task FS1, MU1-D2) the rare case: the shared context is another one from now on. Whatever keeps nodes builds them again from audio() */
export function onNewSound(f: () => void) { renewed.add(f); return () => renewed.delete(f); }
const ensure = () => {
  if (!ctx && CHROME && !SINKS && !answered) { if (touched()) void first(); return null; }   // (task FS1, first key)
  if (!ctx) { try { const c = ctx = new AudioContext(SINKS ? { sinkId: { type: 'none' } } as AudioContextOptions : undefined); if (SINKS) { lost = c; fresh = true; } /* (task FS1, first key) */ c.onstatechange = () => { if (c.state === 'running') waking = false; else if (c.state === 'closed') renew(c); }; /* (task FS1) */ c.addEventListener('error', () => void lose(c)); /* (task FS1, MU1-D2) */ master = ctx.createGain(); master.gain.value = muted ? 0 : .5 * vMaster; master.connect(createLoudness(ctx, ctx.destination, LOUD).input); /* (task MU1, G1225-01) */ fxBus = ctx.createGain(); fxBus.gain.value = vFx; fxBus.connect(master); world = ctx.createGain(); world.gain.value = held ? 0 : 1; world.connect(master); /* (task FS1) */ } catch { SINKS = false; /* (task FS1, first sound): the next touch takes the way without it */ return null; } }
  // (task FS1, CR3c-07, FS1-R7) a hidden page stays silent, and so does a held one: the pause menu makes no sound of its own, and a touch on it that woke the
  // clock let the world's sound run on unheard. Only a volume being moved wakes it (showWorld)
  if (fresh && touched()) { fresh = false; void begin(ctx); }   // (task FS1, first key)
  if (ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden && !held) { if (gestured()) waking = true; if (!fresh) up(ctx); /* (task FS1, first sound) */ }
  return ctx;
};
/** (task FS1) while it is held, the sound's clock stops once whatever is fading has gone: a line, a chord or the wind goes on afterwards from
 *  where it was, with its picture */
const rest = (ms: number) => { clearTimeout(restT); restT = window.setTimeout(() => { if (held && ctx?.state === 'running') void ctx.suspend(); }, ms); };
const worldTo = (v: number, secs: number) => { if (ctx && world) { world.gain.cancelScheduledValues(ctx.currentTime); world.gain.setTargetAtTime(v, ctx.currentTime, secs / 4); } };
/** (task FS1, CR3c-07) the game is paused: the world's sound goes and its clock stops with the picture; the menu's own sounds stay */
export function holdSound(v: boolean) {
  if (v === held) return; held = v; clearTimeout(restT); clearTimeout(showT); showT = 0; if (!ctx) return;
  if (fxBus) { const g = fxBus.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v ? 0 : vFx, t, v ? .07 : .1); }   // (task MU1, OPENS-1) what rings on (a door, a break) goes and comes back as the world does; it was cut off
  if (v) { worldTo(0, .28); rest(340); } else { if (!document.hidden) up(ctx); worldTo(1, .4); }
}
/** (task FS1) a volume moved while paused: the world is heard at its true level until the hand has rested a moment */
const showWorld = () => { if (!held || !ctx || document.hidden) return; clearTimeout(restT); up(ctx); worldTo(1, .12); clearTimeout(showT); showT = window.setTimeout(() => { showT = 0; if (held) { worldTo(0, .4); rest(460); } }, 1700); };
for (const k of ['volume.master', 'volume.music', 'volume.voices']) onSetting(k, 1, showWorld);
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) void ctx.suspend(); else if (!held) up(ctx); });
onSetting('volume.master', 1, v => { vMaster = v; if (master && !muted) master.gain.value = .5 * v; });
onSetting('volume.effects', 1, v => { vFx = v; if (fxBus && !held /* (task MU1, OPENS-1: it comes back with the world) */) { fxBus.gain.cancelScheduledValues(0); fxBus.gain.value = v; } });
if (typeof window !== 'undefined') for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) window.addEventListener(ev, () => { touching = true; ensure(); setTimeout(() => { touching = false; }, 0); }, { passive: true, capture: true });   // (task FS1: first of all, so a touch the film keeps for itself wakes the sound too; a finger wakes it only as it lifts)

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = .3, slide = 0, delay = 0) {
  const c = ensure(); if (!c || !master || muted || !heard(c)) return;   // (task FS1)
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  const log = (globalThis as { __vlToneLog?: object[] }).__vlToneLog; if (log && log.length < 2000) log.push({ t: +t0.toFixed(3), f: Math.round(freq), vol, dur });   // tests: what sounded
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.value = 0; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  o.connect(g); g.connect(fxBus ?? master); o.start(t0); o.stop(t0 + dur + .02);
}
function noise(dur: number, vol = .2, from = 1800, to = 300, delay = 0) {
  const c = ensure(); if (!c || !master || muted || !heard(c)) return;   // (task FS1)
  const t0 = c.currentTime + delay, b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(fxBus ?? master); s.start(t0);
}
/** (task SN2) where the materials' voices go while a cue is being put together (a group that can be let go of at once) */
let into: GainNode | null = null;
// (task SN1) the materials' voices: an oscillator with its own attack and curve, and shaped noise (any filter, its own
// attack, an optional flutter: the gain beating `beat` times a second)
let white: AudioBuffer | null = null;
// (task SN2) a gain stands at 1 until its first event, and a voice could start one sample before it: a click at full level at some of
// the noises' starts, never the same ones. Every gain below is 0 from the moment it is made
function osc(f: number, dur: number, o: { type?: OscillatorType; vol?: number; attack?: number; slide?: number; delay?: number; lp?: number } = {}) {
  const c = ensure(); if (!c || !master || muted || !heard(c)) return;   // (task FS1)
  const t0 = c.currentTime + (o.delay ?? 0), n = c.createOscillator(), g = c.createGain(), v = o.vol ?? .2, a = o.attack ?? .005;
  n.type = o.type ?? 'sine'; n.frequency.setValueAtTime(f, t0); if (o.slide) n.frequency.exponentialRampToValueAtTime(Math.max(30, f + o.slide), t0 + dur);
  g.gain.value = 0; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(.0005, t0 + Math.max(a + .01, dur));
  let last: AudioNode = n; if (o.lp) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp; n.connect(lp); last = lp; }
  last.connect(g); g.connect(into ?? fxBus ?? master); n.start(t0); n.stop(t0 + dur + .05); n.onended = () => { n.disconnect(); g.disconnect(); };
}
function shaped(dur: number, o: { vol?: number; type?: BiquadFilterType; from?: number; to?: number; q?: number; attack?: number; delay?: number; beat?: number } = {}) {
  const c = ensure(); if (!c || !master || muted || !heard(c)) return;   // (task FS1)
  if (!white || white.sampleRate !== c.sampleRate) { white = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t0 = c.currentTime + (o.delay ?? 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), v = o.vol ?? .15, a = o.attack ?? .003;
  s.buffer = white; s.loop = true; f.type = o.type ?? 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.from ?? 1200, t0); f.frequency.exponentialRampToValueAtTime(o.to ?? o.from ?? 1200, t0 + dur);
  g.gain.value = 0; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a);
  // (task SN2, S05, N08) each beat swells and lets go, no two alike. It used to jump to full at every beat: fifteen clicks a second, a ratchet
  if (o.beat) for (let t = a; t < dur - .4 / o.beat;) { const step = (.7 + .75 * Math.random()) / o.beat, k = Math.max(.05, 1 - t / dur), low = .3 + .2 * Math.random(); g.gain.linearRampToValueAtTime(v * k * low, t0 + t + step * .55); g.gain.linearRampToValueAtTime(v * k * .92, t0 + t + step); t += step; }
  g.gain.exponentialRampToValueAtTime(.0005, t0 + Math.max(a + .01, dur));
  s.connect(f); f.connect(g); g.connect(into ?? fxBus ?? master); s.start(t0, Math.random()); s.stop(t0 + dur + .05); s.onended = () => { s.disconnect(); g.disconnect(); };
}
/** (task SN2, S02) the seal's push, held as one thing: whatever answers it lets go of it first, so the two never sound together */
let press: GainNode | null = null, brokenAt = -9;
const letGo = () => { if (!press || !ctx) return; press.gain.setTargetAtTime(0, ctx.currentTime + .14, .045); press = null; };
let blockAt = 0;
/** what a made thing is made of (task SN1): each its own attack and brightness */
export type Material = 'cloth' | 'glass' | 'wood' | 'wings' | 'water' | 'stone' | 'light' | 'thing';
/** the solved problem's small cadences (felt notes, MIDI): one at a time, never the same twice running */
const CADENCES: number[][] = [[67, 72], [76, 74, 72], [69, 72]];
let lastCadence = -1, cadenceAt = -1e9;
const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** a felt note: a soft hammer, two partials, a long fall (not a bell) */
const felt = (m: number, v: number, delay: number, len = 1.4) => { const f = midiHz(m); osc(f, len, { vol: v, attack: .008, delay, lp: 1800, type: 'triangle' }); osc(f * 2, len * .45, { vol: v * .22, attack: .006, delay }); };
/** the shared audio graph (voices play through the same master, so Sound off mutes them too) */
export function audio(): { ctx: AudioContext; master: GainNode } | null { const c = ensure(); return c && world ? { ctx: c, master: world } : null; }   // (task FS1: the world's own bus)
/** (task FS1) can something asked for now be heard now? (else it would wait for the first touch and come with everything else) */
export const canSound = () => !!ctx && heard(ctx) && !opening;   // (task FS1, first sound: while the clock still waits for the device, a cue bound to the picture is left out: it would come late against it)
/** (task FS1, first sound) the clock waits for the device, 1.2 s at most: what is set ahead and set anew when it goes (the lab) may be asked for already */
export const soundComes = () => opening;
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
  /** the lab screen's slip (task SN2, F15: a burst of bare noise at 5 kHz, the "crackle"): a tube's dull blink, twice, and its hum */
  glitch() { shaped(.07, { from: 1500, to: 620, q: .7, vol: .1, attack: .004 }); shaped(.11, { from: 980, to: 420, q: .7, vol: .075, attack: .008, delay: .085 }); osc(100, .22, { type: 'triangle', vol: .07, attack: .006 }); },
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
      case 'cloth':   // (task SN2, S05, N08) the air fills it (one soft push), it shakes itself out in a few slowing folds, and the air stays under it
        shaped(.42, { vol: .34, type: 'lowpass', from: 640, to: 210, q: .6, attack: .05 }); osc(96, .3, { vol: .12, attack: .035, slide: -30 });
        [.2, .31, .47, .7].forEach((d, i) => shaped(.24 + .05 * i, { vol: [.17, .13, .095, .055][i], type: 'lowpass', from: 1500 - 190 * i, to: 420, q: .5, attack: .045 + .012 * i, delay: d + (Math.random() - .5) * .03 }));
        shaped(1.5, { vol: .06, from: 420, to: 1050, q: .8, attack: .55, delay: .25 }); break;
      case 'glass': for (const [k, v, d] of [[1, .07, 1.5], [2.32, .03, .8], [3.96, .016, .4]]) osc(784 * k, d, { vol: v, attack: .0015 }); shaped(.006, { vol: .05, type: 'highpass', from: 6000, attack: .001 }); break;
      case 'wood': for (const [d, f, v] of [[0, 360, .135], [.12, 420, .084]]) { osc(f, .1, { vol: v, attack: .002, slide: -50, delay: d }); osc(f * 2.9, .03, { vol: v * .2, attack: .001, delay: d }); shaped(.02, { vol: v * .4, from: 900, q: 1.5, attack: .001, delay: d }); } break;
      case 'wings': // (task AV5) P05
        // (task SN2, P05) the air a wing pushes, not the feathers' hiss: low, round, each stroke longer than the last as it climbs away
        for (const [delay, v, d] of [[0, 1, .23], [.2, .8, .26], [.44, .55, .3], [.75, .3, .36]]) {
          shaped(d, { vol: .3 * v, type: 'lowpass', from: 620, to: 190, q: .7, attack: .07, delay });
          osc(128, d * .8, { vol: .07 * v, attack: .05, slide: -46, delay });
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
  /** (task SN2, B03) one letter block landing on stone: a hard edge, a short hollow body, no note. Letters that land together are
   *  told apart: each waits its turn, a few hundredths of a second */
  block(v = 1) {
    const c = ensure(); if (!c) return; const now = c.currentTime, at = Math.max(now, blockAt + .062 + Math.random() * .03); if (at - now > .5) return; blockAt = at;
    const d = at - now, b = 285 + Math.random() * 130, k = .55 + .45 * v;
    shaped(.016, { vol: .5 * k, from: 1500 + 900 * v, to: 1100, q: .7, attack: .0008, delay: d });
    for (const [m, a, l] of [[1, .15, .06], [2.37, .1, .038], [3.91, .045, .022]]) osc(b * m, l, { vol: a * k, attack: .001, slide: -b * m * .12, delay: d });
    shaped(.07, { vol: .2 * k, type: 'lowpass', from: 420, to: 150, attack: .002, delay: d }); buzz(6);
  },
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
    // (task SN2) each word sinks half a step and stands nearly until the next, so the pressure is there between them; from the
    // third a note that does not agree leans on it
    const c = ensure(); if (!c || !master) return; letGo();
    const k = Math.min(beat, 4), f = 146.8 * 2 ** (-k / 12); press = into = c.createGain(); into.connect(fxBus ?? master);
    osc(f, 3.9, { vol: .1 + k * .028, attack: .11, slide: -5 }); osc(f / 2, 3.4, { vol: .085 + k * .03, attack: .07, slide: -3 });
    osc(f * 2, 1.4, { vol: .022 + k * .01, attack: .06, slide: -14 });
    if (k >= 1) osc(f * 1.0595, 3.6, { vol: .018 * k, attack: .9, slide: -4 });
    shaped(1.1, { type: 'lowpass', from: 300, to: 620 + k * 170, vol: .085 + .02 * k, attack: .3, q: .7 });
    into = null; if (c.currentTime - brokenAt < .1) letGo();   // (the game says the loss and its last push in one frame, the loss first)
  },
  setback(losses: number) {
    // (task SN2) the push is let go; a breath with nothing in it; then what it cost him, and each time it costs more
    letGo(); brokenAt = ctx?.currentTime ?? -9; const d = .68;
    if (losses <= 1) {         // a word is drawn out of him: the air goes up and away, and two notes sink after it
      shaped(.62, { from: 340, to: 1500, q: 1.1, vol: .1, attack: .42, delay: d });
      felt(57, .105, d + .1, 1.2); felt(50, .125, d + .46, 2.2);
    } else if (losses === 2) { // it strikes: a low blow, and a wrong note left standing in it
      osc(86, 1.1, { vol: .26, attack: .006, slide: -34, delay: d }); shaped(.24, { type: 'lowpass', from: 560, to: 140, vol: .3, attack: .004, delay: d });
      osc(110, 2.6, { vol: .085, attack: .05, slide: -9, delay: d + .05 }); osc(116.5, 2.4, { vol: .06, attack: .35, slide: -9, delay: d + .1 });
    } else {                   // he is thrown back: the same blow opens into a rush that carries him off, and stops
      osc(73, .9, { vol: .3, attack: .005, slide: -36, delay: d - .1 }); shaped(.3, { type: 'lowpass', from: 700, to: 120, vol: .34, attack: .003, delay: d - .1 });
      shaped(1.15, { from: 210, to: 1250, q: .7, vol: .26, attack: .82, delay: d }); osc(55, 1.3, { vol: .12, attack: .5, slide: 40, delay: d });
    }
  },
  fracture(index: number) {
    // (task SN2, S05) stone gives once: one break, the weight behind it, and the whole slab ringing low after it, longer and deeper each time
    letGo(); const d = .12, i = Math.min(2, index), f = [204, 178, 149][i];
    shaped(.03, { type: 'highpass', from: 1500, vol: .2, attack: .002, delay: d }); /* (task MU1, G1225-02: .36 in .6 ms was the click the music seemed to be cut by) */ shaped(.075, { from: 1050, to: 380, q: .7, vol: .34, attack: .001, delay: d });
    osc(78 - 9 * i, .5 + .15 * i, { vol: .24, attack: .003, slide: -24, delay: d });
    for (const [k, v, s] of [[1, .072, 2.1], [1.53, .044, 1.6], [2.29, .03, 1.1], [3.17, .017, .7], [4.38, .01, .4]]) osc(f * k, s * (1 + .3 * i), { vol: v, attack: .002, delay: d });
    shaped(1.3, { type: 'lowpass', from: 850, to: 260, q: .5, vol: .05, attack: .3, delay: d + .18 });
  },
  /** (task SN2, W03) Mira's dome: a skin of glass drawn up over two people, note over note, and a touch as it closes */
  dome() {
    osc(146.8, 3.6, { vol: .026, attack: .5, type: 'triangle', lp: 420 });
    for (const [f, v, dl] of [[293.7, .026, 0], [440, .021, .28], [587.3, .016, .58], [880, .008, .9]]) { osc(f * .985, 3.5 - dl * .6, { vol: v, attack: .62, slide: f * .015, delay: dl }); osc(f * 1.004, 3.3 - dl * .6, { vol: v * .55, attack: .8, delay: dl }); }
    shaped(1.9, { from: 380, to: 2300, q: 1.3, vol: .035, attack: 1.1 }); osc(1174.7, 1.7, { vol: .012, attack: .02, delay: 1.35 });
  },
  /** a lift into flight: air rising under it, slow to start */
  /** (task MU1, AS1226-09) a great door of stone lets go and opens from its middle: it gives (low, once), the air goes through it, and an open chord it was keeping
   *  in rings out over it and dies away by itself; high small tones run outward with its rim */
  opens() {   // (task MU1)
    letGo(); shaped(.09, { from: 700, to: 260, q: .7, vol: .3, attack: .002 }); osc(74, 1.5, { vol: .3, attack: .006, slide: -30 }); osc(148, .7, { vol: .1, attack: .004, slide: -40 });   // (task MU1)
    shaped(1.5, { from: 240, to: 2300, q: .7, vol: .13, attack: .5 }); shaped(3.4, { type: 'lowpass', from: 1500, to: 240, q: .4, vol: .07, attack: .9, delay: .9 });   // (task MU1)
    for (const [m, v, s] of [[38, .11, 5.5], [50, .08, 5.5], [57, .06, 5], [62, .05, 4.6], [66, .042, 4.2], [69, .03, 3.8]]) osc(midiHz(m), s, { vol: v, attack: .02, delay: .03, type: m < 52 ? 'triangle' : 'sine', lp: 1400 });   // (task MU1) D, open; its F sharp is where the Gate's tune goes
    [74, 78, 81, 86, 90, 93].forEach((m, i) => osc(midiHz(m), 2.4 - i * .15, { vol: .02 * (1 - i * .1), attack: .012, delay: .3 + i * .24 }));   // (task MU1)
    buzz([30, 40, 60]);   // (task MU1)
  },   // (task MU1)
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
  const say = (sfx as Record<string, unknown>)[k] = (...a: unknown[]): unknown => {
    if (!ctx && asking) { if (early.length < 12) early.push({ at: performance.now(), go: () => void say(...a) }); return; }   // (task FS1, first sound)
    if (router && !routing) {
      let to: [string, unknown[]] | null | undefined; routing = true; try { to = router(k, a); } catch { to = undefined; } finally { routing = false; }
      if (to === null) { ensure(); logSfx(k + '>none'); return; }
      if (to && raw[to[0]]) { routing = true; try { const r = raw[to[0]](...to[1]); logSfx(to[0] === k ? k : k + '>' + to[0]); return r; } finally { routing = false; } }
    }
    const r = f(...a); logSfx(k); return r;
  };
}
if (typeof window !== 'undefined') (window as unknown as { __vlSfx?: typeof sfx }).__vlSfx = sfx;
