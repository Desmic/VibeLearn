// Draw a mirror's texture only where it is read (task MT1).
//
// A planar mirror renders the whole mirrored view into a texture, but the mirror's own surface reads only the part of that
// texture its corners project to (plus its ripple offsets). `mirrorWindow` finds that part as a pixel rectangle;
// `drawWindow` draws only it: the camera's frustum narrowed to the rectangle by a view offset (so the renderer culls
// everything the mirror cannot show) and the target's viewport and scissor set to the same pixels. Each pixel inside sees
// the same projection as before, so what the mirror shows is unchanged; the pixels outside are never read.
import * as T from 'three';

const P = new T.Vector4();

/** the pixel rectangle [x, y (from the bottom), w, h] of a `size`-square texture that `lookup` (world -> texture uv, with
 *  w) reads for the world points `corners`, widened by `pad` in uv and two texels; null when the whole texture is needed
 *  (a corner behind the mirror's camera) */
export function mirrorWindow(lookup: T.Matrix4, corners: T.Vector3[], size: number, pad: number): [number, number, number, number] | null {
  let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity;
  for (const c of corners) {
    P.set(c.x, c.y, c.z, 1).applyMatrix4(lookup);
    if (P.w <= 1e-6) return null;
    const u = P.x / P.w, v = P.y / P.w;
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
  }
  const x0 = Math.max(0, Math.floor((u0 - pad) * size) - 2), x1 = Math.min(size, Math.ceil((u1 + pad) * size) + 2);
  const y0 = Math.max(0, Math.floor((v0 - pad) * size) - 2), y1 = Math.min(size, Math.ceil((v1 + pad) * size) + 2);
  if (x1 <= x0 || y1 <= y0) return [0, 0, 0, 0];
  return [x0, y0, x1 - x0, y1 - y0];
}

/** draw `scene` from `cam` into the rectangle `win` of `target` only (null: all of it). `project` is called after the view
 *  offset is set (to redo anything that edits the projection, e.g. an oblique near plane); the offset is cleared after. */
export function drawWindow(r: T.WebGLRenderer, scene: T.Scene, cam: T.PerspectiveCamera, target: T.WebGLRenderTarget, win: [number, number, number, number] | null, project: () => void) {
  const W = target.width, H = target.height, prev = r.getRenderTarget();
  if (win && win[2] * win[3] === 0) return;
  if (win) {
    const [x, y, w, h] = win;
    cam.setViewOffset(W, H, x, H - y - h, w, h);
    target.viewport.set(x, y, w, h); target.scissor.set(x, y, w, h); target.scissorTest = true;
  }
  project();
  try { r.setRenderTarget(target); r.clear(); r.render(scene, cam); }
  finally {
    r.setRenderTarget(prev);
    if (win) { cam.clearViewOffset(); target.viewport.set(0, 0, W, H); target.scissor.set(0, 0, W, H); target.scissorTest = false; }
  }
}
