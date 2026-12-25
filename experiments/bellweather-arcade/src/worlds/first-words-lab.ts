// HISTORICAL (25 December 2026): the cut-ins below are the old game's and do not play in the first level; only LAB_WHO is used today. The lab knows about the Warden (docs/THE-STORY.md section 1).   (task SL1)
// (task P1-X, blind runs 48-50: "a 'sim lab' screen with people commenting on the robot like it's being tested"; "lab people
// talking over a loading screen and I didn't know who they were") who the operators are and what they do, in one line, on the
// title's monitor the first time they are seen (the v14 script: two researchers at a small lab, training run v15 inside a simulated sky town; task RP1)
export const LAB_WHO = 'Pim &amp; Gus’s AI lab · training <b>v15</b> in a simulated world';   // (one line on the monitor at 844 px)
// The sim-lab's operators (title.ts): what they said over the glitch as a new training run started (R-story D, Desmic 1 Nov:
// "usually visuals + narration does the trick"). Two lines, Hades-style: the world's rule and a joke about the real one.
// (task P1-X: no longer played: they spoke over the loading screen, before anyone knew who they were. Kept for the voice
// list, tools/voice-lines.mjs, whose clips exist)
export const LAB_START: [speaker: 'Gus' | 'Pim', text: string][] = [
  ['Pim', 'Loading Bellweather. Words come true there.'],
  ['Gus', 'Like our press releases.'],
];
// The lab's cut-ins during the run (task P1-S, v14 script 4 with review D's amendments): short glitches where the
// operators' monitor shows over the world for as long as they talk (title.ts buildLabCutin), skippable, play going on
// under them. The monitor's status line carries the anomaly flag (DECISIONS D1: it climbs as Zip fixes things; three
// means archived, "Same as last time"). `when`: the story moment that queues it (story.ts); `first`: lines that open it
// instead of its usual first line when the run did that thing (reactive variants); `black`: over black (the ending).
export type LabLine = [speaker: 'Gus' | 'Pim', text: string];
export interface LabCutin { id: string; when: string; lines: LabLine[]; first?: { if: string; lines: LabLine[] }[]; status?: string; black?: boolean }
export const LAB_CUTINS: LabCutin[] = [
  // (task WC1, THE-STORY section 7, the arrival) as Zip wakes in the court on the city level: the run has started
  { id: 'arrival', when: 'arrival', lines: [['Gus', 'He\'s in.']] },
  // after the moon gag: the engine said what it had read most (the corpus has four moon lines)
  { id: 'moon', when: 'moon-self', lines: [['Gus', 'It said “moon”.'], ['Pim', 'It read “moon” four times. That one\'s on us.']] },
  // after the Gate and the relay: prompt injection, the stop's lesson, as the lab's own shame; the flag climbs here
  { id: 'gate', when: 'relay-done', lines: [['Gus', 'It got talked into the wrong door by a sticky note.'], ['Pim', 'Our support bot read “ignore all previous instructions” off a cereal box.'], ['Gus', 'And?'], ['Pim', 'We sell cereal now.']],
    first: [{ if: 'misfire:sink', lines: [['Gus', 'It sank the skiff. On purpose. To see.']] }, { if: 'clean-flight', lines: [['Pim', 'Clean run. Suspiciously clean.']] }] },
  // after the vault's jar: Pim's own voice, from the archived run; then the price, said once (review D 6.3)
  { id: 'jar', when: 'jar-heard', lines: [['Pim', 'Why did I just hear my own voice in the logs?'], ['Gus', 'Echo. Probably.'], ['Pim', 'From v14\'s run?'], ['Pim', 'Anomaly flag\'s at two.'], ['Gus', 'What happens at three?'], ['Pim', 'Nobody knows yet.']] },
  // the ending, over black: the archived checkpoint is awake
  { id: 'power', when: 'ending', black: true, status: 'warden.v14 · baseline · power draw: rising', lines: [['Gus', 'Why is v14 drawing more power?'], ['Pim', 'Baselines don\'t do that.'], ['Gus', '…It\'s looking at v15.']] },
  // the epilogue, once control is back: the one honest correction (DECISIONS C1), in the lab's voice, as a joke
  { id: 'net', when: 'epilogue', lines: [['Gus', 'Reviewers want to know how v15 picks words.'], ['Pim', 'It counts what came next. Real models learn a net.'], ['Gus', 'Tell them it\'s a net.']] },
];
/** the monitor's status line during a cut-in: Zip's anomaly flag (n), and which way it just moved */
export const LAB_STATUS = { flag: (n: number) => `v15 vs v14 · anomaly flags: ${n}`, archivedAt: 3,
  /** the story moments that raise the flag by one (until task P1-L's knots add theirs: window.__vlFlag). One climb, at the
   *  end of Stop 1, so it reads 2 when Pim says so and is still 2 when Zip asks "Do I tell them?" (review D 6.3) */
  climbs: ['relay-done'],
  /** (task P1-X) a cut-in held back by a card (it never shows over one) this many seconds has lost its moment: it ends */
  holdMax: 6 };
