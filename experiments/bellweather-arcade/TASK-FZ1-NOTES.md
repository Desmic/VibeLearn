# Task FZ1 notes: the film does not freeze (AV4-F06), the game does not start on a white page (AV4-F01)

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-FZ1.md`. Scratch: `_scratch_review/fz1/` (`build.sh <label>` builds a copy
`game-<label>`; its node_modules AND public are JUNCTIONS: never remove that folder). Evidence: `quality/fz1/`.

## Tools (tools/probes/)
- `fz1-film.mjs <build> <out> <size>`: the film with no stills, the longest frames 45 to 65 s, sound-event gaps, every program as it was built (programs.json).
- `fz1-load.mjs <build> <out> <size> <runs>`: cold starts of the vite build (dist/) over HTTP, everything the window showed; `fz1-load.py <run folder>` makes the 250 ms strip.
- `fz1-prof.mjs`: reads the CPU profile of a load (`--profile 1`).

## Before (build `before` b-b82375b94bff)
- F06, 844, no stills: 1467 ms at 51.35 s and 1779 ms at 51.55 s of play; ring 90 ms (54.5), scarf 369 ms (60.7). 6 frames over 100 ms between 45 and 65 s.
- F06 cause, read from the program keys (programs.json): each new program differs from one built at loading in ONE field, the number of cutting planes (0 -> 1).
  First freeze: his own materials (v1). Second, a moment later: the game's alphaHash COPIES of them (main.ts fadeZipNear swaps them in when the lens first
  comes within 1.45 m): the same three again. That is why twice. The film's warm-up compiled for the screen (no render target), not for the post's target.
- F01, vite build over HTTP, fresh Chrome profile (cold), 3 runs each: first lit picture 844: 40.8, 41.7, 39.1 s; 1920: 40.0, 41.4, 38.4 s.
  Nothing painted (the browser's white) until 3.1 to 3.9 s; blue "Opening the garden..." to 17.3-19.5; black to 25.4-31.5; the lab's lines; the light.

## Done (code)
- `src/film/cast.ts`: warm-up for the post's target, in the background, both states of Zip's materials; `linked`.
- `src/film/lab-first.ts` (new): board 1 runs first, before the city is built; CSS animations. `src/opening-film.ts`: holds on the last line until 12 even frames and
  `cast.linked` (at most 12 s), then the key. `film-sound.ts`: the room lasts until `roomEnd`. `index.html`: black and a caret from the first paint. `style.css`: #loading rules gone.
- `src/main.ts` boot lines: the import at the top; the load error.

## Files edited beyond src/film/cast.ts and index.html, and why (supervisor's note, 22 Dec)
- `src/film/film-sound.ts`: the room tone had a fixed length; board 1 now lasts as long as loading does, so it needs an end that can be called (`roomEnd`).
- `src/opening-film.ts`: it owned the lab's text and clock; the text moved to `src/film/lab-first.ts` (runs before the city is built) and the clock holds before the key.
- `src/style.css`: only the blue `#loading` rules, taken out (the black ones are inline in index.html, before any style sheet).
- `src/main.ts`: boot lines only, each marked "(task FZ1)".
- Not mine: HT1 (hud-world, city/play, first-run, kit/swing, story, kit/gather-pieces, facade), PS1 (city/inward-place, city/seal-place, kit/inward-ring, kit/seal-duel, kit/word-ring).

## Measurements after (13:15 onward; the lock is shared by three workers, each wait 5-15 min)
- F06, build a2, no stills, 45-60.4 s (up to the hand-over): worst frame 844 66 ms (55.9 s), 1920 42 ms. No program built in the gathering. Before: 1779 / 1854 ms.
  a1 (linked but never used) still had two frames of 203 ms: a linked program costs about 60 ms at its first use; hence `drawOnce` in cast.ts.
  60.9 (one program, 85-105 ms) and 62.1 s (3 frames, 290-324 ms, no program) are the hand-over: HT1's.
- F01, build a2 (vite): the light at 41.4-45.3 s, no sooner than before (40.3-41.2 the same hour). Cause by `--links 1` (fz1-load.mjs): the first render asked for ~40 programs
  one at a time (city_* 0.6-1.1 s each) because the sky probe gave the city's materials an environment after the parallel compile. a3: everything asked for again, together, before
  the first render (main.ts) and at the film's cast (cast.ts).
- Ruled out: the blinking caret (a still caret, build a2x, blocks the same 20.5 s).

- a3 (one `--links 1` run at 844): the light at 31.7 s. Left: ten programs one at a time, because `restyleAll` (src/city/court-place.ts:214-219, timers) repaints
  between the ask and the picture. a4: due timers run first, asked again until nothing new is wanted.

## Defects found (outside this task)
| id | what | evidence |
|---|---|---|
| FZ1-D1 | The court's repaint (`setInterval(restyleAll, 30000)` and `setTimeout` 10 and 20 s, src/city/court-place.ts:216-219) changes materials that are on screen; their new programs stop the next frame 0.4-1.1 s, wherever the timer falls in the film. Seen in the build before this task too: 974 ms at film 7.18 s (quality/fz1/film-before-1920). Three programs: island-top, Leaves_TwistedTree@blossom, Leaves_NormalTree@blossom | links-a3, links-before, film-before-1920 |
| FZ1-D2 | `buildOrbitalSky` (src/sky-art.ts) holds the page 0.9-1.7 s for one 1024x512 picture made pixel by pixel at every load; the sines can be tabulated by row and column with the same result | load-before-profile, load-a2-profile |
| FZ1-D3 | Two PMREM environments (src/lighting.ts, src/city/gen-probe.ts) cost about 1.5 and 2.7 s of loading, waiting for their shaders | links-a3 |
| FZ1-D4 | The sky jumps from yellow to blue between two pictures 250 ms apart at about film 13 s (board 2), before and after this task alike | quality/fz1/sky-11-to-14s-before-over-after.jpg (top two rows before, lower two after) |

- a5 (12 s cap instead of rounds), 3 cold runs at 844: first lit picture 33.6, 33.4, 32.9 s. But nothing painted until 3.7 s (lab-first's 250 ms limit ran out before Chrome's first frame): limit now 4 s.
- a6 = the final build (b-af70a3c95652). Running: `_scratch_review/fz1/q10.sh a6` (load-after-*, film-after-*, look-after-1920, look-before-1920). Then: strips, compare stills, F07 by eye, report.

## Results (build a6 b-af70a3c95652; before b-b82375b94bff)
**Correction to the after-numbers above:** the new film stands on its last lab line, so the game's clock runs about 5 s behind the film's, and "45 to 65 s" in the
a1-a6 lines above is film 50 to 70. `tools/probes/fz1-window.mjs` lines each run up on the cut to board 5; the table is in FILM time.

| film 45 to 65 s, no stills | over 100 ms | over 50 | over 33.5 | worst |
|---|---|---|---|---|
| before 844 | 6 | 8 | 25 | 1779 |
| after 844 | 0 | 0 | 37 | 49 |
| before 1920 | 5 | 7 | 10 | 1854 |
| after 1920 | 0 | 0 | 30 | 50 |

More frames of 33-50 ms after than before; same-hour A/B queued (film-before2-1920, film-after2-1920) to tell the change from a busy machine.

| cold, vite build, 3 runs | something dark on screen | first line | first lit picture (fz1-load.py) |
|---|---|---|---|
| before 844 | 3.1-3.9 (blue page) | 28.9, 30.9, 25.4 | 40.8, 41.7, 39.1 |
| after 844 | 0.57, 0.84, 0.68 | 1.3-1.6 | 31.8, 33.4, 33.3 |
| before 1920 | 3.1-3.9 (blue page) | 29.3, 31.5, 27.3 | 40.0, 41.4, 38.4 |
| after 1920 | 0.96, 0.79, 0.97 | 1.5-2.4 | 32.4, 32.2, 29.9 |

- F07: looked at quality/fz1/look-after-1920 and look-before-1920, not changed. Legs first is written that way (gathering.ts: "built feet first"). The light over the eye
  (look-after-1920/s-08): the cut to the close-up (55.8) comes 0.4 s before the last points land (56.2); they land at random places and are drawn at close-up size.
  Possible mend: let the last point land before the cut, or bring uGain down with the lens's distance.
- a7 (b-2cd434158294) = a6 plus one CSS width: the lab's third line no longer drops its last word at 1920 (it did before this task too).

## The slow play after the film (supervisor, 22 Dec 16:20): mine, found and mended
- Cause: one line of src/film/cast.ts. `warmVariants` (kit/program-gate.ts) asks for programs on stand-ins made with `Object.create(o)`. In V8 an object that is
  another's prototype gets a hidden class of its own, for good. Asked over [g.scene] it did that to every drawable, so each later walk, sort and draw missed its inline
  caches: the same work per frame, up to twice the time. It began in the gathering (the film's own 33-50 ms frames) and never ended.
  The supervisor's h6 was a copy of the whole tree at 14:15 and held my earlier cast.ts ([root, g.zip]): it has the F06 mend and not this fault.
- Alone: tools/probes/fz1-proto.mjs walks 1,600 meshes in 0.28 ms, and in 7.6-15 ms once each has been a prototype.
- Mend: cast.ts asks renderer.compileAsync for the scene itself, and for him with his see-through copies put on and taken off in the same call. No stand-ins.
- Builds: a8f b-53be7764443e = the supervisor's f1 with only cast.ts changed; a9 b-203ad86fd9ef = HEAD cf51066's src + this task's files (in folder game-a8;
  game-a8-mixed caught PS1's half-done edit: do not use it).
- FZ1-D5 (not this task's files, not changed): the same Object.create stand-ins are in kit/program-gate.ts (stand, warmVariants, warmNewcomers) and kit/shadow-warm.ts:83;
  they touch several hundred of the scene's things in every build (445 gate compiles in h6). The same mend there may make every frame cheaper; not measured.

### Numbers so far (844x390, ht1-hand.mjs: frames over 33 ms in the 5 s after control returns / in the 7 s after that)
All taken BEFORE 17:52 on 22 Dec, while thirteen stuck installer processes took about half the processor (since 16 Dec): pessimistic, and not to be compared with
runs after the restart.
| build | runs |
|---|---|
| f1 (fault in) | 54/49, 90/102 (supervisor), 52/61, 81/95; one more void (window hidden: one frame a second) |
| a8f (f1 with only cast.ts mended) | 14/8, 7/5 |
| a9 (HEAD + this task, mended) | 58/40, 15/5, 9/3, 82/62: two good, two over the bar |
| h6 (supervisor) | 4/3, 11/11, 19/9, 6/6 |
| a9 at 1920x1080 (17:53) | 44/19; nothing to compare it with yet |
So the cause is shown (one file swapped, a8f against f1) but a9 is NOT shown to hold the bar: two of its four runs were as slow as the fault. A busy processor is likely
(100% in most samples, _scratch_review/fz1/cpu.log), not proven.
- The gathering (film 45-65 s), over 33.5 ms, same runs (fz1-gather.mjs, END=65): f1 25, 123, 43, 58; a8f 15, 7; a9 24, 0, 1, 87; h6 0, 3, 8, 0; a9 at 1920 12.
  One frame over 100 ms in all of them: 104 ms, in a9's slow last run.
- The start with the title (fz1-load.mjs --until start presses Start 5 s after the title is up), one run each, strips looked at:
  before 844: the title at 18.0 s; after Start the title stands frozen about 6 s, then about 6 s of black, first line about 13 s after the press.
  a7 844: black and caret, the title at 27.8 s, first line about 3 s after the press. a7 1920: 26.4 s, the same, the third lab line on one line.
  OPEN: the title itself comes about 10 s LATER than before (the work moved in front of it), and those 27 s show only a caret.
- load-final-1920 (a7, no title): loading gone 24.7 s, film plays 25.8 s; its strip has not been looked at.

## After the restart (22 Dec 18:13): the title comes up first
- `src/title-first.ts` (new): the title is built when the page opens, before the city; `src/first-paint.ts` (new, was the end of lab-first.ts) then waits for one picture.
  main.ts calls `titleFirst.ready` where it used to build the title; a press made before is kept. Start pressed early goes straight to the lab's lines, which wait for the
  city by themselves; Continue waits on black with the caret; Settings opens when it can. `src/title.ts`: `early` (no glitch while the page is held, it would stand frozen).
  Only with quality=low|medium|high in the address (the owner's launcher has it): on Auto the first visit may open the page again and lose a press, so the title comes as before.
- main.ts re-ask loop: LD1's `sweepFaders` line is in.
- Builds: a10 (title still late: do not use), a11 b-2496ea343a82 = HEAD aa02cb1's src + this task's files. Runs: _scratch_review/fz1/l2.sh (looks), t2.sh (timing) into quality/fz1/clean/.
  hand-a9r1 there (1/5) was taken while I was building: not counted.

### Numbers after the restart (quiet machine, timing runs, one run each unless said; this table replaces every earlier one)
| build | size | over 33 ms: 5 s after control / next 7 s | median frame | gathering, over 33.5 ms |
|---|---|---|---|---|
| a11 (final) | 844 | 2/1, 1/0 | 7 ms | 0, 0 |
| h6 | 844 | 9/4 | 14 | 16 |
| f1 (the fault) | 844 | 13/8 | 21 | 38 |
| a11 | 1920 | 6/3 | 21 | not read |
Start with the title: before 844: blue page, title at 12.8 s, Start pressed 20.8, film's 6.9 s at 38.0. a11 844: title 0.7 s, pressed 3.1, first line about 4.6, film's 6.9 s at 26.3.
a11 1920: title 1.0 s, pressed when loaded (31.0): first line about 34.3, film's 6.9 s at 42.4. Strips looked at: quality/fz1/clean/title-*/run1/strip.jpg.
Not run: the old build at 1920 (title, film); the stills for the haze at 51-52 s; Continue and Settings pressed early; a visit on Auto.
Slip: at 18:57 my process stop matched ld1/t2.sh and ended LD1's queue (reported). One `rm` of my own counter file, _scratch_review/fz1/.n.

## (Old) State at the pause (22 Dec 18:00, Windows restart)
- Source finished, `npx tsc --noEmit` clean, nothing half-edited, nothing committed. No process of this task left, its lock given back.
- Files: index.html, src/main.ts (lines marked task FZ1), src/opening-film.ts, src/style.css, src/film/cast.ts, src/film/film-sound.ts, src/film/lab-first.ts (new). Other
  workers have edits in main.ts too.
- Exact next step: `bash _scratch_review/fz1/resume.sh > _scratch_review/fz1/resume.log 2>&1` in the background (the runs that were queued: a9 against h6 twice at 844, a9,
  h6 and before at 1920, f1 once, the title before and after, the 1920 title strip, the stills for the haze at 51-52 s). Bar: a9 under about 20 in each window, twice. If a9 is
  over it on a quiet machine and h6 is not, swap a9's files one at a time (main.ts first). Then the closing report.

## Older list (15:58; replaced by the state above)
`bash _scratch_review/fz1/rest.sh` runs what is missing: (1) the start WITH the title (the owner's launcher): its code changed and has not been played;
(2) a7 (only a width) seen at 1920; (3) before against after in the same hour for the frames of 33-50 ms; (4) stills at film 51-52 s: the old build showed a pale haze at the
right there, the new one did not, one run each.

