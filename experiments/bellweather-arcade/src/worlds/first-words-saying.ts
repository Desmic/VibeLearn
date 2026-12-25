// Data only (task FM1): the morning saying in the opening film. As the mist thins the town is already up (`awake`, film s 12 to 19); at the
// end of board 4 the bells ring, people who were each busy with something find one another's eyes, and the town says the same few words
// together, the man of the glass flowers among them (`bells`, `voice`). Played by src/film/town-saying.ts, heard by src/film/saying-sound.ts.
// Seconds are the film's own; metres are the city level's (the court's paving at .13, north is -z). Nobody explains any of it.

type V2 = [number, number];
type V3 = [number, number, number];

/** one syllable: its vowel (saying-sound.ts VOWEL), how long it is (s), how much it is leaned on (0 … 1); `gap`: a breath after it (s) */
export interface Syllable { v: 'ee' | 'eh' | 'ay' | 'ah' | 'aw' | 'oh' | 'oo' | 'er'; s: number; k: number; gap?: number }
export interface Saying { id: string; text: string; why: string; syl: Syllable[] }

/** what the town says. CLAUDE (supervisor) chooses: change `chosen`, and the mouths and the wordless chorus follow it */
export const SAYINGS: Saying[] = [
  { id: 'say-so', text: 'We are here because we say so.', why: 'first choice: true of this world (saying makes), proud and a little cheeky; and it is what the Warden will have an answer to',
    syl: [{ v: 'ee', s: .15, k: .5 }, { v: 'ah', s: .17, k: .6 }, { v: 'ee', s: .36, k: 1, gap: .1 }, { v: 'ee', s: .13, k: .35 }, { v: 'aw', s: .2, k: .55 }, { v: 'ee', s: .17, k: .6 }, { v: 'ay', s: .3, k: 1 }, { v: 'oh', s: .4, k: .8 }] },
  { id: 'you-me', text: 'I say you. You say me. Here we are.', why: 'the turning to each other is in the words themselves; odder, more a custom than a boast',
    syl: [{ v: 'ah', s: .16, k: .7 }, { v: 'ay', s: .2, k: .7 }, { v: 'oo', s: .28, k: 1, gap: .1 }, { v: 'oo', s: .16, k: .7 }, { v: 'ay', s: .2, k: .7 }, { v: 'ee', s: .28, k: 1, gap: .1 }, { v: 'ee', s: .22, k: .8 }, { v: 'ee', s: .15, k: .5 }, { v: 'ah', s: .36, k: 1 }] },
  { id: 'still-here', text: 'Morning. Still here. Still us.', why: 'the smallest and the warmest; it says least about the world',
    syl: [{ v: 'aw', s: .24, k: 1 }, { v: 'ee', s: .2, k: .5, gap: .12 }, { v: 'eh', s: .2, k: .6 }, { v: 'ee', s: .36, k: 1, gap: .12 }, { v: 'eh', s: .2, k: .6 }, { v: 'ah', s: .4, k: 1 }] },
  { id: 'again', text: 'Say it again, and it stays.', why: 'closest to what the Warden offers to take away; the nearest to an explanation; not to be chosen: the keep-saying rule was dropped on 25 December',   // (task SL1)
    syl: [{ v: 'ay', s: .26, k: .9 }, { v: 'eh', s: .13, k: .4 }, { v: 'ah', s: .12, k: .4 }, { v: 'eh', s: .32, k: 1, gap: .12 }, { v: 'ah', s: .15, k: .4 }, { v: 'eh', s: .16, k: .5 }, { v: 'ay', s: .42, k: 1 }] },
];
export const CHOSEN = 'say-so';   // ← the one edit
export const SAID = SAYINGS.find(s => s.id === CHOSEN) ?? SAYINGS[0];

/** to be acted later, each alone in the room, then laid together (VO1 collects these; no clip exists) */
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [
  { speaker: 'Town woman', text: SAID.text, direction: 'Thirties. Every morning since she was small; she says it to one person she is glad to see. An even, unhurried pace, a smile in it by the end. Not a chant, not a pledge.' },
  { speaker: 'Town man', text: SAID.text, direction: 'Forties, low and easy, still half on his way somewhere. The same pace as the others. He means it more on the last word than he expected to.' },
  { speaker: 'Town youth', text: SAID.text, direction: 'Eighteen, bright, close to laughing at whoever is opposite. The same pace.' },
  { speaker: 'Town elder', text: SAID.text, direction: 'Seventy, the glass-flower man. He comes in a word late, on almost no breath, and is with the others by the end. Nothing broken in it: a man finding he is not alone in a room.' },
  { speaker: 'Town child', text: SAID.text, direction: 'Seven, too loud and a little ahead of everyone, very pleased to know all of it.' },
];

/** how many seconds the saying needs beyond those that are there. The opening was 1.6 s shorter after task HA1 (control at 63.4, not 65.0): with
 *  these it is as long as it was before */
export const ROOM = 1.6;

export const TOWN_SAYING = {
  // ── the bells and the voice ──
  /** the strikes: film s, which bell (Bell0 … Bell4 of the bell frame; `t0` … `t2`: the three in the great tree), how hard. The first is alone and is
   *  heard over his face; the second answers it at the cut; then they are all at it, and one is left ringing over the quiet by the pool */
  strikes: [[41.7, 2, 1], [42.3, 1, .8], [42.62, 3, .85], [42.95, 0, .6], [43.05, 't0', .7], [43.3, 4, .6], [43.55, 2, .7], [43.85, 1, .5], [44.1, 't1', .55], [44.3, 3, .5], [44.65, 0, .4], [44.9, 't2', .4], [45.3, 2, .95]] as [number, number | string, number][],
  /** the words begin; the town is with them */
  words: 43.25,
  /** the shots: he hears it on his own close shot, which goes on to `from`; the bells and two people under them; then the child and the youth; then her and him.
   *  (task FM1, FM1-R1, R10, R14: it was one move, and it went through the wall of the way, x -1.32 to -.9, z -7.5 to -2.8. Now the first lens stays west of that
   *  wall and the second looks out of its north arch; both places are free with TN1's gate too. The great tree's bed, .3 high, ends at z -6.1) */
  shots: [
    { id: 'bells', from: 42.3, keys: [
      { t: 42.3, p: [-.6, 1.42, -6.1] as V3, l: [1.05, 2.02, -2.2] as V3, fov: 42 },
      { t: 43.45, p: [-.35, 1.46, -5.85] as V3, l: [1.05, 1.92, -2.2] as V3, fov: 40 },
    ] },
    { id: 'voice', from: 43.45, keys: [
      { t: 43.45, p: [-2.3, 1.3, -6.3] as V3, l: [-2.3, 1.24, -7.8] as V3, fov: 40 },
      { t: 44.25, p: [-2.18, 1.35, -6.4] as V3, l: [-2.12, 1.3, -7.8] as V3, fov: 38 },
    ] },
    { id: 'voice-him', from: 44.25, keys: [
      { t: 44.25, p: [-.1, 1.54, -6.75] as V3, l: { at: 'man', off: [-.32, -.08, 0] as V3 }, fov: 36 },
      { t: 45.6, p: [.08, 1.57, -6.95] as V3, l: { at: 'man', off: [-.3, -.05, 0] as V3 }, fov: 33 },
    ] },
  ],
  /** the one who had walked on and comes back to him: crowd index, where to, facing him */
  back: { who: 3, at: [.08, -8.5] as V2 /* (task FM1, FM1-R5: .12 m nearer, or her arm is too short for his) */, from: 42.6, secs: 1.15 },
  /** he turns to them (yaw), and comes in on this syllable (0: the first) */
  man: { hears: 41.85, turn: [42.9, 43.8] as V2, joins: 3 },
  /** pairs: who, where each of them stands once the shots have cut (x, z). They face each other. `child`: the child, a hair ahead of everyone, and loud */
  pairs: [
    { a: 'child', b: 8, at: [[-2.45, -7.6], [-1.6, -8.05]] as [V2, V2], early: .09 },   // (task FM1, FM1-R1: the youth stood in the stone)
    { a: 10, b: 11, at: [[.0, -3.55], [2.05, -3.35]] as [V2, V2], early: 0 },
    { a: 0, b: 1, at: [[-2.35, -9.35], [-1.5, -9.75]] as [V2, V2], early: 0 },
    { a: 5, b: 6, at: [[.15, -10.35], [1.05, -10.15]] as [V2, V2], early: -.02 },
    { a: 2, b: 7, at: [[2.35, -9.45], [3.15, -9.05]] as [V2, V2], early: .02 },
    { a: 4, b: 9, at: [[-3.6, -8.1], [-3.3, -8.95]] as [V2, V2], early: 0 },
  ] as { a: number | 'child'; b: number; at: [V2, V2]; early: number }[],
  /** when those walking away in his close shot hear it: s after the first strike, each */
  hear: [.35, .55, .25, .4, .7, .5, .8, .65],
  /** a flock goes up from the tree at the second strike */
  birds: { at: 42.3, from: [-3.5, 5.5, -3] as V3, to: [16, 22, -26] as V3, count: 26, secs: 3.4, wide: 3.2 },

  // ── the town already awake, as the lens climbs (12 to 19 s) ──
  awake: {
    until: 19,
    /** a load of the lake's morning coming up out of the cloud on a line, two people hauling it hand over hand at the west rim: the lens rises beside it
     *  (outward from the court's middle along this bearing, radians from north, + to the west; the rim is found where the walking ends) */
    haul: { bearing: 2.02, rise: [[11.5, -46], [15.8, -21], [17.6, -7], [18.9, -1.6]] as V2[], who: [4, 5] as V2, beat: .82 },
    /** the night's cloths shaken out over the rim, one after another: bearing, when, length, colour, who */
    /** (they are seen from 80 m: long and broad, let down over the edge) */
    wide: 2.3,
    /** none (task FM1, FM1-R3): they stood in the terrace like boards. The court is a square tray over a planted skirt and a drum of rock wider than it, so
     *  nothing long falls clear of its edge. One needs a boom over open air, as the hoist has. The people stroll instead (board 3's own) */
    cloths: [] as { bearing: number; at: number; long: number; color: string; who: number }[],
    /** a flock let go from under the rim, up past the lens's way */
    birds: { at: 13.1, from: [-14, -30, 22] as V3, to: [10, 26, -6] as V3, count: 44, secs: 5.4, wide: 9, big: 1.2 /* (task FM1, FM1-R6: 2.3 read as folded paper) */ },
    /** two already at the bells, a hand on one to keep it quiet a little longer */
    ringers: { who: [10, 11] as V2, at: [[.45, -2.75], [1.95, -2.8]] as [V2, V2] },
    /** on their way across the court in the first light (crowd index, from, to) */
    walkers: [[8, [-5.5, 7.4], [-2.4, 2.2]], [9, [4.6, 7.6], [2.4, 1.4]], [12, [-4.8, 1.8], [.2, .2]], [13, [3.4, 3.4], [-1.2, 5.8]]] as [number, V2, V2][],
  },
};

// ── its place in the film ──
interface Shot { id: string; from: number; keys: { t: number }[] }
/** puts the saying's shots among the film's (`FILM` of first-words-film.ts, at the end of that file) and moves what comes after by ROOM: board 5's own
 *  times and the hand-over. Everything there keeps its distances from everything else */
export function roomForSaying(F: { shots: unknown[]; cast: { birth: object; handover: { at: number } } }, by = ROOM) {
  const shots = F.shots as Shot[]; if (shots.some(s => s.id === 'voice')) return;
  const B = F.cast.birth as Record<string, any>, cut = B.start as number, at = shots.findIndex(s => s.from >= cut);
  for (const s of shots.slice(at)) { s.from += by; for (const k of s.keys) k.t += by; }
  shots.splice(at, 0, ...(TOWN_SAYING.shots as unknown as Shot[]));
  const both = (o: Record<string, any>, ...names: string[]) => { for (const n of names) if (Array.isArray(o[n])) o[n] = o[n].map((x: number) => x + by); else o[n] += by; };
  both(B, 'start', 'land', 'last', 'made', 'breath', 'smile', 'out'); both(B.light, 'falls', 'back'); both(B.motes, 'shown', 'leave');
  both(B.child, 'walk', 'tie', 'back'); both(B.child.gift, 'lay', 'wind', 'drawn'); both(B.eyes, 'open'); both(B.turn, 'from', 'to'); both(F.cast.handover, 'at');
}
