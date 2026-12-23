# Critic: gameplay. Is it fun, and does it grow?

23 December 2026, evening. Read from code, notes, one timeline and seven pictures. I ran nothing, and I saw no movement and heard no sound. No new player has played this level (TASK-BP1-NOTES.md says so), so nobody can yet prove that it is fun, or that it is not.

Short names used below. GAME = E:/Projects/VibeLearn/experiments/bellweather-arcade. DOCS = E:/Projects/VibeLearn/docs.

## Score: 4 out of 10

**In one line:** A first-rate toy for ninety seconds, then a corridor of locks that open too easily, and the best thing in the game (the ride) is not in the game.

## Why

1. The idea is strong and its own: say a word and it stands there. The first making reads at once at phone size (GAME/quality/cm2/r2-hand-making-844-b-658883c60b16.jpg).
2. The hand has little to do afterwards. Of the made things, the player can only make them bigger, smaller, many, or ride them. The ride is a fixed nine-second circle with no steering (GAME/src/city/play.ts, startRide and tickRide).
3. In the whole recorded run of the morning build, the player had about 90 seconds of free play before the Warden, and about 210 after him, out of 460 seconds (GAME/quality/av5/c/whole-1920/timeline.txt). That run was a script giving right answers. A new player will take longer.
4. The puzzles do not ask for new thinking. By the rules, one bell opens the shell, the dark and the door. Any word of five letters he does not have crosses the gap (play.ts, stones; GAME/src/worlds/first-words-play.ts).
5. The Warden's seal can be beaten by touching the two speakers beside it and saying the word offered. The timeline shows exactly that, three times out of three.
6. When all his words come back, the level gives nothing to use them on. In that run control was taken from the player about 16 seconds after he won the last exchange. The ride on the wall of water looks like the best minute of play here, and it opens only with a test switch (GAME/quality/lw1/ride-1920x1080.jpg).
7. Surprise is thin on the second word. Many animals and people said aloud share one body and one joke. "Elephant" is an orange letter with eyes (GAME/quality/wk1/01-elephant-1920.jpg).
8. Much of the cure is being built in side copies. I score what the player meets today, not the briefs.

## What a player can do in about ten minutes

- **Say a thing.** Eleven things have a new model of their own; most other words become letters.
- **Change it:** bigger, smaller, many.
- **Ride it:** nine seconds, no steering.
- **Watch things touch:** a heavy thing squashes a light one, a floating thing lifts a light one, wind moves light things.
- **Hold and join pieces on the wheel.** Today the last thing appears, with some hidden strengths of the others.
- **Catch one loose page.** Nine catch rules. This is the only want in the morning.
- **Open four places** (shell, dark, door, gap), **solve one pool** (three words), **win one seal** (three exchanges).
- **Walk.** He cannot jump, climb what he made, or bump into it.

**What they would do twice:** say another word; many; perhaps bigger. I would not do the ride twice, nor any of the locks. The ride on the wall I would do ten times, if it feels as it looks.

## What already stands. Do not touch

- **The first word becoming a thing.** Zip and the kite are both in the picture, and a voice says "Again! Do it again!" GAME/quality/cm2/r2-hand-making-844-b-658883c60b16.jpg
- **A word he has lost falls as solid letters, and BRIDGE becomes stepping stones.** The best single invention in the level: failure that leaves something to use. Keep the idea; only its price is wrong (gap 3). GAME/quality/cm2/r2-way-1920-b-658883c60b16.jpg, frames 75.7 and 156.3
- **The turn of the level: all his powers, then none.** Mira steps between, and Zip goes grey. It gives the later play a reason. GAME/quality/mf2/round2-scene-844.jpg
- **No refusal and many answers, by what a thing is.** The page has nine catch rules, and the places have three to five answers each. Keep this base. GAME/src/worlds/first-words-play.ts

## The gaps, heaviest first

### gameplay-1. What he makes cannot be played with by hand
- **Player sees:** He gets on his dragon, pushes the stick, and nothing happens. He walks through his own tower, and is carried over his own bridge.
- **Evidence:** GAME/src/city/play.ts (startRide, tickRide, crossGap); DOCS/briefs/task-RD1.md; DOCS/briefs/task-JG1.md
- **Why it separates:** In a top game the thing you made is a new way to move, and moving is a pleasure by itself. Here making ends in watching.
- **Size:** L. **Owner:** RD1 (ride, climb, cross), JG1 (jump and glide).
- **Closed when:** One uncut recording: the player says "dragon", steers it in a turn of their own choosing round the great tree, lands on a tower they made, and leaps off.
- **Build:** RD1's first three parts before anything else in this area. Start with one mount, the dragon, in src/kit/mount-ride.ts, until it is a joy. Then standing on things (src/kit/thing-body.ts). Then his own bridge on his own feet. JG1's jump joins there.

### gameplay-2. The return of his powers has no play in it
- **Player sees:** The seal breaks and every word is his again. Then he walks on, the screen goes white and the Gate asks its question. The wall of water that filled the sky all level is never touched.
- **Evidence:** GAME/quality/lw1/ride-1920x1080.jpg; GAME/quality/av5/c/whole-1920/timeline.txt (415 to 429 s); GAME/src/first-run.ts; DOCS/FIRST-LEVEL-BUILD.md, minute 17 to 19
- **Why it separates:** A top game pays you for a loss by letting you use the power fully, in a big space, at your own pace. This level takes, makes you earn, and then ends.
- **Size:** M. **Owner:** LW1 (the ride), RD1 (its wiring).
- **Closed when:** One recording from the seal's break to the Gate: a word said aloud becomes the board, at least a minute of steered riding, and the player chooses when to stop.
- **Build:** Wire the ride as built, now, as a trial in one copy. Do not wait for its finer looks. Any word he says is the board, and each kind rides differently. Leave the Gate until the player goes to it.

### gameplay-3. The way out is not a set of puzzles
- **Player sees:** "Bell" opens the shell, then the dark, then the door. At the gap any word of five letters he lacks makes the crossing. A wrong idea often gets nothing.
- **Evidence:** GAME/src/worlds/first-words-play.ts (PLAY_PROBLEMS); GAME/src/worlds/first-words-pieces.ts (PIECE_TRAP.answers); GAME/src/city/play.ts (stones: letters times 1.15 m against 5.4 m); GAME/TASK-BP1-NOTES.md, section 1; GAME/quality/bp1/silences.jpg
- **Why it separates:** In a top game each place turns the last idea on its head, and a wrong try tells you something. Here the first right answer ends the thinking.
- **Size:** M. **Owner:** PB1.
- **Closed when:** One recording of a new player who tries the bell at the door, sees it fail in a funny and telling way, and gets through with an idea of their own.
- **Build:** PB1's package with one aim put first: three places, three different thoughts. The dark is about what gives light and for how long. The door is about size and slyness. The gap is about reach and strength, where letters hold only while he keeps moving. First part in src/city/way-out.ts and gap-edge.ts, which exist and are not wired.

### gameplay-4. Two things together do not make a new thing
- **Player sees:** He joins a star and a kite on the wheel and gets the last one, with a long label. The wheel looks like a promise and pays nothing.
- **Evidence:** GAME/src/city/play.ts (readRow, makeRow); GAME/quality/jn1/play-phone.jpg; GAME/TASK-JN1-NOTES.md (28 of 38 joins do all they should, in a copy, not wired)
- **Why it separates:** Finding out what two things make is what sends players back to a toy for hours, and tells their friends. It is the cheapest depth this game can have.
- **Size:** M. **Owner:** JN1. What things do to each other once they stand there: nobody.
- **Closed when:** One recording: star then dark makes a hole that drinks the dark, dark then star makes something else, and the player goes straight back to try a third pair.
- **Build:** Land JN1's joins as soon as the split of play.ts allows, the ten best first. Then a small new package, src/kit/thing-meets.ts: made things act on each other where they stand (fire burns paper, water puts fire out, a bell wakes what sleeps). Today only squash, lift and wind exist.

### gameplay-5. "Say anything" runs dry on the second or third word
- **Player sees:** Elephant, lion, friend and mum all come as the same small letter creature with the same line. "Hello" gets silence. "Make it red" makes something else.
- **Evidence:** GAME/quality/wk1/01-elephant-1920.jpg; GAME/quality/wk1/words-after.txt; GAME/TASK-WK1-NOTES.md (D3, D4, D7); DOCS/briefs/task-SY1.md
- **Why it separates:** The whole promise is that the game listens. A top game built on this would reward the odd word more than the plain one.
- **Size:** L. **Owner:** SY1.
- **Closed when:** One sheet of twenty words typed by somebody outside the team: each thing can be told from the others without reading a caption, and "make it red" turns the last one red.
- **Build:** SY1, in this order: a readable body for each word (src/kit/word-body.ts), then "it" means the last thing made (src/city/said.ts), then hello. The turns of the sky come last.

### gameplay-6. The Warden's test is not a contest
- **Player sees:** A pale disc says a sentence one word at a time. The lines that beat it hang in the air on both sides. Touch one, say the word that lights up, and it is over.
- **Evidence:** GAME/quality/cm2/r2-way-1920-b-658883c60b16.jpg (frames 213.9 to 267.1); GAME/quality/av5/c/whole-1920/timeline.txt (360 to 415 s); GAME/src/city/seal-place.ts; GAME/src/kit/seal-duel.ts; DOCS/DUEL-OF-WORDS.md
- **Why it separates:** A great opponent reads you, changes, and makes you use everything you have learned. This one never answers what you did, and nothing you can make counts in it. His page records Desmic's verdict on two trials: "'Say anything' is more fun, and leads" (DOCS/DUEL-OF-WORDS.md, line 37; the page's words for his verdict). The seal is built on the other one.
- **Size:** L. **Owner:** nobody for the contest itself. IN1 has patience and clarity at the seal, and is told to leave the duel as it is.
- **Closed when:** One recording of three exchanges in which the seal does three different things to him, and the player answers each with a different thing they made or said, one of them unplanned by us.
- **Build:** A new package. First part, one exchange in a new file, src/city/seal-contest.ts, behind a switch: the seal's next words show what it will do (a tide rises, the way shuts); time slows; the player makes anything they own; what the thing is decides the result. Keep "make him say it" as the last of the three, where the pool's lesson pays off.

### gameplay-7. One road, one want, and no reason to come back
- **Player sees:** In the morning only a loose page asks for anything. After the Warden there is one line of places in one order. At the end the name comes up and he is held there.
- **Evidence:** GAME/src/worlds/first-words-play.ts (PLAY_PAGE, PLAY_PROBLEMS); GAME/src/worlds/first-words-run.ts (come, end); GAME/TASK-MI1-NOTES.md; DOCS/reviews/WHOLE-LEVEL-PLAN-20261223.md, section 1
- **Why it separates:** A top game's first area is full of small wants and side finds, remembers what you did, and is different the second time. This one spends its toy in one short morning.
- **Size:** L. **Owner:** CT1 (dares and gifts), MI1 (Mira's word game), GT2 (free play after the name), SV1 (coming back; held as a detail). The link between them: nobody.
- **Closed when:** Two recordings by two people whose mornings share fewer than half their events, and the first person starts again unasked.
- **Build:** Land MI1, then CT1's dares, so the morning has four or five wants and the player picks. Then GT2's free play with all words back in the changed court. New small part: src/city/remembered.ts, where the town keeps two or three things this player made and shows them after the loss and at the end.

## What I could not judge

- **Whether it is fun.** No new player has played. One blind session of the current build, with screen and voice recorded, settles it.
- **How it feels in the hand:** walk, turn, the ride on the wall. One recording at true speed with the thumb or keys in view, and Desmic's own hand on it.
- **Whether the jokes land.** Most lines have no voice, and every run was silent. One pass with Zip's voice in, heard by somebody new.
- **Whether the pool teaches or confuses.** The only runs I found were by scripts that knew the way. One new player at the pool, thinking aloud.
- **Whether Mira's scene, the town and the joins work together.** They have never been in one build. One run with all three.

## Pictures opened (7 of 8)

1. GAME/quality/cm2/r2-way-1920-b-658883c60b16.jpg
2. GAME/quality/cm2/r2-hand-making-844-b-658883c60b16.jpg
3. GAME/quality/lw1/ride-1920x1080.jpg
4. GAME/quality/jn1/play-phone.jpg
5. GAME/quality/bp1/silences.jpg
6. GAME/quality/wk1/01-elephant-1920.jpg
7. GAME/quality/mf2/round2-scene-844.jpg

Read only in part: DOCS/THE-WHOLE-GAME.md (first 300 lines), src/city/play.ts (the parts on saying, acts, rides, letters, problems and rows). I did not open src/worlds/first-words-lexicon.ts itself, only its printed table, and read src/first-run.ts only by search. From tools/AI-PLAYTEST.md I read the last 120 lines; its newest blind players played the old game.
