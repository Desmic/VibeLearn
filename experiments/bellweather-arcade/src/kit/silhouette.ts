import * as T from 'three';

// A figure seen as a dark shape against a lit window (any world's villain glimpsed in a ship's eye, a stranger in a
// doorway): head, a tall collar and shoulders, cut out of a glow, with two pin-points of light for eyes. Drawn once to a
// small canvas; shown as a sprite that faces the camera, faded in and out with `set(k)`. Original design.

export interface SilhouetteOpts {
  /** the window's light (behind the figure) and the figure's eyes */
  glow?: string; eyes?: string;
  /** the shape's height in world units */
  size?: number;
  /** drawn over whatever is in front of it (default; false: hidden behind things like anything else) */
  overlay?: boolean;
}

export function buildSilhouette(o: SilhouetteOpts = {}) {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d')!;
  // the lit window: a soft round glow
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, o.glow ?? '#f4e6ff'); g.addColorStop(.62, o.glow ?? '#f4e6ff'); g.addColorStop(1, 'rgba(200,155,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); c.fill();
  // the figure: shoulders, a high collar, a narrow head with a swept crest
  c.fillStyle = '#140c22';
  c.beginPath();
  c.moveTo(S * .1, S); c.quadraticCurveTo(S * .14, S * .7, S * .32, S * .64);   // left shoulder
  c.lineTo(S * .36, S * .5); c.lineTo(S * .41, S * .62);                          // left collar spike
  c.quadraticCurveTo(S * .41, S * .36, S * .5, S * .2);                           // head, left
  c.lineTo(S * .55, S * .12); c.lineTo(S * .56, S * .25);                         // the crest
  c.quadraticCurveTo(S * .6, S * .38, S * .59, S * .62);                          // head, right
  c.lineTo(S * .64, S * .5); c.lineTo(S * .68, S * .64);                          // right collar spike
  c.quadraticCurveTo(S * .86, S * .7, S * .9, S);                                 // right shoulder
  c.closePath(); c.fill();
  // two pin-points of light
  c.fillStyle = o.eyes ?? '#c89bff';
  for (const x of [.465, .535]) { c.beginPath(); c.ellipse(S * x, S * .42, S * .022, S * .011, x < .5 ? .25 : -.25, 0, Math.PI * 2); c.fill(); }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  // (drawn over what it sits in: it is the lit window's own picture, and the window is behind it)
  const mat = new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: o.overlay === false });
  const sprite = new T.Sprite(mat); sprite.scale.setScalar(o.size ?? .6); sprite.visible = false; sprite.name = 'silhouette';
  return {
    sprite,
    /** how much it shows (0 … 1) */
    set(k: number) { mat.opacity = k; sprite.visible = k > .01; },
  };
}
