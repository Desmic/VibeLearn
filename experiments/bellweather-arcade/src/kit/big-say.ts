import * as T from 'three';
import { HOLO, sparks } from './holo';
import { goldWordTexture } from './peal-bells';

// The Big Say (design 13 Nov, FLAIR-RESEARCH "Recommendations" B; task G): a power move when a cast does something
// big. Its triggers are predicates on what the engine really did (read from the cast's outcome, never luck or a
// timer), at most once per cast, and never twice in a row for the same reason:
//   runaway         the engine finished three or more words by itself (its own word read back in, to the end)
//   wakes-first     a sentence woke what it was said to, on the first cast of that ring
//   beat-favourite  the player called an outcome that was not the engine's favourite, and was right
// What happens (the game's, through a host): time holds for a breath (kit/hitstop.ts), the player's sentence writes
// itself across the sky in gold, one word a beat, the net lights the path the engine took, and one coined word lands
// with a chord. Then play resumes. It never takes input for more than half a second and keeps clear of the prompts
// (the sky band is placed under the top prompt). Low quality: fewer motes, the same idea.

export type BigSayReason = 'runaway' | 'wakes-first' | 'beat-favourite';
export interface BigSayTrigger {
  id: string;
  when: BigSayReason;
  /** stations it may fire at (activity ids) */
  stations: string[];
  /** runaway: how many words the engine must add by itself (its end of sentence counts: it finished) */
  min?: number;
  /** the coined word that lands (locale table key) */
  word: string;
  /** the chord, in semitones over the root (A3) */
  chord: number[];
  /** the hero's optional line (locale table key) */
  line?: string;
  /** seconds after the word is spoken before the sky writing starts (when the camera is on what it did) */
  after?: number;
}
export interface BigSaySpec {
  schema: 'vibelearn.bigsay.v1';
  triggers: BigSayTrigger[];
  /** seconds the game's clock holds (about .15) */
  hold: number;
  /** seconds per word written across the sky, and how long the whole sentence stays */
  beat: number; stay: number;
  text: Record<string, Record<string, string>>;
}
/** what the engine did on one cast (the station's own view of it) */
export interface CastFacts {
  station: string; ring: string[];
  /** every word it added by itself (its end-of-sentence token included) */
  adds: string[]; end: string;
  success: boolean; firstOfRing: boolean;
  /** the call made before this cast, if any, whether it came true, and whether it was not the engine's favourite */
  call: string | null; callRight: boolean; callNotFavourite: boolean;
}

/** which trigger (if any) fires for this cast: the first that holds, skipping the reason that fired last time */
export function bigSayFor(spec: BigSaySpec, c: CastFacts, last: string | null): BigSayTrigger | null {
  for (const t of spec.triggers) {
    if (!t.stations.includes(c.station) || t.when === last) continue;
    const ok = t.when === 'runaway' ? c.adds.length >= (t.min ?? 3) && c.adds[c.adds.length - 1] === c.end
      : t.when === 'wakes-first' ? c.success && c.firstOfRing
        : c.call !== null && c.callRight && c.callNotFavourite;
    if (ok) return t;
  }
  return null;
}

/** the sky writing: the sentence across the sky, the coined word, motes; ticks on real time (it plays through the hold) */
export function buildSkyWriting(scene: T.Scene, o: { camera: T.PerspectiveCamera; motes?: number }) {
  const group = new T.Group(); group.name = 'big-say'; scene.add(group);
  const fx = sparks(scene, o.motes ?? 60, HOLO.made);
  type W = { m: T.Mesh; sx: number; sy: number; d: number; born: number; big: boolean };
  let words: W[] = [], t = 0, until = -1;
  const timers: { at: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => { timers.push({ at: t + s, fn }); };
  const v = new T.Vector3(), up = new T.Vector3();
  /** a point in front of the camera: x, y in screen units (-1..1), `d` metres out */
  const screenAt = (x: number, y: number, d: number) => {
    const c = o.camera, h = Math.tan(c.fov * Math.PI / 360) * d, w = h * c.aspect;
    return v.set(x * w, y * h, -d).applyMatrix4(c.matrixWorld).clone();
  };
  const make = (text: string, height: number, x: number, y: number, d: number, delay: number, big = false) => {
    const { tex, aspect } = goldWordTexture(text);
    const m = new T.Mesh(new T.PlaneGeometry(height * aspect, height), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
    m.renderOrder = 14; group.add(m); const at = screenAt(x, y, d); m.position.copy(at); m.quaternion.copy(o.camera.quaternion);
    words.push({ m, sx: x, sy: y, d, born: t + delay, big });
  };
  const clear = () => { for (const w of words) { group.remove(w.m); w.m.geometry.dispose(); (w.m.material as T.Material).dispose(); } words = []; };
  return {
    get active() { return until > t; },
    /** write `sentence` across the sky (one word a beat), then land `coined` with `onLand` (the chord); `band`: the
     *  screen height (-1..1) of the sentence, kept under the top prompt */
    write(sentence: string[], coined: string, beat: number, stay: number, onWord: (i: number) => void, onLand: () => void, band = .42) {
      clear(); const d = 9, n = sentence.length, H = Math.tan(o.camera.fov * Math.PI / 360) * d, W = H * o.camera.aspect;
      // one line across the sky, as wide as 80% of the screen at most: the words' size comes from the room there is
      const aspects = sentence.map(w => goldWordTexture(w).aspect), gap = .12, total = aspects.reduce((a, b) => a + b, 0) + gap * (n - 1);
      const h = Math.min(.95, 1.6 * W / total);
      let x = -total * h / 2;
      sentence.forEach((w, i) => {
        const cx = x + aspects[i] * h / 2; x += (aspects[i] + gap) * h;
        const sx = cx / W, sy = band + .05 * (1 - (2 * sx) ** 2);
        make(w, h, sx, sy, d, i * beat);
        later(i * beat, () => { onWord(i); fx.burst(screenAt(sx, sy, d), 5, 1.2); });
      });
      const landAt = n * beat + .15, cy = band - Math.max(.2, 2.2 * h / H);
      make(coined, Math.min(1.25, h * 1.6), 0, cy, d, landAt, true);
      later(landAt, () => { onLand(); fx.burst(screenAt(0, cy, d), 26, 2.4); });
      until = t + landAt + stay;
    },
    tick(dt: number) {
      t += dt; fx.tick(dt);
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); }
      if (!words.length) return;
      for (const w of words) {
        const a = t - w.born, fade = T.MathUtils.clamp((until - t) / .6, 0, 1);
        const mat = w.m.material as T.MeshBasicMaterial; mat.opacity = a < 0 ? 0 : Math.min(1, a / .14) * fade;
        const pop = a < 0 ? .3 : a < .18 ? .3 + .85 * (a / .18) : 1.15 - .15 * Math.min(1, (a - .18) * 5);
        w.m.scale.setScalar(w.big ? pop * (1 + .04 * Math.sin(t * 6)) : pop);
        // locked to the screen (the camera may turn to watch the outcome): a drift upward as it lives
        w.m.position.copy(screenAt(w.sx, w.sy + (a > 0 ? Math.min(.04, a * .015) : 0), w.d)); w.m.quaternion.copy(o.camera.quaternion);
      }
      if (t > until) clear();
    },
  };
}
