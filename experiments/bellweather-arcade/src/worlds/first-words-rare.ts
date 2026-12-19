import type { RareWordsSpec } from '../kit/rare-words';

// The stray sparks' rare words (task J2, kit/rare-words.ts): each of the ten sparks of Zip's voice off the path
// (first-words-finds.ts) carries a word his engine didn't have. Said at its place, it makes something small happen there.
// One per spark, on the same isle as the spark; nothing needs them. Places are named by story.ts (its rare-word places).
const CONFETTI = ['#ff8fb1', '#ffd36b', '#b98cff', '#7fe0c9', '#ffffff', '#ff9e6b'];
export const FIRST_WORDS_RARE: RareWordsSpec = {
  schema: 'vibelearn.rare-words.v1',
  reach: 3.2,
  text: { say: 'Say “{word}” ✦', found: '✦ Stray spark {n} of {total} · a rare word: “{word}”' },
  words: [
    // Bellweather (found before the skiff flies)
    { find: 'west-plaza', word: 'confetti', at: 'bell-frame', place: 'the bell frame', makes: 'none', react: 'bells', y: 2.4,
      payoff: { y: .2, flash: { color: '#fff2c4', size: 1.6, secs: .6 }, petals: { colors: CONFETTI, count: 60, speed: 2.2, up: 3.2, secs: 2.6 } },
      hint: '“Confetti”? The bell frame looks like it could use some.', line: 'Confetti from one word. Best trick in the sky.' },
    { find: 'east-nook', word: 'bubbles', at: 'kites', place: 'the kite flyers in the court', makes: 'bubbles', y: 1.1,
      payoff: { flash: { color: '#e8f8ff', size: 1.2, secs: .5 } },
      hint: '“Bubbles.” The kite flyers in the court would love those.', line: 'Bubbles! The kids are pretending not to be impressed.' },
    { find: 'canopy-corner', word: 'rainbow', at: 'garden-bed', place: 'the bell garden', makes: 'rainbow', y: .2,
      payoff: { ring: { color: '#ffe66b', radius: 1.6, secs: .8 } },
      hint: '“Rainbow.” The bell garden has room for one.', line: 'A rainbow in the bell garden. I said that. Me.' },
    // Blossom Isle
    { find: 'blossom-west', word: 'butterflies', at: 'gate', place: 'the Gate', makes: 'butterflies', y: 1.2,
      payoff: { flash: { color: '#fff6dc', size: 1.2, secs: .5 } },
      hint: '“Butterflies.” I bet the Gate gets lonely.', line: 'Butterflies for the Gate. It says it doesn\'t care. It cares.' },
    { find: 'blossom-south', word: 'fireworks', at: 'blossom-landing', place: 'the Blossom Isle landing', makes: 'none', y: 4.2,
      payoff: { flash: { color: '#ffe9b0', size: 2.6, secs: .7 }, streaks: { color: '#ffd36b', count: 18, length: 1.1, speed: 6, secs: 1.1 }, petals: { colors: CONFETTI, count: 48, speed: 3.4, up: 1.2, secs: 2.2 } },
      hint: '“Fireworks.” The landing could use a proper welcome.', line: 'Fireworks over the landing! Mira, if you saw that, it was me.' },
    // Loom Isle
    { find: 'loom-east', word: 'tapestry', at: 'loom', place: 'the Word Loom', makes: 'none', react: 'loom', y: 2.5,
      payoff: { flash: { color: '#ffe2a8', size: 1.6, secs: .6 }, petals: { colors: ['#e3b47e', '#6fb8e8', '#c46a4e', '#ffd36b'], count: 40, speed: 1.6, up: 2.2, secs: 2.2 } },
      hint: '“Tapestry.” The loom would know what to do with that.', line: 'A tapestry in one word. The loom is showing off now.' },
    { find: 'loom-south', word: 'snow', at: 'loom-landing', place: 'the Loom Isle landing', makes: 'none', y: 3.4,
      payoff: { petals: { colors: ['#ffffff', '#eef6ff', '#dfeeff'], count: 70, speed: .5, up: .3, secs: 4.5 } },
      hint: '“Snow.” On a sky isle? Worth a try at the landing.', line: 'Snow on Loom Isle. Tiny, perfect, gone.' },
    { find: 'loom-west', word: 'meadow', at: 'loom-rim', place: 'the west rim of Loom Isle', makes: 'bloom', y: 0,
      payoff: { y: .4, ring: { color: '#ffd36b', radius: 1.4, secs: .7 }, petals: { colors: ['#ff8fb1', '#ffd36b', '#ffffff'], count: 24, speed: 1.4, up: 2, secs: 1.6 } },
      hint: '“Meadow.” The west rim of this isle is bare rock. For now.', line: 'Flowers! Loom Isle just got a garden.' },
    // Chime Isle
    { find: 'chime-west', word: 'fireflies', at: 'crowd', place: 'the crowd by the tower', makes: 'none', react: 'cheer', y: 1.6,
      payoff: { petals: { colors: ['#fff4a0', '#ffe066', '#d8ff8a'], count: 40, speed: .7, up: 1.4, secs: 4 } },
      hint: '“Fireflies.” Real ones, this time. The crowd might like a light show.', line: 'Real fireflies. The crowd is impressed. I\'m impressed.' },
    { find: 'chime-east', word: 'encore', at: 'oriel', place: 'Oriel the bard', makes: 'none', react: 'encore', y: 1.8,
      payoff: { flash: { color: '#fff2c4', size: 1.4, secs: .6 }, ring: { color: '#ffd36b', radius: 1.8, secs: .8 } },
      hint: '“Encore.” Oriel would want to hear that one.', line: 'Encore! Oriel bowed. To me. I\'m keeping that.' },
  ],
};
/** the places the story names (story.ts), and the reactions it has (tools/flowcheck.mjs checks the data against them) */
export const RARE_PLACES = ['bell-frame', 'kites', 'garden-bed', 'gate', 'blossom-landing', 'loom', 'loom-landing', 'loom-rim', 'oriel', 'crowd'];
export const RARE_REACTS = ['bells', 'loom', 'cheer', 'encore'];
