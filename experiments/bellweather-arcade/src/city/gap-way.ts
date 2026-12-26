import type { Block } from '../kit/letter-blocks';
import { WAY_OUT } from '../worlds/first-words-way-out';

// (task PB1, the whole file) The way over the gap once it is solved: his own to walk or to leap. What the letters or a span have made is ground for
// the walk AND for the leap (both ask the walk regions; a floor set with setExtraFloor is not known to src/kit/leap.ts), and he has arrived once,
// however he came: on letters, on a bridge, carried, or through the air.
//   THE ONE SWITCH: `WAY_OUT.gap.hop`. true: a long enough word still carries him over by itself (as it is until JG1's leap is in); false: he crosses.
//   On the address: ?hop=1 | ?hop=0.

export interface GapWayNeeds {
  zip: () => { x: number; z: number }; ground: () => number;
  /** more ground, a disc; and those discs taken away again */ add: (x: number, z: number, r: number) => unknown; drop: (discs: unknown[]) => void;
  solved: () => boolean; /** something carries him */ carried: () => boolean; /** what follows the gap has begun (or he was put there) */ after: () => boolean;
  /** the door stands (its frame is in the way of what flies) */ door: () => boolean;
  /** he is over; called once */ over: () => void;
}

export function buildGapWay(n: GapWayNeeds) {
  const G = WAY_OUT.gap, F = WAY_OUT.door.frame, asked = new URLSearchParams(location.search).get('hop'), hop = asked === null ? G.hop : asked !== '0';
  let discs: unknown[] = [], stones: Block[] = [], over = false, stays = false /* (task ST4) */, under = false;   // `under`: he got on in the doorway itself, so its frame is not a wall he starts inside of
  const arrive = () => { if (over) return; over = true; n.over(); };
  return {
    /** the hop plays itself */ hop,
    get over() { return over; }, get open() { return discs.length > 0; },
    /** the way lies there: ground from the sill to the far side, as wide as a letter. `bs`: the letters it is made of, which hold until he is over */
    lie(bs: Block[] = [], keep = false /* (task ST4) it stays behind him */) {
      stays = keep;   // (task ST4)
      if (hop || discs.length) return; const W = G.walk, slim = keep /* (task ST4) after the credits: no wider than its deck; in the level as it was */, count = Math.ceil((W.from - W.to) / (slim ? W.step / 2 : W.step));
      for (let i = 0; i <= count; i++) discs.push(n.add(W.x, W.from + (W.to - W.from) * i / count, slim && i && i < count ? W.slim /* (task ST4) */ : W.r)); stones = bs; for (const b of bs) b.life = Infinity;
    },
    /** (task ST4) what lay there is gone, and its ground with it */ lift() { n.drop(discs); discs = []; stays = false; },
    arrive,
    tick() {
      const z = n.zip(), W = G.walk; if (!n.carried()) under = z.z > F.z[0] - 1 && z.z < F.z[1] + 1 && z.x > F.x[0] - .6 && z.x < F.x[1] + .6;
      if (!over && n.solved() && !n.carried() && !n.after() && z.z < W.landed && Math.abs(z.x - W.x) < 2.6) arrive();
      // well past it: the letters go behind him, the first he stood on first, and their ground with them
      if (over && !stays /* (task ST4) */ && discs.length && z.z < W.past) { stones.forEach((b, i) => { b.life = b.age + 2 + i * .18; }); stones = []; n.drop(discs); discs = []; }
    },
    /** (PL1-D2 on RD1's way) the door's frame, for what carries him: it is not in the height map of the place, which was made before the door stood */
    frame(x: number, z: number, _y: number, r: number, out: { floor: number; ceil: number }) {
      if (under || !n.door()) return; const dx = Math.max(F.x[0] - x, 0, x - F.x[1]), dz = Math.max(F.z[0] - z, 0, z - F.z[1]); if (dx * dx + dz * dz < r * r) out.floor = Math.max(out.floor, n.ground() + F.top);
    },
  };
}
export type GapWay = ReturnType<typeof buildGapWay>;
