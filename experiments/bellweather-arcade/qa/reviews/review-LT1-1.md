# LT1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing blocks it. In the checkout nothing calls the plan, so today's game keeps today's light until `lt1-wire.py`'s lines for main.ts and painted.ts go in. The light itself is not judged finished: see "Seen in the joined build".

Judged by reading only. No program was started.

## What I read and looked at

- Notes, brief, report-1.txt; `src/kit/light-plan.ts` and `src/worlds/first-words-light-plan.ts` whole; both diffs; all seven `lt1-*` probes; `tq1-wire.py` and `fg1-wire.py` where they meet LT1.
- Around it: `sky-mood.ts`, `painted.ts` (style texture, court shade), `main.ts` (tickMood), `opening-film.ts`, `first-run.ts`, `run/resume.ts`, the scene's steps, the moods.
- Pictures: the four sheets in `quality/lt1/`, and seven sheets in `quality/jb1/` (joined build b-0d357857aa24, 844x390).

## Files

| File | Stage | Why |
|---|---|---|
| src/kit/light-plan.ts | whole, new | LT1's. Imports three only. Names no person or place of this game: the kit rule is kept |
| src/worlds/first-words-light-plan.ts | whole, new | LT1's data. Uses `LightNow`, `LightScene` (own file), `FILM.shots` and `FIRST_RUN.steps`, both in files with no unlanded change. `come` and `drain` exist as step names (first-words-run-warden.ts:76 and :87) |
| src/kit/sky-mood.ts | whole | hunks @@ -179, @@ -189, @@ -218, all LT1's. With no plan laid it does nothing |
| src/city/court-place.ts | whole | one hunk @@ -81, LT1's. Without the plan `wallLight` is missing and counts as 1: the wall is as before |
| tools/probes/lt1-build.sh, lt1-colour.py, lt1-grey.py, lt1-look.mjs, lt1-plan.mjs, lt1-tree.mjs, lt1-wire.py | whole, new | tools only |
| docs/briefs/task-LT1.md, TASK-LT1-NOTES.md, quality/lt1/*.jpg (4) | whole | papers and sheets |

No hunk mixes tasks. No line-ending trouble in the two diffs. No secret found. No spoken line, no new sound or model.

**Needs for compiling: none.** `lt1-tree.mjs` (a tool) imports PT1's `painted-foliage.ts` and `first-words-foliage.ts`, which are not landed; it cannot run until they are.

## Does it do what the notes say?

As far as reading can tell, yes: values are laid on the finished blend, in place, under a forced mood; no clock; `light=0` turns it off; every tier gets the same numbers, and there is no step-down. The joined build held the same LT1 text and started and played.

The wire script reads nothing before it is made: `zip` is made at main.ts:294, long before the plan's line (after 905), and `styleTex.clone` is set after `styleTex` exists. It writes only into a copy, and nothing if one place is missing.

## Defects

1. **fix-next-round. src/kit/light-plan.ts:82 (and the promise at :9). A resumed game does not find its light at once.** "First" means the first frame asked, and that frame comes while the run's phase is still `off` (`lightNow` answers null, the plan settles on "the place's own mood"). Continue at the pool then counts as a change: the light takes 7 s and the sun 9 s to go from the old morning (sun 114 degrees round) to the pool's (83). The same for `pf3=inward`. The probe's check (lt1-plan.mjs:39) passes because it makes a new plan with the run already going. Mend: treat the first answer that is not null as the first, or let a resume ask for an instant change. Only matters once wired.
2. **fix-next-round. src/main.ts:967 with lt1-wire.py. A cut of the sun can keep the old shadows.** The sun jumps in one frame (`turn: 0` at `come`, `drain`, the film's last cut). If the shadow map was redrawn less than .5 s before, that turn is forgotten and the old shadows stay until he has moved 8 m or the sun turns again. FG1's wire holds the mend (`sunTurned`). LT1's main.ts lines must not go in without it.
3. **fix-next-round. src/worlds/first-words-light-plan.ts:21 to :25. The Warden's scene is not what the plan writes.** The data says "dark: nothing deep". In the joined build (walk-844-rest-1.jpg, pictures 2, 3, 11, 12) the court while he stands there is deep violet, nearly ink, under a pale sky. Whether the light, the new tree or the new ground does it cannot be told by reading.
4. **nit. tools/probes/lt1-grey.py:114.** The plan table's printed title says "court and pool tried in the game". By LT1's own notes they were not. The next table made would carry a false sentence.
5. **nit. quality/lt1/plan-table.jpg is out of date** (morning sun 46 round, 30 up, 4.2; the data now has 42, 27, 4.7). The notes say so; the sheet does not.
6. **nit. src/worlds/first-words-light-plan.ts:6. "Never back" is not true for a player who walks back.** From the pool to the court the sun turns from 83 back to 74 degrees over 9 s.

## For the wiring

- Order on a copy: `lt1-wire.py`, then `tq1-wire.py cloud` (else GP1's ground wipes the cloud's shade), then `tq1-wire.py crown` with the great tree. If `crown` goes first, LT1's script no longer finds its place in painted.ts and writes nothing at all.
- FG1's lines with or before it (defect 2).
- QI1 also paints leaf shade on the pool's near bank (centre 1.4, -26.3, radius 3, takes .82). LT1's cloud (.9) reaches to about z -25.7. Where both fall, the bank may go too dark. Look once both are in.

## The sheets

- `paper-court.jpg`: the old court, the same still painted over by hand, and painting 34, with grey copies. It bears out the intent (bottom third 69 down to 35, painting 36), not a result.
- `paper-pool.jpg`: the same for the pool (57 down to 31). Intent only.
- `today-in-grey.jpg`: seven small stills of the level before the plan. Bears out that most were bright all over and the dark of the way was nearly unreadable.
- `plan-table.jpg`: ten scenes with sun, sky, shade and numbers. Step one's numbers, not today's data.

## Seen in the joined build (JB1's sheets, not LT1's)

LT1's notes say nothing of the plan has been seen in the game. That was true when written. JB1's walk at 844x390 has it in:

- Morning (walk-844-film-1.jpg): dark violet near ground, bright wall and sky, sunlight in patches. Much nearer painting 34's order. The shade is strongly violet and in places close to ink, more than the painting's blue.
- GP1's worry about the scarf: at this size it reads clear orange against the ground in the morning. His body is often lit up by his own glow there, so his back in plain shade is hard to judge. Not settled.
- After the loss: the colour is thinner and the sky pale. Bears out the plan.
- Pool (walk-844-rest-2.jpg, pictures 37 to 40): the near bank is still mostly sunny peach, dark only at the lower left. The dark foreground the plan wants is not there yet. QI1 was not in that build.

## Not verified

- That it compiles against the committed text alone: read, not run. (The notes give a clean type check for the first round, and JB1's build had 0 type errors.)
- Anything at 1920x1080, on Medium or Low, in motion, or for speed.
- The join from film to play; faces with the sun behind them; the plan's seal and voice scenes. The gate scene was seen in two small pictures only.
- The table of sun and shade under PT1's tree, and the 19 checks: LT1's word.
- Whether the joined build's tree and ground are the ones that will land.

## Second reader

Task LT1, 24 December 2026. By reading only; no program was started.

1. **Holds** (kit/light-plan.ts:82, a resumed game drifts into its light). `first` is `cur < 0`. The first asked frame sets `cur` to 0 when `lightNow` answers null, which it does while the run's phase is `off`. Continue sets the phase to `after` in one step (run/resume.ts:39), so the pool's 7 s and 9 s then run. It needs at least one drawn frame before `run.start`; behind a title that is so. I read this, I did not time it. A new morning is not hit (`secs: 0`), and neither is the hand-over from the film: the run starts in the same call that ends the film (story.ts:2053, opening-film.ts:229).
2. **Holds** (lt1-wire.py:12 with main.ts:967, old shadows after a cut). `turned` is true for one frame only, and nothing remembers it when the last redraw was under .5 s ago. fg1-wire.py:41-42 has the mend. Not in today's game, only once wired.
3. **Holds as something seen, cause unknown** (first-words-light-plan.ts:25). In quality/jb1/walk-844-rest-1.jpg, pictures 2, 3, 11 and 12, the court is deep violet to ink under a pale sky. The data says "nothing deep".
4. **Holds** (lt1-grey.py:114). The printed title says "court and pool tried in the game"; the notes say nothing was. The sheet on disk still has the older, true title.
5. **Holds** (quality/lt1/plan-table.jpg). Sheet: morning 46 round, 30 up, 4.2; pool sun 2.3. Data: 42, 27, 4.7; pool 3.4. The notes say it is old.
6. **Holds, nit** (first-words-light-plan.ts:6). Scenes after the loss are chosen by where he stands, so walking back turns the sun back. lt1-plan.mjs:20 checks only the order of the list.

## Staging risks

- src/kit/sky-mood.ts: +4 -0, all LT1's (the one unmarked line is the body of `lay`). No other task, no line-ending change.
- src/city/court-place.ts: +1 -1, LT1's. Same. Seven tasks want lines in this file: stage it only while its diff is still this one line.
- src/kit/light-plan.ts: imports three only; names no person or place of the game.
- src/worlds/first-words-light-plan.ts: imports `FILM.shots` and `FIRST_RUN.steps`, both in files with no change waiting. Nothing needed from an unlanded task.
- tools/probes/lt1-tree.mjs: a tool; cannot run until PT1's painted-foliage.ts and first-words-foliage.ts land. It is outside the type check (tsconfig takes src only).
- tools/probes/lt1-wire.py: reads nothing before it is made. Order on a copy: lt1, then tq1 `cloud`, then tq1 `crown`; FG1's lines with it.

## Missed

- **For the next round, does not hold the landing. src/worlds/first-words-light-plan.ts:36 and :76-83: the light of the dark stays after the dark is solved.** The scene `dark` holds by ground alone (x -1.4 to 5, z -6.6 to -3.2), and `lightNow` never asks whether the dark is solved. The dark's own box (first-words-play-problems.ts:34: x -.6 to 4.2, z -6.3 to -3.4) keeps him out until it is solved. So he meets nearly all of this light only after "Light! The dark folds back.": the whole picture dims (fill .26 to .11, exposure .9 to .88) as he walks through the place he has just lit, and again each time he walks back. Read, not seen, and only once wired.
- Nit. TASK-LT1-NOTES.md:40 says nothing of the plan has been seen in the game. Since then the joined build's sheets (quality/jb1/) show it at 844x390.

Not verified: the type check against the committed text, 1920x1080, Medium and Low, speed, motion, and GP1's point about Zip's back and scarf in plain shade.

**Final verdict: land with notes. Nothing in the checkout calls the plan, so today's game keeps its light; defects 1, 2, 3 and the dark's light must be looked at before or with the wiring.**
