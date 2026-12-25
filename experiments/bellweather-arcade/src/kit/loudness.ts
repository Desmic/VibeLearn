// (task MU1: the whole file) How loud a mix ends up: the rumble no speaker carries is cut, a little body is given where a phone can still move,
// quiet and loud are drawn together if asked, and nothing leaves above the ceiling. Used once on the whole game's sound (sfx.ts) and once on the
// score (score.ts). Game-agnostic. A compressor node adds a level of its own (0.6 of what it would take off a full-scale sound, per the Web Audio
// text); it is taken off again here, so `gain` is the whole of what changes.
export interface Loudness {
  /** dB, before the ceiling */ gain?: number; /** Hz: nothing under this */ cut?: number;
  /** a broad lift: Hz, dB */ body?: [number, number];
  /** quiet and loud drawn together: from this level (dB), by this ratio */ glue?: [number, number];
  /** nothing above this (dBFS) */ ceiling?: number;
}
const db = (x: number) => 10 ** (x / 20);
export function createLoudness(ctx: BaseAudioContext, to: AudioNode, o: Loudness) {
  const input = ctx.createGain(), top = db(o.ceiling ?? -1.5); let at: AudioNode = input; const nodes: AudioNode[] = [input];
  const add = <N extends AudioNode>(n: N) => { at.connect(n); at = n; nodes.push(n); return n; };
  // two in a row: 24 dB an octave
  if (o.cut) for (const q of [-5.3, 2.3]) { const f = add(ctx.createBiquadFilter()); f.type = 'highpass'; f.frequency.value = o.cut; f.Q.value = q; }
  if (o.body) { const f = add(ctx.createBiquadFilter()); f.type = 'peaking'; f.frequency.value = o.body[0]; f.Q.value = .6; f.gain.value = o.body[1]; }
  if (o.glue) { const [thr, ratio] = o.glue, c = add(ctx.createDynamicsCompressor()); c.threshold.value = thr; c.ratio.value = ratio; c.knee.value = 10; c.attack.value = .03; c.release.value = .45; add(ctx.createGain()).gain.value = db(-.6 * -thr * (1 - 1 / ratio)); }
  add(ctx.createGain()).gain.value = db(o.gain ?? 0) / top;
  // the peaks: held by a quick one, and what still gets past it is rounded off, never cut
  const l = add(ctx.createDynamicsCompressor()); l.threshold.value = -5; l.ratio.value = 20; l.knee.value = 3; l.attack.value = .002; l.release.value = .14;
  const R = 4; add(ctx.createGain()).gain.value = db(-.6 * 5 * .95) / R;
  const curve = new Float32Array(4097); for (let i = 0; i < curve.length; i++) { const x = (i / 2048 - 1) * R, a = Math.abs(x), k = .72; curve[i] = a < k ? x : Math.sign(x) * (k + (1 - k) * Math.tanh((a - k) / (1 - k))); }
  const s = add(ctx.createWaveShaper()); s.curve = curve; s.oversample = '2x';
  const out = add(ctx.createGain()); out.gain.value = top; out.connect(to);
  return { input, out, off() { for (const n of nodes) n.disconnect(); } };
}
