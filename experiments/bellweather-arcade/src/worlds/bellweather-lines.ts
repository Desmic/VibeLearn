// What Bellweather's townsfolk say to Zip as he passes, and in whose voice.
// Original lines. They sketch the world and hint at where to go; a course
// generator would write these with the rest of the story.
// (task P1-S, review D 8: each greeter sets up something that pays off later; the template lines are cut)
//   chatB's lilies close when the Eye comes (TOWN_AFTER); "the old machine" is the Warden (the jar, "Hello, fifteen.")
//   view: the Old Bridge frays because nobody says it (world bible 1): Blossom Isle's bridge to nowhere, the eval cloth
//   canopy: the arrival before Zip, who never asked anything (the berth plate FOR ARRIVAL 14 · NEVER FLOWN, the ending)   (task RP1)
//   reader: the first words ever sent were one word with a question mark (Zip says it into the dark arch later)   (task RP1)
//   stroll1: the listening tower on the horizon: it hears everybody and nobody asked what it felt (the Warden)   (task RP1)
//   stroll2: the bell bot's one safe tune (the Warden's way: the jar's one line, Oriel's one verse)
//   stroll3: Mira writes the festival's words ("I write them! Take me, and leave theirs.")
export const TOWN_LINES: Record<string, string[]> = {
  chatA: ['Welcome, arrival! The garden hums louder when you pass.', 'Mira was up all night over one line.'],   // (task RP1)
  chatB: ['Mind the lilies. They close at the first bell.', 'Heard the old one answered someone yesterday.'],
  view: ['Its maker let the Old Bridge go. It\'s fraying.', 'The falls sing on still days. Listen.'],
  canopy: ['There was one before you. Quiet one.', 'Never asked anyone a single question.'],   // (task RP1)
  reader: ['Shh. I\'m reading about the first words ever sent.', 'It only says one thing. "Hello?" With a question mark.'],   // (task RP1)
  stroll1: ['See the tower on the horizon? Gran called it the listening tower.', 'It hears everybody, she said. Nobody asked what it felt.'],   // (task RP1)
  stroll2: ['That bell plays one tune. Has done for years.', 'Same tune every hour. Safe, I suppose.'],
  stroll3: ['Mira\'s writing this year\'s first line.', 'Don\'t tell her I peeked. It rhymes!'],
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
