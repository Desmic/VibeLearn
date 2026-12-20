# Task FL1: the opening film (boards 1 to 5) and the lab's last shot, in the game's own engine

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md` in full (how a scene is written and judged here), `docs/OPENING-STORYBOARD.md` in full (draft 3:
the boards, what each must leave the viewer with, how it is made), `docs/THE-STORY.md` section 0,
`docs/FIRST-LEVEL-BUILD.md` rows 0 and 19 to 20, and `experiments/bellweather-arcade/TASK-SC2-NOTES.md` (how shots
are taken without the story's framing fighting them: the `raw` shots) and `TASK-SN1-NOTES.md` (the sound director
and what the sound can do).

## Why

Desmic: "It's like a really good movie"; the opening is to be animated; he reviews "only once we have a full
experience in form of first level". The level now runs from the player's first word to the lab's two lines, but it
starts cold at the pool and ends on a black card: the outside reviewer wrote "There is no monitor shot in this
ending". The film before the first word and the lab's shot after the last are missing.

Look first, with the Read tool: `authoring/concepts/out/50-opening-boards-2-5-chatgpt-20261220.png`,
`51-opening-boards-5-8-chatgpt-20261220.png`, painting 34 and 39 in the same folder (the town), and
`quality/wd1/run-t005-844x390.png` (how the court looks in the game today).

## What to build, in order; finish and watch each part before the next

1. **A film runner.** A small director of your own (`src/opening-film.ts`, data in
   `src/worlds/first-words-film.ts`): a list of shots with times, camera moves (raw: nothing else may move the lens
   while it runs), what acts, what sounds, what line shows; input is held; a tap after the first seconds skips to
   the hand-over. It starts with `?film=1` for now and exposes `window.__vlFilm` (`play()`, `skip()`, `onDone`);
   the supervisor will make it the default start once it is whole.
2. **Board 1, the lab.** Black, a small room heard, the two voices as lines of text (no voice clips exist; do not
   generate any): Gus, Pim, Gus, then a key pressed. Six seconds. The text in the lab's own plain face, not the
   game's painted bubbles.
3. **Board 2, the sky.** A point of light opens into sky; we rise through the cloud sea at dawn and break its
   surface; the city is there, floating; behind it the lake bends up into the sky as a wall of water with the far
   shore overhead in the sun. The lake wall does not exist in the game yet: build it as a reusable kit piece
   (`src/kit/lake-wall.ts`: a great curved sheet of water rising behind the city, far shore and sun at its top,
   cheap enough to stay in the level afterwards) and say in your notes how the level would keep it.
4. **Board 3, the city where saying makes.** One unbroken flight through the city as it stands: a person steps off
   a terrace, says a word in mid-step and a bridge of light and vine grows under the foot; carriers drift past with
   bread and flowers while the people carry nothing. Use the city, people, craft and painted things the game
   already has (read `src/city/**`, `src/painted-life.ts`, `src/kit/thing-world.ts`; do not edit them).
5. **Boards 4 and 5, the man and the pool.** The man speaks a tower of glass flowers into being; the cheer moves
   on; he stays, and looks at what he made as if asking it something. Then the court pool: the town gathered and
   quiet; light lifts off the water, the trees, the buildings and the people's breath and pours to one point above
   the pool; it gathers into feet, legs, a chest; the ring lights in the chest; the head and the crown last. A
   child ties the scarf. Hand over at his opening mouth: the lens comes down behind his shoulder and the film is
   the game (the run's own start: read `src/first-run.ts`, do not edit it; expose what it needs).
6. **The lab's last shot** (`src/lab-scene.ts`): after the Gate, instead of text on black, a monitor in a dim room:
   on it the ring of beads the player knows from the look inward, some bright (his own), some borrowed, and two
   names beside it; then Gus: "He's still learning. Once we ship him, that stops." Pim: "Don't tell him." Starts
   with `?lab=1` and from `window.__vlLab.play()`; the supervisor will hook it to the run's end.
7. **Seen.** Record the film and the lab shot at true speed on the RTX at 844x390, High, muted, and watch them
   beside the boards. For each board say whether a viewer who has read nothing would be left with what the
   storyboard's last column says, and what in the picture stops it.

## Rules

- Yours (all new): `src/opening-film.ts`, `src/lab-scene.ts`, `src/worlds/first-words-film.ts`,
  `src/kit/lake-wall.ts`, other new files of your own under `src/film/`, probes `tools/probes/fl1-*.mjs`,
  `TASK-FL1-NOTES.md`, pictures and recordings in `quality/fl1/`. The supervisor has put empty stubs of
  `src/opening-film.ts` and `src/lab-scene.ts` in place and they are imported by the game already: fill them in.
- Not yours: every existing file. Workers are active in `src/city/**`, `src/first-run.ts`, `src/main.ts`,
  `src/story.ts`, `src/guide.ts`, `src/worlds/first-words-run|play|inward.ts` (the play and the run) and in
  `src/painted-life.ts`, `src/people/**` (Mira and the old man as real models: when they land, the people you place
  by name will become the real ones; use the present ones through the calls the game already has). Read anything;
  where an existing file must change, write the exact file, line and replacement in your notes under "Changes for
  files that are not mine".
- The film tells the story's inner side by camera, acting, sound and light only. No goal text, no prompt, no meter,
  no bead or ribbon of the play before the hand-over (the monitor in the lab shot is the one place beads show
  outside play). No lanterns, no signboards. Mira has no hat.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The
  game window is shared: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it
  exists; never move a lock you did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-fl1` when
  your browser is closed. Keep each hold short.
- No git changes. No voice generation. No downloads. No subagents. No Blender (another worker has it). Never delete
  files on this PC. Keep line endings.

## Report

At most 30 lines: what plays and for how long, board by board what a cold viewer would and would not get, the
frame time read once in the heaviest shot, the changes needed in files that are not yours, what is next.
