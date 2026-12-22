// The First Words' manifest (kit/manifest.ts): what this game is made of, for the game itself
// (saves), its checks, AI play-testers and agents. Data only: everything it names is the
// same object the game plays with.
import type { GameManifest } from './kit/manifest';
import { ECHO_SKIFF_STATION, ECHO_SKIFF_RULES } from './worlds/first-words-echo';
import { FIRST_WORDS_L1_STATIONS } from './worlds/first-words-stations';
import { GATE_RULES, RELAY_RULES } from './worlds/first-words-rules';
import { LOOM_STATION, LOOM_RULES, LOOM_RING_STATION, LOOM_RING_RULES, KNOT_STATION, KNOT_RULES, STOP2_STORY } from './worlds/stop2-loom';
import { CHIME_STATION, CHIME_RULES, CHIME_CONSOLE, CHIME_LOCK_STATION, CHIME_LOCK_RULES, CHIME_BARD_STATION, CHIME_BARD_RULES, CHIME_KNOT_STATION, CHIME_KNOT_RULES, STOP3_STORY } from './worlds/stop3-chime';
import { FIRST_WORDS_PROGRESS } from './worlds/first-words-progress';
import { FIRST_WORDS_L1 } from './worlds/first-words-story';
import { FIRST_WORDS_SOUND, FIRST_WORDS_BEAT_SOUND } from './worlds/first-words-sound';
import { FIRST_WORDS_CAST, FIRST_WORDS_SPOKEN, FIRST_WORDS_DIRECTION } from './worlds/first-words-voice';

const live = (id: string) => FIRST_WORDS_L1_STATIONS.find(s => s.id === id)!;

export const GAME: GameManifest = {
  schema: 'vibelearn.game.v1',
  id: 'first-words',
  title: 'Bellweather: The First Words',
  teaches: 'How a language model works: it makes text one word (then one piece) at a time, from everything in front of it.',
  audience: '18+',
  protagonist: 'Zip',
  // the game players get (tools/hosted/index.html, #painted) at low quality. Until 9 Oct tests and
  // blind testers ran without the atelier, the crafted portal and the rest, so a dead-end alley by
  // Mira's tree, only in the shipped town, went unseen (found by Claude playing on Desmic's PC)
  testEntry: 'study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=low&auto=0&sea=0&grass=0',   // the checks play on a software renderer: the cloud sea and meadows (visual only) would halve its frame rate and break timed checks (7 Nov)
  storage: {
    save: 'bellweather.save.v1', learning: 'bellweather.learning.v1', decided: 'bellweather.decided.v1', finds: 'bellweather.finds.v1', journal: 'bellweather.journal.v1',
    prefs: ['bellweather.mute', 'bellweather.graphics', 'bellweather.stats', 'vibelearn.music'],
  },
  // Stop 1 wakes the skiff with Echo (the in-world version; the older panel version in
  // first-words-stations.ts is kept for `mech=` comparisons only), then the Gate and the relay
  stations: [ECHO_SKIFF_STATION, live('blossom-gate'), live('relay-contact'), LOOM_STATION, LOOM_RING_STATION, KNOT_STATION, ...(CHIME_CONSOLE ? [CHIME_STATION] : [CHIME_LOCK_STATION, CHIME_BARD_STATION, CHIME_KNOT_STATION])],
  // (Mira's sentence game in the opening has rules too, worlds/first-words-opening.ts, but judges nothing: not a station,
  // so not listed; laddercheck and rules-parity find it in the worlds)
  rules: [ECHO_SKIFF_RULES, GATE_RULES, RELAY_RULES, LOOM_RULES, LOOM_RING_RULES, KNOT_RULES, ...(CHIME_CONSOLE ? [CHIME_RULES] : [CHIME_LOCK_RULES, CHIME_BARD_RULES, CHIME_KNOT_RULES])],
  progress: FIRST_WORDS_PROGRESS,
  stories: [FIRST_WORDS_L1, STOP2_STORY, STOP3_STORY],
  sound: { spec: FIRST_WORDS_SOUND, beats: FIRST_WORDS_BEAT_SOUND },
  voice: { cast: FIRST_WORDS_CAST, spoken: FIRST_WORDS_SPOKEN, direction: FIRST_WORDS_DIRECTION },
  learningDesign: ['design/stop1-learning-design.json', 'design/stop2-loom-learning-design.json', 'design/stop3-warmth-learning-design.json'],
  // drafts (6 Oct) for Desmic to correct: what a newcomer should be able to tell back, and feel
  intent: {
    story: [
      { id: 'story-mira', draft: true, text: 'Mira, the first friend Zip makes, goes with the Warden so that the town keeps its voices; Zip sets out after her.' },   // (task LX1)
      { id: 'story-voice', draft: true, text: 'The Warden takes Zip\'s speech and leaves him thinking; he crosses the city on met and borrowed words until it comes back.' },   // (task LX1)
      // Desmic, 9 Oct: chasing Mira is the big picture; mending the speech engine is the first arc, then other challenges
            { id: 'story-journey', draft: false, text: 'Getting Mira back is what the journey is about, isle to isle by skiff; mending Zip\'s speech engine along the way is its first part.' },
    ],
    experience: [
      { id: 'feel-opening', draft: true, text: 'The first minute makes them curious: a strange, lovely world and someone newly made who has just arrived in it.' },   // (task LX1)
      // Desmic, 25 Oct: "the whole game must have a sense of beauty and awe"
      { id: 'feel-awe', draft: false, text: 'Moments of beauty and awe: Zip\'s speech engine is a living neural net, light running through it as it reads, and the dark rest of his voice lights up node by node as it comes back.' },
      // Desmic, 30 Oct: "a beautiful dream is what I'm thinking of"
      { id: 'feel-dream', draft: false, text: 'The world feels like a beautiful dream: a ringed moon in the day sky, the air full of light and drifting letters, the day turning to dusk across the isles, and at dusk rivers of letters flowing into the Warden\'s engine on the horizon.' },
      { id: 'feel-humour', draft: true, text: 'Zip\'s dry thoughts and the engine\'s mistakes make them smile or laugh.' },
      { id: 'feel-agency', draft: true, text: 'Fixing the engine feels like working it out themselves, not following instructions.' },
      { id: 'feel-flow', draft: true, text: 'They get from story to puzzle without long, lost wandering.' },
      { id: 'feel-reward', draft: true, text: 'Rewards (new words, a way opened) feel earned and make them want the next part.' },   // (task LX1)
    ],
  },
  input: ['touch', 'keyboard', 'mouse'],
  devices: { low: 'Galaxy F15 (phone, 720p, Mali-G57)', laptop: 'Desmic\'s laptop (Chrome)' },
  tests: 'tools/games/first-words.mjs',
  nouns: ['Bellweather', 'First Words', 'first-words', 'Zip', 'Mira', 'Warden', 'Tavi', 'Blossom', 'Loom', 'Oriel', 'Chime', 'skiff', 'Skiff', 'Echo & Engine'],
};
