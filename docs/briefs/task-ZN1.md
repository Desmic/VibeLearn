# Task ZN1: Zip is the hero, and he is made of millions

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-ZN1-NOTES.md`; write the model you run as at its top.

## Why

Desmic, 22 Dec, after a second opinion on a recording of the level: "zip which is our main character looks plain
compared to npcs, and I agree we need to work on our main character, give it superhero feels, make skin texture
remind player that he is made up of millions of nanobots, all expressive features that we discussed earlier".

Look at the recording's sheets (`experiments/bellweather-arcade/quality/rec/whole-1920-20261222/sheets/video-02.jpg`
to `video-05.jpg`) and at `quality/mr1/pair-1920.jpg`: the townspeople wear colour, cloth and pattern; he is a
matte cream figure with an orange scarf. Then look at what he was drawn to be:
`experiments/bellweather-arcade/authoring/concepts/out/45-zip-feelings-chatgpt-20261219.png` (the body and its
feelings; ignore the ears, he has none now) and `49-zip-model-reference-chatgpt-20261220.png` (the model sheet).
In sheet 45 his skin is a mosaic of cells that thins to loose motes at his edges, lines of light run from the
ring in his chest, and each feeling repaints him: gold bursting outward, teal curls, blue falling like rain
over a body gone slate, red straight lines. The game has the machinery and has it turned down:
`src/kit/living-patterns.ts` (lines of light from two baked fields, cells, looks per feeling, a mute band, marks),
`src/kit/nanite-skin.ts`, `src/kit/nanite-swarm.ts`, and `src/zip/zip-v4.ts` with `patternGain: .35` and "a matte pearl".

What he is: `docs/THE-STORY.md` section 3 ("His body": "a surface of living nanotechnology with glowing
patterns that move when he feels something", a ring of light in his chest, a scarf that reacts "to wind, or
movements"; the patterns are his Stream showing through) and `docs/WORLD-BIBLE.md` ("How the swarm shows").
Desmic, 21 Dec: "zip's color has to make sense in scenes also he can shape shift and change color"; he has no
fixed colour. The scarf is the one thing on him not made of himself.

## Above everything else in this brief

Desmic: "no amount of rule should hinder our creative freedom, this is very imp", and for this task: "you have
creative freedom to pitch any ideas for improvement". Everything below is a direction and a set of ideas,
not a list to tick. Judge by the picture: when he walks into the court, is he the one you cannot stop
looking at, and do you believe he is millions of tiny things holding the shape of a person by choice.
The feel to reach: the hero of a top animated film. Original only: no existing hero's emblem, suit or pose.

## What to build. See each in the game before the next.

1. **See him as he is.** Stills of him at the play camera's distance, at a talk, and close, beside Mira and
   a townsperson, in the court's sun, in the dark passage and at the pool, at 844x390 and 1920x1080. This is
   the "before", and it tells you where he is weakest.
2. **A skin of millions, read at every distance.** Close: single cells, some of them loose, lifting and
   re-seating. At a talk: fields of cells of different grain (fine on the chest, larger and scaled on
   shoulders, forearms and calves, as sheet 45), with a slow shimmer travelling over them the way a flock
   turns. At the play camera, where no cell can be seen: the shimmer as a moving glint, a pearl that shifts
   with the view, and edges that are never quite a line: a few motes always leaving and coming home at the
   shoulders, the hands, the crown. Fast: cells lag at the trailing edge and stream; when he stops they
   settle with one ripple. He must never read as a painted mannequin or as bare skin.
3. **The hero's figure.** The ring in his chest is his emblem and the source of every line; the cells
   around it should make the chest, shoulders and limbs read as a hero's figure (the V of sheet 45, the
   darker seams of sheet 49) without drawing a costume on him: it is all himself, and it can change. Give him
   value and colour that hold against the crowd in every scene's light (a rim, his own soft light in the
   dark), choosing his colour per scene as Desmic said.
4. **Feelings at full strength, as sheet 45.** The patterns were quietened because they "ran cyan over him at
   low sun": mend that cause (colour chosen against the light) instead of muting them. Each feeling should
   be readable from the play camera: joy, wonder, worry, sorrow, resolve, the loss of his voice (the throat
   dark, the body gone still and grey), and words coming back (colour returning as he gathers them: his body
   is the only meter the player needs). The crown lifts and lights; the eyes; the ring.
5. **Power that is seen.** When a word comes true, the making should come from him: a wave from the ring down
   the arm to the hand, cells streaming off into the thing, and a breath of loss on him before they come home.
   A big making earns a held pose.
6. **The scarf and the stance.** The scarf is his cape: let it be long enough and alive enough to draw his
   movement in the air (wind, a run, a turn, a stop). At rest he stands like someone who could do anything and
   is curious about everything; he does not stand like a figure waiting for input.

## Constraints that are facts

- High is the showcase; Medium and Low are the same look drawn cheaper (`low` already leaves the cells out of
  the patterns; find the cheaper drawing, not a different look). Phones: he must read at 844x390 when he is
  40 pixels tall.
- New shader programs go through the program gate and the warm-up so nothing is built at first sight
  (`TASK-LD1-NOTES.md`; a new gradient or soft shadow on a 2D page needs a line in `PAGE_LOOKS`).
- If the model file needs new baked fields or a longer scarf: `authoring/characters/zip-v4/build_zip_v4.py`,
  Blender only as a separate background process, the old `.glb` moved to a `-before-<date>` name, never
  deleted. Say in your report if a new sculpt or texture from a generator would do more than code can; do
  not generate one (no outside services).
- Yours: `src/zip/*`, `src/kit/living-patterns.ts`, `src/kit/nanite-skin.ts`, `src/kit/nanite-swarm.ts`, his
  feelings data (`src/worlds/zip-v3-feelings.ts` and beside it), his scarf, and the one place a making is
  started if you need its moment (mark "(task ZN1)"). Held by others today, keep out: `src/city/play.ts`,
  `src/dream/*` (LN1; if the making's wave needs a call from there, write the one line it would be and pass it
  on); `src/hud-world.ts`, `src/kit/air-letters.ts` (SB1); signs and marks (GI1); `src/city/trap-place.ts`,
  the shell in `src/first-run.ts` (TS3).

## Hard rules (the environment brief has the rest)

- No git changes, no voice generation, no subagents, no outside services, nothing downloaded, no `npm install`.
- Move, never delete. Keep each file's line endings.
- Build your own copy (`tools/probes/ts2-build.sh` shows the pattern; make `zn1-build.sh`); look runs only
  (`VL_LOOK=1`), never a number from them; stop only processes you started, by their id.
- Checked by: `npx tsc --noEmit` clean, the build succeeds, the game starts, you watched him on the RTX at both
  sizes. Not run: the flow test, `npm run check`, benchmarks.
- A defect you find and do not fix gets an id `ZN1-Dn`, the build, the time, the size and a still in your notes.

## Report

One sheet, before and after, of him at the three distances beside the townspeople in three lights, at both
sizes; one sheet of his feelings from the play camera and close; a strip of a run, a stop and a making, a
tenth of a second apart; what you chose and why; what code cannot reach (a sculpt, a texture, an
animation) and what you would ask a generator or an artist for; what you could not see (true speed, a phone).
