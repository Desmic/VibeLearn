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
  /** two tall ear vanes on the head (none by default); the figure's left one bent by `bend` radians at `at` of its length */
  ears?: { bend?: number; at?: number };
}

/** the figure: shoulders, a high collar, a narrow head with a swept crest; two pin-points of light for eyes (none: seen
 *  from behind) */
function figure(c: CanvasRenderingContext2D, S: number, eyes: string | null, ears?: SilhouetteOpts['ears'], facing = false) {
  c.fillStyle = '#140c22';
  if (ears) {
    // the vanes rise from either side of the crown; seen from behind the figure's left is on our left, facing us on our right
    const L = S * .25, w = S * .05, k = ears.at ?? .6, bend = ears.bend ?? 0;
    c.strokeStyle = '#140c22'; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const side of [-1, 1]) {
      const bent = facing ? side > 0 : side < 0, x0 = S * (.53 + side * .06), y0 = S * .27, a = side * .3;   // tilted outward, a V
      const x1 = x0 + Math.sin(a) * L * (bent ? k : 1), y1 = y0 - Math.cos(a) * L * (bent ? k : 1);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
      if (bent) { const b = a + side * bend; c.lineTo(x1 + Math.sin(b) * L * (1 - k), y1 - Math.cos(b) * L * (1 - k)); }
      c.stroke();
    }
  }
  c.beginPath();
  c.moveTo(S * .1, S); c.quadraticCurveTo(S * .14, S * .7, S * .32, S * .64);   // left shoulder
  c.lineTo(S * .36, S * .5); c.lineTo(S * .41, S * .62);                          // left collar spike
  c.quadraticCurveTo(S * .41, S * .36, S * .5, S * .2);                           // head, left
  if (ears) c.quadraticCurveTo(S * .53, S * .15, S * .56, S * .22);              // a round crown under the ears
  else { c.lineTo(S * .55, S * .12); c.lineTo(S * .56, S * .25); }                // the crest
  c.quadraticCurveTo(S * .6, S * .38, S * .59, S * .62);                          // head, right
  c.lineTo(S * .64, S * .5); c.lineTo(S * .68, S * .64);                          // right collar spike
  c.quadraticCurveTo(S * .86, S * .7, S * .9, S);                                 // right shoulder
  c.closePath(); c.fill();
  if (!eyes) return;
  c.fillStyle = eyes;
  for (const x of [.465, .535]) { c.beginPath(); c.ellipse(S * x, S * .42, S * .022, S * .011, x < .5 ? .25 : -.25, 0, Math.PI * 2); c.fill(); }
}

export function buildSilhouette(o: SilhouetteOpts = {}) {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d')!;
  // the lit window: a soft round glow
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, o.glow ?? '#f4e6ff'); g.addColorStop(.62, o.glow ?? '#f4e6ff'); g.addColorStop(1, 'rgba(200,155,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); c.fill();
  figure(c, S, o.eyes ?? '#c89bff');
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

/** A figure in a lit window that can turn round: from behind (a dark shape, no eyes) to facing whoever watches (its eyes
 *  lit). The window (a soft round glow) and the figure are two camera-facing sprites, so the turn is the figure's width
 *  closing to an edge and opening again the other way round, while the window stays still. `set(k)` shows it all,
 *  `turn(k)` turns it (0 its back to us … 1 facing us), `glow(k)` brightens the window (a light arriving). */
export function buildWindowFigure(o: SilhouetteOpts & { /** the window's size against the figure's (default 1.5) */ window?: number } = {}) {
  const S = 128, size = o.size ?? .6;
  const canvasTex = (draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; draw(cv.getContext('2d')!); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  const lit = canvasTex(c => {
    const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, o.glow ?? '#f4e6ff'); g.addColorStop(.55, o.glow ?? '#f4e6ff'); g.addColorStop(1, 'rgba(200,155,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); c.fill();
  });
  // (facing us, the eyes are bigger and glow: far off and small, they are what says he has turned)
  const front = canvasTex(c => {
    figure(c, S, null, o.ears, true); c.fillStyle = o.eyes ?? '#c89bff'; c.shadowColor = o.eyes ?? '#c89bff'; c.shadowBlur = 8;
    for (const x of [.462, .538]) { c.beginPath(); c.ellipse(S * x, S * .42, S * .036, S * .017, x < .5 ? .25 : -.25, 0, Math.PI * 2); c.fill(); }
  }), back = canvasTex(c => figure(c, S, null, o.ears));
  const depthTest = o.overlay === false;
  const winMat = new T.SpriteMaterial({ map: lit, transparent: true, opacity: 0, depthWrite: false, depthTest, fog: false });
  const figMat = new T.SpriteMaterial({ map: back, transparent: true, opacity: 0, depthWrite: false, depthTest, fog: false });
  const root = new T.Group(); root.name = 'window-figure'; root.visible = false;
  const win = new T.Sprite(winMat); win.scale.setScalar(size * (o.window ?? 1.5)); root.add(win);
  const fig = new T.Sprite(figMat); fig.scale.setScalar(size); fig.position.y = -size * .08; root.add(fig);
  win.renderOrder = 11; fig.renderOrder = 12;
  let shown = 0, glowK = 0;
  const paint = () => { winMat.opacity = shown * (.8 + .2 * glowK); winMat.color.setScalar(1 + .6 * glowK); figMat.opacity = shown; root.visible = shown > .01; };
  return {
    root,
    set(k: number) { shown = k; paint(); },
    glow(k: number) { glowK = k; paint(); },
    turn(k: number) {
      const a = Math.min(1, Math.max(0, k)), w = Math.abs(Math.cos(a * Math.PI));
      fig.scale.x = size * Math.max(.06, w); const m = a < .5 ? back : front; if (figMat.map !== m) { figMat.map = m; figMat.needsUpdate = true; }
    },
  };
}
