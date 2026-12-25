// (task DU1) The seal answers back: the round before its duel, where what he MAKES decides. Rules and data only, plain enough to run in
// node (tools/probes/du1-table.mjs prints every row). src/city/seal-contest.ts plays it. docs/briefs/task-DU1.md; docs/DUEL-OF-WORDS.md.
//
// THE ATTACK is the seal's own first sentence, done: "The tide takes everything." Pale water gathers at its foot, comes over the paving,
// and goes home again. The one rule of the round: IF HE IS STILL STANDING THERE WHEN IT HAS GONE HOME, a band goes out. Then the sentence (task DU1)
// has nothing to end on. If not, it has carried him off his feet and set him down on the dry stone at its edge, and the seal writes so. (task DU1)
// IT NEVER TAKES WHAT HE MADE (the supervisor, 24 December): it may soak a thing, turn it over, carry it a little way and set it down, and the (task DU1)
// thing is still there afterwards and counts the next time. The seal has to write that too: "The tide takes you. It leaves the frog." (task DU1)
// IT COMES ONLY WHEN THE PLAYER HAS DONE SOMETHING: walked down into its reach (or stayed there after a tide he won), or made a thing. (task DU1)
// A lost tide leaves him outside its reach, so who does nothing is never swept twice. (task DU1)
//
// THE TIDE HAS THREE SHAPES, and each can be seen before it moves:
//   low    a sheet as deep as his shin. Always the first.
//   high   it stands up: a wave a little higher than whatever beat it last. Comes when he got over it, or stood in it.
//   pull   no water at all: the paving is bare and everything on it slides toward the seal. Comes when he rode on it.
// Two tides sent home empty put out two of the three bands. The third belongs to the last exchange of the duel, word against word.
//
// WHERE IT IS WEAK: a tide goes out again. It need not (a wall would not). Never said. (task DU1)
// A thing wins by its card (weight, flies, floats, carries, grows, sticks ...), with one addition: what wades or opens by nature is a list of words (task DU1)
// (NATURE), until the play's own card can say it. (task DU1)

export type Props = Record<string, number>;
export type TideId = 'low' | 'high' | 'pull';
export interface Card { word: string; kind?: string; props: Props; facts: Props }
export interface Rule {
  /** the way it goes, by name (the round's scenes are keyed by it) */
  how: string;
  /** the least of each property or fact, and what must stay under */
  when: Props; under?: Props;
  /** is he still there when the water has gone. The thing always is: it `stays` where it stood, or was `carried` a little way and set down */   // (task DU1)
  him: boolean; it: 'stays' | 'carried';   // (task DU1)
  /** how high (m) this holds him over the paving. A high tide comes higher than what beat it last; none: the height does not matter */
  reach?: number;
  /** what is seen; why, for the eye to follow (never said) */
  seen: string; why: string;
  /** the same thing against the same tide once more */
  again?: string;
  /** what is left on the paving afterwards */
  leaves?: 'grown';
}

export const TIDE = {
  /** bands this round puts out, of three; the last is the duel's */ bands: 2,
  first: 'low' as TideId,
  /** the shape that comes next, by how he beat this one; anything else: high */
  next: { ride: 'pull' } as Record<string, TideId>,
  /** depth of the low sheet (m); a high one stands this much over what beat it last, and never under `least` (m) */
  low: .35, over: .4, least: 1.6,
  /** the clocks, in seconds. `gather`: the shape stands at the seal's foot; `run`: it crosses to him; `home`: it goes back and the seal writes.
   *  While he types, speaks or turns the wheel, and until what he made has arrived, both run at `slow`; and with the line still open the water stops
   *  a hand's breadth from his feet and waits, `hold` s at most. Every loss gives `kinder` times the last gather, up to `kindest` times the first. */
  gather: 5, run: 4, home: 3.2, slow: .25, hold: 25, kinder: 1.25, kindest: 2,
  /** a lost one sets him down here (x, z): on the stone (QI1's ends at z -42.5), past the farthest the water comes (z -43.25). It does not come again (task DU1)
   *  until he walks down into its reach or makes something */   // (task DU1)
  setDown: [2.5, -42.85] as [number, number],   // (task DU1)
  /** a fallen word: he is dry if he stands on it and it has this many letters (their blocks are .56 m; the low sheet goes under) */
  letters: { least: 3, reach: .56 },
};

/** what a thing does with water by its own nature, beside its card: whatever wades stands in it on its legs, whatever opens gives way to a little
 *  water and is held shut by a lot of it */
export const NATURE: Record<string, Props> = { heron: { wades: 1 }, stork: { wades: 1 }, flamingo: { wades: 1 }, crane: { wades: 1 }, door: { opens: 1 }, gate: { opens: 1 }, window: { opens: 1 } };
/** after this many losses in a row the world offers something; no line says so. `page`: Mira's page, lying by him, does what would help:
 *  on a low or a high tide it floats, over the pull it lifts on the wind, and the next loss it does it again nearer him. `rest`: the
 *  Warden's own doing: the tide stops this many seconds more before him, with nothing to stop it, and only then comes on */
export const OFFER = { page: 3, rest: 4, restSecs: 5, does: { low: 'floats', high: 'floats', pull: 'flies' } as Record<TideId, 'floats' | 'flies'> };

/** first rule met is what happens. `sticks`, `grows` and the rest are the play's own card (worlds/first-words-play.ts PLAY_PROPS) */
const LIFT = { flies: .5, carries: .5 }, FLOCK = { flies: .5, count: 3 }, TINY = { tiny: 1 };
export const TIDE_RULES: Record<TideId, Rule[]> = {
  low: [
    { how: 'wade', when: { wades: 1 }, under: { ...TINY, count: 3 }, him: true, it: 'stays', reach: .9, seen: 'It stands in the water on its long legs, as it does all day, and looks for fish. He is sitting on its back.', why: 'its legs are longer than the water is deep' },   // (task DU1)
    { how: 'through', when: { opens: 1 }, under: TINY, him: false, it: 'stays', seen: 'The water pushes it open, politely, and comes through, and takes him on the other side. It swings shut after them.', why: 'nothing holds it shut', again: 'He has shut it and turned his back to it. It opens.' },   // (task DU1)
    { how: 'flock', when: FLOCK, under: TINY, him: true, it: 'stays', reach: 3.2, seen: 'They take him by the scarf, all of them, in slightly different directions. The water goes by below.', why: 'many wings lift him' },   // (task DU1, ST3)
    { how: 'lift', when: { ...LIFT, long: 1 }, under: TINY, him: true, it: 'stays', reach: 3.2, seen: 'It goes up on a long, long line with him on the end. The water passes far under his feet.', why: 'it flies and it can carry him' },   // (task DU1)
    { how: 'lift', when: LIFT, under: TINY, him: true, it: 'stays', reach: 2.1, seen: 'It pulls him off his feet. He draws his knees up and the water goes by under them.', why: 'it flies and it can carry him' },   // (task DU1)
    { how: 'above', when: { flies: .5 }, him: false, it: 'stays', seen: 'It takes him by the scarf and beats its wings as hard as it can. The scarf goes up. The rest of him goes with the water.', why: 'it flies, and one alone cannot lift him', again: 'It has him by both hands this time. It is no better.' },   // (task DU1, ST3)
    { how: 'ride', when: { floats: .5, carries: .5, weight: .2 }, under: TINY, him: true, it: 'stays', seen: 'It lifts off the stone and turns its nose to the seal. Out goes the tide with him aboard, and it knocks on the seal: bonk.', why: 'it floats, and holds him' },   // (task DU1)
    { how: 'drift', when: { floats: .5 }, him: false, it: 'carried', seen: 'Off it goes on the top of the water, beautifully, without him. He runs after it, then he is in the water too. It sets them down side by side.', why: 'it floats, and is too slight to hold him', again: 'It goes the same way as the last one, a little faster. It knows the way.' },   // (task DU1)
    { how: 'climb', when: { tall: .9, weight: .3 }, under: TINY, him: true, it: 'stays', reach: 3, seen: 'He goes up it like a cat and sits there while the water goes round the foot.', why: 'it is tall and it stands' },   // (task DU1)
    { how: 'stand', when: { weight: .65 }, under: TINY, him: true, it: 'stays', reach: 1.2, seen: 'The water comes to it, stops, thinks, and goes round both sides. He stands in the dry place behind it.', why: 'it is too heavy to move' },   // (task DU1)
    { how: 'span', when: { spans: .6 }, under: TINY, him: true, it: 'stays', reach: .8, seen: 'It lies from rim to rim and he stands along it, sagging, while the water goes under.', why: 'it reaches across' },   // (task DU1)
    { how: 'heap', when: { alive: .7, count: 3 }, under: TINY, him: true, it: 'stays', reach: 1.4, seen: 'They all have the one idea. They climb on each other to get out of the wet, and he is on the top of the heap.', why: 'many live things make a pile' },   // (task DU1)
    { how: 'root', when: { grows: .8, sticks: .39, grown: 1 }, him: true, it: 'stays', reach: 1, seen: 'He has it round the stem with both arms. The water takes his legs out sideways, he flies like a flag, and it does not let go.', why: 'it has grown, and it is rooted' },   // (task DU1)
    { how: 'drink', when: { grows: .8 }, him: false, it: 'stays', leaves: 'grown', seen: 'It drinks. He is swept off past it, and it stands where it stood, twice the size and very pleased.', why: 'it grows, and nobody was holding on to it', again: 'He gets one hand to it this time.' },   // (task DU1)
    { how: 'onhead', when: { alive: .7 }, him: false, it: 'carried', seen: 'It looks at the water, looks at him, and jumps on his head. They go together. Set down, it stays up there a moment longer.', why: 'it is alive and does not want to get wet either', again: 'It does not wait for the water. It is on his head already.' },   // (task DU1)
    { how: 'puzzled', when: { alive: .4 }, him: false, it: 'carried', seen: 'It puts out a hand to stop the water. The water rolls it over and over like a rug, and him after it. It stands up again facing the wrong way.', why: 'it is light and has no idea what it is', again: 'It puts out both hands.' },   // (task DU1)
    { how: 'swept', when: {}, him: false, it: 'carried', seen: 'It slides away from under his hand, and so does he. They fetch up at the edge, both dripping.', why: 'it is too light to stand and will not float' },   // (task DU1)
  ],
  high: [
    { how: 'shut', when: { opens: 1 }, under: TINY, him: true, it: 'stays', seen: 'The wave falls against it and slams it. He stands behind it with both hands on it. When it is quiet he opens it a little and looks out.', why: 'so much water holds it shut by itself' },   // (task DU1)
    { how: 'flock', when: FLOCK, under: TINY, him: true, it: 'stays', reach: 3.2, seen: 'They see it coming and all pull the same way for once. Over the top.', why: 'many wings lift him higher than the wave' },   // (task DU1)
    { how: 'lift', when: { ...LIFT, long: 1 }, under: TINY, him: true, it: 'stays', reach: 3.2, seen: 'All the line runs out. The crest goes by just under his toes, and he pulls them up.', why: 'its line is longer than the wave is high' },   // (task DU1)
    { how: 'lift', when: LIFT, under: TINY, him: true, it: 'stays', reach: 2.1, seen: 'Up he goes, and the crest goes by just under him.', why: 'it is up higher than the wave' },   // (task DU1)
    { how: 'above', when: { flies: .5 }, him: false, it: 'stays', seen: 'It goes up and over the crest without a drop on it. He does not.', why: 'it flies, and cannot take him with it', again: 'It looks back for him at the top.' },   // (task DU1)
    { how: 'ride', when: { floats: .5, carries: .5, weight: .2 }, under: TINY, him: true, it: 'stays', seen: 'Up the face of it, nose to the sky; a long moment on the top; down the back with his arms in the air.', why: 'it floats, however high the water is' },   // (task DU1)
    { how: 'drift', when: { floats: .5 }, him: false, it: 'carried', seen: 'It goes up the wave and stays there, on the very top, very small. The wave has him lower down. It steps off beside him, dry.', why: 'it floats, and is too slight to hold him' },   // (task DU1)
    { how: 'climb', when: { tall: .9, weight: .3 }, under: TINY, him: true, it: 'stays', reach: 3, seen: 'He goes on climbing as the water climbs, and there is just enough of it.', why: 'it is taller than the wave' },   // (task DU1)
    { how: 'under', when: { weight: .65 }, under: TINY, him: false, it: 'stays', seen: 'It does not move at all. The wave goes over the top of it, and takes him from behind it.', why: 'heavy, and not as high as the wave' },   // (task DU1)
    { how: 'tower', when: { grows: .8, sticks: .39 }, under: { grown: 1, tiny: 1 }, him: true, it: 'stays', reach: 9, leaves: 'grown', seen: 'It drinks the wave. The more there is of the wave the more there is of it, and he goes up on the top leaf until there is no wave left.', why: 'it grows by water, and this is a great deal of water' },   // (task DU1)
    { how: 'full', when: { grows: .8 }, him: false, it: 'stays', seen: 'It has had enough already. The wave goes over it and takes him along.', why: 'it is grown: it can drink no more, and the wave is higher' },   // (task DU1)
    { how: 'surf', when: { alive: .7 }, him: false, it: 'carried', seen: 'It goes by on the crest, standing, one foot forward. He goes by inside. It is there first.', why: 'it is alive and light, and quick enough', again: 'It turns round on the crest to see whether he is looking.' },   // (task DU1)
    { how: 'under', when: {}, him: false, it: 'carried', seen: 'The wave comes down on it, and there is only wave. Then there it is again, upside down.', why: 'lower than the wave, and too light to stay' },   // (task DU1)
  ],
  pull: [
    { how: 'swing', when: { opens: 1 }, under: TINY, him: true, it: 'stays', reach: 1.2, seen: 'It flies open toward the seal with him on the handle, out straight, like washing. It does not come off.', why: 'it is hung on its own frame, and too heavy to pull' },   // (task DU1)
    { how: 'flock', when: FLOCK, under: TINY, him: true, it: 'stays', reach: 3.2, seen: 'They lean back on the air and hold him by the scarf. His feet set off for the seal. The rest of him stays.', why: 'what pulls is on the ground, and they are not' },   // (task DU1, ST3)
    { how: 'lift', when: LIFT, under: TINY, him: true, it: 'stays', reach: 2.1, seen: 'His feet leave the stone, and there is nothing left for it to pull.', why: 'what pulls is on the ground, and he is not' },   // (task DU1)
    { how: 'above', when: { flies: .5 }, him: false, it: 'stays', seen: 'It has him by the scarf and flies the other way for all it is worth. They go to the seal together, slowly.', why: 'it flies, and one alone cannot hold him' },   // (task DU1, ST3)
    { how: 'aground', when: { floats: .5, carries: .5, weight: .2 }, him: false, it: 'carried', seen: 'There is no water. It scrapes over the stone to the seal with him pushing against its nose. Bonk. A little water comes back and lays them both at the edge.', why: 'it floats, and there is nothing to float on', again: 'He looks under it for the water.' },   // (task DU1)
    { how: 'drift', when: { floats: .5 }, him: false, it: 'carried', seen: 'It is gone at once, straight to the seal, like a crumb to a broom, and he after it. The next water brings them back.', why: 'it weighs nothing' },   // (task DU1)
    { how: 'stand', when: { weight: .65 }, under: TINY, him: true, it: 'stays', reach: 1.2, seen: 'Everything slides but this. He has his arms round it and his feet out behind him.', why: 'it is too heavy to pull' },   // (task DU1)
    { how: 'climb', when: { tall: .9, weight: .3 }, under: TINY, him: true, it: 'stays', reach: 3, seen: 'He is up it before anything has started to slide, and it does not notice being pulled at.', why: 'it is tall and it stands' },   // (task DU1)
    { how: 'root', when: { grows: .8, sticks: .39 }, under: TINY, him: true, it: 'stays', reach: 1, seen: 'It bends toward the seal as far as it goes, with him on the end of it, and springs back.', why: 'it is rooted' },   // (task DU1)
    { how: 'stick', when: { sticks: .45 }, under: TINY, him: true, it: 'stays', reach: .8, seen: 'It is stuck to the stone and he is stuck to it. It stretches, and stretches, and comes back: twang.', why: 'it sticks' },   // (task DU1)
    { how: 'brace', when: { spans: .6 }, under: TINY, him: true, it: 'stays', reach: .8, seen: 'It lies from rim to rim, and he has both feet against it.', why: 'it reaches from side to side and cannot turn' },   // (task DU1)
    { how: 'chain', when: { alive: .7, count: 3 }, under: TINY, him: true, it: 'stays', reach: 1.4, seen: 'They hold on to each other, the last one holds the rim of the paving, and he is the first.', why: 'many live things make a chain' },   // (task DU1)
    { how: 'heels', when: { alive: .4 }, him: false, it: 'carried', seen: 'It digs its heels in. There are two long squeaks across the stone, its and his, and two more coming back.', why: 'it is alive and does its best, and is light', again: 'It has thought about it, and lies down flat. One long squeak.' },   // (task DU1)
    { how: 'slide', when: {}, him: false, it: 'carried', seen: 'It slides to the seal and he slides after it. The next water brings them back.', why: 'nothing holds it to the stone' },   // (task DU1)
  ],
};
/** a word he has not got falls as letters, and they lie on the paving: only the ground they make counts */
export const TIDE_LETTERS: Record<TideId, { on: Rule; off: Rule }> = (() => {
  const off = (seen: string): Rule => ({ how: 'spelled', when: {}, him: false, it: 'carried', seen, why: 'they are only letters, and he is not on them' });   // (task DU1)
  return {
    low: { on: { how: 'stones', when: {}, him: true, it: 'stays', reach: .56, seen: 'He is up on the word, on one leg. The water goes between the letters and round them, and finds no one.', why: 'he stands higher than the sheet is deep' },   // (task DU1)
      off: off('The water goes in among the letters and turns each of them about, and takes him past them all.') },   // (task DU1)
    high: { on: off('The word is not as high as the wave. It goes over the letters and takes him off the top of them.'), off: off('The wave goes over the word, and takes him.') },   // (task DU1)
    pull: { on: off('The letters shuffle under him like a rug being pulled, and he goes to the seal alone.'), off: off('The letters lean toward the seal, and he slides past them.') },   // (task DU1)
  };
})();

const meets = (c: Card, when: Props, under: Props = {}) => Object.entries(when).every(([k, x]) => (c.props[k] ?? c.facts[k] ?? NATURE[c.word]?.[k] ?? 0) >= x) && Object.entries(under).every(([k, x]) => (c.props[k] ?? c.facts[k] ?? NATURE[c.word]?.[k] ?? 0) < x);

export interface Verdict { rule: Rule; /** he is still there when it has gone home */ won: boolean; /** a high one came over what would have held him */ topped: boolean; wrote: string }   // (task DU1)
const wroteOf = (r: Rule, word: string) => r.him ? 'The tide takes…' : `The tide takes you. It leaves ${word}.`;   // (task DU1)
const topped = (r: Rule, height: number): Rule => ({ ...r, him: false, it: r.how === 'climb' ? 'stays' : 'carried', seen: r.how === 'climb' ? 'He climbs until there is no more of it to climb. There is more wave.' : 'He is up, but not up enough. The crest has him by the feet, and the line, and the rest.', why: `the wave is ${height.toFixed(1)} m and he is ${(r.reach ?? 0).toFixed(1)} m up`, again: 'He is holding his feet up this time. It has him by the scarf.' });   // (task DU1, ST3)

/** one thing against one tide of this height */
export function judge(tide: TideId, c: Card, height = TIDE.low): Verdict {
  let r = TIDE_RULES[tide].find(x => meets(c, x.when, x.under))!, over = false;
  if (tide === 'high' && r.him && r.reach !== undefined && r.reach <= height) { r = topped(r, height); over = true; }
  return { rule: r, won: r.him, topped: over, wrote: wroteOf(r, (c.facts.count > 1 && !c.word.endsWith('s') ? 'every ' : 'the ') + c.word) };   // (task DU1)
}
export function judgeLetters(tide: TideId, word: string, standing: boolean): Verdict {
  const L = TIDE_LETTERS[tide], r = standing && word.length >= TIDE.letters.least ? L.on : L.off;
  return { rule: r, won: r.him, topped: false, wrote: wroteOf(r, 'the letters') };   // (task DU1)
}
/** of all that stands on the paving: what leaves him dry, the newest first; else the newest tells how it goes */
export function judgeAll(tide: TideId, things: Card[], height = TIDE.low): { c: Card; v: Verdict } | null {
  const all = things.map(c => ({ c, v: judge(tide, c, height) })); if (!all.length) return null;
  return [...all].reverse().find(x => x.v.won) ?? all[all.length - 1];
}
/** the tide that follows a won one: what beat it, and so how high the next stands */
export function nextTide(r: Rule): { tide: TideId; height: number } {
  const tide = TIDE.next[r.how] ?? 'high'; return { tide, height: tide === 'high' ? Math.max(TIDE.least, (r.reach ?? 0) + TIDE.over) : tide === 'low' ? TIDE.low : 0 };
}
/** nothing made at all: it takes him, and says so */
export const TIDE_NOTHING = { seen: 'It takes him round the ankles, quite gently, and sets him down on the dry stone at its edge.', wrote: 'The tide takes you.' };   // (task DU1)

/** the seal's few words here, in the Warden's voice. How it ends is only written: the voice trails off and the ink ends the line. */   // (task DU1)
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [
  { speaker: 'warden', text: 'The tide takes everything.', direction: 'level and exact; a result read out, as it has come out every time; gentle only because force would add nothing' },   // (task ST3) he calculates, he does not feel
  { speaker: 'warden', text: 'The tide takes…', direction: 'the same line, sure of its end, and left open: the end is written on its face' },
  { speaker: 'warden', text: 'The tide takes… The tide.', direction: 'he reaches for the result and there is none; he runs it again and gets the same word he began with; no anger and no hurt, he has only read about those' },   // (task ST3) he calculates, he does not feel
];
