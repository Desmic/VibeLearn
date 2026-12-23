# DU1: review for landing (24 December 2026)

**Verdict: land with notes.** The files are safe to commit because nothing in the game calls them. They are not a finished feature. What exists is the rules on paper and the drawing of the water. The round itself is not written, and nobody has seen the water in the game.

## Read and looked at
- `TASK-DU1-NOTES.md`, `docs/briefs/task-DU1.md`, `_scratch_review/du1/report-1.txt`, `_scratch_review/du1/types.log`.
- Whole: `src/city/seal-contest.ts`, `src/worlds/first-words-seal-contest.ts`, the five `tools/probes/du1-*` files, `quality/du1/table.txt`.
- Beside them: `src/city/seal-place.ts`, the seal's part of `src/worlds/first-words-inward.ts`, the diff of `play-guesses.ts`, `TASK-QI1-NOTES.md` (its DU1 lines).
- Sheets: `quality/jb1/walk-844-rest-seal-1.jpg` and `quality/jb1/walk-844-seal-1.jpg`.

## Files
No changed known file carries a DU1 line (INDEX.txt names it nowhere), so there are no hunks to sort and none are mixed.

| File (under experiments/bellweather-arcade unless it starts with docs/) | Reason |
|---|---|
| `src/city/seal-contest.ts` | New, wholly DU1. Imports only `three` and its own data file. Nothing imports it. |
| `src/worlds/first-words-seal-contest.ts` | New, wholly DU1. Imports nothing. |
| `tools/probes/du1-wire.py` | New tool. Refuses any folder outside `_scratch_review`. |
| `tools/probes/du1-types.mjs`, `du1-build.sh`, `du1-shapes.mjs`, `du1-table.mjs` | New tools. |
| `docs/briefs/task-DU1.md` | The brief. |
| `TASK-DU1-NOTES.md`, `quality/du1/table.txt` | Notes and the printed table. The status lists do not cover these two places, so check that git shows them as new. |

`tools/probes/jn1-build-split.sh` names DU1 in a comment only. It is JN1's.

## What it does
- **The tide is drawn, not played.** `buildSealContest` returns null without `?contest=1`. With it, it only draws a tide that a probe places by hand.
- **The rules match the table.** The kite wins against low and pull, the boat against low and high, the lily against high and pull, as the notes say.
- **The wire script's six places** each stand in the working files. The new line runs after `seal` exists and after `seal.ready` is set, so it does not read a value too early. The logged type check is clean (wire 0, tsc 0); I did not run it again.

## The special points
- **Where the seal's answers come from.** In DU1 they are data in `src/worlds`: the next shape from `TIDE.next`, the writing from `wroteOf`. In the duel now in the game they come from the seal's own next-word model trained on `SEAL.reads`. No code names an answer in either. One small exception to DU1's own claim is defect 4.
- **Is the player told the answer?** No. The `seen` and `why` texts are data and nothing shows them. One thing to judge when it is built: after three losses Mira's page "does what would help" (`OFFER`), which comes close to showing an answer.
- **Does a lost exchange take what he made?** In the rules, yes, for some things: "The tide takes the frog. And you." The word stays his and he can make it again. That is not built. The supervisor should decide whether losing the thing itself is allowed. The duel in the game today takes one of his words and lays it by him after a loss; that is not DU1's.
- **The three misfits with QI1.** They are written in DU1's own notes; QI1's notes only give the measurements. None is mended (defect 1).
- **A player who does nothing.** In the game as it stands he meets nothing of DU1; the present duel is unchanged. By the plan, the water would reach him after about 7.6 s, set him down on the paving and come again, without end, until he acts or walks off. Nothing is lost and nothing advances. This is not built.

## Defects
1. **Fix next round.** `src/city/seal-contest.ts` line 16 (`PLACE`), used at line 27. The water is up to 3.55 m wide each way and runs out to 6.3 m. QI1's stone ends 4.65 m from the seal's foot, where the water is still about 3.06 m wide each way and the bridge 1.1 m. With QI1's ground in and the tide out, water hangs in the air on both sides of the bridge and goes through the folds' lips (about 2.8 m from the middle). The third misfit, the wave's blue against the wall of water, is also untouched.
2. **Fix next round.** `src/city/seal-contest.ts` lines 88 to 90. With the wire script run and `?contest=1`, `done` becomes true only through the probe's `skip()`. A player who walks to the seal meets a silent seal and a shut way for ever. The notes say so. Do not wire it into the checkout, or hand out that address, before the round exists.
3. **Fix next round.** `src/worlds/first-words-seal-contest.ts` line 52 (`setDown`). The place is 3.1 m from the paving's middle, inside its 3.5 m, so an idle player is swept again and again. The notes say both "the walk back" and "no walk back". Decide which when the clock is written.
4. **Nit.** `src/worlds/first-words-seal-contest.ts` line 64 (`NATURE`), against line 16. The header says a thing never wins by its name, but wading and opening are listed by word. A heron wins the low tide because of its name; an egret with the same card would lose. A property on the play's card would mend it.
5. **Nit.** `tools/probes/du1-table.mjs` lines 11 and 13. It reads JN1's built copy and two JN1 modules (`first-words-joins`, `read-row`). Without that copy it stops at its start. It is a tool only and blocks nothing.

## The sheets
- `quality/jb1/walk-844-rest-seal-1.jpg`: Zip in his ring before the pale disc, with "the", "you" and "the" on its face and the bands going out, then the way open. It shows the **present** duel. There is no water and nothing of DU1 in it, so it is no evidence for this task.
- `quality/jb1/walk-844-seal-1.jpg`: the same exchange in another run; again nothing of DU1.
- `quality/du1/shapes-844x390.jpg`, which the notes ask the supervisor to judge first, does not exist. The folder holds only `table.txt`.

## New facts and lines (for the owner's review; none is heard or seen yet)
- The seal's water mixes up letters: reed comes back as deer, leaf as flea, star as rats. What the seal has taken it can give back.
- Three new Warden lines: "The tide takes everything." / "The tide takes…" / "The tide takes… The tide."
- No voiced line was reworded.

## Not verified
- How the three shapes look, whether they can be told apart at 844x390, and whether the shaders compile on the RTX.
- The type check and the wire script: I read their log, I did not run them. `play.ts` is held work and may move, so run `du1-wire.py --check` again before use.
- Whether JB1's joined build had DU1 wired in. JB1's notes do not name it, and the sheet shows nothing of it.
- Seconds, sound, voices, cost in frame time, and whether the round is fun.
- The exact ground of QI1: the 4.65 m and 2.8 m are from DU1's notes.

No secret was found in the files read.

## Second reader

DU1, the seal answers back. By reading only: nothing was run.

1. **Water does not fit QI1's ground** (`src/city/seal-contest.ts` 16, used at 27). **Holds.** I checked QI1's own data, not only DU1's notes. `first-words-quiet-isles.ts` line 70 ends the stone 1.8 m south of the middle (z -42.5), which is 4.65 m from the seal's foot. The water there is still 3.06 m wide each way and runs on to 6.3 m (it narrows to about 1.14 m only at the very end). The fold lips come in to 2.8 m (line 75: r 3.3 less .5). The wave's colours (line 36) are unchanged.
2. **Wired with `?contest=1`, the seal waits for ever** (`src/city/seal-contest.ts` 88 to 90). **Holds.** Only `skip()` sets `done`. `seal-place.ts` 188 starts the duel only when `ready()` is true, and only a won duel opens the way. It cannot happen in the checkout, because nothing imports the file.
3. **The set-down place** (`src/worlds/first-words-seal-contest.ts` 52). **Holds, as a fault in the plan only.** (2.5, -41.2) is 3.1 m from the middle, inside the 3.5 m circle, and the water's reach ends at z -40.85, past it. The notes say "the walk back" (line 21) and "no walk back" (line 28). With QI1's ground the same place is on the bridge, 1.3 m off the stone, so "on the paving" must be defined when the clock is written.
4. **`NATURE` goes by word** (`src/worlds/first-words-seal-contest.ts` 64, read at 135). **Holds, nit.** It contradicts lines 16 and 62. The heron wins the low tide by the `wades` entry; the same card without it falls to `above` and loses, as the bird does in the table. It is data in `src/worlds`, not code naming an answer.
5. **The table tool needs JN1's built copy** (`tools/probes/du1-table.mjs` 11 and 13). **Holds, nit.** Its default root is `_scratch_review/jn1/game-a/out`, and it loads `first-words-joins` and `read-row` from there. A tool only; nothing in `src` depends on it.

## Staging risks

- No known file is changed by DU1, so there are no diffs to sort and no line-ending change.
- `seal-contest.ts` imports `three` and its own data file; the data file imports nothing. The two must be staged together. No dependence on another unlanded task.
- `du1-shapes.mjs` uses `openGame` and `takeLock` from `lib/player.mjs`. Both are in the committed text; the uncommitted lines there are the supervisor's and are not needed.
- `du1-wire.py`: its six places are in the committed text of `play-guesses.ts` and `play.ts` (no diff line touches them). `contest` is made after `seal` and `seal.ready`, so no value is read too early.
- `TASK-DU1-NOTES.md` and `quality/du1/table.txt` are outside the status lists. Stage them by name and check that git shows them as new.
- `du1-types.mjs`, `du1-build.sh`, `du1-shapes.mjs` and the brief: read, nothing of another task in them.

## Missed

- **A lost tide takes the thing the player made** (`src/worlds/first-words-seal-contest.ts` 81, 88 to 90, 99, 104, 105, 112, 113, 120, 121: `him: false, it: false`). Make a frog against the low tide: "The tide takes the frog. And you." The special point says a lost exchange must take nothing he made. The first reviewer raised it in the text but not as a defect. Not built, so it does not hold the landing; settle it before the round is written.

## Final verdict

**Land with notes.** Nothing calls the two new source files and they compile on their own by reading (the worker's log says tsc 0). Keep it out of the checkout's wiring until the round exists.

Not verified: how the water looks, whether its shaders compile, and the type check itself. The JB1 sheet shows only the present duel.
