# TASK ST3 notes: the pool and the seal

Model: Claude Opus 5.6 (`claude-opus-5-6`). Started 25 December 2026, 14:07. Brief `docs/briefs/task-ST3.md`. Scratch `_scratch_review/st3/`; the one build copy `game-a` (node_modules and public are junctions).

## Tools
- `tools/probes/st3-build.sh [try]`: the checkout's src into game-a; `try` lays `_scratch_review/st3/try/src` over it (changes for files JB1 holds).
- `tools/probes/st3-live.mjs`: a window played by hand from a file of moves that may grow while it is open (keys, taps where a thing is drawn, stills, sheets).

## Done
- (14:09) The two bridges: `src/kit/ribbon-bridge.ts` (new), three places in `src/city/city.ts`. Cream ribbon a hand high, a scroll at each end, instead of the .65 m board. Types clean, built, not yet seen.

- `src/kit/ribbon-bridge.ts`: scrolls rounded, and `ribbonSeat` (the sleeper's seat, used by `pool-life.ts`). Shapes seen on a bare page only.
- `src/city/quiet-isles.ts` `sealSurface().opening(r, held)`: the face opens from its middle. Used only by my held change to seal-place.ts.
- `src/kit/breaker.ts`: a curling wave for the seal's high tide (bare page only); `src/city/seal-contest.ts` draws it and a repainted low sheet. Not wired in the checkout.
- `src/kit/inward-ring.ts`: key numbers on the ring's pearls (`ring.keys`, off until inward-place.ts sets it), `touchMark`.
- Held changes (JB1's files) are kept by `_scratch_review/st3/patch.py` (writes to `st3/try/src`; `--contest` wires DU1's round too; `--land` writes the checkout, only once the join is closed).

## Decided by the supervisor (25 Dec, 14:32)
- The contest of made things is built under the stop rule: not fun after two days of work, it comes out; say which and why. Until it has been seen playing, the level finishes without it.
- Two real guesses at each pool lock, with quiet help, stay.

## Seen (25 Dec, my build copies, RTX, silent; stills in quality/st3)
- Pool: all three locks opened in one pass at 844x390 (speakers and words by taps at the page, walks scripted, I knew the answers). 1920 looked at through the first lock and beside the boat.
- One circle, one hanging line, a mark for E or a finger; his ring comes with the first words he hears and folds after each answer; Enter opens the say line beside the pool.
- Contest: kite beat the low tide and the pull, boat beat the low tide and the high wave, kite lost to the high wave, heron lost to the pull. Every one ran from a script.
- What flies waits behind him during the last exchange and goes through the open seal first.
- With `contest=0` and my other changes the three exchanges still run to the end (844).

## The page she left (asked for by the supervisor: nothing after the loss carries Mira)
`src/city/mira-trace.ts`: her unfinished page floats on the pool, lifts off when the pool has answered, is held flat against the shut seal, and is first out through the middle. No line about it. Seen at 1920 in my build copy. For Desmic's review: the page's words are the ones on the page at the loss; the red drop where her line stops is new.

## After the jury (25 Dec, 17:30 on; rows and builds in qa/reviews/walk-jury-20261225-ST3.md)
- Landed since: a thing tapped from afar speaks when he arrives; the lens stops at the lodge's walls; Mira's page is on.
- The frog sits on pads in the water, not on the bank: he stood in its letters. The page moved clear of it.
- The red tree stands on the wave's side of the pool, smaller: from the west his lens went into it.
- The one asleep by the seal has a circle nobody walks into. He turns to the seal while it speaks and he stands still.
- The seal's haze, rings and shade go out before the floor. The blank slabs are the keeper's folds. The near fold is half as high. The lens at the seal stands at 4.9 m (was 4) and looks higher.
- The ring: its words are read where they stand, not on their way; what may follow comes after the line has landed; none stands on a head. A line at the pool hangs beside the seal where there is room.
- Lodge wall: with the lens box on, two of nine views near the door look steeply down (his feet cut). A lower place would have to be chosen by the camera in main.ts.
- After 18:30 (landed in 84ae646): a solid circle round the red tree shut the east bank and lock 3 could not be reached; the circle is out, the tree farther out. Never landed with the fault.
- A new circle waits 1.2 s after the last has gone. A held E, a held number key and a thumb resting on the stick no longer speak for him (code review D1-01, D1-04, D1-05, D1-06).
- After 84ae646, in the checkout: the frog ducks under while words to read stand where it sits (`pool-life.ts`, `userData.duck`); the heron stands clear of the rod; the mark shows a pad's own button (C-01, `handTouchMark` from ride-place.ts); Mira's page is held lower on the seal, clear of its last row.
- Not mended: pale chips on the tree's trunk (its model, V5-40); the small words over him after the seal (SB3, V6-23).

- After 1484eae: the words the seal took lie larger on the way back (`seal-place.ts`, scale 1.7; they were small violet on purple stone).
- (Before the landing of 25 Dec, 23:00.) The contest was not in the checkout. `python _scratch_review/st3/patch2.py --contest` writes its two wired files to `st3/try/src`; `bash tools/probes/st3-build.sh try` builds them.

- Zip's quips at the seal come once per duel. "I'm Mira. Don't think. Finish it." at the pool or the seal is only the pf3 start: the morning's clock runs while the run's phase is "play", and a pf3 start never leaves it.

- The contest built again on the checkout of 25 Dec, 21:19 (b-5da91c702735, still in `_scratch_review/st3/game-a/out`): kite over the low tide, boat over the high wave, the last exchange, the seal opens, at 844 and 1920, by a script. Recordings `quality/st3/*-contest-seal-*.webm`. My own faults with it: the high wave looks like a smooth lump of jelly, and whether choosing is fun has not been tried by anybody. The stop rule's two days end on 27 Dec.

## The contest's second look (25 Dec, 22:30, builds b-e3b7ac146c92, b-3efc1417bab9 and those between, RTX, silent)
- `src/kit/breaker.ts` rewritten: strokes drawn up the face in a few tones, a torn white crest in strands, warm light under the lip, a churned foot, drops worked out on the card. Two draws. Colours are the wall ride's (WALL_WATER's), light from `kit/water.ts`. ST4's files are untouched.
- `src/city/seal-contest.ts`: the wave leans from the start of its gather; the low tide has a small roll of the same water at its front; the round is skipped when the seal already stands open (it began again at `?run=wall`; now `done`, nothing logged).
- The words he may say: the same six, same order (newest first), same colour at the low tide, at the high wave and after a loss. Only what he last said is over his head. The short start shows no guessed words; on the real way they come from his last word, not from the tide. Not seen on the real way.
- A wrong thing first: a lily against the low tide drinks and he is swept; stood a round longer it has roots and holds. A frog on the high wave surfs it, he is swept. A heron wades and he sits on it. Nothing made is lost.
- 25 Dec, 23:00: wired into the checkout on the supervisor's word (play.ts, play-guesses.ts). Seen on the way in from the pool, b-bf94b2b7db4f, both sizes: lily first (swept), then the rooted lily holds the low tide, boat over the high wave, opens. Guesses: none with an empty line; after "a" frog and kite, after "the" boat. They come from the text, not the tide; the row stays (supervisor).
- V7-16: the bridge past the seal thins out to nothing before its crest (`src/city/inward-place.ts`).
- The new wave, High, 1920, alone, b-bf94b2b7db4f, processor 70 % busy at the end: frames 20.8 / 27.8 ms (median / 90 of 100) with it down, 20.8 / 27.7 with it up, 20.8 / 21.0 down again; card 8.3, 9.9, 8.7 ms median. Held still at its full height (2.5 m).
- Not checked: sound, Medium and Low, a newcomer.

## The review's rows mended (25 and 26 Dec, last build b-65d2ae34cc45; seen from saved games at the pool, run "after", and pf3=seal)
- C1 the tide waits short of whatever it would reach first. C2 off the paving (north of z -41.5) nobody is found, unless his last word was said from there: my first line, z -42.2, left a player just past it with a tide that never answered. C3, C7 many, bigger, smaller call the tide. C4 a walk away starts a new tide. C5 a flock keeps together. C6 what walks with him is not parked. C8 the last two walk regions past the bridge's light are gone (`first-words-inward.ts`).
- J1 the first win sets him on the dry stone; the high wave waits for something he does. J2b nothing said after the opening is parked. J3 what flies goes over the house and waits behind it, left of the bridge. J6 it stays there for good: the contest's things do not follow him to the wall or the Gate. J4 the sheet's sides are ragged. J5 Enter while the seal gives: it opens about 5 s after the last word (was 7.3) and his line is there. Only for a key; without a press, or by touch, it is 7.3 s as before.
- What floats or flies counts wherever it drifts round the stone (6.5 m to a side, 4 m past the seal): a boat said against the high wave had drifted past the seal's foot, was not counted, and he was swept (seen once, 26 Dec).
- What wins is unchanged.
- The four readers' rows (26 Dec, b-93c80b2faedb). N1 after a lost duel only the contest's own things are parked. N2 a ride lets nothing go; the one he rides leaves the row. N3 many, bigger, smaller bring the parked thing to him. M1 walking in clears "said from the bridge". M2 off a word he stood on counts as walking in. M3 a decided tide is counted wherever he runs. N4 the opening comes 6 s after the last word without a press (was 7.3); N5 with Enter 5.4 s (was 4.6). His voice is .5 s later.
- C9 stays (Mira's page on the seal names the kite, which wins the low tide): the supervisor's call of 25 Dec, and Desmic's to overrule. C10 (the wave's cost on Medium and Low) waits for the tier pass.

## Next
- The supervisor's viewing of the contest; somebody who does not know the answers; sound; frame times alone; one recording from the gap to the open seal.

## Asked for
- Mended (26 Dec, b-50ece7b7194d, src/city/play.ts lines 114-116 and 820, leave given): standing on letter blocks. `g()` is the paving's height while the lift is the play's own; any other writer of his height makes it lapse. Heights .13, on it .466, after .13, both sizes; a frog said from the block stands at .13; the low tide is won on letters, standing still brings no wave (9 s, in the water's reach), stepping off does (M2 seen).
- Mended (26 Dec, last round, b-64a587d6ccf9): (1) seal-contest.ts `watchFeet`, `trying`: while he goes to a fallen letter or shoves it the water waits, 6 s in all for one tide (`TRY`); a letter he shoves stops 1.5 m from the seal's foot (`EDGE`) and he steps up there (it was jammed against the seal, where he cannot get up). (2) `stoodOn`: the word he stands on is judged, whichever tide it fell in; letters on the stone keep their size and do not crumble while the round goes on. (3) A leap on to a letter: play.ts (blocks.tick's feet, the stand after a landing) and leap-place.ts `onLetter` (the letter's own half height).
- Rows, not in code: after a lost tide a letter climbed from dry stone only (never through the water's reach) calls no tide by itself: he must step in or say something. A leap that misses the letter and turns back can still be swept (seen once, 1920).
- first-run.ts:333 / run/return.ts (WO1, CS2): the close shot of his first word aloud frames him alone. The thing he said now stays 2 to 3 m before him, but out of the picture. `aloud` already takes `bg`, what is to stand behind him: the new thing could be given there. Not tried.
- ST4: `opened.aim` about 1.6 (was .2), so the wall of water is in the frame as the seal opens. Not tried.
- JB1: at the `pf3=inward` start the say line stands open and W types; does it on the real way across the gap?

## Measurements
Timing lock, High, build b-17cc08b95642, `tools/probes/st3-time.mjs` (8 s of the page's frames after 17 s of loading; GPU timer over 20 draws). ms, median / 90 of 100. The processor's load is of other jobs too.

| place | size | frames | card | processor busy, start to end |
|---|---|---|---|---|
| seal | 844 | 7.0 / 13.9 | 4.3 | 29 to 13 % |
| seal | 1920 | 13.9 / 20.9 | 8.7 | 29 to 52 % |
| by the boat | 844 | 13.9 / 20.9 | 5.2 | 14 to 34 % |
| pool | 844 | 7.0 / 20.9, worst 875 | 6.2 | same run |
| bridge end | 844 | 20.8 / 34.7, worst 1069 | 10.7 | same run, first place looked at |
| bridge end | 1920 | 20.8 / 27.9 | 8.3 | 20 to 54 %, second run, b-4c304996efbe |
| pool | 1920 | 20.8 / 27.8 | 8.9 | same run |
| by the boat | 1920 | 20.8 / 27.8 | 9.9 | same run |
| the same three | 1920 | 48.7, 48.5, 41.6 median | 11.9, 11.2, 11.7 | first run, 34 to 90 %: thrown out, the processor was full |

The page's own thread is the limit, not the card. Largest named costs there: `world-walk.js` walk (1.0 to 2.7 ms a frame) and three's `projectObject` (0.7 to 1.8); of mine, `inward-ring.js` update 1.2 ms once, at the pool.

Seconds, one walk by a script that knew the answers (1920, from the end of the first bridge): third lock 66, seal's bridge 78, seal won 137, open 148. Left alone, he loses the duel 64 s after it starts.
