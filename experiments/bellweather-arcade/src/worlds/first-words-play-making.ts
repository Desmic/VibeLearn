// Data only (split from first-words-play.ts by task SP1; first owner: SY1): the bodies of letters, the acts, the words that carry nothing, the
// numbers, the town's words, and Zip's lines about what he makes. first-words-play.ts gives all of it on under the same names.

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
/** (task LN1) number words beside the catalogue's own two to five (a hundred is as many as the court holds) */
export const PLAY_NUMBERS: Record<string, number> = { six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, eighteen: 18, twenty: 20, hundred: 24, thousand: 24,
  '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, '11': 11, '12': 12, '15': 15, '20': 20, '100': 24 };
/** (task LN1) flat things that keep their face to the player as they fly; things with wings, and which of their parts those are */
export const PLAY_FACES = ['kite', 'star', 'moon', 'plane', 'umbrella', 'flag', 'butterfly'];
export const PLAY_FLAPS: Record<string, number[]> = {};   // (task QM1, AS1-R3) the bird's wings are in MADE_MOVES (worlds/first-words-made.ts) with the rest of it
/** the three acts' sizes */
export const PLAY_ACT_LOOK = { biggerTo: 11, followerTo: 2.8 /* (task FW1, G-GIVEWAY-1) m: what walks beside him */, biggerSecs: 1.6, manyCount: 12, rideSecs: 9, rideHigh: 3.4, rideRadius: 4.2, smallerTo: .35,
  /** a flying thing's height and the circle it keeps round where it was made (near him, low enough to see) */
  hover: [1.7, 2.4] as [number, number], circle: [.45, .8] as [number, number],
  /** (task LN1) how high the lowest part of what flies hangs over the ground (m) */ overHeads: 2 };
/** the town's reaction to the player's own making in the powerful minutes (barks of passers-by; a few, never a script) */
export const PLAY_TOWN = {
  /** (task QM1, AS1-R20: "Does it bite?" of a house) only of what is alive */ alive: ['Does it bite?', 'Oh, it has eyes.'],
  made: ['Is it staying?', 'Did the new one say that?', 'That is not how those work.', 'Somebody write that down.'],   // (task LX1) (task RP1)
  bigger: ['That won’t fit through the arch.', 'Mind the roofs!', 'That is a lot of thing.'],   // (task LX1) (task RP1)
  many: ['How many is that?', 'Who’s feeding all of those?'],   // (task RP1)
  ride: ['It lets him ride it?', 'Is there a queue?'],   // (task RP1)
};

/** (task SP1) joined into PLAY_LINES in first-words-play.ts */
export const PLAY_LINES_MAKING: Record<string, string> = {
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
};
