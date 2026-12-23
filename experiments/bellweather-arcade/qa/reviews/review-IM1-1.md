# IM1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing in the game calls this code yet, so landing it changes nothing a player sees. It needs CT1's `src/worlds/first-words-town.ts` in the same landing (or earlier). Three things must be mended before anybody wires it: the pick of turns, the way people walk, and what counts as the player stirring.

Judged by reading only. Nothing was run.

## Read

- The brief, the notes, `_scratch_review/im1/report-1.txt`, `_scratch_review/im1/hooks.py`.
- Whole: `src/city/idle-morning.ts`, `src/kit/idle-turns.ts`, `src/worlds/first-words-idle-morning.ts`, `tools/im1-table.mjs`, `quality/im1/turns.md`, `quality/im1/ten-minutes.txt`.
- To check against: `src/run/morning-clock.ts`, `src/city/town-life.ts`, `src/worlds/first-words-town.ts`, `src/city/ground-animal.ts`, `src/kit/nav.ts`, `src/people/clip-library.ts`; parts of `mira-welcome.ts`, `zip-v3.ts`, `guide.ts`, `first-run.ts`.
- "For IM1" and D8 in `TASK-BP1-NOTES.md`.

## Files

Whole, all new and all IM1's:

- `src/worlds/first-words-idle-morning.ts`: the turns, as data. Imports nothing.
- `src/kit/idle-turns.ts`: time and order. Imports nothing and names nobody of this game.
- `src/city/idle-morning.ts`: acts the turns. Line 12 needs CT1's type `Deed`.
- `tools/im1-table.mjs`: makes the two pages. Lines 4 and 5 need MI1's clock and its data to run. It is not part of the type check or the build.
- `TASK-IM1-NOTES.md`, `quality/im1/turns.md`, `quality/im1/ten-minutes.txt`: text. The status list on disk does not cover these paths, so their git state was not seen.

Keep out for this task:

- `src/people/clip-library.ts`: the one known file whose index line names IM1. Its single hunk `@@ -20,6 +20,9 @@` is all ZM1's. The first line only says "(task ZM1, for IM1)". IM1's code does not use `zipIdle`. It lands with ZM1 and its three new clip files.
- `docs/briefs/task-IM1.md`: changed, but no diff of it was put on disk. It is the supervisor's to stage.

No mixed hunks. No known source file was changed by IM1. No line-ending trouble seen. No secret seen.

## The special points

- **Does anything advance the story, lose Mira or end the morning?** No. The code calls nothing of the Warden's, types nothing on the say line and makes nothing that counts as the player's. The loaf and the glass flowers go through `hers`, or straight into the scene. `stop()` only gives people back.
- **Is the minute kept?** Yes, by the clock's own measure. `IDLE_TIMES.nothingFor` is 60 (data file, line 30) and `kit/idle-turns.ts:53` starts nothing below it. Her last line must also have hung for 14 s. After the player stirs a new minute is needed. What the clock leaves out of "stirring" is defect 3. The probe's `start(id)` skips the minute; only `window.__vlIdle` reaches it.
- **Which turns are in?** All 23: `stopped`, `eleven`, `boo`, `nine`, `gate`, `asleep`, `easy`, `loaf`, `twelve`, `roses`, `up`, `after-you`, `left-at-him`, `breath`, `arms`, `can`, `glass-1`, `glass-2`, `glass-3`, `lean`, `nap`, `tensing`, `helping`. **The pick of twelve is not applied, and the first sleep (`nap`, line 231) is among them.** Neither the notes nor `turns.md` mentions the pick. The ten-minute table tells nine turns.
- **Does any line scold the player for being idle?** None does. The nearest are about Zip: "He's not doing anything." (`helping`, the older child, bored; waits for AS4's children), "You're tensing." (`tensing`), "Bolted." (`can`, if he moves off) and "Don't move." (`loaf`, the baker, to Zip as a shelf).
- **BP1-D8: not mended.** It is answered on paper. Nothing is wired, so an idle player today still meets the 168 s with no voice. The first 80 s are not IM1's. The notes say BP1's notes have no heading "For IM1"; they have one now (line 170), with the same content.
- **Is it wired?** No. Nothing in `src` imports `buildIdleMorning`. There is no wire script in `tools/probes`. The lines for the core are in the notes. The hooks in the town and in Mira's scene exist only as patched copies, made by `_scratch_review/im1/hooks.py`. That script is scratch and is not for landing.

## Defects

1. **Fix next round. The pick is not in the data.** `src/worlds/first-words-idle-morning.ts:52` and `:231`. Once wired, a player who stays idle meets every turn whose people are present, `nap` with "I went somewhere." included (by the page's own lengths, about 19 minutes after the first turn). There is no list or flag that says which turns are chosen.
2. **Fix next round. People look for their way from the wrong place.** `src/city/idle-morning.ts:103`, with `:55`. `from` is the shared vector `v`, filled with the walker's head. The same line then calls `spot()`, which calls `frame()`, and `frame()` overwrites `v` with camera minus Zip. `findPath` therefore starts from a point near the middle of the court, whoever walks. If that false start has a clear line to Zip's side, the answer is one straight leg, and the town's walk has no collision of its own: a walker with a bed or the channel between them and Zip goes through it. If it has no clear line, they first go to a corner that belongs to somebody else's way. Mend: copy x and z out of `from` before calling `spot`.
3. **Fix next round. A jump on the spot, and looking round, do not count as stirring.** `src/city/idle-morning.ts:124` reads only `clock.idle`. The brief says `window.__vlLeap.up` counts as stirring, a jump on the spot too, and the notes agree, but the code never reads it. The clock (`src/run/morning-clock.ts:80`, MI1's) resets on walking, letters, the wheel, makings, acts, gathering and riding only. A player who jumps on the spot, or only drags the view round for a minute, gets a restless turn, and jumping does not end one.
4. **Nit. One early tick ends it for good.** `src/city/idle-morning.ts:123` calls `stop()` for any phase but `play`. The run starts in phase `off` (`src/first-run.ts:58`). If it is ticked once before `play`, no turn ever comes. The notes ask for the tick after the clock's, which should be inside `play`; whoever wires it should know.

## New facts and lines for the owner

The list is in the structured result. The two that say what Zip is: he does not have to breathe (`breath`), and his first sleep (`nap`). There are 56 new lines and none has a voice. No existing line was reworded.

## Not verified

- That it compiles: the notes say the type check was clean on 24 December; it was not run again here.
- Anything seen or heard. No turn has ever run in the game: no joke, no walk, no bubble beside Mira's line, no loaf on his head.
- Whether `StartleJump` in `boo` moves Zip enough to reset the clock and cut its own turn.
- Whether somebody "beside" him is hidden behind him in that lens.
- Whether the town and Mira hooks still fit when MI1 and CT1 are joined.
- The clips and faces named in the data exist by name in today's files. How they look on these bodies was not judged.

## Second reader

Judged by reading only. Nothing was run, seen or heard.

1. **The pick is not applied (first-words-idle-morning.ts:52, :231): holds.** All 23 turns are in `IDLE_TURNS`, `nap` (Zip's first sleep) among them, and neither `idle-turns.ts:55` nor `can` (idle-morning.ts:119) filters any out. The pick is on record in `docs/STATE.md:9` and `docs/DECISIONS-20261210.md:730`: "the ones that need nothing new", first sleep out. The data gives exactly twelve turns with no `waits` and no `needs`: `stopped, eleven, boo, nine, gate, twelve, roses, up, after-you, left-at-him, arms, can`. That is my reading of the pick; no page lists them by name.
2. **A walk starts from the wrong place (idle-morning.ts:103): holds.** `eyes(b.who, v)` returns `v` itself (the hook returns `headOf(c.p, out)`). In the same line `spot()` calls `frame()`, and line 55 overwrites `v` with camera minus Zip before `findPath` reads `from.x` and `from.z`. The town moves people in straight legs with no collision.
3. **A jump on the spot and looking round do not count as stirring (idle-morning.ts:124): holds.** `__vlLeap` is not read in this file. MI1's wire measures `still` from x and z only (`tools/probes/mi1-wire.py:63`), so an upright jump leaves `idle` running. The brief asks for the jump by name. Looking round is not named there, but it is the player's input.
4. **One tick before `play` ends it for good (idle-morning.ts:123): holds, as a nit.** `stop()` is final and the run starts in `off` (first-run.ts:58). It bites only if whoever wires it ticks it early. The notes ask for the tick after the clock's.

## Staging risks

- `src/city/idle-morning.ts`: line 12 needs CT1's `src/worlds/first-words-town.ts`. That file needs CT1's new `src/kit/who-answers.ts` and `src/kit/open-wave.ts`, and `TOWN_AFTER_HOW` from CT1's lines in `src/worlds/bellweather-lines.ts`. Without them the type check of `src` fails. Its other imports (`kit/nav`, `kit/kit`, `zip-rig`, `people/clip-library`) have no pending change that it uses.
- `tools/im1-table.mjs`: runs only when MI1's `src/run/morning-clock.ts` and `src/worlds/first-words-morning-clock.ts` are there. Not in the type check.
- `src/people/clip-library.ts`: keep out. Its one hunk is three ZM1 lines; IM1 does not use `zipIdle`.
- `src/kit/idle-turns.ts` and `src/worlds/first-words-idle-morning.ts` import nothing and are safe alone.
- `TASK-IM1-NOTES.md` and `quality/im1/*`: text only. Their git state is not in the status list.
- All seven files are IM1's own. No mixed hunk and no line-ending change. No secret seen.

## Missed

- `src/worlds/first-words-idle-morning.ts:114, :125, :135, :200`: `asleep`, `easy`, `loaf` and `breath` are also outside the pick as recorded, because they wait for something or need a new movement. Leaving out `nap` alone is not enough. `quality/im1/ten-minutes.txt` shows `asleep`, `easy` and `loaf` in the first ten minutes, so it does not show the picked morning.
- `src/city/idle-morning.ts:118` (nit, no effect today): `kit/idle-turns.ts:29` asks whether somebody has arrived in the same tick, before they are sent. The town hook's `there()` answers yes for somebody it does not have. Every beat after a walk has a wait today, so nothing shows. A later beat with no wait would play before the walk.
- `TASK-IM1-NOTES.md:58` is out of date: `TASK-BP1-NOTES.md:170` now has the heading "For IM1".

Special points:

- Nothing here advances the story, loses Mira or ends the morning. The code only borrows people, shows lines and adds a loaf or flowers.
- Turns start only at `idle` 60 s or more (`IDLE_TIMES.nothingFor`, idle-turns.ts:53), and only with her last line hung for 14 s. Only the probe's `start(id)` skips this.
- No line scolds the player. The nearest, "He's not doing anything.", is a child's line about Zip, in a turn that waits for AS4's people.
- BP1-D8 is not mended: nothing is wired.
- There is no wire script in `tools/probes`. The lines for the core are in the notes. `_scratch_review/im1/hooks.py` patches copies only and does not land.

**Final verdict: land with notes, together with or after CT1. Mend defects 1 to 3 before anybody wires it.**
