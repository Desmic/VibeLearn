// (task ZP1, G-WORDS-1, G-OLDNUMBERS-3 to 5; the whole file) Where the light on Zip's chest is, once: the finger's mark, the tap, the thread to his line, the
// wheel and the leap's guard all read it from the body that is drawn (ZIP_FORM). They used .85 m, the chest of an older, smaller body: his hips now.
import * as T from 'three';
import { ZIP_FORM } from './zip-rig';

/** m above his feet: the ring he wears (1.18 on the v5 body), or the chest of a body that names none */
export const zipChest = () => ZIP_FORM.ring ? ZIP_FORM.ring : ZIP_FORM.chest > .5 ? ZIP_FORM.chest : ZIP_FORM.headTop * .72;
const p = new T.Vector3(), q = new T.Vector3();
/** is (x, y), page pixels, on his chest as the picture shows it? A finger's `least` px round it, and as much as the light itself fills when the lens is close */
export function onZipChest(x: number, y: number, zip: T.Vector3, camera: T.Camera, host: HTMLElement, least: number): boolean {
  p.copy(zip).setY(zip.y + zipChest()); q.copy(p).applyMatrix4(camera.matrixWorldInverse); p.project(camera); if (p.z > 1) return false;
  const r = host.getBoundingClientRect(), light = .2 * (camera as T.PerspectiveCamera).projectionMatrix.elements[5] / Math.max(.3, -q.z) * r.height / 2;
  return Math.hypot(x - r.left - (p.x * .5 + .5) * r.width, y - r.top - (.5 - p.y * .5) * r.height) < Math.max(least, light);
}
