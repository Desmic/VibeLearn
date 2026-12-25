// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import type { LeftLanternOpts } from '../kit/left-lantern';
import { ERA_NEW, ERA_LUMEN_MIRA } from './first-words-era';

// Mira's marks (task F, Vision 2.0): the lanterns she leaves Zip. In Bellweather a word said becomes a thing; carried
// off in the Warden's ship, Mira says "lantern", speaks a line into it, and drops it through the ship's hatch as they
// pass over each isle. One lies on each stop's isle, on the way from the landing to the stop's machine, glowing in her
// teal and tied with her hat's ribbon: the trail Zip follows, and a guide on the ground. Reach one and her voice plays
// out of it (a bark over it, her clip when there is one); Zip answers in a thought. The last one, on Chime Isle, is the
// demo's ending: its light streams off to the Warden's tower (worlds/first-words-demo.ts, story.ts `startEnding`).
// The lantern itself is kit/left-lantern.ts; story.ts places these and plays them.

export interface MiraMark {
  id: string;
  /** the isle it lies on (an IslandSpec id) and where on it (island-local metres) */
  isle: string; at: [number, number];
  /** how far it leans where it fell (radians) */
  tilt: number;
  /** Mira's line, heard from it */
  line: string;
  /** Zip's answer, a thought (none: he lets her line stand) */
  reply?: string;
}

export const MIRA_MARKS = {
  /** her colour (the teal of her hat's ribbon) and her knot: the same lantern as the festival's, lit teal */
  look: { paper: '#c8f6ea', glow: '#79ecd2', knot: '#2fa79a', prop: 'festival-lantern', size: .62, shaft: 4.5, lumen: ERA_NEW ? ERA_LUMEN_MIRA : undefined } satisfies LeftLanternOpts,   // (lumen: task W, the year-4000 town's hard light)
  /** how near Zip has to come to hear one (m) */
  reach: 1.9,
  /** her line waits this long after he reaches it (the flare first) */
  delay: .35,
  /** Zip's reply comes this long after her line ends */
  replyAfter: .5,
  marks: [
    // Blossom Isle: beside the path from the landing to the satchel and the Gate (the first: how they get here)
    { id: 'blossom', isle: 'blossom-isle', at: [.9, 2.6], tilt: .24,
      line: 'Zip! I said “lantern” and dropped it through his hatch. Follow my lights!',
      reply: 'She said a lantern into being. Inside the Eye. Show-off.' },   // (P1-S: his ship is the Eye)
    // Loom Isle: on the slab path from the landing to the Word Loom (why she keeps talking)
    { id: 'loom', isle: 'loom-isle', at: [1.0, 5.6], tilt: -.2,
      line: 'Lantern two! He hates it when I talk. So I talk constantly.',
      reply: 'Annoying the Warden on purpose. That\'s my best friend.' },
    // Chime Isle: on the slab path from the landing to the chime tower (where she is going); the ending starts here
    { id: 'chime', isle: 'chime-isle', at: [-1.0, 6.6], tilt: .16,
      line: 'Last hatch before the tower, Zip. It hums with stolen voices.',
      /* (10 Dec, review D 3: Zip's "Stolen voices… Now it's personal." cut as filler) */ },
  ] as MiraMark[],
};
