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
  mira: 'Zip… keep talking. They can\'t stand it.',
  /** the title over the dusk, and Zip's one quiet line under it (a thought) */
  title: 'To be continued',
  // (10 Dec, review D 4: the dilemma in one breath, honesty that costs him something; was "Keep talking? Easy…")
  zip: 'If I tell them he\'s here, they\'ll look in here. At me.',
  /** the goal once control is back: how many stray sparks of Zip's voice were found (run 30: "the spark hunt went
   *  nowhere at the end with no hint") */
  after: (found: number, total: number) => found >= total ? 'To be continued. Every spark of Zip\'s voice found!' : `To be continued. Sparks of Zip's voice found: ${found} of ${total}`,
  /** the Warden's window: how far up his tower (of its height), its size (m), and the light streaming to it */
  window: { up: .62, size: 24, light: '#9ff7e4' },
  /** when each part plays (seconds from the start of the beat) */
  at: { release: 1.4, fly: 5, cut: 6.9, mira: 7.5, turn: 11.6, back: 13.6, title: 14.1, zip: 15.2, end: 20 },
  skip: 'Skip ›',
};
