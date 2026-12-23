# WL1: review for landing (24 December 2026)

**Verdict: land with notes.** The two look files can land alone now. The new "bigger" line is in `play-making.ts`, which can only land whole with QM1 and WK1. That line can grow a thing into Zip, a person or a wall. This is worth mending next round, but it breaks nothing else.

Paths start at `experiments/bellweather-arcade/`. By reading only; I started no program.

## What I read and looked at

- `report-round5.txt`, `TASK-WL1-NOTES.md`, last night's `review-WL1-r4.md`, `INDEX.txt`, both status lists (searched for WL1).
- The diffs of `way-dress.ts`, `court-paint.ts`, `play-making.ts`, `play-ctx.ts` (whole) and `play.ts` (to diff line 345, which holds every WL1 line).
- `play-place.ts` and `kit/thing-world.ts` whole; the parts of `play.ts`, `play-making.ts`, `way-dress.ts` and `court-paint.ts` round the changes; PL1's note on the gravestone.
- The two new sheets: `third-last-stand.jpg`, `third-last-gate-shore.jpg`.

## The two look files

- `src/city/way-dress.ts`: loses exactly three lines, the block in `courtLightPath` that kept only the strip's flat faces. Nothing else goes. No line is added.
- `src/city/court-paint.ts`: loses exactly three lines, one comment and the two lines that recoloured the small shore trees. Nothing else goes. WL1's committed foam line (570) stays.
- No name used by the remaining code was defined in the removed lines. Neither diff is a line-ending change.

## The new line: `src/city/play-making.ts:233`

What it does: "bigger" tries sizes from large to small. If the best place it kept scores 6 or more, the thing stays where it stands and becomes 1.35 times its size. For a thing that stands, this ends the "sent away out of sight" case whenever the score is that bad.

Can it grow into something? **Yes, into all three.** The 1.35 size is never tested at the place where the thing stands.

- **Zip.** Every other place is at least half the thing's width plus 1.1 m from him. This one has no such check. Made things do not push him: I found no such code in `play.ts` or `kit/thing-world.ts`. Say "house", walk up to its wall, say "bigger" where no place is fair: the wall passes over him. Without walking, a thing more than about 2 m in half width reaches his body from the nearest allowed distance. Saying it twice needs only about 1.3 m.
- **A person.** The clear distance when a thing is made is its half width plus .45 m, and that is a cost, not a ban. A thing of about .8 m half width or more can reach somebody standing at that distance.
- **A wall or a bed.** The ground test when a thing is made looks at most 1.6 m out and only adds .5 a side. Growing asks nothing.

It also does not ask older made things to make way, and there is no upper limit if "bigger" is said again and again.

## Files

| File | Stage | Why |
|---|---|---|
| `src/city/way-dress.ts` | whole | only the three lines out |
| `src/city/court-paint.ts` | whole | only the three lines out |
| `TASK-WL1-NOTES.md` | whole | WL1's notes |
| `quality/wl1/third-last-stand.jpg`, `third-last-gate-shore.jpg` | whole | WL1's new sheets; the status lists do not cover this folder, so I could not see whether git already has them |
| `src/city/play-making.ts` | whole, with QM1 and WK1 | single lines carry both tasks' text |
| `src/city/play.ts`, `src/city/play-ctx.ts` | whole, with QM1, WK1, CM2 | shared, and some WL1 lines have no mark |

No new file in the status lists is WL1's. `join-place.ts` (JN1), `in1-wire.py` (IN1) and `qi1-wire.py` (QI1) only quote WL1.

### Hunks in `play-making.ts`

- WL1 only: none.
- Mixed: `@@ -5` (WL1's unmarked `Spot` import; QM1's `bodyOf`), `@@ -109` (WL1 and QM1/WK1 on the same lines), `@@ -148` (WL1; QM1's `twin`), `@@ -198` (WL1's loop; QM1's act lines), `@@ -231` (one line holds both).
- The other hunks are not WL1's.

### Hunks in `play.ts`

- WL1 only: `@@ -145` (needs WK1's `graveOf`), `@@ -172`, `@@ -546`.
- Mixed: `@@ -1` (line 4 also brings in QM1's `readFree`; `type Spot` has no WL1 mark), `@@ -78` (WL1's unmarked getters among QM1's), `@@ -635` (`placeLog` on a line shared with QM1 and CM2; the line had other tasks' text already).
- `@@ -219` only quotes a WL1 row. It is QM1's.

### `play-ctx.ts`

`@@ -6` and `@@ -70` are WL1's and carry no mark. The rest is QM1's and CM2's.

## Depends on

- The two look files: nothing.
- The play files: **WK1** (`graveOf`, only on its added line in `src/worlds/first-words-lexicon.ts`; `play.ts` line 4), **QM1** (shared lines; its `PLAY_TOWN.alive` and `pageLook`), **CM2** (if `play.ts` and `play-ctx.ts` go in whole).

## Defects

Fix next round:

1. `src/city/play-making.ts:233`: the in-place growth is not tested against Zip, people or walls, as above. A mend: score the spot at 1.35, and take less when he or somebody stands inside the grown width.
2. `src/city/play-place.ts:75` to `:84` (placing): "gravestone" as a first word is not readable at either size in `third-last-stand.jpg`. At 844 the picture begins at "a": "gr" is outside it, and the bowl covers "es". At 1920 I can read only "vest" and "ne", through the Gate's flowers. The report speaks only of the bowl and the flowers, not of the missing first letters. Known row QM1-D2; the new line does not touch the first making.
3. `src/city/play.ts:159` (`hidden`): the gate's piers are not asked, so a lantern made bigger past the gate at 844 stands mostly behind the left pier. Known row WL1-D5; the sheet shows it.

Small:

4. `src/city/play-making.ts:233`: places scoring 4 to 6 are still taken, and the thing still moves there. PL1's own proposal stayed put from 4 up. The gravestone's first making scored 5.64 in PL1's run, so a "bigger" in that band can still move it to a poor place.

Open looks, not made worse by this round: dashes in the paving at 844 (HA1-R25), grey-mauve undersides of the shore trees (LW1-D1), the house behind the woman in red (AS1-D4), the castle (WL1-R4).

## The sheets

- `third-last-stand.jpg`: flower and first house stand clear of the stream at both sizes, as the notes say; the 844 house's foot is cut. After "bigger" the gravestone is in neither picture. The later house is partly behind the woman in red, and the castle is a thin green upright mostly hidden. The dashes are there at 844. It bears out the notes, except for the missing letters above.
- `third-last-gate-shore.jpg`: past the gate the grown lantern is mostly behind the left pier at 844; at 1920 its lamp is whole beside the right pier. The far land's top edge is soft, and the small trees' undersides are grey-mauve. It bears out the notes.

## Standing points

No spoken line, story fact, button or graphics tier changed in this round. No key or address seen.

## What I could not verify

- The new line running: nobody has seen it.
- The type check; the worker reports it clean.
- The closed seal row (TS4's turn counts): I did not open that log.
- The real half widths of the gravestone and the house. The distances above come from the code's formulas.
- Whether the notes and sheets are already in git.
- The cause of the dashes.

## Second reader

By reading only. Paths start at `experiments/bellweather-arcade/`.

1. `src/city/play-making.ts:233`, growth in place is not tested: **holds.** The branch sets the old place and `was * 1.35`, with no question to `placeFor`, `outOf`, `folk`, `walkable` or `hid`. No play file makes a made thing solid to Zip, and `act` never calls `makeWay`. Nothing caps repeated use. By the formula the limit for a person is lower than the review says: the edge reaches a body (.28 m) standing at the allowed .45 m once the thing is about .5 m in half width.
2. `src/city/play-place.ts:75`, first letters cut off: **does not hold as located.** Line 75 weighs Zip's cover. The picture's edge is line 74, which already costs 30 per picture width, in the player's own view. The two "gravestone-made" stills are not that view: Zip faces the lens from the side, as in the other first makings, so it is the first making's own shot (`play.ts` frameShots). That shot is changed by CM2's lines in the held `play.ts` diff (the lens stays in the player's view, then makes one small move), so these stills probably do not show what the code to be landed does. The loss is real in the still, and row QM1-D2 stays open. Look again on the joined build before blaming the placing.
3. `src/city/play.ts:159`, the gate's piers are not asked: **holds, cause by reading.** `hidden` asks only `OA_BEDS` and `cameraSolids`. `court-place.ts:110` takes the old arch's solids out of `cameraSolids`, and I found no line in `src/city` that adds the new gate's. The sheet shows the lantern mostly behind the left pier at 844x390.
4. `src/city/play-making.ts:233`, scores 4 to 6 still move the thing: **holds (nit).** Below 6 the branch takes `kept.p`. PL1's proposal (TASK-PL1-NOTES.md:81) stayed from 4 up.

## Staging risks

- `src/city/way-dress.ts`: 0 added, 3 removed, one block. Nothing else goes. No remaining line uses its names. Not a line-ending change. Lands alone.
- `src/city/court-paint.ts`: 0 added, 3 removed (one comment, two code lines). Nothing else goes. `mat` and `name` are still used and defined. Not a line-ending change. Lands alone.
- `src/city/play-making.ts`, `src/city/play.ts`, `src/city/play-ctx.ts`: most added lines are QM1's, WK1's and CM2's, some on the same line as WL1's. Not line-ending changes. Must wait for the held play batch and go in whole with it.
- `TASK-WL1-NOTES.md`: WL1's only. It has no diff on disk, so I could not see which lines are new.
- The two sheets: WL1's pictures. No secret or address seen in them.

## Missed

- `src/city/play-making.ts:118` passes `still: true` to `letterCreature`. That option exists only on WK1's added line in `src/kit/letter-creature.ts:13`. The play files therefore need that WK1 file too, not only `first-words-lexicon.ts`.
- `src/city/play-making.ts:233`: growth in place does not ask whether the thing is in the picture at all. Make a house, walk on until it is behind the lens, say "bigger" where every place scores 6 or more: it grows unseen. The old line brought it to the best place in view. A thing already cut by the picture's edge is cut more. Next round, with defect 1.
- `src/city/play-making.ts:233`: the branch also takes things that fly or float; PL1's proposal left those out. A hanging thing grows about its own origin and its height is not worked out again, so what hangs below it comes 1.35 times as low. Small; not seen.

None of these holds the two look files.

**Final verdict: land with notes.** Land `way-dress.ts`, `court-paint.ts`, the notes and the two sheets now. Keep the three play files for the held play batch with WK1, QM1 and CM2.
