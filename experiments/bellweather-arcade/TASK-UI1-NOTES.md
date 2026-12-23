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
