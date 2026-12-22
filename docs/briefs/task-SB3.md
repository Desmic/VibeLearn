# Task SB3: words that sit well in the picture

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-SB3-NOTES.md`.

## Why

Desmic, 12 Dec: "all things should feel as part of the game where you never leave immersion, also text cards
read as card you would see on a website and not in game". Speech and words are painted in the world; when a
line lies across a face, across another line, or at the picture's edge with nobody under it, the spell breaks.
Tasks SB1 and SM1 mended the worst; these are what is left.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

- MR1-D1: Zip's joke is painted across his and Mira's bodies in the wide shot.
- GI1-D4, SB1-D2, SB1-D9: lines over the bell sign; a line crossing the picture while it is read, and speech
  touching the pool's writing; a one-word second row ("else." alone).
- TS3-D4: the gardener answers from behind the lens, so her line sits at the picture's edge with nobody under it.
- D1222-34, D1222-35, D1222-37, D1222-49, D1222-50, D1222-51: a word near the right edge; a line that jumps
  as the lens passes a head; the caption missing in the 1920 near shot; the Warden's line bottom-right when he
  is off screen; one-word second rows; a passer's line far from its passer at 1920.
- D1222-32: people walk in front of letters after they land.
- CM1-D2, ZN1-D3: a glowing word, or a made word's card, fills the lens as it passes between the lens and Zip.
- LN1-D5: the wing mark for "cannot reach" is small and pale.

## Yours to change

`src/hud-world.ts`, `src/guide.ts`, the speech and word parts of `src/style.css`, `src/city/quiet-signs.ts`,
and where the made words and letters are drawn (`src/dream/`, `src/kit/letter-creature.ts`). The lens itself
is task CM2's: where the true cause is the lens, tell CM2's file and line in your report.

