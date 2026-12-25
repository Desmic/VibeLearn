# Task SV1: Coming back

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-SV1.md`. First part, 23 December 2026.
By the supervisor's word of about 18:55 this part has no build copy and no game window; the real reload waits.

## Done (nothing in the game calls it yet)
- `src/worlds/first-words-progress.ts`: `LevelPlace`, `FIRST_LEVEL_PROGRESS` (places, proposed names), `LEVEL_GROUND` (where he stands, a stretch at a time), `AFTER_END`. `FIRST_WORDS_PROGRESS` is as it was.
- `src/save.ts`: `levelSave` (key `bellweather.first-level.save.v1`; `learning` and `decided` shared with the old game), `seenScenes` (key `bellweather.first-level.seen.v1`; Start does not clear it).
- `src/run/keeping.ts`: `keepLevel()` writes; `comingBack()` and `whatStands(save)` say what must stand; `groundOf()` for return and safe ground.
- `tools/probes/sv1-places.mjs`: prints `quality/sv1/places.txt` and tries the writing on a made-up level.

Checks, 23 December: `places.txt` 43 of 43; types of my files and what they import: 0 errors. The whole checkout could not be checked: 82 syntax
errors in `src/kit/cell-skin.ts` (not mine). Check it all once that file is whole.

## How it works
- Places: morning, shell, page, out (shell gone), dark, door, gap (over it, up to the pool), pool (solved), seal (open), end.
- Written: at a new place; within about 2 s of a change in what he has; when the page is hidden or closed. Not in the film or the Warden's scene, so a reload there returns to the morning as it last stood. Never an earlier place in the same game.
- An untouched new morning (nothing made, under 20 s) does not replace a save, so Start pressed by mistake costs nothing at first.
- Test starts (`run`, `pf2`, `pf3`, `ag1`, `beat`, `capture`, `bench` in the address) write nothing. `keep=1` lets them.
- `saved` is true only after the save has been read back from the storage.
- A missing or damaged fact is filled from the place. A new fact: `keeping.part('name', get)`; it comes back in `comingBack().parts.name`; an older save lacks it.
- Kept: words, things made, places, the lines his engine read. Never what stands on his line. (Guarded sentences make nothing, so they are not in it.)
- Kept things of the morning: the newest 6. Things made after the loss are not put back.
- A word the seal has taken in the duel counts as his in the save. Without that a reload in the duel would lose it.

## Entries needed (each is a request, not made)
**MI1, `src/city/mira-welcome.ts` and `src/run/morning-clock.ts`.** `from` is `comingBack().morning`.
- `buildMiraWelcome({ ..., from?: MiraBack })`: `rail` = from the top; `chase` = her letter leaves her hand again; `back` = the page is caught, she comes for it; `given` = stage `near`, `given` true, no lines said again; `hanging` = as `given`, then her last line written at once (`last` goes to `whole`).
- `morningClock(N, C, from?: { t: number; own: number; his: number; done: number; leaves: Leaves | null; given: boolean; hung: boolean })`. `done > 0` must leave `virgin` false. `t` is `playT`, so `$.playT` in the run must be set too. The counts `made`, `acts`, `said` begin at 0 again on both sides.
- What is put back must go through `hers(() => ...)`. A thing put back that counts as his would call the Warden under her hanging line: a reload would lose Mira.
- `hers(...)` things marked in `__vlPlay.things` (a flag `hers: true`), so that her twelve are not kept as his six.

**IN1, `src/city/inward-place.ts`.** `restore({ opened, solved }: { opened: number; solved: boolean })`, called after `enable()`: sets `opened`, `solved`, `openedOnce = true`, the opened locks as opened, `closeAt = -1`; with `solved` also `o.onGhosts()`. No sound, burst or line.
**IN1, `src/city/seal-place.ts` (after TS4).** `restoreOpen()`: `state = 'won'`, `open = 1`, `root.userData.opening = 1`, `root.visible = false`, `o.inward.sealed = true`, `o.inward.openBeyond()`. No line, sound, burst or `onWon`.
**TS4, `src/city/trap-place.ts`.** `restore('closed' | 'open')`. `closed`: as `close()` with `k = 1`, `state = 'closed'`, no swell and no line. `open`: `state = 'open'`, shell and light hidden, no walls. It cannot stay `off`: `listen()` in the run answers a guessed word only when it is `closed` or `open`. (Today's `?pf3=` starts leave it `off`.)

**AF1, the scene (`warden.ts`) and the loss (`play-loss.ts`).**
- `$.sceneLeaves()`: the world as the scene leaves it, at once and silent. From today's `doStep`: Mira hidden, `offering`, `stepping`, `speaking` false, `directed` gone; `state` = hold false, still 0, white 0, drain 0, gaze null, keep `[mira, dome]`, after `F.follow.ids`, follow 1; `lf.alarm` and `lf.hush` null; dome and glow hidden; the Warden hidden; crowd released; `zipVoice(true)`; `quietTo = F.after.later`; music hold .45; traffic on; `cutscene` off; say line shown; `sceneT = -1`, `phase = 'after'`.
- `$.lose({ quiet: true })`: as `lose()` without his line, without whitening or falling letters, without `onLost`; the page on the ground only if `page === 'ground'`.
- The scene passed on purpose (`seenScenes.has('warden')`): jump to `lose()`, `sceneLeaves()`, `trap.close()`.
- The page on him: `keeping.part('page', () => ...)`.

**GT2 / lab.** An end each for the Gate and the lab to jump to. `AFTER_END` sends Continue on a finished game to the open seal; free play can change that one line.
**JG1.** A jump over an unsolved gap leaves him past it with nothing solved. The save would set him back before it. If the jump may cross, it must tell `crossed`.

## Lines for the core (places as after the split of 23:27, 23 December)
For QM1. None of these is in the checkout.
1. `src/city/play.ts`, after `const engine = createNgram(2);`:
   `const heard: string[] = [], read0 = engine.read; engine.read = (text, weight) => { heard.push(text); return read0(text, weight); };   // (task SV1) what his engine has read, for the save`
2. `src/city/play.ts`, in `api`, after the line with `get met() { return [...met]; }`:
   `get metCount() { return metCount; }, get heard() { return heard; },   // (task SV1)` (`metCount` is on `$` already; the save reads the api)
3. What would make a thing again (without it a red whale comes back as a plain one):
   - `src/city/play-ctx.ts`, in `interface Thing`: `said?: string; /* (task SV1) */`
   - `src/city/play-making.ts`, in `interface PlayMaking`: `saying: string;   // (task SV1)`; after `let lastMade ...`: `let saying = '';   // (task SV1)`;
     in the builder's `return`: `get saying() { return saying; }, set saying(v) { saying = v; },   // (task SV1)`
   - same file, in `say`, after `const words = ..., content = ...;`: `saying = content.join(' ');   // (task SV1)`
   - same file, in `addThing`, in the literal of `t`: `said: saying, /* (task SV1) */`
   - `src/city/play-rows.ts`, in `makeRow`, after its first line: `$.saying = row.filter(p => p.kind !== 'moment').map(p => p.word).join(' ');   // (task SV1)`
   - `src/city/play.ts`, in `api`'s `things`, after `word: t.word,`: `said: t.said, /* (task SV1) */`

Without 1 and 2 the save still opens: `whatStands` names whose lines to read again (`heardFrom`), and each word counts as met once.

The run needs nothing from QM2 any more: after the split `$.phase` (`first-run.ts`), `$.playT` (`run/morning.ts`) and `$.sealOpenAt` (`run/return.ts`) have setters.

## For the owner of `src/lost-screen.ts` (UI1): the first proposal, replaced below
The import becomes `import { levelSave, save } from './save';   // (task SV1)` and `kept` becomes
`const kept = () => !!(new URLSearchParams(location.search).get('level') === 'city' ? levelSave : save).loadVerified();   // (task SV1)`
Land it together with the title's Continue, not before.

## Second part (24 December): written, in new files of mine; nothing in the checkout calls it
- `src/run/resume.ts` (`buildComingBack($)`, a part of the run): starts the save, Continue (`start('back')`), safe ground, the seen scene passed by the hold.
- `src/city/play-return.ts` (`putBack($, standing)`, `putBackThings($, things)`): the words, page, shell, open problems, pool, seal; the morning's things. (`city/play-resume.ts` is the test starts: not touched.)
- `src/save.ts`, new: `levelRun()` (is this page the first level?), `savedGame()` (what Continue goes back to, and its name), `straightBack` (a change of quality opens the page straight back in play, once).
- `tools/probes/sv1-wire.py <copy>/src [--check]`: every line in files that are not mine. It writes only under `_scratch_review`, all or nothing. QM1's lines above are in it. JB1 applies it, last.
- What it puts in: play.ts, play-ctx.ts, play-making.ts, play-rows.ts, run-ctx.ts, first-run.ts, story.ts, title-first.ts, index.html (title), main.ts.
- main.ts: Start leaves the old story's save alone on this level; Continue; the tab's name (PH1-R5); an address that is already that address reloads (PH1-R18, both places); `__vlShadowRedraw` (AS1-R5); no graphics card over the play (`gpu-hint`, `gpu-toast`), Settings keeps the way to the fast card; a city that did not come says so (PH1-D5); quality and "Return to title" write the save first.
- Not in it: MI1-D1's line (it is in `mi1-wire.py`), RD1's lines (its own script), UI1's `kept()` line (below).

(What a return does today: see "Third part". The list that stood here was from before the others' entries existed.)

Checks, 24 December (Claude Opus 5.6):
- `sv1-places.mjs`: 51 of 51. `places.txt` is the new print.
- `sv1-wire.py`: every place found, written, and the whole wired tree type-checked with 0 errors, twice: on a copy of today's `src` (`_scratch_review/sv1/copy`) and on a copy of `_scratch_review/jb1/chain/src` as it was at about 00:52 (`_scratch_review/sv1/copy2`). JB1 was still changing its chain.
- `sv1-reload.mjs`: syntax only. No build, no window.
- The two copies hold a link to `node_modules`: never delete them through it.
- JB1's copies have no `index.html`: there the script leaves the title and says so. The tab's name needs that line in the page that is built.

## Mended, 24 December (two readers; `qa/reviews/review-SV1-1.md`)
- SV1-D1: Continue on a finished game keeps `end` (`resume.ts` gives `from: 'end'`).
- SV1-D2: `keepLevel({ aloud })`; Continue hands on that his first word aloud was said.
- SV1-D3: each part's value is turned into JSON inside its own guard; a bad one is left out alone and told once.
- SV1-D4: `heardFrom` is three lists (`court`, `pool`, `seal`): `lily` is in two.
- SV1-D5: a save with a newer version is left by an untouched morning, and copied whole to `bellweather.first-level.save.later` before this build writes over it. Nothing reads that copy yet.
- SV1-D6: `given` counts a lent word for voices only.
- SV1-D7: the fisher and the sleeper count as heard once the pool, or the seal, is done. With two locks open he must hear the fisher again.
- SV1-D8: the stale file names in `keeping.ts` and here.
Each but D8 has a check in `tools/probes/sv1-places.mjs`.

## For MI1, IN1, TS4, LW1: nothing is asked any more
All are there (25 December): `hersMakes`, `openWelcome` with `takeMorning`, `inwardPlace.restore`, `trap.restore`, `seal.restoreOpen`, `spokenBefore`.
## For AF1
- `$.lose({ quiet: true })`, `$.sceneLeaves()`, `$.passScene()`: as asked on 24 December, still optional (`resume.ts` does the work with the scene's own steps).
## For UI1 (`src/lost-screen.ts`; land it with this script, not before)
- line 1: `import { savedGame } from './save';   // (task SV1)`; line 9: `const kept = () => !!savedGame();   // (task SV1)` (this replaces the two lines proposed on 23 December)
## For GT2
- `$.passGate(): void` and an end for the lab (`window.__vlLab.pass()`): to the scene's last picture at once, its own end called once. The seen marks `gate` and `lab` are kept already; the hold is not joined to them yet.
## For FM1
- The film still ends on any tap after its first seconds (`holdInput`). The mark `film` is kept; the hold is FM1's to join.
## For JG1
- A jump across an unsolved gap must call `$.crossed()`, or the save sets him back before it.

## PH1-D5: whose is it
Not `keeping.ts`: it only writes and reads the save, and runs once the level is in play. The city already reports it: `city.ready` gives `null` when it could not load (`city/city.ts`, its last `catch`), and `main.ts` threw that away in its wait for the place. The line is in main.ts, in my script: `null` before the first picture calls `couldNotLoad()`. If the failure comes after 25 s the game has opened, and it still says nothing. One missing person (MI1-D10) is not covered: that is the loader of people's.

## The run that proves a return
`node tools/lock.mjs logic SV1 -- node tools/probes/sv1-reload.mjs <build>/out quality/sv1/reload [place,place]` (844x390, the Intel chip, muted, a profile of its own). About 16 minutes for all; places: rail, chase, back, given, hanging, shell, out, dark, door, gap, pool, seal, aloud, end, then run=wall. It ends with `SV1 RELOAD n of n as they should be`.

## Proposal: what a returning player is shown (nobody's decision yet)
Nothing written. The lab's light lifts on him with his back to us, already looking the way he was going. After a breath he glances round at the lens's side, as at somebody who has come back, and turns to the way again. The player may walk at once; the first step ends it. In the morning Mira does the same if she is near. It fits "looks and gestures only"; the look itself would be ZP1's.

## Third part, 25 December (Claude Opus 5.6): the code review's rows
Rows A-02, A-03, A-04, A-06, D1-02, D1-03, D2-02, D2-03 of `qa/reviews/code-review-20261225.md`: all stood as written; their status is there.
Changed: `run/resume.ts`, `city/play-return.ts`, `run/keeping.ts` (mine); and marked lines in
- `city/seal-place.ts`: `restoreOpen`, a block at the end of `api`.
- `run/return.ts`: `spokenBefore`. `run/morning.ts`: `takeUp`. `run/morning-clock.ts`: `from`. `city/mira-welcome.ts`: `again`, `api.takeUp`, one line in `tick`.
- `city/play-page.ts`: the setter of `pageState` (put back as caught, the letter stays away). `city/way-out.ts`: `restore`.
- `city/play.ts`: one line, `putBackThings` hands on the page. `first-run.ts` and `inward-place.ts`: nothing.

Checks: types 0 errors; `sv1-places.mjs` 54 of 54; `sv1-reload.mjs` 116 of 116 on the build in `_scratch_review/sv1/copy`. MI1's clock table (`mi1-clock-table.mjs`) says 2 rows are not as expected; it says the same with the clock as it was before this part.

### SV1-R1 to R11 (`qa/reviews/review-SV1-2.md`)
- R1 (Start pressed by mistake replaces a late save): open. It needs a question at Start or a second slot, which is a choice about the title.
- R2, R3: mended (things, Mira and clock come back; TS4's `restore`). R4: mended (`now()` is true when his place is there to come back to). R5: mended in part: the reload run goes through `resume.ts`, `play-return.ts` and `readWindow`.
- R6: mended (`safeSpot` is 'stay' while the seal has him). By reading only. The tide before the duel is not counted.
- R7, R8: open, small. Raise `V` in `keeping.ts` with every new place.
- R9: a stray press does nothing (the hold is 1.4 s). Held walking keys no longer count. By reading only.
- R10: not a fault as I see it: the film's mark says he need not watch it again, and a skipped film is that too.
- R11, GT2-R11: mended by others (ST4: only his feet or his word bring the Gate). At `end`, 6 s after Continue the run still stood at `after`; longer was not waited.
- PH1-D5: mine; as written below, nothing new. JG1's jump over an unsolved gap: not tried.

### Seen and not mended
- Mira's loose page beyond the seal (A-04, 3).
- At the `dark` save he is set down right at the shut door, and says "Rude." (the play's own `door-stop` line) within 6 s of Continue. Left as it is.
- Morning: her twelve, the mother and the one on her shoulder are not put back.

## Not seen
The RTX, full size, sound by ear, a phone. A save made by playing up to a place (the probe laid them in; `given` and `seal` were also reloaded from the save the game wrote). A return from the middle of the ride on the wave or of the seal's duel. A change of quality in the middle.
