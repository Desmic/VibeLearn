// Data only (split from first-words-play.ts by task SP1; first owner: MI1): Mira's page in the wind, what catches it, and Zip's lines about it.

/** Mira's page, loose in the wind: where it wanders (the court's middle, above reach) and what catches it.
 *  `catches`: the first rule a made thing meets (by its properties) is how it catches the page; `how` names the motion. */
export const PLAY_PAGE = {
  centre: [1, 0, 1] as [number, number, number], wander: [5.5, 5.5] as [number, number], height: [2.6, 4.2] as [number, number], speed: .55,
  reachSlack: 2.2,
  /** (task LN1) how near the page must drift to a made thing that flies for it to go and take it (m) */ wingbeat: 1.8,
  /** when Mira's page comes loose (21 Dec, Desmic: the player must have time to enjoy the power; a quick player had about
   *  seven seconds of it). Seconds are of real play, never of the opening film: after `made` things and `after` s, a
   *  breath (`breath` s) after the last making; or by itself at `alone` s */
  loose: { made: 4, after: 60, breath: 2.5, alone: 100 },
  catches: [
    { how: 'fetch', when: { flies: .5 }, line: 'It went and got it. Good… whatever you are.' },
    { how: 'fetch', when: { alive: .7 }, line: 'Don’t chew it!' },   // (task RP1)
    { how: 'snag', when: { tall: .55 }, line: 'Thank you, tall thing.' },   // (task RP1)
    { how: 'stick', when: { sticks: .45 }, line: 'Stuck. Sticky. Saved.' },
    { how: 'hold', when: { holds: .45 }, line: 'It fell right in. Like it was meant to.' },
    { how: 'lift', when: { floats: .5 }, line: 'I’ll take that.' },   // (task RP1)
    { how: 'block', when: { weight: .7 }, line: 'You all right, page?' },   // (task RP1)
    { how: 'sing', when: { rings: .6 }, line: 'The page heard that. It came down to listen.' },
    { how: 'snag', when: { big: 1 }, line: 'Subtle.' },   // (task RP1)
  ] as { how: string; when: Record<string, number>; line: string }[],
  pageWord: 'kite',
};

/** (task SP1) joined into PLAY_LINES in first-words-play.ts */
export const PLAY_LINES_PAGE: Record<string, string> = {
  'page-loose': 'Mira’s page! The wind’s got it!',   // (task RP1)
  'page-caught': 'Got it. Mira’s page.',
  'page-miss': '…Nearly.',   // (task RP1)
};
