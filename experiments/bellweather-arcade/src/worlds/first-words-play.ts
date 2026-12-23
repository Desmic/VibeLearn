// The play of the first level, "all his powers, then none" (task PF2; docs/PLAY-FIRST.md, the three 20 December sections).
// Data only: what kind of thing a word is, what a made thing's properties are, what catches Mira's page, the three acts, the
// open problems on the way out of the court and what counts as solving them, where words are met after the Warden, and Zip's
// lines. The kit reads it (kit/word-kind.ts, kit/letter-creature.ts, kit/thing-world.ts); src/city/play.ts plays it.
import type { KindSpec, PropRule } from '../kit/word-kind';

/** the kinds a word can be, as directions in the word space (worlds/first-words-dream-words.ts VECTORS: same dimensions).
 *  A word not in the space at all falls to `fallback` by its letters (deterministic): never refused. */
export const PLAY_KINDS: KindSpec = {
  kinds: {
    flies: 'air:2 beast:2 life:.5',
    floats: 'air:2.5 soft:1 round:.6',
    lights: 'shine:3 warm:.4',
    bridges: 'cross:3 long:1.2 flat:.5',
    carries: 'ride:3',
    follows: 'beast:2.2 life:1 soft:.6 play:.6',
    blocks: 'hard:2.4 flat:1 tall:.8 home:.6',
    rings: 'ring:3',
    climbs: 'tall:3 hard:.5',
    grows: 'life:3 soft:.4',
    // (task PF3: food is carried and eaten; a word with food in it was a wall before)
    eats: 'food:3 soft:.3',
  },
  // the category dimensions say what part of speech a word is; a kind is about what it does, so they are left out
  ignore: ['thing', 'size', 'colour', 'stuff', 'count', 'how'],
  // a word that is nothing at all (not in the space, no ending he knows) is a small creature that looks confused (task PF3:
  // nonsense used to fly)
  fallback: ['confused'],
  // a few word endings that say what a made-up word is (checked before the letters' hash)
  endings: [['light', 'lights'], ['lamp', 'lights'], ['fly', 'flies'], ['bird', 'flies'], ['wing', 'flies'], ['boat', 'carries'], ['ship', 'carries'],
    ['wall', 'blocks'], ['bridge', 'bridges'], ['way', 'bridges'], ['bell', 'rings'], ['song', 'rings'], ['cat', 'follows'], ['dog', 'follows'], ['saur', 'follows'], ['tree', 'grows'], ['flower', 'grows'],
    ['net', 'catches'], ['web', 'catches'], ['mesh', 'catches'], ['pizza', 'eats'], ['cake', 'eats'], ['pie', 'eats']],
};

/** a made thing's properties (0..1), read off its word's direction: each is a sum of weights over the (meaning) dimensions,
 *  then the kind's own (PLAY_KIND_PROPS) on top. The world answers them (kit/thing-world.ts): weight sinks, floats rises,
 *  wind takes what is light, lights pushes back the dark, rings is heard, holds and sticks catch, spans reaches across. */
export const PLAY_PROPS: Record<string, PropRule> = {
  weight: { base: .45, dims: { hard: .7, big: .45, home: .3, wood: .2, air: -.7, soft: -.45, magic: -.1 } },
  floats: { base: 0, dims: { air: 1.1, soft: .3, round: .2, hard: -.4 } },
  flies: { base: 0, dims: { air: .9, beast: .5, ride: .2 } },
  lights: { base: 0, dims: { shine: 1.3, warm: .3 } },
  burns: { base: 0, dims: { warm: 1.1, shine: .2, cold: -.8, water: -.6 } },
  reflects: { base: 0, dims: { shine: .5, hard: .5, cold: .3, flat: .3 } },
  holds: { base: 0, dims: { home: .6, wear: .7, sit: .5, round: .2 } },
  carries: { base: 0, dims: { ride: 1.3 } },
  sticks: { base: 0, dims: { food: .5, soft: .4, life: .2 } },
  grows: { base: 0, dims: { life: 1.1 } },
  rings: { base: 0, dims: { ring: 1.3 } },
  spans: { base: 0, dims: { cross: 1.2, long: .7 } },
  alive: { base: 0, dims: { beast: 1.2, life: .5 } },
  tall: { base: 0, dims: { tall: 1.2, big: .3 } },
};
/** what each kind brings to the card whatever the word (so a made-up word that flies, flies) */
export const PLAY_KIND_PROPS: Record<string, Record<string, number>> = {
  flies: { flies: 1, alive: .8, weight: .2 }, floats: { floats: 1, weight: .1 }, lights: { lights: 1, burns: .3 }, bridges: { spans: 1, weight: .6 },
  carries: { carries: 1, floats: .5 }, follows: { alive: 1 }, blocks: { weight: .9, tall: .6 }, rings: { rings: 1 }, climbs: { tall: 1, weight: .7 }, grows: { grows: 1, sticks: .4, alive: .4 },
  eats: { sticks: .6, weight: .3 }, catches: { holds: 1, weight: .2, spans: .2 }, confused: { alive: .5, weight: .25 },
};
/** a painted thing's kind from what it already does in the catalogue (DREAM_WORDS archetypes), before its word's direction */
export const PLAY_ARCHETYPE_KIND: Record<string, string> = { span: 'bridges', light: 'lights', climb: 'climbs', sound: 'rings' };
/** a painted carrying thing's kind by how it moves */
export const PLAY_MOVES_KIND: Record<string, string> = { fly: 'flies', float: 'floats', roll: 'carries' };

/** each kind's body of letters (kit/letter-creature.ts plans) and colour */
export const PLAY_BODIES: Record<string, { plan: string; colour: string }> = {
  flies: { plan: 'wings', colour: '#3fd2ff' }, floats: { plan: 'balloon', colour: '#ff7ac8' }, lights: { plan: 'halo', colour: '#ffcf3a' },
  bridges: { plan: 'deck', colour: '#ffb02e' }, carries: { plan: 'boat', colour: '#2fe0a8' }, follows: { plan: 'worm', colour: '#ff8a3d' },
  blocks: { plan: 'wall', colour: '#9a7bff' }, rings: { plan: 'bell', colour: '#ffe066' }, climbs: { plan: 'stack', colour: '#7be05a' }, grows: { plan: 'sprout', colour: '#5fe08a' },
  eats: { plan: 'halo', colour: '#ffa35c' }, catches: { plan: 'deck', colour: '#8fd8ff' }, confused: { plan: 'worm', colour: '#c9b8ff' },
};

/** words that are acts on what he made last, not things (the whole line, or with fillers) */
export const PLAY_ACTS: Record<string, 'bigger' | 'many' | 'ride' | 'smaller'> = {
  bigger: 'bigger', grow: 'bigger', huge: 'bigger', giant: 'bigger', enormous: 'bigger', biggest: 'bigger', massive: 'bigger', larger: 'bigger', gigantic: 'bigger', colossal: 'bigger', up: 'bigger',
  many: 'many', more: 'many', flock: 'many', lots: 'many', hundred: 'many', loads: 'many', again: 'many', multiply: 'many', swarm: 'many', herd: 'many',
  ride: 'ride', hop: 'ride', climb: 'ride', mount: 'ride', board: 'ride', go: 'ride', fly: 'ride', sail: 'ride', away: 'ride',
  smaller: 'smaller', shrink: 'smaller', tiny: 'smaller', little: 'smaller',
};
/** words that never carry meaning in a line (beside the dream rules' fillers) */
export const PLAY_STOP = ['let', 'lets', 'us', 'it', 'its', 'one', 'them', 'they', 'him', 'her', 'on', 'onto', 'up', 'please', 'now', 'really', 'super', 'so', 'very', 'just', 'like', 'make', 'made', 'create', 'summon', 'bring', 'conjure', 'spawn', 'want', 'wanna', 'need', 'and', 'or', 'but', 'ok', 'okay', 'oh', 'hey', 'hi', 'hello', 'yes', 'no', 'what', 'how', 'why', 'who', 'do', 'does', 'did', 'have', 'has', 'are', 'am', 'was', 'were', 'be', 'will', 'would', 'should', 'could', 'into', 'out', 'over', 'under', 'all', 'everything', 'something', 'thing', 'things', 'stuff'];

/** the limits that exist and are far away in the powerful minutes (nothing runs out) */
export const PLAY_LIMITS = { beads: 64, ribbon: 40, maxThings: 28,
  /** (task LN1) the tree's leaf masses, by their name in the scene: nothing is made in them */ canopy: 'oa-canopy-body',
  /** (task WL1, LN1-D6) the court's gate, where the bells hang: nothing made is stood before it (x, z; half its width, its height) */ gate: { at: [1.25, -2.1] as [number, number], r: 1.7, h: 3.2 } };
/** (task LN1) number words beside the catalogue's own two to five (a hundred is as many as the court holds) */
export const PLAY_NUMBERS: Record<string, number> = { six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, eighteen: 18, twenty: 20, hundred: 24, thousand: 24,
  '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, '11': 11, '12': 12, '15': 15, '20': 20, '100': 24 };
/** (task LN1) flat things that keep their face to the player as they fly; things with wings, and which of their parts those are */
export const PLAY_FACES = ['kite', 'star', 'moon', 'plane', 'umbrella', 'flag', 'butterfly'];
export const PLAY_FLAPS: Record<string, number[]> = {};   // (task QM1, AS1-R3) the bird's wings are in MADE_MOVES (worlds/first-words-made.ts) with the rest of it

/** the three acts' sizes */
export const PLAY_ACT_LOOK = { biggerTo: 11, biggerSecs: 1.6, manyCount: 12, rideSecs: 9, rideHigh: 3.4, rideRadius: 4.2, smallerTo: .35,
  /** a flying thing's height and the circle it keeps round where it was made (near him, low enough to see) */
  hover: [1.7, 2.4] as [number, number], circle: [.45, .8] as [number, number],
  /** (task LN1) how high the lowest part of what flies hangs over the ground (m) */ overHeads: 2 };

/** Mira's page, loose in the wind: where it wanders (the court's middle, above reach) and what catches it.
 *  `catches`: the first rule a made thing meets (by its properties) is how it catches the page; `how` names the motion. */
export const PLAY_PAGE = {
  centre: [1, 0, 1] as [number, number, number], wander: [5.5, 5.5] as [number, number], height: [2.6, 4.2] as [number, number], speed: .55,
  reachSlack: 2.2,
  /** (task LN1) how near the page must drift to a made thing that flies for it to go and take it (m) */ wingbeat: 1.8,
  /** when Mira's page comes loose (21 Dec, Desmic: the player must have time to enjoy the power; a quick player had about
   *  seven seconds of it). Seconds are of real play, never of the opening film: after `made` things and `after` s, a
   *  breath (`breath` s) after the last making; or by itself at `alone` s */
  loose: { made: 4, after: 60, breath: 2.5, alone: 100 },
  catches: [
    { how: 'fetch', when: { flies: .5 }, line: 'It went and got it. Good… whatever you are.' },
    { how: 'fetch', when: { alive: .7 }, line: 'Don’t chew it!' },   // (task RP1)
    { how: 'snag', when: { tall: .55 }, line: 'Thank you, tall thing.' },   // (task RP1)
    { how: 'stick', when: { sticks: .45 }, line: 'Stuck. Sticky. Saved.' },
    { how: 'hold', when: { holds: .45 }, line: 'It fell right in. Like it was meant to.' },
    { how: 'lift', when: { floats: .5 }, line: 'I’ll take that.' },   // (task RP1)
    { how: 'block', when: { weight: .7 }, line: 'You all right, page?' },   // (task RP1)
    { how: 'sing', when: { rings: .6 }, line: 'The page heard that. It came down to listen.' },
    { how: 'snag', when: { big: 1 }, line: 'Subtle.' },   // (task RP1)
  ] as { how: string; when: Record<string, number>; line: string }[],
  pageWord: 'kite',
};

/** the town's reaction to the player's own making in the powerful minutes (barks of passers-by; a few, never a script) */
export const PLAY_TOWN = {
  made: ['Is it staying?', 'Did the new one say that?', 'Does it bite?', 'Again! Do it again!', 'That is not how those work.', 'Oh, it has eyes.', 'Somebody write that down.'],   // (task LX1) (task RP1)
  bigger: ['That won’t fit through the arch.', 'Mind the roofs!', 'That is a lot of thing.'],   // (task LX1) (task RP1)
  many: ['How many is that?', 'Who’s feeding all of those?'],   // (task RP1)
  ride: ['It lets him ride it?', 'Is there a queue?'],   // (task RP1)
};

/** Zip's lines in the play (barks); `{w}` is the word, `{k}` its kind */
export const PLAY_LINES: Record<string, string> = {
  'creature-flies': 'A {w}. Never met one. It flies, I think.',
  'creature-floats': 'A {w}! It floats. I made it float.',
  'creature-lights': 'A {w}. It shines. I have no idea what it is.',
  'creature-bridges': 'A {w}. It lies down across things. Good {w}.',
  'creature-carries': 'A {w}. I could sit on that.',
  'creature-follows': 'A {w}! It likes me. …Still likes me.',   // (task RP1)
  'creature-blocks': 'A {w}. It is mostly in the way.',
  'creature-rings': 'A {w}. It hums. Loudly.',
  'creature-climbs': 'A {w}. Tall. Tall is good.',
  'creature-grows': 'A {w}. It is growing. Should it be growing?',
  'creature-eats': 'A {w}. I think it’s for eating.',
  'creature-catches': 'A {w}. It wants to catch something.',
  'creature-confused': 'A {w}? It doesn’t know what it is either.',
  'eaten': 'I don’t eat. I ate it anyway.',
  painted: '',
  bigger: 'Bigger. BIGGER.',
  'bigger-none': 'Bigger what? Say a thing first.',
  many: 'One was nice. Twelve is nicer.',
  ride: 'Hold on. Holding on.',
  'ride-none': 'Nothing to ride yet.',
  smaller: 'Smaller. Cute.',
  'squash': 'Sorry, {b}.',   // (task RP1)
  'lifted': 'Hold tight, {b}.',   // (task RP1)
  'gust': '',
  'page-loose': 'Mira’s page! The wind’s got it!',   // (task RP1)
  'page-caught': 'Got it. Mira’s page.',
  'page-miss': '…Nearly.',   // (task RP1)
  // after the Warden
  'lost': '…I’m still in here.',   // (task LX1) (task RP1)
  'loose': 'Just letters. Well. Letters are something.',   // (task RP1)
  'loose-2': 'Letters again. Good for standing on, not much else.',
  'stones': 'Stepping stones. Made of a word I don’t even have.',
  'stones-short': 'Some of a bridge.',   // (task RP1)
  'page-read': '“{w}.” Mira wrote that. I have one word.',
  'met': '“{w}.” Mine now.',
  'heard': '“{w}.” Somebody else’s. I’ll bring it back.',   // (task RP1)
  'borrow-gone': '“{w}”… gone. It was never mine.',   // (task RP1)
  'two-words': 'They’re holding hands.',   // (task RP1)
  'dark-stop': '…Hello?',   // (task RP1)
  'door-stop': 'Rude.',   // (task RP1)
  'gap-stop': 'That goes all the way down.',   // (task RP1)
  'end': 'What am I after? I’ll let you know.',
};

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
  { id: 'gardener', kind: 'voice', at: [4.6, 2.8], who: 'Gardener', words: ['dark', 'bell'], line: 'It went dark when he passed. And the old bell has stopped. It never stops.', reach: 3 },   // (task RP1)
  { id: 'chime', kind: 'touch', at: [5.8, 6.2], words: ['bell'], reach: 1.4 },
  { id: 'lily', kind: 'touch', at: [5.4, 7.6], words: ['leaf'], reach: 1.6 },
  { id: 'bright-bloom', kind: 'sign', at: [-1.4, -1.6], y: 1.05, words: ['bright'], yaw: .3, look: 'bloom' },
  { id: 'bird-perch', kind: 'sign', at: [3.4, -2.4], y: 1.6, words: ['bird'], yaw: -.5, look: 'bird' },
  { id: 'many-petals', kind: 'sign', at: [-2.4, -8.6], y: 1.4, words: ['many'], yaw: .6, look: 'petals' },
  { id: 'tiny-seed', kind: 'sign', at: [3.6, -8.4], y: .9, words: ['tiny'], yaw: -.7, look: 'seed' },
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
      { how: 'light', when: { lights: .5 }, line: 'Light! The dark folds back.' },
      { how: 'burn', when: { burns: .55 }, line: 'Shoo.' },   // (task RP1)
      { how: 'echo', when: { rings: .5 }, line: 'The walls say hello back.' },   // (task RP1)
      { how: 'guide', when: { flies: .6, count: 3 }, line: 'They know the way through. I just follow the flapping.' },
    ],
    refuse: [{ how: 'nope', when: { weight: .75 }, line: 'Still dark. Heavier, though.' }] },   // (task RP1)
  { id: 'door', at: [2.5, 0, -11.2], reach: 3.4, block: [1.2, 3.8, -12.4, -10.8], stop: 'door-stop',
    answers: [
      { how: 'sing', when: { rings: .5 }, line: 'A door with taste.' },   // (task RP1)
      { how: 'latch', when: { flies: .5 }, line: 'Doors never look up.' },   // (task RP1)
      { how: 'slip', when: { tiny: 1 }, line: 'Under it goes. Click. Good small thing.' },   // (task RP1)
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
/** letters as stepping stones over a gap: the most room between two stones, the gap's width (m) */
/** ... loose letters: (task CS2) `view` s the player's own view is kept while a word falls and is read (no coming in on a person);
 *  nobody near them for `settle.after` s, they settle to `settle.to` of their size; (task SW2) `clear` px are kept free round the
 *  newest word by whatever is said while it is read (`view` s); `fold`: s in which a thing hanging before the lens draws in, and out */
export const PLAY_STONES = { step: 1.15, width: 5.4, life: 20, view: 5, clear: 6, fold: [.35, .8], settle: { after: 5, to: .42 },
  /** (task SW3) the colours a word's letters take in turn once most words are gone, and the one before that */
  colours: ['#ffb02e', '#3fd2ff', '#ff7ac8', '#7be05a'], gold: '#ffd36b',
  /** (task SW3) the lens while the stones form and he crosses: `side` m off the line of the stones, `up` m over the ground, looking at
   *  `look` m over it and never further along than `ahead` m past the middle of the way; `rest` s it stays once he is over (or the word
   *  proved short), `back` s in which it goes back to the player's own view */
  shot: { side: 5.2, up: 1.75, look: .55, back: .9, rest: .5, short: 3 },
  /** (task SW2) where a dropped word lies: a word of more than `fit` letters has smaller blocks, down to `least`, so it stays as wide
   *  as one of `fit` (any word with no clean place is tried at `least`, and kept so if it scores `gain` better); the ground weighed, from `near` to `far` m ahead of him and `across` m to either side in
   *  steps of `step`; `edge`: the share of the half view a letter must keep inside; `body`: half his width (m) with his arms;
   *  `apart`: m from him; `thin`: the least a thing over a letter counts, however thin; `low`: things by name one may walk over but
   *  a letter is lost behind or on; `sway`, `person`: how far (m) a hanging thing or a person reaches round its points; `ahead`: s
   *  between the places a walking person will be in that are weighed; `tall`: a letter
   *  taller than this share of the view is too near; `before`: how far (m) in front of a letter the ground is looked at for
   *  something standing; `tries`: places whose ground is looked at; (task SW3) `slice`: ms a frame the weighing may take. Weights a letter: not whole in
   *  the frame, behind him, something over it (by its breadth), under the thumb's stick, too near, bad ground, on or across an older word; a word: whole, each m further, each m aside */
  place: { fit: 5, least: .6, gain: 1.5, near: 1.3, far: 5.5, across: 5.6, step: .2, edge: .9, body: .5, apart: .8, thin: .55, low: ['bare-bed'] as string[], sway: .16, person: .42, ahead: .6, tall: .16, before: [.7, 1.1, 1.6], tries: 400, slice: 3, poor: -40, rest: 40,
    w: { seen: 14, him: 12, over: 12, thumb: 6, tall: 12, ground: 8, old: 2 /* (less than a letter hidden: old rows in the way crumble) */, whole: 3, far: .35, aside: .3 } } };
/** what the ghosts are drawn from in the first minutes, when he knows nearly everything: short sayings of the town */
export const PLAY_ALL_TEXT = `a red kite flies over the long bridge . a big dragon flies high . a tiny bird sings .
many stars light the dark . ride the cloud . a bigger boat carries me . a long bridge over the gap .
a bell rings . the bird flies . many birds fly . a golden star glows . ride the dragon . a tiny boat floats .
the kite flies bigger . a cloud floats over the town . a long ribbon of bells . a bridge of bells .`;
/** words always at hand on the fan in the first minutes (after what he said recently) */
export const PLAY_STAPLES = ['kite', 'dragon', 'cloud', 'bridge', 'star', 'bird', 'boat', 'bell', 'big', 'long', 'many'];
