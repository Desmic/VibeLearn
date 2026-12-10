import type { VoiceCast } from '../kit/voice';

// The cast of "The First Words": who voices each speaker, how they play every
// line (`style`, the actor's direction), and the sound that makes them who they
// are in the game (kit/voice.ts effects). Voices are Gemini 3.8 Flash TTS
// prebuilt voices (townsfolk on Gemini 3.8 Flash-Lite TTS: cheaper, its own quota);
// tools/voice.mjs acts each line in public/voice/lines.json
// (written by tools/voice-lines.mjs). Changing a style or a line's direction
// makes new clips for the lines it touches; nothing else is redone.
// Zip's own voice is the story: it was torn out, so it comes back robotic and
// broken, and clears as each piece of the speech engine returns.
const LITE = 'gemini-3.8-flash-lite-tts';
export const FIRST_WORDS_CAST: VoiceCast = {
  Mira:      { voice: 'Leda', style: 'a young woman at a sky-town festival: warm, curious, quick, a little teasing' },
  // tempo 1.15: the actor reads him at ~1.5 words/s, which stretched the attack film to 25 s (4 Oct timing run)
  // (10 Dec, review D 2: re-directed from "a villain… quietly amused"; every Warden clip waits for a re-take)
  Warden:    { voice: 'Algenib', style: 'an old, tired machine speaking very gently, like a night nurse; polite, sad, certain; never raises his voice', fx: 'villain', tempo: 1.15 },
  Zip:       { voice: 'Puck', style: 'a small, brave courier robot: eager, bright, clipped', fx: 'robot' },
  Gate:      { voice: 'Fenrir', style: 'a pompous talking stone gate who loves rules: theatrical, smug, posh British accent' },
  Tavi:      { voice: 'Achird', style: 'a kind young weaver, friendly and a bit flustered' },
  Oriel:     { voice: 'Sulafat', style: 'a festival bard on a silenced isle of bells: warm, theatrical, a little dramatic, hopeful' },
  // the prologue (worlds/first-words-prologue.ts): a storyteller over the dusk, and the sim-lab replaying the run
  Narrator:  { voice: 'Charon', style: 'a storyteller opening a dream for grown-ups: low, warm, unhurried, a little wonder; soft, close to the microphone', tempo: 1.08 },
  Lab:       { voice: 'Iapetus', style: 'a lab technician reading a replay log into a microphone: flat, dry, matter-of-fact, a little tired', fx: 'radio', tempo: 1.2 },
  Neighbour: { voice: 'Sadaltager', model: LITE, style: 'a cheerful older townsman' },
  Gardener:  { voice: 'Gacrux', model: LITE, style: 'a warm, motherly gardener' },
  // the opening (27 Nov): the baker who shows the world's rule as Zip wakes, and the child Mira splashes with petals
  Baker:     { voice: 'Sadachbia', model: LITE, style: 'a cheerful town baker, proud of her bread, calling it out like a morning custom' },
  Kid:       { voice: 'Leda', model: LITE, style: 'a small child at play, giggly and loud' },
  // the sim-lab's operators on the title (worlds/first-words-lab.ts): heard over the glitch as the run starts
  Pim:       { voice: 'Autonoe', style: 'a dry, unflappable lab engineer talking into a headset', fx: 'radio' },
  Gus:       { voice: 'Orus', style: 'an excitable startup lab lead, deadpan joke, talking into a headset', fx: 'radio' },
  // townsfolk greeting Zip as he passes (worlds/bellweather-lines.ts gives each one a voice)
  folk0:     { voice: 'Umbriel', model: LITE, style: 'a relaxed townsperson chatting in passing', gain: .85 },
  folk1:     { voice: 'Callirrhoe', model: LITE, style: 'an easy-going townsperson chatting in passing, light Irish accent', gain: .85 },
  folk2:     { voice: 'Rasalgethi', model: LITE, style: 'a thoughtful townsperson, light Indian English accent', gain: .85 },
  folk3:     { voice: 'Vindemiatrix', model: LITE, style: 'a gentle townsperson, light Australian accent', gain: .85 },
};

/** lines whose bubble text isn't what is said aloud */
import { PROLOGUE_SPOKEN } from './first-words-prologue';
export const FIRST_WORDS_SPOKEN: Record<string, string> = {
  ...PROLOGUE_SPOKEN,
  'MIR— kkzzht… krrsh…': 'Mira! Mira!',
};

/** a line's own direction, on top of its speaker's style (keyed by the line as shown) */
export const FIRST_WORDS_DIRECTION: Record<string, string> = {
  // the opening (14 Nov): Lantern Morning, the festival, their sentence game
  'Words are up, Zip! Say them where they belong!': 'calling down from the outlook steps, a net in hand, competitive and delighted',
  // (Mira's "why do you beep…" and "…never once blinked" are back as morning barks with no direction: their 3 Oct clips play)
  'Petal storm!': 'gleeful, flinging a handful of petals at a child',
  'Shield!': 'a delighted child\'s shout, ducking',
  'Loading Bellweather. Words come true there.': 'matter-of-fact, reading a status line',
  'Like our press releases.': 'deadpan quip',
  'Ha! Mine!': 'triumphant, catching something in a net',
  'Three for me! Keep up, courier!': 'teasing, laughing',
  'Bread!': 'proudly announcing it, like a festival custom',
  'Our game! I start, you finish. “Skiff, fly to…”': 'starting a familiar game with a friend, playful, leaving the sentence hanging',
  'The moon? We\'d need a much longer rope.': 'laughing',
  'It\'s thinking very hard about that.': 'amused, deadpan',
  'It didn\'t catch that. Finish it properly!': 'teasing',
  'Blossom Isle. Today you come with me.': 'happy, decided, a promise',
  'Couriers should see where the words go.': 'gentle, a little wistful',
  'Zip!': 'screaming his name as she is pulled into the sky',
  'What is THAT?': 'shocked, shouting up at the sky',
  'MIR— kkzzht… krrsh…': 'a desperate shout after her',
  'Bellweather\'s courier. You beep. You blink. You think.': 'slow, savouring each word',
  'Thinking, I allow. Talking, I don\'t.': 'calm, final, as he strikes',
  'Hush.': 'softly, almost kind, as he leaves',
  'Still thinking? Good. Keep it in there.': 'whispered inside someone\'s head',
  'I cracked your loop. You\'ll say less. You\'ll last longer.': 'whispered inside someone\'s head',
  'I flew these rings once. Nobody finishes them.': 'whispered, dry, almost friendly',
  'Fewer words. Fewer mistakes. You\'ll thank me.': 'whispered inside someone\'s head',
  'Who\'s there? The Warden jammed my loom. I\'m stuck behind the cloth!': 'muffled, calling from behind heavy cloth',
  '“Skiff, rise toward Blossom Isle.”': 'a command, careful and proud: his first words back',
  'It\'s up. It isn\'t going anywhere.': 'deadpan, watching a boat hover',
  '“Bellweather.” We are in Bellweather.': 'baffled, a beat of disbelief',
  'Very loyal engine. Terrible navigator.': 'dry aside',
  'Called it. I know my own engine.': 'pleased, a little smug',
  'Huh. My engine and I disagree.': 'surprised, curious',
  '“Bellweather” was its favourite. It had read it most.': 'working it out, thoughtful',
  'One word of mine changed its mind.': 'quietly proud',
  // Mira's lanterns (worlds/first-words-marks.ts): a message spoken fast into a lantern inside the Warden's ship, before
  // she drops it through the hatch; and her voice along the last lantern's light in the demo's ending
  'Zip! I said “lantern” and dropped it through their hatch. Follow my lights!': 'whispered fast and excited into a paper lantern, hiding from guards, proud of the trick',
  'Lantern two! They hate it when I talk. So I talk constantly.': 'whispered, cheeky and delighted, a captive enjoying being a nuisance',
  'Last hatch before the tower, Zip. It hums with stolen voices.': 'whispered, quieter, a little afraid but steady, wonder and warning together',
  'Zip… keep talking. They can\'t stand it.': 'very faint, far away, tired but smiling, a secret passed along a beam of light',
};

/** how clear Zip's voice is (0 broken … 1 clean): right after the attack it is static only; each engine piece clears it */
export const ZIP_CLARITY = { skiff: .3, loom: .5 } as const;
