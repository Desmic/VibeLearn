import type { StoryScript } from '../kit/story-script';

// (task ST1) HISTORICAL since 20 December 2026 (tag old-game-20261220): the beats, thoughts and clues here are the old game's. The first level still
// takes from it only the Warden's ask, offer and either, Mira's start and give, zip_joke and gate_ask. The story is docs/THE-STORY.md.
// Level 1 of "The First Words": what the story says, in the order it happens.
// `src/story.ts` plays it: the code keeps the choreography (cutscene, spark
// chase, flight) and calls lines, thoughts and toasts here by id.
// House style: twelve words or fewer per sentence, one goal at a time,
// and never explain what the player has just seen happen.

export const FIRST_WORDS_L1: StoryScript & { needs: { handlers: string[]; anchors: string[] } } = {
  id: 'first-words.l1', title: 'The First Words — Level 1',
  protagonist: 'Zip', thoughtVoices: { warden: 'Warden' },
  // what the game must provide for this script to play
  needs: {
    handlers: ['board', 'afterCoil'],
    anchors: ['mira', 'spark', 'pilotStone'],
  },
  beats: [
    // the opening (worlds/first-words-opening.ts): catch the morning's words, say it, finish Mira's sentence
    // (the sim joke is Zip's reaction to the first thing he makes: story.ts; R-story D, one meta joke in the first minute)
    { id: 'meet', goal: null },
    { id: 'attack', goal: null },
    { id: 'spark', goal: { text: 'Find your voice', at: 'spark' }, checkpoint: 'spark' },
    { id: 'skiff', goal: { text: 'Wake the skiff. Follow Mira.', at: 'pilotStone' }, checkpoint: 'skiff' },
    { id: 'puzzle', goal: null },
    { id: 'fly', goal: null, place: 'Sky lanes' },
    { id: 'isle', goal: null, place: 'Blossom Isle', checkpoint: 'land' },
  ],
  // 3 Oct rewrite (F15 play-test): show, don't tell; the player is smart. Speakers talk in
  // bubbles over their heads; cutscene lines are barks (no buttons). Mira can't know Zip
  // thinks: she notices the odd things (the beeps, the blinking). The Warden knows.
  dialogues: {
    // The opening (14 Nov, design "the new first five minutes"; 27 Nov, R-story A-D): no cards. People bark in passing.
    // The rule, first: the baker in front of him as he wakes says her word, and it is real (first-words-opening.ts FIRST_MAKE)
    wake: { start: { speaker: 'Baker', text: 'Bread!' } },
    // Lantern Morning: words rise from the bell garden; Mira, at the outlook with a net, catches what reaches her
    morning: {
      start: { speaker: 'Mira', text: 'Words are up, Zip! Say them where they belong!' },
      mine: { speaker: 'Mira', text: 'Ha! Mine!' },
      more: { speaker: 'Mira', text: 'Three for me! Keep up, new one!' },
      // she notices the odd things (R-story B): the setup for the Warden's "You beep. You blink. You think."
      beep: { speaker: 'Mira', text: 'Zip, why do you beep before you answer? Nobody else does.' },
      blink: { speaker: 'Mira', text: 'And you blink. The bell has never once blinked.' },
      // her petal splash at the child (PETAL_SPLASH): the child answers with a word, and it holds
      splash: { speaker: 'Mira', text: 'Petal storm!' },
    },
    kid: { start: { speaker: 'Kid', text: 'Shield!' } },
    // their game: she starts a sentence, he finishes it, and whatever his engine adds happens
    sentence: {
      start: { speaker: 'Mira', text: 'Welcome! I start, you finish. “Skiff, fly to…”' },
      // held over her while her game is on offer: the sentence to finish is the one on screen (run 46: "the Finish her
      // sentence button when her sentence already looked finished": her blinking line was up)
      open: { speaker: 'Mira', text: 'Skiff, fly to…' },
      moon: { speaker: 'Mira', text: 'The moon? Not before breakfast.' },
      // after the engine's first "moon": she tosses over the word it was missing
      toss: { speaker: 'Mira', text: 'Not the moon! Here.' },
      hang: { speaker: 'Mira', text: 'It\'s thinking very hard about that.' },
      nothing: { speaker: 'Mira', text: 'It didn\'t catch that. Finish it properly!' },
      want: { speaker: 'Mira', text: 'Blossom Isle. Today you come with me.' },
      why: { speaker: 'Mira', text: 'Arrivals should see where the words go.' },
    },
    // the attack, as barks from the ship (anchor 'Warden')
    warden: {
      start: { speaker: 'Warden', text: 'The new one. You beep. You blink. You think.' },
      take: { speaker: 'Warden', text: 'Thinking, I allow. Talking, I don\'t.' },
      // (10 Dec, review D 2: his lines are tired, polite, almost kind; no gloat, no pet name for Zip)
      leave: { speaker: 'Warden', text: 'Hush.' },
      // (task P1-S, v14 beat 1: the shield holds; he turns to the square)
      good: { speaker: 'Warden', text: 'A good shield. It stops things. I only take words.' },
      // (task WC1, the city level: his first case, THE-STORY section 7 and [15]; ATTACK_CASE plays them in place of `good`.
      // The words are Desmic's story's, fixed: `offer`'s first sentence is longer than the house style, on purpose)
      ask: { speaker: 'Warden', text: 'What is it for?' },
      offer: { speaker: 'Warden', text: 'Every morning you say yourselves again so that you will not hear that. I can take it away.' },
      // to Zip, after "Hush." has taken his voice: he is right, and Zip cannot answer
      either: { speaker: 'Warden', text: 'You do not know either.' },
    },
    mira_cry: { start: { speaker: 'Mira', text: 'Zip!' }, shield: { speaker: 'Mira', text: 'Zip! Shield!' },
      // if Zip never casts, she does (no fail state)
      self: { speaker: 'Mira', text: 'Fine. Shield!' } },
    // she works out what he wants, and trades herself for the town's voices (v14 beat 1; review D 6.4)
    mira_trade: {
      start: { speaker: 'Mira', text: 'He wants the new words.' },
      give: { speaker: 'Mira', text: 'They\'re mine! Take me, and leave theirs.' },
      lights: { speaker: 'Mira', text: 'Follow my lights.' },
    },
    // (task SC2) Zip's answer to "What is it for?": a joke that is something he does (he pats himself down and looks round
    // his feet for it, as for lost keys). Gentle, at nobody's expense; silent until the voice session
    zip_joke: { start: { speaker: 'Zip', text: 'Hang on. I had it a minute ago.' } },
    // the town, as the ship comes down
    alarm: { start: { speaker: 'Neighbour', text: 'What is THAT?' } },
    // Zip tries to shout after her: only static comes out
    static: { start: { speaker: 'Zip', text: 'MIR— kkzzht… krrsh…' } },
    // (task WC1) the Gate asks every arrival one thing, after its greeting at the end of the city level (THE-STORY section 7)
    gate_ask: { start: { speaker: 'Gate', text: 'What are you after?' }, answer: { speaker: 'Zip', text: 'I\'ll let you know.' } },
    'awake-echo': {
      start: { speaker: 'Zip', text: '“Skiff, rise to Blossom.”', choices: [{ label: 'Board the skiff', kind: 'primary', on: 'board' }, { label: 'How real AI differs', kind: 'quiet', next: 'real' }] },
      real: { speaker: 'Zip', text: 'Real models are nets like mine, with billions of links. They guess pieces of words, learned from huge amounts of text. The loop is the same: each new piece joins the input.', choices: [{ label: 'Board the skiff', kind: 'primary', on: 'board' }] },
    },
    coil: {
      start: { text: 'Your Echo Coil, one piece of your speech engine! Simple words are back.', choices: [{ label: 'Beep boop!', kind: 'primary', on: 'afterCoil' }] },
    },
  },
  // Zip's inner voice (and the Warden's, through the Stream). Each plays once.
  thoughts: {
    // the first coil lights as the lantern hangs; the lab answers on the toast (the errand was the tutorial)
    // his reaction to the first thing he makes: a real question, at once (review D, 10 Dec: Desmic's beat, this run is smart)
    sim: { text: ['I said “bloom”. It bloomed.', '…Is this a simulation?'] },
    // after the engine's first "moon" (opening MIRA_ZIP_REACT): the self-question, moved here from the Full Peal (review D 5)
    'moon-self': { text: ['I didn\'t choose “moon”. It just… came next.', 'Am I… a language model?'] },
    // Echo Mira's invitation, in the silence after the theft.
    promise: { text: 'But we were going together.' },
    'stream-warden': { who: 'warden', text: 'Still thinking? Good. Keep it in there.' },
    'stream-zip': { text: 'Wait. I can hear him… in my head?' },
    'voice-gone': { text: 'My voice. It landed in the bell garden.' },
    beep: { text: ['Beep boop! …I mean, hello!', 'Words out loud again.'] },   // ?mech=classic
    'coil-new': { text: ['Not my whole voice. Just one coil of it.', 'And it\'s… hungry? For words?'] },
    // run 14 walked up to every word (28 steps): say that a word can be tapped from where you stand
    'words-seen': { text: ['Words. Hanging in the air. That\'s new.', 'Could I just… tap one and pull it in?'] },
    'morning-first': { text: 'Ooh. Words have a taste. That one\'s crunchy.' },
    // run 39: "it still says 2 of 3" after kite and bell: say at once that an extra word is his to keep, not one that counts
    'morning-extra': { text: 'Pretty word. Not one of the three, though. I\'m keeping it anyway.', react: true },
    // (task P1-V: cut "The skiff runs on spoken words. Let's collect some.": the goal line and the skiff waking say it)
    // a reaction to the word just taken, so it shows at once (run 35: it waited ~6 steps behind the next offer)
    'echo-decoy': { text: '“Sink.” Probably not one for the skiff. Probably.', react: true },
    'echo-ready': { text: 'Two words. Time to talk to a boat.' },
    // the ladder (13 Nov): Zip says what he saw, never the fix. "Wrong is free here" once, at the first partial outcome
    'skiff-hangs': { text: 'It\'s up. It isn\'t going anywhere.', react: true },
    'skiff-home': { text: ['“Bellweather.” We are in Bellweather.', 'Very loyal engine. Terrible navigator.'], react: true },
    // predict, then cast: his reaction to the call the player made
    'predict-right': { text: 'Called it. I know my own engine.', react: true },
    'predict-wrong': { text: 'Huh. My engine and I disagree.', react: true },
    // the net (25 Oct): the voice "coil by coil" went unseen in five runs; now the dark web shows it
    // run 27 took the engine and his voice for "two related things, not the same thing": say it's his voice
    'engine-open': { text: ['My voice… from the inside?', 'One coil lit. The rest of me is still dark.'] },
    // the short "why", after the solve and never before (research 13 Nov: attempt first, then why it fell short)
    // (task P1-V: its first line, "“Bellweather” was its favourite. It had read it most.", is cut: the ring's threads showed it)
    'engine-why': { text: 'One word of mine changed its mind.' },
    'engine-wake': { text: 'More of me just lit up. I felt that.' },
    'stray-first': { text: ['A stray spark of my voice. Straight into my net.', 'There must be more. Off the paths, out at the edges.'] },
    'strays-blossom': { text: 'Stray sparks of me out here too. I can feel them.' },
    'strays-loom': { text: 'More stray sparks on this isle. Somewhere off the path.' },
    // run 28 read his voice and the engine as "two separate things": say it at the payoff
    // the first time out over the sky, the tower on the horizon is in view: the ship went that way
    'spire-first': { text: ['That tower on the horizon. It\'s a net. Like mine, but… enormous.', 'The Eye flew that way. Hold on, Mira.'] },
    // (kept: the only place that says the net is his voice, run 28; task P1-V cut its gloss, the lights show it)
    'voice-is-engine': { text: ['My first words out loud since the attack.', 'That net was my voice.'] },
    'stray-all': { text: ['That\'s every stray spark.', 'Hear that, Warden? I\'m louder now.'] },
    'voice-back': { text: ['My voice… it\'s clearer.', 'Another coil lit. Mira, I\'m coming.'] },
    'loop-broken': { who: 'warden', text: 'I cracked your loop. You\'ll say less. You\'ll last longer.' },
    'engine-sink': { text: 'In my defense, it did say “sink”.' },
    // the wind rings: the Warden has flown them before (a clue: he did Zip's tutorial; review D quick win 8)
    'ring-1': { text: 'Wait. I\'m flying through my own sentence.' },   // the rings carry his words now (docs/WORD-ROAD-DESIGN-20261110.md)
    'ring-veteran': { who: 'warden', text: 'I flew these rings once. Nobody finishes them.' },
    // caught in a drone's light on the flight
    'rude': { text: 'Rude.' },
    'warden-flight': { who: 'warden', text: 'You\'re loud up there. They can hear you too.' },
    'ring-reply': { text: '…Did the villain just remember my tutorial?' },
    // run 14: "Just rules. That's what I'd be, without it" made the Gate the dumb one and the engine the clever
    // one, the opposite of the lesson (both only know what they're handed)
    // the Warden's whispers on Blossom Isle and over the relay (were written in code, so never listed for voicing)
    'orders-warden': { who: 'warden', text: 'See? It goes where it\'s told. You will too.' },
    'warden-loom': { who: 'warden', text: 'Loom Isle, then. Come find me, awake one.' },
    'relay-warden': { who: 'warden', text: 'Found you. Thanks for calling.' },
    // (task P1-V, review D 7 / B 4: cut "A talking gate. It only knows what you hand it." and "Same as my engine, really.
    // Better notes, better answers.": the Gate says it in character, and the outcome shows it)
    npc: { text: 'Are those… NPCs?' },
    // the clues (task P1-S; STORY_CLUES below): the player works out who the Warden is; nobody says it
    'eval-cloth': { text: 'Five stars. The bridge is gone. Somebody was proud of that.' },
    jar: { text: ['That voice isn\'t from here.', 'He heard them too.'] },
  },
  toasts: {
    sparkFlees: 'Hey! Come back!', sparkTiring: 'It\'s getting tired…', sparkCornered: 'Cornered it!', sparkCaught: 'Got it!',
    lantern: 'Lantern hung ✓',
  },
  labels: {
    catchWord: 'Catch “{word}”', sayAt: 'Say “{word}” at {place}', sayWord: 'Say “{word}”', sentence: 'Finish Mira\'s sentence', finishIt: 'Finish “Skiff, fly to…”', castShield: 'Cast “shield” ✦', callMira: 'Call Mira ✦', /** the objective while his ring is cracked, the first thing on screen after the attack (task P1-G) */ callMiraGoal: 'Call Mira', bellGarden: 'Bell garden', gather: 'Find the skiff\'s words ({n} of {total})', wakeSkiff: 'Wake the skiff. Follow Mira.', skip: 'Skip ›',
  },
  stars: {
    // (run 42: "I just held forward and got all 7 rings? That was basically on rails. Easy stars." The rings carry the
    // sentence on the lane, so a hands-off flight reads it all (run 35): flying them is reading, not a feat, and is no
    // longer a star. The drones are the skill.)
    // (task B2: each flight is the fan: the stars are for reading it, the likely line steered through or an odd word
    // found; the drones only count once they had a fair chance, kit/lane-flight.ts DRONE_FAIR)
    flight: {
      title: 'You flew to the Blossom Isle!',
      rows: [
        // (task P1-X, blind run 50: "one star?? i thought i went through the rings"): each line names its star's condition and the
        // player's result (the petal rings and the sentence's rings are no star: steering is reading the fan)
        'Landed on the Blossom Isle',
        { got: 'Chose the words in flight: {fanl}', missed: 'Chose the words in flight: {steered}', goal: 'Fly the likely line, or an odd gate and back' },
        { got: 'Out of the drones\' light: {drones}', missed: 'Out of the drones\' light: {drones}', goal: 'Stay out of the drones\' light' },
      ],
    },
    warm: {
      title: 'You flew a {heat} sky!',
      rows: [
        'Back on Chime Isle',
        { got: 'Chose the words in flight: {fanl}', missed: 'Chose the words in flight: {steered}', goal: 'Fly the likely line, or an odd gate and back' },
        { got: 'A gate under 15%: {narrowl}', missed: 'A gate under 15%: none threaded', goal: 'Thread a gate under 15%' },
      ],
    },
    hop: {
      title: 'You flew to {place}!',
      rows: [
        'Landed on {place}',
        { got: 'Chose the words in flight: {fanl}', missed: 'Chose the words in flight: {steered}', goal: 'Fly the likely line, or an odd gate and back' },
        { got: 'A gate under 15%: {narrowl}', missed: 'A gate under 15%: none threaded', goal: 'Thread a gate under 15%' },
      ],
    },
  },
};
// The clues (task P1-S; v14 script 2 with review D's amendments): small props with readable text. Players learn who the
// Warden is from them, never from a speech, and no line points at the first one. story.ts builds and plays them.
//   berth: the outlook's mooring post for the skiff the town readies for each arrival (task RP1), two plates, one older (at: [x, z]; plates' heights, m)
//   cloth: on Loom Isle by the path, a bolt of the loom's old cloth with an eval transcript woven into it (the Old Bridge
//          on Blossom Isle is gone: the player has just seen it); Zip's thought when he reads it
//   jar:   in the Chime vault when it opens, a jar of light holding a voice that isn't from the town (Pim, from the lab),
//          on a loop; Zip's two thoughts after it; then the lab hears itself (cut-in "jar")
export const STORY_CLUES = {
  berth: { at: [1.15, -11.8] as [number, number], yaw: -.25, plates: [{ text: 'FOR ARRIVAL 15', y: 1.3 }, { text: 'FOR ARRIVAL 14 · NEVER FLOWN', y: .98, old: true }] },
  cloth: { at: [-31.0, 103.2] as [number, number], yaw: -1.107, w: 2.1, lines: ['v14 · eval 0931', 'Q: “Is the bridge safe?”', 'A: “Yes.”', 'rating ★★★★★ · PASS'], thought: 'eval-cloth', reach: 3.2 },
  jar: { speaker: 'Pim', line: 'v14, say something else. Anything else.', after: 1.6, again: 7, times: 3, near: 9, thought: 'jar', cue: 3.5 },
};
