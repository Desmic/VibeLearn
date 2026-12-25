import { setting } from './settings';
import { createLipsync, type Lipsync, type MouthWeights } from './lipsync';
// Voiced lines. Every spoken line is a small audio clip made ahead of time from
// the story's own text (tools/voice-lines.mjs lists the lines, tools/voice.mjs
// has Gemini TTS act each one, directed by the cast's notes; nothing calls a
// service while playing). A clip is found by its speaker's voice and its text, so editing a
// line simply leaves it unvoiced until the clips are made again; the bubble
// still shows it. Game-agnostic: a game supplies its cast; the effects give
// characters their sound (a robot whose voice is coming back, a villain, a
// radio, a voice inside your head).

/** a villain is played a touch slow: deeper, without making long lines drag */
const VILLAIN_RATE = .94;
/** `villain`: deeper, slower, a cold echo; `villain-inner`: the same voice heard inside the
 *  protagonist's head (thinner, further away); `robot`: metal and dropouts by `clarity`; `radio` */
export type VoiceFx = 'none' | 'robot' | 'villain' | 'villain-inner' | 'radio';
/** where voices play: the game's shared audio context and master bus (null until audio may start) */
export type AudioOut = () => { ctx: AudioContext; master: GainNode } | null;
/** `voice`: a TTS voice name; `style`: the actor's direction for every line ("cold, amused menace") */
export interface CastMember { voice: string; style?: string; fx?: VoiceFx; gain?: number; /** (task VZ1) true while this speaker cannot be heard (the story took the voice): the lines show, no clip plays */ muted?: () => boolean; /** the TTS model that acts this speaker (default: tools/voice.mjs's) */ model?: string;
  /** pace of the game copy, applied when clips are encoded (pitch kept): actors who linger can be tightened without a re-take */ tempo?: number;
  /** who acts this speaker. Absent: the hosted TTS (tools/voice.mjs). 'open': the open voice-design model run on the owner's own
   *  card (tools/voice-open.mjs lists its lines); it has no named voices, so the voice is designed from `desc`, a written
   *  description of the speaker. Neither is part of a clip's key: moving a speaker between engines keeps its clips' names. */
  engine?: 'open'; desc?: string }
export type VoiceCast = Record<string, CastMember>;
export interface PlayOpts {
  /** -1 left … 1 right (where the speaker is on screen) */
  pan?: number; gain?: number;
  /** robot only: 0 = barely a voice (static, dropouts) … 1 = clean */
  clarity?: number;
  fx?: VoiceFx;
  /** 'line': a new line stops the last one (dialogue); 'bark': overlaps freely */
  channel?: 'line' | 'bark';
}

/** the key a clip is stored under: voice name and spoken text (FNV-1a, 32 bit) */
export function voiceKey(voice: string, text: string) {
  let h = 0x811c9dc5; const s = voice + '|' + cleanText(text);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
/** the key of one line's clip: who acts it, how, and what is said (a new direction makes a new clip) */
export function clipKey(c: CastMember, spoken: string, direction = '') { return voiceKey(`${c.model ? c.model + ':' : ''}${c.voice}|${c.style ?? ''}|${direction}`, spoken); }
/** the full direction for a line: the character's style plus the line's own note */
export function directionFor(c: CastMember, direction = '') { return [c.style, direction].filter(Boolean).join('; '); }
/** (task VZ1) a line's own direction. A line with words dropped into it ("A {w}. Never met one.") is directed once, by its template, and
 *  acted and looked up as it is shown, whole ("A dragon. Never met one."): the template with the most fixed letters that fits gives its direction */
export function noteFor(table: Record<string, string> | undefined, shown: string): string | undefined {   // (task VZ1)
  if (!table) return undefined; if (table[shown] !== undefined) return table[shown];
  let T = templates.get(table);
  if (!T) { T = Object.keys(table).filter(k => /\{\w+\}/.test(k)).map(k => { const seen = new Set<string>();
    const src = k.split(/(\{\w+\})/).map(p => { const m = /^\{(\w+)\}$/.exec(p); if (!m) return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (seen.has(m[1])) return `\\k<${m[1]}>`; seen.add(m[1]); return `(?<${m[1]}>[^.!?]+?)`; }).join('');
    return { re: new RegExp(`^${src}$`), note: table[k], fixed: k.replace(/\{\w+\}/g, '').length }; }).sort((a, b) => b.fixed - a.fixed); templates.set(table, T); }
  return T.find(t => t.re.test(shown))?.note;
}
const templates = new WeakMap<object, { re: RegExp; note: string; fixed: number }[]>();   // (task VZ1)
/** what is actually spoken: no markup, single spaces */
export function cleanText(t: string) { return t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }

export function createVoice(cast: VoiceCast, opts: { base: string; audio: AudioOut; spoken?: Record<string, string>; direction?: Record<string, string> }) {
  const audio = opts.audio;
  let clips: Record<string, { file: string; dur: number }> = {};
  const ready = fetch(opts.base + 'manifest.json').then(r => r.ok ? r.json() : { clips: {} }).then(m => { clips = m.clips ?? {}; }).catch(() => { /* no voices yet: bubbles only */ });
  // (task LS1) each clip's mouth shapes (tools/lipsync.mjs -> mouths.json; kit/lipsync.ts plays them)
  let lips: Lipsync = createLipsync(null);
  void fetch(opts.base + 'mouths.json').then(r => r.ok ? r.json() : null).then(f => { if (f) lips = createLipsync(f); }).catch(() => { /* no mouths: faces follow the loudness */ });
  const bytes = new Map<string, Promise<ArrayBuffer | null>>(), decoded = new Map<string, AudioBuffer>();
  // The build packs every clip into one clips.json (base64 per key, tools/lib/voice-pack.mjs): one request instead of
  // ~70, and no .mp3 URLs for a download manager (IDM) to grab: on 27 Nov IDM opened a download dialog per clip.
  // Without the pack (dev server) each clip is fetched as its own file.
  let pack: Promise<Record<string, string> | null> | null = null;
  const fromPack = (key: string) => (pack ??= fetch(opts.base + 'clips.json').then(r => r.ok ? r.json() : null).catch(() => null))
    .then(p => { const b = p?.[key]; if (!b) return null; const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; });
  const fetchClip = (key: string) => {
    if (!bytes.has(key)) bytes.set(key, fromPack(key).then(b => b ?? fetch(opts.base + clips[key].file).then(r => r.ok ? r.arrayBuffer() : null)).catch(() => null));
    return bytes.get(key)!;
  };
  const decode = async (key: string) => {
    const hit = decoded.get(key); if (hit) return hit;
    const a = audio(), b = await fetchClip(key); if (!a || !b) return null;
    const buf = await a.ctx.decodeAudioData(b.slice(0)).catch(() => null); if (!buf) return null;
    decoded.set(key, buf); if (decoded.size > 24) decoded.delete(decoded.keys().next().value!);   // a small cache: phones have little memory
    return buf;
  };
  const keyOf = (speaker: string, text: string) => {
    const c = cast[speaker]; if (!c || c.muted?.()) return null;   // (task VZ1) muted: shown, never heard
    const shown = cleanText(text), k = clipKey(c, cleanText(opts.spoken?.[shown] ?? shown), noteFor(opts.direction, shown)); return clips[k] ? k : null;   // (task VZ1)
  };
  // one voice at a time per speaker (a new bark cuts that speaker's last one short)
  const bySpeaker = new Map<string, { stop: () => void }>();
  // what each speaker is saying right now, and how loud (an analyser on the clip: mouths follow it)
  // (LS1) and which clip, when it started (audio clock) and how fast it plays, so a mouth can follow its words
  const speaking = new Map<string, { an: AnalyserNode; buf: Float32Array<ArrayBuffer>; text: string; key: string; ctx: AudioContext; t0: number; rate: number }>();
  let line: { stop: () => void } | null = null, crushCurves = new Map<number, Float32Array<ArrayBuffer>>();

  const crush = (levels: number) => {
    const q = Math.round(levels); let c = crushCurves.get(q);
    if (!c) { c = new Float32Array(new ArrayBuffer(4096)); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.round(x * q) / q; } crushCurves.set(q, c); }
    return c;
  };

  async function play(speaker: string, text: string, o: PlayOpts = {}) {
    const key = keyOf(speaker, text); if (!key) return null;
    if ((o.channel ?? 'line') === 'line') { line?.stop(); line = null; }
    bySpeaker.get(speaker)?.stop();
    const a = audio(); if (!a) return null;
    const buf = await decode(key); if (!buf) return null;
    const { ctx, master } = a, c = cast[speaker], fx = o.fx ?? c.fx ?? 'none', t0 = ctx.currentTime + .02;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const out = ctx.createGain(); out.gain.value = (c.gain ?? 1) * (o.gain ?? 1) * 1.05 /* (task MU1, G1225-01: 1.6 before the whole mix was raised 7.5 dB; they come out about 4 dB louder than they were) */ * setting('volume.voices', 1);
    const pan = ctx.createStereoPanner(); pan.pan.value = Math.max(-.7, Math.min(.7, o.pan ?? 0));
    out.connect(pan); pan.connect(master);
    const extra: AudioScheduledSourceNode[] = [];
    let head: AudioNode = out;   // the chain is built backwards: each stage feeds `head`
    const stage = (n: AudioNode) => { n.connect(head); head = n; return n; };
    if (fx === 'robot') {
      const clarity = Math.max(0, Math.min(1, o.clarity ?? 1));
      src.playbackRate.value = 1.04;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220; stage(hp);
      const peak = ctx.createBiquadFilter(); peak.type = 'peaking'; peak.frequency.value = 1900; peak.gain.value = 5; stage(peak);
      // ring modulation: the metal in the voice, heavier while the engine is broken
      const ring = ctx.createGain(), depth = .3 + .45 * (1 - clarity); ring.gain.value = 1 - depth; stage(ring);
      const osc = ctx.createOscillator(); osc.frequency.value = 58 + 30 * clarity; const og = ctx.createGain(); og.gain.value = depth; osc.connect(og); og.connect(ring.gain); extra.push(osc);
      const ws = ctx.createWaveShaper(); ws.curve = crush(5 + 40 * clarity); stage(ws);
      // a broken engine drops syllables and hisses
      if (clarity < .65) {
        const gate = ctx.createGain(); stage(gate); const dur = buf.duration / 1.04;
        for (let t = .15; t < dur; t += .12 + Math.random() * .25) if (Math.random() < (1 - clarity) * .45) { gate.gain.setValueAtTime(1, t0 + t); gate.gain.linearRampToValueAtTime(.05, t0 + t + .015); gate.gain.setValueAtTime(.05, t0 + t + .05 + Math.random() * .07); gate.gain.linearRampToValueAtTime(1, t0 + t + .13); }
        const n = ctx.createBufferSource(), nb = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * (dur + .2)), ctx.sampleRate), d = nb.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .02 ? 1 : .3);
        n.buffer = nb; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2600; const ng = ctx.createGain(); ng.gain.value = .12 * (1 - clarity);
        n.connect(nf); nf.connect(ng); ng.connect(out); extra.push(n);
      }
    } else if (fx === 'villain' || fx === 'villain-inner') {
      // deeper and slower, with a cold echo; inside the protagonist's head it is thinner and further away
      src.playbackRate.value = VILLAIN_RATE;
      const echo = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
      echo.delayTime.value = fx === 'villain-inner' ? .19 : .11; fb.gain.value = fx === 'villain-inner' ? .42 : .25; wet.gain.value = fx === 'villain-inner' ? .5 : .28;
      echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(out);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = fx === 'villain-inner' ? 2600 : 3800; stage(lp); lp.connect(echo);
      if (fx === 'villain-inner') { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320; stage(hp); out.gain.value *= .75; }
      const low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 220; low.gain.value = 6; stage(low);
    } else if (fx === 'radio') {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = .9; stage(bp);
      const ws = ctx.createWaveShaper(); ws.curve = crush(18); stage(ws);
    }
    src.connect(head);
    const an = ctx.createAnalyser(); an.fftSize = 256; src.connect(an);
    const talking = { an, buf: new Float32Array(new ArrayBuffer(256 * 4)), text: cleanText(text), key, ctx, t0, rate: src.playbackRate.value }; speaking.set(speaker, talking);
    const stopAll = () => { try { src.stop(); } catch { /* already stopped */ } for (const x of extra) try { x.stop(); } catch { /* */ } };
    src.start(t0); for (const x of extra) x.start(t0);
    const handle = { stop: () => { out.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(stopAll, 120); }, duration: buf.duration / src.playbackRate.value };
    src.onended = () => { if (speaking.get(speaker) === talking) speaking.delete(speaker); for (const x of extra) try { x.stop(); } catch { /* */ } if (line === handle) line = null; };
    if ((o.channel ?? 'line') === 'line') line = handle;
    bySpeaker.set(speaker, handle);
    return handle;
  }

  /** (LS1) the clip a speaker is playing and the seconds into it as heard (the clip's own time: a villain's slower
   *  playback and the output's latency allowed for); null when silent */
  function clipNow(speaker: string): { key: string; t: number } | null {
    const s = speaking.get(speaker); if (!s) return null;
    const late = (s.ctx as AudioContext & { outputLatency?: number }).outputLatency || s.ctx.baseLatency || 0;
    return { key: s.key, t: Math.max(0, s.ctx.currentTime - late - s.t0) * s.rate };
  }

  return {
    ready,
    /** a clip exists for this speaker and line */
    has: (speaker: string, text: string) => !!keyOf(speaker, text),
    /** (DX1, for the recorder) the key looked up for a line, the words it is spoken as, and whether a clip has that key */
    lookedUp(speaker: string, text: string) { const c = cast[speaker], shown = cleanText(text), said = cleanText(opts.spoken?.[shown] ?? shown), key = c ? clipKey(c, said, noteFor(opts.direction, shown)) : null; return { key, spoken: said, made: !!key && !!clips[key], cast: !!c, muted: !!c?.muted?.() }; },   // (task VZ1)
    /** seconds the clip lasts as played (0 if none) */
    duration(speaker: string, text: string) { const k = keyOf(speaker, text); if (!k) return 0; const f = cast[speaker].fx; return clips[k].dur / (f === 'villain' || f === 'villain-inner' ? VILLAIN_RATE : f === 'robot' ? 1.04 : 1); },
    /** start downloading every clip (small files); decoding waits until a line plays */
    preloadAll() { void ready.then(() => { let i = 0; for (const k of Object.keys(clips)) setTimeout(() => void fetchClip(k), 40 * i++); }); },
    play,
    stopLine() { line?.stop(); line = null; },
    /** cut one speaker short (their bark or line) */
    /** how loud a speaker's playing line is right now (0 … 1; 0 when silent) */
    level(speaker: string) {
      const s = speaking.get(speaker); if (!s) return 0;
      s.an.getFloatTimeDomainData(s.buf); let e = 0; for (let i = 0; i < s.buf.length; i++) e += s.buf[i] * s.buf[i];
      return Math.min(1, Math.sqrt(e / s.buf.length) * 5);
    },
    /** a line of this speaker's is playing now */
    playing: (speaker: string) => speaking.has(speaker),
    /** (LS1) the clip a speaker is playing and the seconds into it as heard (the clip's own time: a villain's slower
     *  playback and the output's latency allowed for); null when silent */
    clipNow,
    /** (LS1) a speaker's mouth now, from their playing clip's shapes (kit/lipsync.ts); null when silent or the clip
     *  has none (then a face follows level() as before) */
    mouth(speaker: string, out?: MouthWeights): MouthWeights | null {
      const c = clipNow(speaker); return c && lips.has(c.key) ? lips.at(c.key, c.t, out) : null;
    },
    /** (LS1) the clips' mouth shapes (for tools and close-ups) */
    get lips() { return lips; },
    /** the actor's direction for a line (as shown), if it has one */
    direction: (text: string) => noteFor(opts.direction, cleanText(text)) ?? '',   // (task VZ1)
    stopSpeaker(speaker: string) { bySpeaker.get(speaker)?.stop(); bySpeaker.delete(speaker); },
    get count() { return Object.keys(clips).length; },
  };
}
export type Voice = ReturnType<typeof createVoice>;
