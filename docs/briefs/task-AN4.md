# Task AN4: the court's people live a morning (ten new clips placed, the crowd's leftovers fixed)

20 December 2026, late evening. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build,
don't test), `experiments/bellweather-arcade/TASK-AN3-NOTES.md`, `TASK-PM3-NOTES.md` and `TASK-AN2-NOTES.md` (the
people, the casting, the clip files, what each still wants), `docs/DIRECTING.md`, and look at paintings
`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png` and `39-arrival-court-chatgpt-20261219.png` for
what people do in this place.

## Why

Desmic, 20 Dec: the bar is "as close to a AAA game as we can get"; the people "are good" and the place is being
rebuilt round them. A player who stops and watches the court should see a morning being lived, not loops: AN3's own
report says a watcher who stays sees pieces of 2 to 17 s repeat, the slowest tenth of frames went from 14 to 21 ms
with the recorded idles on, and several placements waited for a seat or a rail. Ten more library clips were baked
tonight for exactly this.

## What is new for you

- `public/characters/meshy-life.json` (clip file `meshyLife` in `src/people/clip-library.ts`, 1.07 MB, stage only so
  far; stills in `quality/meshy-life/stage/sheet-1.jpg` and `sheet-2.jpg`): `SitFloor` (down to cross-legged on the
  ground, 2.5 s), `PullPlant` (bend, pull, up, 4.7 s), `Doze` (seated, nodding off, 10.8 s), `MirrorView` (standing,
  looking at oneself, 7.3 s), `TalkPassion` (10.3 s), `TalkHip` (5.2 s), `ClapSit` (stand, clap, sit, 4.2 s), `Drink`
  (standing, 8.9 s), `SitLeanBack` (seated, hands behind the head, 4.8 s), `ExcitedWalk` (in place, 9.7 s).
- The opening area is being rebuilt by worker OA1 (third pass running): the court is open to the wall of water, a
  low rail 0.95 m high is going in on the water side with a lean spot (OA1 writes its position and facing in
  `TASK-OA1-NOTES.md`; if it is not there yet when you reach that step, leave the lean for last and say so), flower
  beds, the great red tree, the stream with stepping stones.
- Mira's hand now greets Zip once, silently, when he first comes near (`painted-life.ts`, `miraWave(true)`); the old
  bell-ringer machine is hidden in the remade court.

## What to build, in order; finish and watch each part before the next

1. **Place the ten.** Each on the person and the spot where it reads as someone doing what they love or resting
   from it: the gardener pulls a plant at a bed and looks at it; someone sits down cross-legged at the stream's edge
   or under the tree and stays there (a seated-on-the-ground idle after `SitFloor`: hold and breathe, small head
   turns); the elder dozes on a bench and wakes when the child runs past or Zip comes near; someone drinks at the
   stall; a bench sitter leans back with hands behind the head; `TalkPassion` and `TalkHip` join the talking pairs
   so a pair's speaker changes manner; `ClapSit` for a watcher when a thing is made near them (if the making's event
   reaches the people cheaply; else in the film's board 4); `ExcitedWalk` for the child or a kite-flyer;
   `MirrorView` at the water's edge, looking down at a reflection, if it reads; if it does not, leave it out.
2. **Nobody loops in view.** Each standing or seated person gets a small repertoire (three or more pieces that
   suit them, chained with varied holds and blends, never the same piece twice running, start times offset), so a
   player who stands and watches one person for a minute sees a person, not a cycle. People look at what passes:
   Zip, the child running, a thing being made, each other. The talking pair: the listener listens (the recorded
   other half, nods), then they swap.
3. **Frame time.** Find why the slowest tenth of morning frames rose from 14 to 21 ms with the recorded idles on
   (AN3's numbers) and bring it back: mixers updating off screen or far away, clip files parsed on the main thread
   mid-play, bones recomputed for hidden people, too many tracks per clip. Same probe before and after, three runs
   each, GPU and CPU both.
4. **The rail lean** (AN3's `RailLean`, baked and waiting) on OA1's rail, and anyone else the new place invites: a
   pair sitting on the stream's stepping stones, someone under the tree looking up at the bells, two at the rail
   looking at the water overhead.
5. **Leftovers named by PM3 and AN3**, as far as time allows, in this order: closed eyelids dark and jagged on the
   generated people close up; the film's three widest frames showing a face three times (cast so the far rows turn
   or differ); shrugs losing the shoulder lift; hands passing through skirts on the deep bends.

## Rules

- Yours: `src/people/**`, `src/painted-life.ts`, `src/court-scene.ts`, `src/worlds/first-words-court-acting.ts`,
  `src/film/cast.ts`, `src/film/gathering.ts`, `src/kit/motion-layers.ts`, `tools/bake-ual.js`,
  `tools/bonemaps/**`, `public/characters/meshy-*.json` and `cmu-*.json`, your entries in
  `tools/asset-budgets.json`, `tools/probes/an4-*` (new), `TASK-AN4-NOTES.md`, `quality/an4/`.
- **Two other workers are active** in this working copy: ZC5 (`src/zip/**`, `src/zip-rig.ts`, `src/kit/face-rig.ts`,
  `src/stage-clips.ts`, `authoring/characters/zip-v4/**`, `public/characters/zip-v4.*`) and OA1 (`src/city/**`,
  `src/worlds/first-words-city.ts`, `first-words-court-kit.ts`, `first-words-court-garden.ts`,
  `src/kit/lake-wall.ts`, `authoring/place/**`, `public/props/place/**`, `public/kits/LICENSES/meshy.txt`). Do not
  edit their files. If a placement needs a seat, a rail or a clear spot that is not there, write the spot and what
  it needs in your notes for the supervisor; do not build it. In shared files (`src/main.ts`,
  `tools/asset-budgets.json`) make small whole edits and re-read the file just before each edit. Never leave the
  tree in a state that does not compile. If `npx tsc --noEmit` or a build shows errors in files that are not yours
  (a shader of the place mid-change, for instance), wait a few minutes and try again.
- Not yours: `src/story.ts`, `src/worlds/first-words-run.ts`, anything under `assets/third-party/` (read only).
- Nothing is downloaded, installed or generated; no calls to Meshy. Blender 5.2 from the command line only, if needed.
- The film rule holds: nothing here becomes a meter, a goal or a reward. No flow test, no check suite, no
  benchmark suite. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch, on the RTX at 844x390, High,
  muted. The game window lock is shared by three workers: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`
  (wait and retry if it exists; never move a lock you did not take; hold it only while a browser or a build of
  yours runs, a few minutes at most), release by `mv` to `_scratch_review/gamelock-done-<time>-an4`. Close every
  browser you opened.
- No git changes. No subagents. Never delete files on this PC (drive C: is nearly full: write nothing large there;
  temporary files go under `E:/Projects/VibeLearn/_scratch_review/an4/`). Keep line endings.
- Look at every still and recording you take: motion is judged moving, at true speed. If a constraint cannot be
  met, stop and report; do not work around it.

## Report

At most 30 lines: who does what where now; what a minute of watching one person shows; the frame-time cause and the
numbers before and after; download added; what was left out and why; the spots that need a seat or a rail; what
still reads as a loop or a puppet.
