// What Zip can say into being from what he knows (task D1, behind `?dream=1`): the words, the things, their looks, the
// modifiers that combine, the vectors an unknown word is resolved in, the words he will not say, and his lines. The kit reads
// it (kit/utter.ts readFree, kit/word-space.ts, kit/made-things.ts buildParts); src/dream/ shows it.
//
// How the vectors were made (the brief asks): by hand, from features. There are 32 named dimensions: six say what kind of
// word it is (thing, size, colour, stuff, count, how), weighted 3 so a noun resolves to a noun and a colour to a colour; the
// rest are meanings (tall, crosses, shines, rings, carries, air, water, living, animal, food, home, sitting, worn, round,
// hard, soft, warm, cold, play, flat, long, big, dark, wood, magic, many, turn, side). Every word lists a few of them
// with weights; words that mean alike share a line. 113 lexicon words plus about 230 common nouns, adjectives and number
// words he may meet (castle, enormous, crimson, dozen...) make about 340 points. A word not in here at all is a word he
// could never read ("nonsense"), whatever he learns: the table is the outer limit.
import { SAID_BRIDGE } from './first-words-dream-bridge';   // (task ST2, landed by ST1)
import type { UtterSpec, WordSpec, ThingSpec, SiteSpec } from '../kit/utter';
import type { PartSpec, MatLook } from '../kit/made-things';
import type { WordSpaceSpec } from '../kit/word-space';
import { UTTER_LAB, UTTER_LAB_SOURCES } from './utter-lab';
import type { WordSource } from './first-words-echo';
import type { LabVariant } from '../utter-lab';
import { NAMED, SAME, PLURALS, ENDINGS } from './first-words-lexicon';   // (task WK1) the natures of the words he knows, joined names, other scripts
import { GUARD, GUARD_WORDS } from './first-words-guard';   // (task WK1)
import { SAID_LOOKS, SAID_KINDS } from './first-words-said-looks';   // (task ST1)
import { MADE_LOOKS, MADE_THINGS } from './first-words-made';   // (task WK1) the things that have a model of their own (task AS1 lists them)

const DIMS = ['thing', 'size', 'colour', 'stuff', 'count', 'how', 'tall', 'cross', 'shine', 'ring', 'ride', 'air', 'water', 'life', 'beast', 'food', 'home',
  'sit', 'wear', 'round', 'hard', 'soft', 'warm', 'cold', 'play', 'flat', 'long', 'big', 'dark', 'wood', 'magic', 'many', 'turn', 'side'];

/** the words: lexicon words first (each its own line), then the words he may meet, grouped by what they mean */
const SAID_NOW = new Set(SAID_KINDS.flatMap(r => r[2].split(',')));   // (task ST1) said there, so not in the lexicon's lists too
const VECTORS: WordSpaceSpec = {
  dims: DIMS,
  words: {
    // ── things he can make: spans ──
    bridge: 'thing:3 cross:3 long:1 hard:.5', plank: 'thing:3 cross:2 wood:2 flat:1', log: 'thing:3 cross:1.5 wood:2 round:1 long:.5',
    rainbow: 'thing:3 cross:2 magic:2 air:1 shine:1 colour:.5', noodle: 'thing:3 food:2 long:2 soft:1.5', rope: 'thing:3 long:2 soft:1 cross:.8',
    // lights
    lantern: 'thing:3 shine:3 warm:1 hard:.3', lamp: 'thing:3 shine:3 home:.6', candle: 'thing:3 shine:2 warm:1.5 big:-1', torch: 'thing:3 shine:2.5 warm:2 long:.5',
    star: 'thing:3 shine:3 air:2 magic:1', moon: 'thing:3 shine:2.5 air:2 round:2 cold:1', firefly: 'thing:3 shine:2 beast:1.5 air:1 big:-2',
    // to stand on or climb
    steps: 'thing:3 tall:2 hard:1 flat:.5', ladder: 'thing:3 tall:2.5 wood:1 long:1', tower: 'thing:3 tall:3 home:1 hard:1 big:1', pillar: 'thing:3 tall:2.5 hard:2 round:.8',
    crate: 'thing:3 tall:1 wood:1.5 home:.4', mushroom: 'thing:3 life:2 tall:1.2 soft:1 round:1 magic:.5', hill: 'thing:3 tall:1.5 life:.8 big:2 round:1',
    tree: 'thing:3 life:2.5 tall:2 wood:1.5', stool: 'thing:3 sit:2 tall:.8 wood:1',
    // that carry
    cloud: 'thing:3 air:3 soft:2 ride:1.5 water:.5', balloon: 'thing:3 air:2.5 ride:2 round:1.5 play:1', boat: 'thing:3 ride:3 water:2.5 wood:.5',
    cart: 'thing:3 ride:3 round:1 wood:1', carpet: 'thing:3 ride:2.5 air:1.5 magic:1.5 soft:1 flat:1', kite: 'thing:3 air:2.5 play:2 ride:.5',
    leaf: 'thing:3 life:2 air:1 soft:1 flat:1.5 big:-1', skiff: 'thing:3 ride:3 air:2 water:1', bubble: 'thing:3 air:2 round:2 water:1 soft:1.5 play:.5',
    // that sound
    bell: 'thing:3 ring:3 hard:1 home:.3', drum: 'thing:3 ring:3 round:1.5 play:.5', horn: 'thing:3 ring:3 long:1 air:.5', whistle: 'thing:3 ring:2.5 air:1 big:-1',
    chime: 'thing:3 ring:3 air:1 shine:.3', harp: 'thing:3 ring:2.5 magic:1 wood:1', gong: 'thing:3 ring:3 round:2 hard:1 big:.5',
    // that just stand there (and are lovely)
    flower: 'thing:3 life:3 soft:1 colour:.3', house: 'thing:3 home:3 warm:.5 tall:.6', cake: 'thing:3 food:3 soft:1 play:.5', loaf: 'thing:3 food:3 warm:1',
    apple: 'thing:3 food:2.5 life:1 round:1.5', cat: 'thing:3 beast:3 soft:1.5 warm:.5 big:-.5', bird: 'thing:3 beast:3 air:2 big:-.6', fish: 'thing:3 beast:3 water:2.5',
    hat: 'thing:3 wear:3 soft:.5', umbrella: 'thing:3 wear:1.5 water:1 air:.5', fountain: 'thing:3 water:3 hard:1 home:.3', snowman: 'thing:3 cold:3 round:1.5 play:1',
    statue: 'thing:3 hard:2.5 tall:1 magic:.3 home:.5', crown: 'thing:3 wear:2.5 shine:1 magic:1 hard:.5', book: 'thing:3 flat:1.5 magic:1 home:.5 soft:.3',
    bench: 'thing:3 sit:3 wood:1.5 long:1', chair: 'thing:3 sit:3 wood:1', table: 'thing:3 sit:2 flat:1.5 wood:1', tent: 'thing:3 home:2 soft:1.5',
    stone: 'thing:3 hard:3 round:.8 stuff:.5', butterfly: 'thing:3 beast:2 air:2 life:1 soft:1 big:-1.5', arch: 'thing:3 home:1.5 cross:1 hard:1.5 tall:1',
    loom: 'thing:3 wood:1.5 magic:1.5 home:.5', bean: 'thing:3 food:2 life:1 big:-1', plane: 'thing:3 air:2.5 flat:1 play:1', wall: 'thing:3 hard:2.5 flat:1.5 tall:1 home:.5',
    ball: 'thing:3 round:3 play:2', flag: 'thing:3 flat:2 air:1 tall:1 colour:.3', duck: 'thing:3 beast:3 water:1.5 play:.5',
    // ── modifiers he can use ──
    tiny: 'size:3 big:-3', small: 'size:3 big:-1.5', big: 'size:3 big:1.5', huge: 'size:3 big:2.5', giant: 'size:3 big:3 tall:.5',
    long: 'size:3 long:2.5 big:.5', tall: 'size:3 tall:2.5 big:.5', short: 'size:3 long:-1.5 tall:-1.5',
    red: 'colour:3 warm:1.5', orange: 'colour:3 warm:1.2 shine:.4 food:.2', yellow: 'colour:3 shine:1 warm:.6', green: 'colour:3 life:1.2', blue: 'colour:3 cold:1.2 water:.6',
    purple: 'colour:3 magic:1 dark:.4', pink: 'colour:3 warm:.6 soft:.8', white: 'colour:3 cold:.5 shine:.5', black: 'colour:3 dark:2', brown: 'colour:3 wood:1 dark:.5',
    wooden: 'stuff:3 wood:2', glass: 'stuff:3 hard:.5 shine:.8 cold:.3', paper: 'stuff:3 soft:1.5 flat:1', jelly: 'stuff:3 soft:2 food:1', gold: 'stuff:3 shine:1.2 warm:.5 magic:.3 colour:.5',
    ice: 'stuff:3 cold:2 hard:.6 shine:.4', metal: 'stuff:3 hard:2 cold:.6', candy: 'stuff:3 food:2 soft:.5 play:.5', crystal: 'stuff:3 hard:1 shine:1.5 magic:.5',
    two: 'count:3 many:1', three: 'count:3 many:2', four: 'count:3 many:3', five: 'count:3 many:4', many: 'count:3 many:3.6',
    floating: 'how:3 air:2 ride:.3', flying: 'how:3 air:2.2 ride:.6', glowing: 'how:3 shine:2.2', bright: 'how:3 shine:2 big:.2',
    away: 'how:3 turn:2', left: 'how:3 turn:1 side:-1', right: 'how:3 turn:1 side:1',
    // ── words he may meet and has never read (each resolves to the nearest he knows) ──
    // spans
    'walkway gangway catwalk': 'thing:3 cross:3 flat:1', viaduct: 'thing:3 cross:3 long:1.5 hard:1.5 big:1', pier: 'thing:3 cross:2 water:1.5 wood:1',
    'board beam': 'thing:3 cross:1.5 wood:2 flat:1.2', 'branch trunk': 'thing:3 wood:2 life:1 round:.8 cross:1', tightrope: 'thing:3 long:2 soft:1 cross:1.2 play:.5',
    'spaghetti pasta': 'thing:3 food:2 long:2 soft:1.2', path: 'thing:3 cross:2 flat:1.5', road: 'thing:3 cross:2 flat:1.5 hard:.8 long:1',
    // lights
    'light bulb': 'thing:3 shine:3 home:.4', sun: 'thing:3 shine:3 warm:2 air:2 round:1.5 big:2', 'flame fire': 'thing:3 shine:2 warm:3', beacon: 'thing:3 shine:2.5 tall:1.5 warm:.5',
    lighthouse: 'thing:3 shine:2 tall:2.5 water:.5 home:.5', chandelier: 'thing:3 shine:2.6 home:1 magic:.4', glowworm: 'thing:3 shine:2 beast:1.5 big:-2 life:.5',
    comet: 'thing:3 shine:2.4 air:2 magic:1 long:1', planet: 'thing:3 air:1.6 round:2.5 big:2 magic:.5' /* (task WK1) */,
    // to climb
    'stairs staircase stairway': 'thing:3 tall:2 hard:1 flat:.6', castle: 'thing:3 tall:2.6 home:2 hard:1.5 big:1.5 magic:.3', 'spire steeple turret': 'thing:3 tall:3 home:.8 hard:1',
    skyscraper: 'thing:3 tall:3 home:1.5 hard:1.5 big:2', 'column post pole': 'thing:3 tall:2.5 hard:1.5 round:.6', 'box chest block cube': 'thing:3 tall:.8 wood:1 home:.6 hard:.5',
    'mountain cliff': 'thing:3 tall:2 big:2.5 hard:1.5 life:.3', pyramid: 'thing:3 tall:2 big:2 hard:2 magic:.5', toadstool: 'thing:3 life:2 tall:1 soft:1 round:1 magic:.6',
    'oak pine palm willow': 'thing:3 life:2.5 tall:2.2 wood:1.6', bush: 'thing:3 life:2.5 round:1.2 soft:.5', platform: 'thing:3 tall:1.2 flat:1.5 hard:1',
    'podium pedestal': 'thing:3 tall:1 hard:1 sit:.5', ramp: 'thing:3 tall:1.2 cross:1.5 flat:1', scaffold: 'thing:3 tall:2.5 wood:1.5 home:.5',
    // to carry
    'ship yacht': 'thing:3 ride:3 water:2.5 big:1', 'raft canoe rowboat': 'thing:3 ride:3 water:2.5 wood:1.2 big:-.3', 'car truck bus wagon van': 'thing:3 ride:3 round:1 hard:1',
    'train tram': 'thing:3 ride:3 long:1.5 hard:1', 'sled sledge': 'thing:3 ride:3 cold:1.5 wood:.5', 'bicycle bike scooter skateboard': 'thing:3 ride:2.5 round:1.2 play:1',
    blimp: 'thing:3 air:1 soft:2.4 ride:.6 round:1.5 play:.5 big:.6', prism: 'thing:3 shine:1 magic:2 cross:1.5 air:1 colour:.6', 'wick taper': 'thing:3 shine:2 warm:1.4 big:-1.1',   // (task WK1) blimp: drifts, it circled
    'footstool ottoman': 'thing:3 sit:2 tall:.7 wood:.8 soft:.2', 'doorbell handbell': 'thing:3 ring:3 hard:1 home:.4 big:-.2', pew: 'thing:3 sit:3 wood:1.6 long:1.1',
    'teepee wigwam marquee': 'thing:3 home:2 soft:1.6 tall:.2', 'spindle weaver': 'thing:3 wood:1.5 magic:1.4 home:.5 long:.2',
    'airship zeppelin': 'thing:3 ride:2.5 air:2.5 big:1.5 round:.5', 'jet rocket': 'thing:3 air:2.5 ride:2 hard:1 play:.4', helicopter: 'thing:3 air:2.5 ride:2 hard:.8',
    broom: 'thing:3 ride:2 air:1.5 magic:1.5 wood:1', saddle: 'thing:3 ride:2 sit:1.5', dragon: 'thing:3 beast:2 air:2 magic:2 big:2 warm:1', horse: 'thing:3 beast:1.5 ride:3 big:.5', sky: 'thing:2 air:1.2 soft:2.4 magic:.5 cold:.3' /* (task WK1) */,
    'rain storm fog mist': 'thing:3 air:1.4 water:2 soft:1.6' /* (task WK1: they drift; they circled like birds) */, snow: 'thing:3 cold:3 soft:1.5 air:1', feather: 'thing:3 air:1.5 soft:2 flat:.8 big:-1.5',
    // to sound
    'trumpet tuba trombone bugle': 'thing:3 ring:3 long:1 air:.5 hard:.5', 'flute pipe recorder': 'thing:3 ring:2.6 air:1 long:.5 big:-.5', 'guitar violin lute': 'thing:3 ring:2.6 wood:1.2 magic:.5',
    piano: 'thing:3 ring:2.6 wood:1 home:1 big:1', cymbal: 'thing:3 ring:3 round:1.8 hard:1.5', xylophone: 'thing:3 ring:3 wood:.8 play:1 air:.6', 'siren alarm': 'thing:3 ring:3 long:.6 air:1 warm:.3',
    'tambourine bongo': 'thing:3 ring:3 round:1.5 play:1', 'song music tune melody': 'thing:2 ring:3 magic:.6 air:.8', 'clock': 'thing:3 ring:1.5 round:1.2 home:1 hard:.5',
    // just standing there
    'rose tulip daisy lily sunflower blossom': 'thing:3 life:3 soft:1 colour:.4', 'grass moss': 'thing:3 life:2.5 flat:1 soft:1', garden: 'thing:3 life:3 home:.6',
    'cottage hut cabin home shed barn': 'thing:3 home:3 warm:.6 wood:.4', 'palace temple church': 'thing:3 home:2.6 tall:1.4 hard:1.2 magic:.6 big:1.2', igloo: 'thing:3 home:2.5 cold:2.5 round:1',
    'door gate doorway': 'thing:3 home:1.5 cross:1 hard:1 tall:1 flat:.8', 'fence railing': 'thing:3 hard:1.5 flat:1.5 long:1.5 wood:.8 home:.3', window: 'thing:3 home:1.5 flat:1.5 shine:.6',
    roof: 'thing:3 home:2.5 flat:1 tall:.8', 'bread bun roll': 'thing:3 food:3 warm:1 round:.4', 'pie cookie cupcake biscuit donut muffin pudding': 'thing:3 food:3 soft:1 play:.6 round:.3',
    'pizza cheese sandwich': 'thing:3 food:3 flat:.8 warm:.5', 'pear cherry banana berry peach plum lemon': 'thing:3 food:2.5 life:1 round:1.2',
    'dog puppy kitten mouse rabbit bunny fox': 'thing:3 beast:3 soft:1.4 warm:.5 big:-.4', 'cow pig sheep goat bear': 'thing:3 beast:3 soft:1 big:1 warm:.3',
    'owl eagle crow parrot sparrow pigeon swan': 'thing:3 beast:3 air:2.1 big:-.4', 'whale shark dolphin octopus crab': 'thing:3 beast:3 water:2.6 big:.8', 'frog turtle snail': 'thing:3 beast:3 water:1 life:.8 big:-.6 soft:.4',
    'bee moth ladybird ladybug dragonfly': 'thing:3 beast:2 air:2 life:1 big:-2 soft:.6', unicorn: 'thing:3 beast:2.5 magic:2.5 ride:1 big:.6', 'robot': 'thing:3 hard:2 magic:.6 play:1 home:.3',
    'cap helmet bonnet beret': 'thing:3 wear:3 soft:.4 round:.4', 'shoe boot coat scarf sock glove': 'thing:3 wear:2.6 soft:1', parasol: 'thing:3 wear:1.4 air:.6 warm:.8 water:.5',
    'tiara ring necklace': 'thing:3 wear:2.4 shine:1.2 magic:.8 hard:.4', 'pond lake well pool river sea': 'thing:3 water:3 flat:1 home:.2', snowball: 'thing:3 cold:3 round:2.5 play:1',
    'sculpture idol monument': 'thing:3 hard:2.5 tall:1.2 magic:.4 home:.4', 'boulder rock pebble gem': 'thing:3 hard:3 round:1 stuff:.3', 'globe toy': 'thing:3 round:2.6 play:1.8 hard:.3',
    'letter note map scroll page': 'thing:3 flat:2 magic:.6 soft:.6 home:.3', 'seat sofa couch throne': 'thing:3 sit:3 soft:.8 home:.6', 'desk counter': 'thing:3 sit:1.8 flat:1.6 wood:1 home:.6',
    bed: 'thing:3 sit:2 soft:2 home:1 flat:1', 'banner pennant': 'thing:3 flat:2 air:1 tall:.8 colour:.3', 'cup mug pot vase bowl jar': 'thing:3 home:1.2 round:1.2 hard:.6 food:.6',
    'key coin sword shield wand': 'thing:3 hard:1.5 magic:1 wear:.5 shine:.4', 'swing slide seesaw': 'thing:3 play:2.5 sit:1 wood:.6',
    // sizes
    'enormous gigantic colossal massive vast': 'size:3 big:2.8 tall:.3', 'large': 'size:3 big:1.6', 'teeny wee mini miniature itty': 'size:3 big:-2.8', little: 'size:3 big:-1.6',
    'high lofty towering': 'size:3 tall:2.6 big:.4', 'lengthy endless': 'size:3 long:2.6 big:.3', 'stubby squat': 'size:3 long:-1.2 tall:-1.6', 'medium': 'size:3 big:.1',
    // colours
    'crimson scarlet ruby': 'colour:3 warm:1.6 dark:.2', maroon: 'colour:3 warm:1.2 dark:.9', 'navy': 'colour:3 cold:1.2 water:.4 dark:.9', 'azure cyan': 'colour:3 cold:1.2 water:.8 shine:.2',
    'violet lilac lavender indigo': 'colour:3 magic:1 dark:.2 soft:.2', 'teal turquoise': 'colour:3 cold:.8 life:.6 water:.6', 'lime emerald': 'colour:3 life:1.3 shine:.4',
    'amber': 'colour:3 warm:1.1 shine:.6', golden: 'stuff:2 colour:1.5 shine:1.2 warm:.6 magic:.3', 'ivory cream': 'colour:3 cold:.3 shine:.4 warm:.2', 'ebony dark': 'colour:3 dark:2.2',
    'magenta': 'colour:3 warm:.8 soft:.6 magic:.2', 'grey gray silver': 'colour:3 hard:.6 cold:.5 dark:.3', tan: 'colour:3 wood:.8 warm:.5',
    // stuff
    'wood timber': 'stuff:3 wood:2', 'steel iron tin copper bronze': 'stuff:3 hard:2 cold:.6', 'marble brick granite concrete': 'stuff:3 hard:2.6 big:.2',
    'rubber plastic slime': 'stuff:3 soft:1.6 play:.6', 'silk cloth cotton wool fabric': 'stuff:3 soft:2 flat:.6', cardboard: 'stuff:3 soft:1.2 flat:1 wood:.4', 'sugar chocolate toffee': 'stuff:3 food:2.2 soft:.4 play:.5',
    'diamond quartz': 'stuff:3 hard:1.4 shine:1.4 magic:.5', 'frozen icy frosty': 'stuff:3 cold:2.2 shine:.3', 'shiny sparkly gleaming glittering': 'how:3 shine:2', 'magic magical enchanted': 'how:3 shine:1.4 magic:2',
    'hovering levitating airborne': 'how:3 air:2.1 ride:.3', 'soaring winged': 'how:3 air:2.2 ride:.7', 'backwards': 'how:3 turn:2.2', 'sideways': 'how:3 turn:1 side:.2',
    'glowy luminous radiant lit': 'how:3 shine:2.3',
    // numbers
    'six seven eight nine ten dozen hundred thousand lots loads': 'count:3 many:4.5', 'pair couple twin twins double': 'count:3 many:1', 'few trio': 'count:3 many:1.8', 'several': 'count:3 many:2.6',
  },
  named: [...SAID_KINDS, ...NAMED.map((r): [string, string, string] => [r[0], r[1], r[2].split(',').filter(w => !SAID_NOW.has(w)).join(',')])] /* (task ST1) */, same: SAME, plurals: PLURALS, endings: ENDINGS,   // (task WK1)
};
// (task WK1) a word that has a model and no direction yet is at least a thing (its lexicon entry must be readable)
{ const has = new Set([...Object.keys(VECTORS.words).flatMap(k => k.split(/\s+/)), ...NAMED.flatMap(r => r[2].split(','))]); for (const w of Object.keys(MADE_THINGS)) if (!has.has(w)) VECTORS.words[w] = 'thing:3 hard:1'; }   // (task WK1)

// ── the lexicon: what each word does ──
const T = (thing: string, asMaterial?: { material: string; weak?: boolean; glow?: number }): WordSpec => ({ kind: 'thing', thing, ...(asMaterial ? { asMaterial } : {}) });
const LEX: Record<string, WordSpec> = {
  ...UTTER_LAB.lexicon,
  // things (stone and rope keep their lab meaning: alone a thing, before another thing its stuff)
  log: T('log', { material: 'wooden' }), rainbow: T('rainbow'), noodle: T('noodle'),
  lamp: T('lamp'), candle: T('candle'), torch: T('torch'), star: T('star'), moon: T('moon'), firefly: T('firefly'),
  steps: T('steps'), ladder: T('ladder'), tower: T('tower'), pillar: T('pillar'), crate: T('crate', { material: 'wooden' }), mushroom: T('mushroom'), hill: T('hill'), tree: T('tree'), stool: T('stool'),
  cloud: T('cloud', { material: 'cloud', glow: .6 }), balloon: T('balloon'), boat: T('boat'), cart: T('cart'), carpet: T('carpet'), kite: T('kite'), leaf: T('leaf'), skiff: T('skiff'), bubble: T('bubble'),
  bell: T('bell'), drum: T('drum'), horn: T('horn'), whistle: T('whistle'), chime: T('chime'), harp: T('harp'), gong: T('gong'),
  flower: T('flower'), house: T('house'), cake: T('cake'), loaf: T('loaf'), apple: T('apple'), cat: T('cat'), bird: T('bird'), fish: T('fish'), hat: T('hat'), umbrella: T('umbrella'),
  fountain: T('fountain'), snowman: T('snowman'), statue: T('statue'), crown: T('crown'), book: T('book'), bench: T('bench'), chair: T('chair'), table: T('table'), tent: T('tent'),
  butterfly: T('butterfly'), arch: T('arch'), loom: T('loom'), bean: T('bean'), plane: T('plane'), wall: T('wall'), ball: T('ball'), flag: T('flag'), duck: T('duck'),
  // sizes (tiny and long keep their lab sizes)
  small: { kind: 'size', scale: .5 }, big: { kind: 'size', scale: 1.6 }, huge: { kind: 'size', scale: 2.4 }, giant: { kind: 'size', scale: 3.2 }, tall: { kind: 'size', scale: 2 }, short: { kind: 'size', scale: .6 },
  // colours
  red: { kind: 'colour', colour: '#e5484d' }, orange: { kind: 'colour', colour: '#f28c38' }, yellow: { kind: 'colour', colour: '#f5d33b' }, green: { kind: 'colour', colour: '#4fb35a' },
  blue: { kind: 'colour', colour: '#3d7fe0' }, purple: { kind: 'colour', colour: '#8f5bd6' }, pink: { kind: 'colour', colour: '#f08fb8' }, white: { kind: 'colour', colour: '#f7f4ec' },
  black: { kind: 'colour', colour: '#26262e' }, brown: { kind: 'colour', colour: '#8a5a36' },
  // stuff (paper, jelly from the lab)
  wooden: { kind: 'material', material: 'wooden' }, glass: { kind: 'material', material: 'glass', glow: 1.2 }, gold: { kind: 'material', material: 'gold', glow: 1.3 },
  ice: { kind: 'material', material: 'ice', glow: .9 }, metal: { kind: 'material', material: 'metal', glow: .7 }, candy: { kind: 'material', material: 'candy', weak: true },
  crystal: { kind: 'material', material: 'crystal', glow: 1.5 },
  // how many
  two: { kind: 'number', count: 2 }, three: { kind: 'number', count: 3 }, four: { kind: 'number', count: 4 }, five: { kind: 'number', count: 5 }, many: { kind: 'number', count: 5 },
  // floating, glowing, facing (away from the lab)
  floating: { kind: 'float' }, flying: { kind: 'float' }, glowing: { kind: 'glow', glow: 1 }, bright: { kind: 'glow', glow: 1.5 },
  left: { kind: 'facing', away: false, turn: Math.PI / 2 }, right: { kind: 'facing', away: false, turn: -Math.PI / 2 },
};
const span = (size: number, look = '', weak = false): ThingSpec => ({ archetype: 'span', size, look, ...(weak ? { weak } : {}) });
const of = (archetype: ThingSpec['archetype'], size: number, moves?: ThingSpec['moves'], weak = false): ThingSpec => ({ archetype, size, look: '', ...(moves ? { moves } : {}), ...(weak ? { weak } : {}) });
const THINGS: Record<string, ThingSpec> = {
  ...UTTER_LAB.things,
  log: span(3), rainbow: span(8),
  lamp: of('light', 1.2), candle: of('light', .5), torch: of('light', 1.4), star: of('light', 1.6), moon: of('light', 2), firefly: of('light', .4),
  steps: of('climb', 1.2), ladder: of('climb', 2.6), tower: of('climb', 4), pillar: of('climb', 2), crate: of('climb', .8), mushroom: of('climb', 1.6), hill: of('climb', 1.8), tree: of('climb', 2.4), stool: of('climb', .6),
  cloud: of('carry', 10, 'float'), balloon: of('carry', 6, 'fly'), boat: of('carry', 7, 'float'), cart: of('carry', 6, 'roll'), carpet: of('carry', 9, 'fly'), kite: of('carry', 3, 'fly'),
  leaf: of('carry', 2, 'float', true), skiff: of('carry', 12, 'fly'), bubble: of('carry', 4, 'float', true),
  bell: of('sound', 1.2), drum: of('sound', 1.4), horn: of('sound', 1.8), whistle: of('sound', .8), chime: of('sound', .9), harp: of('sound', .7), gong: of('sound', 2),
  flower: of('prop', 1), house: of('prop', 1), cake: of('prop', 1), loaf: of('prop', 1), apple: of('prop', 1), cat: of('prop', 1), bird: of('prop', 1), fish: of('prop', 1), hat: of('prop', 1),
  umbrella: of('prop', 1), fountain: of('prop', 1), snowman: of('prop', 1), statue: of('prop', 1), crown: of('prop', 1), book: of('prop', 1), bench: of('prop', 1), chair: of('prop', 1),
  table: of('prop', 1), tent: of('prop', 1), butterfly: of('prop', 1), arch: of('prop', 1), loom: of('prop', 1), ball: of('prop', 1), flag: of('prop', 1), duck: of('prop', 1),
};
Object.assign(THINGS, MADE_THINGS);   // (task WK1)
for (const w of Object.keys(MADE_THINGS)) if (!LEX[w]) LEX[w] = T(w);   // (task WK1) a model AS1 lists reaches the player with no edit here
for (const [k, t] of Object.entries(THINGS)) if (!t.look) THINGS[k] = { ...t, look: k };

/** words he has read before he arrives: all but a few rare ones, which he has to read in the world first */
export const DREAM_RARE = ['rainbow', 'carpet', 'skiff', 'harp', 'gong', 'loom'];
const KNOWN = Object.keys(LEX).filter(w => !DREAM_RARE.includes(w) && w !== 'very');

/** the words he will not say (a short list; a phrase holding one makes nothing and is never shown) */
const BLOCK = GUARD_WORDS;   // (task WK1: first-words-guard.ts)

/** places in the test area that ask for the three newer kinds (lab=utter&dream=1): a gap to be carried over, a ledge to
 *  climb to, a sleeper to wake. Positions are in src/utter-lab.ts (DREAM_LAB_PLACES). */
const DREAM_SITES: SiteSpec[] = [
  { id: 'far-gap', asks: 'Get across the open sky', need: { archetype: 'carry', distance: 8, over: 'sky' }, words: ['cloud', 'cart', 'leaf', 'balloon', 'big', 'paper', 'kite'], slots: 3, memory: 'recent' },
  { id: 'high-ledge', asks: 'Reach the high ledge', need: { archetype: 'climb', height: 2.2 }, words: ['steps', 'crate', 'tower', 'tall', 'paper', 'tiny', 'stool'], slots: 3, memory: 'recent' },
  { id: 'sleeper', asks: 'Wake the sleeping bird', need: { archetype: 'sound', loudness: 1.5 }, words: ['bell', 'whistle', 'drum', 'gong', 'big', 'tiny', 'flower'], slots: 3, memory: 'recent' },
];

const LINES: Record<string, string> = {
  ...UTTER_LAB.lines,
  works: 'Said it. There it is.',
  'too-low': 'Not tall enough to reach. I never said how tall.',
  'too-low-tiny': 'Tiny steps. Very cute. Very short.',
  'too-weak-paper': 'Paper. It folded the moment it mattered.',
  'too-weak-candy': 'Candy. Delicious. Structurally, a mistake.',
  'too-weak-leaf': 'A leaf. It tried. It is a leaf.',
  'too-weak-bubble': 'A bubble. It popped. As bubbles do.',
  'too-quiet': 'Too quiet. It needs to be heard over there.',
  'too-quiet-whistle': 'A whistle. The bird turned over and kept snoring.',
  falls: 'It rolls. Off the edge. Of course it rolls.',
  'too-short-kite': 'A kite. Lovely. It will not carry me that far.',
  'too-short-balloon': 'One balloon. Not far enough. Maybe a bigger one.',
  'works-cloud': 'A cloud. Soft. It holds me. Of course it holds me.',
  'works-tower': 'A tower. Up I go.',
  'works-steps': 'Steps. The most sensible thing I ever said.',
  'works-gong': 'GONG. Sorry. Good morning.',
  'works-bell': 'A bell. That woke it.',
  'works-drum': 'A drum. Very awake now.',
  // free phrases (src/dream)
  open: '',   // (task RP1)
  'open-touch': '',   // (task RP1)
  resolved: 'No “{word}” in me. Nearest I know: “{as}”.',
  'resolved-many': 'Never read {words}. Nearest I know: {as}.',
  unknown: '“{word}”? I know the word. Nothing I can make is near it.',
  nonsense: '“{word}”? Never read it. Not even close to anything.',
  fell: '“{word}” fell out. I only hold {n} words.',
  'fell-many': '{words} fell out. I only hold {n} words.',
  blocked: 'Not saying that one.',
  empty: 'I said nothing. Nothing happened. Fair.',
  nothing: 'I read it. Nothing in it I can make.',
  full: 'That is {n} things. The oldest turns back to light.' /* (task ST1) a made thing never frays by itself (Desmic, 25 Dec) */,
  unsaid: 'Unsaid. Light again.' /* (task ST1) what is taken back goes back to being light */,
  'unsay-none': 'Nothing here to unsay.',
  'no-room': 'No ground there to stand it on.',
  'made-climb': 'Something to stand on.',
  'made-tower': 'A tower. Up I go?', 'made-steps': 'Steps. The most sensible thing I ever said.', 'made-cloud': 'A cloud. Step on. It will hold me. Probably.',
  'made-skiff': 'A skiff of my own. Step aboard.', 'made-gong': 'GONG. Sorry, everyone.', 'made-cat': 'A cat. It ignores me. Accurate.', 'made-duck': 'A duck. It looks at me like I owe it bread.',
  'made-rainbow': 'A rainbow. On purpose, this time.', 'made-lantern': 'A lantern. Mine.', 'made-house': 'A house. Nobody lives there yet.', 'made-snowman': 'A snowman. In this weather. Brave.',
  'made-carry': 'Step on. It carries.',
  'made-sound': 'Listen.',
  'made-light': 'Light.',
  'learned': 'Read “{word}”. Now I can make one.',
  mic: '',   // (task RP1)
  'mic-none': 'No ears for that here.',   // (task RP1)
  'mic-refused': 'No listening, then.',   // (task RP1)
};

/** the whole spec: the lab's lexicon and places, the catalogue, and the dream rules */
export const DREAM_WORDS: UtterSpec = {
  schema: 'vibelearn.utter.v1',
  id: 'first-words.dream',
  lexicon: LEX,
  things: THINGS,
  guesses: { ...UTTER_LAB.guesses, big: 'house', huge: 'hill', tall: 'tower', glowing: 'star', bright: 'star', floating: 'cloud', flying: 'kite', red: 'apple', green: 'tree', gold: 'crown',
    wooden: 'crate', ice: 'snowman', glass: 'lantern', two: 'bird', three: 'flower', many: 'flower', candy: 'cake', blue: 'fish', white: 'cloud' },
  sites: [...UTTER_LAB.sites.map(s => ({ ...s, memory: 'recent' as const })), ...DREAM_SITES],
  dream: {
    slots: 5, memory: 'recent', known: KNOWN, vectors: VECTORS, minScore: .55,
    fillers: ['a', 'an', 'the', 'of', 'with', 'that', 'and', 'some', 'my', 'to', 'for', 'is', 'please', 'i', 'me', 'make', 'build', 'give', 'want', 'can', 'you', 'it', 'this', 'on', 'in', 'at', 'be', 'made', 'very', 'so', 'just', 'now', 'here', 'there', 'zip', 'say', 'see', 'get', 'put', 'need', 'got', 'saw', 'find', 'bring', 'who', 'what', 'where', 'one', 'single', 'lone', 'over', 'under', 'across', 'up', 'down', 'into', 'onto', 'from', 'by', 'like', 'as', 'all', 'we', 'us', 'our', 'your', 'go', 'let', 'lets', 'oh', 'wow', 'hello', 'hi', 'yes', 'no', 'not', 'do', 'are', 'was', 'will', 'would', 'could', 'have', 'has', 'but', 'or', 'if', 'then', 'too', 'more', 'any'],
    aliases: { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', stair: 'steps', step: 'steps', fireflies: 'firefly', butterflies: 'butterfly', mice: 'mouse', geese: 'bird', ladders: 'ladder' },
    descriptions: {
      links: ['of', 'from', 'with', 'that', 'is', 'are'],
      forms: { flies: 'flying', fly: 'flying', which: 'that', floats: 'floating', float: 'floating', glows: 'glowing', glow: 'glowing', shines: 'glowing', shine: 'glowing', wood: 'wooden' },
      actions: { carries: 'carry', carry: 'carry', rings: 'sound', ring: 'sound' },
      materials: { flower: { bridge: 'flower' } },
    },
    blocklist: BLOCK, guard: GUARD /* (task WK1) */, unsay: ['unsay', 'undo', 'unmake', 'erase'], limit: 6,
  },
  lines: LINES,
};

// ── how things look: parts (kit/made-things.ts buildParts), the kit's makers, or a prop model ──
export type DreamLook = { parts: PartSpec[] } | { maker: string } | { prop: string; height: number };
const W = '#b07a4a', Wd = '#7a5232', S = '#a9a39a', Lt = '#ffd36b', Br = '#c99a4e';
const P = (s: PartSpec['s'], d: number[], c: string, at?: [number, number, number], x: Partial<PartSpec> = {}): PartSpec => ({ s, d, c, ...(at ? { at } : {}), ...x });
export const DREAM_LOOKS: Record<string, DreamLook> = {
  // spans: along +x from the speaker's side, deck at the ground
  bridge: SAID_BRIDGE,   // (task ST2, landed by ST1) one long folded sheet (first-words-dream-bridge.ts)
  plank: { parts: [P('box', [2.5, .08, .5], W, [1.25, -.04, 0], { main: true })] },
  log: { parts: [P('cyl', [.22, .25, 3, 10], '#8b5e3c', [1.5, .1, 0], { main: true, rot: [0, 0, Math.PI / 2] })] },
  rainbow: { parts: ['#e5484d', '#f28c38', '#f5d33b', '#4fb35a', '#3d7fe0', '#8f5bd6'].map((c, i) => P('torus', [4 - i * .12, .06, .5], c, [4, 0, 0], { lit: true, keep: true })) },
  noodle: { parts: [P('ball', [.11], '#f3d27a', [.09, 0, 0], { main: true, n: 33, step: [.18, 0, 0] })] },
  rope: { parts: [P('torus', [.3, .07], '#c8a46a', [0, .07, 0], { main: true, rot: [Math.PI / 2, 0, 0] })] },
  // lights
  // (task LN1, AV4-P04: a plain drum on a stick) a six-sided lantern on a post: a foot, corner posts, a roof with a knob, its light inside
  lantern: { parts: [P('cyl', [.03, .045, .84, 6], '#5a3a34', [0, .42, 0], { keep: true }), P('cyl', [.2, .13, .07, 6], '#7a4638', [0, .86, 0], { keep: true, flat: true }), P('cyl', [.2, .155, .44, 6], '#ffc45e', [0, 1.115, 0], { lit: true, main: true }),
    ...[0, 1, 2, 3, 4, 5].map(i => P('cyl', [.014, .014, .47, 4], '#5a3a34', [Math.sin(i * Math.PI / 3) * .183, 1.115, Math.cos(i * Math.PI / 3) * .183], { keep: true })),
    P('cone', [.3, .2, 6], '#a8483c', [0, 1.435, 0], { keep: true, flat: true }), P('ball', [.035], '#e0a94a', [0, 1.55, 0], { keep: true })] },
  lamp: { prop: 'festival-lantern', height: 1.6 },
  candle: { parts: [P('cyl', [.09, .1, .4, 12], '#f6efe0', [0, .2, 0], { main: true }), P('cone', [.05, .14, 8], '#ffb84a', [0, .48, 0], { lit: true, keep: true })] },
  torch: { parts: [P('cyl', [.05, .07, 1.3, 8], Wd, [0, .65, 0], { keep: true }), P('cone', [.16, .45, 8], '#ff9a3c', [0, 1.5, 0], { lit: true, main: true })] },
  star: { parts: [P('ball', [.28], '#fff1a8', [0, 1.6, 0], { lit: true, main: true }), ...[0, 1, 2, 3, 4].map(i => P('cone', [.11, .5, 5], '#fff1a8', [Math.sin(i * 1.2566) * .38, 1.6 + Math.cos(i * 1.2566) * .38, 0], { lit: true, main: true, rot: [0, 0, -i * 1.2566] }))] },
  moon: { parts: [P('ball', [.55], '#f3f0dc', [0, 1.9, 0], { lit: true, main: true }), P('ball', [.17], '#c9c1a4', [-.17, 2.05, .37]), P('ball', [.11], '#c9c1a4', [.2, 1.94, .43]), P('ball', [.14], '#c9c1a4', [-.02, 1.66, .4])] },   // (task LN1: its seas; it was a blank disc)
  firefly: { parts: [P('ball', [.06], '#d8ff7a', [0, .9, 0], { lit: true, main: true }), P('ball', [.06], '#d8ff7a', [.25, 1.1, .1], { lit: true, main: true }), P('ball', [.06], '#d8ff7a', [-.2, 1.2, -.1], { lit: true, main: true })] },
  // to climb: tops at the thing's size (the builder fits the height)
  steps: { parts: [0, 1, 2, 3].map(i => P('box', [.5, .3 * (i + 1), 1], S, [i * .5, .15 * (i + 1), 0], { main: true, flat: true }))  },
  ladder: { parts: [P('box', [.06, 2.6, .06], W, [0, 1.3, .3], { main: true }), P('box', [.06, 2.6, .06], W, [0, 1.3, -.3], { main: true }), P('box', [.05, .05, .6], Wd, [0, .25, 0], { n: 9, step: [0, .28, 0] })] },
  tower: { parts: [P('cyl', [.7, .8, 3.4, 12], '#d9c9a8', [0, 1.7, 0], { main: true }), P('cone', [.95, 1, 12], '#b5524a', [0, 3.9, 0]), P('box', [.25, .45, .1], '#3a3040', [0, 2.6, .76], { keep: true })] },
  pillar: { parts: [P('cyl', [.38, .42, 1.8, 14], '#e9dcc2', [0, .9, 0], { main: true }), P('box', [1, .2, 1], '#e9dcc2', [0, 1.9, 0], { main: true })] },
  crate: { parts: [P('box', [.8, .8, .8], W, [0, .4, 0], { main: true }), P('box', [.84, .08, .84], Wd, [0, .78, 0]), P('box', [.84, .08, .84], Wd, [0, .04, 0])] },
  mushroom: { parts: [P('cyl', [.2, .28, 1.2, 10], '#f3ead6', [0, .6, 0], { keep: true }), P('ball', [.8, .45], '#e2574c', [0, 1.3, 0], { main: true }), P('ball', [.1], '#ffffff', [.3, 1.6, .2], { keep: true })] },
  hill: { parts: [P('ball', [1.6, .55], '#7db36a', [0, 0, 0], { main: true }), P('ball', [.3], '#5d9a4f', [.6, .7, .4], { main: true })] },
  tree: { parts: [P('cyl', [.16, .22, 1.6, 8], '#7a5232', [0, .8, 0], { keep: true }), P('ball', [.85], '#5fae5a', [0, 2, 0], { main: true }), P('ball', [.55], '#6dbd64', [.45, 2.3, .2], { main: true })] },
  stool: { parts: [P('cyl', [.3, .3, .08, 14], W, [0, .58, 0], { main: true }), ...[0, 1, 2].map(i => P('cyl', [.03, .04, .56, 6], Wd, [Math.sin(i * 2.09) * .2, .28, Math.cos(i * 2.09) * .2]))] },
  // that carry
  /** (task ST1) one heap on a level foot, big in the middle, curls at the ends and over the crown (it was four eggs: V3-40) */
  cloud: { parts: [P('ball', [.62, .78], '#ffffff', [0, .58, 0], { main: true }), P('ball', [.5, .74], '#fffaf2', [.52, .5, .08], { main: true }), P('ball', [.52, .74], '#ffffff', [-.5, .49, -.06], { main: true }), P('ball', [.38, .8], '#fff6ea', [.2, .95, .02], { main: true }), P('ball', [.42, .82], '#ffffff', [-.24, .9, .05], { main: true }), P('ball', [.27, .85], '#fff6ea', [-.02, 1.2, -.02]), P('ball', [.34, .72], '#f4ecff', [.98, .38, -.02]), P('ball', [.32, .72], '#f4ecff', [-.96, .37, .06]), P('ball', [.3, .75], '#f0e6ff', [.3, .34, .42]), P('ball', [.33, .75], '#f0e6ff', [-.28, .33, .4]), P('ball', [.3, .75], '#f0e6ff', [0, .36, -.46]), P('ball', [.2, .8], '#ffffff', [1.28, .3, .05]), P('ball', [.19, .8], '#ffffff', [-1.25, .29, -.04]), P('ball', [.24, .85], '#fff6ea', [.62, .86, -.06]), P('ball', [.23, .85], '#ffffff', [-.66, .82, .02])] },
  balloon: { parts: [P('ball', [.6, 1.15], '#e5484d', [0, 2.2, 0], { main: true }), P('cyl', [.01, .01, 1.2, 4], '#fdf6e3', [0, 1.1, 0], { keep: true }), P('box', [.55, .35, .55], W, [0, .2, 0], { keep: true })] },
  // (task LN1) with a bow and a stern
  boat: { parts: [P('box', [1.3, .34, .72], W, [0, .24, 0], { main: true }), P('cone', [.36, .62, 4], W, [.94, .27, 0], { main: true, rot: [0, 0, -Math.PI / 2] }), P('cone', [.36, .4, 4], W, [-.83, .27, 0], { main: true, rot: [0, 0, Math.PI / 2] }), P('box', [1.36, .05, .8], Wd, [0, .43, 0], { keep: true }),
    P('cyl', [.035, .045, 1.5, 6], Wd, [0, 1.1, 0], { keep: true }), P('cone', [.5, 1.1, 3], '#f7f4ec', [.28, 1.12, 0], { keep: true })] },
  cart: { parts: [P('box', [1.2, .4, .8], '#c0703c', [0, .55, 0], { main: true }), ...[[-.4, .45], [.4, .45], [-.4, -.45], [.4, -.45]].map(([x, z]) => P('cyl', [.28, .28, .08, 12], Wd, [x, .28, z], { rot: [Math.PI / 2, 0, 0], keep: true }))] },
  carpet: { parts: [P('box', [1.8, .05, 1.1], '#8f3b5a', [0, .4, 0], { main: true }), P('box', [1.84, .06, .12], '#f5d33b', [0, .41, .5], { keep: true }), P('box', [1.84, .06, .12], '#f5d33b', [0, .41, -.5], { keep: true })] },
  kite: { maker: 'kite' },
  leaf: { parts: [P('ball', [.6, .12], '#6dbd64', [0, .15, 0], { main: true }), P('box', [1.1, .03, .04], '#4f8a3f', [0, .2, 0], { keep: true })] },
  skiff: { prop: 'skiff', height: 1.4 },
  bubble: { parts: [P('ball', [.8], '#dff6ff', [0, 1, 0], { main: true, op: .4 })] },
  // that sound
  bell: { prop: 'bell-frame', height: 1.8 },
  drum: { parts: [P('cyl', [.45, .45, .6, 16], '#c0503c', [0, .3, 0], { main: true }), P('cyl', [.46, .46, .04, 16], '#f3ead6', [0, .62, 0], { keep: true })] },
  horn: { parts: [P('cone', [.35, 1.1, 14], '#d6a84a', [0, .9, 0], { main: true, rot: [0, 0, Math.PI / 2] }), P('cyl', [.04, .04, 1, 6], Br, [0, .4, 0], { keep: true })] },
  whistle: { parts: [P('cyl', [.07, .07, .3, 10], '#c9c9d4', [0, .5, 0], { main: true, rot: [0, 0, Math.PI / 2] }), P('ball', [.11], '#c9c9d4', [.1, .48, 0], { main: true })] },
  chime: { prop: 'chime-tower', height: 2.2 },
  harp: { parts: [P('torus', [.5, .05, .5], Br, [0, .6, 0], { main: true, rot: [0, 0, Math.PI / 2] }), P('box', [.04, 1, .04], Br, [0, .5, 0], { main: true }), P('box', [.01, .8, .01], '#fff4c8', [0, .55, -.15], { keep: true, n: 6, step: [0, 0, .06] })] },
  gong: { parts: [P('cyl', [.7, .7, .06, 24], '#d6a84a', [0, 1.3, 0], { main: true, rot: [Math.PI / 2, 0, 0] }), P('box', [.08, 2.2, .08], Wd, [-.85, 1.1, 0], { keep: true }), P('box', [.08, 2.2, .08], Wd, [.85, 1.1, 0], { keep: true }), P('box', [1.8, .08, .08], Wd, [0, 2.2, 0], { keep: true })] },
  // just standing there
  flower: { maker: 'bloom' }, loaf: { maker: 'loaf' },
  house: { parts: [P('box', [1.4, 1, 1.2], '#efe3c8', [0, .5, 0], { main: true }), P('cone', [1.15, .8, 4], '#b5524a', [0, 1.4, 0], { rot: [0, Math.PI / 4, 0] }), P('box', [.3, .55, .05], '#7a5232', [0, .28, .61], { keep: true })] },
  cake: { parts: [P('cyl', [.45, .45, .35, 20], '#f6d7e0', [0, .18, 0], { main: true }), P('cyl', [.3, .3, .3, 20], '#f6d7e0', [0, .5, 0], { main: true }), P('ball', [.07], '#e5484d', [0, .7, 0], { keep: true })] },
  apple: { parts: [P('ball', [.3], '#e5484d', [0, .3, 0], { main: true }), P('cyl', [.02, .02, .12, 5], '#6b4a2e', [0, .64, 0], { keep: true }), P('ball', [.07, .4], '#5fae5a', [.07, .64, 0], { keep: true })] },
  cat: { parts: [P('ball', [.28, .8], '#f2a65a', [0, .25, 0], { main: true }), P('ball', [.18], '#f2a65a', [.28, .45, 0], { main: true }), P('cone', [.06, .12, 4], '#f2a65a', [.3, .62, .08], { main: true }), P('cone', [.06, .12, 4], '#f2a65a', [.3, .62, -.08], { main: true }), P('cyl', [.03, .03, .4, 5], '#f2a65a', [-.3, .4, 0], { main: true, rot: [0, 0, .6] })] },
  // (task LN1, AV4-P04 "hard to see bird") a body, a head, two wings that beat (first-words-play.ts PLAY_FLAPS), a tail, a pale breast, an eye each side
  bird: { parts: [P('ball', [.17, .8], '#3f8fe8', [0, .5, 0], { main: true }), P('ball', [.115], '#3f8fe8', [.17, .62, 0], { main: true }), P('box', [.2, .022, .42], '#2f6fd0', [-.02, .56, .27], { main: true }), P('box', [.2, .022, .42], '#2f6fd0', [-.02, .56, -.27], { main: true }),
    P('box', [.26, .02, .15], '#2f6fd0', [-.25, .54, 0], { main: true, rot: [0, 0, -.25] }), P('ball', [.13, .75], '#ffe7c2', [.06, .45, 0], { keep: true }), P('cone', [.035, .13, 6], '#ffa52e', [.32, .61, 0], { keep: true, rot: [0, 0, -Math.PI / 2] }),
    P('ball', [.022], '#1a1a26', [.24, .66, .07], { keep: true }), P('ball', [.022], '#1a1a26', [.24, .66, -.07], { keep: true })] },
  fish: { parts: [P('ball', [.3, .6], '#f28c38', [0, .5, 0], { main: true }), P('cone', [.18, .25, 3], '#f28c38', [-.38, .5, 0], { main: true, rot: [0, 0, Math.PI / 2] })] },
  hat: { parts: [P('cyl', [.45, .45, .03, 20], '#3a3040', [0, .02, 0], { main: true }), P('cyl', [.25, .28, .4, 16], '#3a3040', [0, .22, 0], { main: true }), P('cyl', [.285, .285, .06, 16], '#e5484d', [0, .08, 0], { keep: true })] },
  umbrella: { parts: [P('cone', [.8, .4, 10], '#e5484d', [0, 1.8, 0], { main: true }), P('cyl', [.02, .02, 1.8, 5], '#3a3040', [0, .9, 0], { keep: true })] },
  fountain: { parts: [P('cyl', [.9, 1, .4, 20], S, [0, .2, 0], { main: true }), P('cyl', [.75, .75, .05, 20], '#7fc8ff', [0, .38, 0], { keep: true, op: .8 }), P('cyl', [.12, .15, .9, 10], S, [0, .7, 0], { main: true }), P('ball', [.18], '#bfe8ff', [0, 1.25, 0], { keep: true, op: .7 })] },
  snowman: { parts: [P('ball', [.45], '#ffffff', [0, .42, 0], { main: true }), P('ball', [.32], '#ffffff', [0, 1.05, 0], { main: true }), P('ball', [.22], '#ffffff', [0, 1.52, 0], { main: true }), P('cone', [.04, .25, 6], '#f28c38', [.3, 1.52, 0], { keep: true, rot: [0, 0, -Math.PI / 2] })] },
  statue: { parts: [P('box', [.7, .4, .7], S, [0, .2, 0], { main: true, flat: true }), P('cyl', [.18, .25, 1, 8], S, [0, .9, 0], { main: true, flat: true }), P('ball', [.2], S, [0, 1.55, 0], { main: true, flat: true })] },
  crown: { parts: [P('cyl', [.3, .3, .2, 16, 1], '#f5c84a', [0, .1, 0], { main: true }), ...[0, 1, 2, 3, 4].map(i => P('cone', [.06, .18, 5], '#f5c84a', [Math.sin(i * 1.2566) * .28, .28, Math.cos(i * 1.2566) * .28], { main: true }))] },
  book: { parts: [P('box', [.5, .1, .36], '#8f3b5a', [0, .05, 0], { main: true }), P('box', [.48, .08, .34], '#f6efe0', [.01, .06, 0], { keep: true })] },
  bench: { parts: [P('box', [1.6, .08, .45], W, [0, .45, 0], { main: true }), P('box', [1.6, .4, .06], W, [0, .7, -.2], { main: true }), P('box', [.08, .45, .4], Wd, [-.7, .22, 0]), P('box', [.08, .45, .4], Wd, [.7, .22, 0])] },
  chair: { parts: [P('box', [.5, .06, .5], W, [0, .45, 0], { main: true }), P('box', [.5, .55, .06], W, [0, .72, -.22], { main: true }), ...[[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].map(([x, z]) => P('box', [.05, .45, .05], Wd, [x, .22, z]))] },
  table: { parts: [P('box', [1.2, .07, .8], W, [0, .75, 0], { main: true }), ...[[-.5, -.32], [.5, -.32], [-.5, .32], [.5, .32]].map(([x, z]) => P('box', [.07, .75, .07], Wd, [x, .37, z]))] },
  tent: { parts: [P('cone', [1, 1.4, 4], '#e9a35a', [0, .7, 0], { main: true, rot: [0, Math.PI / 4, 0] }), P('cone', [.3, .7, 4], '#3a3040', [0, .35, .45], { keep: true, rot: [0, Math.PI / 4, 0] })] },
  stone: { parts: [P('ball', [.45, .8], S, [0, .36, 0], { main: true, flat: true })] },
  butterfly: { parts: [P('ball', [.25, .1], '#ffd36b', [-.18, .9, 0], { main: true, rot: [0, 0, .5] }), P('ball', [.25, .1], '#ffd36b', [.18, .9, 0], { main: true, rot: [0, 0, -.5] }), P('cyl', [.02, .02, .3, 5], '#3a3040', [0, .9, 0], { keep: true })] },
  arch: { prop: 'gate-arch', height: 2.6 },
  loom: { prop: 'word-loom', height: 1.8 },
  bean: { parts: [P('ball', [.35, .65], '#ff6f91', [0, .3, 0], { main: true })] },
  plane: { parts: [P('cone', [.35, 1, 3], '#f6f1e6', [0, .9, 0], { main: true, flat: true, rot: [0, 0, -Math.PI / 2] })] },
  wall: { parts: [P('box', [.4, 1.2, 1.8], S, [0, .6, 0], { main: true, flat: true })] },
  ball: { parts: [P('ball', [.4], '#3d7fe0', [0, .4, 0], { main: true }), P('torus', [.4, .03], '#f7f4ec', [0, .4, 0], { keep: true })] },
  flag: { parts: [P('cyl', [.03, .03, 2, 6], '#6b4a2e', [0, 1, 0], { keep: true }), P('box', [.8, .5, .02], '#e5484d', [.42, 1.7, 0], { main: true })] },
  duck: { parts: [P('ball', [.3, .75], '#f5d33b', [0, .25, 0], { main: true }), P('ball', [.18], '#f5d33b', [.22, .5, 0], { main: true }), P('cone', [.06, .15, 6], '#f28c38', [.42, .5, 0], { keep: true, rot: [0, 0, -Math.PI / 2] })] },
  ...SAID_LOOKS,   // (task ST1)
  ...MADE_LOOKS,   // (task WK1)
};

/** what each stuff looks like on a thing */
export const DREAM_MATERIALS: Record<string, MatLook> = {
  wooden: { color: '#b07a4a' }, stone: { color: '#a9a39a', flat: true }, paper: { color: '#f6f1e6' }, jelly: { color: '#ff8fb8', opacity: .78 }, rope: { color: '#c8a46a' },
  glass: { color: '#cfeefa', opacity: .45 }, gold: { color: '#f5c84a', emissive: .15 }, ice: { color: '#d6f2ff', opacity: .75, emissive: .1 }, metal: { color: '#9aa4ae' },
  candy: { color: '#ffb3d9', emissive: .05 }, crystal: { color: '#b9a4ff', opacity: .6, emissive: .25 }, cloud: { color: '#ffffff', opacity: .9 },
};

/** what each thing that sounds sounds like: a note (semitones from the bell's C) and its voice */
export const DREAM_SOUNDS: Record<string, { voice: 'bell' | 'drum' | 'horn' | 'whistle'; note: number }> = {
  bell: { voice: 'bell', note: 0 }, chime: { voice: 'bell', note: 7 }, harp: { voice: 'bell', note: 12 }, gong: { voice: 'bell', note: -12 },
  drum: { voice: 'drum', note: 0 }, horn: { voice: 'horn', note: -5 }, whistle: { voice: 'whistle', note: 19 },
};

/** in the test area (lab=utter&dream=1): the rare words lie about on signs, so reading the world grows what he can say */
export const DREAM_LAB_SOURCES: WordSource[] = [
  ...UTTER_LAB_SOURCES,
  { id: 'rainbow-sign', word: 'rainbow', line: '“After the rain: rainbow.” Someone painted it badly.', kind: 'sign', at: [62.6, -37.6], y: 1.8, reach: 2.6 },
  { id: 'carpet-roll', word: 'carpet', line: 'A rolled carpet. The tag says “flies, sometimes”.', kind: 'object', at: [80.2, -38.4], y: 1.0, reach: 2.6 },
  { id: 'gong-sign', word: 'gong', line: '“Do NOT strike the gong.” Noted. Filed. Tempting.', kind: 'sign', at: [80.4, -41.9], y: 1.8, reach: 2.6 },
];

/** the test area with the dream on (lab=utter&dream=1): the lab's three places, then a gap only something that carries can
 *  cross (to a fourth platform), a ledge to climb to, and a bird asleep that only a loud enough sound wakes */
export const DREAM_LAB_VARIANT: LabVariant = {
  extraPlatforms: [[82.4, -25]],
  extraSites: [{ at: [82.4, -36.8], from: [82.4, -38.6] }, { at: [83.3, -24.3], from: [81.8, -25.6] }, { at: [80.9, -24.5], from: [82.2, -26.3] }],
  ledge: { at: [84.4, -23.3], height: 2.2, word: 'sky' },
  sleeper: { at: [80.2, -23.3] },
  intro: ['Words everywhere. If I say a thing, does it happen?', 'Press Enter, or tap my chest ring. Then say anything.'],
  firstFail: 'Not what I meant. But I did say it. Wrong is free here.',
  summaryStays: true,
};
