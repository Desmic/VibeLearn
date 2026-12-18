# Task WF1: the city looks, moves and sounds like paintings 34 to 37

For the Astra 6.3 agent in Desmic's ChatGPT app, 18 December 2026. Written by Claude (the supervising session) on
Desmic's instruction. He chose you for this because you can watch video and hear audio natively: use that on every
chunk.

## Why (Desmic's words, 16 to 18 December; all in `docs/DECISIONS-20261210.md`)
- “Painted and smooth like arcane. With bold animation and artistic expression like Spider-Man into the Spider-Verse.”
- “The worlds should be animated, realistic lighting. Worlds should have artistic quality to it. I think painting
  number 34 kind of shows that.” Painting 34 is the agreed look.
- “the time of day can vary. You can have mid-afternoon and midnight as a starting point.”
- “The crowd density right now we should aim for is medium … The city should feel lived in”.
- The awe of this first world: “the wall of ocean or water where we can do some fun activities”.
- “we should avoid any limit which places limits on quality, we want AAA quality”.
- “Live RTX gameplay and audio verification, is paramount.”
- He reviews “only once we have a full experience in form of first level that is the floating city”.
- About this task: work in chunks and save progress often, because you can run out of usage and nothing may be lost.

## Read first
`docs/START-HERE.md`, the "Now" block of `docs/STATE.md`, `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md` (paintings 33 to 37,
with what is good and what is off in each), `docs/FLOATING-CITY.md` (what is built; "First full play on the RTX · 18
December" lists eight findings), `docs/skills/bellweather-look.md`, `docs/WORLD-BIBLE.md`, `docs/PLAY-FIRST.md` (the
agreed mechanics; beads, a ribbon and ghosts will be drawn in this world, so leave room for them), and
`experiments/bellweather-arcade/tools/CHECKS.md`. Say in your first note what you have not read.

## Where things stand
Commit `acbc197` on `main` (local; nothing is pushed). The city level plays from the title to the Blossom gate on the
RTX at 7 to 14 ms a frame. Painting 34 is in the game only as distant red roofs, the flight school at a distance and
the sky lake. The streets, people, ground and near objects are older art; most of the city stands still; nobody has
listened to the level. There is no midnight.

## The goal
A player standing anywhere in the city level on High on the RTX 3060 should feel they are inside paintings 34, 36 and
37, and on the lake inside 35: the same shapes, colour and light, with the world moving and sounding alive. You
decide how to get there and in what order. A sensible order, one chunk each, is:

1. **Baseline.** Record the level as played (video with sound) on the RTX. Watch and listen to it. Set six to eight
   fixed views that match the paintings' cameras (34's street, 37's play height behind Zip, 35's lake, a doorway, a
   crowd, the sky) and capture them. Write what differs from the paintings, worst first.
2. **Afternoon light and colour** against 34 and 37: sun through canopies, coral bounce under overhangs, violet ink
   shade, reflections, haze with distance. Realistic light on stylised forms.
3. **The near world at play height** (37): the red stroke underfoot, stone, leaves, puddles, stalls, awnings, lamps,
   planters; the folded wing shapes at street scale.
4. **Life**: a medium number of people doing things and noticing Zip, cloth, kites, pods, birds, falling leaves. Bold,
   expressive motion.
5. **Midnight** (36) as a second mood of the same streets: lamps that light what is near them, lit windows, the far
   shore as a second sky, reflections down the lake.
6. **The lake wall as a place to play** (35): the water surface, swells, spray, a lantern course, a crest to jump.
7. **Sound of the place**: listen to the mix through the level, fix levels (Mira's later line is much quieter than
   the rest), add the sound of the street, the water and the night.
Zip's own look in this style, and anything else you find that matters more, are yours to add.

## Working in chunks, and saving
- One chunk is a few hours at most and ends in something visible. After every chunk, in this order: update
  `experiments/bellweather-arcade/TASK-WF1-NOTES.md` (done, measurements, what is weak, the exact next step, so
  another agent could continue from it); save before and after frames of the fixed views and a short clip under
  `_scratch_review/wf1/<chunk>/`; add a few lines to the top of the "Now" block in `docs/STATE.md`; then commit
  locally with the files named one by one. Also write a line to the notes whenever you finish a part inside a chunk.
- If a commit is refused, say so in the notes and carry on; the supervising session will commit.
- If you see you are close to your usage limit, stop at once and write the notes first.

## Facts about this PC that will otherwise cost you time
- Never push or publish. Local commits only. Git cannot delete its own lock files here: before and after each git
  command move a stale `.git/index.lock` or `.git/HEAD.lock` aside (`mv` to `.git/stale-…`). Nothing may be deleted
  on this PC. Keep each file's line endings. Use `git add <path>` per file, never `git add -A`.
- Another worker (Claude, task PF1, `docs/briefs/task-PF1.md`) is building the mechanics prototype right now. It owns
  `src/dream/**`, `src/sfx.ts`, `tools/dreamtest.mjs` and its notes. Leave those alone until its work is committed;
  put new sound in new files. Its uncommitted changes in the working tree are not yours to commit or revert.
- One game at a time on the card. Before you open a game browser, list the `chrome.exe` main processes: if one other
  than Desmic's own (`--profile-directory="Profile 3"`) is running, the other worker is playing; wait and try again.
  Close your own test browser when a run ends. Never close Desmic's Chrome.
- Look and time on the real card only: installed Chrome with `--force_high_performance_gpu --use-angle=d3d11
  --ignore-gpu-blocklist`, your own scratch profile, and confirm the renderer names the RTX 3060. `nvidia-smi` before a
  timing. The city address is the one in `play-dream.cmd`. A server from another session serves `dist/` on
  `127.0.0.1:8062`; `npx vite build` refreshes it. `bash tools/build.sh` makes `out/` for the checks.
- Keep the Visual Studio telemetry connection blocked (Desmic, 17 December).
- Checks that should stay green: `npm run -s check` (18 of 18), `node tools/city-check.mjs out <route> recorded` for
  the six routes, `node tools/mira-check.mjs out`. Measure frame time before and after each chunk, same view, same
  script. If a look change costs frames on High, say how many and keep the better picture: High is the showcase.

## Report
At the end of each chunk, a short message: what changed for the player, the before and after frames, frame time
before and after, what you heard, what is still far from the paintings, and what is next. Say plainly what you did
not verify.
