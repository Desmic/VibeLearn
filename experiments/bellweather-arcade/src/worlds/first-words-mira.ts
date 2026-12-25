// Data only (task MI1): the minute with Mira before the Warden comes (src/city/mira-welcome.ts). What she writes, what she says,
// how long she waits. Every line of hers is short and none of them says what the player is to feel.   (task MI1)

/** what she writes in the air (teal), and what the play is told when his word lands in it */   // (task MI1)
export const MIRA_WRITES = {   // (task MI1)
  coming: 'a dozen', first: ' tiny ', firstSaid: 'dozen tiny', own: 'umbrella',   // (task MI1)
  one: ' …and its mother.', many: ' …and their mother.', motherSaid: 'giant',   // (task MI1)
  last: 'one very patient ',   // (task MI1)
};   // (task MI1)

export const MIRA_SAYS = {   // (task MI1)
  come: 'I’m Mira. Don’t think. Finish it.',   // (task MI1)
  mine: 'Ha! Mine!',   // (task MI1) (her recorded clip)
  swap: 'Now you start one.',   // (task MI1)
  plenty: 'One is plenty.',   // (task MI1) (her own name put in the gap)
  page: 'A kite only flies as long as somebody…',   // (task MI1)
  nearly: 'Nearly done.',   // (task MI1)
  hold: 'Hold on to it for me.',   // (task MI1)
};   // (task MI1)

/** her page: the lines as they stand on it, and nothing after them */
export const MIRA_PAGE = ['A kite only', 'flies as long', 'as somebody'];   // (task MI1)

export const MIRA_TIMES = {   // (task MI1) seconds, metres
  /** she walks at `walk` m/s (when she sets out is the morning's clock's: worlds/first-words-morning-clock.ts) */
  walk: 1.55,   // (task MI1)
  /** letters he has not touched for so long are not typing; she waits so long at most for somebody else's last words */
  stale: 8, manners: 4,   // (task MI1)
  /** he turns her down: more than `follow` m from her for so long */
  away: 10,   // (task MI1)
  /** her last line, his half word on it, stands white for the first `cut` s of the scene */
  cut: 1.4,   // (task MI1)
  /** she waits this long for his word before she fills it in herself */
  patience: 17, patience2: 16,   // (task MI1)
  /** he has gone from her: she comes after him past `follow` m (twice at the most) */
  follow: 5.5, follows: 2,   // (task MI1)
  /** the quiet: nothing is said or asked */
  quiet: 8.5,   // (task MI1)
  /** he drags to look about: her lens lets go, and comes back after so long without a drag */
  looks: 5,   // (task MI1)
  /** while her last line hangs her lens is on when he stands still within this; she does not follow him */
  far: 16,   // (task MI1)
  /** her name turns her head within this */
  hears: 14,   // (task MI1)
};   // (task MI1)

export const MIRA_LOOK = { hers: '#8ff0dc', his: '#ffd36b', edge: 'rgb(40,18,62)', face: 'Caveat Brush' };   // (task MI1)

/** for the voice worker: her lines, with how they are said (`mine` has its clip) */
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [   // (task MI1)
  { speaker: 'Mira', text: MIRA_SAYS.come, direction: 'a little out of breath, mid-thought, already busy with something; the name thrown away, the last two words a dare' },   // (task MI1)
  { speaker: 'Mira', text: MIRA_SAYS.swap, direction: 'still laughing, handing it over' },   // (task MI1)
  { speaker: 'Mira', text: MIRA_SAYS.plenty, direction: 'dry, amused, caught out' },   // (task MI1)
  { speaker: 'Mira', text: MIRA_SAYS.page, direction: 'reading low, to herself; walks up to the missing word and stops there, not a pause for effect' },   // (task MI1)
  { speaker: 'Mira', text: MIRA_SAYS.nearly, direction: 'light and too quick; it is not nearly done and she knows it' },   // (task MI1)
  { speaker: 'Mira', text: MIRA_SAYS.hold, direction: 'offhand, warm, eyes still on the lake' },   // (task MI1)
];   // (task MI1)
