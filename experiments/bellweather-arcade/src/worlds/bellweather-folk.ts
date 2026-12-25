// Where Bellweather's townsfolk stand and stroll (painted-life.ts places them; what they say is bellweather-lines.ts).
// Data, so a content check can keep them off the walks the player takes (first-words-opening.ts FOLK_WALKS, task K4: a
// bystander idling on a walk ends up between the follow camera and Zip, filling the frame).
// stand: seed (their look), at [x, z], face (heading), base (Idle / Talk), key (their lines and voice)
// stroll: seed, a and b [x, z] (they walk to and fro between them), speed (m/s), u (where on the walk they start), key
export interface FolkSpot { key: string; seed: number; at: [number, number]; face: number; base: 'Idle' | 'Talk' }
export interface FolkStroll { key: string; seed: number; a: [number, number]; b: [number, number]; speed: number; u: number }

export const TOWN_FOLK: { stand: FolkSpot[]; stroll: FolkStroll[] } = {
  stand: [
    // two neighbours talking by the outlook; one taking in the view. (They stood in the one gap of the walkway along the
    // west rail until 11 Oct, turning it into a dead end: run 19 got out only with "Return to arrival". Now on the open
    // terrace; reachprobe checks townsfolk never close a way.) (close together: 1.1 m apart left a V between them that
    // Zip walked into and the camera squeezed over his head, looking straight down: run 22, step 13)
    // (10 Dec, review A quick win 2: at 0.75 m their hands passed through each other; 1.02 m apart now (the east one where it
    // was; a test spot east of them stays walkable). The gap between them, 0.3 m, is narrower than Zip, so facade.ts sealPockets fills it as one solid.)
    { key: 'chatA', seed: 3, at: [-1.8, -10.9], face: -Math.PI / 2 + .3, base: 'Talk' },
    { key: 'chatB', seed: 8, at: [-0.78, -10.85], face: Math.PI / 2 - .2, base: 'Talk' },
    // taking in the view from the alcove by the east wall, out of every way through (until run 26 in the nook between
    // Mira, the big tree and the wall: sealed as one when the town's pockets were, her word could only be heard from 2.3 m)
    { key: 'view', seed: 14, at: [7.3, -7.0], face: 0, base: 'Idle' },
    // someone waiting under the arrival canopy, and a figure reading near the bench
    { key: 'canopy', seed: 21, at: [-6.8, 6.4], face: .9, base: 'Idle' },
    { key: 'reader', seed: 27, at: [6.9, 1.2], face: -1.9, base: 'Idle' },
  ],
  // strollers keep to open ground away from the route; they pause to greet
  stroll: [
    { key: 'stroll1', seed: 33, a: [-5.5, 3.21], b: [-1.55, 3.9], speed: .55, u: .1 },   // (task ST1) along the channel, on the water (city/water-steps.ts); was [-7.6, .4] to [-2.4, .9]
    { key: 'waterkid', seed: 73, a: [-5.5, 3.21], b: [-1.55, 3.9], speed: .55, u: 1.93 },   // (task ST1) a child, a few steps behind, in the same rounds of light
    { key: 'stroll2', seed: 38, a: [3.4, -0.6], b: [7.6, 0.6], speed: .48, u: .62 },
    { key: 'stroll3', seed: 41, a: [-7.6, -6.8], b: [-1.6, -6.9], speed: .5, u: .35 },
  ],
};
