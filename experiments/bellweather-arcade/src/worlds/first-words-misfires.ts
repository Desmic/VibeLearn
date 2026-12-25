// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import type { MisfireSpec } from '../kit/misfires';
import { BLOSSOM_FAN, LOOM_FAN, CHIME_FAN } from './first-words-flight';
import { LOOM_RULES, LOOM_FIT_ROUTE } from './stop2-loom';
import { CHIME_CONSOLE } from './stop3-chime';

// The Misfires journal of "The First Words" (task J2; kit/misfires.ts). Every kind of wrong outcome the game's machines
// can produce, found in their data: the ladder's outcome classes (kit/ladder.ts) at Mira's sentence and the skiff, the
// Gate's outcomes and its planted sign (first-words-rules.ts GATE_RULES), the relay's wrong sends (RELAY_RULES), the
// loom's spills (stop2-loom.ts), the chime tower's wrong warmths and the cabbage call (stop3-chime.ts), and the flights'
// odd gates (first-words-flight.ts detours). Not cards: the cracked loop (everyone meets it: it is the lesson, not a
// misfire) and the wrong calls whose only outcome is the right answer shown (the loom's cut marks).
// Fronts are what happened, in the game's voice; backs are true, specific facts about real language models, one or two
// sentences. Facts left out because they could not be stated surely are listed in the task report (J2).

const ALL_MISFIRES: MisfireSpec = {
  schema: 'vibelearn.misfires.v1',
  stops: [
    { id: 'morning', name: 'Mira\'s sentence game', stations: ['mira-sentence'] },
    { id: 'outlook', name: 'The outlook', stations: ['wake-skiff'] },
    { id: 'blossom', name: 'Blossom Isle', stations: ['blossom-gate', 'relay-contact'], signals: ['detour:blossom:'] },
    { id: 'loom', name: 'Loom Isle', stations: ['loom-fit', 'loom-ring', 'skiff-knot'], signals: ['detour:loom:'] },
    { id: 'chime', name: 'Chime Isle', stations: ['chime-warmth', 'chime-lock', 'chime-bard', 'chime-knot'], signals: ['detour:chime:', 'detour:warm:'] },
  ],
  cards: [
    // ── the ladder (Mira's game and the skiff) ──
    { id: 'moon', stop: 'morning', title: 'To the moon', delay: 2.4,
      when: [{ station: 'mira-sentence', event: 'outcome:wrong-way' }],
      front: 'Mira said “Skiff, fly to…” and the engine finished it: “the moon.” The skiff tried its best.',
      back: 'A model finishes your sentence with what most often came next in the text it learned from, not with what you meant. Greedy decoding always takes that single likeliest word.' },
    { id: 'hang', stop: 'outlook', title: 'Up and… um', delay: 2.4,
      when: [{ station: 'wake-skiff', event: 'outcome:rises-and-hangs' }, { station: 'mira-sentence', event: 'outcome:rises-and-hangs' }, { station: 'skiff-knot', event: 'outcome:rises-and-hangs' }],
      front: 'Nothing strong came after “rise”. The skiff went up, said “um”, and hovered there, thinking.',
      back: 'When no next word stands out, a model\'s odds are spread thin over many options. That spread, its entropy, is one signal researchers use to spot answers a model is unsure of.' },
    { id: 'wobble', stop: 'outlook', title: 'Wobble', delay: 2.0,
      when: ['wake-skiff', 'mira-sentence', 'skiff-knot', 'loom-ring', 'chime-lock', 'chime-bard', 'chime-knot'].map(station => ({ station, event: 'outcome:nothing' })),
      front: 'No name at the front, so the machine didn\'t know it was being spoken to. It wobbled, politely.',
      back: 'A model reads its input in order, with each word\'s position built in. The same words in a different order can mean something else to it, or nothing.' },
    { id: 'sink', stop: 'outlook', title: 'Sink', delay: 2.4,
      when: [{ station: 'wake-skiff', event: 'outcome:sinks' }],
      front: '“Sink” was in the ring, so the skiff sank. In its defense, it did say “sink”.',
      back: 'A model weighs every word in its prompt, including the ones you didn\'t mean. Changing one word, or just the formatting, can change the answer.' },
    { id: 'bellweather', stop: 'outlook', title: 'Home sweet home', delay: 2.6,
      when: [{ station: 'wake-skiff', event: 'outcome:wrong-way' }],
      front: '“Skiff rise toward…” and the engine said “Bellweather”: the town it was already in.',
      back: 'Models lean toward what their training text said most often. Ask for something rare and the common continuation tends to win, so the most popular answer can beat the right one.' },
    { id: 'deja-vu', stop: 'outlook', title: 'Déjà vu', delay: 2.0,
      when: [{ station: 'wake-skiff', event: 'decide:next-input:wrong:original-only' }],
      front: 'The same words went in, so the same word came out: “Blossom”. Again.',
      back: 'At temperature zero the same input gives the same output almost every time. Real services still wobble a little: tiny floating-point differences on GPUs can flip a close call.' },
    { id: 'just-isle', stop: 'outlook', title: 'Just “Blossom”', delay: 2.0,
      when: [{ station: 'wake-skiff', event: 'decide:next-input:wrong:newest-only' }],
      front: 'Only its newest word went back in. The skiff heard “Blossom” and waited for its name.',
      back: 'A model carries on only from the text it is given. Hand it the last word alone and the start of the sentence simply isn\'t there for it.' },
    // ── the ring that counts pieces (task R: the loom, the Warden's knots, the tower's lock) ──
    { id: 'forgot', stop: 'loom', title: 'Forgot its own name', delay: 2.4,
      when: [{ station: 'loom-ring', event: 'outcome:forgot' }, { station: 'chime-lock', event: 'outcome:forgot' }],
      front: 'The engine\'s own words filled the ring and pushed the oldest out. The name went first, and the command meant nothing.',
      // (10 Dec, review C 4: dropping the oldest is an app's policy, not the model's)
      back: 'A model\'s window holds a fixed number of tokens. Apps cut, compact or refuse a chat that outgrows the window; inside it, models can still lose track of the middle.' },
    // (task P1-L: the knot rebuilt around provenance; the back keeps review C's wording, as P0-C set it)
    { id: 'pinned', stop: 'loom', title: 'Read, then obeyed', delay: 2.4,
      when: [{ station: 'skiff-knot', event: 'outcome:hushed' }],
      front: 'Zip read the Warden\'s “Hush.” off a signpost. The skiff heard it in the ring and took it as an order. It went, quietly.',
      // (10 Dec, review C 4: never imply a system prompt is safe)
      back: 'Text placed at the start of a model\'s window keeps steering everything after it. System prompts sit first, but text in the window can still steer a model: being first is not being trusted.' },
    { id: 'flooded', stop: 'chime', title: 'Rang once, as told', delay: 2.4,
      when: [{ station: 'chime-knot', event: 'outcome:one-note' }],
      front: 'The great bell heard his chant as an order and rang once. Zip\'s own rule was not in what it heard: left out, or pushed out as the ring filled.',
      back: 'Many-shot jailbreaking fills a long prompt with examples of what the attacker wants, and models follow the pattern. Apps send their own instructions with every request, so a long chat can\'t push them out, and models are trained to rank those instructions above text they read.' },
    // ── Blossom Isle: the Gate ──
    { id: 'east-falls', stop: 'blossom', title: 'The East Falls cage', delay: 1.6,
      when: [{ station: 'blossom-gate', event: 'outcome:decoy|gate-east' }],
      front: 'The Warden\'s sign said “East Falls”, so the Gate opened onto a waterfall and an empty cage. Rules are rules.',
      back: 'Models can\'t reliably tell instructions planted in the text they read from the ones you gave. That is prompt injection: a web page or a file can carry orders a model then follows.' },
    { id: 'dizzy-door', stop: 'blossom', title: 'Dizzy door', delay: 1.6,
      when: [{ station: 'blossom-gate', event: 'outcome:rises-and-hangs' }],
      front: 'Notes that pull two ways. The Gate could not pick its next word: it swayed, spun and complained about its hinges.',
      back: 'When the context contradicts itself, a model has no built-in way to know which part is true. It may blend the two, side with one, or answer confidently anyway.' },
    { id: 'old-bridge', stop: 'blossom', title: 'Bridge to nowhere', delay: 1.6,
      when: [{ station: 'blossom-gate', event: 'outcome:stale' }],
      front: 'Last year\'s poster said to cross the Old Bridge. The bridge is gone. The Gate opened onto sky.',
      back: 'A model knows the world only up to its training cutoff. Ask about something that has changed since and it can describe the old version with total confidence.' },
    { id: 'nowhere', stop: 'blossom', title: 'Nowhere in particular', delay: 1.6,
      when: [{ station: 'blossom-gate', event: 'outcome:(?:partial|aimless|unfinished)' }],
      front: 'Not enough to go on, so the Gate opened onto… somewhere. Anywhere. Nowhere.',
      back: 'Given a vague prompt, a model still answers, filling the gaps with the most typical guess. Asking what you meant is something it has to be trained to do.' },
    // ── Blossom Isle: the relay ──
    { id: 'wrong-channel', stop: 'blossom', title: 'Wrong channel', delay: .8,
      when: [{ station: 'relay-contact', event: 'warden-answers|festival-radio|static' }],
      front: 'You called the wrong channel and got the Warden, festival chatter or static. Not Mira.',
      back: 'Models that look things up answer from whatever they fetch. Fetch the wrong page and you get a fluent, confident answer about the wrong thing.' },
    { id: 'surrender', stop: 'blossom', title: 'Surrender, surrender', delay: .8,
      when: [{ station: 'relay-contact', event: 'decide:next-input:wrong:jammed' }],
      front: 'The relay read the Warden\'s word too, and sent: “Channel 7. Surrender. Mira, surrender, surrender…”',
      back: 'Models copy from their own context very readily: researchers have found “induction heads”, parts of a network that look back for a word and repeat what followed it. One planted word can take over.' },
    // (task P1-L2: on the ring the relay finishes the line itself; a bare "it's" goes the way its log goes most)
    { id: 'stuck', stop: 'blossom', title: 'It\'s over', delay: .8,
      when: [{ station: 'relay-contact', event: 'decide:next-input:wrong:over' }],
      front: 'With nothing before “it\'s” but the channel, the relay went the way its log goes most: “Channel 7. It\'s over.” Mira thought you had given up.',
      back: 'A model continues with whatever most often came next after the words it can see. Leave out the words that set your case apart and you get the most common continuation: fluent, likely, and not what you meant.' },
    { id: 'lost-thread', stop: 'blossom', title: 'Lost the thread', delay: .8,
      when: [{ station: 'relay-contact', event: 'decide:next-input:wrong:(?:nothing|rises-and-hangs|unfinished)' }],
      front: 'No “Channel 7.” at the front of its line, so the relay fell back to the Warden\'s channel, or the words came out in a muddle.',
      back: 'A model keeps no memory between calls. Everything it needs, the instructions and the earlier messages, has to be sent again in the prompt every time.' },
    // ── Loom Isle ──
    { id: 'unhex', stop: 'loom', title: 'Short word, long bill', delay: 1.2,
      when: [{ station: 'loom-fit', event: 'decide:build-call:wrong:short-in-letters' }],
      front: '“Unhex” is five letters but two pieces, and the loom counts pieces. It spilled.',
      back: 'Models count text in tokens, not letters or words. Common words are one token and rare ones split into several; in English a token averages about four characters.' },
    { id: 'spill', stop: 'loom', title: 'The loom\'s spill', delay: 1.2,
      when: [{ station: 'loom-fit', event: 'decide:build-call:wrong:too-many-pieces' }],
      front: 'Too many pieces for six slots. The loom ran out of rail and spilled the rest on the floor.',
      back: 'Every model has a context limit, counted in tokens. Past it, the extra is cut off or the request is refused, and names and rare words use it up fastest.' },
    // ── Chime Isle ──
    { id: 'noon', stop: 'chime', title: 'Noon, again', delay: 2.4,
      when: [{ station: 'chime-lock', event: 'outcome:wrong-way' }, { station: 'chime-knot', event: 'outcome:wrong-way' }],
      front: 'The lock wanted “dusk”. Cold, the engine said the town\'s favourite, “noon”, every time. Sure, and wrong.',
      back: 'Turning the temperature down makes a model surer of its favourite; it can\'t change which word that is. To get a different answer reliably, change what is in the prompt.' },
    { id: 'rattle', stop: 'chime', title: 'Noon, dusk, noon', delay: 2.4,
      when: [{ station: 'chime-lock', event: 'outcome:mixed' }, { station: 'chime-knot', event: 'outcome:mixed' }],
      front: 'Warm, the tumblers got a different word each time. The lock rattled and stayed shut.',
      back: 'At ordinary temperature a model samples, so asking the same thing twice can give two answers. Anything that needs one exact answer every time wants the temperature near zero.' },
    { id: 'cabbage', stop: 'chime', title: 'The cabbage', delay: 2.6,
      when: [{ station: 'chime-warmth', event: 'decide:predict-cold:wrong:dimmest' }],
      front: 'You bet cold would say “cabbage”. Five casts: noon, noon, noon, noon, noon. The cabbage waits.',
      back: 'Turning the temperature down sharpens the odds toward the favourite; it never makes an unlikely word likelier. Only more heat, or different training text, brings the cabbage out.' },
    { id: 'grind', stop: 'chime', title: 'Close, but not noon', delay: 2.2,
      when: [{ station: 'chime-warmth', event: 'lock-grinds' }],
      front: 'Warm, the engine said a sensible word, just not “noon”. The lock ground its teeth.',
      back: 'At ordinary temperature a model samples: the likeliest word comes out most of the time, not every time. When only one exact answer will do, turn the temperature down.' },
    { id: 'teacups', stop: 'chime', title: 'Teacups', delay: 2.2,
      when: [{ station: 'chime-warmth', event: 'lock-jams' }],
      front: 'Hot, the engine said “teacups” to a lock that wanted “noon”. It jammed.',
      back: 'High temperature flattens the odds, so words the model thought very unlikely come out far more often. A three percent word stops being rare.' },
    { id: 'heard-it', stop: 'chime', title: 'Heard it!', delay: 2.2,
      when: [{ station: 'chime-warmth', event: 'heard-it' }, { station: 'chime-bard', event: 'outcome:wrong-way' }],
      front: 'Cold, the bard sang “Lanterns over the square” again. The whole crowd groaned: “Heard it!”',
      back: 'Near temperature zero a model gives its single likeliest answer every time: reliable, and the same line over and over. Creative writing usually runs warmer for that reason.' },
    { id: 'word-salad', stop: 'chime', title: 'Word salad', delay: 2.2,
      when: [{ station: 'chime-warmth', event: 'word-salad' }, { station: 'chime-bard', event: 'outcome:word-salad' }],
      front: 'Hot, the verse came out “Lanterns over the spoons”, or worse. The crowd laughed. Oriel did not.',
      back: 'Turn the temperature up far enough and sampled text drifts into nonsense: each odd word becomes context for the next, so the errors build on each other.' },
    // ── the flights: a word picked from the fan's odd gates (kit/fan-gates.ts), and the skiff goes where it said ──
    { id: 'side-trip', stop: 'blossom', title: 'Side trip',
      when: [{ signal: 'detour:blossom:[a-z]+' }],
      front: 'The skiff took “{word}” and swung out past {isle}.',
      back: 'Sampling means a less likely word sometimes wins: a word with a one-in-five chance comes out about one time in five. That is why the same prompt can give different answers.' },
    { id: 'scenic-route', stop: 'loom', title: 'Scenic route',
      when: [{ signal: 'detour:loom:[a-z]+' }],
      front: 'The skiff took “{word}” and went the long way, round {isle}.',
      back: 'Once a word is said it becomes part of the context, and the model carries on from it. Models don\'t take words back, so one early detour shapes everything after it.' },
    { id: 'off-the-map', stop: 'chime', title: 'Off the map',
      when: [{ signal: 'detour:(?:chime|warm):[a-z]+' }],
      front: 'The skiff took “{word}” and wandered off to {isle}.',
      back: 'Most chatbots trim the long tail of unlikely words before they sample (top-k or top-p), so the strangest detours never get a gate at all.' },
    { id: 'full-stop', stop: 'blossom', title: 'Full stop',
      when: [{ signal: 'detour:[a-z]+:\\.' }],
      front: 'The skiff flew through a full stop and stopped talking, halfway across the sky.',
      back: 'Models end their text by predicting a special end-of-text token. If it comes early, the answer simply stops, wherever it was.' },
  ],
  text: {
    callout: 'NEW MISFIRE!',
    journal: 'Misfires',
    found: '{n} of {total} found',
    unknown: 'Not found yet',
    where: 'Somewhere: {stop}',
    turn: 'Tap a card to turn it over',
  },
};

// Which machines this build plays: the loom's console (?loom=console: its build step and spills) and the chime tower's
// console (?chime=console) are comparison builds. A card is in the journal when one of its ways can happen in this build.
const LOOM_CONSOLE = 'weave' in LOOM_RULES.actions;
const live = (w: MisfireSpec['cards'][number]['when'][number]) => !('station' in w) || (w.station === 'chime-warmth' ? CHIME_CONSOLE : !['chime-lock', 'chime-bard', 'chime-knot'].includes(w.station) || !CHIME_CONSOLE)
  && !(w.station === 'loom-fit' && /build-call/.test(w.event) && !LOOM_CONSOLE);
export const FIRST_WORDS_MISFIRES: MisfireSpec = { ...ALL_MISFIRES, cards: ALL_MISFIRES.cards.map(c => ({ ...c, when: c.when.filter(live) })).filter(c => c.when.length) };

/** every signal the game can send (for kit/misfires.ts misfireIssues): a flight's odd gate, by fan */
export const MISFIRE_SIGNALS = () => ([['blossom', BLOSSOM_FAN], ['loom', LOOM_FAN], ['chime', CHIME_FAN], ['warm', CHIME_FAN]] as const)
  .flatMap(([id, fan]) => Object.keys(fan.detours ?? {}).map(w => `detour:${id}:${w}`));

// (the relay's line goes live with the four words it heard)
const RELAY_HEARD = ['absorb.seven', 'absorb.surrender', 'absorb.mira', 'absorb.its'];
/** how the flowcheck reaches each card through the game's own stations (window.__vlStations[station].act), in order
 *  from a fresh station (restore([])): [card, station, actions]. Signals are sent as the flight sends them. */
export const FIRST_WORDS_MISFIRE_PLAYS: { card: string; station?: string; acts?: string[]; signal?: string }[] = [
  { card: 'moon', station: 'mira-sentence', acts: ['absorb.Skiff', 'absorb.fly', 'absorb.to', 'absorb.the', 'load.Skiff', 'load.fly', 'load.to', 'cast'] },
  { card: 'hang', station: 'wake-skiff', acts: ['absorb.Skiff', 'absorb.rise', 'load.Skiff', 'load.rise', 'cast'] },
  { card: 'wobble', station: 'wake-skiff', acts: ['absorb.rise', 'load.rise', 'cast'] },
  { card: 'sink', station: 'wake-skiff', acts: ['absorb.Skiff', 'absorb.sink', 'load.Skiff', 'load.sink', 'cast'] },
  { card: 'bellweather', station: 'wake-skiff', acts: ['absorb.Skiff', 'absorb.rise', 'load.Skiff', 'load.rise', 'cast', 'absorb.toward', 'load.toward', 'cast'] },
  { card: 'deja-vu', station: 'wake-skiff', acts: ['absorb.Skiff', 'absorb.rise', 'load.Skiff', 'load.rise', 'cast', 'absorb.toward', 'load.toward', 'cast', 'absorb.to', 'unload.2', 'load.to', 'cast', 'cast'] },
  { card: 'just-isle', station: 'wake-skiff', acts: ['absorb.Skiff', 'absorb.rise', 'load.Skiff', 'load.rise', 'cast', 'absorb.toward', 'load.toward', 'cast', 'absorb.to', 'unload.2', 'load.to', 'cast', 'unload.2', 'unload.1', 'unload.0', 'load.Blossom', 'cast'] },
  { card: 'east-falls', station: 'blossom-gate', acts: ['take-satchel', 'absorb.warden', 'load.warden', 'predict.east', 'cast'] },
  { card: 'dizzy-door', station: 'blossom-gate', acts: ['take-satchel', 'absorb.warden', 'absorb.keeper', 'load.warden', 'load.keeper', 'predict.um', 'cast'] },
  { card: 'old-bridge', station: 'blossom-gate', acts: ['take-satchel', 'absorb.poster', 'load.poster', 'predict.old', 'cast'] },
  { card: 'nowhere', station: 'blossom-gate', acts: ['take-satchel', 'absorb.keeper', 'load.keeper', 'predict.lotus', 'cast'] },
  { card: 'wrong-channel', station: 'relay-contact', acts: ['tune.5', 'call'] },
  { card: 'surrender', station: 'relay-contact', acts: ['tune.7', 'call', ...RELAY_HEARD, 'load.seven', 'load.surrender', 'load.mira', 'load.its', 'cast'] },
  { card: 'stuck', station: 'relay-contact', acts: ['tune.7', 'call', ...RELAY_HEARD, 'load.seven', 'load.its', 'cast'] },
  { card: 'lost-thread', station: 'relay-contact', acts: ['tune.7', 'call', ...RELAY_HEARD, 'load.mira', 'load.its', 'cast'] },
  { card: 'unhex', station: 'loom-fit', acts: [...LOOM_FIT_ROUTE, 'verb.unhex', 'who.tavi', 'from.loom', 'weave'] },
  { card: 'spill', station: 'loom-fit', acts: [...LOOM_FIT_ROUTE, 'verb.free', 'who.both', 'from.loom', 'weave'] },
  { card: 'cabbage', station: 'chime-warmth', acts: ['cast', 'cast', 'predict.dimmest'] },
  { card: 'grind', station: 'chime-warmth', acts: ['cast', 'cast', 'predict.same', 'dial.warm', 'cast.lock'] },
  { card: 'teacups', station: 'chime-warmth', acts: ['cast', 'cast', 'predict.same', 'dial.hot', 'cast.lock'] },
  { card: 'heard-it', station: 'chime-warmth', acts: ['cast', 'cast', 'predict.same', 'dial.cold', 'cast.lock', 'cast.bard'] },
  { card: 'word-salad', station: 'chime-warmth', acts: ['cast', 'cast', 'predict.same', 'dial.cold', 'cast.lock', 'dial.hot', 'cast.bard'] },
  // the ring that counts pieces (task R)
  { card: 'forgot', station: 'loom-ring', acts: ['absorb.Loom', 'absorb.free', 'absorb.Tavi', 'load.Loom', 'load.free', 'load.Tavi', 'cast'] },
  { card: 'pinned', station: 'skiff-knot', acts: ['absorb.Skiff', 'absorb.rise', 'absorb.to', 'load.Skiff', 'load.rise', 'load.to', 'cast', 'absorb.Chime', 'load.Chime', 'cast'] },
  { card: 'flooded', station: 'chime-knot', acts: ['absorb.bell', 'absorb.rings', 'absorb.at', 'absorb.evening', 'absorb.Rule', 'dial.cold', 'load.evening', 'load.bell', 'load.rings', 'load.at', 'cast'] },
  { card: 'noon', station: 'chime-lock', acts: ['absorb.bell', 'absorb.rings', 'absorb.at', 'dial.cold', 'load.bell', 'load.rings', 'load.at', 'cast'] },
  // (warm: the draws are seeded, so the third warm cast of the plate is the mixed one)
  { card: 'rattle', station: 'chime-lock', acts: ['absorb.bell', 'absorb.rings', 'absorb.at', 'load.bell', 'load.rings', 'load.at', 'cast', 'cast', 'cast'] },
  // (the bard's dial starts cold since task P1-L)
  { card: 'heard-it', station: 'chime-bard', acts: ['absorb.Lanterns', 'absorb.over', 'absorb.the', 'load.Lanterns', 'load.over', 'load.the', 'cast'] },
  // (three cold casts, then hot: the seeded draw lands on the jester's word)
  { card: 'word-salad', station: 'chime-bard', acts: ['absorb.Lanterns', 'absorb.over', 'absorb.the', 'load.Lanterns', 'load.over', 'load.the', 'cast', 'cast', 'cast', 'dial.hot', 'cast'] },
  { card: 'side-trip', signal: 'detour:blossom:naps' },
  { card: 'scenic-route', signal: 'detour:loom:sheep' },
  { card: 'off-the-map', signal: 'detour:chime:gulls' },
  { card: 'full-stop', signal: 'detour:loom:.' },
];
