// A stop's rank from what the player did there (loud progress, src/loud.ts). Decided 11 Dec 2026 (docs/DECISIONS-20261210.md,
// "Ranks"): the goal stars set the letter, because the goals are the learning; style (misfires met, combos) lifts the
// letter one step and never past the top letter; the very top needs every star and strong style. So style can never
// stand in for a goal: before this rule, 2 of Chime Isle's 4 stars with full style reached S (task P1-V's tally).

/** the rule, from a game's data */
export type RankRule = {
  /** the letter from the share of the stop's goal stars earned, highest first; the last one's `at` is 0 */
  byStars: { id: string; at: number }[];
  /** misfires met at the stop count towards style up to this many */
  misfireCap: number;
  /** style (misfires met plus combos, as a share of the most the stop has room for) at or above this raises the letter
   *  one step, never past the first letter of `byStars` */
  lift: number;
  /** the top rank (`top`): every star, and style at or above this share */
  sss: number;
  top: string;
};

/** what the player did at one stop */
export type RankRun = { stars: number; of: number; misfires: number; combos: number; comboCap: number };

/** the stop's rank id and its style share; `order` is every rank id from lowest to highest */
export function rankFor(rule: RankRule, order: string[], run: RankRun): { id: string; style: number } {
  const most = rule.misfireCap + Math.max(0, run.comboCap);
  const style = most ? (Math.min(rule.misfireCap, run.misfires) + Math.min(Math.max(0, run.comboCap), run.combos)) / most : 0;
  const share = run.of ? run.stars / run.of : 0;
  let id = rule.byStars.find(x => share >= x.at - 1e-9)?.id ?? rule.byStars[rule.byStars.length - 1].id;
  const ceiling = order.indexOf(rule.byStars[0].id), i = order.indexOf(id);
  if (style >= rule.lift - 1e-9 && i >= 0 && i < ceiling) id = order[i + 1];
  if (run.of > 0 && run.stars >= run.of && style >= rule.sss - 1e-9) id = rule.top;
  return { id, style };
}
