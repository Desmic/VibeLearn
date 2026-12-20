# Task AR1 (research): how the best small teams animate characters now, and what this project should adopt

20 December 2026. Supervisor: Claude. A research task: nothing is built, installed, downloaded or signed up for.

## Why

Desmic, 20 Dec: "if you are struggling with animations, do look into what is at the frontier of creative projects,
you can use free animations, blender, infer animations off of videos etc., do some Research".

We are struggling. Every motion in the new first level is hand-written code: sines and eased angles on bones
(`experiments/bellweather-arcade/src/zip/zip-motion.ts`, `src/zip/zip-expressions.ts`, `src/people/people-acting.ts`,
`src/warden-figure.ts`, `src/townsfolk-rig.ts`). The models are now good (generated on Tencent's HY 3D, made game-ready
in Blender: Zip 34k triangles with 18 face shapes; Mira and the old man 14k triangles, 28 bones, eyes, lids, brows,
mouth; the Warden 16k triangles, 23 bones), but they stand stiff, arms hanging, and the feelings on Zip's face are
hard to tell apart (`quality/zc4/21-sheet-expressions-close.png`, `21-sheet-making-loss-move.png`,
`quality/pm1/r2/run-t042-844x390.png`). The bar is a top game (feel: Zelda BotW/TotK; beauty: Arcane), told like a
film: the story's inner side is carried by acting, camera, sound and light (`docs/DIRECTING.md`).

Read first: `docs/research/CHARACTER-TOOLS-RESEARCH-20261218.md` (do not repeat it; build on it),
`docs/DIRECTING.md`, `experiments/bellweather-arcade/TASK-PM1-NOTES.md`, the ZC4 part of `TASK-ZC1-NOTES.md`, the
files named above, and `AGENTS.md` on third-party assets (welcome when the licence allows a shipped commercial game:
record the licence; raw Mixamo files stay out of git). The old game already used a free clip library
(`public/characters/zip-ual-clips.json`): find out what it is and whether its clips could drive the new rigs.

## Questions, in priority order

1. **Free motion we may ship.** Libraries of body motion whose licence allows a commercial game today (Mixamo, the
   Universal Animation Library, Rokoko's free packs, ActorCore's free set, the libraries inside Meshy, Tripo and
   Tencent's HY 3D, public motion-capture sets): what each holds (walks, runs, turns, idles with weight, gestures,
   acting, reactions), the exact licence wording that matters, and how its skeleton maps to ours.
2. **Motion from video.** (a) Hosted tools (free tiers, limits, export formats, licence of the output); (b) open
   models that run on this PC (RTX 3060 Laptop, 6 GB) and their licences, including the licence of any body model
   they depend on, which often forbids commercial use; (c) what quality to expect for acting (hands, feet sliding,
   face) and how teams clean it. Two sources of video matter: Desmic acting a scene to his phone, and a clip made by
   a video model from our own storyboard panels (is that done at the frontier, and does it hold up?).
3. **Motion from words.** Text-to-motion models and services as of this month: quality, licence, hardware, formats.
4. **Faces.** Driving a face that has about 18 to 52 shapes: from a webcam or phone video (which trackers give
   standard shape weights, their licences), from recorded voice (lip sync and expression from audio), by hand with
   pose libraries. What makes a stylised face readable at game distance (what the films and games we name do).
5. **Getting it onto our rigs.** Retargeting in Blender (free add-ons and built-in tools as of the installed
   version: run `blender --version` if it is on the path), baking and trimming clips, glTF export, clip size, and
   retargeting or blending at run time in three.js (version in `package.json`).
6. **What makes motion read as alive in the engine** beyond clips: blending by inertia, look-at and eye darts,
   foot planting, additive layers (breath, weight shifts), spring bones for cloth and hair, anticipation and
   settle. Which of these the best browser and small-team games use, and which we lack.
7. **The frontier.** What the most admired small creative teams and solo makers did in 2026 to get film-quality
   character animation cheaply: their actual pipelines, named, with links.

## Method

- Prefer primary sources: the tool's own licence and pricing pages, model cards and repositories, papers, talks
  by the people who shipped. Label every claim **Source** (with its number) or **Inference**. Say where evidence
  is weak or where you could not open a page. Things move monthly: give the date of each source and check that a
  tool still exists and is still free before recommending it.
- Privacy: search queries and fetched addresses must contain nothing about this project, its game, its characters
  or its owner. Search for the tools and techniques by their own names.
- No downloads, no installs, no account creation, no acceptance of terms, no payment, no form filling. Reading
  public pages only. If a page needs a sign-in, say so and move on.
- No game window, no Blender work, no git changes, no subagents. Read anything in the repository.

## Deliver

One file, `docs/research/ANIMATION-FRONTIER-RESEARCH-20261220.md`, written so that Desmic can read it cold in ten
minutes and a worker can act on it:

1. The answer in one paragraph: what to adopt.
2. **A pipeline for this project**, step by step, for (a) Zip's body, (b) the people and the Warden, (c) faces,
   (d) the film's acted moments; for each step the tool, its licence, what it costs, how long it should take, what
   needs Desmic (an account, a payment, filming himself) and what a worker can do today on this PC for nothing.
3. The first three experiments to run, each small enough to finish in half a day, with what "it worked" looks like.
4. The findings by question, with Source and Inference labels.
5. What was not checked, and the risks (licences above all).
6. Numbered source list with dates.

Final message: at most 20 lines: the recommendation, the three experiments, what needs Desmic, what is uncertain.
