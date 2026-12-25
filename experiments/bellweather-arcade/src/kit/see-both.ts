// Two in one picture (task CM2, JB1-D3): a player who stands talking with somebody, seen from behind, hides that somebody with his own back.
// The follow lens steps aside, its aim with it (the view stays parallel), until the other stands clear of him; what the step cannot do, a small
// turn round him does. All on the ground, in the lens's own frame at the hero: `side` is to the right of the picture, `ahead` away from the lens.
// Pure: the game measures the world, keeps the state and does the easing. Game-agnostic.

export interface SeeBothAsk {
  /** the lens behind the hero (m); the other one, from the hero: to the right, and away from the lens (m) */
  back: number; side: number; ahead: number;
  /** where the lens stands to the right of the line behind him now (m), and the furthest it may step (m) */
  now: number; most: number;
  /** tan of half the picture's width: the other one must stand inside it */
  wide: number;
  /** the most the lens may turn round him (rad) */
  turn: number;
}

/** half of him, half of the other (m) */
const HERO = .42, OTHER = .3;
/** how far they stand apart in the picture (m, at the hero's depth; + : the other is to his right) */
export const apart = (back: number, side: number, ahead: number, off: number) => (side * back + off * ahead) / (back + ahead);
/** and how far they must */
export const needed = (back: number, ahead: number) => HERO + OTHER * back / (back + ahead);

/** the hero stands in front of the other one */
export const hides = (a: Pick<SeeBothAsk, 'back' | 'side' | 'ahead' | 'now'>) => a.ahead > .35 && Math.abs(apart(a.back, a.side, a.ahead, a.now)) < needed(a.back, a.ahead) - .05;

/** the smallest step and turn that show both, or null. `turn` (rad, + : the lens goes round toward the right of the picture). `fits`: the lens can stand there */
export function seeBoth(a: SeeBothAsk, fits?: (off: number, turn: number) => boolean): { off: number; turn: number } | null {
  const all: { off: number; turn: number; cost: number }[] = [];
  for (let i = 0; i * .1 <= a.turn + 1e-6; i++) for (const t of i ? [i * .1, -i * .1] : [0]) {
    const side = a.side * Math.cos(t) + a.ahead * Math.sin(t), ahead = a.ahead * Math.cos(t) - a.side * Math.sin(t); if (ahead < .2) continue;
    const need = needed(a.back, ahead) + .08;
    for (const s of [1, -1]) { const g = apart(a.back, side, ahead, a.now);
      const off = g * s >= need ? a.now : (s * need * (a.back + ahead) - side * a.back) / ahead;   // (far enough apart as the lens stands: no step)
      if (Math.abs(off) > a.most || Math.abs(side - off) / (a.back + ahead) > a.wide * .85) continue;
      all.push({ off, turn: t, cost: Math.abs(t) * 3 + Math.abs(off - a.now) * .5 }); }
  }
  for (const c of all.sort((p, q) => p.cost - q.cost)) if (!fits || fits(c.off, c.turn)) return { off: c.off, turn: c.turn };
  return null;
}
