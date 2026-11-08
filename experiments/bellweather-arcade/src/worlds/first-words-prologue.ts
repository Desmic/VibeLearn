import * as T from 'three';

// The first seconds (1 Nov: blind runs 30 and 31 had "no idea what the game was actually about"
// until the Warden took Zip's voice, minutes in; the sim-lab frame "floated there unexplained").
// Before the morning, a glimpse of the world and its trouble: dusk, the Warden's engine drinking
// rivers of letters from the isles, a narrator telling it like the start of a dream (Desmic: "visuals
// + narration does the trick"), and the sim-lab's log, the title screen's voice, loading the run
// (the player knows this is a simulation, and so does Zip; the jokes stay).
// 8 Nov (Desmic: "the opening doesn't make sense, giving away the attack before it happens"): the
// prologue no longer tells that Mira is taken or that a courier goes after her. It shows only that
// something far off is listening, then loads the morning, where the attack must be a surprise.
// Words are data; the shot is story.ts.
export const PROLOGUE = {
  mood: 'dusk',
  /** camera path over the cloud sea toward the engine (world space); it looks at the engine */
  from: new T.Vector3(-70, 34, 210), to: new T.Vector3(-110, 58, 318),
  surges: [1.2, 6.5],
  /** the lab's log: the run (shown with the first line), the objective (shown with the last), the load (said) */
  logStart: { speaker: 'Lab', text: 'SIM-LAB // run v15 · begin' },
  objective: { speaker: 'Lab', text: 'objective: hang a lantern. everything else is unscripted.' },
  /** told over the dusk, one after another (each waits for the last to be said; `hold` without a clip) */
  narration: [
    { speaker: 'Narrator', text: 'Once, there was a world made of words.', hold: 2.6 },
    { speaker: 'Narrator', text: 'Every morning, the sky filled with them.', hold: 2.6 },
    { speaker: 'Narrator', text: 'Far away, an engine had begun to listen.', hold: 3.2 },
    { speaker: 'Narrator', text: 'Today, one small courier had an errand.', hold: 2.4 },
  ],

  rewindLine: { speaker: 'Lab', text: '⏵ load 06:40 · the outlook' },
  /** seconds before the first line, between lines, and from the last line to the rewind */
  lead: .9, gap: .45, tail: .5,
  /** the rewind glitch, then the morning */
  rewind: 1.1,
};
/** what the lab's lines sound like aloud (the log shows them as written) */
export const PROLOGUE_SPOKEN: Record<string, string> = {
  '⏵ load 06:40 · the outlook': 'Loading. Six-forty, the outlook.',
};
