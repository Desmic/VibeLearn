# Task TG1: the title glitches through to the world, at the place the player left it

Written 25 December 2026, about 23:55, by the supervisor. Paths are from `experiments/bellweather-arcade/` unless they start with `docs/` or `_scratch_review/`. The swarm's shared rules: `docs/briefs/SWARM-20261223.md`; how to build, start and look: `docs/briefs/ENVIRONMENT.md`.

## Why
Desmic, 25 December, about 23:47: "I noticed that the main menu screen doesn't glitch so that it show world inside simulation inside like where the player left it, it was designed before and was working, also current glitch patter is good and should be kept". A minute later: "it can be optimized like keep a screenshot of it, so that we can make it feel like main menu is glitching to show world inside the simulation".

**What happened to it.** The title is the lab's monitor: two researchers run a simulated world, and Zip's world is what they are running. Until 23 December a glitch cut bands out of the title (`.title-screen.glitch` with `--glitch-mask` in `src/style.css`) and the live game behind showed through them. That day task UI1 turned this off for the lab title (`.title-screen:not(.over-world).glitch{mask-image:none}`) and made the monitor's own picture tear instead (`glitch()` and `.title-tear` in `src/title.ts`), to answer SB1-D5, a builder's own low row: "the title's glitch showed bands of the city" (with the pause mark in them, seconds before the film opens on that city). Task FZ1 added that nothing glitches while the page is still building (`early`). So an agent's row removed something Desmic designed. He likes how the glitch moves now; what is missing is the world in it.

## What to build (in this order; finish and see each part before the next)
1. **A picture of where the player left the world.** Taken from the game's own canvas, so that no card, pause mark or menu can be in it. Small: about 960 px wide, JPEG, well under 200 KB. Kept on the player's device beside the first level's save (`src/save.ts`, `LEVEL_KEYS`, task SV1; `TASK-SV1-NOTES.md` says when a save is written: at a new place, soon after a change in what he has, when the page is hidden or closed). Take it when the save is written and when the player leaves, never during the title, the lab or a film's black, and never as a cost on every frame. A WebGL canvas reads empty unless it is read straight after a drawn frame: read it there. "Start again" and a cleared save clear the picture. A save without a picture still loads; if storage refuses the picture the game goes on without it.
2. **The title's glitch shows it.** Keep today's glitch as it moves: its timing, its tears (how many, how thick, how far they slip), the strong one with the eyes looking out, its sound. In it the world shows through: bands of that one picture where the tears are, in register with each other (one picture seen through slits, not a new crop in each band). If it reads better, bring back the bands across the whole room as before 23 December, filled from the picture instead of the live game. It should feel as if the menu's picture slips for a blink and the simulation underneath shows. The strong glitch may hold a little more of it. This is a matter for your eye; show stills.
3. **A player with nothing saved sees the world too**: the run is there before they press Start. Use a picture of the place the film opens on: from the live canvas once the city can be played, if a clean frame of it is there (nothing of the interface in it: that was the real fault in SB1-D5), else one still shipped with the build, and say where it came from. (The supervisor's call; Desmic's to overrule.)
4. **A way to see it**: an address switch or a debug hook that fires a weak and a strong glitch on demand, so stills can be taken.

## Constraints
- Today's glitch pattern is kept (his words). With reduced motion there is no glitch, as today, and so no world. FZ1's rule stays: no glitch while the page is still building.
- The picture never leaves the player's device. No new button or card.
- `src/main.ts`, `src/style.css` and `src/save.ts` are shared: change only the lines you need and mark every changed line `(task TG1)`. `src/title.ts` and `src/title-first.ts` are yours for this task. ST3, ST4 and JB1 are working tonight in `src/city`, `src/run` and `tools/probes/feel-frames.mjs`: keep out of those.
- Keep each file's line endings. No git changes, no subagents, no outside services, nothing downloaded, no `npm install`.
- Landscape only. Look at 844x390 and at 1920x1080.

## Measure and report
- `npx tsc --noEmit` clean; one build in your one copy, `_scratch_review/tg1/game-a`; the game starts.
- On the RTX in a look slot (`VL_LOOK=1`, muted), at both sizes: (a) a profile with nothing saved: the title's glitches show the opening place; (b) play until a save is written (the notes of SV1 say where; a later start such as `title=0&run=gate` may get there fastest), reload: the title offers Continue and its glitches show the place that was left; (c) "Start again" clears the picture. Stills of a weak and a strong glitch at both sizes for (a) and (b), as JPEG sheets in `quality/tg1/`. Look at every one and say what you see.
- The picture's size in bytes. What taking it costs, if you can measure that with the game alone on the card (`tools/lock.mjs timing`); if not, say it was not measured. Never a number from a look run.
- Say plainly what is not verified: the glitch seen moving by a person, a real phone, Medium and Low.
- Notes in `TASK-TG1-NOTES.md` (done, next, what was seen), with the model you run as.

If a constraint cannot be met, stop and report instead of working around it. Put deviations, ideas and doubts under "Proposed changes" in your report; do not silently change the brief.

## Changed after the review (26 December, about 00:50)

- **The picture lives exactly as long as the save it belongs to.** This brief asked for "Start again" to clear the picture. Start does not clear the save (SV1-R1), so a player who pressed Start and left in the first moments came back to a Continue for the old place beside a glitch of the opening court. Now nothing is cleared at the press: a new run's first save replaces the picture, and a cleared save takes it along. Check (c) reads: with a save and its picture, press Start, leave during the film, come back: Continue offers the old place and the glitch shows the old place's picture.
- **In play a picture is taken at a new place, and otherwise at most every 120 seconds** (was 20): one capture costs about 10 ms on its frame, a missed frame. The picture taken on leaving is the one that matters.
- The review and its five rows: `experiments/bellweather-arcade/qa/reviews/review-TG1-1.md`.

