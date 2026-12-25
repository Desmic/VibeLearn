import type { VoiceCast } from '../kit/voice';

// The cast of "The First Words": who voices each speaker, how they play every
// line (`style`, the actor's direction), and the sound that makes them who they
// are in the game (kit/voice.ts effects). Voices are Gemini 3.8 Flash TTS
// prebuilt voices (townsfolk on Gemini 3.8 Flash-Lite TTS: cheaper, its own quota);
// tools/voice.mjs acts each line in public/voice/lines.json
// (written by tools/voice-lines.mjs). Changing a style or a line's direction
// makes new clips for the lines it touches; nothing else is redone.
// Zip's own voice is the story: the Warden takes his speech and leaves him thinking (THE-STORY section 3), and it
// comes back whole at the seal. (task RP1; the old game brought it back broken, piece by piece: ZIP_CLARITY)
const LITE = 'gemini-3.8-flash-lite-tts';
export const FIRST_WORDS_CAST: VoiceCast = {
  Mira:      { voice: 'Leda', style: 'a young woman at a sky-town festival: warm, curious, quick, a little teasing' },
  // tempo 1.15: the actor reads him at ~1.5 words/s, which stretched the attack film to 25 s (4 Oct timing run)
  // (10 Dec, review D 2: re-directed from "a villain… quietly amused"; every Warden clip waits for a re-take)
  Warden:    { voice: 'Algenib', style: 'an old, tired machine speaking very gently, like a night nurse; polite, sad, certain; never raises his voice', fx: 'villain', tempo: 1.15 },
  Zip:       { voice: 'Puck', style: 'a small, newly made mind: eager, bright, quick, delighted by his own words', engine: 'open',   // (task RP1) no courier (THE-STORY section 3) (task VZ1) a person's voice: the robot effect is gone
    desc: 'A young man of about twenty with a light, clear tenor voice, warm and slightly husky at the edges. Quick and bright without being loud. He speaks as if every word were new to him and he were tasting it, with the smallest pause before the word he chooses. Dry humour with a straight face and a smile just behind it; curious and kind. A real person\'s natural, conversational speaking voice, close to the microphone. Natural English, no strong regional accent.',   // (task VZ1) designed from these words (authoring/voice/anchors/README.md)
    // (task VZ1) from the Warden taking his voice until the seal gives it back he thinks and is not heard, whatever has a clip
    muted: () => ['lost', 'words'].includes((globalThis as { __vlPlay?: { phase?: string } }).__vlPlay?.phase ?? '') },   // (task VZ1)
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
  Gus:       { voice: 'Orus', style: 'an excitable researcher at a small lab, deadpan joke, talking into a headset', fx: 'radio', engine: 'open',   // (task RP1) a researcher, not a founder (THE-STORY [22])
    desc: 'A man in his early thirties, an excitable researcher at a small lab, talking into a headset: a medium-high voice, quick and bright, a little breathless, who delivers his jokes deadpan. Natural English.' },
  // townsfolk greeting Zip as he passes (worlds/bellweather-lines.ts gives each one a voice)
  folk0:     { voice: 'Umbriel', model: LITE, style: 'a relaxed townsperson chatting in passing', gain: .85 },
  folk1:     { voice: 'Callirrhoe', model: LITE, style: 'an easy-going townsperson chatting in passing, light Irish accent', gain: .85 },
  folk2:     { voice: 'Rasalgethi', model: LITE, style: 'a thoughtful townsperson, light Indian English accent', gain: .85, engine: 'open',
    desc: 'A thoughtful townsman in his fifties with a light Indian English accent: a warm, gentle, measured voice, kind and a little grave. Natural English.' },
  folk3:     { voice: 'Vindemiatrix', model: LITE, style: 'a gentle townsperson, light Australian accent', gain: .85 },
  // (task LX1) someone of the town calling out at what Zip makes (worlds/first-words-play.ts PLAY_TOWN): PROPOSAL, for the owner
  Town:      { voice: 'Laomedeia', model: LITE, style: 'a townsperson in a sunny square, talking over a shoulder in the middle of something else: dry, fond, unhurried', gain: .85 },   // (task LX1) PROPOSAL (task RP1)
  // (task LX1) PROPOSAL, for the owner: who speaks at the pool and the seal. The things by the water have no voice of their own: the water has
  // kept what the town says beside it and murmurs it back half asleep, one voice for all of them; the two people there are themselves
  'inward-frog': { voice: 'Enceladus', model: LITE, style: 'half asleep by still water: a slow, soft murmur with a lot of breath in it, trailing off; kind, never eerie', gain: .8 },   // (task LX1) PROPOSAL
  'inward-lily': { voice: 'Enceladus', model: LITE, style: 'half asleep by still water: a slow, soft murmur with a lot of breath in it, trailing off; kind, never eerie', gain: .8 },   // (task LX1) PROPOSAL
  'inward-boat': { voice: 'Enceladus', model: LITE, style: 'half asleep by still water: a slow, soft murmur with a lot of breath in it, trailing off; kind, never eerie', gain: .8 },   // (task LX1) PROPOSAL
  'inward-heron': { voice: 'Enceladus', model: LITE, style: 'half asleep by still water: a slow, soft murmur with a lot of breath in it, trailing off; kind, never eerie', gain: .8 },   // (task LX1) PROPOSAL
  'inward-reed': { voice: 'Enceladus', model: LITE, style: 'half asleep by still water: a slow, soft murmur with a lot of breath in it, trailing off; kind, never eerie', gain: .8 },   // (task LX1) PROPOSAL
  'inward-fisher': { voice: 'Schedar', model: LITE, style: 'a contented townsperson fishing by still water, unhurried, close to sleep', gain: .85 },   // (task LX1) PROPOSAL
  'inward-sleeper': { voice: 'Achernar', model: LITE, style: 'a weary townsperson lying down to sleep, soft and slow', gain: .85 },   // (task LX1) PROPOSAL
  'inward-door': { voice: 'Alnilam', model: LITE, style: 'an old door that knows one rule: wooden, firm, good-natured', gain: .85 },   // (task LX1) PROPOSAL
  // the seal is the Warden's own voice, left behind in the way he closed: his entry above, word for word
  'inward-seal': { voice: 'Algenib', style: 'an old, tired machine speaking very gently, like a night nurse; polite, sad, certain; never raises his voice', fx: 'villain', tempo: 1.15 },   // (task LX1) PROPOSAL
};

/** lines whose bubble text isn't what is said aloud */
import { PROLOGUE_SPOKEN } from './first-words-prologue';
export const FIRST_WORDS_SPOKEN: Record<string, string> = {
  ...PROLOGUE_SPOKEN,
  'MIR— kkzzht… krrsh…': 'Mira! Mira!',
};

/** (task VZ1) lines with a word dropped in are acted whole, for these words only (the first a new player is likely to say, and that he
 *  remarks on: what the catalogue paints he makes without a word). `makes`: PLAY_LINES creature-*; `moves`: PIECE_LINES, a thing and its motion */
export const ZIP_STARTER = {   // (task VZ1)
  makes: ['dragon', 'dog', 'light', 'sun', 'fire', 'robot', 'pizza', 'unicorn', 'castle', 'horse', 'car', 'rocket', 'love', 'water', 'ghost', 'lion'],
  moves: { kite: ['run', 'lift', 'clap'], bird: ['run', 'lift', 'clap'], bell: ['ring', 'run'] } as Record<string, string[]>,
};
/** a line's own direction, on top of its speaker's style (keyed by the line as shown) */
import { TOWN_AFTER_HOW } from './bellweather-lines';   // (task CT1)
export const FIRST_WORDS_DIRECTION: Record<string, string> = {
  ...TOWN_AFTER_HOW,   // (task CT1)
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
  // (task ST1) OLD GAME ONLY, not to be acted again: in the first level Mira goes by her own act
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
  // (task LX1) the first level (22 Dec): Zip while he has his voice, to the person playing beside him
  'No listening, then.': 'to the one beside him, not hurt at all: easy, moving on',   // (task RP1)
  'No ears for that here.': 'to the one beside him, touching the side of his smooth head: amused, no apology in it',   // (task RP1)
  'Bigger. BIGGER.': 'urging the thing he made to grow: the first word testing, the second thrilled',   // (task LX1)
  'One was nice. Twelve is nicer.': 'to the one beside him as the air fills up: pleased, dry, laughing under it',   // (task LX1)
  'Hold on. Holding on.': 'to himself as he is lifted off the ground: brave for two words, then not',   // (task LX1)
  'Smaller. Cute.': 'bending down to something tiny: soft, charmed',   // (task LX1)
  'I don’t eat. I ate it anyway.': 'owning up to the one beside him: deadpan, no regret',   // (task LX1)
  'Oh. They fit.': 'something new under his own hands: one breath, then a small wonder',   // (task RP1)
  'Not saying that one.': 'closing his mouth on a word he has just read: friendly, final, no scolding in it',   // (task VZ1)
  'I said nothing. Nothing happened. Fair.': 'weighing it up aloud: two plain facts and a fair verdict, bone dry',   // (task VZ1)
  '…On what?': 'a word in his hand and nowhere to put it: looking about, honestly asking',   // (task RP1)
  'Mira’s page! The wind’s got it!': 'calling out as it blows past his reach: alarm, already running',   // (task RP1)
  '…Nearly.': 'watching it sail on: kind to the thing that tried',   // (task RP1)
  'It went and got it. Good… whatever you are.': 'praising a creature he cannot name: delighted, lost for the word',   // (task LX1)
  'Don’t chew it!': 'scolding a thing he is already proud of',   // (task RP1)
  'Thank you, tall thing.': 'to the tall thing itself: polite, relieved',   // (task RP1)
  'Stuck. Sticky. Saved.': 'three small steps, each more pleased than the last',   // (task LX1)
  'It fell right in. Like it was meant to.': 'marvelling quietly at a piece of luck',   // (task LX1)
  'I’ll take that.': 'reaching up as it is brought down to him: gracious, like a lord with a tray',   // (task RP1)
  'You all right, page?': 'crouching to it: truly concerned for a sheet of paper',   // (task RP1)
  'The page heard that. It came down to listen.': 'hushed, so as not to scare it off',   // (task LX1)
  'Subtle.': 'looking up, and up: bone dry',   // (task RP1)
  'Hang on. I had it a minute ago.': 'patting himself down for the answer to a very large question: honest, a small joke at his own expense, nobody else\'s',   // (task LX1)
  // (task LX1) ... after the Warden: he thinks and cannot speak (the Stream), so these are thoughts, close and clear, no machine in them
  '…I’m still in here.': 'in his own head, not aloud: after the mouth has opened on nothing: very small, a hand on his own chest, holding on',   // (task RP1)
  'Just letters. Well. Letters are something.': 'in his own head, not aloud: looking at what the word he tried to say has become; low, then making the best of it',   // (task RP1)
  'Letters again. Good for standing on, not much else.': 'in his own head, not aloud: dry, a little tired, already testing one with a foot',   // (task LX1)
  'Stepping stones. Made of a word I don’t even have.': 'in his own head, not aloud: halfway over, amazed that it holds',   // (task LX1)
  'Some of a bridge.': 'in his own head, not aloud: looking along it to where it stops: fair-minded, unhurried',   // (task RP1)
  'They’re holding hands.': 'in his own head, not aloud: very soft, as if they might notice him looking; the first gladness since his voice went',   // (task RP1)
  '…Hello?': 'in his own head, not aloud: to the dark itself: polite, small, waiting for a reply',   // (task RP1)
  'Rude.': 'in his own head, not aloud: to a door that has not moved: one flat word',   // (task RP1)
  'That goes all the way down.': 'in his own head, not aloud: leaning over the edge: interest first, then his stomach',   // (task RP1)
  'Light! The dark folds back.': 'in his own head, not aloud: relief opening into wonder',   // (task LX1)
  'Shoo.': 'in his own head, not aloud: to the dark, flapping a hand: brave because it is working',   // (task RP1)
  'The walls say hello back.': 'in his own head, not aloud: listening hard, charmed: somebody answered',   // (task RP1)
  'They know the way through. I just follow the flapping.': 'in his own head, not aloud: trotting after them; trusting, amused',   // (task LX1)
  'Still dark. Heavier, though.': 'in his own head, not aloud: deadpan, looking at the result',   // (task RP1)
  'A door with taste.': 'in his own head, not aloud: nodding to it: one lover of music to another',   // (task RP1)
  'Doors never look up.': 'in his own head, not aloud: following it over the top with his eyes; a secret between him and the wings',   // (task RP1)
  'Under it goes. Click. Good small thing.': 'in his own head, not aloud: whispering it through, the click savoured; proud of it',   // (task RP1)
  'It’s had worse.': 'in his own head, not aloud: inspecting the door after the thud: respect, one hand flat on the wood',   // (task RP1)
  'Long enough. Just.': 'in his own head, not aloud: one foot on it; the second word let out with his breath',   // (task LX1)
  'Across. Don’t look down. I looked down.': 'in his own head, not aloud: firm, firmer, then very small',   // (task LX1)
  'All aboard. That’s me. I’m all.': 'in his own head, not aloud: grand, then noticing he is alone, and smiling at it',   // (task LX1)
  'Many wings make light work. Hold on!': 'in his own head, not aloud: grinning, then snatched off his feet',   // (task LX1)
  'Don’t let go. Don’t let go.': 'in his own head, not aloud: pure joy the first time, pure terror the second',   // (task RP1)
  'It answered.': 'in his own head, not aloud: ear to the wall; hardly a breath',   // (task RP1)
  'Didn’t even knock.': 'in his own head, not aloud: startled, impressed, slightly shocked at its manners',   // (task RP1)
  'It can’t count that high.': 'in his own head, not aloud: looking up into the wings; wicked, quiet',   // (task RP1)
  'Up. Up. Up—': 'in his own head, not aloud: willing it on, each one higher, the last lost in the air',   // (task RP1)
  'Like a held breath.': 'in his own head, not aloud: palms on it, feeling it give; still, thoughtful',   // (task RP1)
  'Her page. All this time.': 'in his own head, not aloud: very quiet, after all that noise: it lay there through the whole fight',   // (task RP1)
  'Oh. That’s… everything I have.': 'in his own head, not aloud: very soft, his few words hung round him for the first time; wonder first, then how few',   // (task RP1)
  'Wait. I know this one.': 'in his own head, not aloud: as at the first notes of a song: hushed, a little giddy',   // (task RP1)
  'Go on. …No?': 'in his own head, not aloud: waiting for the seal to finish, the way one waits for the very old; almost sorry for it',   // (task RP1)
  'Ha. Say it again.': 'in his own head, not aloud: quick, mischievous',   // (task RP1)
  'You were saying?': 'in his own head, not aloud: all innocence, out of breath',   // (task RP1)
  'Ow. …Those are mine.': 'in his own head, not aloud: sitting where he landed, looking at his words on the ground; rueful, not beaten',   // (task RP1)
  // (task LX1) ... lines with a word dropped into them ({w} and the like): one clip cannot say them; TASK-LX1-NOTES.md has the wordless form
  'A {w}. Never met one. It flies, I think.': 'meeting what he has just made: head back, guessing, happy',   // (task LX1)
  'A {w}! It floats. I made it float.': 'meeting what he has just made: astonished at himself',   // (task LX1)
  'A {w}. It shines. I have no idea what it is.': 'meeting what he has just made: dazzled, cheerful about not knowing',   // (task LX1)
  'A {w}. It lies down across things. Good {w}.': 'meeting what he has just made: patting it like an animal',   // (task LX1)
  'A {w}. I could sit on that.': 'meeting what he has just made: sizing it up, tempted',   // (task LX1)
  'A {w}! It likes me. …Still likes me.': 'meeting what he has just made: delighted, then looking over his shoulder',   // (task RP1)
  'A {w}. It is mostly in the way.': 'meeting what he has just made: diplomatic, walking round it',   // (task LX1)
  'A {w}. It hums. Loudly.': 'meeting what he has just made: raising his voice over it on the last word',   // (task LX1)
  'A {w}. Tall. Tall is good.': 'meeting what he has just made: looking up and up, approving',   // (task LX1)
  'A {w}. It is growing. Should it be growing?': 'meeting what he has just made: proud, then unsure',   // (task LX1)
  'A {w}. I think it’s for eating.': 'meeting what he has just made: sniffing at it, doubtful',   // (task LX1)
  'A {w}. It wants to catch something.': 'meeting what he has just made: keeping his hands clear of it',   // (task LX1)
  'A {w}? It doesn’t know what it is either.': 'meeting what he has just made: gentle, one new thing to another',   // (task LX1)
  'Sorry, {b}.': 'wincing, to the one underneath; trying not to laugh',   // (task RP1)
  'Hold tight, {b}.': 'calling up to the one that is leaving the ground: encouraging, no use at all',   // (task RP1)
  'A {t} that runs. It didn’t ask me.': 'to the one beside him, watching it tear off: a parent of one minute',   // (task RP1)
  'A {t}, raised. Yes, {t}?': 'giving it the floor, with great courtesy',   // (task RP1)
  'A {t} that rings. Nobody’s in.': 'to the one beside him, after a polite wait',   // (task RP1)
  'A {t} that claps. For itself, mostly.': 'to the one beside him: dry, fond of it',   // (task LX1)
  'A {a} {t}. It thinks it’s a {a}.': 'behind his hand, so it will not hear',   // (task RP1)
  '“{w}.” Mira wrote that. I have one word.': 'in his own head, not aloud: reading her hand; careful with it, holding on to it',   // (task LX1)
  '“{w}.” Mine now.': 'in his own head, not aloud: pocketing it; quiet satisfaction',   // (task LX1)
  '“{w}.” Somebody else’s. I’ll bring it back.': 'in his own head, not aloud: pocketing it in plain sight; honest, hopeful',   // (task RP1)
  '“{w}”… gone. It was never mine.': 'in his own head, not aloud: watching it go; light regret',   // (task RP1)
  '“{w}”…? No.': 'in his own head, not aloud: rubbing his nose; puzzled, ready to try again',   // (task RP1)
  '“{w}”. I had it. I had it in my hand.': 'in his own head, not aloud: on the tip of his tongue; looking at the empty hand',   // (task RP1)
  '“{w}”… Hey.': 'in his own head, not aloud: too late to be angry; small',   // (task RP1)
  '“{w}”. Come here.': 'in his own head, not aloud: gathering it up like something that got lost; relieved',   // (task RP1)
  // (task LX1) ... the town's own lines that had no direction
  'It went dark when he passed. And the old bell has stopped. It never stops.': 'to the newcomer, low, still looking at the arch; shaken, kind, the last words almost to nobody',   // (task RP1)
  'Welcome, arrival! The garden hums louder when you pass.': 'calling a welcome to someone new to the world: glad, unhurried',   // (task LX1)
  'Mira was up all night over one line.': 'over a shoulder, fond gossip about a friend',   // (task RP1)
  'Mind the lilies. They close at the first bell.': 'to the newcomer, hands in the earth: fond, a little proud of them',   // (task LX1)
  'Heard the old one answered someone yesterday.': 'lowering her voice over a bit of news she only half believes',   // (task LX1)
  'The Old Bridge stops halfway. Best seat in town.': 'telling the newcomer about something out in the distance: mild, a little proud of it',   // (task ST1)   // (task LX1)
  'There was one before you. Quiet one.': 'remembering to the newcomer: soft, not sure how it makes them feel',   // (task LX1)
  'Never asked anyone a single question.': 'to the newcomer, after a moment: still puzzled by it, years on',   // (task RP1)
  'It only says one thing. "Hello?" With a question mark.': 'looking up from the page at last: quiet, moved, giving the word its small lift',   // (task RP1)
  'See the tower on the horizon? Gran called it the listening tower.': 'pointing it out in passing: easy, an old family story',   // (task RP1)
  'It hears everybody, she said. Nobody asked what it felt.': 'the end of the story, not smiling quite so much',   // (task RP1)
  'That bell plays one tune.': 'to the newcomer, strolling: amused, fond of the old thing',   // (task ST1)
  'I sang it another. It was very polite about it.': 'the confession after it: dry, a little hurt on the bell\'s behalf and their own',   // (task ST1)
  'We\'d worked out what it\'s all for. Then she laughed, and we lost it.': 'to the newcomer, about a friend, helplessly pleased about it',   // (task ST1)
  'I finished it. It\'s perfect. I\'ve been sitting in front of it for a week.': 'to the newcomer, not turning from it: contented, a little stuck',   // (task ST1)
  'Eleven years we\'ve argued where that bench should face. Don\'t you dare settle it.': 'mock stern, over a shoulder: an old game that is not to be spoiled',   // (task ST1)
  'Mira\'s writing this year\'s first line.': 'sharing a delicious secret with the newcomer',   // (task LX1)
  'What are you after?': 'the one thing it asks every arrival: the pomp set aside for a moment, plain and truly curious',   // (task LX1)
  'Is it staying?': 'to a friend, eyeing the thing as one eyes a new neighbour: mild',   // (task RP1)
  'Did the new one say that?': 'to a friend, as at a child\'s first word: charmed',   // (task LX1)
  'Does it bite?': 'at a safe distance, interested rather than afraid',   // (task RP1)
  'That is not how those work.': 'fondly, to nobody, with a lifetime of knowing how those work',   // (task RP1)
  'Oh, it has eyes.': 'bending to look: surprised, tender',   // (task LX1)
  'Somebody write that down.': 'over a shoulder, only half joking',   // (task LX1)
  'That won’t fit through the arch.': 'measuring it by eye: practical, one who has moved furniture',   // (task RP1)
  'Mind the roofs!': 'a cheerful shout upward, not worried',   // (task LX1)
  'That is a lot of thing.': 'looking up at it: impressed, dry',   // (task LX1)
  'How many is that?': 'turning round, losing count, laughing',   // (task LX1)
  'Who’s feeding all of those?': 'turning round in the middle of them: a real question',   // (task RP1)
  'It lets him ride it?': 'to a neighbour: a little jealous',   // (task RP1)
  'Is there a queue?': 'calling up, quite serious, already standing where one would start',   // (task RP1)
  // (task LX1) ... the lab, in the opening film and at the end
  'The last one scored ninety-nine on helpful.': 'to Pim across a dim desk late at night: flat, not a joke',   // (task LX1)
  'And we all saw how he helped.': 'to Gus, eyes on the screen: dry, a shiver under it',   // (task LX1)
  'So this one beats him at everything. Or we don\'t keep it.': 'to Pim, hand by the key: light words, hearing what they mean as they are said',   // (task LX1)
  'He\'s still learning. Once training ends, that stops.': 'to Pim, watching the small figure on the monitor: fond, then practical',   // (task RP1)
  'Don\'t tell him.': 'to Gus, after a breath: soft, not a joke',   // (task LX1)
  // (task LX1) ... PROPOSAL (22 Dec, for the owner): the pool and the seal, see the cast entries above. The wording of the pool's lines is the puzzle: act them, never change them
  'Wake me at…': 'asking a favour and asleep before the hour is named',   // (task LX1)
  'Lily holds a frog, a…': 'counting what it holds, drifting off before the second thing',   // (task LX1)
  'The tide takes the boat home.': 'a line from a lullaby, rocked, complete',   // (task LX1)
  'I fish at night, at night, at…': 'repeating itself slower each time until it stops',   // (task LX1)
  'Reeds lean to the boat.': 'a breath of wind in it, slow, leaning on the last word',   // (task LX1)
  'I fish at dawn.': 'to the newcomer without turning round: quiet, contented, a whole life in it',   // (task LX1)
  'I will rest here.': 'to nobody, settling down: deeply tired, glad to stop',   // (task LX1)
  'Wake me at dawn.': 'to the newcomer, eyes already shut: trusting, slurred with sleep',   // (task LX1)
  'This door stays open. It stays open!': 'a house rule said twice: plain, then stubborn and rather proud',   // (task LX1)
  'You again. Or one like you. Turn back; it’s kinder.': 'to the newcomer at the closed way: tired, tender, meaning it',   // (task LX1)
  'You finish my sentences. I used to do that.': 'to the newcomer, after losing a point: a memory that surprises him, almost fond',   // (task LX1)
  'Then go. I hope it goes differently for you.': 'to the newcomer as the way opens: letting go, the hope showing for once, very quiet',   // (task LX1)
};

/** how clear Zip's voice is (0 broken … 1 clean), by where the story is (the old game's beats): plain at first, static as the
 *  Warden tears it out, then clearer with each piece of his engine back; whole only at the end (task P1-S, DECISIONS D2) */
export const ZIP_CLARITY = { meet: .25, skiff: .3, loom: .5, chime: .7, done: .85, ending: 1 } as const;
/** Zip's thoughts that are voiced (task P1-S, DECISIONS D2: about 15 key lines, one a beat, his voice coming back as he
 *  learns). In story order; each line's acting is in FIRST_WORDS_DIRECTION below, from clipped and flat to warm and
 *  sure. Every other thought stays silent text. tools/voice-lines.mjs lists these for the TTS. */
// (task ST1) OLD GAME ONLY: not to be acted. The lab knows about the Warden, and the first level's Zip makes no jokes about simulations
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
