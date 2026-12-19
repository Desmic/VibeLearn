import * as T from 'three';
import { WARDEN_HALL } from './worlds/first-words-portal';
import { WARDEN_COURT } from './worlds/first-words-court-acting';

// The Warden as he comes to the court (task SC1, scene B; painting 41): a tall, narrow, pale figure, about 3 m, cold satin
// white, a calm mask, a few thin straight red lines down him, long open hands, and behind him a vast pale ring of discs,
// each with a red point. Built in code from the same pieces as his hall figure (portal/hall.ts): the lathe cloth, the
// hood and the mask, the long arms; here the mask is bare (no lens-eyes), the hands open, and he acts tired: slow, the
// head bowed, the hands opening as if setting something down. Never sudden. No black, no spires, no purple.

const C = WARDEN_HALL.colors;
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };

export function buildCourtWarden() {
  const W = WARDEN_COURT, s = W.height / 2.9, root = new T.Group(); root.name = 'warden-court';
  const body = new T.Group(); root.add(body);
  // satin: a pale lit cloth with a cool sheen; the red lines straight down his front (the lathe's u = 0 faces +Z)
  const rules = tex(512, 8, c => { c.fillStyle = W.satin; c.fillRect(0, 0, 512, 8); c.fillStyle = C.red; for (let i = 0; i < W.rules; i++) { const u = (i - (W.rules - 1) / 2) * .05, x = ((u + 1) % 1) * 512; c.fillRect(x - 2, 0, 4, 8); } });
  const satin = new T.MeshStandardMaterial({ color: '#ffffff', map: rules, roughness: .32, metalness: .05, emissive: W.satin, emissiveIntensity: .22 });
  const pale = new T.MeshStandardMaterial({ color: W.satin, roughness: .3, metalness: .05, emissive: W.satin, emissiveIntensity: .25 });
  const prof = [[0, 0], [.42, 0], [.4, .3], [.33, 1.1], [.29, 1.75], [.27, 2.12], [.18, 2.27], [.07, 2.32]].map(([r, y]) => new T.Vector2(r * s, y * s));
  const cloth = new T.Mesh(new T.LatheGeometry(prof, 32), satin); body.add(cloth);
  // a long fall of cloth from the shoulders behind (the robe in 41), open at the front
  const mantle = new T.Mesh(new T.CylinderGeometry(.34 * s, .62 * s, 2.15 * s, 24, 1, true, Math.PI * .62, Math.PI * 1.76), new T.MeshStandardMaterial({ color: W.satin, roughness: .38, side: T.DoubleSide, emissive: W.satin, emissiveIntensity: .18 }));
  mantle.position.y = 1.15 * s; body.add(mantle);
  // the head: hood shell, the calm mask, two thin eye-slits, nothing else
  const head = new T.Group(); head.position.set(0, 2.5 * s, .02); body.add(head);
  const shell = new T.Mesh(new T.SphereGeometry(.24 * s, 22, 16), pale); shell.scale.set(1, 1.14, 1.05); head.add(shell);
  const hollow = new T.Mesh(new T.SphereGeometry(.2 * s, 18, 12), new T.MeshLambertMaterial({ color: C.shade })); hollow.position.z = .07 * s; hollow.scale.set(1, 1.05, .6); head.add(hollow);
  const mask = new T.Mesh(new T.SphereGeometry(.15 * s, 22, 16), pale); mask.position.z = .17 * s; mask.scale.set(.85, 1.15, .42); head.add(mask);
  for (const side of [-1, 1]) { const slit = new T.Mesh(new T.BoxGeometry(.05 * s, .006 * s, .01 * s), new T.MeshBasicMaterial({ color: '#6c7484' })); slit.position.set(side * .045 * s, .02 * s, .235 * s); slit.rotation.z = side * -.12; head.add(slit); }
  const line = new T.Mesh(new T.BoxGeometry(.006 * s, .2 * s, .01 * s), new T.MeshBasicMaterial({ color: C.red })); line.position.set(0, -.02 * s, .232 * s); head.add(line);
  // the arms: long, the hands long and open (four fingers), turned up a little
  const arm = (side: number) => {
    const pivot = new T.Group(); pivot.position.set(side * .33 * s, 2.13 * s, .04); body.add(pivot);
    const shoulder = new T.Mesh(new T.SphereGeometry(.09 * s, 12, 8), pale); shoulder.scale.set(1.2, .8, 1); pivot.add(shoulder);
    const up = new T.Mesh(new T.CylinderGeometry(.07 * s, .045 * s, .95 * s, 10), pale); up.position.y = -.47 * s; pivot.add(up);
    const hand = new T.Group(); hand.position.y = -.97 * s; pivot.add(hand);
    const palm = new T.Mesh(new T.BoxGeometry(.13 * s, .12 * s, .03 * s), pale); palm.position.y = -.04 * s; hand.add(palm);
    for (let f = 0; f < 4; f++) { const g = new T.Mesh(new T.BoxGeometry(.024 * s, .26 * s, .024 * s), pale); g.position.set((f - 1.5) * .032 * s, -.21 * s, 0); g.rotation.z = (f - 1.5) * .07; hand.add(g); }
    return { pivot, hand };
  };
  const L = arm(-1), R = arm(1);
  // the ring behind him: a vast pale band of discs, each with a red point, turning very slowly
  const ring = new T.Group(); ring.position.set(0, W.ring.y * s, -W.ring.back); root.add(ring);
  const discMat = new T.MeshStandardMaterial({ color: W.disc, roughness: .5, emissive: W.disc, emissiveIntensity: .45, side: T.DoubleSide });
  const dotMat = new T.MeshBasicMaterial({ color: new T.Color(C.red).multiplyScalar(1.6), toneMapped: false });
  const band = new T.Mesh(new T.TorusGeometry(W.ring.r, .03, 6, 96), new T.MeshStandardMaterial({ color: W.disc, emissive: W.disc, emissiveIntensity: .6 })); ring.add(band);
  const inner = new T.Mesh(new T.TorusGeometry(W.ring.r * .82, .015, 6, 96), band.material); ring.add(inner);
  for (let i = 0; i < W.ring.discs; i++) {
    const a = i / W.ring.discs * Math.PI * 2, d = new T.Mesh(new T.CircleGeometry(W.ring.disc * (i % 3 ? 1 : 1.35), 24), discMat);
    d.position.set(Math.cos(a) * W.ring.r, Math.sin(a) * W.ring.r, 0); ring.add(d);
    const dot = new T.Mesh(new T.CircleGeometry(W.ring.disc * .18, 12), dotMat); dot.position.copy(d.position).setZ(.01); ring.add(dot);
  }
  root.traverse(c => { (c as T.Mesh).castShadow = false; });
  /** where the voices go: his open hands' middle, in front of his chest */
  const heart = new T.Object3D(); heart.position.set(0, 1.55 * s, .3 * s); body.add(heart);
  let t = 0, open = 0, bow = 0, openTo = 0, bowTo = .35;
  const pose = () => {
    // hands: folded at the waist (0) … held out low and open, palms up, as if setting something down (1)
    L.pivot.rotation.set(-.15 - .55 * open, 0, -.18 - .38 * open); R.pivot.rotation.set(-.15 - .55 * open, 0, .18 + .38 * open);
    L.hand.rotation.set(-.9 * open, 0, 0); R.hand.rotation.set(-.9 * open, 0, 0);
    head.rotation.set(.12 + .38 * bow, 0, 0); body.rotation.x = .05 * bow;
  };
  pose();
  return {
    root, heart, ring,
    /** his hands open (0 … 1) and his head bows (0 … 1), slowly */
    act(o: number, b: number) { openTo = o; bowTo = b; },
    tick(dt: number) {
      t += dt; const k = 1 - Math.exp(-dt * W.slow); open += (openTo - open) * k; bow += (bowTo - bow) * k; pose();
      body.position.y = Math.sin(t * .9) * .03; ring.rotation.z += dt * .03;
      cloth.scale.set(1 + Math.sin(t * 1.3) * .005, 1, 1 + Math.cos(t * 1.1) * .005);
    },
  };
}
export type CourtWarden = ReturnType<typeof buildCourtWarden>;
