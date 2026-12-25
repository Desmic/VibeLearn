Model: Claude Opus 5.6 (claude-opus-5-6)

# Task UI1 notes: the pause card, the title, the pearls

Brief `docs/briefs/task-UI1.md`, 23 December 2026. Build: `bash tools/probes/ui1-build.sh` -> `_scratch_review/ui1/game-a` (one copy, built over; node_modules and public are JUNCTIONS: never remove recursively). Look: `VL_LOOK=1 node tools/probes/ui1-look.mjs <size>` and `ui1-pearls.mjs <size>`.

## Plan
- Pause card, landscape: a rail on the left (place, tabs), the page on the right; the tabs no longer move between pages. Settings in two columns, whole on a phone. Sliders are a stroke of paint with a pearl, switches a pearl on a short stroke, 42 px high at least. Up and down move through it.
- Settings opened from the title: the lab's console, not the town's paint.
- Title: rows of a terminal, one lit bar. The glitch tears the monitor's own picture; the city is not shown before the film shows it.
- Pearls: old ones keep their size (kit/inward-ring.ts).

## Written (all marked `(task UI1)`; the style is one block at the end of `src/style.css`)
- `src/title.ts`: one lit row that follows finger, mouse and arrow keys; `glitch()` tears the monitor's own picture (clones in `.title-tear`), the strong one shows two eyes; the strong one used to be held back for good while the city was still building at 15 s, now it waits; "settings … waiting for the world to load" when pressed early; `bandsToStops` gone.
- `src/kit/menu-tabs.ts`: arrow keys through the menu; `card.dataset.tab`. `src/kit/gpu-hint.ts`: `plainCard`.
- `src/hud-world.ts` `paintPauseCard`: `paintInput` (SB3's file; only this function touched). `src/main.ts`: Back button, `from-title`, each switch beside what it belongs to, the sound switch follows the title's.
- `src/kit/inward-ring.ts`: old pearls keep their size.
- Probes: `ui1-build.sh`, `ui1-look.mjs`, `ui1-pearls.mjs`, `ui1-mock.mjs` (layout only, headless, no game, no lock), `ui1-sheet.py`.

## Seen
- b-5c14c8fbc2ca at 844 in the game: settings, keys and pointer work, start goes to black with no city in it. Journal was unreadable on the dark and the page ran 68 px over: both mended after it.
- b-0a000134448d at 844 (RTX look runs): every page of the card, keys, a click on a slider, a switch, Escape back; the title, its tears, the eyes, credits, five rows, Settings pressed before and after the city is built, Start to the lab's lines; the seal's three exchanges for the pearls. Sheets `quality/ui1/pause-844.jpg`, `title-844.jpg`, `pearls-844-before-after.jpg`.

## New faults, not mended
- UI1-D1: the pause card's Play page lists the frozen old game's chapters and experiments (skiff, isles, labs): `src/worlds/play-modes.ts`; `quality/ui1/pause-844.jpg`, second still. Desmic asked for the page on 11 Oct, so it stays until he or the supervisor says.
- UI1-D2: the Journal page counts the old game's 26 misfires in places the new level does not have (`quality/ui1/pause-844.jpg`, fourth still).

## Second pass, after the review (23 December, `_scratch_review/sup/review-UI1.json`; rows UI1-R1..R9)
- **The developer switch is `pages=old`** on the address: in the first level (`level=city`) the pause card has Game and Settings only; with the switch the old game's Play page and Journal are there again. Any other level shows them as before. Nothing was deleted; `src/worlds/play-modes.ts` and the misfire data are untouched (the supervisor's decision on UI1-D1 and UI1-D2).
- R1 `main.ts`: `pause()` on the title shows the settings page; Escape does nothing once a run was asked for (`title.starting`). R2 `menu-tabs.ts`: buttons of the card outside the pages (Back) are stops of the arrow walk, which goes round when no tabs lead out. R3: the tabs' keys go on up to the painter. R4 `style.css`: under the card only the world's picture stays. R5: the style writes on or off after the switch. R6: `--top`, one top line for the rail and every page. R7: the title's own monitor (scan, header), rows with the lit bar and caret, block sliders, [on]/[off]. R8: `.gfx-foot`, the test in small words beside the build id. R9: `hud-world.ts` clips the stroke's washes to its heel; Medium has a wider stroke.
- Probe: `VL_CHIP=intel node tools/probes/ui1-keys.mjs [<build>/out]` (does it work; PASS or FAIL a line). `ui1-look.mjs` now walks the pages by keys first.
- Seen in the game on b-2ebd8d4876b0: `ui1-keys.mjs` ALL PASS (`_scratch_review/ui1/keys-after.log`; the old build fails the same checks, `keys-before2.log`); RTX look runs at both sizes, sheets `quality/ui1/pause-*.jpg` and `title-*.jpg`. After those stills, style only and seen only in the mock: more room between the Sound and Music switches, [off] clear on a lit row, and Back no longer lies over the frame-rate test when the settings page is taller than a phone (UI1-D3).
- UI1-R10 (Continue with a real save) is not mine: it waits for the task that gives this level a save.

## Proposal, not for now
- A page of the pause card from the new level: the words Zip has kept, as pearls with where he first heard each. The words belong to tasks WK1 and SY1; ask them first.

## Third pass (23 December; rows UI1-R11..R20 of `_scratch_review/sup/review-UI1b.json`, FS1-R8)
- R12 `main.ts`: Escape on the title while the city is still being built presses the title's own Settings row (settings open when they can); `pause()` takes the early title as the title.
- R11, FS1-R8 `src/lost-screen.ts` (new) + `.no-picture` in `style.css`: lost graphics, no graphics at all, and a city that did not load are written on the lab's monitor inside #loading. "Your progress is saved." only where something is kept (`kept()`: never in the first level, which does not save yet; the saving task changes that one line). Escape does nothing while it stands (it closed the card and let the game run with no picture); the card under it is inert. Checked by `tools/probes/ui1-lost.mjs`.
- R16 `kit/air-letters.ts` `paintRow`: the body gives out lane by lane. **Everybody who draws through it:** the pause card's rail, buttons, slider and switch strokes (`hud-world.ts`), every spoken line in paint and every choice under one (`air-letters.ts`, two calls). Nothing else calls it.
- R17 `hud-world.ts`: strokes thin out before the canvas's right side; a switch's canvas has room for the pearl's glow.
- R13, R14, R15, R18, R19 `style.css`: air before [off]; "Volume" between the switches and the sliders; the fast-card button is a row with the caret; "Changing reloads the scene." beside its own heading; low screens get it on the heading's line and a tighter foot.
- `ui1-keys.mjs` writes each build's stills into its own folder and presses Escape during the load; `ui1-all.sh <WxH>` runs all looks of one size in one hold.
- Seen, b-d53eef6f8394 (the pause pages with the last style.css touch, the two sound switches shorter): RTX look runs at 844 and 1920 (title, its settings, both pause pages, lost graphics in play and in the film): `quality/ui1/round3-{844,1920}.jpg`. Logic lane at 844: `ui1-lost.mjs` (lost in play, with the card open, in the film, given back) and `ui1-keys.mjs` (Escape during the load), ALL PASS: `quality/ui1/round3-lost-with-card-logic-844.jpg`, `round3-builtin-chip-844.jpg`.
- UI1-D4 (open, tooling): `build.sh` empties `out/` first, so building over a copy while a probe of it is queued or running breaks that run (b-d48232102e95 also held a half-edited `mira-welcome.ts` that could not load; rebuilt).
- Not seen: "switched off 3D graphics" and "could not load" in the game (mock only for the first); lost graphics given back with the card open.

## Fourth pass (23 December, afternoon; `_scratch_review/sup/followup-UI1c.txt`, rows UI1-R21..R33, WL1-D3). Build b-8acd66aa2079 + `style.css` copied over it
- **R21 with WL1-D3, one fault:** the end of the load hid #loading while the message stood in it, and the loss had opened the pause card. `main.ts`: both listeners now stand right after the renderer is made (they came after the city was built: a loss before that was never answered and never given back). Before the first picture (`drawn`) nothing is paused; the load waits for the picture (`pictureBack`, `timesLost`) and builds the programs again. After it: the programs are asked for together with the message still up, then the picture is drawn, then the message goes (they were built one by one inside the first picture: the long standstill).
- R22: an open card keeps its page; the row that had the keys gets them back. R23: `title-first.ts` listens for Escape from the page's opening until `ready`.
- R24 brackets on the fast-card row, its arrow only when lit. R25/R27 the note's words. R28 "The picture dropped out." R29 columns level (not on a low screen that has the fast-card row: no height). R31, R32, R33 `style.css`. R30 marks. `index.html` caret 14.3em (FS1).
- R26 `paintRow`: outermost lanes give out first; each bristle starts inside its own lane on that lane's line and leaves it slowly; the wet edge ends with its lane.
- Probes: `ui1-lost.mjs` (12 scenes, listed at its top), `ui1-lines.mjs` (spoken lines and a choice), `ui1-keys.mjs` presses Escape once.
- The help link (Desmic, 23 Dec): read only, nothing built; what it takes is in the report of this pass.
- Then the inbox (`_scratch_review/sup/inbox/UI1.txt`), build b-50ef52254b79: PH1-R17 (`title-first.ts`: an Auto that names its level brings the title before the city), PH1-R24 (`main.ts`: the words when a browser gives no 3D), SB3-R8 marks. LW1-R26 is a remark, not done. FS1-R13 waits for FS1's exact line.
- **`couldNotLoad(line?)` in `src/lost-screen.ts`**: the lab's monitor with "The game could not load." for any task. Called while the city loads it also holds the load. It does not pause a game already in play, and graphics given back would clear it. Nothing but a failing `buildWorld` calls it today: a missing file of the town or of a person does not.
- Help link, by reading only. Corner words: a new `<a>` beside `#pause`, its own touch area of 44 px (the pause mark itself is drawn 30x24), kept off the drag that looks around, hidden with the film. Pause row: `index.html` or `menuTabs(card,{game:[...]})`; `paintPauseCard` in `hud-world.ts` paints only `button`, and the row rules in `style.css` are for `button`; the arrow keys already take `a[href]`. Title's settings: `#menu.from-title button` rules likewise; at 844 the left column is full when Resolution and the fast-card row both show. Open it by a real `<a target="_blank" rel="noopener noreferrer">`, the game paused first; a phone may drop the game's tab meanwhile and the first level keeps no save.
- Looks on b-50ef52254b79 (RTX, 23-24 Dec): all pass at both sizes: no 3D, could not load, the title before the city on Auto, lost after Start (the film plays on). `couldNotLoad()` during the load holds it (844 only). Sheet `quality/ui1/round4-final.jpg`.
- **UI1-D5, open, SB3's code** (b-50ef52254b79, 844x390, `quality/ui1/round4-lines-over-time-844.jpg`): long spoken lines keep fading out and changing place (three lines of Mira's at least three times in 14 s, with the speaker's point at Zip's head); a choice of three covers the pause mark.

## Fifth pass (24 December; `qa/reviews/review-UI1-2.md`, rows UI1-R34..R39; model Claude Opus 5.6). Read and type-checked only: no window this round
- R34, R39, MI1-R21: `lost-screen.ts` remembers that something could not load (`loadFailed`); `main.ts`'s two listeners then leave the monitor alone. `tools/hosted/level.js` (PH1's) calls `noPicture` itself and so is not remembered: it should call `couldNotLoad`.
- R35: graphics lost during the first-visit measuring: measured again when they are back, nothing kept from the lost one.
- R37: the title comes before the city whenever nothing will be measured (`quality().choice !== 'auto' || autoWasMeasured()`, main.ts's own condition); a measured Medium replaces `auto=measure` in the address. On the hosted page the hash keeps `auto=measure`.
- R38: with something already pressed on the early title a changed graphics card is taken up at the next visit, not by reopening the page now.
- R36: the mock's words. FS1-R13: Continue uses `lab.lifted(begin)`.
- TQ1-D3 is TQ1's. Probe scenes for later: `ui1-lost.mjs <WxH> noload-back auto-kept`.
