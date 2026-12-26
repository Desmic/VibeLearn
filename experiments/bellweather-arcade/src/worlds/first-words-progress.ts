// What a player must have learned to stand at each checkpoint of The First Words (see
// kit/progress.ts). Station ids are the learning stations' ids (first-words-stations.ts,
// stop2-loom.ts, stop3-chime.ts). Read by the game on resume and by tools/speedrun.mjs and the breaker.
import type { ProgressSpec } from '../kit/progress';

export const FIRST_WORDS_PROGRESS: ProgressSpec = {
  order: ['spark', 'skiff', 'land', 'gate-open', 'loom', 'loom-done', 'chime', 'chime-done'],
  requires: {
    land: ['wake-skiff'],
    'gate-open': ['wake-skiff', 'blossom-gate'],
    loom: ['wake-skiff', 'blossom-gate', 'relay-contact'],
    'loom-done': ['wake-skiff', 'blossom-gate', 'relay-contact', 'loom-fit', 'loom-ring'],
    chime: ['wake-skiff', 'blossom-gate', 'relay-contact', 'loom-fit', 'loom-ring', 'skiff-knot'],
    'chime-done': ['wake-skiff', 'blossom-gate', 'relay-contact', 'loom-fit', 'loom-ring', 'skiff-knot', 'chime-lock', 'chime-bard', 'chime-knot'],
  },
  names: { spark: 'Catch the spark', skiff: 'Wake the skiff', land: 'Blossom Isle', 'gate-open': 'Blossom Isle, past the gate', loom: 'Loom Isle', 'loom-done': 'Loom Isle, Tavi freed', chime: 'Chime Isle', 'chime-done': 'Chime Isle, the bells ringing' },
};

// ── the first level (task SV1) ──
// Where a player can come back to in the new first level. A place is a stretch of the level, named by what is behind him. Nothing is
// required to stand at one: this level is no test, and its save is a memory of where he was.   (task SV1)
export type LevelPlace = 'morning' | 'shell' | 'page' | 'out' | 'dark' | 'door' | 'gap' | 'pool' | 'seal' | 'end';   // (task SV1)
export const LEVEL_PLACES: LevelPlace[] = ['morning', 'shell', 'page', 'out', 'dark', 'door', 'gap', 'pool', 'seal', 'end'];   // (task SV1)
export const FIRST_LEVEL_PROGRESS: ProgressSpec = {   // (task SV1)
  order: LEVEL_PLACES, requires: {},   // (task SV1)
  // proposed names for the Continue row: where he already stood, never what comes next   (task SV1)
  names: { morning: 'The morning', shell: 'The quiet court', page: 'The quiet court', out: 'The quiet court', dark: 'Past the bells', door: 'The edge', gap: 'By the water', pool: 'Past the water', seal: 'The way on', end: 'The way on' },   // (task SV1)
};   // (task SV1)
/** What a finished game stands as when he comes back to it: the seal has given. Where he stands is LEVEL_GROUND.end. The save still says `end`.   (task SV1) */
export const AFTER_END: LevelPlace = 'seal';   // (task SV1)

/** Clear ground: x, z and the way he faces (0 looks north, up the way). (task SV1) */
export interface Ground { at: [number, number]; yaw: number }   // (task SV1)
/** The clear ground of each stretch, first to last. He comes back to, and "Back to safe ground" goes to, the one nearest to where he was.
 *  Every point is one the level itself or its whole-run player (tools/wholerun.mjs) already stands him on in that stretch.   (task SV1) */
export const LEVEL_GROUND: Record<LevelPlace, Ground[]> = {   // (task SV1)
  morning: [{ at: [-1.2, 5.6], yaw: -.35 }],   // (task SV1) (FIRST_RUN.start)
  shell: [{ at: [.4, .9], yaw: 0 }],   // (task SV1)
  page: [{ at: [.4, .9], yaw: 0 }],   // (task SV1)
  out: [{ at: [.4, .9], yaw: -.22 }, { at: [1.7, -2.6], yaw: 0 }],   // (task SV1) (the court; before the dark)
  dark: [{ at: [2.3, -6.5], yaw: 0 }, { at: [2.5, -9.6], yaw: 0 }],   // (task SV1) (through it; before the door)
  door: [{ at: [2.5, -9.6], yaw: 0 }],   // (task SV1)
  gap: [{ at: [2.5, -21.6], yaw: 0 }, { at: [1.2, -28.2], yaw: -.375 }],   // (task SV1) (across; by the water, facing it)
  pool: [{ at: [2.5, -35.4], yaw: 0 }, { at: [2.5, -38.4], yaw: 0 }],   // (task SV1) (past the water; where the seal itself sets him back)
  seal: [{ at: [2.5, -41.4], yaw: 0 }],   // (task SV1)
  /** the city is his: Continue takes him to the first, the court, where the credits leave him (gate.last.home); "Back to safe ground" to the nearest */
  end: [{ at: [-1.1, .9], yaw: Math.PI /* (task ST4, W1226-ST4-13) */ }, { at: [2.5, -9.6], yaw: 0 }, { at: [2.5, -21.6], yaw: 0 }, { at: [2.5, -41.4], yaw: 0 }],   // (task ST4, W1226-ST4-03)
};   // (task SV1)
