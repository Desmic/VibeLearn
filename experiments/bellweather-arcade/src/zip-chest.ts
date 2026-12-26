// (task ZP1, G-WORDS-1, G-OLDNUMBERS-3 to 5; the whole file) Where the light on Zip's chest is, once: the finger's mark, the tap, the thread to his line, the
// wheel and the leap's guard all read it from the body that is drawn (ZIP_FORM). They used .85 m, the chest of an older, smaller body: his hips now.
import * as T from 'three';
import { ZIP_FORM } from './zip-rig';

const p = new T.Vector3(), q = new T.Vector3(), g = new T.Vector3();
/** (task ZP1, G-WORDS-1) how far his pose has carried the ring from where it is as he stands, as he sits or crouches: nothing for a breath or a step (6 cm), so what hangs on it keeps still */
const gone = () => { if (!ZIP_FORM.ringGone) return g.set(0, 0, 0); const l = ZIP_FORM.ringGone(g).length(); return g.multiplyScalar(l > .06 ? 1 - .06 / l : 0); };
/** m above his feet: the ring he wears (1.18 on the v5 body), or the chest of a body that names none */
export const zipChest = () => ZIP_FORM.ring ? ZIP_FORM.ring + gone().y : ZIP_FORM.chest > .5 ? ZIP_FORM.chest : ZIP_FORM.headTop * .72;
/** (task ZP1, G-WORDS-1) the light on his chest, in the world, for him standing at `zip`: it goes with his chest as he sits or crouches */
export const zipChestAt = (out: T.Vector3, zip: T.Vector3) => { const h = zipChest(); return out.set(zip.x + g.x, zip.y + h, zip.z + g.z); };
/** is (x, y), page pixels, on his chest as the picture shows it? A finger's `least` px round it, and as much as the light itself fills when the lens is close */
export function onZipChest(x: number, y: number, zip: T.Vector3, camera: T.Camera, host: HTMLElement, least: number): boolean {
  zipChestAt(p, zip); q.copy(p).applyMatrix4(camera.matrixWorldInverse); p.project(camera); if (p.z > 1) return false;
  const r = host.getBoundingClientRect(), light = .2 * (camera as T.PerspectiveCamera).projectionMatrix.elements[5] / Math.max(.3, -q.z) * r.height / 2;
  return Math.hypot(x - r.left - (p.x * .5 + .5) * r.width, y - r.top - (.5 - p.y * .5) * r.height) < Math.max(least, light);
}
