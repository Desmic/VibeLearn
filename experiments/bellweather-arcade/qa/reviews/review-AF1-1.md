# AF1: review for landing (24 December 2026)

**Verdict: land with notes.** What lands is safe because nothing in the game calls it yet: no file under `src/` imports the four new files, and the additions to the Warden's figure turn every joint by zero until `go`, `hand` or `ringLight` is called. The player sees no change from this commit. The defects below must be mended before or while the wire goes into the source.

Judged by reading only. Nothing was built, type-checked, run or watched.

## What I read

- `TASK-AF1-NOTES.md`, `docs/briefs/task-AF1.md`, `_scratch_review/af1/report-1.txt`, `docs/THE-STORY.md`.
- Whole: the diffs of `warden-figure.ts` and `zip-expressions.ts`; the four new files under `src/`; the four `af1-` probes.
- For the names AF1 leans on: `trap-place.ts`, `run/warden.ts`, `kit/marks.ts`, `kit/word-kind.ts`, parts of `first-run.ts`, `play.ts`, `pieces-place.ts`, `sfx.ts`, `clip-library.ts`, `zip-v3.ts`, `zip-motion.ts`, and the diffs of those that have one.
- One evidence sheet: `quality/af1/first-look-scene-1920x1080.jpg` (an old build: the old web, before four mends).

## Files

Paths from `experiments/bellweather-arcade/`.

| File | Stage | Reason |
| --- | --- | --- |
| `src/warden-figure.ts` | whole | All five hunks (@@ -54, -148, -155, -194, -224) are AF1's; every added line is marked; no mixed hunk. No line-ending noise. |
| `src/worlds/first-words-aftermath.ts` | whole | New, AF1's. Data only. `VOICE_LINES` is empty. |
| `src/run/warden-leaves.ts` | whole | New, AF1's. Imported by nothing yet. |
| `src/city/page-kept.ts` | whole | New, AF1's. Imported by nothing yet. |
| `src/city/shell-says-no.ts` | whole | New, AF1's. Imported by nothing yet. |
| `tools/probes/af1-build.sh`, `af1-look.mjs`, `af1-sheet.py`, `af1-wire.py` | whole | New, AF1's tools. The wire refuses to write outside `_scratch_review`. |

Keep out of AF1's commit:

- `src/zip/zip-expressions.ts`: its one hunk (@@ -63,6 +63,8) is ZM1's. "AF1" is only named in ZM1's comment ("task ZM1, for AF1"). It lands with ZM1.
- `docs/briefs/task-AF1.md`: shown as changed, but no diff was prepared, so I do not know what changed or by whom.

`TASK-AF1-NOTES.md` and `quality/af1/` are outside the status lists I was given; I cannot say whether git knows them.

## What the commit will hold

Every import exists in committed text: `useClipFiles` and its `mixamoStory` file, `markSprite` and the marks `few`, `short`, `silent`, `meets`, `sfx.seamPress`, `sfx.seamBack`, `RowThing`. None of them appears only on another task's added line. So AF1 needs no other task in order to compile.

Once wired it needs TS4: `leave()` calls `trap.close(lead, from)`, and both arguments are TS4's unlanded lines in `trap-place.ts`. With the committed `close()` the shell would close by itself, not behind his hand.

## Does it do what the notes claim

As far as reading tells, yes: the reach, the old man's hand, the going, the shell led by his progress, the page kept, and the shell's answer are all there. The wiring is only in `af1-wire.py`. I compared its texts for `run/warden.ts`, `trap-place.ts`, `first-words-run-warden.ts` and `zip-expressions.ts` with the working copy by eye and saw them there. I did not check its texts for `first-words-run-early.ts`, `court-scene.ts` and `hud-world.ts`.

## Defects

None blocks landing: none can happen until the files are wired.

1. **Fix next round. `src/run/warden-leaves.ts` line 80 with `src/worlds/first-words-aftermath.ts` line 63.** The Warden is still faintly there when the player has control again. His fade starts at 6.1 s of an 8.0 s shot, at .9 per second, so about 18% of him is left at `free`. The wired step sets `root.visible = false`, but `warden-figure.ts` line 251 sets it true again on the next frame while the fade is over .01, and `first-run.ts` line 334 ticks him in every phase. He then stands frozen over the lake for about 3 s. (The committed scene has the same fault, far smaller: about 3% left.)
2. **Fix next round. `src/city/page-kept.ts` lines 44 and 76 to 78.** If his bones are not found (no `Scarf` bone under `Hips` within 3 m, for example his model is not loaded), `take()` returns false every time and the stage never leaves `wait`. His look is then pinned to the ground page every frame and the `page` hold on his own reactions is never let go.
3. **Fix next round. `src/city/page-kept.ts` lines 73 and 74.** A game loaded after the page was read starts with the page state `read` and `where` at `none`. Only the state `ground` moves it on, so the page is never on him. AF1's report names this for SV1; it is still open.
4. **Nit. `src/warden-figure.ts` line 245.** `if (goingTo === 0 && going < 1e-3) going = 0` is true for every negative value. `warden-leaves.ts` line 60 calls `go(-.35)` (he draws back), and `end()` calls `go(0)`: the lean and the hem jump to rest in one frame. While defect 1 stands, that jump can be seen. It wants `Math.abs(going)`. The comment also promises 0 to 1 only.
5. **Nit. `src/city/page-kept.ts` line 63.** If a loose page lifts in the first .55 s of his look at the page, the stage goes to `idle` without calling `letGo`, and the next look overwrites it: that hold is never released.
6. **Nit. `src/city/shell-says-no.ts` line 29.** A thing given back a step gets a new `home` but keeps its old `place`. The play's placing reads `place` first (`play.ts` line 178), so new things keep clear of the spot it left and not of where it stands. TS4's own `bear()` sets both.
7. **Nit. `tools/probes/af1-wire.py` line 77.** It adds an expression `call`, while ZM1 has already made `gape` for the same moment. With both in there are two faces for one use. Use `gape` in `warden-leaves.ts` line 49 and drop the wire's row, or agree with ZM1.

## The story and the standing points

- Nothing contradicts `docs/THE-STORY.md`. He closes the shell himself and leaves one place thin, which is the opening he leaves on purpose. He says nothing about it, and no line explains it.
- The player loses nothing without their own input: the page is taken only after the player has walked onto it and it is read, and it stays on him. A wrong thing at the shell is moved .85 m back, not removed.
- No words, counts, cards or buttons. No kit file is touched. Data is in `src/worlds`.
- No spoken line is new or reworded.
- **For the owner:** the brief keeps the Warden's way out for Desmic if it changes where he and Mira are seen to have gone. The notes say the supervisor chose the lake on 23 December, 23:47. It is one value, `AFTERMATH.exit`.
- After wiring, the scene is 6.6 s longer before the player has control (62.6 to 69.2 s).
- After wiring, the line "Her page. All this time." as the shell opens no longer fits a page he already carries (AF1's own note, for TS4).

## Not verified

- Types, the build, and any run. The notes say the wired split copy type-checks; it was never built or started in that form.
- The scene with TS4's arcs, at 844x390 on the RTX, and the four late mends (north framing, the old man's lens, the page's glare and mirrored writing, the second kneel): not seen by AF1 either.
- True speed, sound, and whether the longer scene feels long.
- That the shell still opens to a running thing, three birds, or a tall floating thing with AF1 wired; only the bell was tried. A flower at the thin place, a loose page lifting, and taking the page while walking were not tried.
- That `KneelDown`, `KneelUp`, `KneelIdle` and `ReachOut` are in the clip files (the report says he was seen kneeling and reaching).

No secret was found.

# AF1: second reader (24 December 2026)

Judged by reading only. Nothing was built or run.

## Second reader

1. **Holds. `src/run/warden-leaves.ts` line 80.** From 6.1 s to 8.0 s at .9 per second leaves 18 % of him. At `free` the wire sets `root.visible = false`; `first-run.ts` line 334 ticks him in every phase, and `warden-figure.ts` line 251 turns him on again until the fade is under .01, about 3.2 s later. Only once wired.
2. **Holds, with one correction. `src/city/page-kept.ts` lines 76 to 79.** `take()` returns false while `body()` finds no bones. A player who walks on stays in `wait`; one who stands still goes to `kneel` and sticks there. It mends itself if his body appears within 3 m later. Unlikely in play.
3. **Holds. `src/city/page-kept.ts` lines 73 and 74.** SV1's `putBack` (`city/play-return.ts` lines 28 and 34, unlanded) sets the page to `ground` and then `read` in one call, so `tick` never sees `ground` and `where` stays `none`.
4. **Holds. `src/warden-figure.ts` line 245.** Any negative `going` is under 1e-3, so after `go(-.35)` a `go(0)` snaps. Seen only while defect 1 stands.
5. **Holds in the code, very hard to reach. `src/city/page-kept.ts` line 63.** `letGo` is not called there, and ZP1's `hold` gives each call its own symbol (`zip-notices.ts` line 193), so a lost release is lost for good. But a page lifts only when he comes within 1.4 m of it, and a walking Zip ends the look by line 83 first. Nit is right.
6. **Holds. `src/city/shell-says-no.ts` line 29.** It sets `home` and `slide`, not `place`; `play.ts` line 178 reads `slide.to`, then `place`. Once the slide is over the old place is used. Ground things are not pulled back to it (`play.ts` line 228 skips them), so only the placing of new things is wrong.
7. **Holds. `tools/probes/af1-wire.py` line 77.** ZM1's `gape` is in `zip-expressions.ts` line 10 of its hunk; `warden-leaves.ts` line 49 asks for `call`.

## Staging risks

- `src/warden-figure.ts`: none found. Five hunks, all AF1's, no line-ending noise. With `go`, `hand` and `ringLight` never called every added turn is by zero, so `story.ts` and the scene are unchanged.
- The four new files under `src/`: none found. Every import is in committed text (`useClipFiles`, `mixamoStory`, `markSprite`, `meets`, `seamPress`, `seamBack`, `RowThing`). No file imports them. `close(lead, from)` is typed by AF1's own interface, so it compiles without TS4.
- `tools/probes/af1-wire.py`: a tool only. Run on a joined copy, it edits files of TS4, SB3, CT1, PB1 and ZM1.
- `tools/probes/af1-look.mjs`: what it uses from `lib/player.mjs` is not on that file's added lines.
- `src/zip/zip-expressions.ts`: rightly kept out; its hunk is ZM1's.

## Missed

- `src/worlds/first-words-aftermath.ts` line 31 against `src/worlds/first-words-play-problems.ts` line 18: he now leaves south over the lake, but the gardener still says "It went dark when he passed", about the dark way north. The brief names this line as the reason for a north exit. Settle it with the exit, before the wire. Not a reason to hold.
- `src/run/resume.ts` lines 21 and 22 (SV1, unlanded) ask AF1 for `sceneLeaves` and `passScene`. AF1 has neither. They are optional calls, so nothing breaks; a loaded game lacks them.
- The wire's texts the first reader could not check (`first-words-run-early.ts` line 18, `court-scene.ts` lines 217, 246, 247, `hud-world.ts` line 153) are in today's working files. Compared by eye.
- `KneelDown`, `KneelUp`, `KneelIdle` and `ReachOut` are in `public/characters/mixamo-story.json`, which is not in the changed list.

The story: nothing contradicts `docs/THE-STORY.md`. He shuts the shell himself and leaves one place thin, without a word. The player loses nothing without their own step.

**Final verdict: land with notes.** Defects 1 and 3 and the gardener's line are to be settled before the wire goes into the source.
