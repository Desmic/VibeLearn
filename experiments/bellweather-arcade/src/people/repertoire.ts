import type { PlayOpts } from './body-motion';

// (task AN4) A person's repertoire: the small set of things they do when nothing is asked of them, chained so a player
// who stands and watches one person for a minute sees a person and not a cycle. Each piece is a captured clip (or a
// rest on the standing clip, `clip: ''`), held for a varied time at a varied pace; the next is drawn by weight and is
// never the piece just played; a loop starts somewhere inside itself. Pure choosing here: people/real-people.ts plays it.

export interface Piece {
  /** the clip (any loaded file's); '' rests on the standing clip with the full breath and weight shift */
  clip: string;
  /** played once to its end (and held there `hold` s); otherwise looped for `hold` s */
  once?: boolean;
  /** how long (s, a range): a loop's whole time, a once-piece's stay on its last frame (default: loop 7-13, once 0) */
  hold?: [number, number];
  /** its pace (a range; default .9-1.05) */
  pace?: [number, number];
  /** how often it is drawn against the others (default 1) */
  weight?: number;
  /** the dead blend into it (s; default .55-.85) */
  blend?: [number, number];
  /** a loop starts at a random place in itself (default true); false: from its start */
  anywhere?: boolean;
  /** played backwards, from its end (a getting-up clip played as sitting down) */
  back?: boolean;
  /** (AN4 third pass) the part of a once-clip played (0 … 1 of its length; default all): a getting-up begun past its
   *  lying back, and sat down into only so far */
  span?: [number, number];
  /** (task AN4) another clip's upper body over it (hands that talk, a stretch: people/body-motion.ts over) and its pace */
  over?: string; overPace?: number; overLoop?: boolean;
  /** the posture it is played from ('floor': sitting on the ground; default: any) and the one it leaves them in */
  at?: string; to?: string;
  /** (task AN5) a clip that travels (getting up from a seat, sitting down on it): the person goes with it (body-motion carry;
   *  not held at its end, so the step it took is kept and the next piece follows at once) */
  carry?: boolean;
}

export interface Turn { piece: Piece; opts: PlayOpts; secs: number }

const pick = (r: [number, number], rnd: () => number) => r[0] + (r[1] - r[0]) * rnd();

/** the next piece after `last` (an index, -1 at first), drawn by weight; its play options and how long it lasts */
export function nextPiece(list: Piece[], last: number, rnd: () => number, posture?: string): { i: number; turn: Turn } {
  let total = 0;
  const fits = (p: Piece) => !p.at || !posture || p.at === posture;
  const ok = list.map((p, i) => (!fits(p) || (list.length > 1 && i === last) ? 0 : p.weight ?? 1));
  if (!ok.some(w => w > 0)) list.forEach((p, i) => { if (fits(p)) ok[i] = p.weight ?? 1; });
  for (const w of ok) total += w;
  let x = rnd() * total, i = 0;
  for (; i < list.length - 1; i++) { x -= ok[i]; if (x <= 0 && ok[i] > 0) break; }
  if (!ok[i]) i = ok.findIndex(w => w > 0);
  const p = list[Math.max(0, i)], speed = pick(p.pace ?? [.9, 1.05], rnd), blend = pick(p.blend ?? [.55, .85], rnd);
  const secs = pick(p.hold ?? (p.once ? [0, 0] : [7, 13]), rnd);
  const opts: PlayOpts = p.once ? { hold: !p.carry, speed: p.back ? -speed : speed, blend, from: p.back ? p.span?.[1] ?? 1 : p.span?.[0] ?? 0, till: p.back ? p.span?.[0] : p.span?.[1], carry: p.carry } : { loop: true, speed, blend, from: p.anywhere === false ? 0 : rnd() };
  return { i: Math.max(0, i), turn: { piece: p, opts, secs } };
}
