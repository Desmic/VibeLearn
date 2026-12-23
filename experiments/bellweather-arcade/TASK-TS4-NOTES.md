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

- Last build `b-71ee8481703f`, RTX: `c-away-844.jpg`, `c-away-1920.jpg` (he looks away from the thin place, the bell is drawn in and borne
  aside, the shell opens; the wheel's pane stays to the side of the face).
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
