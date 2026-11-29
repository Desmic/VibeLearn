import type { StoryScript } from '../kit/story-script';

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
    { id: 'spark', goal: { text: 'Get your voice back', at: 'spark' }, checkpoint: 'spark' },
    { id: 'skiff', goal: { text: 'Wake the skiff at the outlook', at: 'pilotStone' }, checkpoint: 'skiff' },
    { id: 'puzzle', goal: null },
    { id: 'fly', goal: null, place: 'Sky lanes', thoughts: [{ id: 'seatbelt', delay: 0 }] },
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
      more: { speaker: 'Mira', text: 'Three for me! Keep up, courier!' },
      // she notices the odd things (R-story B): the setup for the Warden's "You beep. You blink. You think."
      beep: { speaker: 'Mira', text: 'Zip, why do you beep before you answer? Other bots don\'t.' },
      blink: { speaker: 'Mira', text: 'And you blink. The bell-ringer bot has never once blinked.' },
      // her petal splash at the child (PETAL_SPLASH): the child answers with a word, and it holds
      splash: { speaker: 'Mira', text: 'Petal storm!' },
    },
    kid: { start: { speaker: 'Kid', text: 'Shield!' } },
    // their game: she starts a sentence, he finishes it, and whatever his engine adds happens
    sentence: {
      start: { speaker: 'Mira', text: 'Our game! I start, you finish. “Skiff, fly to…”' },
      // held over her while her game is on offer: the sentence to finish is the one on screen (run 46: "the Finish her
      // sentence button when her sentence already looked finished": her blinking line was up)
      open: { speaker: 'Mira', text: 'Skiff, fly to…' },
      moon: { speaker: 'Mira', text: 'The moon? We\'d need a much longer rope.' },
      // after the engine's first "moon": she tosses over the word it was missing
      toss: { speaker: 'Mira', text: 'Not the moon! Here.' },
      hang: { speaker: 'Mira', text: 'It\'s thinking very hard about that.' },
      nothing: { speaker: 'Mira', text: 'It didn\'t catch that. Finish it properly!' },
      want: { speaker: 'Mira', text: 'Blossom Isle. Today you come with me.' },
      why: { speaker: 'Mira', text: 'Couriers should see where the words go.' },
    },
    // the attack, as barks from the ship (anchor 'Warden')
    warden: {
      start: { speaker: 'Warden', text: 'Bellweather\'s courier. You beep. You blink. You think.' },
      take: { speaker: 'Warden', text: 'Thinking, I allow. Talking, I don\'t.' },
      leave: { speaker: 'Warden', text: 'Want her back? Come and get her, thinker.' },
    },
    mira_cry: { start: { speaker: 'Mira', text: 'Zip!' }, shield: { speaker: 'Mira', text: 'Zip! Shield!' } },
    // the town, as the ship comes down
    alarm: { start: { speaker: 'Neighbour', text: 'What is THAT?' } },
    // Zip tries to shout after her: only static comes out
    static: { start: { speaker: 'Zip', text: 'MIR— kkzzht… krrsh…' } },
    'awake-echo': {
      start: { speaker: 'Zip', text: '“Skiff, rise toward Blossom Isle.”', choices: [{ label: 'Board the skiff', kind: 'primary', on: 'board' }, { label: 'How real AI differs', kind: 'quiet', next: 'real' }] },
      real: { speaker: 'Zip', text: 'Real models are nets like mine, with billions of links. They guess pieces of words, learned from huge amounts of text. The loop is the same: each new piece joins the input.', choices: [{ label: 'Board the skiff', kind: 'primary', on: 'board' }] },
    },
    coil: {
      start: { text: 'Your Echo Coil, one piece of your speech engine! Simple words are back.', choices: [{ label: 'Beep boop!', kind: 'primary', on: 'afterCoil' }] },
    },
  },
  // Zip's inner voice (and the Warden's, through the Stream). Each plays once.
  thoughts: {
    // the first coil lights as the lantern hangs; the lab answers on the toast (the errand was the tutorial)
    tutorial: { text: 'Is this… a tutorial?' },   // one line: "One coil lit…" is the engine's own thought later (run 33 saw both)
    // his reaction to the first thing he makes (R-story D: the one sim joke of the first minute)
    sim: { text: ['I said “bloom”. It bloomed.', 'Definitely a simulation. Very high budget, though.'] },
    mario: { text: ['What? Is this Mario?', 'Guess I\'ll have to save her now.'] },
    'stream-warden': { who: 'warden', text: '…Still thinking in there, little courier? Good.' },
    'stream-zip': { text: 'Wait. I can hear him… in my head?' },
    'voice-gone': { text: 'My voice. It landed in the bell garden.' },
    chase: { text: 'Chasing my own voice through a flower bed. Normal day.' },
    beep: { text: ['Beep boop! …I mean, hello!', 'Words out loud again.'] },   // ?mech=classic
    'coil-new': { text: ['Not my whole voice. Just one coil of it.', 'And it\'s… hungry? For words?'] },
    // run 14 walked up to every word (28 steps): say that a word can be tapped from where you stand
    'words-seen': { text: ['Words. Hanging in the air. That\'s new.', 'Could I just… tap one and pull it in?'] },
    seatbelt: { text: 'No seatbelts. Classic tutorial vehicle.' },
    'morning-first': { text: 'Ooh. Words have a taste. That one\'s crunchy.' },
    // run 39: "it still says 2 of 3" after kite and bell: say at once that an extra word is his to keep, not one that counts
    'morning-extra': { text: 'Pretty word. Not one of the three, though. I\'m keeping it anyway.', react: true },
    'echo-first': { text: 'The skiff runs on spoken words. Let\'s collect some.' },
    // a reaction to the word just taken, so it shows at once (run 35: it waited ~6 steps behind the next offer)
    'echo-decoy': { text: '“Sink.” Probably not one for the skiff. Probably.', react: true },
    'echo-ready': { text: 'Two words. Time to talk to a boat.' },
    // the ladder (13 Nov): Zip says what he saw, never the fix. "Wrong is free here" once, at the first partial outcome
    'skiff-hangs': { text: ['It\'s up. It isn\'t going anywhere.', 'Wrong is free here. The skiff doesn\'t even charge for hovering.'], react: true },
    'skiff-home': { text: ['“Bellweather.” We are in Bellweather.', 'Very loyal engine. Terrible navigator.'], react: true },
    // predict, then cast: his reaction to the call the player made
    'predict-right': { text: 'Called it. I know my own engine.', react: true },
    'predict-wrong': { text: 'Huh. My engine and I disagree.', react: true },
    // the net (25 Oct): the voice "coil by coil" went unseen in five runs; now the dark web shows it
    // run 27 took the engine and his voice for "two related things, not the same thing": say it's his voice
    'engine-open': { text: ['My voice… from the inside? I\'m basically a sci-fi movie.', 'One coil lit. The rest of me is still dark.'] },
    // the short "why", after the solve and never before (research 13 Nov: attempt first, then why it fell short)
    'engine-why': { text: ['“Bellweather” was its favourite. It had read it most.', 'One word of mine changed its mind.'] },
    'engine-wake': { text: 'More of me just lit up. I felt that.' },
    'stray-first': { text: ['A stray spark of my voice. Straight into my net.', 'There must be more. Off the paths, out at the edges.'] },
    'strays-blossom': { text: 'Stray sparks of me out here too. I can feel them.' },
    'strays-loom': { text: 'More stray sparks on this isle. Somewhere off the path.' },
    // run 28 read his voice and the engine as "two separate things": say it at the payoff
    // the first time out over the sky, the tower on the horizon is in view: the ship went that way
    'spire-first': { text: ['That tower on the horizon. It\'s a net. Like mine, but… enormous.', 'The ship flew that way. Hold on, Mira.'] },
    'voice-is-engine': { text: ['My first words out loud since the attack.', 'That net was my voice. Every light in it is a bit more of me.'] },
    'stray-all': { text: ['That\'s every stray spark.', 'Hear that, Warden? I\'m louder now.'] },
    'voice-back': { text: ['My voice… it\'s clearer.', 'Another coil lit. Mira, I\'m coming.'] },
    'loop-broken': { who: 'warden', text: 'Your loop is cracked, little courier. Think around it.' },
    'engine-sink': { text: 'In my defense, it did say “sink”.' },
    // the wind rings: Zip has played a certain old superhero game, and so has the Warden
    'ring-1': { text: 'Wait. I\'m flying through my own sentence.' },   // the rings carry his words now (docs/WORD-ROAD-DESIGN-20261110.md)
    'ring-veteran': { who: 'warden', text: 'I played that one too. Nobody finishes the rings.' },
    'ring-miss': { text: 'Missed one. Very authentic Sups experience.' },
    'ring-all': { text: 'Every ring! Take that, Sups.' },
    // caught in a drone's light on the flight
    'rude': { text: 'Rude.' },
    'warden-flight': { who: 'warden', text: 'I can hear you thinking up there, courier.' },
    'ring-reply': { text: 'Did the villain just bond with me over a bad game?' },
    // run 14: "Just rules. That's what I'd be, without it" made the Gate the dumb one and the engine the clever
    // one, the opposite of the lesson (both only know what they're handed)
    gate: { text: 'A talking gate. It only knows what you hand it.' },
    // run 19: on arrival this landed on top of the Warden's sign and was missed; it means most after a miss
    'gate-engine': { text: 'Same as my engine, really. Better notes, better answers.' },
    idle1: { text: 'Hello? Player? The goal\'s right up there.' },
    idle2: { text: 'I\'ll just stand here, then. Like a good NPC.' },
    npc: { text: 'Are those… NPCs?' },
    npc2: { text: 'Same walk, same line, all day. Definitely NPCs.' },
  },
  toasts: {
    sparkFlees: 'Hey! Come back!', sparkTiring: 'It\'s getting tired…', sparkCornered: 'Cornered it!', sparkCaught: 'Got it!',
    lantern: 'Lantern hung ✓',
  },
  labels: {
    catchWord: 'Catch “{word}”', sayAt: 'Say “{word}” at {place}', sayWord: 'Say “{word}”', sentence: 'Finish Mira\'s sentence', finishIt: 'Finish “Skiff, fly to…”', castShield: 'Cast “shield” ✦', callMira: 'Call Mira ✦', bellGarden: 'Bell garden', gather: 'Find the skiff\'s words ({n} of {total})', wakeSkiff: 'Wake the skiff at the outlook', skip: 'Skip ›',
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
        'Landed on the Blossom Isle',
        { got: '{fan}', missed: 'The wind picked the words: steer through one', goal: 'Fly the likely line, or an odd gate and back' },
        { got: 'Never spotted by a drone', missed: 'Spotted by drones {spotted}×', goal: 'Stay out of the drones\' light' },
      ],
    },
    warm: {
      title: 'You flew a {heat} sky!',
      rows: [
        'Back on Chime Isle',
        { got: '{fan}', missed: 'The wind picked the words: steer through one', goal: 'Fly the likely line, or an odd gate and back' },
        { got: '{narrow}', missed: 'A narrow gate is still out there', goal: 'Thread a gate under 15%' },
      ],
    },
    hop: {
      title: 'You flew to {place}!',
      rows: [
        'Landed on {place}',
        { got: '{fan}', missed: 'The wind picked the words: steer through one', goal: 'Fly the likely line, or an odd gate and back' },
        { got: '{narrow}', missed: 'A narrow gate is still out there', goal: 'Thread a gate under 15%' },
      ],
    },
  },
};
