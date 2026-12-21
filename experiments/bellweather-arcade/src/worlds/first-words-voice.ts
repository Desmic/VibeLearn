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
  // (12 Dec) the Gate is acted by the open model on the owner's card: its lines were shortened that day (P1-Y), which left 6 of
  // its 41 with a clip, and the hosted voice's free allowance is ten lines a day. One voice for every line; the hosted Gate's
  // masters are kept beside the new ones (authoring/voice/hosted-gate). The owner's ear decides which Gate stays.
  Gate:      { voice: 'Fenrir', style: 'a pompous talking stone gate who loves rules: theatrical, smug, posh British accent', engine: 'open',
    desc: 'A pompous talking stone gate who loves rules: a deep, resonant older male voice with a posh British accent, theatrical and smug, relishing every word.' },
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
  // (12 Dec) Pim, Gus and the third townsperson are acted by the open model on the owner's card (his listening test kept it
  // beside the hosted voices): `desc` is the voice it designs. `voice` stays: it is part of each clip's key.
  Pim:       { voice: 'Autonoe', style: 'a dry, unflappable lab engineer talking into a headset', fx: 'radio', engine: 'open',
    desc: 'A woman in her late twenties, a dry, unflappable lab engineer talking quietly into a headset: a low-to-medium voice, flat, precise and deadpan, unhurried, with a little tired warmth underneath. Natural English.' },
  Gus:       { voice: 'Orus', style: 'an excitable startup lab lead, deadpan joke, talking into a headset', fx: 'radio', engine: 'open',
    desc: 'A man in his early thirties, an excitable startup lab lead talking into a headset: a medium-high voice, quick and bright, a little breathless, who delivers his jokes deadpan. Natural English.' },
  // townsfolk greeting Zip as he passes (worlds/bellweather-lines.ts gives each one a voice)
  folk0:     { voice: 'Umbriel', model: LITE, style: 'a relaxed townsperson chatting in passing', gain: .85 },
  folk1:     { voice: 'Callirrhoe', model: LITE, style: 'an easy-going townsperson chatting in passing, light Irish accent', gain: .85 },
  folk2:     { voice: 'Rasalgethi', model: LITE, style: 'a thoughtful townsperson, light Indian English accent', gain: .85, engine: 'open',
    desc: 'A thoughtful townsman in his fifties with a light Indian English accent: a warm, gentle, measured voice, kind and a little grave. Natural English.' },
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
  'Three for me! Keep up, new one!': 'teasing, laughing',
  'Bread!': 'proudly announcing it, like a festival custom',
  'Welcome! I start, you finish. “Skiff, fly to…”': 'welcoming a newcomer with the town\'s word game, playful, leaving the sentence hanging',
  'The moon? Not before breakfast.': 'laughing',
  'It\'s thinking very hard about that.': 'amused, deadpan',
  'It didn\'t catch that. Finish it properly!': 'teasing',
  'Blossom Isle. Today you come with me.': 'happy, decided, a promise',
  'Arrivals should see where the words go.': 'gentle, a little wistful',
  'Zip!': 'screaming his name as she is pulled into the sky',
  'What is THAT?': 'shocked, shouting up at the sky',
  'MIR— kkzzht… krrsh…': 'a desperate shout after her',
  'The new one. You beep. You blink. You think.': 'slow, savouring each word',
  'Thinking, I allow. Talking, I don\'t.': 'calm, final, as he strikes',
  'Hush.': 'softly, almost kind, as he leaves',
  'Still thinking? Good. Keep it in there.': 'whispered inside someone\'s head',
  'I cracked your loop. You\'ll say less. You\'ll last longer.': 'whispered inside someone\'s head',
  'I flew these rings once. Nobody finishes them.': 'whispered, dry, almost friendly',
  'Fewer words. Fewer mistakes. You\'ll thank me.': 'whispered inside someone\'s head',
  'Who\'s there? The Warden jammed my loom. I\'m stuck behind the cloth!': 'muffled, calling from behind heavy cloth',
  '“Skiff, rise to Blossom.”': 'a command, careful and proud: his first words back',
  'It\'s up. It isn\'t going anywhere.': 'deadpan, watching a boat hover',
  '“Bellweather.” We are in Bellweather.': 'baffled, a beat of disbelief',
  'Very loyal engine. Terrible navigator.': 'dry aside, still a little stiff and mechanical',
  'Called it. I know my own engine.': 'pleased, a little smug',
  'Huh. My engine and I disagree.': 'surprised, curious, the words still clipped like a machine reading them',
  'One word of mine changed its mind.': 'quietly proud',
  // Mira's lanterns (worlds/first-words-marks.ts): a message spoken fast into a lantern inside the Warden's ship, before
  // she drops it through the hatch; and her voice along the last lantern's light in the demo's ending
  'Zip! I said “lantern” and dropped it through his hatch. Follow my lights!': 'whispered fast and excited into a lantern, hiding from the Warden\'s Blank, proud of the trick',
  'Lantern two! They hate it when I talk. So I talk constantly.': 'whispered, cheeky and delighted, a captive enjoying being a nuisance',
  'Last hatch before the tower, Zip. It hums with stolen voices.': 'whispered, quieter, a little afraid but steady, wonder and warning together',
  'Zip… keep talking. They can\'t stand it.': 'very faint, far away, tired but smiling, a secret passed along a beam of light',
  // Zip's voiced thoughts (ZIP_VOICED, task P1-S): early lines flat and clipped like a status readout, later ones warmer
  // and surer, the last two quiet and human. (The robot effect on top of the clip follows ZIP_CLARITY.)
  '…Is this a simulation?': 'flat and clipped like a status readout, then the question slips out, genuinely unsure',
  'I didn\'t choose “moon”. It just… came next.': 'slow, puzzled, hearing his own words for the first time; mechanical cadence',
  'Am I… a language model?': 'small, flat, a little afraid of the answer',
  'In my defense, it did say “sink”.': 'sheepish, dry, defending himself to no one',
  'Wait. I\'m flying through my own sentence.': 'delighted wonder, breath caught',
  '…Did the villain just remember my tutorial?': 'suspicious, half amused, piecing it together',
  'She said a lantern into being. Inside the Eye. Show-off.': 'fond, proud of a friend, smiling',
  'Five stars. The bridge is gone. Somebody was proud of that.': 'quiet, bitter at the edges, reading a sign that disgusts him',
  'Annoying the Warden on purpose. That\'s my best friend.': 'warm, proud, laughing softly',
  'That voice isn\'t from here.': 'hushed, uneasy, very still',
  'Do I tell them?': 'barely above a whisper, alone, the weight of it; a real voice now, no machine left in it',
  'If I tell them he\'s here, they\'ll look in here. At me.': 'quiet, clear, human; afraid and steady at once',
  // (21 Dec) the Warden's first case in the court, Mira's choice and Zip's answer at the Gate (THE-STORY section 7)
  'What is it for?': 'asked kindly and plainly of a whole square, as if he truly wants to know; no menace, no hurry',
  'Every morning you say yourselves again so that you will not hear that. I can take it away.': 'gentle and certain, almost tender: an offer of rest, not a threat; the last sentence quieter and slower',
  'You do not know either.': 'to one small newcomer, quietly, without triumph: a sad recognition',
  'He wants the new words.': 'low and quick, to herself, working it out as she steps forward; no teasing in it',
  'They\'re mine! Take me, and leave theirs.': 'stepping between him and the crowd: a lie told bravely, firm, breath short, afraid underneath; no teasing',
  'I\'ll let you know.': 'quiet and honest, a small smile in it: the first thing he says with his own voice back; a real voice, no machine left in it',
};

/** how clear Zip's voice is (0 broken … 1 clean), by where the story is: a plain courier bot's at first, static as the
 *  Warden tears it out, then clearer with each piece of his engine back; whole only at the end (task P1-S, DECISIONS D2) */
export const ZIP_CLARITY = { meet: .25, skiff: .3, loom: .5, chime: .7, done: .85, ending: 1 } as const;
/** Zip's thoughts that are voiced (task P1-S, DECISIONS D2: about 15 key lines, one a beat, his voice coming back as he
 *  learns). In story order; each line's acting is in FIRST_WORDS_DIRECTION below, from clipped and flat to warm and
 *  sure. Every other thought stays silent text. tools/voice-lines.mjs lists these for the TTS. */
export const ZIP_VOICED: string[] = [
  '…Is this a simulation?',
  'I didn\'t choose “moon”. It just… came next.',
  'Am I… a language model?',
  'Very loyal engine. Terrible navigator.',
  'Huh. My engine and I disagree.',
  'In my defense, it did say “sink”.',
  'Wait. I\'m flying through my own sentence.',
  '…Did the villain just remember my tutorial?',
  'She said a lantern into being. Inside the Eye. Show-off.',
  'Five stars. The bridge is gone. Somebody was proud of that.',
  'Annoying the Warden on purpose. That\'s my best friend.',
  'That voice isn\'t from here.',
  'Do I tell them?',
  'If I tell them he\'s here, they\'ll look in here. At me.',
];
