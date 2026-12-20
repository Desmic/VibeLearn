# Task ZC4: Zip's face that changes, and a body that moves like someone

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md`, `experiments/bellweather-arcade/TASK-ZC1-NOTES.md` in full (three workers' notes on Zip v3: the
rig, the face, the head graft, what was left), `authoring/characters/zip-v3/README.md`, and the outside reviewer's
point 4 in `TASK-AV1-NOTES.md`.

## Why

Desmic: "We want to match the quality of a AAA game"; the story is told "like a really good movie", by acting. Zip
is on screen all the time. ZC3's own report: "thick glossy black upper lids", lumpy lips, a bluish mouth interior,
"the smile at rest weakens sorrow", eyes that look outward about 35 degrees at rest, and `run_head()` never proven
end to end from a fresh rig stage. The outside reviewer, from a lens 1.55 m in front of him: "the eyes make small
shifts and the head bobs, but the smile stays almost identical through the making"; "I could not see a convincing
full lid closure"; "His scarf reads mostly as a collar from the front"; "I couldn't reliably distinguish a separate
spring of the locks from head motion or a distinct walk versus sprint"; "he pivots into the return very quickly,
upper body quite upright"; "The fingers are much more natural hanging than when he turns with both hands held clear
of him." Its tenth change: "Hold the eyes, a small mouth opening and a settling lock after his first creation.
Repeat the framing after the loss with the smile gone."

Look first, with the Read tool: sheets 48 to 52 in `authoring/concepts/out/` (his agreed look and expressions),
`quality/zc1/31-head-*.png` (where ZC3 left him), `quality/av1/portrait.png`, `starface.png`, `lids.png`,
`run-joke.png`, `walking.png`.

## What to build, in order; finish and look at each part before the next

1. **The face at rest and the lids.** Rest is neutral: mouth closed and level, not a smile. Upper lids thin and
   skin-toned with a fine dark lash line, not a glossy black band; a blink closes fully and is seen from 3 m. The
   eyes converge on what he looks at (no outward squint at rest). Mouth interior warm, not blue. Hair the colour of
   the sheets, not yellow.
2. **Expressions that read at play distance.** At least: neutral, delight (the first making), wonder, the joke
   (one-sided smile), effort, loss (after the Warden: brows up at the centre, mouth slack, eyes down, then still),
   resolve. Each a named pose of brows, lids, mouth and head that the game can blend to and hold. Shown side by
   side from the play camera's usual distance and from the close lens, each tellable from the others without a
   label.
3. **The body.** A walk and a run that differ at a glance (stride, lean, arm swing); a turn that leads with the
   eyes, then head, then chest, and takes its time; hands that hang naturally in every idle and turn; the crown's
   locks spring after a stop or a landing, separately from the head; the scarf long enough at the front and loose
   enough to read as a scarf and to trail when he runs.
4. **Proven.** `run_head()` and the whole build run end to end from a fresh rig stage, written down in the README
   as the one command sequence that rebuilds `public/characters/zip-v3.glb`.
5. **Seen.** On the RTX at 844x390, High, muted: the play camera on him making his first thing (delight held, a
   lock settling), the same framing after the loss (the smile gone), a walk into a run and a turn. Say where each
   falls short of the sheets.

## Rules

- Yours: `authoring/characters/zip-v3/**`, `public/characters/zip-v3.*`, `src/zip/**`, Zip's entry in
  `tools/asset-budgets.json`, `tools/probes/zipv3shot.mjs`, `TASK-ZC1-NOTES.md` (add a ZC4 part), pictures in
  `quality/zc4/`. Blender: you are its only user; open `zip-v3.blend`.
- Not yours: everything else. Where the game must ask for an expression at a moment (the first making, after the
  loss), expose it by name from `src/zip/` and write the exact call and place in your notes for the supervisor.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The
  game window is shared: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it
  exists; never move a lock you did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-zc4` when
  your browser is closed.
- No git changes. No downloads. No subagents. Never delete files on this PC. Keep line endings.

## Report

At most 25 lines: what changed in the face and body, counts and size, what the pictures show beside the sheets,
where it falls short, frame time read once, what is next.
