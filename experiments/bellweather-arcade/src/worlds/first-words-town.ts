// Data only (task CT1): the town is people. What a few of them want of him in the morning, for the fun of it; what each one does
// when a fire is made, or a duck; who keeps an absurd thing and what becomes of it; what the neighbours say into being without
// looking up; and how each of them stands after the Warden has gone. kit/who-answers.ts chooses; src/city/town-life.ts acts it.
//
// How it is written. Every line has `how` (for the voice) and every deed `seen`: what is there to see with the line cut, and only
// what a clip, a face, a look or a step can really show (`needs`: the movement that is still missing, and what it would add). Where
// `seen` is enough there is no line. Nobody praises him, nobody explains, nobody asks twice. A thing is met by what it is
// (its kind, what it can do) and only here and there by its word. The world answers what these people mean (THE-STORY [27]),
// so their own sayings are short, vague and never go wrong.
//
// Nobody here has a joke about somebody's people, faith, illness, grief or harm: those words are met with silence (`silent`,
// `silentWords`), whatever size he made them, and a word nobody has sorted is looked at and never laughed at.
//
// Two rhymes run under it and are never pointed at. The old woman asks a thing "And what are you for?" and keeps it with no
// answer; minutes later somebody asks the square the same. And the man of the glass flowers says two words all
// morning, "That's new."; he is one of those who go to the Warden, who has heard everything.
import type { Reply, Said, Turn, Want, TownSpec, OddRule } from '../kit/who-answers';
import type { OpenWaveSpec } from '../kit/open-wave';
import { TOWN_AFTER, TOWN_AFTER_HOW, TOWN_VOICES } from './bellweather-lines';

type V2 = [number, number];
/** what a body does. `clip`: over the whole body, `over`: the arms and chest alone (people/clip-library.ts names; one who sits plays a clip with the arms alone); `feel`: the face
 *  (kit/face-rig.ts, ACTING_FEELINGS); `look`: the thing, him, a person's id, a place of LOOKS or TOWN_LOOKS, their own hands, feet or flowers; `step`: at most so many m toward
 *  the thing, stopping short of it (less than 0: away); `hand`: what is in it (`thing`: the thing made, small); `secs`: how long it is held; `seen`: the picture, in words; `needs`: the movement
 *  nobody has recorded yet. A longer errand: `way`: the points walked to it (and back), at `pace` m/s in the clip `gait` played at `gaitK`; `wait`: s before they set out; `opens`: s after they are there the bed
 *  opens from their hand; `along`: they stand till it does, then keep up with it to this point in the clip `gait`, and `then` is what they do at the end of it */
export interface Deed { clip?: string; over?: string; loop?: boolean; feel?: string; look?: string; step?: number; hand?: string; secs?: number; /** the body turns to him, whatever the eyes are on */ toHim?: boolean; way?: V2[]; pace?: number; gait?: string; gaitK?: number; wait?: number; opens?: number; along?: V2; then?: string; seen: string; needs?: string }
const say = (who: string, text: string, how: string, after = .5): Said => ({ who, text, how, after });
type R = Reply<Deed>;

// ── who speaks with which voice (a speaker of first-words-voice.ts; those marked have none yet: TOWN_UNCAST) ──
export const TOWN_SPEAKERS: Record<string, string> = {
  child: 'Kid', baker: 'Baker', bed: 'Gardener', chatA: 'folk0', chatB: 'Garden-rival', rider: 'Rider', woman: 'OldWoman', glass: 'GlassMan',
  friendA: 'folk1', friendB: 'folk3', benchA: 'Sleeper', benchB: 'folk3', floorA: 'folk2', floorB: 'folk2', stall: 'Neighbour',
  stroll1: 'Walker', stroll2: 'folk3', stroll3: 'folk0', view: 'Neighbour', madeone: 'MadeOne', bigkid: 'BigKid', littlekid: 'LittleKid', singer: 'BellSinger',
};
/** speakers with no voice yet, and who each is (for whoever casts them) */
export const TOWN_UNCAST: Record<string, string> = {
  Rider: 'a lean man who looks seventy and plays harder than anyone; back from surfing a wall of water, hair still wet; tall stories told as plain fact',
  OldWoman: 'a woman who has lived very long and shows it because she likes to, strong and quick, amused by nearly everything; talks to things as she talks to people' /* (task ST1) nobody is frail here */,
  GlassMan: 'an old man who has not spoken yet today; low, a little rusty, quite without emphasis',
  'Garden-rival': 'a broad bearded man, mild and stubborn, who has had this argument for forty years and hopes to have it for forty more',
  Sleeper: 'someone old who dozes on the bench in good clothes; wakes in the middle of a sentence from long ago',
  Walker: 'a tall, polite person who walks the same way every day and is easily persuaded that they are wrong about it',
  MadeOne: 'a mind that began as a machine, long ago, in a tall human body it chose' /* (task ST1) everybody here is recognisably human */ + '; round, slow, kind, a little hollow, like someone speaking into a jug',
  BigKid: 'eleven, bored on purpose, has seen better',
  LittleKid: 'four or five, whispers everything too loudly',
  BellSinger: 'a wiry man of about sixty, hoarse from a hundred years of singing one low note; warm, brief, always half listening to something else',
};

/** where eyes go when it is not a thing or a person: the place at the rim where Mira walked out, at a person's height and never the sky */
export const TOWN_LOOKS: Record<string, [number, number, number]> = { gone: [.6, 1.3, 10.5], bells: [-3.4, 5.6, -2.6], hands: [0, 0, 0], feet: [0, 0, 0], bed: [6.1, .8, -3.6], stone: [12.3, 6.9, -1.25] };

// ── 1. what they want, for fun ──
/** the child. Every answer is some part of a dragon, so a player who never makes one is given one: at the third part it is standing behind him */
const DRAGON = ['dragon', 'dragons', 'wyvern', 'wyrm', 'dinosaur'];
/** not a nice one */
const FIERCE = ['scary', 'evil', 'angry', 'mean', 'bad', 'fierce', 'terrible', 'horrible', 'nasty', 'ugly', 'grumpy', 'wicked', 'furious', 'cruel', 'spooky', 'terrifying', 'frightening', 'dangerous', 'monstrous', 'rude', 'horrid', 'vicious', 'unfriendly', 'naughty'];
const HORRID = [say('child', 'Oh, he’s HORRIBLE.', 'pure joy; the best thing anyone has ever done for them', .8)];
const dragon: Want<Deed> = { id: 'dragon', who: 'child', near: 12, sees: 30, /* (task FW1: a red dragon came 12.4 m from them, and nobody said a word about it) */ patience: 6,
  replies: [
    { id: 'dragon-fierce', who: 'child', words: DRAGON, also: FIERCE, settles: true, do: { clip: 'BackAway', feel: 'shocked', look: 'thing', step: -.9, secs: 4, seen: 'gets exactly what they asked for; backs away from it, step by step, until the old woman is beside them' },
      say: [say('child', '…Put him back.', 'a very small voice, and thrilled', 2.2)] },
    { id: 'dragon-tiny', who: 'child', words: DRAGON, when: { tiny: 1 }, settles: true, do: { clip: 'HappyJump', feel: 'beam', look: 'thing', step: 1, seen: 'goes to it, and then jumps on the spot' }, say: HORRID },
    { id: 'dragon-small-act', who: 'child', words: DRAGON, act: 'smaller', settles: true, do: { clip: 'HappyJump', feel: 'beam', look: 'thing', step: 1, seen: 'goes to it, and then jumps on the spot' }, say: HORRID },
    { id: 'dragon-big', who: 'child', words: DRAGON, act: 'bigger', do: { clip: 'HandsOnHips', feel: 'asking', look: 'thing', step: -.4, seen: 'hands on hips, head back, and back; still not satisfied' }, say: [say('child', 'He’s still nice.', 'straight up at it; a sad fact', 1.6)] },
    { id: 'dragon-many', who: 'child', words: DRAGON, act: 'many', do: { over: 'ShrugM', feel: 'asking', look: 'thing', seen: 'looks at them all, and lets both hands drop' }, say: [say('child', 'They’re ALL nice.', 'despair', 1.4)] },
    { id: 'dragon-first', who: 'child', words: DRAGON, do: { clip: 'HandsOnHips', feel: 'asking', look: 'thing', step: .8, seen: 'goes up to it and looks it over with hands on hips, like somebody buying a horse' }, say: [say('child', '…He’s nice.', 'let down, polite about it; "nice" is the worst word they have', 1.8)] },
    { id: 'dragon-odd', who: 'child', odd: true, piece: 'mum', do: { over: 'PointFwd', feel: 'shocked', look: 'thing', secs: 4, seen: 'points at it, and looks at him to see whether he knows what he has done' }, say: [say('child', 'That’s his MUM.', 'hushed; this is much, much worse than a dragon', 1)] },
    { id: 'part-breath', who: 'child', kinds: ['lights'], piece: 'breath', do: { feel: 'lit', look: 'thing', seen: 'looks at the light as you look at a door that somebody is behind' }, say: [say('child', 'That’s only his breath.', 'an expert; already looking past it for the rest', .9)] },
    { id: 'part-breath-fire', who: 'child', when: { burns: .5 }, piece: 'breath', do: { feel: 'lit', look: 'thing', seen: 'looks at the fire as you look at a door that somebody is behind' }, say: [say('child', 'That’s only his breath.', 'an expert; already looking past it for the rest', .9)] },
    { id: 'part-house', who: 'child', kinds: ['blocks', 'climbs'], piece: 'house', do: { over: 'AskHands', feel: 'asking', look: 'thing', step: 1, seen: 'goes toward it, slower and slower, and stops, a hand half up as if to knock' , needs: 'knocking on something and putting an ear to it' }, say: [say('child', 'Is he in?', 'a whisper', 1.6)] },
    { id: 'part-dinner', who: 'child', kinds: ['eats'], piece: 'dinner', near: 4.5, do: { over: 'ReachOut', feel: 'beam', look: 'thing', step: 2, seen: 'goes to it and has a hand in it before anyone can say anything', needs: 'taking a bite' }, say: [say('child', 'He won’t mind.', 'mouth full', 1.8)] },
    { id: 'part-voice', who: 'child', kinds: ['rings'], piece: 'voice', do: { feel: 'shocked', look: 'woman', seen: 'goes rigid, and looks at the old woman without moving anything else' }, say: [say('child', 'That was him.', 'barely breathing', .7)] },
    { id: 'part-perch', who: 'child', kinds: ['grows', 'bridges', 'carries'], piece: 'tracks', do: { clip: 'CrouchIdle', feel: 'asking', look: 'thing', step: .8, secs: 4, seen: 'gets right down to look at it from below' }, say: [say('child', 'Something’s been sitting on this.', 'a detective, from underneath', 1.4)] },
    // whatever lives: three times over, and never twice the same
    { id: 'part-disguise', who: 'child', kinds: ['follows', 'flies', 'floats'], not: ['lights'], piece: 'disguise', do: { feel: 'asking', look: 'thing', seen: 'narrows their eyes at it; it is some time before anyone blinks' }, say: [say('child', 'He’s pretending.', 'not fooled for a moment', 1.6)] },
    { id: 'part-disguise-2', who: 'child', kinds: ['follows', 'flies', 'floats'], piece: 'slip', do: { over: 'NodYes', feel: 'determined', look: 'thing', seen: 'a slow nod, to it: they both know' }, say: [say('child', 'He’s done the feet wrong.', 'aside, professionally', 1.2)] },
    { id: 'part-disguise-3', who: 'child', kinds: ['follows', 'flies', 'floats'], piece: 'third', do: { feel: 'shocked', look: 'thing', seen: 'has stopped breathing' }, say: [say('child', 'He winked.', 'cannot believe their luck', 1)] },
  ],
  whole: { pieces: 3, reply: { id: 'dragon-whole', who: 'child', settles: true, with: [{ who: 'woman', do: { over: 'NodYes', feel: 'fond', look: 'behind-him', secs: 3, seen: 'follows the child’s eyes to the empty air above his head, and nods to it, as to a neighbour' } }],
    do: { feel: 'shocked', look: 'behind-him', secs: 5, seen: 'stops; looks up, and up, at something very large standing behind him; there is nothing there' }, say: [say('child', 'Don’t turn round.', 'a whisper, lips hardly moving, thrilled to the bone', 1.8)] } },
};

/** the rider dares him. A dare is a boast left where he can hear it. `scale`: how big he said it ("big" is 1.6) */
const BIG = { scale: 1.5 }, UP: Deed = { clip: 'JoyArms', feel: 'lit', look: 'thing', seen: 'nothing for a while; then both arms go up as high as they reach' };
const kite: Want<Deed> = { id: 'kite', who: 'rider', near: 13, patience: 4,
  replies: [
    { id: 'kite-ride', who: 'rider', act: 'ride', settles: true, do: { clip: 'JoyArms', feel: 'lit', look: 'thing', step: 1.2, seen: 'goes after it with both arms up to be let on' }, say: [say('rider', 'Shove up!', 'shouted after it; seventy going on nine', .8)] },
    { id: 'kite-weather', who: 'rider', when: { ...BIG, flies: .5 }, settles: true, do: UP, say: [say('rider', 'There. That’s weather.', 'quiet, beaten and delighted; one player to another', 2.2)] },
    { id: 'kite-weather-lift', who: 'rider', when: { ...BIG, floats: .5 }, settles: true, do: UP, say: [say('rider', 'There. That’s weather.', 'quiet, beaten and delighted; one player to another', 2.2)] },
    { id: 'kite-weather-word', who: 'rider', words: ['kite', 'kites'], when: BIG, settles: true, do: UP, say: [say('rider', 'There. That’s weather.', 'quiet, beaten and delighted; one player to another', 2.2)] },
    { id: 'kite-odd', who: 'rider', odd: true, settles: true, do: { clip: 'JoyArms', feel: 'lit', look: 'thing', seen: 'both arms straight up; he had not thought of that' }, say: [say('rider', 'Do they come in my size?', 'instantly, deeply envious', 1.6)] },
    { id: 'kite-anything', who: 'rider', when: BIG, settles: true, do: { clip: 'JoyArms', feel: 'lit', look: 'thing', step: -.5, seen: 'steps back to see the top of it, and flings both arms up' }, say: [say('rider', 'Put a string on it!', 'the best idea he has heard this century', 1.6)] },
    { id: 'kite-many', who: 'rider', act: 'many', settles: true, do: { clip: 'JoyArms', feel: 'lit', look: 'thing', seen: 'both arms up, and then he has run out of arms' }, say: [say('rider', 'That’s cheating. Don’t stop.', 'outraged for two words, greedy for two', 1.2)] },
    { id: 'kite-tiny', who: 'rider', when: { tiny: 1 }, do: { over: 'HandChest', feel: 'pressed', look: 'thing', secs: 3, seen: 'looks for it, finds it, and stops where he is, a hand to his chest' }, say: [say('rider', 'I nearly breathed it in.', 'hardly moving his lips', 1.2)] },
    { id: 'kite-kite', who: 'rider', words: ['kite', 'kites'], do: { over: 'NodYes', feel: 'fond', look: 'thing', seen: 'looks it up and down, nodding, as one looks at a friend’s new baby' }, say: [say('rider', 'That’s a bookmark.', 'fondly, no malice at all', 1.4)] },
    { id: 'kite-flies', who: 'rider', kinds: ['flies', 'floats'], do: { feel: 'fond', look: 'thing', seen: 'looks at the thing in the air, and then down at his own coat', needs: 'shaking out a sleeve and looking up it' }, say: [say('rider', 'I’ve had bigger up my sleeve.', 'perfectly serious; he has', 1.4)] },
    { id: 'kite-heavy', who: 'rider', when: { weight: .7 }, do: { over: 'HandsOnHips', feel: 'determined', look: 'thing', secs: 4, seen: 'hands on hips, working it out' }, say: [say('rider', 'That’ll want a run-up.', 'no doubt whatever that it can be done', 1.4)] },
    { id: 'kite-alive', who: 'rider', when: { alive: .5 }, do: { over: 'AskHands', feel: 'curious', look: 'thing', secs: 4, seen: 'opens both hands to it, politely' }, say: [say('rider', 'Has anybody asked it?', 'reasonable; some of them can', 1.2)] },
    { id: 'kite-wait', who: 'rider', not: ['flies', 'floats'], do: { over: 'ShadeEyes', feel: 'far', look: 'sky', secs: 4, seen: 'shades his eyes at the empty sky over it, ready' }, say: [say('rider', 'Give it a minute.', 'patient; everything flies once', 1.8)] },
  ],
};

/** the two who cannot agree whose garden is stranger. He brings the evidence. The evidence both of them back away from wins */
const garden: Want<Deed> = { id: 'garden', who: 'chatA', near: 11, patience: 3,
  replies: [
    { id: 'garden-odd', who: 'chatA', odd: true, settles: true, with: [{ who: 'chatB', do: { clip: 'BackAway', feel: 'shocked', look: 'thing', step: -.6, seen: 'one step back, in time with the other' } }], do: { clip: 'BackAway', feel: 'shocked', look: 'thing', step: -.6, secs: 6, seen: 'one step back; a long look' },
      say: [say('chatA', 'Not mine.', 'at once', .6), say('chatB', 'Not mine.', 'on the heels of it', 1.4), say('chatA', '…Could be mine.', 'having thought about how it would look by the gate', 5)] },
    { id: 'garden-grows', who: 'chatB', kinds: ['grows'], with: [{ who: 'chatA', do: { over: 'PointFwd', feel: 'determined', look: 'thing', seen: 'points at it' } }], do: { over: 'PointFwd', feel: 'determined', look: 'thing', seen: 'points at it too' },
      say: [say('chatA', 'That’s mine. It got out.', 'pleased, as of a clever dog', .5), say('chatB', 'That’s mine. I let it out.', 'mild; unbeatable', 2.6)] },
    { id: 'garden-alive', who: 'chatB', kinds: ['follows', 'carries'], when: { alive: .5 }, do: { feel: 'worried', look: 'chatA', secs: 4, seen: 'takes his eyes off it carefully and looks at the other instead' }, say: [say('chatB', 'Say nothing. It’ll tell the roses.', 'hardly moving his beard', 1)] },
    { id: 'garden-solid', who: 'chatA', kinds: ['blocks', 'climbs', 'bridges'], with: [{ who: 'chatB', do: { over: 'ShrugM', feel: 'plain', look: 'thing', seen: 'a slow shrug' } }], do: { over: 'HandsOnHips', feel: 'curious', look: 'thing', step: .5, seen: 'a step toward it, hands on hips' },
      say: [say('chatA', 'Is that a shed?', 'giving it every chance', .8), say('chatB', 'It’s a mood.', 'he has one just like it', 2.6)] },
    { id: 'garden-food', who: 'chatA', kinds: ['eats'], with: [{ who: 'chatB', do: { feel: 'pressed', look: 'feet', seen: 'studies his shoes' } }], do: { feel: 'curious', look: 'chatB', seen: 'looks from it to the other, slowly' },
      say: [say('chatA', 'You grow those?', 'the first news in forty years', .8), say('chatB', 'Not on purpose.', 'to his shoes', 2.6)] },
    { id: 'garden-weed', who: 'chatB', do: { over: 'HeadShake', feel: 'plain', look: 'thing', seen: 'a slow shake of the head' }, say: [say('chatB', 'That’s a weed, where I am.', 'not boasting; tired of pulling them up', 1)] },
  ],
};
/** the bell-singer, up on the stone over the water with the old bell: after one note for a century, and it is lower than anything anybody has brought. It is
 *  the one want that is met without a word. Whoever builds the stone hands them over (town-life.ts `join`); until then nobody asks */
const note: Want<Deed> = { id: 'note', who: 'singer', near: 5, patience: 4,
  replies: [
    { id: 'note-there', who: 'singer', kinds: ['rings'], when: BIG, settles: true, do: { over: 'HandChest', feel: 'inward', look: 'feet', secs: 9, seen: 'does not sing; stands with a hand to the chest until it has quite gone, and some time after' } },
    { id: 'note-bigger', who: 'singer', kinds: ['rings'], act: 'bigger', settles: true, do: { over: 'HandChest', feel: 'inward', look: 'feet', secs: 9, seen: 'does not sing; stands with a hand to the chest until it has quite gone, and some time after' } },
    { id: 'note-tiny', who: 'singer', kinds: ['rings'], when: { tiny: 1 }, do: { feel: 'softLaugh', look: 'thing', secs: 4, seen: 'looks for it, and laughs without a sound' }, say: [say('singer', 'Ask it again when it’s grown.', 'kindly; will be here', 1.6)] },
    { id: 'note-rings', who: 'singer', kinds: ['rings'], do: { over: 'HeadShake', feel: 'inward', look: 'thing', secs: 5, seen: 'eyes nearly shut; to the end of it; and a small shake of the head' }, say: [say('singer', 'That’s the one next to it.', 'sincerely impressed; nobody gets that close', 3)] },
    { id: 'note-paper', who: 'singer', words: ['kite', 'balloon'], do: { feel: 'plain', look: 'thing', secs: 4, seen: 'listens to it, politely, for as long as anyone could' }, say: [say('singer', 'No. Nice and quiet, though.', 'finding something good to say', 2.6)] },   // (task CT1) whatever flies counts as alive in the play; these two have no stomach
    { id: 'note-alive', who: 'singer', when: { alive: .5 }, do: { feel: 'curious', look: 'thing', secs: 5, seen: 'bends toward it, an ear first' }, say: [say('singer', 'Go on. From the stomach.', 'to it; a teacher', 1.4)] },
    { id: 'note-heavy', who: 'singer', when: { weight: .6 }, do: { over: 'NodYes', feel: 'determined', look: 'thing', secs: 4, seen: 'looks it over, nodding' }, say: [say('singer', 'It might, if you dropped it.', 'considering the drop, which is considerable', 1.6)] },
    { id: 'note-any', who: 'singer', do: { feel: 'plain', look: 'thing', secs: 4, seen: 'listens to it, politely, for as long as anyone could' }, say: [say('singer', 'No. Nice and quiet, though.', 'finding something good to say', 2.6)] },
  ] };
export const TOWN_WANTS = [dragon, kite, garden, note];
/** the two with the gardens, from the far end of the court to where people pass on the way to the rail (x, z, and which way they face) */
export const TOWN_MOVES: Record<string, { at: V2; face: number }> = { chatA: { at: [5.0, -1.75], face: -1.8 }, chatB: { at: [6.0, -1.6], face: 1.8 } };

// ── 2. somebody keeps it: the old woman ──
/** it shrinks into her hands as she takes it: `TOWN_TIMES.keepSize` */
const TAKES: Deed = { clip: 'ReachOut', feel: 'softLaugh', look: 'thing', hand: 'thing', toHim: true, secs: 8,
  seen: 'holds out both hands, and it comes to her, smaller and smaller, until it is in them; looks at it, laughing; and does not give it back', needs: 'turning a small thing over in both hands to look underneath' };
const FOR = [say('woman', 'And what are you for?', 'to the thing, not to him; still laughing; she would be sorry if it had an answer', 3.6)];
/** what cannot be taken in two hands. A tiny one of anything can */
const HANDS = { scale: 1.5, count: 3 }, HELD = { ...HANDS, weight: .6, tall: .6, burns: .7 };
const GIFTS: R[] = [
  { id: 'gift-tiny', who: 'woman', keeps: true, once: true, when: { tiny: 1 }, below: HANDS, near: 6.5, do: TAKES, say: FOR },
  { id: 'gift', who: 'woman', keeps: true, once: true, odd: true, below: HELD, near: 4.6, do: TAKES, say: FOR },
  // nothing odd ever comes: the fourth thing small enough to hold will do
  { id: 'gift-any', who: 'woman', keeps: true, once: true, after: 4, kinds: ['eats', 'lights', 'grows', 'rings', 'floats'], below: { ...HELD, tall: .4 }, near: 4.6, do: TAKES, say: FOR },
  { id: 'gift-any-alive', who: 'woman', keeps: true, once: true, after: 4, kinds: ['follows'], below: { ...HELD, weight: .3 }, near: 4.6, do: TAKES, say: FOR },
];
/** and what her morning is like with it in it, a minute later, as he passes; once */
const KEPT: Turn<Deed>[] = [
  { id: 'kept-alive', who: 'woman', near: 5, kept: true, since: 40, kinds: ['follows', 'flies'], do: { over: 'PointFwd', feel: 'fond', look: 'baker', hand: 'thing', secs: 6, seen: 'has it in one hand and points somebody out to it with the other' },
    say: [say('woman', 'That’s the baker. That one never sits down.', 'low, to it, introducing the neighbours', 1)] },
  { id: 'kept-food', who: 'woman', near: 5, kept: true, since: 40, kinds: ['eats'], do: { over: 'HeadShake', feel: 'fond', look: 'child', hand: 'thing', secs: 5, seen: 'shakes her head at the child, who is looking at it' }, say: [say('woman', 'I couldn’t. Look at its face.', 'firm, to the child', 1)] },
  { id: 'kept-rings', who: 'woman', near: 5, kept: true, since: 40, kinds: ['rings'], do: { over: 'HandChest', feel: 'pressed', look: 'rider', hand: 'thing', secs: 5, seen: 'looks up from it at the rider in the middle of his wave' }, say: [say('woman', 'Shh. It’s thinking.', 'to the rider; she means it', .8)] },
  { id: 'kept-light', who: 'woman', near: 5, kept: true, since: 40, kinds: ['lights'], do: { feel: 'fond', look: 'child', hand: 'thing', secs: 6, seen: 'holds it where the child can see it; neither says a thing' } },
  { id: 'kept-up', who: 'woman', near: 5, kept: true, since: 40, kinds: ['floats'], do: { feel: 'fond', look: 'hands', hand: 'thing', secs: 6, seen: 'looks at it; it is still there; she is pleased' , needs: 'an arm that is tugged upward' } },
  { id: 'kept-grows', who: 'woman', near: 5, kept: true, since: 40, kinds: ['grows'], do: { feel: 'fond', look: 'sky', hand: 'thing', secs: 6, seen: 'looks up to see where the sun is, for it' } },
  { id: 'kept-any', who: 'woman', near: 5, kept: true, since: 40, do: { clip: 'ReachOut', feel: 'fond', look: 'zip', hand: 'thing', toHim: true, secs: 5, seen: 'holds it out to show him, as if he had never seen it' }, say: [say('woman', 'It doesn’t do anything. Look.', 'the highest praise she has', 1)] },
];

// ── 3. they can tell a fire from a duck ──
const REPLIES: R[] = [
  // the odd thing. Two words from a man who has not looked up all morning; the rest of them make the noise
  { id: 'odd-new', who: 'glass', odd: true, once: true, near: 9, with: [{ who: 'rider', do: { clip: 'JoyArms', feel: 'lit', look: 'thing', seen: 'both arms straight up' } }, { who: 'child', do: { clip: 'HappyJump', feel: 'beam', look: 'thing', seen: 'jumps, and jumps' } }],
    do: { feel: 'about', look: 'thing', secs: 5, seen: 'he looks at it, straight at it, for the first time at anything but the lake' }, say: [say('glass', 'That’s new.', 'low, almost to himself; said as another man might say "land"', 1.6)] },
  { id: 'odd-slower', who: 'friendA', odd: true, once: true, do: { over: 'AskHands', feel: 'asking', look: 'zip', secs: 4, seen: 'both hands out to him, asking' }, say: [say('friendA', 'Say it again. Slower.', 'wanting to have it by heart before lunch', 1)] },
  { id: 'odd-cheer', who: 'rider', odd: true, do: { clip: 'JoyArms', feel: 'lit', look: 'thing', seen: 'both arms straight up' } },

  // love, which is not a fire: nobody says a thing, and nobody else is in it
  { id: 'love', who: 'friendA', words: ['love', 'loves', 'kiss', 'hug', 'heart', 'hearts', 'friend', 'friends', 'friendship'], alone: true, near: 14, do: { over: 'HandChest', feel: 'about', look: 'friendB', secs: 6, seen: 'does not look at it at all; looks at the friend beside them, who is looking at it' } },

  // a duck
  { id: 'duck', who: 'friendB', words: ['duck', 'ducks', 'duckling'], once: true, near: 10, with: [{ who: 'friendA', do: { clip: 'Duck', feel: 'shocked', look: 'feet', secs: 3, seen: 'throws both arms over their head and drops' } }], do: { feel: 'quiet', look: 'thing', seen: 'sees it over the other’s shoulder' },
    say: [say('friendB', 'Duck.', 'mildly remarking on one', .4), say('friendB', 'No. A duck.', 'to somebody now on the floor', 3)] },
  { id: 'alive-ask', who: 'floorA', kinds: ['follows', 'carries'], when: { alive: .5 }, below: HANDS, near: 9, do: { over: 'AskHands', feel: 'curious', look: 'thing', secs: 5, seen: 'opens a hand to it and waits for the answer' }, say: [say('floorA', 'Are you from the lake?', 'courteous; to the creature, as to a stranger on a bench', 1)] },
  { id: 'alive-walk', who: 'friendB', kinds: ['follows'], when: { alive: .5 }, near: 9, do: { feel: 'softLaugh', look: 'thing', secs: 4, seen: 'watches it go, looks at her friend, and has to look away' }, say: [say('friendB', 'It’s got your walk.', 'to her friend, helplessly', 1.4)] },
  { id: 'alive-shoes', who: 'benchB', kinds: ['follows'], do: { feel: 'quiet', look: 'thing', seen: 'moves nothing but the eyes to see it by' } },
  { id: 'confused', who: 'view', kinds: ['confused'], near: 14, do: { feel: 'curious', look: 'thing', seen: 'turns to it, and gives it time' } },
  { id: 'confused-near', who: 'stroll1', kinds: ['confused'], do: { feel: 'curious', look: 'thing', secs: 4, seen: 'stops, to let it go first' } },

  // fire and light
  { id: 'fire-hands', who: 'benchA', when: { burns: .5 }, below: { tiny: 1 }, do: { over: 'ReachOut', feel: 'eased', look: 'thing', secs: 7, seen: 'holds both hands out to it from where they sit' } },
  { id: 'fire-child', who: 'woman', when: { burns: .5 }, do: { over: 'HeadShake', feel: 'fond', look: 'child', secs: 4, seen: 'looks at the child, who is looking at the fire, and shakes her head' } },
  { id: 'fire-bread', who: 'baker', when: { burns: .7 }, do: { over: 'ReachOut', feel: 'determined', look: 'thing', step: 1, secs: 5, seen: 'a step toward it, and a palm held out to the heat' }, say: [say('baker', 'Four minutes, in that.', 'professional; to nobody', 1.6)] },
  { id: 'light-glass', who: 'glass', kinds: ['lights'], below: { burns: .7 }, do: { feel: 'far', look: 'flowers', secs: 6, seen: 'looks at the light in the glass flower he is holding, and not at the light', needs: 'holding the flower up between his eye and the light' } },
  { id: 'light-shade', who: 'friendB', kinds: ['lights'], do: { over: 'ShadeEyes', feel: 'quiet', look: 'thing', secs: 3, seen: 'a hand up against it' } },

  // in the air
  { id: 'flies-low', who: 'benchB', kinds: ['flies'], near: 5, do: { over: 'Duck', feel: 'shocked', look: 'thing', secs: 2.8, seen: 'arms over their head as it goes by' } },
  { id: 'flies-follow', who: 'rider', kinds: ['flies', 'floats'], do: { over: 'ShadeEyes', feel: 'lit', look: 'thing', secs: 5, seen: 'stops telling it, and shades his eyes to follow it' } },
  { id: 'floats-breath', who: 'friendA', kinds: ['floats'], do: { feel: 'pressed', look: 'thing', secs: 4, seen: 'watches it with lips pressed shut, so as not to blow it away' } },

  // to eat
  { id: 'food-salt', who: 'baker', kinds: ['eats'], near: 4.5, do: { over: 'ReachOut', feel: 'determined', look: 'thing', step: 2, secs: 5, seen: 'goes to it, puts a hand to it, and thinks', needs: 'breaking a corner off and tasting it' }, say: [say('baker', 'Needs salt.', 'final', 2)] },
  { id: 'food-far', who: 'baker', kinds: ['eats'], do: { over: 'HandsOnHips', feel: 'determined', look: 'thing', secs: 4, seen: 'hands on her hips, at another person’s cooking' } },
  { id: 'food-stall', who: 'stall', kinds: ['eats'], do: { feel: 'warm', look: 'thing', step: .8, seen: 'turns to it and comes a step nearer' } },

  // that ring
  { id: 'ring-wakes', who: 'benchA', kinds: ['rings'], do: { over: 'Startle', feel: 'shocked', look: 'thing', secs: 3, seen: 'wakes all at once' }, say: [say('benchA', 'I’m up. I’m up.', 'to someone who is not there and has not been for years', .8)] },
  { id: 'ring-listen', who: 'friendB', kinds: ['rings'], do: { feel: 'inward', look: 'hands', secs: 5, seen: 'stops, and listens to the end of it' } },

  // that stand in the way
  { id: 'solid-always', who: 'stroll1', kinds: ['blocks'], near: 10, do: { clip: 'HandsOnHips', feel: 'curious', look: 'thing', secs: 5, seen: 'stops walking, and looks at it, hands on hips' }, say: [say('stroll1', 'Has that always been there?', 'ready to be told yes', 1.6)] },
  { id: 'solid-look', who: 'stall', kinds: ['blocks', 'climbs'], do: { over: 'FoldArms', feel: 'plain', look: 'thing', secs: 6, seen: 'folds their arms at it, as one does at building work' } },
  { id: 'tall-see', who: 'floorB', kinds: ['climbs'], near: 12, do: { over: 'ShadeEyes', feel: 'curious', look: 'thing', secs: 4, seen: 'a hand up to see the top of it' } },
  { id: 'bridge-foot', who: 'stroll2', kinds: ['bridges'], near: 10, do: { over: 'AskHands', feel: 'curious', look: 'thing', step: 1, secs: 5, seen: 'goes toward it, stops, and looks at where it goes', needs: 'walking the length of a thing somebody has made, and back' } },
  { id: 'carries-lift', who: 'stroll3', kinds: ['carries'], near: 12.5, do: { over: 'WaveSmall', feel: 'warm', look: 'thing', secs: 4, seen: 'flags it down' }, say: [say('stroll3', 'Are you going by the lake?', 'one hand up, in no hurry', .8)] },
  { id: 'carries-up', who: 'child', kinds: ['carries'], do: { over: 'ReachUp', feel: 'determined', look: 'thing', step: 1, secs: 4, seen: 'goes for it with both arms up, to be lifted on' } },
  { id: 'catches-round', who: 'stroll2', kinds: ['catches'], near: 10, do: { feel: 'worried', look: 'thing', step: -.6, secs: 4, seen: 'stops, and takes a step back from it' } },

  // that grow
  { id: 'grows-bed', who: 'bed', kinds: ['grows'], near: 11, do: { clip: 'HandsOnHips', feel: 'plain', look: 'thing', secs: 6, seen: 'straightens up out of the flowers, hands on hips, and looks at it' }, say: [say('bed', 'I’ve been on these since spring.', 'no complaint in it. Some', 2.2)] },
  { id: 'grows-smell', who: 'friendB', kinds: ['grows'], do: { feel: 'eased', look: 'thing', step: .8, seen: 'comes nearer to it, eyes nearly shut' } },

  // very large, very many, very small
  { id: 'big-shade', who: 'floorA', when: BIG, near: 12, do: { feel: 'eased', look: 'thing', secs: 5, seen: 'looks up at it from the ground, and settles' }, say: [say('floorA', 'Oh, lovely. Shade.', 'from the ground', 1.4)] },
  { id: 'big-step', who: 'friendA', when: { big: 1 }, do: { clip: 'BackAway', feel: 'shocked', look: 'thing', step: -.8, seen: 'steps back, and back' } },
  { id: 'many-count', who: 'floorB', when: { count: 3 }, near: 12, do: { over: 'PointFwd', feel: 'determined', look: 'thing', secs: 6, seen: 'counting them with a finger' }, say: [say('floorB', 'Nine, ten… you moved.', 'to one of them in particular', 2.4)] },
  { id: 'tiny-kneel', who: 'friendA', when: { tiny: 1 }, near: 5, do: { clip: 'KneelIdle', feel: 'fond', look: 'thing', step: 2, secs: 5, seen: 'goes over, and down on one knee to it' }, say: [say('friendA', 'Don’t get up.', 'to it; hardly a voice at all', 2.2)] },

  // a ride
  { id: 'ride-hold', who: 'woman', act: 'ride', do: { over: 'HandChest', feel: 'softLaugh', look: 'zip', secs: 5, seen: 'a hand to her chest as he goes over, and her head goes round with him all the way' } },
];
/** what makes a thing odd: where the word and what was said with it pull apart. Nothing is shown of the reckoning. (A word nobody has sorted is never odd: kit/who-answers.ts) */
export const TOWN_ODD: OddRule[] = [
  { kinds: ['blocks', 'climbs', 'bridges'], when: { tiny: 1 }, add: 1 },
  { kinds: ['eats', 'grows', 'follows'], when: { big: 1 }, add: 1 },
  { kinds: ['floats'], when: { alive: .5 }, add: 1 }, { kinds: ['floats'], when: { weight: .4 }, add: 1 }, { kinds: ['floats'], when: { sticks: .5 }, add: 1 },
  { kinds: ['follows', 'grows', 'eats', 'blocks'], when: { lights: .6 }, add: 1 },
  { kinds: ['eats', 'blocks', 'climbs', 'follows'], when: { long: 1 }, add: 1 },
  { not: ['flies', 'floats', 'lights', 'grows'], when: { count: 6 }, add: 1 },
];

// ── 4. they make things too, and hardly look up ──
export const TOWN_TURNS: Turn<Deed>[] = [
  // the wants, spoken when he is near and nothing else is going on
  { id: 'ask-dragon', who: 'child', near: 7, opens: 'dragon', from: 26, made: 2, do: { over: 'AskHands', feel: 'asking', look: 'zip', step: .8, secs: 4, seen: 'comes a step out to him, hands open' }, say: [say('child', 'Can you do a dragon? Not a nice one.', 'businesslike', .8)] },
  { id: 'ask-kite', who: 'rider', near: 6, opens: 'kite', from: 40, made: 4, do: { clip: 'TalkHands', feel: 'lit', look: 'child', secs: 5, seen: 'both hands up and full of it; one eye on him' }, say: [say('rider', 'My last kite had its own weather.', 'to the child, and loud enough for him', .6)] },
  { id: 'ask-garden', who: 'chatA', near: 9, opens: 'garden', from: 20, with: [{ who: 'chatB', do: { clip: 'TalkRight', feel: 'plain', look: 'chatA', seen: 'has been waiting for that' } }], do: { clip: 'TalkLeft', feel: 'proud', look: 'chatB', secs: 6, seen: 'to the other, not looking round' },
    say: [say('chatA', 'My roses argue.', 'the opening move of an old game', .4), say('chatB', 'Mine have stopped speaking to me.', 'and he wins it', 2.6)] },
  { id: 'ask-note', who: 'singer', near: 2.6, opens: 'note', do: { feel: 'asking', look: 'zip', secs: 4, seen: 'takes their head out of the bell, sees him, and moves over to make room' }, say: [say('singer', 'You haven’t got one lower?', 'hoarse from singing; as one asks a neighbour for an egg', 1.4)] },
  // the baker after the perfect one; the word is her own recorded one
  { id: 'make-bread', who: 'baker', near: 7, from: 9, do: { clip: 'ReachOut', feel: 'happy', look: 'hands', hand: 'loaf', secs: 8, seen: 'her hands are already apart when she says it, and there is a loaf between them; she looks at it a good while', needs: 'knocking on a loaf and listening to it' },
    say: [say('baker', 'Bread!', '(has its clip)', .4), say('baker', 'No.', 'to the crust', 3.8)] },
  { id: 'make-bread-again', who: 'baker', near: 7, behind: { id: 'make-bread', secs: 60 }, do: { clip: 'ReachOut', feel: 'happy', look: 'hands', hand: 'loaf', secs: 8, seen: 'another loaf; a longer look' },
    say: [say('baker', '…Closer.', 'to herself; three hundred years at it', 3.8)] },
  { id: 'make-bread-on', who: 'baker', near: 7, behind: { id: 'make-bread-again', secs: 60 }, every: 60, do: { clip: 'ReachOut', feel: 'determined', look: 'hands', hand: 'loaf', secs: 6, seen: 'a loaf without a word; a look; and it is not there' } },
  { id: 'make-can', who: 'bed', near: 7, from: 12, every: 80, do: { clip: 'Watering', feel: 'plain', look: 'flowers', hand: 'watering can', secs: 3.6, seen: 'the can is in her hand as she says it; she waters; and it is gone' }, say: [say('bed', 'Can.', 'as to somebody passing the salt; her mind is on the flowers', .5)] },
  // the large one, once, within the first half minute or so, whether he looks or not: the bed by the gate has stood in bud since dawn. Nobody says a word about it
  { id: 'make-bed', who: 'bed', near: 16, from: 14, pull: 30, clear: true,
    do: { way: [[-1.3, -1.9], [4.05, -1.8]], pace: 1.25, gait: 'Stroll', gaitK: 1.3, clip: 'ReachOut', feel: 'plain', look: 'bed', opens: .9, secs: 6, seen: 'walks over to the bed in bud, holds a hand out low over the corner of it, and it flowers away from her, all of it, in one wave; she looks it over; she goes back to what she was doing' },
    with: [
      { who: 'child', do: { wait: 3, way: [[2.8, 3], [3.55, -.95]], pace: 2.3, gait: 'Jog', along: [7.3, -.95], then: 'HappyJump', feel: 'beam', look: 'bed', secs: 6.5, seen: 'has seen where she is going and gets there first; runs along the edge to keep up with the front of it; and jumps' } },
      { who: 'chatA', do: { wait: 6.2, feel: 'fond', look: 'bed', secs: 5, seen: 'turns round to it as it comes past behind them' } },
      { who: 'chatB', do: { wait: 7, over: 'FoldArms', feel: 'plain', look: 'bed', secs: 5, seen: 'folds his arms at it; it is a very good bed; he will not be saying so' } } ] },
  { id: 'make-usual', who: 'stall', near: 7, from: 15, every: 70, do: { clip: 'Drink', feel: 'eased', look: 'lake', hand: 'cup', secs: 8, seen: 'says it to nobody, and a cup is there; drinks; and there is no cup' }, say: [say('stall', 'The usual.', 'comfortable; not asking', .4)] },
  ...KEPT,
];

/** the spec the chooser reads */
/** words the town is quiet at, whatever kind the space gives them: a people, a faith, a death, a harm, who somebody is. The first list of such words is the
 *  word space's own (its kind `still`); these are the ones a reader found missing there, and they stay until it has them. God, heaven and the like are
 *  light, and what he says of them himself is enough. A love of somebody's is not here: it has a reply of its own */
const QUIET = 'god gods goddess goddesses creator heaven hell paradise nirvana saint saints satan prophet muhammad mohammed jesus christ moses guru priest nun monk imam rabbi pope bishop pastor church mosque temple synagogue shrine altar crucifix hijab burqa turban kippah halal kosher ramadan christmas diwali eid '
  + 'slave slaves slavery racist racists racism nazi nazis hitler fascist colonizer apartheid army armies soldier soldiers military war wars battle battlefield invasion genocide holocaust gun guns rifle pistol bullet bullets bomb bombs grenade missile weapon weapons blood bloody murder murderer killer killing kill killed terrorist terrorism terror prison prisoner jail police '
  + 'dead death die died dying drown drowned drowning grave graves graveyard cemetery tomb tombstone ashes ash urn coffin corpse funeral burial cremation mourning widow orphan suicide hanging noose accident earthquake tsunami famine starving hunger plague virus covid pandemic disease sickness cancer tumor '
  + 'rape raped rapist abuse abused abuser violence victim torture beaten bruise wound wounds pain grief sad sadness sorrow sorrows tears depression depressed anxiety trauma lonely loneliness hopeless '
  + 'chinese mexican indian american african asian arab jew jewish muslim christian hindu sikh buddhist gay lesbian trans transgender queer immigrant immigrants refugee refugees foreigner foreigners gypsy native indigenous japanese korean russian ukrainian pakistani israeli palestinian german french english british irish polish turkish '
  + 'homeless beggar disabled cripple crippled deaf autistic retarded addict drugs heroin cocaine alcohol drunk abortion miscarriage stillbirth sex sexy naked nude porn whore slut bitch trump biden putin modi netanyahu politics election';
/** the spec the chooser reads. `line`: a line's length by its text, the voices' own pace */
export const TOWN: TownSpec<Deed> = { replies: [...GIFTS, ...REPLIES], wants: TOWN_WANTS, turns: TOWN_TURNS, odd: TOWN_ODD, near: 8, quiet: 5, gap: 11, others: 2, wantGap: 14,
  again: 150, wait: 2.6, line: t => Math.max(1.2, .7 + t.length * .062), letGo: 40, leave: 1.35, hushed: { all: 14, wants: 45 },
  /** the word space's kind for them */ silent: ['still'], silentWords: QUIET.split(' ') };
/** what lies in their hands, and how the arms are set for it. Every number is AS3's, third round (TASK-AS3-NOTES.md "For CT1"; measured in Blender on
 *  these bodies): change them here only, and all together with the models. Turns are quaternions x, y, z, w; angles in radians. `ahead`: how far (m) the
 *  wrist is before her hips as she begins to pour and as she pours; `wet`: how far into the pouring the water runs */
export const TOWN_HOLD = {
  can: { at: [.019, -.0699, -.0104], turn: [-.7714, 1.9476, .5856], curl: 1.4, hand: [.0083, .5964, -.0873, .7979], out: .419, lift: .384, elbow: .65, tip: -.349, ahead: [.16, .28], spout: [0, -.019, .331], wet: .9 },
  loaf: { up: .018, ease: .45,
    held: { UpperArmL: [.1391, .0049, -.0346, .9897], UpperArmR: [.1391, -.0049, .0346, .9897], LowerArmL: [.5839, -.1932, .1456, .7749], LowerArmR: [.5839, .1932, -.1456, .7749], HandL: [.0349, 0, 0, .9994], HandR: [.0698, 0, 0, .9976] },
    give: { UpperArmL: [.3254, .0114, -.0330, .9449], UpperArmR: [.3254, -.0114, .0330, .9449], LowerArmL: [.3762, -.2838, .1222, .8735], LowerArmR: [.3762, .2838, -.1222, .8735], HandL: [.0349, 0, 0, .9994], HandR: [.0698, 0, 0, .9976] } } } as const;
/** the bed that opens (the east one, by the gate; worlds/first-words-city.ts OA_BEDS and its flowers, which it ends as): which meshes, and how far a bud is
 *  sunk among the leaves; `round`: the foot of the tall stone that stands in it (first-words-high-place.ts HIGH_FORM: x 5.9 to 7.5, z -4.4 to -2.8) */
export const TOWN_BED: OpenWaveSpec & { meshes: Record<string, number> } = { meshes: { 'oa-bed-blossom': .24, 'oa-bed-spikes': 0 }, x: [4.35, 7.98], z: [-6.4, -2.05], from: [4.55, -2.3],
  speed: 2, grow: .75, small: .14, bud: '#5f9a58', budK: .8, flash: .45, round: { at: [6.7, -3.6], r: 1 } };
/** how it is staged. `after`: s from a making to the first look; `his`: s his own line keeps the air (theirs waits); `line`: s a line stands at the least;
 *  `cheer`: how many near him make the noise at an odd thing or a want met; `chase`: nothing is asked while Mira's page is loose;
 *  `merge`: s in which a thing and what he does to it at once are one thing; `walk`: m/s of a step */
export const TOWN_TIMES = { after: .35, his: .4, line: 2.2, cheer: 4, chase: true, keepSize: .36, keepLong: .62, merge: .5, walk: .85, tells: 3 /* (task FW1) s for which what they think of a thing is told to him, not to it */ };
/** the old bell on the high stone is rung (town-life.ts `rang`; first-words-high-place.ts): who shows it, one after another, without a word. LOOKS up to the stone's top */
export const TOWN_BELL: { who: string; do: Deed }[] = [
  { who: 'singer', do: { feel: 'inward', look: 'stone', secs: 6, seen: 'does not stop him; eyes shut, listens to the end of it' } },
  { who: 'benchA', do: { over: 'Startle', feel: 'shocked', look: 'stone', secs: 3, seen: 'wakes all at once' } },
  { who: 'friendB', do: { feel: 'inward', look: 'stone', secs: 5, seen: 'stops, and listens to the end of it' } },
  { who: 'child', do: { over: 'WaveBoth', feel: 'beam', look: 'stone', secs: 3, seen: 'waves both arms up at whoever is up there' } },
  { who: 'baker', do: { over: 'ShadeEyes', feel: 'fond', look: 'stone', secs: 4, seen: 'shades her eyes to see who it is this time' } },
];
/** met without a sound: a cheer would be the end of it */
export const TOWN_HUSH = ['dragon-whole', 'garden-odd', 'note-there', 'note-bigger'];

// ── 5. after the loss ──
/** One person as control comes back. `was`: what they did all morning; `now`: what they do; `inside`: shut in the shell with him; `near`: he must come so near for
 *  the line (it is said once, and only `TOWN_HURT.gap` s after another's); `follows`: went to the Warden by choice, and stays as the morning left them but paler */
export interface Hurt { who: string; inside: boolean; was: string; now: Deed; say?: Said; near?: number; at?: V2; face?: number; follows?: boolean; pending?: boolean; /** what somebody else does as they say it */ with?: { who: string; do: Deed }[] }
/** nobody speaks for the first `still` s; `gap` s between lines; nobody waves, strolls, hums or claps until the shell has opened; then `ease` s until the bodies loosen
 *  (they go back to standing, not to the morning) */
export const TOWN_HURT = { still: 16, gap: 14, ease: 20, look: 'gone' };
export const TOWN_AFTERMATH: Hurt[] = [
  { who: 'baker', inside: true, was: 'on her feet; "that one never sits down"', now: { clip: 'SitFloor', feel: 'graveLost', look: 'hands', hand: 'loaf', secs: 60, seen: 'sitting on the paving, she who never sits down, the loaf by her hand; she is not looking at it' } },
  { who: 'child', inside: true, was: 'hopping, pulling at the old woman’s sleeve to be answered', now: { feel: 'afraid', look: 'woman', secs: 60, seen: 'stands against the old woman’s side and does not hop, and does not pull at her' }, near: 3, say: say('child', 'Is it still morning?', 'small and quite practical; nobody answers', .4),
    with: [{ who: 'woman', do: { over: 'HeadShake', feel: 'graveSee', look: 'child', secs: 5, seen: 'looks down at the child and moves her head, no, very little', needs: 'a hand laid on a child’s head' } }] },
  { who: 'woman', inside: true, was: 'laughing half a beat late, a hand to her chest', now: { over: 'HandChest', loop: true, feel: 'graveSee', look: 'gone', hand: 'thing', secs: 60, seen: 'her hand is at her chest again, and there is no laugh; what he gave her is still in the other one' } },
  { who: 'rider', inside: true, was: 'telling the wave with both arms over his head', now: { clip: 'SadIdle', feel: 'set', look: 'feet', secs: 60, seen: 'his arms hang' }, near: 3.4, say: say('rider', 'So it came over like…', 'the same story, from the middle; it stops because the arms do not come', 1.2) },
  { who: 'glass', inside: true, follows: true, was: 'a hand left in the air, looking at the lake', now: { feel: 'eased', look: 'lake', secs: 60, seen: 'pale and easy, his hands at rest at last, looking at the lake' } },
  { who: 'friendB', inside: false, follows: true, was: 'laughing at her own hands', now: { feel: 'eased', look: 'lake', secs: 60, seen: 'pale, half smiling, and turned a little too far from her friend for a person who is listening' } },
  { who: 'friendA', inside: false, was: 'a breath drawn to speak, held, let go', now: { over: 'ReachOut', loop: true, feel: 'about', look: 'friendB', secs: 60, seen: 'turned to her friend, a hand out to her, which is not taken' }, near: 4, say: say('friendA', 'Say something.', 'light, as if it were nothing; it is what they have been trying to say all morning, the wrong way round', .8) },
  { who: 'floorA', inside: true, was: 'sitting on the ground under the tree', now: { clip: 'NervousLook', loop: true, feel: 'graveLost', look: 'gone', secs: 60, seen: 'the one who sat all morning is standing, and looks round and round for where to be' } },
  { who: 'floorB', inside: false, was: 'watching the bells from the stone seat', now: { clip: 'StoolLean', loop: true, feel: 'graveLost', look: 'feet', secs: 60, seen: 'elbows on knees, head down; the bells move over him and he does not look up' } },
  { who: 'stall', inside: true, was: '"The usual."', now: { over: 'ReachOut', loop: true, feel: 'graveStill', look: 'hands', secs: 60, seen: 'one hand held out, open, as it is every morning; she has not said it; the hand stays out' } },
  { who: 'bed', inside: true, was: 'up to the wrists in the flowers, humming', now: { clip: 'KneelIdle', loop: true, feel: 'graveLost', look: 'hands', hand: 'watering can, on its side', secs: 60, seen: 'kneeling quite still by the bed; the can lies on its side where it fell' } },
  { who: 'benchA', inside: false, was: 'nodding off', now: { clip: 'ChairSit', loop: true, feel: 'graveSee', look: 'benchB', secs: 60, seen: 'wide awake, and turned to the one beside them' } },
  { who: 'benchB', inside: false, was: 'leaning back, hands behind the head', now: { clip: 'StoolLean', loop: true, feel: 'graveStill', look: 'feet', secs: 60, seen: 'forward over their knees, looking at the ground' } },
  { who: 'stroll1', inside: true, was: 'to and fro on the west side', now: { clip: 'NervousLook', feel: 'graveSee', look: 'gone', secs: 60, seen: 'stopped in the middle of the walk they take every day, and not going on' } },
  { who: 'stroll2', inside: false, was: 'walking with a hand to the chin', now: { clip: 'SadIdle', loop: true, feel: 'graveLost', look: 'feet', secs: 60, seen: 'has turned their back to the lake' } },
  { who: 'stroll3', inside: false, was: 'peeking at Mira’s line and telling everyone it rhymes', now: { over: 'ShadeEyes', feel: 'graveSee', look: 'gone', secs: 60, seen: 'a hand up against a light that is not there any more, looking for somebody small a long way off' } },
  { who: 'chatA', inside: false, was: 'losing an argument about roses', now: { feel: 'graveSee', look: 'chatB', secs: 60, seen: 'turned to him, and has nothing to say about roses' }, near: 4, say: say('chatA', 'Yours was stranger.', 'gently; the only thing to hand', .8) },
  { who: 'chatB', inside: false, was: 'winning it', now: { over: 'HeadShake', feel: 'graveLost', look: 'feet', secs: 60, seen: 'shakes his head: no; no, it was not' } },
  { who: 'view', inside: false, was: 'arms folded, taking in the view', now: { clip: 'LookAround', feel: 'graveSee', look: 'gone', secs: 60, seen: 'arms unfolded; keeps looking round behind, where there is only the wall' } },
  { who: 'canopy', inside: false, was: 'hands on the hips, waiting', now: { clip: 'FoldArms', loop: true, feel: 'graveStill', look: 'feet', secs: 60, seen: 'arms folded tight, looking at the ground' } },
  { who: 'reader', inside: false, was: 'leaning on the rail, up into the town overhead', now: { clip: 'RailIdle', loop: true, feel: 'graveLost', look: 'gone', secs: 60, seen: 'still at the rail; looking the other way, to where she went off it' } },
  { who: 'rail2', inside: false, was: 'calling across the water', now: { clip: 'RailIdle', loop: true, feel: 'graveSee', look: 'lake', secs: 60, seen: 'at the rail, looking across, and not calling' } },
  { who: 'kid', inside: false, was: 'a petal net, in and out between the neighbours', now: { clip: 'CrouchIdle', loop: true, feel: 'afraid', look: 'gone', secs: 60, seen: 'crouched down small behind the net' } },
  { who: 'singer', inside: false, pending: true, was: 'singing one note into the old bell', now: { over: 'ReachOut', loop: true, feel: 'graveStill', look: 'stone', secs: 60, seen: 'a palm held to the bronze, so that it will not sound' } },
  // those who are not in the town yet (TOWN_NEW)
  { who: 'madeone', inside: true, pending: true, was: 'being furniture for a bird', now: { feel: 'graveSee', look: 'hands', secs: 60, seen: 'the bird has gone; and whoever stood beside them is standing a little further off than before. Neither of them looks at the gap' } },
  { who: 'littlekid', inside: true, pending: true, was: 'walking behind whatever walks', now: { over: 'ReachOut', feel: 'afraid', look: 'gone', secs: 60, seen: 'goes across that gap, puts a hand up into the made one’s hand, and stands there' } },
  { who: 'bigkid', inside: false, pending: true, was: 'unimpressed', now: { clip: 'FoldArms', loop: true, feel: 'set', look: 'gone', secs: 60, seen: 'at the edge where she went off it, arms folded like a grown-up’s, holding very still so that it will not show' } },
];

// ── the new people (task AS4 makes them). `who` is the part; `model` is its name for each (real-people.ts
// must know it first): they are nowhere in the town until then. (task ST1) `thistle` is not used: nobody new, nobody frail ──
export const TOWN_NEW: { who: string; model: string; is: string; at?: V2; face?: number; morning: Deed; replies: R[] }[] = [
  { who: 'singer', model: 'tuner', is: 'the bell-singer, a wiry man of about sixty, his white beard braided once, up on the stone; its builder stands him there', morning: { feel: 'inward', look: 'stone', secs: 20, seen: 'head in the bell’s mouth, one long low note, and then listening until it has gone' }, replies: [] },
  { who: 'madeone', model: 'lichen', is: 'the made person: a mind that began as a machine, long ago, in a human body it chose' /* (task ST1) */, at: [-6.6, 3.1], face: -1.2,
    morning: { clip: 'WaitIdle', feel: 'warm', look: 'bird', secs: 20, seen: 'standing so still that a small bird has gone to sleep on them; the head comes round, very slowly, to say good morning' },
    replies: [
      { id: 'made-first', who: 'madeone', kinds: ['follows'], when: { alive: .5 }, do: { feel: 'fond', look: 'thing', secs: 6, seen: 'bows their head, slowly, until they can see its face' }, say: [say('madeone', 'First day?', 'to the new creature; he is standing right beside it', 2.4)] },
      { id: 'made-alive', who: 'madeone', when: { alive: .6 }, do: { over: 'ReachOut', feel: 'warm', look: 'thing', secs: 5, seen: 'puts out an arm for it to land on, or climb, or not' } } ] },
  { who: 'littlekid', model: 'puffin', is: 'the younger of the two children, four or five', at: [-6.15, 2.35], face: -1.2,
    morning: { clip: 'ExcitedWalk', feel: 'beam', look: 'zip', secs: 12, seen: 'follows whatever walks, at two steps behind, walking the way it walks; when nothing does, follows him' },
    replies: [
      { id: 'little-line', who: 'littlekid', kinds: ['follows'], do: { clip: 'ExcitedWalk', feel: 'beam', look: 'thing', secs: 8, seen: 'gets in line behind it' } },
      { id: 'little-name', who: 'littlekid', odd: true, do: { over: 'PointFwd', feel: 'beam', look: 'thing', secs: 4, seen: 'points at it, turning round to make sure everyone has one' }, say: [say('littlekid', 'He’s called Gerald.', 'a whisper you could hear across a square', 1.6)] } ] },
  { who: 'bigkid', model: 'heron', is: 'the older of the two children, about eleven', at: [7.3, 3.5], face: 1.5,
    morning: { clip: 'FoldArms', feel: 'plain', look: 'sky', secs: 12, seen: 'back against the rail, arms folded, watching all of it out of the side of an eye' },
    replies: [
      { id: 'big-seen', who: 'bigkid', words: DRAGON, do: { over: 'ShrugM', feel: 'plain', look: 'thing', secs: 4, seen: 'a shrug; then, when nobody is looking, a much longer look' }, say: [say('bigkid', 'Wings are wrong.', 'bored to death; has thought about dragons more than anyone here', 1.4)] },
      { id: 'big-near', who: 'bigkid', odd: true, do: { feel: 'lit', look: 'thing', secs: 4, seen: 'arms come unfolded; folds them again' } } ] },
];
/** what is in a hand and where it comes from (AS3's two; the rest are the kit's or small) */
export const TOWN_PROPS: Record<string, string> = { loaf: 'props/life/loaf.glb', 'watering can': 'props/life/watering-can.glb', cup: '', 'pinch of salt': '', thing: '' };

/** where his own body has something to answer (for SY1's words and ZP1's gestures: he says nothing in any of these) */
export const TOWN_ZIP: { at: string; he: string }[] = [
  { at: 'dragon-whole', he: 'does not turn round. Then does, very slowly' },
  { at: 'gift', he: 'his hands stay out a moment after it has left them; looks at them, and at her' },
  { at: 'odd-new', he: 'his patterns go out to the edges of him and stay there while the old man looks' },
  { at: 'part-dinner', he: 'looks the other way, for the child’s sake' },
  { at: 'make-usual', he: 'watches the hand after the cup has gone; opens his own; nothing in it' },
  { at: 'confused-near', he: 'steps left as well' },
  { at: 'after:friendA', he: 'opens his mouth. It is the one thing he cannot do for them' },
];

// ── every line, flat, for the voice worker (the baker's "Bread!" has its clip; TOWN_AFTER's are listed by tools/voice-lines.mjs) ──
export interface TownLine { id: string; who: string; speaker: string; text: string; direction: string; seen: string; part: string; deed: Deed }
const flat = (part: string, id: string, ls: Said[] | undefined, own: string, d: Deed, w?: { who: string; do: Deed }[]): TownLine[] =>
  (ls ?? []).map(l => { const deed = l.who === own ? d : w?.find(x => x.who === l.who)?.do ?? d; return { id, who: l.who, speaker: TOWN_SPEAKERS[l.who] ?? l.who, text: l.text, direction: l.how, part, seen: deed.seen, deed }; });
export const TOWN_LINES_ALL: TownLine[] = [
  ...TOWN_TURNS.flatMap(t => flat(t.opens ? 'a want' : t.kept ? 'the gift, later' : 'their own making', t.id, t.say, t.who, t.do, t.with)),
  ...TOWN_WANTS.flatMap(w => [...w.replies, ...(w.whole ? [w.whole.reply] : [])].flatMap(r => flat('answer to ' + w.id, r.id, r.say, r.who, r.do, r.with))),
  ...GIFTS.slice(0, 1).flatMap(r => flat('the gift', r.id, r.say, r.who, r.do)),
  ...REPLIES.flatMap(r => flat('a thing made', r.id, r.say, r.who, r.do, r.with)),
  ...TOWN_NEW.flatMap(p => p.replies.flatMap(r => flat('the new people', r.id, r.say, r.who, r.do))),
  ...TOWN_AFTERMATH.flatMap(h => flat('after the loss', 'after:' + h.who, h.say ? [h.say] : [], h.who, h.now)),
];
/** what is done with no line in it, and by whom (for whoever records the bodies) */
export const TOWN_SILENT_DEEDS: [string, Deed][] = [...TOWN_TURNS, ...TOWN.replies, ...TOWN_WANTS.flatMap(w => w.replies), ...TOWN_NEW.flatMap(n => n.replies)].flatMap(r => [...(r.say ? [] : [[r.who, r.do] as [string, Deed]]), ...(r.with ?? []).filter(w => !r.say?.some(l => l.who === w.who)).map(w => [w.who, w.do] as [string, Deed])])
  .concat(TOWN_AFTERMATH.flatMap(h => [...(h.say ? [] : [[h.who, h.now] as [string, Deed]]), ...(h.with ?? []).map(w => [w.who, w.do] as [string, Deed])]));
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = TOWN_LINES_ALL.filter(l => l.text !== 'Bread!')
  .filter((l, i, a) => a.findIndex(x => x.speaker === l.speaker && x.text === l.text) === i).map(({ speaker, text, direction }) => ({ speaker, text, direction }))
  // the four lines anyone may say after the loss, by each voice that says them
  .concat(TOWN_AFTER.flatMap(text => [...new Set(Object.entries(TOWN_VOICES).filter(([k]) => k !== 'mira').map(([, v]) => v))].map(speaker => ({ speaker, text, direction: TOWN_AFTER_HOW[text] ?? '' }))));
