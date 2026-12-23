// Walk the world once a frame, and rebuild only what moved (task MT1).
//
// three.js rebuilds every object's local and world matrix in every `renderer.render(scene, …)` call: once for each pass that
// draws the world (a reflection, the colour pass, a late layer …), and for every object whether it moved or not (the scene's
// own `updateMatrix` forces its whole tree). `walkWorld` gives the same matrices with one walk a frame that recomposes an
// object only when its position, rotation or scale changed, and multiplies a world matrix only when its local matrix or a
// parent's world matrix changed. `drawFrame` runs a frame's passes with that one walk and the renderer's own walks off.
//
// Same result as three's walk (forced from the scene): an object is redone when
//   - matrixAutoUpdate: its position, quaternion or scale differ from the last walk (three overwrites `matrix` from them),
//     or it was recomposed since (updateMatrix, e.g. by getWorldPosition) to a different matrix (a `matrix` written by hand
//     without updateMatrix is not seen: three's walk would overwrite it anyway);
//   - !matrixAutoUpdate: its `matrix` differs from the last walk;
//   - it has a pivot (recomposed every walk, as three does);
//   - it was re-parented, or its parent's world matrix changed this walk;
//   - it is drawn and may write its own world matrix before it is drawn (a custom onBeforeRender: only it is redone), or it
//     keeps its own (matrixWorldAutoUpdate false: its children follow it every walk);
//   - its class has its own updateMatrixWorld (cameras, skinned meshes …): that subtree is handed to three, forced, as before.
import * as T from 'three';

// what the last walk saw of an object, kept on the object (a WeakMap lookup per object cost more than the rest of the check):
// [0..9] position, quaternion, scale; [10..25] its local matrix
type Walked = T.Object3D & { __walkV?: Float64Array; __walkP?: T.Object3D | null };
const BASE_UPDATE = T.Object3D.prototype.updateMatrixWorld, BASE_BEFORE = T.Object3D.prototype.onBeforeRender;

/** objects whose world matrix was rebuilt in the last walk, and how many were looked at (probes) */
export const walkStats = { seen: 0, redone: 0 };

function walk(o: Walked, parentMoved: boolean) {
  walkStats.seen++;
  if (o.updateMatrixWorld !== BASE_UPDATE) { o.updateMatrixWorld(true); walkStats.redone++; return; }
  let v = o.__walkV, moved = parentMoved;
  if (!v) { v = o.__walkV = new Float64Array(26); v[0] = NaN; moved = true; }
  if (o.__walkP !== o.parent) { o.__walkP = o.parent; moved = true; }
  const e = o.matrix.elements;
  if (o.matrixAutoUpdate) {
    const p = o.position, q = o.quaternion, s = o.scale;
    // matrixWorldNeedsUpdate is set by every updateMatrix: set, the local matrix may have been recomposed since the last walk
    // (getWorldPosition does it, also for an object that stood elsewhere a moment), so it is compared too; usually it was
    // recomposed to the same values. It does not tell the whole of it: three's own updateWorldMatrix and updateMatrixWorld clear
    // it once they have recomposed, and a body asked where its hand is in the middle of posing kept that half-made pose when
    // the finished one was last frame's again. So a bone's is compared always (every object's: a third more time for the walk)
    // (task MF2, MF2-D5)
    let same = true;
    if (o.matrixWorldNeedsUpdate || (o as unknown as T.Bone).isBone) for (let i = 0; i < 16; i++) if (v[10 + i] !== e[i]) { same = false; break; }
    if (!same || (o as { pivot?: unknown }).pivot || v[0] !== p.x || v[1] !== p.y || v[2] !== p.z || v[3] !== q.x || v[4] !== q.y || v[5] !== q.z || v[6] !== q.w || v[7] !== s.x || v[8] !== s.y || v[9] !== s.z) {
      v[0] = p.x; v[1] = p.y; v[2] = p.z; v[3] = q.x; v[4] = q.y; v[5] = q.z; v[6] = q.w; v[7] = s.x; v[8] = s.y; v[9] = s.z;
      o.updateMatrix(); moved = true;
      for (let i = 0; i < 16; i++) v[10 + i] = e[i];
    }
  } else {
    for (let i = 0; i < 16; i++) if (v[10 + i] !== e[i]) { for (let j = 0; j < 16; j++) v[10 + j] = e[j]; moved = true; break; }
  }
  // a drawn thing with its own onBeforeRender may write its world matrix before it is drawn (three's walk puts it back
  // every frame): its own is redone each walk, its children only follow a real change (a scene's hook draws nothing)
  const own = !moved && o.onBeforeRender !== BASE_BEFORE && ((o as T.Mesh).isMesh || (o as T.Points).isPoints || (o as T.Line).isLine || (o as T.Sprite).isSprite);
  if (moved || own) {
    if (o.matrixWorldAutoUpdate) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); }
    walkStats.redone++;
  }
  o.matrixWorldNeedsUpdate = false;
  if (!o.matrixWorldAutoUpdate) moved = true;
  const c = o.children;
  for (let i = 0, n = c.length; i < n; i++) walk(c[i], moved);
}

/** bring every world matrix under `root` up to date (as root.updateMatrixWorld(true) would), redoing only what moved */
export function walkWorld(root: T.Object3D) { walkStats.seen = walkStats.redone = 0; walk(root, false); }

/** run one frame's drawing (`draw`: every pass) with one walk of `scene` first and the renderer's own walks off */
export function drawFrame(scene: T.Scene, draw: () => void) {
  walkWorld(scene);
  const was = scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate = false;
  try { draw(); } finally { scene.matrixWorldAutoUpdate = was; }
}
