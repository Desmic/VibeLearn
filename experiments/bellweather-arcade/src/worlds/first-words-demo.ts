// HISTORICAL (25 December 2026): the old game's ending, not played in the first level. The lab knows about the Warden, so Zip has nothing to tell.   (task SL1)
// The demo's ending (after Stop 3, task F of Vision 2.0): a beat, not a card. Mira's last lantern (worlds/first-words-marks.ts,
// on Chime Isle by the landing) glows again; Zip goes to it, and its light lets go and streams off over the dusk to the
// Warden's tower on the horizon. Mira's voice comes back faint along it; in a lit window high in the tower the Warden's
// shape turns round. Then the title "To be continued" over the dusk, and one quiet line from Zip. Skippable; control
// comes back by itself. Words and timing here; the shots and the staging live in story.ts (`startEnding`).
export const DEMO_END = {
  /** seconds after Stop 3's last thought before the last lantern calls */
  delay: 4,
  /** the goal while it calls (its beacon is on the lantern) */
  goal: 'Mira\'s lantern is glowing',
  /** her voice along the light, faint (a bark from the tower's window) */
  mira: 'Zip… keep talking. He can\'t stand it.',
  /** the title over the dusk, and Zip's one quiet line under it (a thought) */
  title: 'To be continued',
  // (task P1-S, review D 6.1: the twist is the ears and a number, never a speech; both explanations cut) the Warden, from
  // his window, once he has turned: the first time anyone calls Zip by a number. `read`: added when the knots say Zip
  // read the Warden's words as text and didn't obey them (task P1-L's window.__vlFlag { read })
  hello: 'Hello, fifteen.',
  read: 'You read my words. You didn\'t follow them.',
  /** after the lab's cut-in over black and the title: the question, with the anomaly flag in view on the lab's monitor */
  ask: 'Do I tell them?',
  // (10 Dec, review D 4: the dilemma in one breath, honesty that costs him something; was "Keep talking? Easy…")
  zip: 'If I tell them he\'s here, they\'ll look in here. At me.',
  /** the goal once control is back: how many stray sparks of Zip's voice were found (run 30: "the spark hunt went
   *  nowhere at the end with no hint") */
  after: (found: number, total: number) => found >= total ? 'To be continued. Every spark of Zip\'s voice found!' : `To be continued. Sparks of Zip's voice found: ${found} of ${total}`,
  /** the Warden's window: how far up his tower (of its height), its size (m), and the light streaming to it */
  // (ears: his vanes, the left one bent 35° at 60% of its length, exactly like Zip's: world bible 4)
  window: { up: .62, size: 24, light: '#9ff7e4', ears: { bend: 35 * Math.PI / 180, at: .6 } },
  /** when each part plays (seconds from the start of the beat; the lab's cut-in over black at `back` holds the clock
   *  while it plays); `flag`: seconds the lab's monitor shows the flag from `ask` */
  at: { release: 1.4, fly: 5, cut: 6.9, mira: 7.5, turn: 11.6, hello: 12.8, read: 14.3, back: 15.4, title: 15.7, ask: 16.8, zip: 20.2, end: 26.5, flag: 9 },
  skip: 'Skip ›',
};
