import * as T from 'three';

// Which copy of a figure to draw (task TQ1): chosen by how many pixels tall it stands in the picture, never by the name of the screen or of
// the quality tier. A zoom brings the nearer copy, a dense phone screen is counted, and the same figure at the same size wears the same copy
// everywhere. The nearer copy comes the moment it is needed; a lighter one is put on only once the figure is well under the size, so neither a
// step back and forth nor the picture's own resolution changing while playing makes it flicker between two. Game-agnostic: names and sizes are the caller's.

/** one copy: worn while the figure stands under `under` pixels tall (the last one: whatever the size) */
export interface CopyStep { copy: string; under: number }
/** `steps` from the lightest copy to the best. `margin`: a lighter copy is put on only at its size divided by this */
export interface CopyRule { steps: CopyStep[]; margin: number }

/** the copy to wear at `tall` pixels, given the one worn now (null: none yet) */
export function copyBySize(tall: number, worn: string | null, rule: CopyRule): string {
  const S = rule.steps, last = S.length - 1, at = (k: number) => { for (let i = 0; i < last; i++) if (tall < S[i].under / k) return i; return last; };
  const plain = at(1), now = worn === null ? -1 : S.findIndex(s => s.copy === worn);
  if (now < 0 || plain >= now) return S[plain].copy;   // nothing worn yet, the same, or a nearer one: at once
  return S[Math.min(now, at(rule.margin))].copy;       // lighter: only past the margin
}

/** how many pixels tall something `metres` high stands, `away` m from the lens, in a picture `high` pixels high. The lens's zoom is in its projection */
export const pixelsTall = (metres: number, away: number, camera: T.Camera, high: number) => metres / Math.max(.05, away) * camera.projectionMatrix.elements[5] * high / 2;

/** what looks at the figures: the game's own camera and its picture's height. Mirrors, portals and shadow maps draw the copy already worn */
export interface Looker { camera: T.Camera | null; high: () => number }

/** A figure's copies, side by side under one node; the right one is shown just before each picture is drawn (three asks a node that says `isLOD`
 *  before it looks at its children, so a cut to a close shot has the good copy in its first frame). A copy whose programs are still being
 *  built (its meshes are on a layer the camera does not see) is not put on: the one worn stays. */
export class WornCopies extends T.Object3D {
  readonly isLOD = true; autoUpdate = true;
  worn: string | null = null; tall = 0;
  /** hold one copy whatever the size (probes); null: by size */
  hold: string | null = null;
  /** told of each change: from, to, pixels tall */
  onChange: ((from: string | null, to: string, tall: number) => void) | null = null;
  private copies = new Map<string, T.Object3D>();
  constructor(private rule: CopyRule, private metres: number, private looker: Looker) { super(); this.name = 'copies'; }
  set(copy: string, body: T.Object3D) { body.visible = this.copies.size === 0; if (body.visible) this.worn = copy; this.copies.set(copy, body); this.add(body); }
  get(copy: string) { return this.copies.get(copy); }
  private canWear(copy: string, camera: T.Camera) { const b = this.copies.get(copy); if (!b) return false; let ok = true; b.traverse(o => { if ((o as T.Mesh).isMesh && !o.layers.test(camera.layers)) ok = false; }); return ok; }
  update(camera: T.Camera) {
    if (this.looker.camera !== camera || this.copies.size < 2) return;
    const e = this.matrixWorld.elements, c = camera.matrixWorld.elements, up = Math.hypot(e[4], e[5], e[6]), tall = this.metres * up, mid = tall / 2;
    // from the middle of the figure; within arm's reach the nearest part counts, not the middle
    const away = Math.max(.05, Math.hypot(e[12] - c[12], e[13] + mid - c[13], e[14] - c[14]) - .3);
    this.tall = pixelsTall(tall, away, camera, this.looker.high());
    const S = this.rule.steps; let want = this.hold ?? copyBySize(this.tall, this.worn, this.rule);
    // (one not in yet, or not ready to be drawn: the next better one that is)
    for (let i = S.findIndex(s => s.copy === want); i >= 0 && i < S.length && !this.canWear(want, camera); i++) if (S[i + 1]) want = S[i + 1].copy;
    if (want === this.worn || !this.canWear(want, camera)) return;
    const was = this.worn; for (const [k, b] of this.copies) b.visible = k === want; this.worn = want; this.onChange?.(was, want, this.tall);
  }
}
