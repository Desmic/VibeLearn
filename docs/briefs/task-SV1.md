# Task SV1: Coming back

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then `docs/START-HERE.md`.
Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-SV1-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade`; line numbers are of 23 December, about 17:00, and move: find things by name.

## Why

No design page asks for a save in this level; the gap was found by what a player would feel. What Desmic has said is what it
serves: players should "want to play they want to invest their time in story as well" (21 December, `docs/DECISIONS-20261210.md`), and "We cannot
proceed without the player's input ... Without clear input, how can they lose Mira?" (23 December, same page). Today the
level throws that time away.

The gaps this answers (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the titles):

- **The new level never saves / Nothing of the first level is saved:** a reload, a dropped tab, a quality change or "Return to
  title" costs the whole level, though the game has a line that says "Your progress is saved."
- **The title's 'Continue' belongs to the old game** (also FS1-D1, UI1-R10): a save of the old story drops the player in the new
  city; "call Mira" stands about 5 s and breaks up, then there is no prompt and no goal.
- **'Back to safe ground' always sends the player to the start,** 40 to 50 m back from the pool or the seal.
- **On a second play only the film can be skipped:** the Warden's scene, the Gate and the lab must be sat through.
- **The browser window names the game 'conservatory study'** (PH1-R5), and **a plain web card about graphics cards** can appear
  over the play.

## What the player gets, most felt first

1. **You come back to where you were.** Close the tab at the pool, open the game, press Continue: the lab's light lifts and Zip
   is standing by the water, with the words you had found, the dark cleared, the door open, the gap crossed. It holds for each
   stretch: the morning, after the scene (the shell, then the page), each open problem solved, over the gap, the pool, the seal.
2. **The morning comes back as a morning.** Mira is there, with her line as it stood: hanging if it hung, the page given if she
   gave it. The Warden never comes because somebody reloaded. What the player made standing where it stood would be lovely; if
   all of it costs too much, keep the few newest and say so.
3. **Nothing you do in the menus costs you your place.** Changing quality brings you back into play, "Return to title" can be
   undone by Continue, and a phone that drops the tab loses seconds, not the level.
4. **"Back to safe ground" is near:** the last clear ground of the stretch you are in.
5. **A scene you have seen can be passed.** Suggestion: the same press that passes the film.
6. **The game tells the truth and speaks as itself.** "Your progress is saved." appears when it is; the tab says
   "Bellweather · The First Words"; the graphics card advice is out of the play; a city that did not arrive says so.

Whether a returning player is shown anything of what they left (a look, a line, the last picture) is nobody's decision yet.
Propose it, with a drawing or a few sentences; do not settle a story fact.

## What exists to build on

- `src/kit/save.ts`, `createSave(keys, progress)`: `set(at)`, `load`, `loadVerified`, `clear`, and `keep(key, get)` / `kept(key)`,
  which store anything beside the checkpoint. It writes only on `set`. With a spec that requires nothing, `loadVerified`
  passes every checkpoint. It never throws without storage. It is probably enough as it is. It wants three keys (`save`,
  `learning`, `decided`; today's are `GAME.storage` in `src/game.ts`): only `save` needs a new name. With the other two shared, what
  was answered before still counts as answered (`src/main.ts`, about 1121, reads them through the old `save`).
- `src/save.ts`: today's `save` and type `Checkpoint`, for the old story's eight places. `src/story.ts`, `src/title-first.ts`,
  `src/lost-screen.ts` and `src/main.ts` import it.
- `src/worlds/first-words-progress.ts` **already exists**: `FIRST_WORDS_PROGRESS`, the old game's spec, read by `src/game.ts`.
  Leave that export as it is and put the new level's beside it.
- **Part-way starts that already work, as tests** (`src/city/play.ts`, from about 1529): `?pf2=lost`; `?ag1=trap` (`lose()`, then
  `trap.close()`); `?pf3=gap`; `?pf3=inward` (over the gap); `?pf3=seal`. In `src/first-run.ts`, the end of `start(from)`:
  `warden`, `gate`. They show what each place needs. They are not whole:
  - The `pf` starts leave the run's `phase` at `play`. The seal's opening is only acted on when it is `after`, so a player
    resumed that way would open the seal and nothing would follow.
  - They skip what the Warden's scene leaves behind (faces, colour, Mira gone). That is set step by step in `doStep`
    (`first-run.ts`, about 170), and must be right after a resume.
  - `pf3=seal` sets `ghostsOn` without solving the pool. `src/city/inward-place.ts` has `opened` and `solved` as getters only:
    nothing can put them back.
  - They leave out the powers and words met on the way: `met`, `borrowed` and what his engine has read are filled by hand there, a few
    words only. A real save has the player's own.
- **What can be read:** `window.__vlPlay` has `phase`, `things`, `page`, `met`, `borrowed`, `problems`, `inward`, `ghostsOn`, `trap`,
  `seal`, `regained`. `window.__vlRun` is the run.
- **The morning (MI1; not wired in the checkout):** `TASK-MI1-NOTES.md`, `src/run/morning-clock.ts` (`MorningFacts`, `counts`,
  `facts`), `src/city/mira-welcome.ts` (`state.stage`: waiting, start, comes, near, gap, mine, mother, back, chase, reads, hold,
  quiet, last). The scene is one generator that runs from the top and the clock's counts live inside it. Neither can start
  part-way, so MI1 must give each a way in.
- **The title:** `src/title-first.ts` reads `save.loadVerified()` and offers `PLACE[saved.at]`; `src/main.ts` about 1561 passes `resume`
  to `story.start(at)`, and Start calls `save.clear()`. `story.start(from)` (`src/story.ts`, about 2047) skips the run whenever it is
  given a checkpoint: that is FS1-D1. `lab.lifted(begin)` (`src/film/lab-first.ts`) now takes the call that sets the saved game
  going, so it does not run behind the dark (FS1-R13); `title-first.ts` does not pass it yet.
- **Safe ground:** the `#restart` handler (`src/main.ts`, about 1419) asks `story.safeSpot()`, which returns null for the run.
- **After the split** (`docs/briefs/task-SP1.md`, "Announcements"): `LEVEL.on` tells `sceneOver`, `pageRead`, `solved`, `crossed`,
  `sealOpen`, `gate`, `labOver`, `made`, `playTick`. No moment tells that the pool is solved: read `$.inwardPlace.solved`.

## What starts now and what waits

**Now, with nobody else's file touched:**

- `src/worlds/first-words-progress.ts` and `src/save.ts`: the new level's places, their names, what is kept at each, and a save of
  its own under a new storage key. The old save stays where it is, unread by this level and never deleted.
- `src/run/keeping.ts` (new; entry `keepLevel()`): reads the level and writes the save, at each place and when the page is
  hidden or closed. Also a plain function from a save to "what must stand", which can be printed as a table without a window.
- Try both in your copy through `tools/probes/sv1-wire.py` and `sv1-build.sh` (pattern: `mi1-wire.py`, `mi1-build.sh`). The wiring
  may join the title, Continue, the existing test starts and the run's `phase`, in the copy only, so that one real reload is seen to
  come back. In the copy a save from the morning can simply go back to the start of the morning, the film passed, until MI1's entry exists.
- The point where he stands on return, one for each stretch, as data beside the places: "Back to safe ground" will use the same points.
- To know: AF1 is briefed to have Zip pick up Mira's page and keep it on him, and IN1 is reworking the pool. So what is kept at a place
  is best easy to add to, with a save from before the addition still opening.
- In your notes, the exact entry you need from MI1 (scene and clock), from the pool's next owner, IN1 (the locks) and from AF1 (the
  world as the scene leaves it; an end that can be jumped to). Early, so the
  supervisor can hand it to them.

Then stop and report.

**Waits:**

- **For the split (SP1), on the supervisor's word:** `src/city/play-resume.ts`, `src/run/resume.ts`, the run's lines in `src/story.ts`
  (`start`, `safeSpot`). Listen with `LEVEL.on` in place of polling. The morning's return also waits for MI1's wiring and entry.
- **For UI1 and FS1:** `src/title-first.ts`, `index.html` (its title still says 'arcade study').
- **For UI1 and CM2:** `src/main.ts`. You have it first of this wave, then HN1, so keep the turn short:
  - Continue, Start, the quality change and `#restart` joined to the save. Start should no longer clear the old story's save.
  - PH1-R5: the tab's name when `level=city` (about 193).
  - PH1-R18: a changed graphics card sets an address that may already be that address, and the page waits on black for ever
    (about 1539). If it is the same, `location.reload()`. The same guard where the measured level is set (about 1544).
  - PH1-D5: with every file under `/city/` missing the game plays on in silence. Decide which missing files count as a failed
    load and call `couldNotLoad()`. MI1-D10 belongs here: Mira's own file failing shows only in the console.
  - AS1-R5: a small call by which the play asks for one redraw of the shadow map when a standing thing is made or moved
    (`shadowMap.autoUpdate` is false). QM1 has the `castShadow` half; SY1's part will make the call.
  - The `.gpu-hint` card (`gpuHintTick`, about 1359; words in `src/kit/gpu-hint.ts`) and its twin `.gpu-toast` (about 1560, shown after the
    card has changed): out of the play. Suggestion: into the pause card, whose settings already have the ways to the fast card (about
    1338); the gap list's other idea is the lab's console saying it.
  - MI1-D1: MI1's one line in the dream line's `free`, so Enter works while Mira's lens is on (text in `mi1-wire.py`).
- **For AF1, GT2 and the lab's owner (SB3 today, then GT2):** passing a seen scene. You keep the "seen" mark; they give the scene an end to go to.

## Files

- **Yours now:** `src/save.ts`, `src/worlds/first-words-progress.ts`; new: `src/run/keeping.ts`, `tools/probes/sv1-*`, `quality/sv1/`,
  `TASK-SV1-NOTES.md`; the build copy `_scratch_review/sv1/game-a`.
- **Yours later, on the supervisor's word:** `src/city/play-resume.ts`, `src/run/resume.ts`, `src/story.ts` (the run's lines),
  `src/title-first.ts`, `index.html`, `src/kit/gpu-hint.ts`, `src/main.ts`.
- **Read, not edited:** `src/kit/save.ts`, `src/kit/progress.ts`, `src/game.ts`, `src/kit/menu-tabs.ts` (`goTo`), `src/quality.ts`. If the
  kit's save truly needs more, write the change in your notes.
- **Others':** `src/city/play.ts` (QM1), `src/first-run.ts` (QM2), then SP1 for both; `src/lost-screen.ts`, `src/title.ts`, `src/style.css`
  (UI1); `src/film/` (FS1, HA1); `src/city/mira-welcome.ts`, `src/run/morning-clock.ts` (MI1); `src/city/inward-place.ts` (WL1, SB3, then IN1);
  `src/city/trap-place.ts`, `seal-place.ts` (TS4); `src/lab-scene.ts` (SB3); `src/people/real-people.ts`, `src/kit/world-walk.ts` (MF2).
- **For UI1, one line:** `kept()` in `src/lost-screen.ts` returns false for this level. Give UI1 the line that asks your save. With it goes
  UI1-R10: Continue cuts hard from black to city, and five title rows are about 34 px high on a phone.

## Decided already, and not yours to decide

- Supervisor: the level's save has its own key and old saves are left alone; you have `src/main.ts` first; a save from the morning
  returns to the morning.
- The names on the Continue row are yours to propose. They are read before the place is seen, so they might give nothing away.
- Desmic's, and open: whether Zip's v5 body becomes the default. Only then does the `?zip=` pick change (`ZIP_PICK` in
  `src/main.ts`, about 257, and its twin in `src/stage-clips.ts`, about 79), with `?zip=v4` to compare.
- Desmic's: when the level goes public. The bare address still opens the old study, and that goes with publishing. Leave it.
- Desmic's: what follows the game's name at the end. Keep that the level was finished, and let Continue after it be easy to change.
- Words of self-harm stay as today (nothing is made, Zip is silent). A sentence the guard refused is not worth keeping in a save.
- To know, not to mend: `src/kit/world-walk.ts` passes over a bone set to the same turn as the frame before, even if the body went
  to rest in between (HA1-D1). If a resumed person stands wrongly, look there first.

## What to show

- **Now, no window:** `quality/sv1/places.txt`, printed by a script: each place, what is kept, what stands on return, and what cannot be
  restored yet and whose entry it needs. Include an old-story save, a damaged save and no storage at all.
- **Now, logic lane (`VL_CHIP=intel`):** one run in your copy that plays or jumps to a place, reloads, presses Continue, and compares
  `met`, `problems`, `phase` and where he stands. `openGame` in `tools/probes/lib/player.mjs` starts without the title: pass
  `query: { title: 1 }` (the `cont` case of `tools/probes/fs1-start.mjs` presses Continue on a save written by hand). It has a browser
  profile of its own, and what is stored lasts through a reload of the same page.
- **Now, from that same run:** `quality/sv1/reload-844.jpg`, one sheet: just before the reload, the title with its Continue row, a few
  seconds after Continue. It shows that he is back where he was; how it looks is judged later on the RTX.
- **Later:** one look run at each size (844x390, 1920x1080), one sheet each: every resumed place a few seconds after Continue beside
  the same place reached by playing; the title with its Continue row; safe ground at the pool.
- Say plainly what was not seen: a real phone dropping a tab, the hosted page, the sound on coming back, and any place reached only
  by a shortcut.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **One redraw of the shadows (AS1-R5).** SV1 makes `window.__vlShadowRedraw()` in `src/main.ts`; SY1 calls it with `?.`
  from `play-making.ts` when a standing thing is made, changed or taken back.
- **The wall ride's lines in shared files.** RD1 writes them, SV1 puts them in during its turn: in `src/story.ts` (after the
  split) what the run hands to the ride; in `src/main.ts` the `input` and the lean for the play, `move()`, and the ride's
  `leave()` before `#restart` places him. They land together with RD1's wiring (LW1-R11). If SV1's turn at `src/main.ts` is
  over, they go to HN1, then TQ1.
- **Passing a scene on purpose.** FM1 makes `src/kit/hold-to-pass.ts`, entry `holdToPass(...)`, with no game content. SV1
  uses the same one for scenes already seen; HN1 lets a pad's button drive it. Until FM1 has reported, SV1 and HN1 plan for
  it and do not write a second one.
- **Putting the pool back.** When `src/city/inward-place.ts` is IN1's, IN1 adds `restore(saved)`, which puts back what
  `opened` and `solved` gave when the level was saved, without playing the opening again. SV1 calls it from
  `play-resume.ts`.
- **Knowing that he is in the air.** JG1 puts `window.__vlLeap` on the page with `up` (true from leaving the ground to landing),
  `from` (the last ground he stood on) and `down()` (sets him down). Others read it with `?.`, so they work before it is in. SV1 saves
  `from` and not a place in the air; for IM1 `up` counts as the player stirring, a jump on the spot too.

If something in this brief cannot be done as written, stop and report instead of working around it.
