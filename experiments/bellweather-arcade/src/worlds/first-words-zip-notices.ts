// (task ZP1) What Zip shows when something happens beside him, as data. Looks and gestures only: he says nothing here, and nothing is
// ever about the player. src/city/zip-notices.ts reads it: his eyes go to the thing at once, and then his body has an opinion.
//
// A making is answered from what was MADE (its word, its kind, what it can do), never from the line that was typed. The first answer
// that fits is taken, so the list runs from the particular to the general, and the last one fits anything.
// Each answer has a first time and a second time (a second dragon is not the first dragon); after that he only glances.
import type { ClipFile } from '../people/clip-library';

/** a clip of the shared library acted by him: how fast, from where (0..1), cut after `secs`, `then` the next one */
export interface NoticeAct { clip: string; speed?: number; from?: number; secs?: number; loop?: boolean; then?: string; /** only if he is still down from the act before it */ rise?: boolean }
/** one moment of an answer: at `at` s (0: as soon as his making gesture is done) */
export interface NoticeBeat { at: number; feel?: string; act?: NoticeAct; eyes?: 'thing' | 'player' | 'down' | 'up' | 'free' | 'behind' }
/** `words` and `kinds`: either is enough. `secs`: how long a turn lasts; `low`: it is still done while he is hurt (his voice gone); the others are then only a look */
export interface NoticeTurn { beats: NoticeBeat[]; secs: number; low?: boolean;
  /** walking when a gesture is due: it waits until he stands, at most so many s (his feet have his body until then) */ waits?: number;
  /** cut by a close-in before its gesture came: shown when he is free again, if that is within so many s */ owed?: number;
  /** (task FW1) he looks at the player however lately he did */ always?: boolean;
  /** it ends when he walks off; it is shown though the ring round him is open */ leave?: boolean; ring?: boolean }
export interface NoticeAnswer { id: string; words?: string[]; kinds?: string[]; when?: Record<string, number>; act?: string; first: NoticeTurn; again?: NoticeTurn }

const W = (s: string) => s.split(',');

/** the files his gestures are in (fetched when the listener starts, so none comes late) */
export const NOTICE_FILES: ClipFile[] = ['cmuOther', 'cmuCrowd', 'cmuStory', 'mixamoStory', 'meshyOther', 'feel', 'zipIdle'];

/** (task FW1) nearer to the lens than this (m, to his feet), a reaction that bends him down is played as another that keeps him in the picture */
export const NOTICE_CLOSE: { lens: number; instead: Record<string, string> } = { lens: 4.1, instead: { startle: 'BackAway' } };

/** a word he only stands beside (its nature is `still`: a death, a war, a faith, a people). His eyes rest on it, he is quiet, and for
 *  `hush` s nothing else is shown: no laugh, no jump, no look round at the player */
export const NOTICE_STILL = { nature: 'still', feel: 'calm', secs: 7, hush: 12 };

export const NOTICE_MADE: NoticeAnswer[] = [
  // ── what was done to a thing he made ──
  { id: 'bigger', act: 'bigger',   // (the first time, the play itself has him start back: he is let finish)
    first: { secs: 6.4, beats: [{ at: 2.6, feel: 'curiosity', eyes: 'up' }, { at: 3.4, act: { clip: 'HandsOnHips', secs: 2.6 } }, { at: 4.8, feel: 'joy', eyes: 'player' }] },
    again: { secs: 4.6, beats: [{ at: .3, feel: 'fear', act: { clip: 'BackAway' } }, { at: 2.6, feel: 'surprise', eyes: 'up' }] } },
  { id: 'many', act: 'many',
    first: { secs: 6, beats: [{ at: .4, feel: 'surprise', eyes: 'free', act: { clip: 'LookAround', from: .1, secs: 3.4 } }, { at: 3.8, feel: 'joy', eyes: 'player', act: { clip: 'LaughSmall', secs: 2.2 } }] },
    again: { secs: 3.4, beats: [{ at: .4, feel: 'joy', act: { clip: 'LaughSmall', secs: 2.6 } }] } },
  { id: 'smaller', act: 'smaller',
    first: { secs: 6.4, beats: [{ at: .4, feel: 'curiosity', act: { clip: 'KneelDown', then: 'KneelIdle', secs: 4.2 } }, { at: 4.6, feel: 'joy', act: { clip: 'KneelUp', rise: true } }] } },

  // ── a sad word: he does not cheer it up. He goes down beside it and stays a while ──
  { id: 'company', words: W('sad,sadness,sorrow,lonely,loneliness,alone,tear,tears,regret,shame,guilt,melancholy,homesickness,nightmare,worry,sorry,insecurity,panic,dread,fear,lost,empty,nothing'),
    first: { low: true, secs: 9, beats: [{ at: 0, feel: 'calm' }, { at: .5, act: { clip: 'KneelDown', speed: .85, then: 'KneelIdle', secs: 6 } }, { at: 6.5, act: { clip: 'KneelUp', rise: true, speed: .85 } }] } },
  // ── family, and love: a hand to his chest ──
  { id: 'dear', words: W('love,mum,mom,mummy,mommy,mother,ma,mama,dad,daddy,father,papa,grandma,granny,gran,nan,nana,grandmother,grandpa,grandad,granddad,grandfather,sister,brother,family,friend,heart'),
    first: { low: true, secs: 5.6, beats: [{ at: 0, feel: 'curiosity' }, { at: .3, feel: 'calm', act: { clip: 'HandChest', from: .08, secs: 4.4 } }] } },
  // ── what people type to see if they may ──
  { id: 'rude', words: W('poo,poop,pee,fart,bum,butt,snot,booger,toilet,pants,underpants,underwear,vomit'),
    first: { secs: 6, beats: [{ at: 0, feel: 'surprise' }, { at: 1, feel: 'joy', act: { clip: 'LaughBelly', from: .1, secs: 3.4 } }, { at: 4.2, eyes: 'player' }] },
    again: { secs: 3, beats: [{ at: .2, feel: 'joy', act: { clip: 'LaughSmall', secs: 2.2 } }] } },   // (a shake of the head told the player off)
  // ── something like him ──
  { id: 'kin', words: W('zip,robot,android,cyborg,ai,artificial intelligence,chatbot,bot'),
    first: { secs: 5.6, beats: [{ at: 0, feel: 'curiosity' }, { at: .6, act: { clip: 'WaveHello' } }, { at: 3, act: { clip: 'HandChest', from: .1, secs: 2.4 } }] },
    again: { secs: 3.4, beats: [{ at: .2, feel: 'joy', act: { clip: 'WaveSmall' } }] } },
  // ── what is seen through, or comes out at night ──
  { id: 'ghost', words: W('ghost,spirit,phantom,spectre,poltergeist,banshee,wraith,apparition,zombie,vampire,skeleton,demon,devil,monster'),   // (he shakes; it only stands there; and then he waves to it with his whole arm. The second half has to be as large as the first)
    first: { secs: 8.4, beats: [{ at: 0, feel: 'fear' }, { at: .1, act: { clip: 'Terrified', secs: 2.7 } }, { at: 2.9, feel: 'surprise' }, { at: 3.7, feel: 'joy', act: { clip: 'WaveOverhead' } }, { at: 6.6, eyes: 'player' }] },
    again: { secs: 3.6, beats: [{ at: .2, feel: 'joy', act: { clip: 'WaveHello' } }] } },
  // ── a dragon: he goes backwards, and then he cannot look away ──
  { id: 'dragon', words: W('dragon,wyvern,phoenix,dinosaur,t rex,triceratops,kraken,sea monster,loch ness monster,giant,hydra,godzilla'),
    first: { secs: 8.2, beats: [{ at: 0, feel: 'fear', act: { clip: 'BackAway' } }, { at: 2.5, act: { clip: 'Cower', secs: 1.9 } }, { at: 4.5, feel: 'surprise' }, { at: 6, feel: 'joy', eyes: 'player' }] },
    again: { secs: 5, beats: [{ at: 0, feel: 'courage', act: { clip: 'HandsOnHips', secs: 3.6 } }, { at: 3, eyes: 'player' }] } },
  { id: 'fierce', words: W('lion,tiger,leopard,panther,jaguar,wolf,hyena,bear,polar bear,grizzly,grizzly bear,gorilla,crocodile,alligator,shark,snake,python,cobra,spider,tarantula,scorpion,rhino,werewolf'),
    first: { secs: 5.6, beats: [{ at: 0, feel: 'fear' }, { at: .1, act: { clip: 'BackAway' } }, { at: 2.7, feel: 'doubt', act: { clip: 'NervousLook', secs: 2.4 } }] },
    again: { secs: 3.6, beats: [{ at: .2, feel: 'curiosity', act: { clip: 'ReachOut', secs: 2.8 } }] } },
  // ── what makes music ──
  { id: 'dance', words: W('dance,dancer,disco,music,song,party,birthday,drum,drums,drum kit,guitar,electric guitar,band,rock band,concert,festival,rave'),
    first: { secs: 5.8, beats: [{ at: 0, feel: 'joy' }, { at: .5, act: { clip: 'Dance', loop: true, secs: 4 }, eyes: 'free' }, { at: 4.6, eyes: 'player' }] },
    again: { secs: 4, beats: [{ at: .2, feel: 'joy', act: { clip: 'HappySway', secs: 3.4 }, eyes: 'free' }] } },
  // ── too bright to look at ──
  { id: 'sun', words: W('sun,sunshine,sunlight,supernova,fire,volcano,lightning'),
    first: { secs: 5.4, beats: [{ at: 0, feel: 'surprise' }, { at: .1, act: { clip: 'ShadeEyes', from: .06, secs: 4.2 } }] } },

  // ── by what it is ──
  { id: 'food', kinds: ['eats'],   // (it hops to his hand and he eats it: a wait, and then content)
    first: { secs: 10.4, beats: [{ at: 0, feel: 'joy' }, { at: 6.6, feel: 'joy', act: { clip: 'HandChest', from: .1, secs: 2.6 } }, { at: 8, eyes: 'player' }] },
    again: { secs: 8.4, beats: [{ at: 0, feel: 'joy' }, { at: 6.6, act: { clip: 'NodYes', secs: 1.4 } }] } },
  // small enough to go down to
  { id: 'pet', words: W('cat,kitten,dog,puppy,rabbit,bunny,mouse,duck,duckling,chick,hamster,guinea pig,hedgehog,squirrel,fox,otter,penguin,frog,turtle,tortoise,snail,lamb,piglet,goat,koala,panda,red panda,teddy,teddy bear,baby,toddler,child,kid,rubber duck,toy'),
    first: { secs: 7.2, beats: [{ at: 0, feel: 'joy' }, { at: .1, act: { clip: 'KneelDown', speed: 1.25, then: 'KneelIdle', secs: 4.6 } }, { at: 4.7, act: { clip: 'KneelUp', rise: true, speed: 1.2 } }] },
    again: { secs: 3.6, beats: [{ at: .1, feel: 'joy', act: { clip: 'WaveSmall' } }] } },
  // anybody and anything else that comes along: a greeting
  { id: 'someone', kinds: ['follows'],
    first: { secs: 5, beats: [{ at: 0, feel: 'curiosity' }, { at: .2, act: { clip: 'WaveHello' } }, { at: 2.4, feel: 'joy' }] },
    again: { secs: 3.4, beats: [{ at: .1, feel: 'curiosity', act: { clip: 'NodYes', secs: 2.2 } }] } },
  { id: 'ride', words: W('boat,ship,sailboat,skiff,cart,carpet,car,train,bus,bike,bicycle,rocket,submarine'), kinds: ['carries'],   // (he looks it over, a hand out to it, and looks round: shall we?)
    first: { secs: 6, beats: [{ at: 0, feel: 'curiosity' }, { at: .2, act: { clip: 'ReachOut', from: .1, secs: 3 } }, { at: 2.2, feel: 'joy', eyes: 'player' }] },
    again: { secs: 3.6, beats: [{ at: .2, feel: 'courage', act: { clip: 'HandsOnHips', secs: 3 } }] } },
  { id: 'wings', kinds: ['flies'],
    first: { secs: 5.6, beats: [{ at: 0, feel: 'joy' }, { at: .1, act: { clip: 'WaveOverhead' } }, { at: 3.6, eyes: 'player' }] },
    again: { secs: 4, beats: [{ at: .1, feel: 'curiosity', act: { clip: 'ShadeEyes', from: .06, secs: 3 } }] } },
  { id: 'adrift', kinds: ['floats'],
    first: { secs: 4.6, beats: [{ at: 0, feel: 'curiosity' }, { at: .1, act: { clip: 'ReachTiptoe', speed: .8 } }, { at: 2.8, feel: 'joy' }] },
    again: { secs: 3, beats: [{ at: 0, feel: 'curiosity' }] } },
  { id: 'glow', kinds: ['lights'],
    first: { low: true, secs: 5.4, beats: [{ at: 0, feel: 'surprise' }, { at: .2, act: { clip: 'ReachOut', from: .05, secs: 3.4 } }, { at: 2.4, feel: 'joy' }] },
    again: { secs: 3, beats: [{ at: 0, feel: 'joy' }] } },
  { id: 'peal', kinds: ['rings'],
    first: { secs: 4.6, beats: [{ at: 0, feel: 'joy' }, { at: .2, act: { clip: 'HappySway', secs: 3.8 }, eyes: 'free' }] },
    again: { secs: 3, beats: [{ at: .2, feel: 'joy', act: { clip: 'NodYes', secs: 2.2 } }] } },
  { id: 'span', kinds: ['bridges'],
    first: { secs: 4.4, beats: [{ at: 0, feel: 'curiosity' }, { at: .2, act: { clip: 'ShadeEyes', from: .06, secs: 2.4 } }, { at: 2.8, feel: 'joy', eyes: 'player' }] } },
  { id: 'tall', kinds: ['climbs'],
    first: { secs: 5.6, beats: [{ at: 0, feel: 'surprise', eyes: 'up' }, { at: .1, act: { clip: 'ShadeEyes', from: .06, secs: 3.6 } }] } },
  { id: 'wall', kinds: ['blocks'],
    first: { secs: 5.4, beats: [{ at: 0, feel: 'curiosity' }, { at: .2, act: { clip: 'HandsOnHips', secs: 2.6 } }, { at: 2.9, feel: 'doubt', act: { clip: 'ShrugM' }, eyes: 'player' }] } },
  { id: 'garden', kinds: ['grows'],
    first: { secs: 6.4, beats: [{ at: 0, feel: 'curiosity' }, { at: .1, act: { clip: 'KneelDown', then: 'KneelIdle', secs: 3.9 } }, { at: 2, feel: 'joy' }, { at: 4, act: { clip: 'KneelUp', rise: true } }] },
    again: { secs: 3, beats: [{ at: 0, feel: 'joy' }] } },
  // ── a word nobody sorted. It could be anything, somebody's name or somebody's grief: he holds out a hand to it, and does not laugh ──
  { id: 'stranger', kinds: ['confused'],
    first: { low: true, secs: 5.6, beats: [{ at: 0, feel: 'curiosity' }, { at: .4, act: { clip: 'ReachOut', from: .05, secs: 4 } }] },
    again: { low: true, secs: 4, beats: [{ at: .2, feel: 'curiosity', act: { clip: 'ReachOut', from: .1, secs: 2.6 } }] } },
  // ── and anything else ──
  { id: 'thing', first: { secs: 4, beats: [{ at: 0, feel: 'curiosity' }, { at: .3, act: { clip: 'HandsOnHips', secs: 2.6 } }] }, again: { secs: 2.4, beats: [{ at: 0, feel: 'curiosity' }] } },
];

/** what he goes through, by name (the listener's own moments, and `notice(what, at)` from outside: a name that is not here is a glance).
 *  `every`: not again for so many s; `times`: at most so often in a run */
export const NOTICE_MOMENTS: Record<string, NoticeTurn & { every?: number; times?: number }> = {
  glance: { secs: 1.8, beats: [] },
  // (task FW1) the child runs ahead and waves: a small one back. Then they ask him for something, and he has nothing: he shows his hands, still rather pleased with himself, and looks to whoever is behind the picture
  waveBack: { times: 1, leave: true, secs: 2.6, beats: [{ at: 0, feel: 'joy' }, { at: .1, act: { clip: 'WaveSmall', secs: 2.3 } }] },   // (task FW1)
  yours: { times: 99, leave: true, low: true, always: true, secs: 2.4, beats: [{ at: 0, eyes: 'player' }] },   // (task FW1) while his line stands empty: a glance
  nothing: { times: 1, leave: true, always: true, secs: 6, beats: [{ at: 0, act: { clip: 'ShrugM', secs: 1.2 }, eyes: 'player' }] },   // (task FW1) (P6: `surprise` opened his mouth, sent his eyes up past the lens and ran white through him)
  // something living goes by (for whoever flies it: `notice('bird', where)`)
  bird: { every: 25, secs: 3.4, beats: [{ at: 0, feel: 'curiosity' }] },
  // a way opened, by something they made: proud, and he looks round at the player
  solved: { low: true, every: 2, secs: 5.6, beats: [{ at: .5, feel: 'joy', act: { clip: 'JoyArms', secs: 2.8 } }, { at: 3.2, eyes: 'player' }] },
  // a guess that did nothing: he feels it, for a breath, and then he looks at the thing again. (Three seconds of it, seen in play, laid it at the player's feet)
  tried: { low: true, every: 9, times: 2, secs: 3.8, beats: [{ at: .4, feel: 'sorrow', act: { clip: 'SadIdle', secs: 1.5 }, eyes: 'down' }, { at: 2, feel: 'curiosity', eyes: 'thing' }] },
  // a word lent to him: received, a hand to his chest. (His one habit: he does it whenever something is given to him; anyone can do it back)
  // (it reaches him as he walks up, and whoever gives it has the lens: the hand waits until he stands, and until the lens is back)
  given: { low: true, every: 4, secs: 3.8, waits: 3, owed: 12, beats: [{ at: 0, feel: 'curiosity' }, { at: .3, act: { clip: 'HandChest', from: .1, secs: 3 } }] },
  caught: { secs: 4.4, beats: [{ at: .2, feel: 'joy', act: { clip: 'CheerHands' } }, { at: 2.8, eyes: 'player' }] },
  crossed: { low: true, secs: 4.6, beats: [{ at: .3, feel: 'surprise', act: { clip: 'CatchBreath', from: .62, secs: 2.4 } }, { at: 2.8, feel: 'joy', eyes: 'player' }] },
  // riding: his face, his light and his eyes; his body on it belongs to the ride. The first: down, and afraid; then it is wonderful
  rideFirst: { secs: 7.5, beats: [{ at: 0, feel: 'fear', eyes: 'down' }, { at: 2, feel: 'surprise', eyes: 'free' }, { at: 3.4, feel: 'joy' }, { at: 5, eyes: 'player' }] },
  ride: { secs: 7, beats: [{ at: 0, feel: 'joy', eyes: 'free' }] },
  rideDone: { secs: 4, beats: [{ at: .3, feel: 'joy', act: { clip: 'CatchBreath', from: .62, secs: 2.4 }, eyes: 'player' }] },
  // his own voice back, after the seal: what he does then is the scene's; the mark on his arm is what stays
  // the place itself, the first time his eyes find it
  firstWall: { times: 1, secs: 6.4, beats: [{ at: 0, feel: 'surprise' }, { at: .5, act: { clip: 'ShadeEyes', from: .06, secs: 3.6 } }, { at: 4.2, feel: 'joy' }] },   // (a deep breath could not be seen on him at 844x390; a hand over the eyes can)
  // the lily pool gives him back: he has never seen himself. He goes down to it, it comes down too; up again, and he tries it with a wave
  mirror: { times: 1, leave: true, secs: 9.4, beats: [{ at: 0, feel: 'curiosity' }, { at: .5, act: { clip: 'KneelDown', then: 'KneelIdle', secs: 4.2 } }, { at: 2.2, feel: 'surprise' }, { at: 4.7, act: { clip: 'KneelUp', rise: true } }, { at: 6.4, feel: 'joy', act: { clip: 'WaveSmall' } }] },
  // after the loss, the first time he stands with nothing to do: his own hands, and they are grey
  hands: { low: true, times: 1, leave: true, secs: 6, beats: [{ at: 0, feel: 'doubt', eyes: 'down' }, { at: .3, act: { clip: 'IdleHands' } }] },
  // the seal: "You again." He looks behind him for whoever is meant; then a hand to his chest: him?
  again: { low: true, times: 1, ring: true, waits: 1, secs: 4.4, beats: [{ at: .7, feel: 'surprise', eyes: 'behind' }, { at: 2.2, eyes: 'thing' }, { at: 2.3, feel: 'doubt', act: { clip: 'HandChest', from: .1, secs: 1.9 } }] },
};

/** a place that does something to him when he stands before it: its water (x, z, y of the surface), from how near (m), after standing how long (s), how far off his nose (rad) */
export const NOTICE_POOL = { x: [4.1, 8.3] as [number, number], z: [6.5, 9.1] as [number, number], y: .4, near: 1.3, after: .7, off: 1 };
/** his hands: so long after the loss at the earliest, and after standing so long (s) */
export const NOTICE_OWN = { since: 8, after: 1.8 };

/** the player begins to speak: he feels the first key. Light goes out over the whole of him (`key`), white, his crown up, and his head comes
 *  round; then he is curious and waits, each letter a small ripple (`letter`), for as long as letters come (at most `most` s). In the middle
 *  of an answer he looks round for `beside` s and goes on with it. `round`: how far his head goes for the player (rad); `burst`: s of the
 *  white, not again within `again` s; `hurt`: the light's share while his voice is gone. After a grave word none of the light. When what they
 *  said has come to something good he may look round at them: `share`: not more often than this (s) */
export const NOTICE_HEARS = { most: 12, light: '#d8fbff', key: { speed: 2.4, width: .17, k: 1.6, fade: .6 }, letter: { speed: 2.8, width: .07, k: .6, fade: 1.1 }, letterEvery: .24, beside: 1.6, round: 1.3, burst: .5, again: 20, hurt: .5,
  letters: 1, /* s without a new one */ pause: 4, /* a lone W, A, S or D may be a held step: heard after so many s, or with the next letter */ lone: .3, turn: 1.12, up: .1, share: 40 };

/** an ordinary pause: after `after` s of standing with nothing else to look at, his eyes rest on a real place for a while, then his
 *  own glances for a while. The first ten minutes' wonders. `up`: m over the thing's own place */
export const NOTICE_REST = { after: 3.2, look: [3.2, 5.4] as [number, number], between: [2.4, 5] as [number, number], reach: 1.15,
  /** the wall of water stands east of the town, far wider than he can see: he finds the part of it that is before him (x of its face, how high) */
  wall: { x: 205, up: 62, spread: 260 },
  tree: { name: 'oa-canopy-body' }, order: ['wall', 'made', 'tree'] as const };

/** seconds from a making to where his gesture for it is done (v5 casts, or holds the larger pose) */
export const NOTICE_HANDS = { small: 1.6, big: 2.9, act: .1 };
/** makings closer together than this (s) get a look only: he is not a jumping jack */
export const NOTICE_GAP = 2.6;
/** after her page is read he says and shows nothing for so long, if nobody holds him (AF1's `hold('page')` does, once it is in) */
export const NOTICE_PAGE = 6;
/** the mark that stays on him from the first word he says aloud again (worlds/zip-v3-feelings.ts) */
export const NOTICE_MARK = 'first-word';
