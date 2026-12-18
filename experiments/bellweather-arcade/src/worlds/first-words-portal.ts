// (task W1, Desmic 14 Dec: "also let warden use portals to jump worlds") The Warden's ring, his hall seen through it, and
// the attack restaged around it, behind `?portal=1` (the switch reads every `portal` value: the test entry already carries
// `portal=crafted` for the court's crafted arch). Data only: the ring is kit/portal.ts, the hall src/portal/hall.ts, the
// staging src/portal/warden-portal.ts. Nothing here is said aloud: the scene keeps the attack's lines, word for word.
import type { PortalLook } from '../kit/portal';

/** the switch: on when any `portal` value in the address is 1 */
export const portalOn = (search = location.search) => new URLSearchParams(search).getAll('portal').includes('1');

/** his ring is made of the Blank (world bible 1: the one unpainted, flat matter: circle, square and line, perfect edges,
 *  red signal rules); where it cuts the town, the said matter round it frays to lattice. (The town's own doors, later,
 *  are hard light: another look of the same kit piece.) */
export const WARDEN_RING_LOOK: PortalLook = {
  rim: { color: '#eef1f5', width: .16, rule: '#e1263f', ruleWidth: .14, marks: 28, markSize: .085, markColor: '#eef1f5', spin: .015 },
  back: '#eef1f5',
  edge: { color: '#5e9c96', width: .75, cell: .12, chips: .35, chip: '#e2c7b4' },
  seam: { color: '#2f716b', length: 3.0, width: 1.0, cell: .1, core: '#eef1f5' },
  vignette: .18,
};

/** where his ring opens: inside the outlook rail under his Eye, beside Mira, facing the court (and a little to the right of
 *  Zip where the camera comes back to him, so the seam it leaves is in view) (ground point x z; centre `up` m above the
 *  ground; `face`: the way its open side looks, x z); radius (m); the render target's side per tier (px) and whether a
 *  tier shows a still taken as it opens */
export const WARDEN_RING = {
  at: [6.7, -10.77] as [number, number], up: 1.72, face: [-.54, .84] as [number, number], radius: 1.55,
  size: { high: 640, medium: 448, low: 256 } as Record<string, number>,
  still: { high: false, medium: false, low: false } as Record<string, boolean>,   // (a still froze the hall as the ring opened: he and Mira never showed in it)
};

/** the hall in the Spire (world bible 5, concept prompt 16): built by authoring/portal/build_warden_hall.py; the ring's
 *  far side stands `anchorZ` m from the hall's middle toward the wall opposite the window, at the ring's own height, so
 *  the court's ground meets the hall's floor. The chant printed in every bay; the colours of the Blank and its light. */
export const WARDEN_HALL = {
  anchorZ: 13.5,
  chant: 'Hush.',
  colors: { blank: '#eef1f5', shade: '#9aa6b8', red: '#e1263f', light: '#f4f7fb', ground: '#8d98ab', fog: '#cdd4df', chant: '#8f9bb0' },
  jars: { warm: ['#ffbf66', '#f2a08a', '#ff8f6b', '#ffd59a'], size: [.15, .34] as [number, number], brightest: 2.2 },
  /** the window's sky: the town far away at dusk */
  sky: { top: '#5b4a8e', mid: '#e2a89a', low: '#ffbf66', isles: '#2c2350', lights: '#ffd59a' },
  fog: [26, 95] as [number, number],
};

/** the Warden himself in his hall (world bible 4): 2.9 m, the Blank, hovering 10 cm, slumped, a calm mask, lens-eyes */
export const WARDEN_FIGURE = { height: 2.9, hover: .1, eyes: 48, rules: 5, tilt: .14 };

/** the restaged moment, in seconds after Mira's "go" (she has traded herself; the town's voices go home):
 *  saved: the people the shield saved get their voices back (the shot from behind her, over the court's heads);
 *  open: the ring opens beside her (a line, then the ring); warden: he comes to the threshold inside, a hand out;
 *  turn: she turns from Zip and walks (m/s) to the ring's front, waits there for his hand, then goes through;
 *  "Reach for Mira" is on offer from the ring's opening until she steps through;
 *  inside: she goes `inside` m into the hall with him, stops and looks back for `look` s; close: the ring shuts (s);
 *  seam: the shot holds on the seam (s), then the film goes on at `resume` (the Warden's "Thinking, I allow…", the bolt);
 *  lift: the Eye draws back this many metres up while the ring is open (he is not in it), and comes down as it shuts */
export const WARDEN_EXIT = {
  saved: 2.8, open: { at: 2.2, secs: 1.9 }, warden: { at: 2.8, secs: 2.2, reach: .9 },
  turn: 1.4, walk: .75, inside: 2.4, insideSpeed: .9, look: 2.2, close: 1.6, seam: 1.4, resume: 6.6, lift: 2.6,
  /** the shots (ids are the film's camera cuts): offsets from the ring in its own frame, [side, height, out] (m);
   *  saved: from behind Mira over the edge toward the town's people */
  shots: {
    saved: { id: 20, offs: [[.9, 2.6, -2.4], [-.9, 2.4, -2.2], [0, 3.0, -1.6]] as [number, number, number][], rate: 2.5 },   // [side, height, toward the heads] from Mira
    ring: { id: 21, offs: [[-.85, 1.68, 4.65], [-1.15, 1.8, 4.8], [.2, 2.2, 5.0]] as [number, number, number][], rate: 2 },
    through: { id: 22, offs: [[-.42, 1.6, 3.9], [-.72, 1.6, 4.2], [-.2, 1.6, 4.6]] as [number, number, number][], rate: 2.5 },
  },
};
