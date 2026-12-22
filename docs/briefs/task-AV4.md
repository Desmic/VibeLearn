# Task AV4 (Astra): every visual and audio oddity of the first level, in one pass

22 December 2026. Supervisor: Claude (who cannot watch video or hear audio; nor can any of its workers). Owner:
Desmic, 22 Dec: "of any visual or audio task use Astra now ... ask astra to flag all visual or audio oddities in
one pass so that the entire picture is clear". One chat. **Part A is the job: one complete list.** Part B (fixes)
starts only when the list is whole and saved. Make no git changes (the supervisor reviews and commits).

## Why one pass

Until now faults were found a few at a time by whoever happened to look, and nobody has the whole picture:
which are many small things and which are the few that break the spell. Desmic's bar: "We want to match the
quality of a AAA game"; "all things should feel as part of the game where you never leave immersion"; he will
play the whole level once it is whole. Your list decides what every worker does next. Flag everything you see
or hear that a player of a top game would notice as wrong, odd, cheap, unfinished or out of this world, however
small; rank it honestly. Do not leave a thing out because it is known: say it is still there.

## Read first (short)

Your own `experiments/bellweather-arcade/TASK-AV2-NOTES.md` and `TASK-AV3-NOTES.md`; `docs/DIRECTING.md`; the
entries of 22 December at the top of the dated list in `docs/STATE.md` (search "22 Dec"): the shots of the big
moments (CS2), the lake and the wall of water (WT2), a dropped word that stays readable (SW2), the motion made
from words on Mira (MV3), Mira's walk mended.

## The build

`main` at `637b8e7` or later. Build your own copy once (`bash tools/probes/mv3-build.sh av4a` shows the
pattern: a copy under `_scratch_review/<task>/game-<label>`; write your own `av4-build.sh` to
`_scratch_review/av4/`) and audit that one copy, so the list describes one build. Name the copy and the commit at
the top of the list.

**A known blocker, being mended by a worker (task FX1) while you start:** after the loss, when he says "bell"
at the bell frame, he may never move again (`_scratch_review/mv3/l6.log`). Audit everything up to there first
(film, hand-over, the play in the court, the Warden's scene, the loss, the letter blocks, the page). Then read
`experiments/bellweather-arcade/TASK-FX1-NOTES.md`: if it says the level runs whole again, build a second copy
(`av4b`) and audit the rest there (the dark way, the door, the gap, the pool's three locks, the seal's three
exchanges, the Gate, the lab), naming the copy against each finding. If FX1 is not done when you get there, use
`&run=gate` for the Gate and lab, your AV2 route for what it reaches, and say plainly which stretch you could
not see.

## Part A: the pass

**How to look and listen.** Chrome on the RTX, High, landscape, speakers muted (capture the game's own audio
with voices on, as in AV2; no system volume changes). Two sizes: **1920x1080** and **844x390**. Record one whole
natural play of the level at each size, picture and sound, then go through each recording from start to end.
Where something moves (a walk, a cut, water, cloth, a face, a word landing), step through that stretch frame by
frame at the game's full rate as in AV3; a sheet at one-second steps is not evidence of motion. Listen to the
whole of one recording continuously, not excerpts. Spend your usage on going through the level once, completely,
not on repeating runs: record once per size, then look. If your usage will not cover both sizes whole, do
1920x1080 whole and the phone size at the moments where type, framing and small things matter, and say so.

**What counts.** Anything in these kinds:

- *Picture*: flicker, crawl or shimmer on edges; banding; popping in; holes, seams, stretched or missing
  texture; things through each other; floating or sunk things; shadows that swim or are missing; a light or
  glow that burns out or reads as a pasted disc; colour that falls out of the painting's palette; anything that
  looks like the old toy game or like a web page; anything that does not belong in a floating city of the year
  4000.
- *People and Zip*: feet sliding; a pop between clips; frozen or looping people; hands through bodies or cloth;
  eyes that do not look where the thought is; faces that say the wrong feeling; mouths; hair; anyone gliding.
- *Camera and cuts*: the lens inside a thing; the subject cut by the frame or hidden; a cut that jumps sides
  or lands on nothing; a hold too short to read or too long; a jerk when control returns.
- *Type and speech in the world*: a line hidden, clipped, overlapping, too small, too large, drawn twice, on the
  wrong speaker, or reading as a card; letters of a dropped word hidden or cut.
- *Timing*: a hitch or dropped frames (name the time and how long); a wait where nothing happens; things
  out of step with each other (a word and its sound, a mouth and its voice, a cut and its line).
- *Sound*: a click, pop, drop-out or stutter; a sound with no source or a source with no sound; a level that
  jumps; anything harsh, electronic or toy-like in a painted world; music that fights speech; silence that is
  an accident; a voice that does not fit its speaker; a line with no voice where the others have one.

**Particular questions** (answer each in the list or in a short section after it; all need eyes or ears):

1. Mira's "They're mine! Take me, and leave theirs." (`&run=warden`), three versions at true speed with her
   voice: the default game (her walk was mended on 22 Dec), `?mine=library`, and `?mine=meshy` (motion made
   from words; sheets in `quality/mv3/`). Which acts the line? For the one you choose: what exactly is wrong
   frame by frame (the hand that should rest on her chest, the offered open hand, a three-second frozen hold,
   the rear ankle about 5 cm high), and does the scene's camera show it at all?
2. The wall of water and the lake (WT2): does the wall fall at a believable speed and weight; does the foam at
   its foot move; does the lake read as water at a glance; the mist's edge; the channel's colour against the
   lake's.
3. A dropped word (say "bridge", "lantern", "garden", "dolphin" after the loss): do the blocks land with weight;
   is the word readable the moment it lies; does the streamer drawing aside read as wind or as a glitch; is
   there a hitch as the word falls (a worker measured 10 to 51 ms once per word).
4. The shots of the big moments (CS2): speech returning at the door, the first thing made, the Gate, the wait
   to white for a player who says nothing. Does each cut land; is his body already turned when a shot opens?
5. Zip's faces at the Warden's scene: `dread` at her refusal, `loss` when she falls. Do they read?
6. Voices: every spoken line against its speaker and its mouth; the six clips re-encoded on 21 Dec; which lines
   are silent (list them by moment); the low clicks you heard near 497 s and 509 s in AV2's mix.
7. Still there or gone: the seal's dark triangle at 1920x1080; the white core at film 51 s; the dark-purple slab
   behind the bell frame from the Warden's scene on; the red patch at the bottom left of the first view;
   banding on the sett rows; the Gate isle against the court (is it the same world?); the pause screen.

**The list.** One file, `experiments/bellweather-arcade/quality/av4/ODDITIES.md`, written as you go (save after
each stretch of the level, so a stop loses nothing). First line: the build copy, commit, sizes, what was
recorded. Then one table in the level's order, one row per oddity:

| id | where (stretch, time in the recording, size) | kind | what is seen or heard | weight | how sure | evidence | likely cause | whose |

- *weight*: **breaks the spell** (a player would stop and frown), **noticed** (seen, forgiven once), **small**.
- *how sure*: seen frame by frame / seen in sampled frames / heard / measured / suspected.
- *evidence*: a sheet or clip name under `quality/av4/` (sheets of consecutive frames for motion; a short
  `.wav` and its time for sound).
- *likely cause*: the file and, where you can find it quickly, the line or the data entry. Do not spend long
  here in Part A: a good guess marked as a guess is enough.
- *whose*: sound (yours), look or camera data (yours), code logic (a worker), a model to remake, the owner's
  taste.

End the file with: the ten rows that most break the spell, in order; what is good and must not be lost; every
stretch you could not see or hear and why. Be hard on it. Do not soften a row because the thing is new.

## Part B: fixes, only after the list is whole and saved

Work down your own list by weight, taking only rows that are sound, look or camera and that lie in your files:
your AV2 sound files (`src/film/film-sound.ts`, `src/kit/soundscape.ts`, `src/sfx.ts`,
`src/worlds/first-words-sound.ts`, `src/worlds/first-words-themes.ts`), `src/worlds/first-words-film.ts`,
`src/opening-film.ts`, `src/kit/inward-ring.ts`, `src/city/inward-place.ts`, `src/city/seal-place.ts`,
`src/worlds/first-words-water.ts` (the water's numbers), `src/worlds/first-words-court-acting.ts` (the people's
staging data). For each: the same moment before and after, and the row's id marked "fixed" with what you changed.

**Not yours while FX1 runs** (it will say in its notes when it is done): `src/city/play.ts`, `src/hud-world.ts`,
`src/first-run.ts`, `src/kit/air-letters.ts`, `src/court-scene.ts`, `src/story.ts`. Never yours: `src/main.ts`,
`src/people/**`, `src/zip/**`. For rows there, give the worker the exact time, frames and what right looks like.
Re-read a file immediately before each edit and change only your own lines.

## Rules (as before)

One game window at a time under the lock `E:/Projects/VibeLearn/_scratch_review/gamelock` (take it with `mkdir`,
release by moving it to `gamelock-done-<time>-av4`; never move a lock you did not take; workers share it, so
hold it only while a browser of yours is open and wait your turn when it is taken). Close every browser you
open. Chrome muted; no system volume changes. Landscape only. Nothing deleted; no git changes; no voice
generation; nothing uploaded to any outside service; no flow test, check suite or benchmark. Temporary files
under `E:/Projects/VibeLearn/_scratch_review/av4/`, never on drive C. Keep each file's line endings. If the game
says "The graphics didn't come back", stop: it is the machine's memory; close no program, write what you saw.
If a rule here cannot be met, stop and say so; do not work around it.

## Write

`experiments/bellweather-arcade/quality/av4/ODDITIES.md` (the list; sheets, clips and recordings beside it) and
`experiments/bellweather-arcade/TASK-AV4-NOTES.md` (how you recorded, what you changed in Part B file by file,
what you could not judge). `npx tsc --noEmit` must be clean and the game must build and start when you finish.
