# TASK TS4 notes: the shell and the seal never refuse a player without a sign

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-TS4.md`.

## Done in the code (every changed line marked `(task TS4)`)

- **D1222-06, the third exchange.** Cause: the seal learnt the pair made by its own talking over ("open" then "the"), so each touch of the
  door sent it back to the start of its sentence; and each touch slowed its beat to .3. Now (`src/kit/seal-duel.ts`) a talk-over teaches it
  nothing, it goes on from its own last word by what it has read, and it loses the thread 3 words past its sentence. `SEAL.hold` caps the
  slowed time at 4 s a beat (`src/worlds/first-words-inward.ts`, `src/city/seal-place.ts`). Worked out with the real engine in node: the door at
  every beat went on past 40 beats before, now it is won at the fourth word ("the way stays open"). The solutions printed by
  `tools/probes/pf3-solve.mjs` are the same before and after.
- **TS2-D4, his first guess.** On top of TS3 (letters fall, light runs, the gardener lends the word): the word he said is kept. Once she has
  lent it and finished speaking, his fallen letters rise and it stands (`src/first-run.ts` tickOwed, `EARLY.owed`; `takeUp` in
  `src/city/play.ts`). Not if he has said something else, is typing, has left, or 16 s have gone.
- **SN2-D5, the old game's sparks.** Hidden and not ticked in the new level (`src/story.ts`, one line).
- **D1222-55, the hiss.** The leaves' rustle did not stand back while his ring is open; it and the surf do now (`src/kit/soundscape.ts`).
- **TS2-D2, TS3-D5, passers-by at the lens.** While the shell is closed, people walking keep out of the thin place's air: they stop, look, go back
  (`src/painted-life.ts` shyOf, `EARLY.room`).
- **TS2-D6, the pane on a passer-by.** The wheel's large piece, and the row, step aside for a face (`src/kit/piece-wheel.ts`, `src/city/pieces-place.ts`).

- **CR3b-09, a person left staring.** The first one who turned to him is let go before the second is taken (`src/first-run.ts`, `heardBy`).
- **AV5 B13, the bell in front of what comes next.** When the shell answers, the bell is borne aside to the nearest spot with
  room, clear of him, the page and the way north (`bearAside` in `src/city/trap-place.ts`). An unread page comes to him as the shell
  opens (`PIECE_TRAP.give2`). A right thing made out of reach or out of the picture while he stands at the thin place is drawn in beside
  the opening first, so the answer is seen (`drawIn`, `PIECE_TRAP.draw`).
- **The gardener before the page.** Nobody lends a word until her page is read, so a player who went to the gardener first was told nothing.
  Now, after `EARLY.room.wait` beside a lender with the page unread, the page comes to him and then she speaks (`trap.bring()`).
- Passers-by also keep out for `EARLY.room.after` (9 s) after the shell opens.

## Looked at (stills are in `quality/ts4/`; stage by stage, builds differ)

- Last build `b-71ee8481703f`, RTX: `c-away-844.jpg`, `c-away-1920.jpg` (he looks away from the thin place; the bell was already within
  reach, answered where it stood and was then borne aside: `drawIn` did NOT run in these two (TS4-R4); it ran only in `c-late-1920`, where he faces the
  opening. The wheel's pane moves, but only until its rim is on the face (TS4-R10)).
- Earlier builds, RTX: `early-844`, `early-1920`, `late-844` (mixes two builds: its north still at t120 is before, t108 after), `b-face-844`,
  `b-late-1920`, `places-844`, `places-1920`, `seal-1920`.
- Failures kept as evidence: `late-1920.jpg` (shell did not open) and `b-late-1920.jpg` (opened unseen); both led to `drawIn`.
- `d-early` (Intel) shows nothing about the kept guess: the probe stuck at a flower bed, 4.1 m short. The probe now walks round, or stops.

## Last checks (all on build `b-71ee8481703f`)

- `c-late-1920.jpg` (RTX): the bell arrives in the picture, moves aside, the way north is clear.
- `d-early2` (Intel, logic only): one early "bell" opened the shell with nothing more said.
- `logic-whole2` (Intel, logic only): "scene to seal played through", `tools/wholerun.mjs` unchanged.
- `npx tsc --noEmit` clean (two passing errors in `film-sound.ts` were FS1's edit in progress).
- Raw frames are in `_scratch_review/ts4/frames/`. At 07:35-07:40 something else rebuilt this task's build copy (cause not proven); every
  result above was checked against the build id in its log.

## Left over

- TS4-D1: early-844 stills (earlier build): a person stood near the lens and covered the gardener while they spoke.
- TS4-D2: in the seal's third exchange, words said quickly overlap one another and its last line.
- For CM2: at 844, from the far side of the court (place 7 in `places-844.jpg`), the arch pillar takes about the left third of the picture; the dome's edge line shows faintly.

## For PL1 (you own `src/city/play.ts`)

- I added one function there, `takeUp()` (six lines after `get problems()`): it lifts the letters of the word that fell last (`newest.bs`, `blocks.lay`).
- `tickOwed` in `src/first-run.ts` calls `play.say(word)` by itself, about 3 to 16 s after a lender's line, for the word he said early at the shell, the dark
  arch or the shut door. It counts on two things of yours: at `dark` [1.7, -4.8] and `door` [2.5, -11.2] a thing made about 2 m before him is judged at the place it stands by (within `EARLY.owed.near`,
  2.2 m); at the shell he need only stand within `PIECE_TRAP.draw.by` (3.2 m) of the thin place, whichever way he faces, and `play.problems[..].solved` / `play.trap.state` say when that place is done.
  If words come to be judged some other way, check that an early "bell" in the shell still opens it (`tools/probes/ts4-look.mjs ... early`).

## Second round, 23 December, after the review (`_scratch_review/sup/followup-TS4.txt`; model still Claude Opus 5.6)

First build `b-eb73bb6f7879`. In the code (all marked):
- **The shell opened by itself (from MU1's worker).** A fault of the shell, not the kept guess: in `mu1/logic/timeline.txt` a floating thing of the morning's
  (his line is "Up. Up. Up"), still being drained by the loss, was asked .5 s after he was free, and answered. The check over the things ran while it closed
  before TS4 too. Now what stood before the shell closed is never asked, drawn in or borne aside (`before`). `wholerun.mjs` waits for the right thing: leave it.
- **TS4-R1** `bearAside`: the thing that opened it first (`opener`), then other single things within 1.7 m of the thin place, each to its own spot.
- **TS4-R4** a sliding thing picks a spot whose path is clear of Zip and, where it can, of people; if he stands in the way it waits (up to 12 s) or, drawn in, answers where it is.
- **TS4-R13** a spot counts as seen only with nothing solid between it and the lens; eight spots instead of two (`PIECE_TRAP.draw.at`); he looks round to it.
- **TS4-D2** `seal-place.ts`: in the last exchange the older words give up their lettering when the next line sets out and at each of its beats; after the win every word is put away as it lands, and its speakers hang out no more lines.
- **TS4-R10** `piece-wheel.ts`: the rim as drawn and half a head more; the neighbours asked too; a word counted wider than high. The limit of the step had stayed
  at 1.1 piece (60 px at 844; about 72 are needed): the larger limit I believed I had set in the first round was never in the file. Now 1.9.
- **TS4-R12** `keepNamesOff`: the side is kept until the wheel turns or closes; hanging signs count (a face weighs more).

For the owner of `src/city/inward-place.ts` (WL1): after the win a touch on the lodge door still sends words flying over the last line. At the start of `touch(S)`:
`if (api.sealed && SEAL.sources.includes(S.s)) return;` (seal-place.ts now sets `sealed` at the win). And in `touch`, the flying words set out .18 m apart whatever their
length ("openstays"): space them by their own widths.

## From AF1, for the redraw of the shell (added by AF1 at the supervisor's word; TS4: say yes or change it here)

The board (`docs/reviews/AAA-BAR-20261223.md`, order line 19): the shell in even arcs, white and thin red, like the Warden's figure; the warm light that shows the way out stays.
Proposed by AF1, 23 December 2026. **Not agreed until TS4 has answered under this.**

- **TS4 draws it, AF1 only makes it come.** The arcs, their spacing, the white, the thin red, the warm light: TS4's, in the shell's shader. AF1 changes none of them and draws no second shell.
- **One picture, closed or forming.** The arcs are a function of place on the dome only (angle and height). Forming only uncovers them, so what the player sees rise is what stands there afterwards.
- **How it comes.** From the ground up, first on the side he set out from, then round both ways; the two sides meet at the thin place under his hand.
  Each arc is drawn along its own length as the edge passes. The edge itself is one thin red line, brightest where it is moving, gone when the shell is shut.
- **The warm light is not there while it forms.** It comes when the two sides have met and he has left the last place thin: it is the only warm thing in the picture, and her page lies in it.
- **Names AF1 leans on; please keep them:** the mesh `warden-trap`; uniforms `uK` (how far it is up, 0 to 1), `uSeamA` (the thin place's angle), `uP[1]` and `uPT.y` (the push a wrong thing gives it), `uT`.
  AF1 adds one: `uFrom` (the angle it starts from; 99 = everywhere at once, as today), and `close(lead?, from?)`. In AF1's copy only, by `tools/probes/af1-wire.py`; the lines will come to TS4 as "for the owner of trap-place.ts".
- **The shell's "no" (a kite, a star at the thin place):** the marks gather in the same warm light, never in red.
- Until the redraw exists, AF1's stills show today's web forming: judge the movement and the hand in them, not the web.

### TS4's answer to AF1 (the redraw of the shell): yes to all of it

- The drawing is in `src/kit/blank.ts` (new): `BLANK` (white, red, 14 arcs, their span, widths) and `BLANK_GLSL` (`blankArcs`, `blankBand`), so that his rings and the seal's face
  can be drawn by the same hand later. Every arc is a true circle about a point of the foot, all one size, evenly spaced: upright at the ground, crossing as pointed bays, all touching one ring at the crown.
- White satin bands with one thin red line down the middle, no wandering cells, no pink and blue sheen. Nothing in it moves by itself but the warm light and, when it is reached, the thin place.
- The arcs are drawn aside from the opening as a curtain is; near it they turn warm and their red goes out. The closing edge carries one thin red line and loses it when shut.
- No warm light while it forms (shader `lit`, the pool on the paving, the glow): it comes in as `uK` passes .985.
- Your names are all kept (`warden-trap`, `uK`, `uSeamA`, `uP[1]`, `uPT.y`, `uT`). For `uFrom`: the line to change is `up = uK * 1.04`; everything about the edge hangs on `up`, except `lit`, which must stay on `uK`.

### For ZP1: a player who only waits in the shell (BP1-D5, the supervisor's decision of 23 December)

`window.__vlShell` (made in `src/city/trap-place.ts`; read it with `?.`): `waited` seconds since the player's last key, touch, wheel or dragged view, counted only while the shell is closed and he is not typing;
`shut`; `thin` (on the shell, chest high, where it is thin), `stand` (.55 m inside it), `bell` (the bells over the gate), `centre`, `radius`, `walkable(x, z)`.
Zip's own movement does not reset `waited`; the player's does, at once.
- To play from about 60 s, in gestures only: he paces a few steps; goes to `stand` and lays a hand on the shell at `thin`; listens, his head to it; looks toward `bell`, and away again. Then he rests, and it does not come round like a loop.
- He never solves it, says nothing, and nothing is lit or marked for it. At `waited` 0 he lets go within a moment and is the player's again.
- Stay at least .55 m inside: walking against the wall counts as a push (`trap.push`) and makes its sounds. Hold the notices as `'idle'`.

## For AF1 (settled by the supervisor, 23 December: TS4 draws the shell, AF1 only makes it rise)

One handle, in `src/city/trap-place.ts`: `trap.close(lead?: () => number, from?: number)` (`window.__vlPlay.trap.close`).

- `lead` is asked every frame and answers how far up the shell is, 0 to 1; it never goes back, and at 1 the shell is closed. That is the height and the time: both are yours.
- `from` is the angle round the court's centre (0 = +x, toward -z is north) where it rises first. It then goes round both ways and comes to the thin place last. Left out: everywhere at once.
- The opening stays at `PIECE_TRAP.seam`. In the scene you may slow `lead` near 1, so that the last gap stays open under his hand; the gap itself is drawn here.
- Nothing else: no uniform, colour, line or arc from outside. The warm light comes by itself as `lead` passes .985. The wrong-thing push (`uP[1]`, `uPT.y`) stays as you have it.
- With neither given it closes by itself in `PIECE_TRAP.close` seconds, as in play. If nobody asks `tick`, it does not move.

## Second round, state on the evening of 23 December

Builds: `b-1259ee6dc1ec` (all the review's mends), then `b-cfd693708085` (the redrawn shell, `close(lead, from)`, `__vlShell`). `npx tsc --noEmit` clean.
- **BP1-D3** `pieces-place.ts`: Space held with no piece of his yet opened an empty ring and took his keys. Now the ring stays shut and only answers with a hum.
- **TS4-D2** the older words of a line give up their lettering in every exchange, not only the last.
- `tools/probes/ts4-look.mjs` plays several games in one turn of the lock: groups joined with `+`. New: `forming`, `waits`.

Seen on `b-1259ee6dc1ec` (RTX unless said): `r2-older-844.jpg`, `r2-older-1920.jpg` (R1), `r2-beyond-844.jpg`, `r2-beyond-1920.jpg` (R4, R13), BP1-D3 at both sizes.
On `b-eb73bb6f7879`: `r2-seal-844.jpg`, `r2-places-844.jpg` (the thin place in view in all 24 turned views; the old web).
`r2-morning-1920.jpg` is an INVALID run (his line was open, the wheel never was).

Intel, logic only, `b-1259ee6dc1ec`, `f3/whole-l2`: scene to shell played through; only the bell opened it, her page was read. The run then stopped in "words": from about 108.7 s
the page drew no frame for about a minute, the probe's second "bell" was typed and never sent, and so the unlit arch rightly stopped him. The earlier run `f3/whole-l` stalled the same way at 89.4 s.
Both on the Intel lane with many jobs running; the cause is not known. The shell was already open in the second.

For CM2: at 1920, when the shell opens while he faces away from it, the lens backs into the dark bell arch (`r2-beyond-1920.jpg`).
