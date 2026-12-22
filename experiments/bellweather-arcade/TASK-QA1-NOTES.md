# Task QA1 notes: the ledger rows and the daily log

Model: Claude Sonnet 5.6 (claude-sonnet-5-6). Brief: `docs/briefs/task-QA1.md`. 22 Dec 2026, written about 18:20. No git changes, no game, no build.

## Where things went
- AV4's 62 rows stay in `quality/av4/ODDITIES.md` (not in git). Only status cells were added to: old text kept, newer word appended after ";" or "→". A copy as it was: the session scratchpad, `qa1/ODDITIES.before.md`.
- `qa/README.md` names no single file that collects rows (`qa/defects.jsonl` is "Later (not started)" and was not made). So the other sources' rows are here, under "Defects found", with ODDITIES' columns. The supervisor may move them.
- Evidence paths are relative to `experiments/bellweather-arcade/`, except `docs/...` and `_scratch_review/...` (repo root). Paths are as the source gives them; where a source gives none for a row, the notes file or folder of that task is given.
- "not given" = the source has no such field. "no id in source" = none was invented by the worker; the supervisor then gave those rows ids D1222-01 onward (22 Dec, in the order they stand here), so every row can be named. Workers running per STATE 22 Dec 18:16: FZ1, PS1, MR1, LN1, LD1, GT1, LX1, TS2, QA1.

## Defects found

### Code read CR2 (found 22 Dec by CR2, `docs/reviews/CODE-REVIEW-CR2-20261222.md`; build d8fe79e; "None of it was watched")

Evidence for all: the review file itself. "cause" holds CR2's "smallest mend".

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| CR2-01 | `src/city/play.ts:391` with `:455-457` and `:491`; d8fe79e | not given | **A streamer, lamp or bloom hanging in front of the lens no longer draws in when a word falls, and can hang across the letters.** After the loss, say a word he lacks with such a thing nearer the lens than he is. `gather()` leaves the thing out of the weighing and adds it to `folded`, trusting `tickFold` to shrink it. SW3 made placing take several frames, and `newest` is set only in `land()`. So `tickFold`, later in the same tick, finds no fresh word, sets the scale to 1 and deletes the thing from `folded`. Nothing adds it back when the word lands. It still works only when another word fell less than 5 s before. The depth picture may steer some words clear. | not given | traced | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: Return the found things from `gather()` with the ask; add them to `folded` in `land()` where `newest` is set. | CR2 (read only) | open; given to LN1 (running); l3 with CR2-01 to 04 never run |
| CR2-02 | `src/city/play.ts:959`, `:979-984`; d8fe79e | not given | **A right answer made inside the shell is lost when the shell opens.** Meet a word in the court (phase `words`), then make a light, a burning thing or three fliers within reach of the dark, shell still closed. `checkProblems` returns at once, and it runs only when a thing is made or acted on. After the shell opens only rings are asked again (`strikeOpen`), and only from letter-creature bells (`m.creature && t.kind === 'rings'`, `:1248`). The lamp stands beside the dark and nothing happens until another is made. Three fliers can open the shell and then not count for the dark. | not given | traced | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: When the trap opens, call `checkProblems(t)` once for each thing not gone (phase `words`). | CR2 (read only) | open; given to LN1 (running); l3 with CR2-01 to 04 never run |
| CR2-03 | `src/city/play.ts:431` → `:360` → `:469`; `src/main.ts:1358` (now 1360); d8fe79e | not given | **A whole test snapshot is built every frame after the loss, only to read the view's yaw.** `tickPlacing` calls `tickOwnView` each frame outside phase `all`; its `heading()` calls `__arcade.snapshot()`, which runs `nearestRoute` (121 curve points, each a new vector) and builds a large object. It lasts the rest of the level. Cost not measured. | not given | traced (the work); its ms not measured | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: Give `__arcade` a small `viewYaw()` and read that. | CR2 (read only) | open; given to LN1 (running); l3 with CR2-01 to 04 never run |
| CR2-04 | `src/city/play.ts:336`; d8fe79e | not given | **The first making's shot can still end in a hard cut.** Make a second thing within 4.2 s of the first, standing still. `made()` sets `detail = null` without starting the back glide that `frameMaking` starts on its other endings. If no glide is running then (about 1.0-2.3 s or 3.1-4.2 s in), the lens jumps to the player's view. HT1 lengthened this window from 3.4 s to 4.2 s. | not given | traced | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: Before `detail = null`: `if (detail?.thing) glide.start(MAKING.back, MAKING.over);` | CR2 (read only) | open; given to LN1 (running); l3 with CR2-01 to 04 never run |
| CR2-05 | `src/city/trap-place.ts:188`; d8fe79e | not given | **A heavy thing brought to the thin place a second time gets no answer for two minutes.** `P.again` went from 12 s to 120 s and gates the thud as well as the line. | not given | traced | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: Put 12 s back here: `bark` (`play.ts:84`) already keeps the same line from repeating within `PIECE_TRAP.again` while he is shut in. | CR2 (read only) | open; TS2 running |
| CR2-06 | `src/city/play.ts:231`; d8fe79e | not given | **Tests only: stills and probes driven by `simulate()` show the wrong lens.** `simulate(n)` runs n steps and then the after-camera hook once. The glide and the crowd are capped at .1 s for that call, while the shot's clock moves the whole time. After `simulate(40)` a one-second glide has gone a tenth of its way. Live play is right. | not given | traced | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: In `simulate`, run the hook after each step, or step it one frame at a time around a making. | CR2 (read only) | open; "Notes only" (STATE 22 Dec 16:50) |
| CR2-07 | `src/hud-world.ts:222`; d8fe79e | not given | **Without `hud=world` the glide is never undone.** `lensBack()` is called only from `hudWorld.tick`, and `hudWorld` exists only with `hud=world`. Without it the game's camera eases from the glided pose, so the move drags. `play-local.cmd` always sets `hud=world`, so Desmic's link is unaffected. The file has changed since, in another worker's edit. | not given | traced | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: Call `lensBack` from `step()` in `main.ts`, before `cameraUpdate`. | CR2 (read only) | open; waiting for a free file (STATE 22 Dec 16:50) |
| CR2-08 | commit `a04530b`, `src/first-run.ts:472-476`, `:503`; d8fe79e | not given | **For bisecting only: this commit does not build.** `const openV…` stands inside the `api` object literal, and the seal's lean line sits after `return leanV`. `d8fe79e` mended both. | not given | traced by reading; that commit was not compiled | docs/reviews/CODE-REVIEW-CR2-20261222.md | mend: None. Skip `a04530b` when bisecting. | CR2 (read only) | mended (d8fe79e, per CR2), not re-seen; commit a04530b alone still does not build |

### FZ1 (found 22 Dec by the FZ1 worker, `TASK-FZ1-NOTES.md`; builds before b-b82375b94bff, after b-af70a3c95652)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| FZ1-D1 | see what | not given | The court's repaint (`setInterval(restyleAll, 30000)` and `setTimeout` 10 and 20 s, src/city/court-place.ts:216-219) changes materials that are on screen; their new programs stop the next frame 0.4-1.1 s, wherever the timer falls in the film. Seen in the build before this task too: 974 ms at film 7.18 s (quality/fz1/film-before-1920). Three programs: island-top, Leaves_TwistedTree@blossom, Leaves_NormalTree@blossom | not given | not given | links-a3, links-before, film-before-1920 | not given | FZ1 | open; LD1 running |
| FZ1-D2 | see what | not given | `buildOrbitalSky` (src/sky-art.ts) holds the page 0.9-1.7 s for one 1024x512 picture made pixel by pixel at every load; the sines can be tabulated by row and column with the same result | not given | not given | load-before-profile, load-a2-profile | not given | FZ1 | open; LD1 running |
| FZ1-D3 | see what | not given | Two PMREM environments (src/lighting.ts, src/city/gen-probe.ts) cost about 1.5 and 2.7 s of loading, waiting for their shaders | not given | not given | links-a3 | not given | FZ1 | open; LD1 running |
| FZ1-D4 | see what | not given | The sky jumps from yellow to blue between two pictures 250 ms apart at about film 13 s (board 2), before and after this task alike | not given | not given | quality/fz1/sky-11-to-14s-before-over-after.jpg (top two rows before, lower two after) | not given | FZ1 | open; queued after FZ1 (STATE 22 Dec 16:41) |
| FZ1-D5 | every build | not given | the same Object.create stand-ins are in kit/program-gate.ts (stand, warmVariants, warmNewcomers) and kit/shadow-warm.ts:83; they touch several hundred of the scene's things in every build (445 gate compiles in h6). The same mend there may make every frame cheaper; not measured. | not given | not given | TASK-FZ1-NOTES.md | not given | FZ1 | open; "not changed", gain "not measured" |

### Pool, seal (found 22 Dec; PS1 worker and supervisor)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| D1222-01 | STATE 22 Dec 16:33; pool, 844x390 | not given | Speech still lies over the pool's writing: "I fish at dawn." over the source line of the same words, "Wake me at..." over the ring's words, "Oh. That's... me." over two source lines. At full size the pool is busy at 844x390 | not given | not given | quality/ps1/s1-844/; _scratch_review/sup/s1-bubbles.jpg; _scratch_review/sup/ps1-s1-look2.log; quality/ps1/s1-844/s1-844-a.jpg (path not found) | not given | supervisor | open; PS1 running (mend built as c1, not watched) |
| D1222-02 | STATE 22 Dec 16:33; seal, 844x390 | not given | The seal's first exchange was lost three times and the third three times more (389 s against the worker's 219 s): the stand leaves him 2.8 to 3.3 m from the door, against a 3.2 m limit; whether a player reaches the door comfortably in time is not shown | not given | not given | _scratch_review/sup/ps1-s1-look2.log | not given | supervisor | open; PS1 running (door reach built in c1, not watched) |
| D1222-03 | STATE 22 Dec 14:57; pool | not given | the oldest pearls are small at 844x390 | not given | not given | quality/ps1/b5-844-b.jpg | not given | PS1 | open |
| D1222-04 | STATE 22 Dec 14:57; seal | not given | ring words cross the disc's lower edge while the door's line flies in | not given | not given | quality/ps1/b5-1920-all.jpg | not given | PS1 | unclear in source (listed as weak; no later word) |
| D1222-05 | STATE 22 Dec 14:57; pool, first word | not given | the first word's close shot shows only him | not given | not given | quality/ps1/b5-1920-all.jpg | not given | PS1 | open |
| D1222-06 | TASK-DX1-NOTES.md, run whole-844-1; seal | not given | The seal's third exchange can run on for minutes if the door is touched again and again (230 s). Not looked into. | not given | not given | _scratch_review/dx1/whole-844-1 | not given | DX1 | open |

### Hand-over, film, load (found 22 Dec; HT1, FZ1, DX1)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| D1222-07 | STATE 22 Dec 16:18; hand-over, both sizes; h6 b-28e74a6c1f51 | not given | Not met: no frame over 33 ms | not given | not given | quality/ht1/sheet-h6-1920-hand.jpg | not given | HT1 | open |
| D1222-08 | STATE 22 Dec 16:18; hand-over | not given | the first dropped word is not cheaper (12 to 21 ms over usual at 844x390, 10 and 10 at 1920x1080, single runs) | not given | not given | TASK-HT1-NOTES.md | not given | HT1 | open |
| D1222-09 | STATE 22 Dec 16:18; hand-over, 1920x1080 | not given | frames over 33 ms in the 5 s after control: 10, 15, 7 to 28, 27, 42 (worse: script is 28 to 33 ms a frame while the crowd walks off) | not given | not given | TASK-HT1-NOTES.md | not given | HT1 | open |
| D1222-10 | STATE 22 Dec 16:18; hand-over, about 1.2 s | not given | the lens passes close to a pole at about 1.2 s | not given | not given | quality/ht1/sheet-h6-844-hand.jpg | not given | HT1 | open |
| D1222-11 | STATE 22 Dec 16:18; hand-over | not given | people near the lens go see-through as a dot pattern | not given | not given | quality/ht1/sheet-h6-844-hand.jpg | not given | HT1 | open |
| D1222-12 | STATE 22 Dec 16:18; first making | not given | the making's face shot now starts at 2.3 s (was 1.6) | not given | not given | TASK-HT1-NOTES.md | not given | HT1 | open (listed as weak) |
| D1222-13 | TASK-HT1-NOTES.md; 844x390, 1.9 s, h3-h5 | not given | at 844 the arch's post close by the lens | not given | not given | TASK-HT1-NOTES.md | not given | HT1 | open |
| D1222-14 | STATE 22 Dec 16:18; bells, 844x390; b0 b-662a434bf81e | not given | bells: 23 strikes in 22 s of pushing, some 1 ms apart (the bells' half of AV4-B08) | not given | not given | quality/ht1/b0 (path not found) | not given | HT1 | mended, not re-seen (HT1, d8fe79e) |
| D1222-15 | STATE 22 Dec 16:18; play after the film, 844x390 | not given | FZ1's files slow play after the film: its own line in src/film/cast.ts (warming the whole scene through Object.create stand-ins) | not given | measured | _scratch_review/sup/slow.sh; _scratch_review/fz1/cpu.log | cause in TASK-FZ1-NOTES.md | supervisor, FZ1 | mended, not shown to hold (a9: two of four runs as slow as the fault); not committed; FZ1 running |
| D1222-16 | TASK-FZ1-NOTES.md; start with the title, a7 | not given | the title itself comes about 10 s LATER than before, and those 27 s show only a caret | not given | not given | TASK-FZ1-NOTES.md | not given | FZ1 | open; FZ1 running |
| D1222-17 | TASK-FZ1-NOTES.md; film 45 to 65 s | not given | More frames of 33-50 ms after than before; same-hour A/B queued | not given | not given | TASK-FZ1-NOTES.md | not given | FZ1 | open; FZ1 running |
| D1222-18 | TASK-FZ1-NOTES.md; lab, 1920, a7 b-2cd434158294 | not given | the lab's third line no longer drops its last word at 1920 (it did before this task too) | not given | not given | TASK-FZ1-NOTES.md | not given | FZ1 | mended and seen again (a7 1920); not committed |
| D1222-19 | STATE 22 Dec 12:00; whole run 1920x1080 | not given | 46 lines were shown without a voice and 6 were spoken. 27 of the silent ones are Zip's, 5 are the town's barks and 11 the pool's and seal's, which have no voice in the cast at all, and the other 3 are the gardener's dark-arch line, the bell woman's first line and the Gate's question | not given | not given | _scratch_review/dx1/whole-1920-1/trace.json | not given | DX1 | open; Zip's voice is Desmic's to choose; LX1 running |
| D1222-20 | TASK-DX1-NOTES.md; Warden's scene begins | not given | The recorder itself once took 341 to 402 ms as the Warden's scene begins (a diagnostic tool, not the game) | not given | not given | TASK-DX1-NOTES.md | not given | DX1 | mended, not re-seen (a5 b-50c0a0f758bb, not run) |

### Shell, page (found 22 Dec; FX1, TS1)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| D1222-21 | STATE 22 Dec 08:53; shell, bell place | not given | the shell must answer him: ring "bell" at the arch, hear "Now I know where they are", and walk at a wall that says nothing | not given | not given | quality/fx1; quality/ts1/a4-1920-push.jpg; quality/ts1/a3-844-rest.jpg | not given | FX1 | mended and seen again (TS1, dfad764; supervisor's look, STATE 12:25) |
| D1222-22 | STATE 22 Dec 08:53; page | not given | a thing made in the first 3.8 s after the page comes loose was never asked again, so a quick player's bird had never been sent for it | not given | not given | _scratch_review/av4/av4a-1920-whole.log | not given | FX1 | mended (src/city/play.ts tickPage), not re-seen |
| D1222-23 | STATE 22 Dec 12:25; shell, far side | not given | from the far side of the shell the thin place falls at or past the top edge of the picture | not given | not given | TASK-TS1-NOTES.md | not given | TS1 | open; TS2 running |
| D1222-24 | STATE 22 Dec 12:25; shell | not given | beside the speaking group he is blurred at the edge | not given | not given | TASK-TS1-NOTES.md | not given | TS1 | open |
| D1222-25 | STATE 22 Dec 12:25; shell, west side | not given | pale on pale against the west side | not given | not given | TASK-TS1-NOTES.md | not given | TS1 | open |
| D1222-26 | STATE 22 Dec 12:25; shell sounds | not given | Sounds wanted (stand-ins play now): the wall tightening and its let-go, the thin place giving, its answer to a bell | not given | not given | quality/av5 | not given | TS1 | mended and seen again: heard right as cues (AV5 Part B); in-scene timing not judged |

### Dropped words (found 22 Dec; CS2, SW2, SW3)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| D1222-27 | STATE 22 Dec 04:00; dropped words, 844x390 and 1920; b18 | not given | LANTERN is mostly hidden by his caption, by Zip standing in front and by a pink streamer; at 1920 he stands before LANTERN's T | not given | not given | quality/cs2 | not given | supervisor | mended and seen again (SW2, SW3 b8025c6; sheets sE) |
| D1222-28 | STATE 22 Dec 07:15; dropped words; s11 | not given | LANTERN is whole but its T rests a block high so it reads as LAN / TERN | not given | not given | quality/sw2/sheet-s11-blocks-844.jpg; quality/sw3/sheet-sE-844.jpg | not given | SW2 | mended and seen again (SW3, b8025c6) |
| D1222-29 | STATE 22 Dec 07:15; dropped words, 1920x1080 | not given | GARDEN's G is behind the gate's post | not given | not given | quality/sw3/sheet-sE-1920.jpg | not given | SW2 | mended and seen again (SW3, b8025c6); after a turn not guaranteed |
| D1222-30 | STATE 22 Dec 07:15; dropped words, 844x390 | not given | DOLPHIN is whole but small (letters about 17 px) | not given | not given | quality/sw2/sheet-s11-blocks-844.jpg | not given | SW2 | unclear in source (SW3 says each whole; size not spoken of) |
| D1222-31 | STATE 22 Dec 07:15; as a word falls | not given | once as a word falls 10-51 ms, up from 2-8 (59-65 ms for the first word, one run 106) | not given | not given | TASK-SW3-NOTES.md | not given | SW2 | mended, not re-seen (SW3, b8025c6); under 8 ms not met for the first word |
| D1222-32 | STATE 22 Dec 12:58; dropped words | not given | people walk in front of letters after they land | not given | not given | quality/sw3/sheet-sE-844.jpg | not given | SW3 | open |
| D1222-33 | STATE 22 Dec 12:58; dropped words | not given | a badly placed word can fall up to 0.7 s late | not given | not given | TASK-SW3-NOTES.md | not given | SW3 | open |
| D1222-34 | STATE 22 Dec 12:58; dropped words, 844x390 | not given | at 844x390 LANTERN ran close to the right edge | not given | not given | quality/sw3/sheet-sE-844.jpg | not given | SW3 | open |
| D1222-35 | TASK-SW3-NOTES.md; gap | not given | EGG's line moves once as the lens goes back past his head | not given | not given | quality/sw3/gap-s8-844.jpg | not given | SW3 | open |
| D1222-36 | STATE 22 Dec 04:00; near shots | not given | a made thing nearer the lens than he is stays hidden during a near shot | not given | not given | quality/cs2 | not given | supervisor | open |
| D1222-37 | STATE 22 Dec 04:00; near shot, 1920x1080 | not given | the caption does not show in the 1920 near shot | not given | not given | quality/cs2 | not given | supervisor | open |
| D1222-38 | STATE 22 Dec 04:00; way north and the Gate | not given | Freezes while a shot is chosen: 12 s then 3.4 s on the way north; the Gate's 482 ms in one frame | not given | not given | quality/cs2 | not given | CS2 | mended, not re-seen (CS2; frame gaps measured 16-22 ms and about 18.5 ms) |

### Mira (found 22 Dec; supervisor, MF1, MV3)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| D1222-39 | STATE 22 Dec 06:30 and 07:45; court | not given | The default game never plays Mira's walk and reach: she glides 3.2 m in her standing clip | not given | not given | _scratch_review/mv3/r5/sheet-fix-1920.jpg | not given | MV3 | mended and seen again (supervisor's fix, STATE 07:45; no commit named) |
| D1222-40 | STATE 22 Dec 08:55; refuse, from the front | not given | she leans worried more than resolved | not given | not given | quality/mf1/lens-front-1920.jpg | not given | MF1 | open |
| D1222-41 | STATE 22 Dec 08:55; face | not given | her shut lids are flat brown ovals with white at the corners (old, next to mend) | not given | not given | quality/mf1/lens-front-1920.jpg | not given | MF1 | open |
| D1222-42 | STATE 22 Dec 08:55; give | not given | the elder behind her smiles through the whole scene | not given | not given | quality/mf1/film-give-1920.jpg | not given | supervisor / MF1 | open |
| D1222-43 | STATE 22 Dec 08:55; give | not given | in give she looks at Zip, not the Warden, for 2.2 s (existing staging) | not given | not given | quality/mf1/film-give-1920.jpg | not given | MF1 | open |
| D1222-44 | TASK-MF1-NOTES.md; face | not given | ragged lash and hair edges; a small bright glint on her left cheek | not given | not given | quality/mf1 | not given | MF1 | open |
| D1222-45 | STATE 22 Dec 06:30; ?mine=meshy only | not given | From words lacks: the left hand on her chest, the offered open hand, any breath over a three-second frozen hold, and the rear ankle sits about 5 cm high in the hold | not given | not given | quality/mv3/sheet-844.jpg; quality/mv3/sheet-1920.jpg | not given | MV3 | open (behind a switch) |
| D1222-46 | STATE 22 Dec 06:30; Warden's scene | not given | The scene's own shots do not show her plant (she is leaving frame from 3.5 s) | not given | not given | quality/mv3/sheet-1920.jpg | not given | MV3 | open |

### Speech, pause card, water, sound (found 22 Dec)

| id | where (stretch, time, size; build) | kind | what | weight | how sure | evidence | likely cause | whose | status |
|---|---|---|---|---|---|---|---|---|---|
| D1222-47 | STATE 22 Dec 02:15; wheel | not given | speech drawn across the open wheel (SW1: speech keeps clear of the wheel and near its speaker) | not given | not given | quality/sw1 | not given | SW1 | mended and seen again (SW1, f411637) |
| D1222-48 | STATE 22 Dec 02:15; pause card | not given | the pause card's settings page (thin slider, small checkbox, the graphics-card text cut at the column) | not given | not given | quality/sw1 | not given | SW1 | open |
| D1222-49 | STATE 22 Dec 02:15; Warden's scene | not given | the Warden's joke line bottom-right when he is off screen | not given | not given | quality/sw1 | not given | SW1 | open |
| D1222-50 | STATE 22 Dec 02:15; speech | not given | a one-word second row on narrowed lines | not given | not given | quality/sw1 | not given | SW1 | open |
| D1222-51 | STATE 22 Dec 02:15; speech, 1920 | not given | a passer's line far from its passer at 1920 | not given | not given | quality/sw1 | not given | SW1 | open |
| D1222-52 | STATE 22 Dec 05:20; lake | not given | the lake is even in tone away from the foam and the sun's glint on it is faint | not given | not given | _scratch_review/wt2/shots/before-after.png | not given | WT2 | open |
| D1222-53 | STATE 22 Dec 05:20; wall of water | not given | the mist's top edge is cloud-like in places | not given | not given | _scratch_review/wt2/shots/tiers.png | not given | WT2 | open |
| D1222-54 | STATE 22 Dec 05:20; channel, pool | not given | the channel (WT1) is bluer than lake and pool; the pool's middle is slightly grey-blue | not given | not given | _scratch_review/wt2/shots/before-after.png | not given | WT2 | open |
| D1222-55 | TASK-AV5-NOTES.md; pool, after N07 | not given | There is a stray background swish after the last answer. | not given | heard | quality/av5 | not given | AV5 (Astra) | open |

## False alarms

| found in | what was flagged | why it was not a defect / what it voids |
|---|---|---|
| STATE 22 Dec 09:50 and 08:35; TASK-FX1-NOTES.md | "The level is frozen at the bell frame" | He stood at the wall of the Warden's shell; the supervisor's whole-run script was a copy from before the shell. (FX1 found one real fault on the way, entered above.) |
| STATE 22 Dec 08:35; TASK-FX1-NOTES.md | three waits time out before the Warden's scene | The script's own waits (the page's new timing). |
| STATE 22 Dec 16:18 | the game lock held from 15:31 to 16:01 with nothing running | A supervisor's script took the game lock and then ran a probe that takes it itself; FZ1 stopped its queue. |
| STATE 22 Dec 17:38 | dead hold, 17:28 to 17:35: twelve probes waited, no test Chrome open | False alarm for the game, real for the queue; the lock folder had been made elsewhere and renamed into place. Any load timing that spans that window is void. |
| brief task-QA1 (source text not found in docs/STATE.md) | clock times in the state page written one to two hours ahead | unclear in source |
| brief task-QA1 (source text not found in docs/STATE.md) | the silent-line counts first written wrong | unclear in source; the counts now in STATE 22 Dec 12:00 are entered above |
| STATE 22 Dec 18:00; TASK-FZ1-NOTES.md, TASK-PS1-NOTES.md | slow frame and load times | Thirteen stuck Dropbox installers took about half the processor from 16 Dec to 22 Dec 17:52: every absolute frame time and load time in that span is pessimistic; pairs taken in the same hour still compare. They return unless Dropbox's update is mended. |
| STATE 22 Dec 16:33; TASK-PS1-NOTES.md | the pool probe's walk | The probe's short form `--pool` cannot walk: without the Warden's scene his say line is open and letter keys are typed into it. |
| STATE 22 Dec 07:15 | "I'll let you know." written twice (STATE 22 Dec 04:00) | It was never written twice: it was carried into the wide shot and dried there; it now ends with its own shot. |
| STATE 22 Dec 05:20 | earlier water "motion strips" | Every water strip taken before that session was one frozen frame repeated (`capture=1` stops the game's loop); distrust older strips made with `capture=1`. |
| TASK-FZ1-NOTES.md (AV4-F07) | legs seen first at the gathering | Written that way (gathering.ts: "built feet first"). The light over the eye is not covered by this: AV4-F07 stays open. |
| TASK-FZ1-NOTES.md | "45 to 65 s" in the a1-a6 after-numbers | It was film 50 to 70; the corrected table is in film time. |
| TASK-PS1-NOTES.md (AV4-N05) | the large yellow ring near the lens taken for the hoop | It is a LOCK (stills 21, 22), not the hoop. |

## Keep (what is good)

AV4's own keep list stands in `quality/av4/ODDITIES.md` ("Keep", five items) and is not copied. From the other sources of 22 Dec:

| found in | what | evidence |
|---|---|---|
| STATE 22 Dec 18:14; TASK-AV5-NOTES.md | the shell's wall, release, seam and answer: right; the plip after the loss gone: right; the pool's pearls and locks: right | quality/av5 |
| STATE 22 Dec 16:18 | the lens goes round him from the film's last picture to the player's view in one move, the crowd walks off | quality/ht1/sheet-h6-1920-hand.jpg; quality/ht1/sheet-h6-844-hand.jpg |
| STATE 22 Dec 16:18 | the gathering looks the same after the freeze was mended | quality/fz1/gathering-paired.jpg |
| STATE 22 Dec 14:57 | the ring stands upright round him and his body is clear | quality/ps1/b5-844-b.jpg |
| STATE 22 Dec 12:58 | BRIDGE, KITE, LANTERN, GARDEN, DOLPHIN, MOON each whole, level, in one row, clear of the others and of the vines | quality/sw3/sheet-sE-1920.jpg; quality/sw3/sheet-sE-844.jpg; quality/sw3/gap-sD-1920.jpg |
| STATE 22 Dec 12:25 | he stops with his hands on the web, it brightens from them; the thin place is a warm lit doorway | quality/ts1/a4-1920-push.jpg; quality/ts1/a3-844-rest.jpg |
| STATE 22 Dec 08:55 | a mouth with a warm dark inside and a row of upper teeth; at rest a level, set mouth | quality/mf1/lens-front-1920.jpg; quality/mf1/film-give-1920.jpg |
| STATE 22 Dec 06:30 | from words she turns, lunges, plants wide between the Warden and the people with an arm back over them, one readable thought | quality/mv3/sheet-1920.jpg |
