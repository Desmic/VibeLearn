# Adversary: gameplay. Is it fun, and does it grow?

23 December 2026, evening. I read code, briefs, notes and one timeline, and opened 6 pictures of 8. I ran no game. I saw no movement and heard no sound. No new player has played this level (TASK-BP1-NOTES.md, line 6).

GAME = E:/Projects/VibeLearn/experiments/bellweather-arcade. BRIEFS = E:/Projects/VibeLearn/docs/briefs.

## Score: 4, the same as the critic

The main facts hold in the code. One thing is unfair to the level: the pool is a real puzzle. In IN1's table of all 720 orders of touching everything, lock 1 always opens, lock 2 opens in 120 and lock 3 in 60 (_scratch_review/in1/solve-before.txt, lines 7, 14, 21). That does not lift the score. The ride, the joins, Mira and the town's wants are not in the story a player gets.

## The gaps

**gameplay-1, made things cannot be played with by hand: IN WORK (RD1, then JG1).**
True. The ride is a fixed path over 9 s (GAME/src/city/play.ts 897 to 931; rideSecs in first-words-play.ts 95). RD1 has steering, standing on things and his own bridge (BRIEFS/task-RD1.md 25 to 30). JG1 has the jump. src/kit/mount-ride.ts and thing-body.ts already exist. The plan is enough on paper. Two risks: it reaches the player only after the split of play.ts, and nobody has felt the steering.

**gameplay-2, the return of his powers has no play: IN WORK (LW1 builds, RD1 wires).**
True. In the timeline the last exchange is won at 412.6 s, his words are back at 421.1 s, and control is taken at 428.9 s. That is about 8 seconds of play with everything back. RD1 has the wiring (task-RD1.md 31 to 32 and 111 to 128). The plan is enough. "Wire it as it is" is harder than the critic says: the proposal was never compiled, the play still moves the ridden thing (LW1-D3), and there was no floor past z -53.5 when last checked (LW1-D8).

**gameplay-3, the way out is not a set of puzzles: IN WORK (PB1).**
True, and a little worse. A bell answers the shell, the dark and the door by the rules. "Kite", his first word back, crosses the gap by itself (TASK-BP1-NOTES.md line 71). PB1 has it: "Each place wants a fresh idea" (task-PB1.md 33). Weak spot: that is third in its list, after funny failures and the drop. Put it first. The critic's sentence is too wide: this is about the dark, the door and the gap, not the pool.

**gameplay-4, two things together do not make a new thing: IN WORK (JN1) for the wheel; nobody for things meeting in the world.**
True in the game as committed: the last thing is made, with a longer label and hidden strengths (play.ts 1572 to 1591). In JN1's copy it is already mended and it is funny: a bell and a cloud make a sheep, two bells make a telephone (GAME/quality/jn1/play-pairs.jpg). JN1's plan closes the wheel half once wired. "Made things act on each other where they stand" is a new idea with no owner. It should wait until the joins are in and somebody has played them.

**gameplay-5, "say anything" runs dry: IN WORK (SY1).**
True in the newest picture I found (GAME/quality/wk1/01-elephant-1920.jpg, 09:21): one orange letter with eyes. SY1 has all of it: readable bodies, hello, "it" (task-SY1.md 170 to 175). Enough for reading and answering. Not enough for beauty: an elephant will be a readable word, not an elephant. New models are AS1's, and few.

**gameplay-6, the Warden's test is not a contest: STANDS. Owner: nobody.**
The heaviest gap without an owner. IN1 is told to leave the duel as it is (task-IN1.md 497). Two corrections. First, the timeline is not "touch and say the word, three times out of three": the first exchange was won by one touch and no word at all (371.5 to 375.5 s); the second and third by a touch and a word. Second, the duel page also says "make him say it" stays, as a puzzle with a lesson before it (DUEL-OF-WORDS.md 40 to 43). The pool is that lesson. So add to the seal, do not replace it. Having the seal as the first small duel is marked as Claude's own choice (FIRST-LEVEL-BUILD.md 33), so the supervisor can change it. He has few words at that point, so test one exchange with those few before planning three.

**gameplay-7, one road, one want, no reason to come back: IN WORK (MI1, CT1, GT2).**
True today. MI1 has Mira's word game, CT1 has dares and a kept gift (task-CT1.md 471 to 478), and free play after the name is decided (WAVE3-20261223.md 62). The proposed new file, remembered.ts, mostly repeats CT1's kept gift: do not open a package for it. What the plans do not cover: MI1's and CT1's wirings have never been in one build and touch the same lines (TASK-CT1-NOTES.md 64). The road after the Warden stays a single line in every plan I read.

## Things called locked that I doubt

- "No refusal, and many answers": the many answers are real. "No refusal" is not: "hello" gets nothing, and "lamp" at the dark gets a sound and then 12 silent seconds (TASK-BP1-NOTES.md 33 and 58).
- "BRIDGE becomes stepping stones": the picture reads well (frame 156.3). But after the word falls he hops across by himself (play.ts 817 to 820). Lock the idea, not the crossing.

## What the critic missed

**1. On a phone, "say anything" is mostly "pick one of these".**
A finger on Zip opens his line without a keyboard (GAME/src/dream/dream.ts 120 and 151). HN1's brief says it plainly: typing "is switched off" on a phone once the first line has closed (task-HN1.md 18). What is left is the microphone, where the browser has one, and the words offered round him. The mend is only a small mark, fifth in HN1's list (line 35). Raise it to HN1's first or second part and try it on his phone.

**2. The good parts have never been in one game.**
The ride, the joins, Mira, the town and the new ways out each live in a separate copy or behind a switch. All wait for the split, and the split game had never been started when its report was written (_scratch_review/sp1/report-day.txt 16 to 18). Until they meet, nobody can say if the level grows. Name one owner for one joined trial build: Mira, joins, one steered mount, the wall ride. Then one new player.

## Pictures opened (6)

cm2/r2-way-1920, cm2/r2-hand-making-844, lw1/ride-1920x1080, lw1/r2-boat-teapot-844x390, jn1/play-pairs, wk1/01-elephant-1920 (all under GAME/quality/).
