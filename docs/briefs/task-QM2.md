# Task QM2: the quick mends in the other shared play files, before the split

**Model:** Opus. **Date:** 23 December 2026. **Files you own for this task:** `src/dream/dream.ts`,
`src/first-run.ts`, `src/painted-life.ts` and `src/worlds/first-words-run.ts` (only the lines the items below name),
your notes `TASK-QM2-NOTES.md`, a build script `tools/probes/qm2-build.sh`, and `quality/qm2/`. All paths are inside
`experiments/bellweather-arcade`. Shared rules for every worker: `docs/briefs/SWARM-20261223.md`. How to build and
look: `docs/briefs/ENVIRONMENT.md`.

## Why

Eight tasks landed in one commit on 23 December (TS4, PL1, CM2, SB3, ZM1, WK1, AS1, AS3). A read-only review of each
found small mends in files that several tasks share. `src/city/play.ts` has its own worker (QM1); the other four
shared play files are yours. The eight workers have been told not to edit them and to hand over exact lines.

The first item is the one a player meets at once: the game's own example line, "a red kite", comes out muddy plum
and grey-teal, because the new painted models carry their colours on the mesh and the recolouring line does not know
it. Desmic's word for the play: "magical no limit, funny, fun"; a red kite has to be red.

## How to work through the list

- Most fixes below were **written from reading the code and never run.** Treat each as a strong suggestion. Where it
  is cheap, make the fault happen first, then mend it, then see it gone at 844x390 and at 1920x1080. If a suggested
  line is wrong, mend the fault the right way and say so. If an item needs a design choice or more than about twenty
  lines, leave it and say what you found.
- Line numbers are of 23 December and will have moved: go by the function's name. Re-read the file right before each
  edit: other workers hold unlanded lines in these files (marks MF2, WL1, MI1, LW1, JN1, CT1, BP1, FS1, HA1). MF2's
  worker is still at work on its own lines of the Warden's scene in `src/first-run.ts` and
  `src/worlds/first-words-run.ts`. **Never change a line that carries another task's mark unless your item names it.**
- Mark every line you change `(task QM2, <row id>)`, for example `// (task QM2, AS1-R1)`.
- Use the probes already in `tools/probes/` (`as1-look.mjs`, `ts4-look.mjs`, `sb3-look.mjs`, `mf2-scene.mjs`) against
  your own build copy `_scratch_review/qm2/game-a`; model `qm2-build.sh` on `pl1-build.sh`.
- Looks are look runs (`VL_LOOK=1`), muted. What the game does (not how it looks) can be checked on the logic lane
  (`VL_CHIP=intel`); that lane has no queue: if it does not start within a few minutes, go on and try later.
- Evidence: one JPEG sheet per batch at each size in `quality/qm2/`, the build named in each. Open sheets, not single
  stills: every picture an agent opens is stored on drive C, which has about 4 GB free.

## Hand back in two parts

Hand back a short report **as soon as batch 1 is done** (it lands at once as its own commit), then go on. Each
report: what changed for the player, each item as mended and seen / mended and not seen / left with the reason, the
files and the build, what you did not look at.


## Batch 1: "a red kite" is red (report as soon as it is done)

`lightOnly` is landed in `src/kit/made-things.ts`. One sheet at each size with "a red kite", "blue dragon" and "red dog".

- **AS1, item 1.** `src/dream/dream.ts`, a colour word on a painted model (AS1-R1, AS1-D2; stills AS1-R13, AS1-R28).
  Line 9: `import { buildParts, MAKERS, lightOnly } from '../kit/made-things';`
  Line 255, in recolour, replace `const c = colour ?? mat?.color; if (c && m.color) m.color.lerp(new T.Color(c), .75);` with
  `const c = m0.userData.keep || me.userData.keep ? null : colour ?? mat?.color; if (c && m.color) { m.color.lerp(new T.Color(c), .75); if (m.vertexColors) me.geometry = lightOnly(me.geometry); }`
  Then stills at 844x390 and 1920x1080: "a red kite" (never seen with this line), "blue dragon" with nothing else out, and "red dog".

## Batch 2

### Batch 2, from the review of TS4 (shell and seal)

- **TS4, item 1.** TS4-R2, src/first-run.ts, about 574, 579 and 614. A guess he has moved on from still comes true: he says "bell", then "light" while he waits for the gardener; LIGHT's letters rise and a bell appears. Fix: at 574 add `said: number` to the type of `owed`; at 614 add `said: E.at` to the object; at 579 test `saidAt > w.said` in place of `saidAt > w.from`. `from` stays as it is for the timing (`O.after`, `O.last`). One case to keep in mind, from reading: with this alone, saying the very same word again while he waits also ends the guess; to keep it, at the start of listen() (587) put `if (!(early && early.ask.from.length && text.trim().toLowerCase() === early.word)) saidAt = t;` in place of `saidAt = t;` (from reading, not tried).
- **TS4, item 2.** TS4-R3, src/painted-life.ts, the loop over the strollers, just after `for (const s of strollers) {` (about 321). A walker who is standing at the edge of the kept-clear place when it ends walks on with the head still turned to it. Fix: `if (!clear && shy.has(s.p)) { shy.delete(s.p); s.p.lookAt(null); }`. Keep in mind that SB3's line about 326 uses `paused`, which TS4 declares on the line above it.

### Batch 2, from the review of SB3 (words in the picture)

- **SB3, item 2.** SB3-R13, src/first-run.ts, tickLifts (about line 106). On a phone the words taken from people are 5 to 8 px high. After the scale is worked out (s = L.back ? .5 + .5 * e : 1 - .5 * e), never go below about 12 px on the screen: least = 12 * 2 * d * Math.tan(fov / 2) / (o.host.clientHeight * WT.height), with d the distance from the lens to the word and fov the camera's in radians; L.m.scale.setScalar(Math.max(s, least)). If they then lie on one another at 844x390, lift fewer words a person when the picture is under 500 px high (the count is G.per in lift()).
- **SB3, item 3.** SB3-R5, src/first-run.ts, lift() (about lines 98 to 100). The taken words copy the lens before the camera has moved, so they are mirrored for one picture after a cut. On each word set m.onBeforeRender = () => { m.quaternion.copy(o.camera.quaternion); m.updateMatrixWorld(); }; the copy in tickLifts can then go. Small.

### Batch 2, from the review of AS1 (the made things)

The papers' note: Line numbers are today's checkout. The lines in 1 to 3 are AS1's and were seen in its build copy, except where it says otherwise. The rest are proposals from reading the code; nobody has run them.

- **AS1, item 8.** `src/dream/dream.ts:84-85`, loadProp (AS1-R6). A model that fails to load once makes a plain box for the rest of the session. Do not store null on failure: ask again up to three times, a few seconds apart, and call `loadProp(look.prop)` again in buildThing when `src` is missing.

## Later, on the supervisor's word

- **MF2, the walk clip's pace** (`src/painted-life.ts`). In the Warden's scene Mira now walks to him at an even 1 m/s (MF2's lines in `src/first-run.ts`, not landed yet), while her walk clip still plays at a fixed rate set in `painted-life.ts` (clamped at 1.3, about 1.17 m/s of steps), so her feet slide. The exact change is in `TASK-MF2-NOTES.md`, in the part for this file's owner. Do it only when the supervisor says MF2's follow-up has landed.
- **Lines the CM2 worker will hand over** (it writes them in `_scratch_review/cm2/for-QM1.txt`; the ones in your files are yours): the lens on the gardener as her line begins after an early guess (TS4-R14, `src/first-run.ts` about 618, beside `o.zipLook`), and perhaps the path from film to play (CM2-R11, the numbers `arrive` and `over` in `src/worlds/first-words-run.ts`).
- **MU1, the music's room** (`src/first-run.ts`): two `hold()` calls change when the music is wired in. Not now.

## Not yours

`src/city/play.ts` and `src/worlds/first-words-play.ts` are QM1's. Everything else in the game belongs to the worker whose mark is on it. No git, no subagents, nothing deleted, no outside services, no `npm install`; `bash tools/probes/room.sh 4` in front of every type check and build; never rebuild your copy while one of your probes runs on it (`build.sh` empties `out/` first); send every program's output to a file and read the file; never search a whole drive.
