# TASK SL1: old-story lines owned by nobody (25 December 2026)

## Done

From `_scratch_review/sup/story-lines-for-nobody-20261225.md`. Line endings unchanged per file; `npx tsc --noEmit` exit 0.

Changed text:
- `src/worlds/first-words-lexicon.ts`: the line at "mother" (the scarf is tied again). Not voiced.
- `src/worlds/first-words-cast-sheet.ts`: OldWoman voice direction, no longer frail. This changes a direction, no clip.
- `src/worlds/first-words-saying.ts`: `why` of the spare choice "again" now says not to choose it.
- `src/worlds/first-words-spire.ts`: header comment (listening tower; Mira goes by her own act).

HISTORICAL comment added as the first line:
- `src/worlds/first-words-` `lab`, `demo`, `opening`, `marks`, `stations`, `rules`, `misfires`, `gate`, `echo`, `flight`, `finds`, `loud` (`.ts`)
- `src/city/duel.ts`, `src/city/word-duel.ts`

## Not done, and why

- `first-words-lab.ts` `LAB_WHO` "simulated town": already reads "simulated world".
- `public/voice/lines.json`: generated list, skipped as instructed. No clip touched.

## Worth knowing

- Some marked files are still imported by code the first level uses: `opening.ts` (`ATTACK_TRADE` in `city/city.ts`, `MORNING_FOLK`
  in `people/town-people.ts`, `ARCH_REVEAL` in `main.ts`); `echo.ts` (the `WordSource` type in the dream words). The mark is about
  their story, not a sign they can be deleted. `city/belfry.ts` and `city/festival.ts` also import from `word-duel.ts`; not checked
  whether either runs in the first level.

## A note on the id (supervisor, 25 Dec 2026, about 16:31)

This job was started under the id LN1 by the supervisor's mistake: an earlier task (the play before the Warden, 22 Dec) owns that id. The marks in the code were renamed to (task SL1) the same hour and these notes moved here.
