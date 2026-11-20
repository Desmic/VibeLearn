import * as T from 'three';

// Clip a camera at a plane through its projection (an oblique near plane, after Lengyel 2005, as three's Reflector does):
// a mirror's camera then draws only what is on the mirror's side, with no clipping planes on the renderer. Task J: the
// pool's reflection set renderer.clippingPlanes for its pass, which changed every material's shader program twice a
// frame (~200 program look-ups a frame by the pool on High); a projection changes no program.
// Only the projection's third row changes, so x, y and w (where a point lands in the picture) are as before.

const q = new T.Vector4(), c = new T.Vector4(), pl = new T.Plane();
/** make `camera`'s near plane the world plane `plane` (its normal points to the side kept); `bias` pushes it a little */
export function obliqueNear(camera: T.PerspectiveCamera, plane: T.Plane, bias = 0) {
  camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  pl.copy(plane).applyMatrix4(camera.matrixWorldInverse);
  c.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  const e = camera.projectionMatrix.elements;
  q.x = (Math.sign(c.x) + e[8]) / e[0];
  q.y = (Math.sign(c.y) + e[9]) / e[5];
  q.z = -1;
  q.w = (1 + e[10]) / e[14];
  c.multiplyScalar(2 / c.dot(q));
  e[2] = c.x; e[6] = c.y; e[10] = c.z + 1 - bias; e[14] = c.w;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
