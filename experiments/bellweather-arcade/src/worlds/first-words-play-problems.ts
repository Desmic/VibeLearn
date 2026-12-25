// Data only (split from first-words-play.ts by task SP1; first owner: PB1): where words are met, the open problems and what solves them, what a
// failure shows, Mira's pages along the way, and Zip's lines there. PLAY_SOURCES is one array for the whole game: it is added to and changed
// while the game runs (src/run/early.ts), so it is passed on, never copied.

/** ── after the Warden: where words are met ──
 *  `sign`: lettering on a board or a glyph, read by walking up to it (his for good); `voice`: a person the Warden did not reach
 *  says a line when he comes near (its words are heard: borrowed while their beads last, and read by the next-word engine);
 *  `touch`: a thing that gives its word up when he touches it (his for good). Positions are the court's (x, z); `y` is the
 *  sign's height. */
export interface PlaySource { id: string; kind: 'sign' | 'voice' | 'touch'; at: [number, number]; y?: number; words: string[]; line?: string; who?: string; reach?: number; yaw?: number;
  /** what the word is on (task PF3: a word to be read is a glyph of light on the thing it belongs to, never a signboard):
   *  ribbon, bloom, bird, petals, seed (a sign's), bud (a touch's: a bud of light on a stem) */
  look?: string }
export const PLAY_SOURCES: PlaySource[] = [
  { id: 'long-ribbon', kind: 'sign', at: [-3.2, 6.6], y: 1.7, words: ['long'], yaw: .9, look: 'ribbon' },
  { id: 'star-bud', kind: 'touch', at: [-3.6, 2.2], words: ['star'], reach: 1.3, look: 'bud' },
  // (task PF3: a person says what is wrong and may use a word in passing; never the list of answers)
  { id: 'star-bud-2', kind: 'touch', at: [3.3, 4.1], words: ['star'], reach: 1.3, look: 'bud' },   // (task PB1: STAR_BY_GARDENER)
  { id: 'gardener', kind: 'voice', at: [4.6, 2.8], who: 'Gardener', words: ['dark', 'bell'], line: 'It went dark when he passed. And the old bell has stopped. It never stops.', reach: 3 },   // (task RP1)
  { id: 'chime', kind: 'touch', at: [5.8, 6.2], words: ['bell'], reach: 1.4 },
  { id: 'lily', kind: 'touch', at: [5.4, 7.6], words: ['leaf'], reach: 2.1 },   // (task QM1, PL1-D3: 1.6, and he can come no nearer than that)
  { id: 'bright-bloom', kind: 'sign', at: [-1.4, -1.6], y: 1.05, words: ['bright'], yaw: .3, look: 'bloom' },
  { id: 'bird-perch', kind: 'sign', at: [3.4, -2.4], y: 1.6, words: ['bird'], yaw: -.5, look: 'bird' },
  { id: 'many-petals', kind: 'sign', at: [-2.4, -8.6], y: 1.4, words: ['many'], yaw: .6, look: 'petals' },
  { id: 'tiny-seed', kind: 'sign', at: [3.6, -8.4], y: .9, words: ['tiny'], yaw: -.7, look: 'seed' },
  { id: 'grown-tip', kind: 'touch', at: [3.25, -11.72], words: ['bridge'], reach: 1.05, look: 'bud' },   // (task ST2) a bud on the grown tip that leans out over the air: the tip remembers what it was for
];
/** what the town says that the next-word engine reads after the loss (the ghosts of likely words come from here) */
export const PLAY_TOWN_TEXT = 'a long kite. a long bridge. a long kite for mira. a star in the dark. a bell in the dark. a bird over the door. many birds over the gap. a tiny bird. a bright star. a long leaf.';
/** the open problems on the way out of the court, in order; each says where it is and what solves it, by properties.
 *  `block`: the box he cannot pass until it is solved (x0, x1, z0, z1); `answers`: the first that a made thing near `at`
 *  (within `reach`) meets solves it; `refuse`: what does not, said as a joke. */
export interface PlayAnswer { how: string; when: Record<string, number>; line: string }
export interface PlayProblem { id: 'dark' | 'door' | 'gap'; at: [number, number, number]; reach: number; block: [number, number, number, number]; answers: PlayAnswer[]; refuse?: PlayAnswer[]; stop: string }
export const PLAY_PROBLEMS: PlayProblem[] = [
  { id: 'dark', at: [1.7, 0, -4.8], reach: 3.6, block: [-.6, 4.2, -6.3, -3.4], stop: 'dark-stop',
    answers: [
      { how: 'light', when: { lights: .5 }, line: 'Morning.' },   // (task ST2)
      { how: 'burn', when: { burns: .55 }, line: 'Shoo.' },   // (task RP1)
      { how: 'echo', when: { rings: .5 }, line: 'The walls say hello back.' },   // (task RP1)
      { how: 'guide', when: { flies: .6, count: 3 }, line: 'They know the way through. I just follow the flapping.' },
    ],
    refuse: [{ how: 'nope', when: { weight: .75 }, line: 'Still dark. Heavier, though.' }] },   // (task RP1)
  { id: 'door', at: [2.5, 0, -11.2], reach: 3.4, block: [1.2, 3.8, -12.4, -10.8], stop: 'door-stop',
    answers: [
      { how: 'sing', when: { rings: .5 }, line: 'A door with taste.' },   // (task RP1)
      { how: 'latch', when: { flies: .5 }, line: 'Doors never look up.' },   // (task RP1)
      { how: 'slip', when: { tiny: 1 }, line: 'Good small thing.' },   // (task ST2)
    ],
    refuse: [{ how: 'force', when: { weight: .7 }, line: 'It’s had worse.' }] },   // (task RP1)
  { id: 'gap', at: [2.5, 0, -12.8], reach: 3.8, block: [0, 0, 0, 0], stop: 'gap-stop',
    answers: [
      { how: 'span', when: { spans: .45, long: 1 }, line: 'Long enough. Just.' },
      { how: 'span', when: { spans: .6 }, line: 'Across. Don’t look down. I looked down.' },
      { how: 'carry', when: { carries: .5 }, line: 'All aboard. That’s me. I’m all.' },
      { how: 'flock', when: { flies: .5, count: 3 }, line: 'Many wings make light work. Hold on!' },
      { how: 'kite', when: { flies: .5, long: 1 }, line: 'Don’t let go. Don’t let go.' },   // (task RP1)
    ] },
];
/** where the gap leads: the lower town's ribbon bridge below the outlook (worlds/first-words-city.ts CITY_BRIDGES, the spine) */
export const PLAY_GAP_FAR: [number, number, number] = [2.5, -.2, -19.5];
/** the property marks a failure shows (20 Dec steer; docs/THE-WHOLE-GAME.md 2.5 "a failure shows its reason"): what a
 *  thing lacked, flared on it for a few seconds; keys are the card's properties and facts */
// (task PF3: a mark of light on the thing itself, no words; kit/marks.ts draws them)
export const PLAY_MISS_MARK: Record<string, string> = {
  lights: 'dark', burns: 'cold', rings: 'silent', flies: 'wingless', spans: 'short', carries: 'sink',
  long: 'short', count: 'few', tiny: 'big', weight: 'heavy', floats: 'sink',
};
/** (task PL4) Mira's pages mark the way after the loss: loose sheets of her festival notes lying where the way goes on, each shown
 *  once what stands before it is done (`after`: the page read, a problem solved, the gap crossed, the pool's locks open, the
 *  seal broken). Walking up to one, it lifts and goes on ahead on the wind. No lanterns, no signboards, no goal text. */
export const PLAY_PAGES: { at: [number, number]; after: 'read' | 'dark' | 'door' | 'gap' | 'pool' | 'seal' }[] = [
  { at: [.9, -1.9], after: 'read' }, { at: [2.3, -8.4], after: 'dark' }, { at: [2.5, -11.9], after: 'door' },
  { at: [2.5, -20.6], after: 'gap' }, { at: [2.6, -26.4], after: 'gap' },
  { at: [2.5, -37.9], after: 'pool' }, { at: [2.4, -41.4], after: 'pool' }, { at: [2.5, -55.6], after: 'seal' },
];

/** (task SP1) joined into PLAY_LINES in first-words-play.ts */
export const PLAY_LINES_PROBLEMS: Record<string, string> = {
  'loose': 'Just letters. Well. Letters are something.',   // (task RP1)
  'loose-2': 'Letters again. Good for standing on, not much else.',
  'stones': 'Stepping stones. Made of a word I can’t even say.'   /* (task ST2) */,
  'stones-short': 'Some of a bridge.',   // (task RP1)
  'page-read': '“{w}.” Mira wrote that. This one I’m keeping.'   /* (task ST2) */,
  'met': '“{w}.” Mine now.',
  'heard': '“{w}.” Somebody else’s. I’ll bring it back.',   // (task RP1)
  'borrow-gone': '“{w}”… gone. It was never mine.',   // (task RP1)
  'two-words': 'They’re holding hands.',   // (task RP1)
  'dark-stop': '…Hello?',   // (task RP1)
  'door-stop': 'Rude.',   // (task RP1)
  'gap-stop': 'That goes all the way down.',   // (task RP1)
  'end': 'What am I after? I’ll let you know.',
};
