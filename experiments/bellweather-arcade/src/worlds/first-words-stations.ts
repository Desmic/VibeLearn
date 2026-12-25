// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import type { StationSpec } from '../kit/station';
import { FIRST_WORDS_L1_RULES, GATE_LADDER, GATE_NOTES, RELAY_LADDER } from './first-words-rules';

// Level 1's three learning stations. Outcome ids come from
// VibeLearn/design/learning-design.json ("sequence": the generation loop,
// "context": the right input decides the output). Anchors are named places the
// game provides. The puzzle code (speech-puzzle.ts, island.ts, relay.ts) only
// renders and sends actions; their rules (first-words-rules.ts) judge
// the decisions listed here, and the stations award these stars.

export const FIRST_WORDS_L1_STATIONS: StationSpec[] = [
  {
    kind: 'station', id: 'wake-skiff', name: 'Wake the skiff', teaches: ['sequence'],
    place: { anchor: 'pilotStone', r: 2.4 }, action: 'Speak to the skiff', rules: 'first-words.wake-skiff',
    decisions: [{ id: 'next-input', asks: 'Which words should the core read to make the next one?' }],
    stars: {
      title: 'The skiff is awake!',
      rows: [
        { done: 'Woke the skiff' },
        { firstTry: 'next-input', text: 'Fed the core the whole sentence first try' },
        { objective: 'no-miss', text: 'Caught every word before it fell' },
      ],
    },
  },
  {
    kind: 'station', id: 'blossom-gate', name: 'The Gate reads your notes', teaches: ['context'],
    place: { anchor: 'gate-stone', r: 2.8 }, action: 'Talk to the Gate', rules: 'first-words.blossom-gate',
    decisions: [
      { id: 'destination-prediction', asks: 'Where will the Gate open, given these notes?' },
      { id: 'context-selection', asks: 'Which notes go on the clasp?' },
      { id: 'source-support', asks: 'What does Mira\'s page tell you?' },
      { id: 'literal-prediction', asks: 'The Warden plants his sign in the open Gate: where will it open now?' },
    ],
    stars: {
      title: 'The gate is open!',
      rows: [
        // goals seen up front (task J2): call it before it opens; try the notes that send it wrong
        { done: 'Opened the gate' },
        { call: 'destination-prediction', goal: 'Call where it opens before it does', text: 'Called where it would open' },
        { count: 'misfires', at: 2, goal: 'Find 2 misfires at the Gate', text: 'Found 2 of the Gate\'s misfires' },
      ],
    },
    content: {
      // one note per note board on the island (entities with params.note). No one note opens the
      // Gate toward Mira: her page says where, the keeper's notice says the way. The notes are the Gate's context and
      // its engine finishes "Gate, take the …" from them (task P1-L2: rules/GATE_LADDER; teachcheck switches it off)
      slots: GATE_LADDER.slots, ladder: GATE_LADDER,
      // (task P1-L2) the calls the Gate offers, always in this order (named places, not its fan: tools/lib/teach.mjs's
      // caller reads them in this order)
      calls: ['lotus', 'east', 'old', 'bell', 'um'],
      notes: [
        { id: 'mira', short: 'Mira\'s torn page', text: GATE_NOTES.mira },
        { id: 'poster', short: 'Old festival poster', text: GATE_NOTES.poster },
        // (task R: unsigned, on plain paper; its claim against Mira's own page and the keeper's notice is the clue)
        { id: 'warden', short: 'Unsigned note', text: GATE_NOTES.warden },
        { id: 'keeper', short: 'Keeper\'s notice', text: GATE_NOTES.keeper },
        // (task P1-L2: two more boards, so that two notes picked at random rarely open it)
        { id: 'ferry', short: 'Ferry board', text: GATE_NOTES.ferry },
        { id: 'gossip', short: 'Tea-stall chalkboard', text: GATE_NOTES.gossip },
      ],
    },
  },
  {
    kind: 'station', id: 'relay-contact', name: 'Call Mira from the relay', teaches: ['context', 'sequence'],
    place: { anchor: 'relay', r: 3.0 }, action: 'Use the relay', rules: 'first-words.relay-contact',
    decisions: [
      { id: 'context-selection', asks: 'Which channel is Mira\'s?', choice: { fields: ['channel'] } },
      { id: 'next-input', asks: 'Which words should the relay read to make the next one?' },
    ],
    stars: {
      title: 'Mira heard you!',
      rows: [
        // (task J2) the pinned note says the Warden's channel is the one that works: a goal to listen in
        { done: 'Reached Mira' },
        { event: 'warden-answers', goal: 'Listen in on the Warden\'s channel', text: 'Listened in on the Warden' },
        { count: 'misfires', at: 2, goal: 'Find 2 misfires at the relay', text: 'Found 2 of the relay\'s misfires' },
      ],
    },
    // (task R: the jam note is unsigned; Mira signs hers "M." and lanterns are hers). Task P1-L2: once the line is live
    // the relay finishes the message itself from its log (rules/RELAY_LADDER; teachcheck switches it off); the log is
    // printed on the console as it shows the lines
    content: { pinned: '“Lantern channel 7. M.” · “The Warden jams all but 3.” · “Festival news on channel 5.”',
      slots: RELAY_LADDER.slots, ladder: RELAY_LADDER,
      log: ['“Channel 7. Mira, it\'s Zip.”', '“Surrender. It\'s over.” ×3', '“Channel 7: lanterns tonight.” ×2'] },
  },
];

export const station = (id: string) => {
  const s = FIRST_WORDS_L1_STATIONS.find(x => x.id === id); if (!s) throw Error(`no station ${id}`); return s;
};

export const rulesFor = (spec: StationSpec) => {
  const r = FIRST_WORDS_L1_RULES.find(x => x.id === spec.rules); if (!r) throw Error(`no rules ${spec.rules}`); return r;
};
