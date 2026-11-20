// The frame-rate benchmark's views for The First Words (kit/bench.ts runs them): where each view
// stands, which stage (one page load: free walking in the town, or a story beat) it needs, and
// what has to have happened first. The first four are the original views, unchanged, so rows
// measured before 17 Nov stay comparable (tools/CHECKS.md, "Frame-rate benchmark").

export interface BenchSpot {
  name: string; stage: string;
  /** in the quick run (bench=1); every spot is in bench=full */
  quick?: boolean;
  /** stand Zip at x, z with the camera at yaw, pitch, zoom (as `__arcade.pose`) */
  pose?: [number, number, number, number, number];
  /** stand at a story mark (offset by dx, dz) with the camera looking toward a mark or an [x, z] point */
  at?: { mark: string; dx?: number; dz?: number; toward: string | [number, number]; pitch?: number; zoom?: number };
  /** what has to have happened before measuring: landed on an isle, halfway along the word road, the ending's rise */
  wait?: 'landed' | 'flight-mid' | 'ending';
}

/** the URL settings of each stage (added to bench=…&title=0) */
export const BENCH_STAGES: Record<string, Record<string, string>> = {
  town: { story: '0' },
  skiff: { beat: 'skiff' },
  spark: { beat: 'spark' },
  isle: { beat: 'isle' },
  gate: { beat: 'gate-open' },
  loom: { beat: 'loom' },
  chime: { beat: 'chime-done' },
};

export const BENCH_SPOTS: BenchSpot[] = [
  { name: 'hero-vista', stage: 'town', quick: true, pose: [.3, -11.2, 0, .2, 6] },
  { name: 'looking-back', stage: 'town', quick: true, pose: [1, -8.5, Math.PI, .2, 6] },
  { name: 'bell-garden', stage: 'town', quick: true, pose: [-2, 4, Math.PI, .2, 6] },
  { name: 'courtyard', stage: 'town', quick: true, pose: [-3, 0, Math.PI / 2, .2, 6] },
  // the skiff court with the gathered words in the air (15 Nov: the cloud sea cost 19 of 43 ms here on Low)
  { name: 'skiff-court', stage: 'skiff', quick: true, at: { mark: 'pilot', dx: .6, dz: 3, toward: 'pilot', pitch: .15 } },
  // through the garden arch after the attack: the Warden's engine and the moon on the horizon (ARCH_REVEAL)
  { name: 'arch-reveal', stage: 'spark', at: { mark: 'arch', toward: [-9.5, 60], pitch: .02, zoom: 5 } },
  { name: 'word-road', stage: 'isle', quick: true, wait: 'flight-mid' },
  { name: 'blossom-gate', stage: 'gate', at: { mark: 'gate', dz: 3.4, toward: 'gate', pitch: .18 } },
  { name: 'loom-isle', stage: 'loom', wait: 'landed', at: { mark: 'loomLand', toward: 'loomAt', pitch: .18 } },
  { name: 'chime-isle', stage: 'chime', wait: 'landed', at: { mark: 'chimeLand', toward: 'chimeAt', pitch: .18 } },
  { name: 'dusk-ending', stage: 'chime', wait: 'ending' },
];

/** bench=cost without an earlier run on this device to say which views are heaviest */
export const BENCH_COST_DEFAULT = ['looking-back', 'skiff-court'];
/** the resolution sweep runs on the original four (comparable with the older sweeps) */
export const BENCH_SWEEP_VIEWS = ['hero-vista', 'looking-back', 'bell-garden', 'courtyard'];
export const BENCH_SWEEP = [.6, .8, 1, 1.25, 1.5, 2];
