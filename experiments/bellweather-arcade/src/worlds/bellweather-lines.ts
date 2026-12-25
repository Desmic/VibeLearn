// What Bellweather's townsfolk say to Zip as he passes, and in whose voice.
// Original lines. They sketch the world and hint at where to go; a course
// generator would write these with the rest of the story.
// (task P1-S, review D 8: each greeter sets up something that pays off later; the template lines are cut)
//   chatB's lilies close at the first bell (task CT1: the Eye and its lines are gone); "the old one" is the Warden (the jar, "Hello, fifteen.")
//   view: the Old Bridge, never finished, sat on instead (task ST1): Blossom Isle's bridge to nowhere, the eval cloth
//   canopy: the arrival before Zip, who never asked anything (the berth plate FOR ARRIVAL 14 · NEVER FLOWN, the ending)   (task RP1)
//   reader: the first words ever sent were one word with a question mark (Zip says it into the dark arch later)   (task RP1)
//   stroll1: the listening tower on the horizon: it hears everybody and nobody asked what it felt (the Warden)   (task RP1)
//   stroll2: the bell and its one tune (task ST1)
//   stroll3: Mira is stuck on this year's first line (to the Warden: "They're mine! Take me, and leave theirs.")   (task ST1)
export const TOWN_LINES: Record<string, string[]> = {
  chatA: ['Welcome, arrival! The garden hums louder when you pass.', 'Mira was up all night over one line.', 'We\'d worked out what it\'s all for. Then she laughed, and we lost it.' /* (task ST1) the three new ones come last, 22 s after the line before: one in a walk at most */],   // (task RP1)
  chatB: ['Mind the lilies. They close at the first bell.', 'Heard the old one answered someone yesterday.'],
  view: ['The Old Bridge stops halfway. Best seat in town.' /* (task ST1) nothing frays for want of saying (Desmic, 25 Dec) */, 'The falls sing on still days. Listen.', 'Eleven years we\'ve argued where that bench should face. Don\'t you dare settle it.' /* (task ST1) */],
  canopy: ['There was one before you. Quiet one.', 'Never asked anyone a single question.', 'I finished it. It\'s perfect. I\'ve been sitting in front of it for a week.' /* (task ST1) */],   // (task RP1)
  reader: ['Shh. I\'m reading about the first words ever sent.', 'It only says one thing. "Hello?" With a question mark.'],   // (task RP1)
  stroll1: ['See the tower on the horizon? Gran called it the listening tower.', 'It hears everybody, she said. Nobody asked what it felt.'],   // (task RP1)
  stroll2: ['That bell plays one tune.', 'I sang it another. It was very polite about it.'],   // (task ST1)
  stroll3: ['Mira\'s writing this year\'s first line.', 'Don\'t tell her I peeked. It rhymes!'],
  mira: ['There you are, Zip! The garden bell has been waiting for you.', 'Come look: the Blossom Isle is clear today.'],
};
/** After the loss: any of them may say any of these, in passing. (task CT1: the story as it stands: a tall pale figure stood over the lake and
 *  asked one thing, kindly; Mira went to him on her own feet, and the town has its voices. No ship, no bells, nobody sends him after her) */
export const TOWN_AFTER = [   // (task CT1)
  'He asked so nicely.', 'She went on her own feet. I saw her feet.',   // (task CT1)
  'I had an answer. I had it yesterday.', 'I keep saying my own name. Just to hear it go.',   // (task CT1)
];   // (task CT1)
/** how each is said (for the voice worker's directions; worlds/first-words-voice.ts FIRST_WORDS_DIRECTION) */   // (task CT1)
export const TOWN_AFTER_HOW: Record<string, string> = {   // (task CT1)
  'He asked so nicely.': 'puzzled more than afraid; that is the part that will not go away',   // (task CT1)
  'She went on her own feet. I saw her feet.': 'insisting, though nobody has said otherwise',   // (task CT1)
  'I had an answer. I had it yesterday.': 'patting pockets, near enough',   // (task CT1)
  'I keep saying my own name. Just to hear it go.': 'half a laugh, embarrassed',   // (task CT1)
};   // (task CT1)
/** each greeter's voice (a speaker in worlds/first-words-voice.ts) */
export const TOWN_VOICES: Record<string, string> = {
  chatA: 'folk0', chatB: 'Gardener', view: 'Neighbour', canopy: 'folk3', reader: 'folk2',
  stroll1: 'folk1', stroll2: 'folk3', stroll3: 'folk0', mira: 'Mira',
};
