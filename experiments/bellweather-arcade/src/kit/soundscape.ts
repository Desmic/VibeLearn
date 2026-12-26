// A living soundscape, synthesized (no files, light enough for a low-end phone): an ambient
// bed for the place (wind that gusts, birds, a distant waterfall, bell chimes) and sparse
// music in the open-world style: a few soft "felt piano" notes, then long silence, phrased in
// the mood of the story beat (a scale, a register, how often it plays, a low drone). Music
// dips under spoken lines and stops for cutscenes; the ambience stays (the world keeps
// breathing). Both ride the shared master (Sound off mutes everything); Music has its own
// switch. Game-agnostic: a game gives its moods and places as data (worlds/*-sound.ts).
// Written themes (task P1-M): a game also writes its themes as data (melodies with durations in beats, a tempo, an
// instrument per line: kit/instruments.ts) and names moments that play them (cues). `theme()` plays one once, in
// tempo, in the mood's key when asked; one at a time; never starting under a spoken line (it waits for the line to
// end); the random phrases rest while it plays (and the whole bed rests under it when asked); the Music switch and the
// ducking under speech apply as to the rest. A mood's phrases quote its place's theme now and then (2-4 of its notes
// instead of random ones, about one phrase in three), so the theme is in the air.

import { onSetting } from './settings';
import { VOICE_RATE, murmur, taken as takenVoice, type Made, type Voice } from './voices';
import { createInstruments, ringFor, voiceCount, voicesOf, type InstrumentName, type Instruments } from './instruments';
export interface Mood {
  /** scale degrees in semitones from the root, e.g. major pentatonic [0, 2, 4, 7, 9] */
  scale: number[];
  /** root note in Hz (e.g. 261.6 = C4) */
  root: number;
  /** seconds of silence between phrases [min, max] */
  rest: [number, number];
  /** notes per phrase [min, max] */
  notes: [number, number];
  /** 0..1 loudness */
  level: number;
  /** a soft low drone on the root (tension, flight) */
  drone?: number;
  /** spread of the melody in octaves above the root (default 1) */
  span?: number;
  /** the place's theme (spec.themes): its phrases quote it now and then; a cue for "the place's theme" plays it */
  theme?: string;
}
/** a pitch: a MIDI note, a chord of them, or a rest (null) */
export type Pitch = number | number[] | null;
/** one line of a written theme: an instrument and its notes, each [pitch, beats] */
export interface ThemeLine { inst: InstrumentName; notes: [Pitch, number][]; level?: number; pan?: number }
export interface ThemeArrangement { lines: ThemeLine[]; tempo?: number }
/** a written theme: `melody` is the tune itself in its own key (what the phrases quote and tests read), `home` its
 *  tonic (MIDI), `arrangements` how it is scored (the first line of each is the tune) */
export interface ThemeSpec { tempo: number; home: number; minor?: boolean; melody: [number, number][]; arrangements: Record<string, ThemeArrangement>;
  /** false: it never resolves (no note of the tune is its home; a cadence cue plays the default theme instead); else
   *  the tune ends on its home note (it arrives) */
  cadence?: boolean;
  /** its first `rising` notes rise, one after another */
  rising?: number;
  /** how it is made from another theme (tests prove it from the notes): `reordered`: the same pitches in another order,
   *  pushed off the beat; `turned-down`: the other's opening interval turned downward, after one long held note that
   *  is the other's first note */
  relates?: { theme: string; as: 'reordered' | 'turned-down' }[] }
/** the ways a written theme fails what its data says of it (ranges, rising, arrival or never resolving, its relations,
 *  each arrangement's first line playing the tune) */
export function themeIssues(themes: Record<string, ThemeSpec>, range: Record<string, [number, number]>) {
  const out: string[] = [], pc = (m: number) => ((m % 12) + 12) % 12;
  for (const [k, t] of Object.entries(themes)) {
    const mel = t.melody.map(m => m[0]);
    for (const [a, arr] of Object.entries(t.arrangements)) {
      for (const L of arr.lines) for (const [p] of L.notes) for (const m of p === null ? [] : Array.isArray(p) ? p : [p]) { const r = range[L.inst]; if (!r || m < r[0] || m > r[1]) out.push(`${k}/${a}: ${L.inst} cannot play ${m}`); }
      const tune = arr.lines[0].notes.filter(n => n[0] !== null).map(n => pc(n[0] as number));
      if (tune.join() !== mel.map(pc).join()) out.push(`${k}/${a}: its first line is not the tune (${tune} vs ${mel.map(pc)})`);
    }
    for (let i = 1; i < (t.rising ?? 0); i++) if (!(mel[i] > mel[i - 1])) out.push(`${k}: note ${i + 1} does not rise`);
    if (t.cadence === false ? mel.some(m => pc(m) === pc(t.home)) : pc(mel[mel.length - 1]) !== pc(t.home)) out.push(`${k}: ${t.cadence === false ? 'reaches its home note (it must never resolve)' : 'does not end on its home note'}`);
    for (const rel of t.relates ?? []) {
      const o = themes[rel.theme]; if (!o) { out.push(`${k}: relates to an unknown theme ${rel.theme}`); continue; }
      const om = o.melody.map(m => m[0]);
      if (rel.as === 'reordered') {
        const set = (x: number[]) => [...new Set(x.map(pc))].sort().join();
        if (set(mel) !== set(om)) out.push(`${k}: not the same pitches as ${rel.theme}`);
        if (mel.map(pc).join() === om.map(pc).join()) out.push(`${k}: the same order as ${rel.theme}`);
        let b = 0, off = 0; for (const [, d] of t.melody) { if (b % 1 !== 0) off++; b += d; }
        if (!off) out.push(`${k}: nothing off the beat (not syncopated)`);
      } else {
        const up = om[1] - om[0], held = t.melody[0][1] >= 2 && t.melody.every(m => m[1] <= t.melody[0][1]) && pc(mel[0]) === pc(om[0]);
        if (!held) out.push(`${k}: does not open on a long held ${rel.theme} first note`);
        const pairs = mel.slice(1).map((m, i, a) => i ? m - a[i - 1] : null).filter(x => x !== null);
        if (!(up > 0 && pc(mel[1]) === pc(om[1]) && pc(mel[2]) === pc(om[0]) && pairs.every(d => Math.abs(d!) === up) && mel[2] - mel[1] === -up)) out.push(`${k}: its lullaby is not ${rel.theme}'s opening (${up} up) turned down`);
      }
    }
  }
  return out;
}
/** how a theme is played: `inKey` transposed into the mood's key (else its own); `wait` seconds it may wait for a line
 *  or another theme to end before it is dropped; `priority` a higher one fades out the one playing; `rest` the whole
 *  music bed rests under it; `reverse`, `count`: the tune backwards, only its first `count` notes; `last`: only its
 *  last notes (a cadence); `step`, `key`: one note of a tune played in steps by the caller (a compile's stages: note
 *  `step` of the compile `key`); `every`: not again within this many seconds; `once`: once per game; `under`: it starts
 *  at its moment even while a line is spoken, ducked under the voice with the rest of the music (P1-M2: what must land
 *  on what is seen: a compile's stages, the fray, the ship's arrival); `overlap`: a new one of the same cue starts at
 *  once beside the last (whose notes ring on; the oldest voices give way past the cap) */
export interface ThemeOpts { inKey?: boolean; level?: number; pan?: number; wait?: number; delay?: number; priority?: number; rest?: boolean; reverse?: boolean;
  count?: number; last?: number; step?: number; key?: string | number; every?: number; once?: boolean; cue?: string; under?: boolean; overlap?: boolean }
/** a named moment that plays a theme (`theme: 'place'`: the current mood's theme, else `fallback`) */
export interface ThemeCue extends ThemeOpts { theme: string; arrangement: string; fallback?: string }
/** a spoken line that cues a theme after it (matched by speaker, and text if given; `first`: only their first line) */
export interface LineCue { speaker: string; text?: string; cue: string; first?: boolean }
/** (task SN1) `splash`: small near splashes now and then (people at a pool); `life`: people about, without voices (a step on
 *  stone, a cup set down, cloth shaken, a door's latch far off) */
export interface Ambience { wind?: number; birds?: number; water?: number; chimes?: number; splash?: number; life?: number; leaves?: number; surf?: number;
  /** (task SN2) people talking here and there, no words to be made out (kit/voices.ts) */ voices?: number }
/** (task SN1) the quiet's own voices: the one note left when the rest has gone (`hz`, its level at the master's input,
 *  how far it sinks in pitch, semitones, and over how long), the thin high line left when even that goes, a warm tone a
 *  scene can give and cut, and a low room tone for an indoor place */
export interface QuietSpec { note: { hz: number; level: number; sink: number; secs: number }; thin: { hz: number; level: number }; warm: { hz: number; level: number }; room: { level: number }; /** (task MU1, AS1226-07) the open air of the place itself, under everything the quiet takes away: never a dead output */ air?: { level: number } }
/** a music layer that can join the playing music and stay (no restart): a synth voice in the current mood's key.
 *  Sustained kinds (hum, pad, choir) hold a chord; the others play now and then (`every` seconds) */
export interface MusicLayer { kind: 'hum' | 'pulse' | 'handbells' | 'counter' | 'pad' | 'choir' | 'shimmer'; level: number; every?: [number, number] }
export interface SoundscapeSpec { moods: Record<string, Mood>; places: Record<string, Ambience>; layers?: Record<string, MusicLayer>;
  themes?: Record<string, ThemeSpec>; cues?: Record<string, ThemeCue>; lines?: LineCue[];
  /** the theme a cadence falls back to (and the place's theme where a mood has none) */
  mainTheme?: string;
  /** (task SN1) the quiet's voices (defaults below) */
  quiet?: QuietSpec;
  /** (task SN1) the game's own director: called every tick with the soundscape (reads the game's state, moves the bed) */
  direct?: (s: Soundscape, dt: number) => void }
const QUIET_DEFAULT: QuietSpec = { note: { hz: 146.83, level: .012, sink: -3, secs: 24 }, thin: { hz: 1975.5, level: .0016 }, warm: { hz: 220, level: .014 }, room: { level: .02 } };

const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const hzMidi = (f: number) => 69 + 12 * Math.log2(f / 440);
const pcOf = (m: number) => ((Math.round(m) % 12) + 12) % 12;
/** the shift (semitones, -6 … 5) that puts these MIDI notes in the mood's scale: the one nearest to moving the theme's
 *  home onto the mood's root among those that fit every note; none fits: that move itself */
export function fitShift(notes: number[], home: number, mood: Pick<Mood, 'root' | 'scale'> | null | undefined) {
  if (!mood) return 0;
  const root = pcOf(hzMidi(mood.root)), scale = new Set(mood.scale.map(d => (root + d) % 12)), wrap = (x: number) => ((x + 6) % 12 + 12) % 12 - 6;
  const pref = wrap(root - pcOf(home)), pcs = [...new Set(notes.map(pcOf))];
  let best: number | null = null;
  for (let s = -6; s <= 5; s++) if (pcs.every(p => scale.has((p + s + 12) % 12)) && (best === null || Math.abs(wrap(s - pref)) < Math.abs(wrap(best - pref)))) best = s;
  return best ?? pref;
}
/** a theme's notes as played: each [instrument, MIDI notes, start beat, beats, line, line level, pan] (rests dropped),
 *  with the total length in beats. `reverse`/`count`/`last` keep only the tune's line */
export function themeNotes(t: ThemeSpec, arrangement: string, o: { reverse?: boolean; count?: number; last?: number; shift?: number } = {}) {
  const arr = t.arrangements[arrangement]; if (!arr) return null;
  const only = o.reverse || o.count || o.last;
  const notes: { inst: InstrumentName; midi: number[]; beat: number; beats: number; line: number; level: number; pan: number }[] = [];
  let total = 0;
  arr.lines.slice(0, only ? 1 : arr.lines.length).forEach((L, li) => {
    let seq = L.notes.slice(); if (o.reverse) seq.reverse();
    if (only) { seq = seq.filter(n => n[0] !== null); if (o.last) seq = seq.slice(-o.last); if (o.count) seq = seq.slice(0, o.count); }
    let b = 0;
    for (const [p, d] of seq) { if (p !== null) notes.push({ inst: L.inst, midi: (Array.isArray(p) ? p : [p]).map(m => m + (o.shift ?? 0)), beat: b, beats: d, line: li, level: L.level ?? 1, pan: L.pan ?? 0 }); b += d; }
    total = Math.max(total, b);
  });
  return { notes, beats: total, tempo: arr.tempo ?? t.tempo };
}

/** gains of each layer, set by measurement (4 Oct): voices peak ~0.3 on the master; music phrases
 *  sit about 10 dB under them, the ambience about 20 dB under (heard on a phone, never in the way) */
export const LEVEL = { note: .1, bird: .05, chime: .04, drone: .05, wind: .16, water: .075, theme: .07, splash: .05, life: .05, voices: .07, taken: .28 };
/** (P1-M) `theme`: a written theme's line at level 1; measured 11 Dec (mixcheck): the full Peal arrangement ~6 dB under a
 *  voice, a few dB over the phrases */
/** the music bed (phrases, layers, drone) while a written theme plays over it, and when the theme asks it to rest */
const BED_UNDER_THEME = .55, BED_RESTING = .15;
/** the most oscillators the written themes sound at once (the oldest notes give way first) */
const THEME_CAP = 12;
/** a step of a tune played in steps sounds at its moment, never closer than this to the last (stages finished at once) */
const STEP_GAP = .12;

/** (task SN2) noise that goes round without a seam: its end is laid over its beginning (every loop here jumped where it joined: a tick
 *  in the lab's bed each time round, a thump in the wind every four seconds) */
const ring = (c: BaseAudioContext, secs: number, sample: () => number) => {
  const n = Math.round(secs * c.sampleRate), x = Math.round(.4 * c.sampleRate), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < 4000; i++) sample();
  for (let i = 0; i < n; i++) d[i] = sample();
  for (let i = 0; i < x; i++) { const k = i / x * Math.PI / 2; d[i] = d[i] * Math.sin(k) + sample() * Math.cos(k); }
  return b;
};
type Sus = { g: GainNode; o: OscillatorNode[]; src?: AudioBufferSourceNode };
/** (task FS1, CR3c-04) a low room tone, silent until its gain is set */
const roomTone = (c: AudioContext, to: AudioNode): Sus => {
  const g = c.createGain(); g.gain.value = 0; g.connect(to); let b0 = 0; const b = ring(c, 19, () => { b0 = .99 * b0 + .01 * (Math.random() * 2 - 1); return b0 * 8; });
  const src = c.createBufferSource(); src.buffer = b; src.loop = true; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170; src.connect(lp); lp.connect(g); src.start(); return { g, o: [], src };
};
/** (task FS1, CR3c-04) the soundscape sounds only while the game's loop runs, and a page that is still being built has none. An indoor place
 *  shown meanwhile gets its room tone from here; the first soundscape to want a room takes this very one over, so it is one sound throughout */
let early: Sus | null = null, roomTaken = false;
export function roomAhead(a: { ctx: AudioContext; master: AudioNode } | null, level: number, secs: number) {
  if (!a || early || roomTaken) return; early = roomTone(a.ctx, a.master); early.g.gain.setTargetAtTime(level, a.ctx.currentTime, secs / 3);
}
/** (task FS1) it goes, if no soundscape has taken it */
export function roomAway(ctx: AudioContext, secs: number) { const s = early; if (!s) return; early = null; s.g.gain.cancelScheduledValues(ctx.currentTime); s.g.gain.setTargetAtTime(0, ctx.currentTime, secs / 3); s.src?.stop(ctx.currentTime + secs * 2 + .1); }
/** (task SC1) what one person sounds like when the film comes in on them */
export type PersonSound = 'hum' | 'breath' | 'work';
/** (task SN2) the people about: who talks, from where, how far off (the lowpass, Hz) */
const FOLK: (Voice & { pan: number; far: number; secs: number; /** (task MU1) the one tone left of it as it is taken (Hz) */ held: number })[] = [
  { f0: 118, throat: 1, breath: .12, rate: 4.4, lively: 3.5, seed: 3, pan: -.55, far: 1500, secs: 13.7, held: 220 },
  { f0: 208, throat: 1.17, breath: .2, rate: 5, lively: 5, seed: 8, pan: .4, far: 1900, secs: 11.3, held: 392 },
  { f0: 96, throat: .96, breath: .16, rate: 3.7, lively: 3, seed: 14, pan: .75, far: 1200, secs: 16.1, held: 196 },
  { f0: 186, throat: 1.14, breath: .24, rate: 4.6, lively: 4.5, seed: 21, pan: -.2, far: 1500, secs: 14.9, held: 329.63 },
  { f0: 140, throat: 1.04, breath: .14, rate: 5.1, lively: 4.5, seed: 27, pan: -.85, far: 1300, secs: 12.6, held: 261.63 },
  { f0: 285, throat: 1.31, breath: .22, rate: 4.3, lively: 6, seed: 35, pan: .1, far: 2100, secs: 18.3, held: 440 },
  { f0: 226, throat: 1.18, breath: .18, rate: 4.8, lively: 4.5, seed: 44, pan: .6, far: 1600, secs: 15.4, held: 293.66 },   // (task MU1) the seventh: seven are taken, so seven talk
];
const T01 = (x: number) => Math.max(0, Math.min(1, x));

export function createSoundscape(audio: () => { ctx: AudioContext; master: GainNode } | null, spec: SoundscapeSpec, opts: { music?: boolean } = {}) {
  let ctx: AudioContext | null = null, out: GainNode, musicBus: GainNode, ambBus: GainNode, verb: GainNode, bedBus: GainNode, themeBus: GainNode;
  let bed: Instruments, amb: Instruments;
  /** oscillators of the written themes, counted together (the most at once: `themeVoices`) */
  const themeCount = voiceCount(THEME_CAP);
  let windNoise: AudioBuffer;   // (task MU1, QUIET-1) the place's low air under a hush is made of it too
  let windGain: GainNode, windFilter: BiquadFilterNode, waterGain: GainNode, droneOsc: OscillatorNode, droneGain: GainNode;
  let lastT = -1, mood: Mood | null = null, moodName: string | null = null, place: Ambience = {}, nextPhrase = 4, birdT = 3, chimeT = 9, gustT = 0, gust = .4, duckT = 0;
  let vMusic = 1;   // the player's music volume (kit/settings 'volume.music')
  /** (task WC1) the music held down by the story (a crowd falling silent): its level (1: as written) and how many seconds
   *  it takes to get there */
  let held = 1, heldSecs = 1, heldAt = -1e9;
  onSetting('volume.music', 1, v => { vMusic = v; if (ctx && musicOn) musicBus.gain.setTargetAtTime(v, ctx.currentTime, .1); });
  let musicOn = opts.music ?? (() => { try { return localStorage.getItem('vibelearn.music') !== '0'; } catch { return true; } })();
  const now = () => ctx!.currentTime, rand = (a: number, b: number) => a + Math.random() * (b - a);
  /** (task SN1) what the bed did, by name, on the audio clock: a probe sets `__vlSoundLog = []` to read it */
  const ev = (name: string) => { const L = (globalThis as { __vlSoundLog?: { t: number; name: string }[] }).__vlSoundLog; if (L && ctx && L.length < 5000) L.push({ t: +now().toFixed(3), name }); };

  const build = () => {
    const a = audio(); if (!a) return false;
    ctx = a.ctx; out = ctx.createGain(); out.gain.value = 1; out.connect(a.master);
    musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? vMusic : 0; musicBus.connect(out);
    // the bed (phrases, layers, drone) and the written themes, each its own bus into the music
    bedBus = ctx.createGain(); bedBus.gain.value = 1; bedBus.connect(musicBus);
    themeBus = ctx.createGain(); themeBus.gain.value = 1; themeBus.connect(musicBus);
    ambBus = ctx.createGain(); ambBus.gain.value = 1; ambBus.connect(out);
    // a cheap reverb: two feedback delays with a lowpass in the loop (no convolver: phones)
    verb = ctx.createGain(); verb.gain.value = .9;
    for (const [d, fb] of [[.137, .42], [.211, .38]] as const) {
      const dl = ctx.createDelay(1), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      dl.delayTime.value = d; g.gain.value = fb; lp.type = 'lowpass'; lp.frequency.value = 2200;
      verb.connect(dl); dl.connect(lp); lp.connect(g); g.connect(dl); lp.connect(musicBus);
    }
    // wind: looped noise through a moving bandpass
    let b0 = 0; const nb = ring(ctx, 9, () => { b0 = .985 * b0 + .015 * (Math.random() * 2 - 1); return b0 * 6; }); windNoise = nb /* (task MU1) */;   // brown-ish
    const wind = ctx.createBufferSource(); wind.buffer = nb; wind.loop = true;
    windFilter = ctx.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 500; windFilter.Q.value = .7;
    windGain = ctx.createGain(); windGain.gain.value = 0; const air = ctx.createBiquadFilter(); air.type = 'lowpass'; air.frequency.value = 820;
    wind.connect(windFilter); windFilter.connect(air); air.connect(windGain); windGain.connect(ambBus); wind.start();
    // water: (task SN2, P05: it was white noise round 1800 Hz, always the same: the hiss over everything) the lake against the stone,
    // low and rounded, its level never standing still (tick)
    let w0 = 0; const wb = ring(ctx, 7, () => { w0 += .2 * (Math.random() * 2 - 1 - w0); return w0 * 2.4; });
    const water = ctx.createBufferSource(); water.buffer = wb; water.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 480; wf.Q.value = .55;
    waterGain = ctx.createGain(); waterGain.gain.value = 0; water.connect(wf); wf.connect(waterGain); waterGain.connect(ambBus); water.start();
    // drone (moods that want one)
    droneOsc = ctx.createOscillator(); droneOsc.type = 'sine'; droneGain = ctx.createGain(); droneGain.gain.value = 0;
    droneOsc.connect(droneGain); droneGain.connect(bedBus); droneOsc.start();
    folkBus = ctx.createGain(); folkBus.gain.value = 0; folkBus.connect(ambBus); lostBus = ctx.createGain(); lostBus.connect(ambBus);
    // (the court's walls: one answer, late and dull)
    { const dl = ctx.createDelay(.5), g = ctx.createGain(), lp = ctx.createBiquadFilter(); dl.delayTime.value = .083; g.gain.value = .34; lp.type = 'lowpass'; lp.frequency.value = 1300; for (const b of [folkBus, lostBus]) b.connect(dl); dl.connect(lp); lp.connect(g); g.connect(dl); g.connect(ambBus); }
    bed = createInstruments({ ctx, dry: bedBus, wet: verb }); amb = createInstruments({ ctx, dry: musicBus, wet: verb });
    return true;
  };

  // ── (task SN2) the people about: made a piece at a time (a few ms), so no picture waits for them ──
  let folkBus: GainNode, lostBus: GainNode, folkAsked = false, folkDone = false, folkShare = 1, folkLevel = 1, folkOwn = false, trimK = 1, trimM = 1, lapK = 1, lapT = 0;
  const folk: { g: GainNode; pan: number; lp: BiquadFilterNode; buf: AudioBuffer; src: AudioBufferSourceNode | null }[] = []; let folkStill = 0;   // (task FS1: src, buf, folkStill)
  /** (task FS1, CR3c-10) their voices run only while somebody is to be heard: silent for a few seconds, they are let go, and begin again from what was made */
  const folkRun = (on: boolean) => { for (const f of folk) if (f && on !== !!f.src) { if (on) { const s = f.src = ctx!.createBufferSource(); s.buffer = f.buf; s.loop = true; s.connect(f.lp); s.start(now(), Math.random() * f.buf.duration); } else { f.src!.stop(); f.src!.disconnect(); f.src = null; } } };
  const lost: AudioBuffer[] = [];
  const toBuffer = (x: Float32Array) => { const b = ctx!.createBuffer(1, x.length, VOICE_RATE); b.getChannelData(0).set(x); return b; };
  /** (task MU1) one of them on the graph, from what was made: apart, so it can be done again */
  const hangFolk = (i: number, buf: AudioBuffer) => { const v = FOLK[i], lp = ctx!.createBiquadFilter(), g = ctx!.createGain(), p = ctx!.createStereoPanner(); lp.type = 'lowpass'; lp.frequency.value = v.far; lp.Q.value = .4;   // (task MU1)
    g.gain.value = 0; p.pan.value = v.pan; lp.connect(g); g.connect(p); p.connect(folkBus); folk[i] = { g, pan: v.pan, lp, buf, src: null }; };   // (task MU1)
  const askFolk = () => {
    if (folkAsked) return; folkAsked = true;
    const jobs: [Made, (b: AudioBuffer) => void][] = [...FOLK.map((v, i) => [takenVoice(v.held) /* (task MU1) */, b => { lost[i] = b; }] as [Made, (b: AudioBuffer) => void]),
      ...FOLK.map((v, i) => [murmur(v, v.secs * 1.7, [1.6, 6.5]), b => {
        hangFolk(i, b); /* (task MU1) */ }] as [Made, (b: AudioBuffer) => void])];
    const next = () => { const j = jobs[0]; if (!j) { folkDone = true; return; } const r = j[0].next(); if (r.done) { j[1](toBuffer(r.value)); jobs.shift(); } setTimeout(next, 12); };
    setTimeout(next, 0);
  };
  /** a soft piano-like note: three partials, quick attack, long natural decay, through the reverb (kit/instruments.ts
   *  piano: the same note as before task P1-M), on the bed */
  const note = (f: number, t: number, v: number, len = 3.2) => bed.piano.play(f, t, len, v);
  /** what the phrases played (tests: a theme rests them; a share of them quote the place's theme) */
  const phraseLog: { t: number; quote: string | null; notes: number[] }[] = [];
  const logPhrase = (quote: string | null, notes: number[]) => { if (phraseLog.length >= 300) phraseLog.shift(); phraseLog.push({ t: +now().toFixed(2), quote, notes }); };
  /** about one phrase in three quotes the place's theme */
  const QUOTE_SHARE = 1 / 3;
  /** 2-4 notes of the place's theme in place of random ones: the tune's own rhythm, in the mood's key, on the piano */
  const quote = (name: string) => {
    const th = spec.themes?.[name]; if (!th || !mood) return false;
    const n = Math.min(th.melody.length, 2 + Math.floor(Math.random() * 3)), at = Math.floor(Math.random() * (th.melody.length - n + 1));
    const frag = th.melody.slice(at, at + n), shift = fitShift(th.melody.map(m => m[0]), th.home, mood), spb = 60 / th.tempo;
    let t = now() + .05;
    frag.forEach(([m, d], i) => { const last = i === n - 1; note(midiHz(m + shift), t, LEVEL.note * mood!.level * (last ? .8 : 1), last ? 4.5 : 3); t += d * spb; });
    logPhrase(name, frag.map(([m]) => m + shift)); return true;
  };
  const phrase = (q = Math.random() < QUOTE_SHARE) => {
    if (!mood || themeBusy()) return;
    const qt = mood.theme ?? null; if (q && qt && quote(qt)) return;
    const played: number[] = [];
    const n = Math.round(rand(mood.notes[0], mood.notes[1])), span = mood.span ?? 1;
    let deg = Math.floor(Math.random() * mood.scale.length), oct = Math.random() < .5 ? 0 : 1, t = now() + .05;
    for (let i = 0; i < n; i++) {
      const f = mood.root * 2 ** ((mood.scale[deg] + 12 * oct) / 12); played.push(Math.round(hzMidi(f)));
      note(f, t, LEVEL.note * mood.level * (i === n - 1 ? .8 : 1), i === n - 1 ? 4.5 : 3);
      if (Math.random() < .3 && i === 0) note(f / 2, t, LEVEL.note * .55 * mood.level, 4);   // a low note under the first: a hand on the left
      t += [.42, .6, .84, 1.2][Math.floor(Math.random() * 4)];
      deg += [-2, -1, 1, 1, 2][Math.floor(Math.random() * 5)];   // stepwise, mostly
      if (deg < 0) { deg += mood.scale.length; oct = Math.max(0, oct - 1); } if (deg >= mood.scale.length) { deg -= mood.scale.length; oct = Math.min(span, oct + 1); }
    }
    logPhrase(null, played);
  };
  const bird = () => {
    const t = now(), base = rand(2400, 4200), o = ctx!.createOscillator(), g = ctx!.createGain(), pan = ctx!.createStereoPanner();
    pan.pan.value = rand(-.8, .8); o.type = 'sine'; ev('bird');
    const chirps = 2 + Math.floor(Math.random() * 3);
    g.gain.value = 0; g.gain.setValueAtTime(0, t);
    let s = t;
    for (let i = 0; i < chirps; i++, s += rand(.095, .16)) {   // (task SN2: one after another. The times could cross, and a chirp was cut off with a click)
      o.frequency.setValueAtTime(base * rand(.9, 1.1), s); o.frequency.exponentialRampToValueAtTime(base * rand(1.2, 1.5), s + .06);
      g.gain.value = 0; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(LEVEL.bird * (place.birds ?? 0), s + .01); g.gain.exponentialRampToValueAtTime(.0005, s + .08);
    }
    g.gain.linearRampToValueAtTime(0, s + .1); o.connect(g); g.connect(pan); pan.connect(ambBus); o.start(t); o.stop(s + .12);
  };
  // (task SN1) one-shot noises of the bed: shaped noise through the ambience (or a bus given), panned
  let white: AudioBuffer | null = null;
  const puff = (t: number, dur: number, v: number, o: { type?: BiquadFilterType; from: number; to?: number; q?: number; attack?: number; pan?: number; bus?: AudioNode }) => {
    if (!white) { white = ctx!.createBuffer(1, ctx!.sampleRate * 2, ctx!.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(), p = ctx!.createStereoPanner(), a = o.attack ?? .004;
    s.buffer = white; s.loop = true; f.type = o.type ?? 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.from, t); f.frequency.exponentialRampToValueAtTime(o.to ?? o.from, t + dur); p.pan.value = o.pan ?? 0;
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0003, t + Math.max(a + .01, dur));
    s.connect(f); f.connect(g); g.connect(p); p.connect(o.bus ?? ambBus); s.start(t, Math.random()); s.stop(t + dur + .05); s.onended = () => { s.disconnect(); g.disconnect(); p.disconnect(); };
  };
  const ping = (t: number, f: number, dur: number, v: number, o: { attack?: number; slide?: number; pan?: number; type?: OscillatorType; bus?: AudioNode } = {}) => {
    const n = ctx!.createOscillator(), g = ctx!.createGain(), p = ctx!.createStereoPanner(), a = o.attack ?? .003; n.type = o.type ?? 'sine'; p.pan.value = o.pan ?? 0;
    n.frequency.setValueAtTime(f, t); if (o.slide) n.frequency.exponentialRampToValueAtTime(Math.max(30, f + o.slide), t + dur);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0003, t + Math.max(a + .01, dur));
    n.connect(g); g.connect(p); p.connect(o.bus ?? ambBus); n.start(t); n.stop(t + dur + .05); n.onended = () => { n.disconnect(); g.disconnect(); p.disconnect(); };
  };
  /** a small splash at the pool: a wash and a drop or two (near, off to one side) */
  const splash = (k = 1) => { ev('splash'); const t = now() + .02, v = LEVEL.splash * k * (place.splash ?? 1), pan = rand(-.6, .6);
    puff(t, rand(.22, .4), v, { from: rand(2200, 3000), to: rand(600, 900), q: .9, pan });
    for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) ping(t + rand(.08, .35), rand(800, 1300), .05, v * .35, { slide: rand(400, 900), pan }); };
  /** people about, no voices: a few steps on stone, a cup set down, cloth shaken out, a door shut far off */
  const life = () => { const t = now() + .02, v = LEVEL.life * (place.life ?? 0), pan = rand(-.8, .8), which = Math.floor(Math.random() * 4); ev('life-' + ['steps', 'cup', 'cloth', 'door'][which]);
    // (task FS1, Astra 23 Dec: "a dry brushing pair returns during idle time": two equal puffs of noise) somebody goes by: more steps than two,
    // each a heel with some weight and then the sole, coming nearer and going off to the other side
    if (which === 0) { const n = 5 + Math.floor(Math.random() * 4), gap = rand(.47, .56), to = pan > 0 ? -1 : 1; let s = t; for (let i = 0; i < n; i++, s += gap * rand(.95, 1.05)) { const near = Math.sin((i + .7) / (n + .4) * Math.PI), at = Math.max(-1, Math.min(1, pan + to * .9 * i / n));
      ping(s, rand(112, 134), .075, v * .55 * near, { slide: -38, pan: at, attack: .004 }); puff(s + .004, .06, v * .5 * near, { type: 'lowpass', from: 620, to: 260, q: .6, attack: .008, pan: at }); puff(s + .1, .09, v * .2 * near, { type: 'lowpass', from: 900, to: 420, q: .5, attack: .03, pan: at }); } }
    else if (which === 1) { ping(t, rand(520, 640), .09, v * .55, { slide: -60, pan }); puff(t, .03, v * .3, { from: 1800, q: 2, pan }); }
    else if (which === 2) puff(t, .3, v * .6, { from: 1400, to: 800, q: .8, attack: .02, pan });
    else { ping(t, 150, .14, v * .5, { slide: -30, pan }); puff(t, .05, v * .25, { type: 'lowpass', from: 500, attack: .002, pan }); } };
  const chime = () => { ev('bed-chime'); const f = 1046.5 * 2 ** ([0, 4, 7, 9][Math.floor(Math.random() * 4)] / 12); amb.piano.play(f, now(), 5, LEVEL.chime * (place.chimes ?? 0)); };

  // ── (task SC1) one person's own sound, and the court narrowing to it; things going quiet one at a time ──
  /** the person the film has come in on: what their sound is, how near (0 … 1), and their notes for a hum */
  let near: { kind: PersonSound; level: number; pan: number; notes: number[]; every: number } = { kind: 'hum', level: 0, pan: 0, notes: [], every: 2 };
  let nearT = 0, nearStep = 0, quietK = 0, heldNote: { o: OscillatorNode; g: GainNode; o2: OscillatorNode } | null = null, breathNoise: AudioBuffer | null = null;
  const personBus = () => { const g = ctx!.createGain(); g.gain.value = 1; const p = ctx!.createStereoPanner(); p.pan.value = near.pan; g.connect(p); p.connect(out); return g; };
  const personSound = () => {
    const t = now() + .02, v = .041 * near.level; ev('person-' + near.kind);
    if (near.kind === 'hum') {
      // a hummed phrase: two or three soft voiced notes from their own little tune, a breath of noise at the start
      const bus = personBus(); const n = 2 + (nearStep % 2); let s = t;
      for (let i = 0; i < n; i++) {
        const m = near.notes[(nearStep + i) % Math.max(1, near.notes.length)] ?? 60, f = midiHz(m), d = .55 + Math.random() * .35;
        for (const [k, a, ty] of [[1, 1, 'triangle'], [2, .18, 'sine']] as const) {
          const o = ctx!.createOscillator(), g = ctx!.createGain(), lp = ctx!.createBiquadFilter(); o.type = ty; o.frequency.setValueAtTime(f * k * .94, s); o.frequency.exponentialRampToValueAtTime(f * k, s + .13); o.detune.value = Math.random() * 8 - 4;
          lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.value = 0; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * a, s + .12); g.gain.setTargetAtTime(0, s + d - .1, .09);
          o.connect(lp); lp.connect(g); g.connect(bus); o.start(s); o.stop(s + d + .5); o.onended = () => { o.disconnect(); g.disconnect(); };
        }
        s += d + .05;
      }
      nearStep += n;
    } else if (near.kind === 'breath') {
      // a breath: noise through a low band, in (rising) and out (longer, falling)
      if (!breathNoise) { breathNoise = ctx!.createBuffer(1, ctx!.sampleRate * 2, ctx!.sampleRate); const d = breathNoise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const bus = personBus(), src = ctx!.createBufferSource(), bp = ctx!.createBiquadFilter(), g = ctx!.createGain(); src.buffer = breathNoise; src.loop = true;
      bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.setValueAtTime(700, t); bp.frequency.linearRampToValueAtTime(1100, t + .9); bp.frequency.linearRampToValueAtTime(600, t + 2.4);
      g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .9, t + .8); g.gain.linearRampToValueAtTime(v * .25, t + 1.05); g.gain.linearRampToValueAtTime(v * .7, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 2.6);
      src.connect(bp); bp.connect(g); g.connect(bus); src.start(t); src.stop(t + 2.7); src.onended = () => { src.disconnect(); g.disconnect(); };
    } else {
      // (task SN1) working with the hands, unhurried: a stem pressed into soil (a soft low brush), now and then one glass
      // flower set down (a single soft touch, low in the glass's register, slow to speak), never two pings together
      const bus = personBus();
      puff(t, .16, v * .5, { type: 'lowpass', from: 900, to: 380, q: .7, attack: .03, pan: near.pan, bus });
      if (nearStep++ % 2 === 0) { const f = 730 + Math.random() * 120; ping(t + rand(.35, .6), f, .7, v * .29, { attack: .025, pan: near.pan, bus }); ping(t + rand(.35, .6) + .004, f * 2.32, .3, v * .05, { attack: .012, pan: near.pan, bus }); }
    }
  };
  // ── (task SN1) the quiet's own voices: sustained, each with its own gain (a level and how fast it gets there) ──
  const Q = spec.quiet ?? QUIET_DEFAULT;
  const sus: Record<string, Sus> = {};
  const sustained = (id: 'note' | 'thin' | 'warm' | 'room' | 'air' /* (task MU1) */): Sus => {
    if (sus[id]) return sus[id];
    if (id === 'room') { ev('sustain-room'); roomTaken = true; const s = early ?? roomTone(ctx!, out); early = null; return (sus.room = s); }   // (task FS1)
    const g = ctx!.createGain(); g.gain.value = 0; g.connect(out); const o: OscillatorNode[] = [];
    const add = (f: number, type: OscillatorType, v: number, into: AudioNode) => { const n = ctx!.createOscillator(), a = ctx!.createGain(); n.type = type; n.frequency.value = f; a.gain.value = v; n.connect(a); a.connect(into); n.start(); o.push(n); };
    if (id === 'air') {   // (task MU1, AS1226-07) a large still place: a low breath of it, a little of what a phone can carry, each side its own, swelling and sinking slowly; nothing in it to listen to
      for (const side of [-.8, .8]) { const s = ctx!.createBufferSource(), hp = ctx!.createBiquadFilter(), lp = ctx!.createBiquadFilter(), v = ctx!.createGain(), p = ctx!.createStereoPanner(), lfo = ctx!.createOscillator(), d = ctx!.createGain();   // (task MU1)
        s.buffer = windNoise; s.playbackRate.value = side < 0 ? .83 : .93; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 110; lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .3; p.pan.value = side; lfo.frequency.value = side < 0 ? .047 : .061; d.gain.value = .3; v.gain.value = .7; lfo.connect(d); d.connect(v.gain); s.connect(hp); hp.connect(lp); lp.connect(v); v.connect(p); p.connect(g); s.start(0, side < 0 ? 0 : 4.3); lfo.start(); o.push(lfo); }   // (task MU1, QUIET-1) the wind's own noise, slower, each side from another place in it: new noise made here stood the picture still for a tenth of a second as the Warden came
    } else if (id === 'note') { add(Q.note.hz, 'sine', 1, g); add(Q.note.hz * 2.003, 'sine', .1, g); g.connect(verb); }   // (task MU1: was the first of these)
    else if (id === 'thin') { add(Q.thin.hz, 'sine', 1, g); add(Q.thin.hz * 1.0017, 'sine', .5, g); }   // two a hair apart: it breathes, slowly
    else { const lp = ctx!.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760; lp.connect(g); add(Q.warm.hz, 'triangle', 1, lp); add(Q.warm.hz * 1.5, 'sine', .22, lp); add(Q.warm.hz / 2, 'sine', .35, lp); g.connect(verb); }
    ev('sustain-' + id); return (sus[id] = { g, o });
  };
  /** each sustained voice's wanted level (0 … 1 of its own) and time constant */
  const susWant: Record<string, { k: number; tc: number }> = {};
  const setSus = (id: 'note' | 'thin' | 'warm' | 'room' | 'air' /* (task MU1) */, k: number, tc: number) => { if (susWant[id]?.k === k) return; const was = susWant[id]?.k ?? 0; susWant[id] = { k, tc }; if (k > 0 || sus[id] || (id === 'room' && early /* (task FS1) */)) { const s = sustained(id), lvl = id === 'note' ? Q.note.level : id === 'thin' ? Q.thin.level : id === 'warm' ? Q.warm.level : id === 'air' ? Q.air?.level ?? 0 /* (task MU1) */ : Q.room.level; s.g.gain.cancelScheduledValues(now()); s.g.gain.setTargetAtTime(lvl * k, now(), tc); if ((k > 0) !== (was > 0)) ev(id + (k > 0 ? '-in' : '-out')); } };
  let noteAt = -1, thinAt = -1, emptyK = 0, floorK = 0, bedK = 1, bedSecs = 1, slotUntil = 0, splashT = 2, lifeT = 1.5, surfT = 0, leavesT = 3;
  /** the single note left when everything else has gone quiet: it comes in under what it replaces, and sinks (level and
   *  pitch) the longer it is held; `emptyK` takes it away under the thin line */
  const holdNote = (on: number) => {
    const k = on * (1 - emptyK);
    if (k > 0 && noteAt < 0) { noteAt = now(); ev('held-note'); }
    if (k <= 0 && on <= 0) noteAt = -1;
    const held = noteAt < 0 ? 0 : T01((now() - noteAt) / Q.note.secs);
    if (k > 0 || sus.note) {
      const s = sustained('note'), lvl = Q.note.level * k * (1 - .5 * held);
      s.g.gain.setTargetAtTime(lvl, now(), lvl > s.g.gain.value ? 1.6 : .9);
      const f = Q.note.hz * 2 ** (Q.note.sink * held / 12); s.o[0].frequency.setTargetAtTime(f, now(), .5); s.o[1].frequency.setTargetAtTime(f * 2.003, now(), .5);
    }
  };
  void heldNote;

  // ── music layers (the Peal, kit/peal.ts): each joins the playing music and stays ──
  type Live = { name: string; spec: MusicLayer; next: number; gain?: GainNode; oscs?: OscillatorNode[]; degs?: number[]; key?: Mood | null };
  const live: Live[] = [];
  /** what each layer voice did (tests prove from this which voices start, when, at what gain) */
  const layerLog: { layer: string; kind: string; t: number; f: number; gain: number }[] = [];
  const logV = (l: Live, f: number, gain: number) => { if (layerLog.length < 400) layerLog.push({ layer: l.name, kind: l.spec.kind, t: +now().toFixed(2), f: Math.round(f), gain: +gain.toFixed(4) }); };
  const deg = (i: number, oct = 0) => mood ? mood.root * 2 ** ((mood.scale[((i % mood.scale.length) + mood.scale.length) % mood.scale.length] + 12 * (oct + Math.floor(i / mood.scale.length))) / 12) : 0;
  const LAYER_GAIN = .05;   // a layer sits under the phrases (LEVEL.note .1) and over the ambience
  const bellNote = (f: number, t: number, v: number) => { for (const [k, a, len] of [[1, 1, 2.2], [2.76, .3, .9], [5.4, .12, .4]] as const) { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = 'sine'; o.frequency.value = f * k; g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g); g.connect(bedBus); g.connect(verb); o.start(t); o.stop(t + len + .05); o.onended = () => { o.disconnect(); g.disconnect(); }; } };
  /** a sustained chord voice: oscillators into one gain (choir: through two vowel formants) */
  const sustain = (l: Live) => {
    const k = l.spec.kind, g = ctx!.createGain(); g.gain.value = 0; g.connect(bedBus); g.connect(verb);
    l.degs = k === 'hum' ? [0, 0] : k === 'pad' ? [0, 2, 4] : [0, 2, 4, 7];
    let into: AudioNode = g;
    if (k === 'choir') { const mix = ctx!.createGain(); mix.gain.value = 1; for (const [fq, q] of [[720, 6], [1150, 8]] as const) { const bp = ctx!.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; mix.connect(bp); bp.connect(g); } into = mix; }
    else if (k === 'pad') { const lp = ctx!.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g); into = lp; }
    l.oscs = l.degs.map((d, i) => { const o = ctx!.createOscillator(); o.type = k === 'choir' ? 'sawtooth' : k === 'pad' ? 'triangle' : 'sine'; o.detune.value = (i % 2 ? 6 : -6); o.connect(into); o.start(); return o; });
    l.gain = g;
  };
  const retune = (l: Live) => { if (!l.oscs || !mood || l.key === mood) return; const first = l.key === undefined; l.key = mood; const t = now(); l.oscs.forEach((o, i) => { const f = l.spec.kind === 'hum' ? (i ? mood!.root * 1.5 / 2 : mood!.root / 2) : deg(l.degs![i]); if (first) o.frequency.value = f; else o.frequency.setTargetAtTime(f, t, .4); }); };
  const sustainLevel = (l: Live) => LAYER_GAIN * l.spec.level * (mood?.level ?? 0) * (l.spec.kind === 'choir' ? 1.6 : l.spec.kind === 'hum' ? 1.2 : .7);
  const playLayer = (l: Live) => {
    if (!mood) return; const t = now() + .03, v = LAYER_GAIN * l.spec.level * mood.level, r = Math.floor(Math.random() * mood.scale.length);
    switch (l.spec.kind) {
      case 'pulse': { const f = deg(0, -1); note(f, t, v * .9, 1.4); note(f * 1.5, t + .8, v * .6, 1.2); logV(l, f, v * .9); break; }
      case 'handbells': { const f = deg(r, 1); bellNote(f, t, v * 1.1); logV(l, f, v * 1.1); break; }
      case 'counter': { let i = r; for (let k = 0; k < 3; k++) { note(deg(i, 1), t + k * .5, v, 2.4); i += [1, 2, -1][k]; } logV(l, deg(r, 1), v); break; }
      case 'shimmer': { for (let k = 0; k < 4; k++) note(deg(r + k * 2, 2), t + k * .11, v * .5, 1.6); logV(l, deg(r, 2), v * .5); break; }
      default: break;
    }
  };

  // ── written themes (spec.themes, task P1-M): one at a time; never starting under a spoken line ──
  type Note = { t: number; midi: number; inst: string; step?: number };
  type Entry = { theme: string; arrangement: string; cue: string | null; asked: number; t: number; shift: number; notes: Note[]; pan?: number; level?: number; muted?: boolean; dropped?: string; stopped?: number };
  /** what each written theme did (tests prove from this which theme played, when, in which key, which notes) */
  const themeLog: Entry[] = [];
  type Req = { name: string; arrangement: string; o: ThemeOpts; asked: number; notBefore: number; steps: number[] };
  type Playing = { req: Req; until: number; end: number; gain: GainNode | null; wet: GainNode | null; entry: Entry; inst: Instruments | null; spb: number; shift: number; lastNote: number; done: Set<number> };
  let playing: Playing | null = null, pending: Req | null = null;
  /** the last spoken lines' dips [audio time, seconds] (tests: why a theme waited) */
  const duckLog: [number, number][] = [];
  const lastStart = new Map<string, number>(), onceDone = new Set<string>(), heardSpeakers = new Set<string>(), retired: { nodes: AudioNode[]; at: number }[] = [];
  /** a compile's stages come one by one: the theme waits this long for the next before it lets go */
  const STEP_WAIT = 4;
  const logEntry = (e: Entry) => { if (themeLog.length >= 200) themeLog.shift(); themeLog.push(e); };
  const themeBusy = () => !!ctx && !!playing && now() < playing.until;
  const clampPan = (x: number) => Math.max(-1, Math.min(1, x));
  const drop = (r: Req, why: string) => logEntry({ theme: r.name, arrangement: r.arrangement, cue: r.o.cue ?? null, asked: +r.asked.toFixed(2), t: -1, shift: 0, notes: [], dropped: why });
  /** how long a note's oscillators sound (its release included), from its start */
  const tail = (inst: InstrumentName, d: number) => Math.max(...voicesOf(inst, ringFor(inst, d)).map(v => v[1]));
  const lineOf = (p: Playing) => themeNotes(spec.themes![p.req.name], p.req.arrangement, { shift: p.shift })!.notes.filter(n => n.line === 0);
  /** one note of a tune played in steps (a compile's stages), at `at` or as soon as it may */
  const playStep = (p: Playing, s: number, at?: number) => {
    if (p.done.has(s)) return; p.done.add(s);
    const line = lineOf(p), n = line[s]; if (!n) return;
    const t = at ?? Math.max(now() + .03, p.lastNote < 0 ? p.entry.t : p.lastNote + STEP_GAP), d = n.beats * p.spb;
    p.inst?.get(n.inst).play(midiHz(n.midi[0]), t, ringFor(n.inst, d), LEVEL.theme * (p.req.o.level ?? 1) * n.level, clampPan(n.pan + (p.req.o.pan ?? 0)));
    p.entry.notes.push({ t: +t.toFixed(2), midi: n.midi[0], inst: n.inst, step: s }); p.lastNote = t; p.end = Math.max(p.end, t + tail(n.inst, d));
    p.until = p.done.size >= line.length ? Math.max(t + .3, p.end) : Math.max(p.until, t + STEP_WAIT);
  };
  const startTheme = (r: Req) => {
    const th = spec.themes![r.name], o = r.o, staged = o.step !== undefined;
    const shift = o.inKey ? fitShift(th.melody.map(m => m[0]), th.home, mood) : 0;
    const tn = themeNotes(th, r.arrangement, staged ? { shift } : { reverse: o.reverse, count: o.count, last: o.last, shift }); if (!tn) return;
    const t0 = now() + .05, spb = 60 / tn.tempo;
    const entry: Entry = { theme: r.name, arrangement: r.arrangement, cue: o.cue ?? null, asked: +r.asked.toFixed(2), t: +t0.toFixed(2), shift, notes: [], pan: +(o.pan ?? 0).toFixed(2), level: o.level ?? 1 };
    lastStart.set(r.name, t0); if (o.once) onceDone.add(o.cue ?? r.name);
    const p: Playing = { req: r, until: t0, end: t0, gain: null, wet: null, entry, inst: null, spb, shift, lastNote: -1, done: new Set() };
    if (musicOn) {
      // its own gain (a theme that is outranked fades out), into the theme bus and the reverb
      const g = ctx!.createGain(), w = ctx!.createGain(); g.connect(themeBus); w.connect(verb);
      p.gain = g; p.wet = w; p.inst = createInstruments({ ctx: ctx!, dry: g, wet: w }, themeCount);
    } else entry.muted = true;
    logEntry(entry); playing = p;
    if (staged) { r.steps.forEach((s, i) => playStep(p, s, t0 + i * spb)); return; }
    const lvl = LEVEL.theme * (o.level ?? 1);
    for (const n of tn.notes) {
      const t = t0 + n.beat * spb, d = n.beats * spb;
      for (const m of n.midi) p.inst?.get(n.inst).play(midiHz(m), t, ringFor(n.inst, d), lvl * n.level / Math.sqrt(n.midi.length), clampPan(n.pan + (o.pan ?? 0)));
      if (n.line === 0) entry.notes.push({ t: +t.toFixed(2), midi: n.midi[0], inst: n.inst });
      p.end = Math.max(p.end, t + tail(n.inst, d));
    }
    p.until = Math.max(p.end, t0 + tn.beats * spb + .3);
  };
  /** let a theme go: outranked, it fades out at once; its nodes are let go once its last note has ended */
  const endPlaying = (fade: boolean, ringOn = false) => {
    const p = playing; if (!p) return; playing = null;
    if (ringOn) { ringing.push(p); return; }   // (overlapped: it rings on, and may still take its own steps)
    if (fade && p.gain) { const t = now(); p.gain.gain.setTargetAtTime(0, t, .12); p.wet!.gain.setTargetAtTime(0, t, .12); p.entry.stopped = +t.toFixed(2); }
    if (p.gain) retired.push({ nodes: [p.gain, p.wet!], at: p.end + .2 });
  };
  /** themes overlapped by a newer one of the same cue, still ringing */
  const ringing: Playing[] = [];
  const request = (name: string, arrangement: string, o: ThemeOpts = {}) => {
    const th = spec.themes?.[name]; if (!th?.arrangements[arrangement]) return false;
    if (o.once && onceDone.has(o.cue ?? name)) return false;
    const t = ctx ? now() : -1, live = !!playing && t < playing.until;
    if (o.step !== undefined) {
      // the next stage of the compile playing (or waiting): its note joins it
      if (live && playing!.req.name === name && playing!.req.o.key === o.key && playing!.req.o.step !== undefined) { playStep(playing!, o.step); return true; }
      const older = ringing.find(p => p.req.name === name && p.req.o.key === o.key && t < p.until); if (older) { playStep(older, o.step); return true; }
      if (pending && pending.name === name && pending.o.key === o.key && pending.o.step !== undefined) { if (!pending.steps.includes(o.step)) pending.steps.push(o.step); return true; }
    } else { const same = (x: Req) => o.cue ? x.o.cue === o.cue : x.name === name; if ((live && same(playing!.req)) || (pending && same(pending))) return false; }   // already playing or waiting
    if (o.every && t >= 0 && (lastStart.get(name) ?? -1e9) > t - o.every) return false;
    const r: Req = { name, arrangement, o, asked: t, notBefore: t + (o.delay ?? 0), steps: o.step !== undefined ? [o.step] : [] };
    // (P1-M2) one marked to play under a line starts now when nothing playing holds it, and leaves the one waiting be
    if (o.under && t >= 0 && !o.delay && (!live || (o.priority ?? 1) > (playing!.req.o.priority ?? 1) || (!!o.overlap && !!o.cue && playing!.req.o.cue === o.cue))) {
      const follows = live && !!o.overlap && !!o.cue && playing!.req.o.cue === o.cue; if (live) endPlaying(!follows, follows); else if (playing) endPlaying(false);
      startTheme(r); return true;
    }
    // one waits at a time: a newer one takes its place unless it ranks lower
    if (pending && (pending.o.priority ?? 1) > (o.priority ?? 1)) { drop(r, 'outranked'); return false; }
    if (pending) drop(pending, 'replaced');
    pending = r; return true;
  };
  const tickThemes = () => {
    const t = now();
    for (let i = retired.length - 1; i >= 0; i--) if (t > retired[i].at) { for (const n of retired[i].nodes) n.disconnect(); retired.splice(i, 1); }
    if (playing && t >= playing.until) endPlaying(false);
    for (let i = ringing.length - 1; i >= 0; i--) { const p = ringing[i]; if (t >= p.until) { if (p.gain) retired.push({ nodes: [p.gain, p.wet!], at: p.end + .2 }); ringing.splice(i, 1); } }
    // the bed: under a theme it steps back; a theme that asks for it rests it
    bedBus.gain.setTargetAtTime(playing ? (playing.req.o.rest ? BED_RESTING : BED_UNDER_THEME) : 1, t, .4);
    const r = pending; if (!r) return;
    if (r.asked < 0) { r.asked = t; r.notBefore = t + (r.o.delay ?? 0); }
    if (t < r.notBefore) return;
    const outranks = !!playing && (r.o.priority ?? 1) > (playing.req.o.priority ?? 1);
    const follows = !!playing && !!r.o.overlap && !!r.o.cue && playing.req.o.cue === r.o.cue;
    if ((duckT <= 0 || r.o.under) && (!playing || outranks || follows)) { pending = null; endPlaying(!follows, follows); startTheme(r); return; }
    if (t - r.notBefore > (r.o.wait ?? 6)) { pending = null; drop(r, duckT > 0 ? 'speech' : 'busy'); }
  };
  /** a named moment (spec.cues): `theme: 'place'` is the mood's theme; a cadence of a theme that never resolves falls back */
  const cue = (id: string, extra: ThemeOpts = {}) => {
    const c = spec.cues?.[id]; if (!c) return false;
    let name = c.theme === 'place' ? (mood?.theme ?? c.fallback ?? spec.mainTheme ?? '') : c.theme;
    if (c.last && spec.themes?.[name]?.cadence === false) name = c.fallback ?? spec.mainTheme ?? name;
    const { theme: _t, arrangement, fallback: _f, ...o } = c;
    return request(name, arrangement, { ...o, ...extra, cue: id });
  };

  /** (task MU1, MU1-D2) the shared audio context is another one from now on, and everything here hung on the old one. The graph is built again and what was
   *  held is put back: the drone, the quiet's voices, the layers, the people. A theme that was playing is gone; one that waits goes on waiting (task MU1) */
  const renew = () => {   // (task MU1)
    if (!ctx || !audio()) return; const want = { ...susWant };   // (task MU1)
    lastT = -1; heldAt = -1e9; slotUntil = 0; noteAt = -1; if (thinAt >= 0) thinAt = 0; white = breathNoise = early = null;   // (task MU1) the new clock begins at 0
    playing = null; retired.length = ringing.length = 0; lastStart.clear(); themeCount.live = []; themeCount.held = []; if (pending) pending.asked = -1;   // (task MU1)
    for (const k of Object.keys(sus)) delete sus[k]; for (const k of Object.keys(susWant)) delete susWant[k]; for (const l of live) l.gain = l.oscs = l.key = undefined;   // (task MU1)
    build(); folk.forEach((f, i) => hangFolk(i, f.buf)); for (const id of ['thin', 'warm', 'room'] as const) if (want[id]) setSus(id, want[id].k, want[id].tc);   // (task MU1)
    if (mood) { droneOsc.frequency.value = mood.root / 2; droneGain.gain.setTargetAtTime(mood.drone ? LEVEL.drone * mood.drone : 0, now(), 1.2); }   // (task MU1)
  };   // (task MU1)
  const api = {
    /** (task MU1) for the game to call when the shared audio context has been replaced */
    renew,   // (task MU1)
    /** the story beat's mood (null: music rests, e.g. in a cutscene) */
    setMood(name: string | null) {
      if (name === moodName) return; moodName = name; mood = name ? spec.moods[name] ?? null : null;
      nextPhrase = rand(1.5, 4);
      if (ctx) { const t = now(); droneGain.gain.setTargetAtTime(mood?.drone ? LEVEL.drone * mood.drone : 0, t, 1.2); if (mood) droneOsc.frequency.setTargetAtTime(mood.root / 2, t, .5); }
    },
    /** the place's ambience (wind, birds, water, chimes) */
    setPlace(name: string | null) { place = (name && spec.places[name]) || {}; },
    /** hold the music down to `level` (0 … 1) over about `secs` s, until held again (1: back as written) */
    hold(level: number, secs = 1) { held = Math.max(0, Math.min(1, level)); heldSecs = Math.max(.1, secs); heldAt = ctx ? now() : -1e9; },
    get held() { return held; },
    /** a line is being spoken: dip the music for this long */
    duck(sec: number) { duckT = Math.max(duckT, sec); if (ctx) { duckLog.push([+now().toFixed(2), +sec.toFixed(2)]); if (duckLog.length > 30) duckLog.shift(); } },
    get music() { return musicOn; },
    set music(v: boolean) { musicOn = v; try { localStorage.setItem('vibelearn.music', v ? '1' : '0'); } catch { /* no storage */ } if (ctx) musicBus.gain.setTargetAtTime(v ? vMusic : 0, now(), .3); },
    get mood() { return moodName; },
    /** for tests: play one phrase of the current mood now (`quote`: true, a quote of its theme; false, random notes) */
    testPhrase(quote?: boolean) { if (ctx && mood) phrase(quote); },
    /** play a written theme (spec.themes) once, in tempo: see ThemeOpts. False: unknown, or not now (already playing,
     *  played too lately, outranked) */
    theme: (name: string, arrangement: string, opts: ThemeOpts = {}) => request(name, arrangement, opts),
    /** a named moment (spec.cues) */
    cue,
    /** a line is being spoken (speaker, text): the moments it cues (spec.lines) play after it */
    heard(speaker: string, text: string) {
      const first = !heardSpeakers.has(speaker); heardSpeakers.add(speaker);
      const norm = (x: string) => x.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      for (const L of spec.lines ?? []) if (L.speaker === speaker && (!L.text || norm(L.text) === norm(text)) && (!L.first || first)) cue(L.cue);
    },
    /** for tests: the ambience's own bus (before the master), to measure it apart from everything else on the master */
    get ambienceBus(): AudioNode | null { return ctx ? ambBus : null; },
    /** for tests: the music's own bus (phrases, layers, themes; after the music volume and the dip under speech) */
    get musicTap(): AudioNode | null { return ctx ? musicBus : null; },
    /** the cues (spec.cues), for tests */
    get cues() { return spec.cues ?? {}; },
    /** the written themes and their arrangements (tests pick from these) */
    get themes() { return Object.fromEntries(Object.entries(spec.themes ?? {}).map(([k, t]) => [k, Object.keys(t.arrangements)])); },
    /** the written theme playing now (null: none) */
    get playingTheme() { return themeBusy() ? playing!.req.name : null; },
    get themeLog() { return themeLog; },
    /** for tests: what plays, what waits (and since when, on the audio clock), how long the music is still ducked for */
    get themeState() { return { now: ctx ? +now().toFixed(2) : null, playing: playing ? { theme: playing.req.name, until: +playing.until.toFixed(2) } : null, pending: pending ? { theme: pending.name, cue: pending.o.cue ?? null, asked: +pending.asked.toFixed(2) } : null, duck: +duckT.toFixed(2), ducks: duckLog.slice(-12) }; },
    get phraseLog() { return phraseLog; },
    /** the most oscillators the written themes have had sounding at once (kit/instruments.ts counts them) */
    get themeVoices() { return themeCount.peak; },
    resetThemeVoices() { themeCount.peak = 0; },
    /** a music layer joins and stays (spec.layers); without the audio graph yet, it joins once there is one */
    addLayer(name: string) { const spec0 = spec.layers?.[name]; if (!spec0 || live.some(l => l.name === name)) return false; live.push({ name, spec: spec0, next: .3 }); return true; },
    /** the layers playing (a reload or a new game starts with none) */
    get layers() { return live.map(l => l.name); },
    clearLayers() { for (const l of live) { l.oscs?.forEach(o => o.stop()); l.gain?.disconnect(); } live.length = 0; },
    get layerLog() { return layerLog; },
    /** (task SC1) the person the film has come in on: their own sound at `level` (0: nobody; the court narrows to them
     *  as it rises): 'hum' a hummed phrase from `notes` (midi), 'breath', 'work' a working rhythm; `pan` -1 … 1 */
    person(kind: PersonSound, level: number, o: { pan?: number; notes?: number[]; every?: number } = {}) {
      near = { kind, level: Math.max(0, Math.min(1, level)), pan: o.pan ?? 0, notes: o.notes ?? near.notes, every: o.every ?? 2.2 };
    },
    /** (task SC1) things going quiet one at a time (0: as they are … 1: birds, then the splashes, then the people about,
     *  the chimes, the far water, the wind, the music, each gone before the next starts to go; under the last of the wind
     *  one held note comes in, below it, and is left alone (task SN1)) */
    quiet(k: number) { quietK = Math.max(0, Math.min(1, k)); },
    get quietness() { return Math.max(quietK, floorK); },
    // ── (task SN1) what a scene can do with the bed besides the quiet ──
    /** hold the quiet at least this far (0 … 1), whatever the caller of quiet() says (a director's floor) */
    floor(k: number) { floorK = T01(k); },
    /** take even the held note away (0 … 1) and leave one thin high line in its place */
    empty(k: number) {
      emptyK = T01(k);
      if (emptyK <= .05) thinAt = -1;
      else if (thinAt < 0) thinAt = now();
      // Let the upper partial die naturally even when the scene holds.
      setSus('thin', thinAt >= 0 && now() - thinAt < 4 ? emptyK : 0, 1.1);
    },
    /** a single warm tone (on), or cut off at once (off, `cut`) or let go (off, no cut) */
    warm(on: boolean, cut = false) { setSus('warm', on ? 1 : 0, on ? .5 : cut ? .015 : 1.2); },
    /** a low room tone (an indoor place): 0 … 1 */
    room(k: number, secs = 1.5) { setSus('room', T01(k), secs / 3); },
    /** the whole ambience trimmed to `level` (0 … 1) over about `secs` (an outdoor bed cut before an indoor line: 0) */
    bed(level: number, secs = 1) { bedK = T01(level); bedSecs = Math.max(.02, secs); },
    /** (task SN2) the wind and the water, and the music, trimmed (0 … 1): something close is to be heard over them */
    trim(k: number, music = 1) { trimK = T01(k); trimM = T01(music); },
    /** (task SN2) the people about: what share of them go on talking, how loud (1: as the place says), one after another as the
     *  share falls. From then on the quiet leaves them to the caller; null gives them back to the place */
    folk(share: number | null, level = 1) { folkOwn = share !== null; folkShare = share === null ? 1 : T01(share); folkLevel = level; },
    /** (task SN2) person `i`'s voice is taken in the middle of a word, `delay` s from now */
    taken(i: number, delay = 0, level = 1) { const b = lost[i % FOLK.length]; if (!ctx || !b) return; ev('taken-' + i); const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = b; g.gain.value = LEVEL.taken * level; p.pan.value = FOLK[i % FOLK.length].pan * .8; s.connect(g); g.connect(p); p.connect(lostBus); s.start(now() + delay); s.onended = () => { s.disconnect(); g.disconnect(); p.disconnect(); }; },
    /** (task SN2) their voices are made */
    get folkReady() { return folkDone; },
    /** one small water sound, now */
    drop() {
      if (!ctx) return;
      ev('drop');
      // Let the return-to-play frame clear before the attack.
      const t = now() + .58;
      puff(t, .33, .061, { from: 2300, to: 550, attack: .012, bus: out });
      ping(t + .045, 530, .165, .026, { slide: 520, pan: .16, bus: out });
      ping(t + .13, 920, .09, .007, { slide: 380, pan: .16, bus: out });
    },
    /** a named place for a recorded breath or laugh (none yet): the person's sound rests for `secs` so there is room for it */
    slot(id: string, secs: number, kind?: 'breath' | 'laugh' | 'sigh', pitch = 220, pan = 0) {
      if (!ctx || Math.max(floorK, quietK) > .1 || bedK < .4) return;
      ev('slot:' + id);
      const t = now() + .02;
      slotUntil = Math.max(slotUntil, t + secs);
      if (kind === 'breath' || kind === 'sigh') {
        puff(t, .85, .075, { from: 680, to: 1650, q: .85, attack: .32, pan });
        puff(t + secs * .64, .87, .046, { from: 1350, to: 490, attack: .14, pan });
      } else if (kind === 'laugh') {
        for (const [d, k, a] of [[0, 1, 1], [.17, 1.09, .8], [.41, .91, .48]]) {
          const f = pitch * k * rand(.96, 1.04);
          puff(t + d, .23, .068 * a, { from: 1700, to: 800, attack: .04, pan });
          ping(t + d + .012, f, .24, .04 * a, { slide: -f * .31, type: 'triangle', attack: .04, pan });
          ping(t + d + .018, f * 3, .15, .009 * a, { slide: -f * .8, attack: .033, pan });
        }
      }
    },
    clap(pan: number) {
      if (!ctx || bedK < .4 || Math.max(floorK, quietK) > .1) return;
      ev('clap');
      for (const d of [1.25, 1.57, 1.86]) {
        const t = now() + d;
        puff(t, .105, .17, { from: rand(1050, 1450), to: 520, q: .65, attack: .002, pan });
        puff(t + .009, .07, .08, { from: 2900, to: 1600, attack: .001, pan });
      }
    },
    tick(_frameDt: number) {
      if (!ctx && !build()) return;
      if (ctx!.state !== 'running') { lastT = -1; return; }
      // time from the audio clock, not frames: music keeps its pace at any frame rate
      const t = now(), dt = lastT < 0 ? 0 : Math.min(.5, t - lastT); lastT = t;
      spec.direct?.(api, dt);
      // ambience follows the place smoothly; gusts come and go
      // (task SC1) quiet: each thing goes in its turn; near: the court narrows to one person (SN1: a little, room left)
      const qk = Math.max(quietK, floorK), gone = (a: number) => 1 - T01((qk - a) / .1), narrow = 1 - .4 * near.level;
      ambBus.gain.setTargetAtTime(narrow * bedK, t, bedK < .05 ? bedSecs / 3 : .6);
      // (task SN2, P05) the wind comes and goes: a gust is louder and brighter together, and between two there is next to none
      gustT -= dt; if (gustT <= 0) { gust = gust > .5 ? rand(.12, .4) : rand(.65, 1.35); gustT = gust > .5 ? rand(2.5, 5) : rand(4, 9); windFilter.frequency.setTargetAtTime(170 + 300 * gust, t, 1.5); }
      windGain.gain.setTargetAtTime(LEVEL.wind * (place.wind ?? 0) * gust * trimK * gone(.62), t, 1.3);
      if ((lapT -= dt) <= 0) { lapK = lapK > .6 ? rand(.12, .4) : rand(.7, 1.3); lapT = rand(.9, 2.2); }
      waterGain.gain.setTargetAtTime(LEVEL.water * (place.water ?? 0) * lapK * trimK * gone(.5), t, .5);
      if ((place.voices ?? 0) > 0) askFolk();
      if (folkAsked) { const heard = folkShare > .01 && (place.voices ?? 0) > 0 && bedK > 0 && (folkOwn ? folkLevel : gone(.26)) > 0; folkStill = heard ? 0 : folkStill + dt; if (heard || folkStill > 4) folkRun(heard);   // (task FS1)
        folkBus.gain.setTargetAtTime(LEVEL.voices * (place.voices ?? 0) * (folkOwn ? folkLevel : gone(.26)) * (duckT > 0 ? .55 : 1), t, .5); folk.forEach((f, i) => { const on = i < folkShare * FOLK.length - .01; f.g.gain.setTargetAtTime(on ? 1 : 0, t, on ? 1.2 : .16); }); }
      if (gone(.32) > .5 && bedK > .4) {
        if (place.surf && (surfT -= dt) <= 0) {
          surfT = rand(5, 9);
          puff(t, 6, .066 * place.surf * trimK /* (task TS4) */, { type: 'lowpass', from: 155, to: 370, attack: 2.2, q: .65, pan: .34 });
        }
        if (place.leaves && (leavesT -= dt) <= 0) {
          leavesT = rand(6, 13);
          for (let i = 0; i < 9; i++) puff(t + i * .14 + rand(0, .09), rand(.25, .65), .018 * place.leaves * trimK /* (task TS4, D1222-55: the leaves' rustle did not stand back with the wind and the water while his ring is open: a swish out of nowhere after the pool's last answer) */,
            { from: rand(2200, 4200), to: 1600, attack: .09, pan: -.7 + i * .09 });
        }
      }
      if ((place.birds ?? 0) > 0 && gone(.02) > .5 && (birdT -= dt) <= 0) { birdT = rand(2.5, 9) / Math.max(.3, place.birds!); bird(); }
      if ((place.splash ?? 0) > 0 && gone(.14) > .5 && (splashT -= dt) <= 0) { splashT = rand(4, 11) / Math.max(.3, place.splash!); splash(); }
      if ((place.life ?? 0) > 0 && gone(.26) > .5 && (lifeT -= dt) <= 0) { lifeT = rand(3, 8) / Math.max(.3, place.life!); life(); }
      if ((place.chimes ?? 0) > 0 && gone(.38) > .5 && (chimeT -= dt) <= 0) { chimeT = rand(10, 25); chime(); }
      // (task FS1, Astra: "a faint high ping at the thought has no visible cause") the person near is heard once the place is itself again: after the
      // Warden the first sound of the returning bed was the glass the man sets down, while the picture held Zip's thought
      if (near.level > .05 && bedK > .7 && t >= slotUntil && (nearT -= dt) <= 0) { personSound(); nearT = near.every * rand(.8, 1.25); } else if (near.level <= .05) nearT = .3;
      if (Q.air) setSus('air', bedK > .05 ? Math.round(T01((qk - .2) / .3) * 8) / 8 : 0, 1.4);   // (task MU1, AS1226-07) it is there before the last of the wind has gone
      holdNote(bedK > .05 ? T01((qk - .6) / .25) : 0);
      // music: phrases separated by rests; ducked under speech
      duckT = Math.max(0, duckT - dt);
      if (musicOn) musicBus.gain.setTargetAtTime((duckT > 0 ? .35 : 1) * held * vMusic * (1 - .45 * near.level) * gone(.72) * (bedK < .05 ? 0 : 1) * trimM, t, t - heldAt < heldSecs ? heldSecs / 3 : .25);
      if (mood && (nextPhrase -= dt) <= 0) { if (duckT <= 0) phrase(); nextPhrase = rand(mood.rest[0], mood.rest[1]); }
      tickThemes();
      // the layers: sustained ones follow the mood's key (silent while the music rests); the rest play now and then
      for (const l of live) {
        const k = l.spec.kind;
        if (k === 'hum' || k === 'pad' || k === 'choir') {
          if (!l.gain) { sustain(l); retune(l); logV(l, mood ? mood.root : 0, sustainLevel(l)); }
          retune(l); l.gain!.gain.setTargetAtTime(sustainLevel(l), t, 1.6);
        } else if ((l.next -= dt) <= 0) { if (duckT <= 0 && !themeBusy()) playLayer(l); const e = l.spec.every ?? [3, 6]; l.next = rand(e[0], e[1]); }
      }
    },
  };
  return api;
}
export type Soundscape = ReturnType<typeof createSoundscape>;
