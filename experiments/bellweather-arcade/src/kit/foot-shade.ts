// The soft dark under somebody's feet, for one who walks (task CT1; TS4-R17, MF2-D3). The shadow map is drawn once, so whoever
// moves leaves their own shadow behind. Put it on the figure's root: it goes where they go. With `from` it is only there once they
// are away from that place, where the drawn shadow already lies under them.
// The material is given as a list of one on purpose. What stands under a fading figure is taken into its fade (occluders.ts), which
// sets the opacity back to 1 and writes over the alpha: a faint disc came out solid. A list is left alone there; when the figure
// is taken out of the picture whole, this goes with it.
import * as T from 'three';

export interface FootShade { radius?: number; dark?: number; color?: string; from?: T.Vector3 }
export const FOOT_SHADE = 'foot-shade';

let geo: T.BufferGeometry | undefined, soft: T.Texture | undefined;
const mats = new Map<string, T.MeshBasicMaterial>(), at = new T.Vector3();
function picture() {
  if (soft) return soft; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [k, a] of [[0, 1], [.35, .86], [.7, .32], [1, 0]]) r.addColorStop(k, `rgba(255,255,255,${a})`);
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return soft = new T.CanvasTexture(c);
}
export function footShade(o: FootShade = {}): T.Mesh {
  if (!geo) { geo = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); geo.clearGroups(); geo.addGroup(0, Infinity, 0); }
  const color = o.color ?? '#3a3358', dark = o.dark ?? .42, make = () => new T.MeshBasicMaterial({ color, map: picture(), transparent: true, opacity: dark, depthWrite: false });
  let m = o.from ? make() : mats.get(color + dark); if (!m) mats.set(color + dark, m = make());
  const d = new T.Mesh(geo, [m]); d.name = FOOT_SHADE; d.scale.setScalar(o.radius ?? .42); d.position.y = .015; d.renderOrder = 2; d.castShadow = false;
  if (o.from) { const home = o.from.clone(), mine = m; d.onBeforeRender = () => { d.getWorldPosition(at); mine.opacity = dark * T.MathUtils.smoothstep(Math.hypot(at.x - home.x, at.z - home.z), .12, .5); }; }
  return d;
}
