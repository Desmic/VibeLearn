// Data only (split from first-words-run.ts by task SP1; first owner: PB1): a right word said before anyone has lent it to him.

/** (task TS3) a right word said before anyone has lent it to him is heard. It still falls as letters (he has lost his speech, not his words); what the place
 *  has of it answers: the one who can lend it does so now, from wherever they are. `at`: where he tries it (`shell`: anywhere in the
 *  closed shell; else by that open problem, within `near` m), `kinds` what the word does there (the play's kinds, city/play.ts kindOf) or
 *  `words` themselves; `from`: who answers, the first who has not spoken yet (ids of PLAY_SOURCES and of `again`); none: only the
 *  shell answers. `after` s from the letters' landing to the answer; `read` s more once Mira's page has given him its word */
export const EARLY = {   // (task TS3)
  near: 5, after: { shell: 1.3, read: 1.3, way: .5 }, gap: 6, hold: 11,   // (task TS3) `gap`: s before another try is answered; `hold`: s the view stays the player's own meanwhile
  /** (task TS4, TS2-D4) the word he reached for comes true once it has been lent: `after` s from the lending at the least, and her line said; its fallen letters
   *  loosen upward `rise` s before it stands. Only where it would do what he meant (`ahead` m before him within `near` m of the place), and not when he
   *  has said something else or `last` s have gone */
  owed: { after: 2.2, rise: .55, ahead: 2, near: 2.2, last: 16 },   // (task TS4)
  /** (task TS4) people keep out of the thin place's air while he is shut in: `r` m round a point `into` m inside it */
  room: { into: 1.6, r: 2.8, /** and for so long after it has lifted (s) */ after: 9, /** and how long he stands by one who could lend him a word before the unread page comes to him (s) */ wait: .8 },   // (task TS4)
  asks: [   // (task TS3)
    { at: 'shell', kinds: ['rings'], words: [], from: ['gardener', 'gardener-2', 'gardener-3', 'gardener-4'] },   // (task TS3)
    { at: 'shell', kinds: ['flies'], words: [], from: ['bird-perch'] }, { at: 'shell', kinds: ['floats'], words: [], from: [] },   // (task TS3) (many wings, a thing that rises: right too; the bird on its perch by the thin place lends its own word once the page is his)   // (task AF1)
    { at: 'dark', kinds: ['lights'], words: [], from: ['star-bud'] },   // (task TS3)
    { at: 'dark', kinds: ['rings'], words: [], from: ['chime'] },   // (task TS3)
    { at: 'door', kinds: ['rings'], words: [], from: ['chime'] },   // (task TS3)
    { at: 'door', kinds: [], words: ['tiny', 'small', 'little'], from: ['tiny-seed'] },   // (task TS3)
    { at: 'door', kinds: ['flies'], words: [], from: ['bird-perch'] },   // (task TS3)
  ] as { at: 'shell' | 'dark' | 'door'; kinds: string[]; words: string[]; from: string[] }[],   // (task TS3)
  /** the gardener, when what she lent has slipped away and he reaches for it again */   // (task TS3)
  again: [   // (task TS3)
    { id: 'gardener-2', line: 'That bell woke me every day of my life. I used to swear at it.' },   // (task TS3)
    { id: 'gardener-3', line: 'I keep stopping to listen for the bell. Isn’t that silly.' },   // (task TS3)
    { id: 'gardener-4', line: 'Somebody should ring that bell.' },   // (task TS3)
  ],   // (task TS3)
};   // (task TS3)
