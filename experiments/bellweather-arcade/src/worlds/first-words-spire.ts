import * as T from 'three';
import type { FarNetOpts } from '../kit/far-net';

// The old tower on the horizon; the town calls it the listening tower. (In the old game a ship took Mira here; now she goes
// with the Warden by her own act.) It stands beyond the isles, the way the route goes, a little off it. (task SL1)
// Zip's own net is a few dozen lights; this one is thousands.
// Its foot is down in the cloud sea, its crown above the highest isle.
// (task H1: moved from (-190, -140, 560) so the garden arch frames it on the way back into the garden with Blossom Isle
// and the moon: 12° left of the arch's axis, its crown about 25° up from there, so a phone held upright holds it too)
export const SPIRE: FarNetOpts = {
  at: new T.Vector3(-128, -190, 600),
  height: 470,
  // a waist low down, a long slow swell, and a crown that opens like a flower
  radius: f => 1.45 * (11 + 9 * Math.sin(f * Math.PI * .85) * (1 - f * .7) + 52 * Math.pow(f, 6)),   // (task K: x1.45, a vaster crown)
  seed: 11,
  size: 1.9,
  lattice: '#2b2757', glow: '#e4d4ff', spark: '#ffe2a0',
  haze: .3, hazeColor: '#a7c0dc',
  // (task K) its skin: at the arch in the morning the dots and hair-thin links alone read as a pale smudge in
  // the haze (and the painted filter smoothed them away); links a few pixels wide, a veil, and a rim of the sun give it a dark silhouette,
  // with light climbing its links
  skin: { width: .6, minPx: 3, alpha: .95, fill: .24, foot: .65, rim: 1.4, pulse: 2.4 },
};
