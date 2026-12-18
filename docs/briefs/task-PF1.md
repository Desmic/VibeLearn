# Task PF1: tokens, the ribbon and the ghosts, playable on the Wind Garden crossing

## Why
Desmic, 18 December 2026: “there is no concrete gameplay mechanics as of now”; “easy to play but hard to master”;
“I would want them to learn visually”; “The gameplay should be fun, or else we fail.” He accepted the design in
`docs/PLAY-FIRST.md` the same day: “Yes, lock these in.” This task is its first build. It exists to find out whether
the three limits are fun to play with, before they go into the city level.

Read first: `docs/PLAY-FIRST.md` (the design; follow its table "How each idea looks and sounds"),
`docs/START-HERE.md`, `docs/WIND-GARDEN.md`, `docs/IN-WORLD-INTERFACE.md` (nothing on screen that is not part of the
world), then the code: `experiments/bellweather-arcade/src/dream/crossing.ts`, `dream.ts`, `flower-bridge.ts`,
`src/kit/utter.ts`, `say-line.ts`, `word-space.ts`, `src/sfx.ts`, and `tools/dreamtest.mjs`.

## Where things stand
Commit `0730bd8` plus uncommitted docs. The crossing (`play-crossing.cmd`, lab id `crossing` in `src/main.ts` about
line 982) lets the player say things into being and walk or ride across a gap: a flower bridge, a plank extended by
a second plank, a cloud. It reads whole phrases from a fixed vocabulary. There is no cost and no limit; the old
five-word memory is off here. `window.__vlCrossing` is its test hook.

## What to build, in order; finish and measure each part before the next
Everything is behind `?limits=1` on the crossing. Without the switch the crossing behaves exactly as today.

### 1. Tokens as beads
- Each word Zip says leaves his chest as beads of light, one per piece of a word (a simple rule is enough: short
  words one bead, long words two or three, split at a sensible place). One soft pluck per bead, rising in pitch.
- His chest ring shows the beads left. With none left the sentence is cut where the beads ran out and what was said
  so far still makes something if it can (half a bridge is a fine result; nothing must ever dead-end the player).
- The bell on the far garden refills the ring when it rings; make it ring on a slow regular beat and on arrival.

### 2. The context ribbon
- The beads of made things circle Zip as a ribbon of fixed length. Each made thing hangs from its beads by a faint
  thread of light. When its beads slide off the end the thread snaps and the thing crumbles into paint, with a
  fading note. The piece under Zip's feet may crumble too in this mode, but only after a clear warning of about two
  seconds (pale, trembling), so the player can step off or say something else.

### 3. Ghosts of what comes next
- When the say line opens, faint ghosts of the likeliest things shimmer where they would appear (at the gap: a
  bridge, a plank, a cloud; near flowers: a flower bridge). Likelier is brighter and hums lower. Saying a ghost costs
  its plain bead count and arrives solid on a chord. Saying something with no ghost costs double and arrives with a
  wobble. When a thing appears, threads flash from the words to what nearby shaped it.
- Take likelihood from the game's own next-word model and the surroundings where that is practical
  (`src/kit/ngram.ts`); a small table in `src/worlds/` is acceptable for this first pass. Say which you used.

### 4. Three challenges
`?limits=1&challenge=tokens|memory|wild`: cross on twelve beads; cross with a ribbon that holds two things; cross
on the wild setting (many flickering ghosts, results bigger and less exact, capitals and exclamation marks raise
it). Without `challenge` the limits are generous (a toy). Reaching the bell garden ends a challenge with one loud
moment that says how many beads were used.

## Not in this task
The city level, the skiff console, the Warden's seal, the lab's naming of terms, the microphone, a wider vocabulary,
the public Wind Garden site. Do not publish or push anything.

## Constraints
- Rules as data in `src/worlds/`, reusable code in `src/kit/` (no game names there; `kitcheck` enforces it).
- Checks that must stay clean: `bash tools/build.sh` then `npm run -s check` 18 of 18;
  `node tools/dreamtest.mjs --only crossing --input keyboard --viewport 1366x768` unchanged without the switch. Add
  crossing checks for the three challenges to `tools/dreamtest.mjs`. Do not weaken what any check asserts.
- Files you may edit: `src/dream/**`, new files in `src/kit/` and `src/worlds/`, `src/sfx.ts`, `tools/dreamtest.mjs`,
  `tools/checks.json` if you add a tool, and your notes. A one-line hook in `src/main.ts` is allowed; list it.
- Keep each file's line endings (most sources are CRLF; check with `file` before and after; `sed -i` in Git Bash
  strips CR). Nothing may be deleted on this PC. Do not commit; the supervisor commits after review.
- One game instance at a time, and close any browser you open. Look on the real card only: installed Chrome with
  `--force_high_performance_gpu --use-angle=d3d11 --ignore-gpu-blocklist --remote-debugging-port=9333
  --user-data-dir=<a scratch profile>` at `http://127.0.0.1:8062/…` after `npx vite build` (a server from another
  session may already serve `dist/` on 8062), driven with Playwright `chromium.connectOverCDP` from the game's
  `node_modules`; close with CDP `Browser.close`. Confirm the renderer string says RTX 3060.

## Measure and report
- Keep `experiments/bellweather-arcade/TASK-PF1-NOTES.md` as you go (done, next, measurements), so a restart can
  resume.
- Evidence in `_scratch_review/pf1/`: frames at 1280x720 on the RTX of each part and each challenge, including a
  thread snapping and a cut-off sentence. Look at every frame you take and say what is wrong in it.
- Frame time on the RTX with the limits on and off, same view, same script.
- Say plainly what is not verified (sound by ear, touch, a phone, a person's fun).

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
