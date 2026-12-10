// What Bellweather's townsfolk say to Zip as he passes, and in whose voice.
// Original lines. They sketch the world and hint at where to go; a course
// generator would write these with the rest of the story.
// (task P1-S, review D 8: each greeter sets up something that pays off later; the template lines are cut)
//   chatB's lilies close when the Eye comes (TOWN_AFTER); "the old machine" is the Warden (the jar, "Hello, fifteen.")
//   view: the Old Bridge frays because nobody says it (world bible 1): Blossom Isle's bridge to nowhere, the eval cloth
//   canopy: the courier before Zip, who never asked anything (the berth plate COURIER 14 · VACANT, the ending)
//   reader: one word, then the next (Zip's engine)
//   stroll1: the tower on the horizon was the testing tower (where Mira is taken, the eval cloth, the window)
//   stroll2: the bell bot's one safe tune (the Warden's way: the jar's one line, Oriel's one verse)
//   stroll3: Mira writes the festival's words ("I write them! Take me, and leave theirs.")
export const TOWN_LINES: Record<string, string[]> = {
  chatA: ['Morning, courier! The bell garden hums louder when you pass.', 'Mira asked after you. She\'s by the outlook.'],
  chatB: ['Mind the lilies. They close at the first bell.', 'Heard the old machine answered someone yesterday.'],
  view: ['Nobody says the Old Bridge any more. It\'s fraying.', 'The falls sing on still days. Listen.'],
  canopy: ['There was a courier before you. Quiet one.', 'Never asked anyone a single question. Not like you.'],
  reader: ['Shh. I\'m reading about the first words ever sent.', 'Every message here starts small. One word, then the next.'],
  stroll1: ['See the tower on the horizon? Gran called it the testing tower.', 'Nobody passed, she said. Then nobody asked.'],
  stroll2: ['That bell bot plays one tune. Has done for years.', 'Same tune every hour. Safe, I suppose.'],
  stroll3: ['Mira\'s writing the festival\'s words this year.', 'Don\'t tell her I peeked. It rhymes!'],
  mira: ['There you are, Zip! The garden bell has been waiting for you.', 'Come look: the Blossom Isle is clear today.'],
};
/** After the Warden's attack the town talks about nothing else (anyone may say any of these). */
// (P1-S: the Warden's ship is the Eye; the town remembers losing its voice, and why it came back)
export const TOWN_AFTER = [
  'That Eye took Mira! Right off the outlook.', 'The bells rang on their own. Never seen that.',
  'It flew off past the Blossom Isle.', 'For a moment I couldn\'t say my own name.',
  'All those eyes. It listened to every one of us.', 'Mira traded herself for our voices. Bring her home.',
  'Go after her, Zip. We\'ll keep the lanterns lit.', 'My lilies closed the moment it came.',
];
/** each greeter's voice (a speaker in worlds/first-words-voice.ts) */
export const TOWN_VOICES: Record<string, string> = {
  chatA: 'folk0', chatB: 'Gardener', view: 'Neighbour', canopy: 'folk3', reader: 'folk2',
  stroll1: 'folk1', stroll2: 'folk3', stroll3: 'folk0', mira: 'Mira',
};
