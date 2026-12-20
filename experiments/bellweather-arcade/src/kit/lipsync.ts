// Mouths that move with the words (task LS1). A recorded line's mouth shapes are made ahead of time
// (tools/lipsync.mjs runs Rhubarb Lip Sync over each clip: timed shapes A..H and X) and played back here in step
// with the clip: given a clip and the time into it, the mouth's weights for that instant as a few generic
// numbers that any face maps onto its own shapes (mapMouth). Game-agnostic: no speaker, face or line is named here.
//
// Rhubarb's shapes (its README): A closed (P B M); B slightly open, teeth together (most consonants, EE);
// C open (EH, AE); D wide open (AA); E slightly rounded (AO, ER); F puckered (UW, OW, W); G upper teeth on the
// lower lip (F, V); H tongue up behind the teeth (long L); X rest.

/** the mouth as a few generic weights (0 … 1) a face maps onto its own shapes */
export interface MouthWeights {
  /** the jaw drops, the lips part */
  open: number;
  /** the corners pull out (EE, teeth showing) */
  wide: number;
  /** the lips round and push forward (OO, W) */
  round: number;
  /** the lips pressed together (P, B, M) */
  closed: number;
  /** the upper teeth on the lower lip (F, V) */
  teeth: number;
}
export type MouthKey = keyof MouthWeights;
export const MOUTH_KEYS: readonly MouthKey[] = ['open', 'wide', 'round', 'closed', 'teeth'];
export const mouthRest = (): MouthWeights => ({ open: 0, wide: 0, round: 0, closed: 0, teeth: 0 });

/** each Rhubarb shape as generic weights (a game may pass its own table to createLipsync) */
export const RHUBARB_MOUTHS: Record<string, Partial<MouthWeights>> = {
  A: { closed: 1 },
  B: { open: .14, wide: .45 },
  C: { open: .45, wide: .3 },
  D: { open: .9, wide: .12 },
  E: { open: .32, round: .45 },
  F: { open: .1, round: 1 },
  G: { open: .06, teeth: 1 },
  H: { open: .35, wide: .1 },
  X: {},
};

/** how a track is eased: `lead` s the mouth moves ahead of the sound (lips shape a sound before it is heard);
 *  `blend` s from one shape to the next, `snap` s into a closure (A, G: a P or an F must close fully, or it is lost);
 *  either is at most `fit` of the cue's own length, so even a short closure reaches its shape */
export interface LipsyncOpts { lead?: number; blend?: number; snap?: number; fit?: number; shapes?: Record<string, Partial<MouthWeights>> }
const DEFAULTS = { lead: .04, blend: .08, snap: .035, fit: .7 };
const SNAPS = 'AG';

/** one clip's cues: starts (s) and shape letters, in order */
export interface MouthTrack { at: Float32Array; shape: string }

/** "X0E5B20…" (shape letter, then start in 1/100 s after the previous cue's start) -> a track */
export function parseTrack(packed: string): MouthTrack {
  const at: number[] = [], shape: string[] = []; let t = 0;
  for (const m of packed.matchAll(/([A-Z])(\d+)/g)) { t += +m[2]; at.push(t / 100); shape.push(m[1]); }
  return { at: Float32Array.from(at), shape: shape.join('') };
}

/** the mouth of a track at `t` seconds into its clip, eased between cues (writes into `out`) */
export function mouthAt(track: MouthTrack, t: number, out: MouthWeights = mouthRest(), o: LipsyncOpts = {}): MouthWeights {
  const lead = o.lead ?? DEFAULTS.lead, blend = o.blend ?? DEFAULTS.blend, snap = o.snap ?? DEFAULTS.snap, fit = o.fit ?? DEFAULTS.fit;
  const table = o.shapes ?? RHUBARB_MOUTHS, { at, shape } = track, n = at.length, tt = t + lead;
  // the cue playing now: the last whose start is not after tt
  let lo = 0, hi = n - 1, i = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (at[mid] <= tt) { i = mid; lo = mid + 1; } else hi = mid - 1; }
  const cur = i < 0 ? 'X' : shape[i], prev = i < 1 ? 'X' : shape[i - 1];
  let k = 1;
  if (i >= 0) {
    const len = i + 1 < n ? at[i + 1] - at[i] : Infinity;
    const b = Math.max(1e-3, Math.min(SNAPS.includes(cur) ? snap : blend, len * fit));
    const u = Math.min(1, (tt - at[i]) / b); k = u * u * (3 - 2 * u);
  }
  const A = table[cur] ?? {}, P = table[prev] ?? {};
  for (const key of MOUTH_KEYS) out[key] = (P[key] ?? 0) + ((A[key] ?? 0) - (P[key] ?? 0)) * k;
  return out;
}

/** the mouths file (public/voice/mouths.json): clip key -> packed track */
export interface MouthsFile { v: number; clips: Record<string, string> }

/** a game's mouths: tracks parsed when first asked for */
export function createLipsync(file: MouthsFile | null, o: LipsyncOpts = {}) {
  const raw = file?.clips ?? {}, parsed = new Map<string, MouthTrack>();
  const track = (key: string) => { let tr = parsed.get(key); if (!tr && raw[key]) { tr = parseTrack(raw[key]); parsed.set(key, tr); } return tr ?? null; };
  return {
    /** this clip has mouth shapes */
    has: (key: string) => !!raw[key],
    track,
    /** the mouth `t` s into the clip (null: no shapes for it) */
    at(key: string, t: number, out?: MouthWeights) { const tr = track(key); return tr ? mouthAt(tr, t, out, o) : null; },
    get count() { return Object.keys(raw).length; },
  };
}
export type Lipsync = ReturnType<typeof createLipsync>;

/** how one face's own shapes follow the generic mouth: per face shape, a gain on each generic weight; the shape's
 *  value is the sum, clamped to `range` (default 0 … 1) */
export type MouthMap = Record<string, Partial<Record<MouthKey, number>> & { range?: [number, number] }>;
/** the generic mouth onto a face's shapes (writes into `out`; `amount` scales it all: 0 = the face's own mouth) */
export function mapMouth(w: MouthWeights, map: MouthMap, out: Record<string, number> = {}, amount = 1): Record<string, number> {
  for (const [shape, g] of Object.entries(map)) {
    let v = 0; for (const key of MOUTH_KEYS) v += (g[key] ?? 0) * w[key];
    const [lo, hi] = g.range ?? [0, 1];
    out[shape] = Math.max(lo, Math.min(hi, v)) * amount;
  }
  return out;
}
