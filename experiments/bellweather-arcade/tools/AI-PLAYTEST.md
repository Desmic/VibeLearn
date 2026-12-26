# AI play-tests

## 18 December 2026 · Direct developer play, unscored

I played the opening of the [Render release](https://bellweather-first-words.onrender.com/) in installed Chrome with the extension. Settings identified b-0e95c40b49fc. I clicked Start, watched the opening tower and used Skip when the first caption persisted across observations. The Painted / Before switch overlapped Skip. I walked forward, adjusted left and approached the bell frame. The arch framed the next path clearly. The drag hint sat over Zip, and the objective still read “Meet Mira at the outlook”. I did not reach Mira. The readout reported Intel UHD, Auto Medium, 80% resolution and 1 fps. The window state was uncontrolled. I switched the counter back off and closed the temporary tab.

The audio capture failed to reach the reviewer. I listened separately to seven source clips including the Warden's measured pauses, Mira's offer and her much quieter later message. The raw call of “Mira!” is intelligible before the game's static effect. Check how much comes through after processing. These clips cannot establish the in-game balance. No continuous video was available for this entry.

This earlier opening predates the local letter hunt. Keep these observations separate from the current build and the numbered blind tests. For the next complete city pass, follow [the milestone procedure](../../../docs/WORKFLOWS.md#7-blind-play-test).

The scripted checks (`flowcheck`, `breaker`) know the game. An AI play-tester doesn't: it
sees only what a player sees (a screenshot, the words and buttons on screen) and decides
what to do next. It finds the things scripts can't: unclear lines, hidden goals, answers you
can guess without learning, and moments where a new player gets stuck.

## Running the first level (23 December 2026, task BP1)

The play server now opens the first level by default, from its title, at the address `play-local.cmd` uses. The old game is `--level old`
(chosen by itself for a `--start` with `beat=` or `lab=`, and for `--intent game|utter|ngram`). **No fresh player has played through it yet;
starting one waits for Desmic's word.** What the procedure in section 7 of `docs/WORKFLOWS.md` asks for does not change.

```text
# use a finished copy of the build (bash tools/probes/bp1-build.sh), and keep it for the whole run
node tools/lock.mjs logic <who> -- node tools/playserver.mjs --port 7791 --root <copy>/out --input keyboard --persona student --out <neutral folder>
```

- **The tester's brief** at a keyboard is `tools/playtest/tester-keys.md`: any key, typing, holding a key or the mouse button. By touch it stays
  `tester.md`, which gained a held finger. Neither says that this game wants words.
- **How long:** a tester has 250 looks by default on this level (`--max`); 80 ended in the shell. The title and the film take about 12, the morning and the Warden about 60.
- **What the tester reads:** lines painted in the world are in `writing` once they are written out to the last word; those that came and went are in
  `meanwhile`, in the order they came. No speaker is named: the lettering in the picture names none.
- **The clock** is held while the tester thinks, and only while the player can act. The title, the lab, the film, the Warden's scene and the Gate
  play on: their voices and parts of their pictures run on the page's own time and would part from the game's. The next look brings
  `earlier`, up to eight pictures of what passed. A tester who is slow therefore misses nothing of a film, but sees it as stills.
- **The interview:** `tools/playtest/first-level-intent.json` (draft wording) reaches the interviewer and the leak guard only
  (`node tools/intent.mjs --level` prints it); the default questions are `pass-questions.md`, which name nothing.
- **In the report** (`/trace`, `report.md`): game seconds and steps in each place, and each thing the player said with what it became (a thing, a
  creature of letters, loose letters, a change to the last thing, a word at his ring, nothing seen), with a count for the first 90 seconds of the morning.
  The recorder's events are in `events.jsonl`, the pictures of films in `between-*.jpg`.
- **What such a run cannot say:** the logic lane draws at Low on the Intel chip and a tester sees stills. Nothing about look, motion, sound or speed.
- `tools/playtest/drive.mjs` posts a written list of steps to show that the tool works. Whoever wrote the list knows the game: it is not a play-test.
- `tools/probes/bp1-wrong.mjs` plays wrong on purpose at each place and writes down what the game does first and its longest silence.

## Opening review · 17 December 2026

[Opening through Mira’s departure](../../../docs/MIRA-OPENING.md) records a directed review. The intermediate automated run had 48 passing checks, yet screenshots showed Mira fading during her close-up and the direction button opening Zip’s composer. Both have targeted checks now. Keep a fresh blind run separate from that evidence. After the run ask what the player thinks happened, what they were trying to do and where they would go next.

## How it runs: blind play, then an interview (5 Oct 2026)

Desmic's rule (5 Oct): **don't tell a tester what to test.** A language model is steered by
whatever is in its context, so a tester told to "notice the funny failures" or "try more words
than fit" finds exactly that. The runs before 5 Oct did this. My prompts said "try phrases you
suspect are wrong", "was any failure funny?" and "how did the speaking interface feel?", so their
verdicts were partly my own words coming back. The first blind run of the same test area showed
how much (below).

1. **Start a session:** `node tools/playserver.mjs --input touch --persona commuter|explorer|rarely|student
   [--intent utter --start '&lab=utter'] [--max 80] [--out <a neutral folder>]`.
   If the machine restarts after play and before the interview ends, start it again on the same
   folder with `--resume 1`: it reads the play log and the interview so far and serves only the
   interview (no game opens).
2. **The tester** (a fresh agent) gets **only** `GET /brief`, verbatim, with nothing added.
   That is `tools/playtest/tester.md` with a persona. It says this is a game they have never
   seen, explains how to touch the phone, and says they can stop whenever they'd put the phone
   down. It never mentions:
   - the genre, goals, mechanics or lesson;
   - "fun", "bugs" or "confusing";
   - note categories.

   Personas say who the tester is ("rarely plays video games"), never what to notice. The screen
   comes back as unlabelled writing and buttons; calling one line "the goal" would already tell
   them something. Saying things out loud is optional (`think`). Stopping early is data.

   `tools/blindcheck.mjs` (in `npm run check`) fails if the brief or a persona carries a word
   from any game's design or a word that primes a judgement.
3. **The interviewer** (a second agent, the only one that sees the intent) gets `GET
   /interview/brief` (`tools/playtest/interviewer.md` plus the intent and its items) and the play
   log (`GET /trace`). It questions the **same** tester, who still remembers playing. I only relay
   the messages. The interview goes from open to specific:
   - **recall:** "tell me about what you just played";
   - **probe:** follow their own words, plus two neutral incident questions;
   - **moments:** "at step 34 you tapped the same thing three times; what were you expecting?";
   - **predict:** small what-ifs using only words they met;
   - **ratings:** last, so numbers don't anchor anything;
   - **reveal:** the intent, then "where did you see this?".
4. **Leak guard.** Before the reveal, `POST /interview` refuses a question that uses a word the
   tester hasn't met (not on their screen, not in their own answers) or a judgement word
   (`tools/lib/leak.mjs`). The interviewer has to rephrase in the tester's words.
5. **Findings by evidence level.** Each intent item is marked by how it came out:
   - **unprompted** or **probed**: pass;
   - **only when pointed at a moment**: warn;
   - **only after the reveal**, **missed** or **misread**: fail.

   These go to the `comprehension` lane, tagged with the area tested. Bugs go to `flow`. Each
   report is named by protocol and persona, so several testers of one build sit side by side.
6. `{"type":"end"}` writes `report.md` (with the whole interview), `trace.md` and the standard
   report.

**Story, feel and objective measures (added 6 Oct).** Desmic asked whether the interview covers
the story, what was learned, and the fun (the opening, the feel, the rewards, intuitive play),
and how sure we are that it came across as intended. Three things answer that:

- **Experience items.** A game's manifest (`intent.story`, `intent.experience`) and an utterance
  spec (`experience`) list what a newcomer should *feel* ("the first minute makes you curious",
  "a failure makes you laugh"). They are drafts until the designer confirms them. The interviewer
  marks each one `felt | asked | not | unclear` with the tester's words as evidence. Feelings are
  where an AI tester is least trustworthy, so these go to the `feel` lane **as evidence for a
  person to confirm**, never as a pass. Only `not` (the tester said the opposite) warns.
- **More questions in the interview** (12–16 in all):
  - "what were you thinking in the first minute?";
  - would they keep going or put it down;
  - "what was it like to [their words]?";
  - characters, named only as the tester named them;
  - a **teach-back** ("how would you explain [their word] to a friend about to play?"). This
    catches a wrong mental model that a yes/no question would miss;
  - after the ratings, "what did that number mean to you?";
  - after the reveal, "what, if anything, would you say it taught you?".
- **Play metrics**, measured from the log and not from what the tester said:
  - steps;
  - where they stopped, and whether they failed;
  - steps per goal and the step of first progress;
  - stalls (3+ unchanged screens) and repeated taps.

  These head the trace the interviewer reads and the report ("The play, measured"). A tester
  who says "it was intuitive" after 30 stalled steps is caught by the numbers.

**Directed tests** (`--protocol directed`, e.g. the loophole hunter) still exist for testers who
are *meant* to be told what to try. Their findings count for robustness and learning, never as
evidence of what a newcomer understood.

An AI player approximates a newcomer; it doesn't replace one. It can't feel motion or hear
the music, and it acts seconds after each screenshot. A real beginner play-test is still owed.

API: see the top of `playserver.mjs`. With `--input touch`
every action is a phone's: taps that wait for a prompt to hold still, the thumb stick, a
one-finger drag to look (fixed 4 Oct: the first cold run tapped with a mouse, so the game
believed it was on a laptop and showed the keyboard hint, and it had no way to turn the camera).

Limits to keep in mind: an agent acts seconds after each screenshot, so anything that needs
quick reactions (catching a falling word) looks harder than it is for a person. Treat those
findings as "check with a person", not as facts.

## What the tester sees, and what we keep (26 Nov 2026)

- The game's clock keeps real time while the tester thinks (`draw=lazy`, tools/CHECKS.md): before this, software
  drawing ran it ~15x slow, so a still could catch a 0.75 s camera turn a third of the way round (run 41).
- Each look can carry `meanwhile`: writing that came and went on screen since the last look (the page notes the writing
  every 150 ms). A person sees the screen all the time; a screenshot tester saw only stills, and missed lines and the
  Peal's 1.5 s rank word.
- Each look's full state goes to `state.jsonl` (never to the tester). After a run: `node tools/triage.mjs <run>`, then
  `node tools/jump.mjs <run> <step>` on each sore moment before deciding it is the game's fault.

## Personas used

Blind personas live in `tools/playtest/personas.json` (commuter, explorer, rarely, student, all aged 19–22 since 10 Oct: the target audience is early twenties): who the
tester is, nothing more. The two below were the directed personas used before 5 Oct; the first
one's "notes every moment of doubt" is exactly the kind of priming the blind brief removes.

- **Newcomer**: an adult (the audience is 18+, decided 3 Oct) who has never seen the game and
  plays games casually; tries the obvious thing first; notes every moment of doubt.
- **Loophole hunter**: plays once to judge the lesson, then tries to get the reward without
  understanding: elimination, memorising positions, reloading after a wrong answer, mashing,
  leaving mid-puzzle, falling off.

## First run (1 Oct 2026)

**Newcomer** (start of the game, about 70 actions; reached the skiff's last word):
- Fixed: the "Feed the core" button sat under the puzzle prompt on a phone screen.
- To look at with a person: the spark's goal was hard to find (arrow flipping), the camera
  wedged between a tree, a banner and the cliff near the bell garden (mirrored banner text is
  its back face), finding Mira took about 10 moves, falling words leave the screen.
- Confusing line: "the core reads words" before the player knows what the core is.

**Loophole hunter** (Stop 2, 52 actions, finished three times):
- Lesson judged clear; the split screen ("9 pieces, 6 slots. Too many!") does the teaching.
- Fixed: the piece-count question could be solved by elimination (6 = words, 28 = letters);
  it now has a near-miss option and the options are shuffled. The tempting call no longer
  splits a word into single letters (that would teach the wrong idea). "Right!" after a
  reload now says "Right this time." (the first try already counted). Restart from the pause
  menu now closes the loom console. Finishing Stop 2 is saved.
- Held up: reloading can't fake a first try, mashing doesn't double anything, the island edge
  holds.
- Still open: speech bubbles can run off the screen or cover the goal line; the skiff was
  hard to find on Blossom Isle.

## Echo & Engine slice (2 Oct 2026)

**Newcomer** (starts at the skiff scene, 44 actions; woke the skiff):
- Fun 7/10, clarity 5/10. It explained the engine back in its own words: "you put words in its
  ring in order… it guesses the next word… feed the guess back in and it keeps going." That's
  the Stop 1 outcome, said by the player.
- Delights: pulling a word out of what someone says; "sink" really sinking the skiff; the
  engine saying "um" when unsure.
- Fixed: taps on far words did nothing (reach raised to 14 m, a bigger tap target, and a
  "walk closer" hint beyond that); the loop line was hard to read (now "It guessed
  “Blossom”! The loop that feeds guesses back is broken. Load the next words yourself.");
  no payoff (the finished sentence now shines over the skiff as it wakes, before the stars);
  a dark pole in the engine view (camera moved).
- Still open: the follow camera in tight spots near the outlook (trees, walls).

## Polish pass (2 Oct 2026, evening)

**Newcomer from the title** (about 78 actions; woke the skiff with 3 stars). Polish 4/10, fun
6/10 before this pass. It loved the look, Zip's lines, words orbiting Zip, the hologram reveal,
and the broken-loop idea ("a really clever way to teach next-word prediction").

Fixed after this run:
- **Camera.** Lobed tree crowns, shrubs, trunks, branches and slim posts now step aside when
  they come near the lens or between the camera and Zip (`clearSight` in `canopy.ts`: crowns
  and shrubs shrink per lobe in the vertex shader; trunks and posts screen-door fade). When
  squeezed against a wall while walking, the camera eases round to the side with more room
  ("whiskers") and lifts higher over Zip. Cutscenes and the engine keep sight of what matters
  (`story.focus`).
- **Wayfinding.** A new goal makes the camera glance toward it once (dragging takes over at
  once). The edge arrow is drawn (it pointed the wrong way in some fonts) and stays steady
  when the target swings behind: it sits at the bottom and points down, on the target's side.
  The loose spark has a column of light.
- **Text.** Speech bubbles, thoughts and world labels stay on screen and below the goal line;
  hints and Zip's thoughts pause during cutscenes; the walk/look hint goes after 14 s; the goal
  line clears while Mira talks; hanging the lantern says so.
- **Juice.** Catching the spark bursts gold into Zip's chest. Sparks draw as one instanced mesh.

Second and third newcomer runs (camera and wayfinding only) still scored the camera 3/10, so the
camera got a proper measurement instead of guesses: `__arcade.viewProbe()` and `__arcade.pick()`
report what blocks the view, and a scripted walk through the opening routes scores the real
follow camera every half second.
- Merged town pieces (stone blocks, window walls, pillars) never stopped the camera, because
  merging dropped them from the camera's solids. Each solid-looking piece now leaves an
  invisible box for the camera.
- On a phone held upright, the camera looked well above Zip to frame the architecture; close up,
  that pushed Zip off the bottom of the screen. The lift now fades as the camera comes close.
- When pinned close (walking toward the camera), the whiskers search wider and turn faster.
- Result on the scripted routes: bad frames went from 25 of 95 to 1–2 (brief moments), and 0 of
  52 around the arrival arch.
- Also: the shield moment in the attack plays in slow motion (time to be brave), the empty shot
  after the bolt is capped, and the bell garden has a label while the spark is loose.

Note on the AI tester: it counts leaves framing the top of a shot as a fault. Some of that is
deliberate composition; the fixed talk and cutscene shots were left as they are.

## First cold run (4 Oct 2026, newcomer, phone; build b-a3e92533a7ec)

82 steps from the title through waking the skiff (2 of 3 stars). Cold account before the
intent: understood the world, Zip, Mira's abduction, the word-ring engine and "it predicts the
next word and feeds the guess back". First look: **stop and look: yes; keep playing: unsure**.
The gate recorded the comparison as the `comprehension` lane: **fail** for that build.

- **Blocker:** "Get your voice back" (the spark chase) couldn't be navigated: about 25 steps
  circling the arch, the edge arrow flipping sides, the spark never seen; finished by accident.
  (The same complaint as the 1 Oct newcomer run: still open.)
- **Major (learning):** the loop-fix decision wasn't a decision: "Blossom" was the only word in
  the tray, so "fixed the loop first try" was earned without choosing what the engine reads.
- **Camera** pressed into Zip's head near the arch (steps 23, 45, 53, 57).
- **Two ways to collect words** (the tutorial's "Tap" circle and the "Absorb" prompt) read as
  two mechanics; the first word taken was never shown.
- Tester artifacts, now fixed in the play server: mouse taps on a phone (the keyboard hint, no
  stick until later), no camera drag, a 5 s tap timeout on a popping-in prompt ("Shield Mira!").
- One game change it caused: aim choosing between a word and the engine (introduced the same
  day) hid the plaque's word; words come first again at the pilot stone.

## Utterance test area, three cold runs (4 Oct 2026; `--start '&lab=utter' --intent utter`)

Keep playing went unsure → unsure → **yes**; fun went "mildly" → "laughed" → "fun". The lesson
for any mechanic: **a joke the player only reads is half a joke.** Every failure has to be seen
happening (the short bridge tipping into the sky), with the camera holding on it until the line
is said. Details and the changes between runs: `docs/UTTER-DESIGN.md`.

## First blind run (5 Oct 2026; utterance test area; commuter persona; build b-95a50d842d0c)

Told nothing, the tester played the obvious phrase at every place: "bridge", "long bridge",
"lantern". Every one worked first time. It put the phone down after 42 steps ("Bus stop"). The
interview took 13 questions; two were refused by the leak guard (a bug in the guard, fixed:
"number" and "score" in the rating question). It scored the game 6/10 and would play the next
part ("to see what 'sky' does and to finally try 'paper bridge'").

| Idea | How it came out |
| --- | --- |
| saying makes a thing | unprompted: "one word and one tap, and it made something real in the world" |
| words come from the world | unprompted |
| only a few words fit | unprompted but shallow: "didn't wonder what a third slot was for" |
| read in order; late words are too late | only when asked to predict ("bridge long" → "a normal short bridge… 'long' as leftover junk"), and "I'd have typed 'long bridge' anyway" |
| a cut-short phrase gets the likeliest guess | **misread**: "a puzzled comment and nothing built" |
| vague phrases get the likeliest thing | only when asked to predict |
| failures show why | only when asked to predict; **0 of 6 failures seen** |
| it's how a language model works | **missed**: "'My engine' read as a robot gimmick" |

Compare run 4 (directed, the day before), which said: keep playing **yes**, "the 3-word cap is
explained clearly", "gently fun". The blind tester never failed, so it never met five of the
eight ideas. The difference was my prompt, not the game.

What it found that the directed runs couldn't:

- The joke sign "Paper is not a building material" read as a **warning, not a dare**: "pleased
  with myself for not falling for it." Nothing says failing is welcome until the end card.
- The obvious phrase always works, so the thinking is over quickly and the walking takes longer.
- Getting lost (steps 6–26): look-alike islands, a camera that swings too far, Zip stuck against
  a signpost (steps 9–11 and 22–24, confirmed in the screenshots), and a place label stuck on
  "Inner courtyard".

Play-server fixes from this run:
- The screen text now includes everything written (speech bubbles were missing: Zip's "My engine
  reads words in order" line).
- A tap by label skips a greyed-out twin with the same label.
- Failed actions are logged in the trace.

## Blind runs 6 and 7: variant B of the test area (5 Oct 2026)

Same brief, same persona, a fresh tester each time, `--start '&lab=utter-b'`. The results and what
they mean for the design are in `docs/UTTER-DESIGN.md`. Compare runs with
`node tools/playtest/compare.mjs <run dirs> --names …`.

Play-server fixes from these runs:
- **Label matching ignores line breaks:** "✦ Speak" now finds "✦\nSpeak". Before this, testers
  tapped the orb by screen position.
- **Stick pushes can be as short as 0.2 s:** a 1 s minimum overshot a bridge entrance. The brief
  says so, and the blind check caught the first wording ("short", "small" are design words here).
- **Reports carry the area or variant in their name** (`playserver-blind-commuter-utter-b`).

The writing capture can still miss a speech bubble that is fading in at the moment of the
screenshot. The tester sees it in the picture, so the interviewer checks screenshots before
calling a quote invented.

## Blind run 8: the main game from the title (6 Oct 2026; commuter; the baseline before camera fixes)

This was the first blind run of the real game. The tester played 77 steps and stopped during the
skiff flight: "the word-engine bit was the fun part, the walking around was a slog". It scored
6/10 ("If moving around were smooth, I'd have said 7 or 8") and would play the next part, but
"I'd give up quickly if the next area has a lot of wandering before the puzzle."

| Idea | How it came out |
| --- | --- |
| premise (Zip, Mira, the Warden, the goals) | unprompted |
| it teaches how next-word prediction works | **unprompted**, said aloud at step 68: "oh it is predicting the next word. like autocomplete. I feed its guess back in" |
| sequence (the engine reads everything so far) | **misread**: predicted that "Blossom" alone would give "Isle" ("You don't need 'Skiff, rise, toward'") |
| context (only what it's given) | probed (not reached in play) |
| pieces / room | missed (not reached; pieces only from the optional card) |

Honest issues it surfaced, each now measured or fixed:

- **The camera pressed into Zip's head** near the arch: "half my screenshots were a close-up of a
  robot face". `tools/moveprobe.mjs` found it in 17 of 64 sweep frames at one arch spot.
- **The spark chase** ("Get your voice back"), the third run in a row to nearly quit here:
  - the arrow flipped sides when the goal was behind;
  - the spark hopped away four times, often behind the player;
  - the catch went unnoticed.
- **Stuck on edges and poles.** moveprobe: pushing along an edge moved 0.00 m (a dead stop).
- **The flight:** holding the stick up climbed, so the distance grew (117 m to 133 m). The tester
  thought it was flying the wrong way.
- **Testing-tool issues, fixed:**
  - a pulsing "Shield Mira!" could never be tapped, because Playwright waits for a button to hold
    still; the play server now taps where the button is, like a finger;
  - the strict phase order stopped the interviewer going back to a moment, so it's relaxed:
    recall first, the reveal last;
  - the play log now records where the player stood.
- **Design:**
  - the loop puzzle never makes the player compare "the last word" with "everything so far", so
    that misconception survives;
  - after "Now it feeds itself…" the engine takes only one step;
  - pieces are taught only by an optional card;
  - the hint ("name, then action, then way") made the engine feel like a pattern check rather
    than prediction.

## Blind run 9: lab variant B with working memory (6 Oct 2026)

Word order came out unprompted for the first time. The ring kept the failed phrase, so the natural
fix put "long" after the bridge, and it was too late. The engine's guess was misread again
(4 of 4 runs), and working memory never bit, because no phrase needed four words. Details are in
`docs/UTTER-DESIGN.md`. `compare.mjs` now has a run-by-run table for the lab.

Testing-tool note: the 3D word labels in the scene (on signs and objects) aren't in the play log's
text, because they're drawn in WebGL, not the page. The interviewer checks the screenshots before
calling a quoted word invented.

## Blind run 10: the next-word lab (6 Oct 2026; `--intent ngram --start '&lab=ngram'`; commuter)

This was the first run with the new interview (experience items, metrics). The tester stopped
after 31 steps ("Cute. Autocomplete as magic words. Wish there was more."). Without being asked,
it named the idea as predictive text, and it called choosing "lantern ×1" over "plane ×4" "the
most satisfying moment". It also found three real problems:

- **A word from the next platform could be tapped from across the gap.** It absorbed the
  builders' song before the first place. That skipped both lessons: "bridge" alone crossed the
  first gap, and "long bridge" was already the favourite at the second. It never met the
  frequency lesson (`more`: missed) or a funny failure. **Fixed:**
  - tapping a word now reaches 5 m in this lab (`LabVariant.reachTap`);
  - taps don't absorb while a made thing is being shown. A tap during the shot had looked like
    the cause of the bridge.
- **Zip's reading line contradicted the ring.** After the song he said "Now my engine knows
  what comes after 'bridge'", but the ring said nothing comes after it. **Fixed:** the reading
  line always names the pairs it learned.
- **"Mira would laugh"** at the end means nothing in a lab. The lab now has its own end line.

**Testing-tool lesson:** the interviewer's "What were you thinking in the first minute?"
tripped a safety filter on the AI tester twice. That ended its session after two answers, so
the interview was only recall. The question now reads "What did you make of the first
minute?", and the brief says never to ask an AI player about its "thinking". Findings were
graded from the two answers and the log, and the report says so.

Metrics: 31 steps; first progress at step 7; one stall (steps 1–5); no repeated taps.

## Blind runs 11 and 12: the next-word lab after fixes (6 Oct 2026; commuter)

| | run 10 | run 11 | run 12 |
| --- | --- | --- | --- |
| make, reads, next, steer | unprompted | unprompted | unprompted |
| frequency | unprompted | when pointed at | unprompted (the top-three cutoff still missed) |
| more (read more to make it likelier) | missed | probed, weak | **unprompted**: "now 'bridge' beats 'way'… that's when it clicked" |
| model | unprompted | unprompted | after the reveal ("I'd have said it's like predictive text") |
| felt: reading / funny / clever | unclear / unclear / felt | felt / not / asked | felt / **not** / **not** |
| keep playing | — | 6/10, yes | 6/10, yes |
| steps; first progress | 31; 7 | 63; 17 | 53; 8 |

**What run 11 found, and what changed:**

- **Twelve steps lost at the first edge.** In this lab you need a word before you can speak,
  and nothing said so. Now the goal reads "Absorb a word from a sign", and the beacon points at
  the nearest one, until Zip carries a word. In run 12, first progress came at step 8, not 17.
- **"The camera kept spinning", the top complaint.** I measured it. The play server now records
  where the camera faces, and the metrics list every 30°+ turn the player didn't make (a replay
  of run 11's moves showed walking never turns the camera). The turns all came from speaking:
  - a cut to a front shot when the ring opened;
  - a side-on shot of the made thing;
  - an instant snap back.

  Changes:
  - the lab no longer cuts when the ring opens;
  - the camera eases back after the shot (`turnTo`);
  - after run 12 (two turns of 80–110° per speak), the shot now comes from behind Zip and about
    35° to the side;
  - the camera's way back is aimed from where Zip spoke. A player who walked on during the shot
    had passed the next platform's centre, so the camera turned right round (174°).

  Replaying run 12's own moves on the new build, the largest turn the player didn't make is 74°.
  Before, turns of up to 174° came from the same moves.
- **"Treated the numbers as decoration."** Changes:
  - each bar now has two colours: what the engine came knowing, and (gold) what Zip has read;
  - when reading changes a favourite, Zip says so ("Now 'bridge' beats 'way' after 'long'"). In
    run 12, that line is the moment `more` came out unprompted.

**What run 12 found, and what changed:**

- **The three-word cutoff was never met.** The tester read every sign before speaking, so
  nothing it needed was ever too rare. Even when pointed at it, the tester hadn't noticed the
  dimmed words.
  - Now the doorway needs both signs there: with only the note read, "lantern" is too rare to
    say after "paper", and the lantern hook makes it sayable. The last place now needs what the
    first two taught, as run 9's tester asked.
  - This isn't forced failure. A player who reads both signs first just sees "lantern ×3 +3".
  - The "too rare to say" line is now real text (it was a CSS pseudo-element, so the play log
    couldn't see it and the leak guard refused it).
- **"Wrong felt like nothing happens."** A phrase that makes nothing ("rope burns", "long ago")
  now appears over the place as glowing words, hangs, and tumbles into the sky.
- **The reading lines went by too fast.** They now stay on screen for as long as their length
  needs.
- **A shared word was carried twice** (two signs say "paper"). This left a stray chip in the
  ring. Echo now never carries a word twice.
- **Still open:**
  - The puzzles feel easy ("find the sign, say the obvious pair"), and no tester has pressed
    "let it finish…".
  - The end card's stars weren't understood, and there's no replay.

## Blind run 13: the next-word lab, round 3 (8 Oct 2026; commuter; 6/10, yes)

**What came out unprompted:** all seven intent items before the reveal ("basically a cute way
of showing how a next-word predictor works"). The top-three cutoff still came out only when
asked. The 6/10 has two causes:

- a rough start. Steps 1–19 were spent at the far edge: the two signs were behind where Zip
  starts, and the words across the gap were drawn bigger. "Might well have quit on a bus."
- "Fairly easy once I understood the rule." No silly outcome ever happened, because the
  tester picked every word and never let the engine finish ("felt more like a word picker with
  stats").

**Changed after run 13:**

- **The start.** Zip now starts at the back of the first platform, with both signs ahead of
  him. Words out of tap reach are drawn small and dim, so the ones here read as the ones to take.
- **The goal arrow.** Testers kept tapping it. Tapping it now turns the camera to the goal (in
  the main game too).
- **Ties at the cutoff are sayable.** "noodle ×2 greyed while ago ×2 could be said" read as an
  arbitrary minimum. The rule is now: its top three, plus anything tied with the third.
- **"Let it finish" is offered.** The first time a first word goes in, Zip says: "Now pick what
  comes next. Or let my engine finish. It has opinions."
- **A short rope or stone bridge says what it was.** It used to say just "A bridge", which made
  the tester doubt that "rope" did anything.
- **The end card** explains the stars and has a **Play again** button.

## Blind run 14: the main game, after the v79 camera and movement fixes (8 Oct 2026; commuter; 6/10, yes)

Run 8 (6 Oct, the baseline) never got past Stop 1. Run 14 went from the title through Stop 1
(it woke the skiff and flew it) to the Blossom Isle satchel in 79 steps.

**What landed:**
- the story and setup, unprompted (Zip, Mira, the Warden, the lost voice, the skiff);
- the subject, unprompted ("teaching you how AI predicts the next word");
- the loop, unprompted and solid ("the guess gets dropped back into the ring, so the next guess
  can see it too");
- the humour ("is this Mario?").

**What didn't:**
- **The middle was a slog:** "fighting navigation for about one minute of the actual clever
  bit". Hunting the three words took 28 steps; the tester never noticed that words float over
  people.
- **The Gate lesson came out backwards.** Zip's line "No Stream in there. Just rules. That's
  what I'd be, without it" made the Gate the dumb one and the engine the clever one.
- **The guess never visibly changed** when the ring's words changed, so "it uses everything in
  the ring" was assumed, not seen.
- **Camera:** about 30 big turns the player didn't make. I added attribution, measured by
  cause:
  - many were the new goal-arrow taps (wanted) and dialogue or flight shots (expected);
  - but plain walks in town turned the camera 54–62°: the "whiskers" that swing the camera
    away from walls. Since the stick follows the camera, the walk bent with it ("walking
    forward sometimes put the goal behind me").
- **Zip as a dithered ghost.** During the lantern dialogue Zip stayed a ghost: his near-camera
  fade only updated in the follow camera, not in directed shots.

**Changed after run 14:**
- **Whiskers:** they now act only when the camera is really pinned (under 1.8 m), and turn at
  most about 34° per squeeze, then just pull in close. The same walks now turn 34° at most,
  down from 62° (`tools/_camwhy` replay, kept in `/tmp`).
- **Zip's fade** follows the camera whatever moves it.
- **The Gate line** is now "A talking gate. It only knows what you hand it." / "Same as my
  engine, really. Better notes, better answers."
- **The goal arrow** levels the view as well as turning it (it could leave the camera looking
  at the floor).
- **The play server** now records why the camera turned (shot, dialogue, goal arrow, glance,
  whisker, walk) and lists the cause beside each turn in the metrics.

**Then (9 Oct, Desmic: "proceed with suggestions"):**

- **The word hunt.** The tester had tapped the "TAP" label under a far word three times with no
  result: the label sits below the word, outside its small hit sphere.
  - Now a tap within about 4° of a word takes it.
  - Zip's first thought on seeing words now ends "Could I just… tap one and pull it in?", so
    the far tap is learned instead of walking to every word.
- **The guess changes visibly with the ring.** While the ring is being edited, the hologram
  shows, dimmed, what the engine would say for the words in it now, before casting:
  - "um / the / …" for a partial ring;
  - "Blossom? 72%" for the full command;
  - in the loop, "petals?" for "Blossom" alone against "Isle? 86%" for the whole sentence.
- **Depth in the test area.** The lab has a fourth place, the lighthouse (see
  `docs/UTTER-DESIGN.md`).

## Blind runs 15 and 16: everything, end to end (9 Oct 2026, build v84)

| Run | What | Persona | Steps | Reached | Score |
| --- | --- | --- | --- | --- | --- |
| 15 | main game | explorer | 191 of 200 | Loom Isle (Stop 2), first time ever | 6/10, "I'd go straight back to the loom" |
| 16 | next-word lab | commuter | 71 | all four places, lighthouse lit | 6/10, yes |

**Caveat for run 15:** the tester's screenshots failed to load (an image limit in its own
session) until about step 114. It played the opening, the engine and the flight from on-screen
text only. Visual findings from that stretch are discounted. Very long runs should be split into
parts.

**What landed:**
- **Main game:**
  - the premise, Mira and the voice;
  - the loop, unprompted and firm ("autocomplete that feeds on its own output"); the broken loop
    was "the click".
- **Lab:** seven of eight lesson points came out unprompted. That includes the new one, `habit`,
  at the lighthouse: "it loves paper plane. I need to feed it more lantern so lantern wins".
  Noodle and paper plane made the player laugh, and the lighthouse "made me think".

**What held both at 6, in order:**

1. **Spots you must stand on exactly.** "Use the Word Loom", "Use the relay" and "Take the note"
   only show on a small spot:
   - The Loom's spot is 2.9 m from the goal marker, but its button radius is 2.0 m. Standing at
     the marker shows no button.
   - Zip's line "Somebody's humming behind that cloth" fires at the same moment the button first
     shows, and drew the player away. They never found the spot again and put the phone down.
     Stop 2 taught nothing.
   - The relay had no button for 12 steps while the player was "right at the relay".
   - The notes took about 35 steps.
2. **The camera.** Both named it as the reason they stopped, or the reason the score wasn't
   higher. By cause:
   - **goal glances:** the camera turns to each new goal even when it's already on screen;
   - **speak shots and the cut back:** two big turns per phrase in the lab;
   - **the goal arrow:** its turn doesn't stay put once you move.
3. **"Only says its likeliest few" doesn't read on screen.** With ties sayable, four words show
   above the "too rare" line, and it read as "seen once means locked". Run 13 read the opposite
   rule (an arbitrary cut). The tie rule needs showing, not just a line.
4. **No arrow during "Read the notes. Take up to two."** The goal has no marker.
5. **Context is read as "trust your sources".** The satchel isn't seen as the engine's input
   until the reveal. Pieces and room were never met (the Loom was unreached).
6. **The journey reads as "chase Mira", not "repair Zip's engine".** The player asked to see the
   engine mended after each isle.
7. **Puzzles that confirm rather than test:**
   - the relay's "tap the words it should read" was answered "by reflex";
   - three of the four lab places were "say what the sign said".
8. **Small things:**
   - the star banner's button vanished before the tap twice;
   - Speak looks disabled with fewer than three words;
   - a word tap landed on another chip while the ring was still opening ("tapped paper, got
     long");
   - the lab never says the link to language models out loud;
   - the title-screen hook (Pim's line) is never paid off.

**Changed after runs 15 and 16 (9 Oct, Desmic: "move ahead with 1–4"):** each measured first, then
fixed, then measured again.

1. **Buttons where the marker is.** New probe `tools/reachprobe.mjs` walks at each station's goal
   marker from eight sides. Before: the Word Loom showed its button from 2 of 8 sides (the walk stops
   at the loom, 1.7 m from the marker, but the button sat on a spot 2.9 m away); the Gate from 5 of 8.
   - The Loom's button now belongs to the loom itself (3.8 m round it, covering the talk spot).
   - The Gate's reach is 2.8 m, the relay's 3.0 m (its "notes pinned" label used to show at 3.2 m
     while the button needed 2.2), the notes' 2.2 m.
   - Zip's loom line now points at the loom: "Somebody's humming inside it. Only one way to find out."
   - After: 8 of 8, 4 of 4 (all walkable sides), 8 of 8.
2. **The camera.** New probe `tools/camprobe.mjs`.
   - A new goal already on screen turned the camera 14°; now 0°. A goal behind still gets one glance.
   - The goal arrow's turn holds while walking at it (4° off after 1.5 s): measured, no change needed.
   - Back from Mira's first line, the camera came back 0.9 m from Zip, pressed into the planter
     behind him, with Zip faded to 45%. It now comes back on the nearest clear side (5.9 m, Zip
     drawn). The play server counts this turn as `resume`.
   - Lab speak shots now pull back along the player's own view instead of cutting to a fixed side
     shot. Measured per phrase in `tools/ngramlab.mjs`: 50–97° into the shot before, 7–25° after;
     the turn back is now made only when the view is far off the way on (one 89° turn, after the long
     bridge, toward the far side).
3. **"Read the notes" has an arrow:** it points at the nearest note not read yet, and moves on as each
   is read.
4. **Small things.**
   - The star banner waits 8 s plus 1 s a row (was 3.8 s plus 0.5 s), shows the time left draining on
     its button, and holds while touched.
   - The ring says "Ready to speak · or add what comes after “paper”" instead of "1 / 3 words".
   - The ring's buttons hold still once it is open (they followed the camera while it settled).
   - At the end of the lab Zip says it out loud: "That's how chat AIs write, by the way. One likely
     next word at a time." / "Same trick as my engine. Mine read six signs. Theirs read half the
     internet."

**Found on the way: tests weren't playing the shipped town.** The test entry (`GAME.testEntry`) left
out the hosted game's settings (the atelier conservatory, the crafted portal and others), so every
harness tool and every blind tester played a different town from the one players get. Claude,
playing the shipped game on Desmic's PC by computer use, got stuck for about four minutes in a
dead-end alley between the conservatory's east wall and the town edge, by Mira's tree; it only exists
in the shipped town. The alley is now closed, the test entry carries every hosted setting, and
`kitcheck` fails if it ever drifts again.

**Pixels-only testers.** `playserver --pixels 1` gives a blind tester only the screenshot (no page
text, no button list) and taps by position (`tapAt`), with its own brief
(`tools/playtest/tester-pixels.md`, guarded by `blindcheck`). Text-and-buttons observation sees more
than a player does.

**Native computer use as a tester (tried 9 Oct).** On Desmic's PC, browsers are view-only to
computer use (checked, and Anthropic's docs agree), so the game was opened in its own window
(`tools/desktop/play.cmd`, an Electron wrapper) and played for about 7 minutes while Desmic watched.
It works, but it is a desktop keyboard (one key held at a time, no diagonals), a few seconds per
action, it takes over the PC, and the game's metrics aren't read. Verdict: keep the cloud play
server as the blind tester; use computer use now and then as a short real-PC check.

**Desmic's calls on the rest (9 Oct), and what changed:**

5. *"For a game the rule is show not tell."* The tie rule is now shown: in the word ring, words read
   equally often share a row (`ngramlab` checks it). No explaining line added.
6. *Satchel as context: "yes if it makes sense."* Shown, not told: when the Gate reads, each note
   leaves the satchel as the same hologram Zip's words are made of and flies along a beam into the
   Gate, the way Zip's engine reads its ring.
7. *"Chase Mira is the bigger picture; once the speech engine repairs are complete we can move to
   other challenges."* No per-isle repair display. The game's intent item `story-journey` now says
   getting Mira back is what the journey is about, and mending the engine is its first part.
8. *Puzzles that test: yes.* The lab's wide gap no longer has its answer on a sign. The song says
   "long rope", the coil says "rope bridge", and the gap needs "long rope bridge": the engine joins
   pairs it read in different places, so the player has to work out a phrase nobody wrote.
   `ngramcheck` proves it solvable in all 24 reading orders and unsolvable without the song.
9. *Pim's title line:* not a gap. The game isn't finished, and the title screen's jokes are about the
   real world (the AI race, tech, humanity), not a setup to pay off. Interviewers shouldn't count
   it as one.

## Blind runs 17 and 18: after the fixes (10 Oct 2026, build v86)

Same setup as runs 15 and 16 (text-and-buttons observation, same personas), so the scores compare.

| Run | What | Persona | Steps | Reached | Score |
| --- | --- | --- | --- | --- | --- |
| 17 | main game | explorer | 161 of 200 | Loom Isle done ("That's Stop 2 for now") | **7/10** (was 6), yes: "I genuinely want to know where Mira is" |
| 18 | next-word lab | commuter | 83 of 120 | all four places, lab done | 6/10 (same), yes, "probably one more session" |

**Camera turns the player didn't make (30°+), by cause:**

| Run | shot | glance | goal arrow | dialogue | whisker | walk | resume | other |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 15 (v84) | 9 | 7 | 7 | 1 | 1 | 1 | – | 3 |
| 17 (v86) | 15 | 19 | 1 | 1 | 1 | 2 | 1 | 2 |
| 16 (v84, lab) | 5 | 5 | 4 | – | – | – | – | – |
| 18 (v86, lab) | 0 | 4 | 6 | – | – | 1 | – | – |

The lab's speak shots are gone (5 to 0). In the main game the glances rose (7 to 19) on a longer run;
they need attributing before the next fix (the word hunt and the isle are the likely sources).

**Run 17 (main game):**
- **Landed unprompted:** every learning item and every story item. The Loom ("short isn't the same
  as small"), the relay's conflicting notes ("made me actually decide who to trust"), the engine loop
  ("watching the guess turn into input… land[ed] better than an explanation would have"). The
  station-reach fixes held: no stall at the Gate, relay or Loom.
- **Held it at 7:** "most of the puzzles were over in a tap or two, with one obvious right answer"
  (the relay "felt more like confirming"; the Gate gave three stars with one note), and "a lot of my
  time went to fighting the camera". "If the puzzles had one real 'hmm' moment each, and moving around
  felt smooth, it'd be an 8 or 9."
- **Stuck:** the word hunt (steps 45–62: "couldn't tell when tapping a floating word works and when
  you need to be close"); the notes (steps 108–131: a board gave no prompt, the arrow went once all
  were read, "lost track of which boards I'd already read").
- **Asked for:** failures that play out (the poster opening the Gate onto nothing, missing words at
  the relay giving gibberish); the flight's rings and drones explained before the flight; the
  engine's percentages readable on a phone.
- **Small:** the stars banner and "Brilliant!" not tappable at steps 97, 135 and 144; speech bubbles
  stacking; "(The bridge fell in the storm.)" read as Zip's aside, not part of the note.

**Run 18 (lab):**
- **Landed unprompted:** make, reads, next, frequency, more, steer, and the whole idea in their own
  words ("basically… how a predictive-text / language model picks the next word").
- **Missed:** the top-3 rule (read as "seen once", then "relative to the top", even with ties on one
  row); the wide gap's join ("it went right past me": they took "long rope" because it was what the
  song gave); habit (reached "half a shrug, half a test", and credited the stone, not the engine).
- **Held it at 6:** the camera, signs out of reach ignoring taps silently, and the lighthouse wander
  (steps 62–75: "that's where I'd have locked the phone"). Zip's "What if it heard me say mine?" came
  after they had already said it.

**Personas corrected (10 Oct, Desmic):** the audience is 18+, mainly people in their early twenties
who want real depth and fun, a place to grow, not 30-somethings. Runs 1–18 used testers in their
late twenties to forties. The personas are now 19–22 (a new one, `student`, added). Scores from
runs 17–18 on are not strictly comparable with what comes next.

**Movement and camera, after runs 17–18 (10 Oct, Desmic: "start on 1"):** measured first, fixed,
measured again (`tools/camprobe.mjs` cases E–G, `tools/reachprobe.mjs` strip scan, `kittest` nav).

- **Where the self-turns came from.** The game now logs why the camera starts each turn of its own
  (`__vlCamLog`: a new goal off screen, or the goal arrow), and the play server records it per step.
  Replaying run 17 showed the glances were one per new goal plus the arrow taps: run 17 simply went
  further (more goals) than run 15.
- **"Turn toward the goal pointed at a glass wall".** The arrow, and the glance at a new goal, now
  face the way to go on foot (a path round walls, `kit/nav.ts`), not the goal through a wall. With
  Mira behind the conservatory: 6.2 m closer after the tap and 2.5 s of stick, against 4.7 m
  sliding along the wall before.
- **Tap-to-walk "sent me to odd places".** Two causes. A tap now walks a path round walls instead of
  a straight line into them. And on the raised Loom Isle the tap met a ground plane five metres below
  the isle: a tap 3 m ahead sent Zip 10 m off; now 0.3 m.
- **"A dithered mess".** Pressed against a wall, the camera now rises 1.3 m over Zip (was 0.55)
  and looks down. Across town (every walkable spot on a 1.5 m grid, eight headings) Zip was faded
  in 10.8% of views; now 5.4%.
- **Wedged.** A scan for body-wide strips found three more along the town's east edge (behind the
  building blocks) and three gaps between Blossom Isle's edge trees and its rim. All closed; the
  scan is now a check.

**Idle flicker (11 Oct, Desmic on his PC):** characters popped to their rest pose for one frame
about once a second while standing still. Found with a per-frame log on his GPU
(`tools/desktop/flicktest.cmd`), fixed in `kit/pose-hold.ts`; escape `qe-rest-pose-pop`.

**Puzzles that test, not confirm (11 Oct, after run 17):** run 17 held the game at 7 because "most
of the puzzles were over in a tap or two, with one obvious right answer" (the Gate gave three stars
with one note; the relay "felt more like confirming") and asked for failures that play out.

- **The Gate.** No single note opens it toward Mira any more. Her page is torn: it says where she's
  going ("…then up the stairs to the bell gardens") but not the way. A new keeper's notice (in
  place of the scribbled note) gives the way ("Old Bridge closed since the storm. Take the Lotus
  Terraces stairs") but not where. The old poster agrees with Mira about where and gives a way that
  no longer exists, so Mira's page + the poster is the tempting wrong pair.
- **Every wrong pair plays out where its notes point**, painted in the arch (`src/gate-view.ts`):
  the poster opens the Gate onto empty sky where the bridge was, a last plank falling; Mira's page
  alone climbs stairs into fog; the keeper's notice alone climbs to an empty landing. The Warden's
  sign still drops a cage; the poster with the keeper's notice ("cross the closed bridge?") and
  Mira with the Warden still make the Gate dizzy.
- **The relay.** The line is jammed: between Zip's words the relay also heard the Warden's
  "Surrender." Tapping every word (the reflex) feeds it the Warden's word, and it babbles it back
  ("Mira, surrender, surrender…" / Mira: "Zip?! Never!"). The right answer is Zip's message so
  far, newest word included, without the Warden's.
- **The notes arrow** now leads round every unread note before it points at the Gate (with one note
  taken it used to point at the Gate at once). The speedrun's rules-led player found it, and now
  looks round for a needed note when the goal points elsewhere, since a goal mustn't give the
  answer away.
- **Voiced:** 11 of the Gate's 12 lines (the Gate had none; the free daily quota stopped the last).
- **Checked:** rulecheck (solvable, a perfect run exists), rules parity with the server's engine,
  flowcheck's isle and relay (now played the wrong way first: the tempting pair, then every word),
  reachprobe, speedrun, timing. Not yet blind-tested.
- **Still open** (`design/stop1-learning-design.json` known gaps): the relay's channel is still
  spelled out on its pinned note ("Lantern channel 7"), so choosing it is close to copying.

## Blind run 19: the main game after "puzzles that test" (11 Oct 2026, build v90; explorer, now 21)

Same setup as runs 15–18. **6/10** (run 17: 7), not sure / leaning yes ("I want to see the Word
Loom and what happens with Mira"); "with the camera fixed and clearer Gate feedback, an 8". Put the
phone down at step 188, at the Gate, never having opened it.

- **Landed unprompted:** the engine and the loop, the strongest result yet: "each output word gets
  added to the end of the input, and the whole thing is used to guess the next one"; asked what
  "Blossom" alone would give: "it uses everything in the ring, not just the last word". Mira taken,
  the voice knocked out. Liked: the engine ("the moment I actually leaned in"), Zip's lines, the
  Warden in Zip's head, the world, the skiff's stars.
- **The Gate failed, and the trace shows why:** they **never read Mira's torn page** (its board, far
  left, never appears in the trace), so they never had the "where". They tried the keeper's notice
  alone ("a place would be nicer") and then the keeper's notice with the poster (the clash), and said
  "there has to be another note somewhere that names an actual place". The arrow had already stopped
  leading to notes (it counts a note as read when Zip passes in reach, not when its text was on
  screen), and after a failure the goal has no arrow at all.
- **The guess teaches nothing on its own:** "my picks all got the same reply". A right guess shows
  "Good call!" and then the Gate fails anyway; they read the Gate as a quiz about the route.
- **Context came only when pointed at** Zip's "Better notes, better answers" (step 134), which had
  appeared on top of the Warden's sign label: then the poster-only and Warden-only predictions were right.
- **Stuck:** finding Mira (steps 4–41, camera into planters, forward walking at the camera); two
  townsfolk blocking a walkway (101–109, escaped with "Return to arrival"); the satchel hidden under
  the thumb-stick circle (136–148); hunting the notes (150–164); the Gate (170–188).
- **New:** the menu's chapter list spoiled the story ("The Warden takes Mira" read at step 38).
  The flight's one star read as "you didn't know these were the goals" (drones never seen, rings
  hard to see against the clouds).

**Changed after run 19 (11 Oct, Desmic: "makes sense, continue"):**

- **A note counts as read once its text has been on screen for a moment** (1.2 s), or when it's
  taken; passing in reach no longer counts. The arrow leads to unread notes again after a miss.
- **The guess sits with the notes:** "You said: Old Bridge" in the satchel strip, marked ✓ or ✗ the
  moment the Gate goes where the notes say. A right guess followed by a miss brings Zip's "Called
  where it would go. So the guess was fine. It's the notes." The old "Good call!" toast is gone.
- **Zip's "Same as my engine, really. Better notes, better answers."** now comes after the first
  miss, not on arrival on top of the Warden's sign. "A talking gate. It only knows what you hand
  it." stays on arrival.
- **The Play tab gives nothing away:** chapters are places ("The outlook", "Blossom Isle"), and the
  labs are named by where they are, with no line on what they teach.
- **The blocked walkway:** the chatting pair now stands on the open terrace, and the rail strip and
  dead-end alley behind the west planters are closed. New in `reachprobe`: with and without the
  townsfolk, nothing is cut off, and no townsperson lengthens the way past them by more than 4 m
  (shown to fail on the old placement: 7.2 m became 14.4 m). Escape `qe-npc-blocks-way`.
- **Not changed yet:** the flight's rings and drones, the camera.

## Blind run 21: the main game on v91 (11 Oct 2026; student, 19)

Put the phone down at step 178, at the Gate ("no idea where another note is, im just walking off
cliffs now. done for today"). **No interview:** the session's machine restarted before it began
and the play server's state went with it, so there is no score; this entry is from the play log.

- **The engine landed again, unprompted:** "oh its guessing the next word, like autocomplete. Blossom!"
- **They reasoned about the notes well:** "thats last years poster, out of date. I want the keepers
  notice instead"; "the warden sign and old poster would send me the wrong way". With the keeper's
  notice alone the Gate asked for a place; "the warden sign is the only one that names a place. sus
  but ok" → the cage (a fair failure that played out).
- **Same cause as run 19: they never read Mira's torn page.** The arrow had counted it read: it
  showed while they walked past between two observations (the 1.2 s rule counted time walking).
  Two players in a row missed the one note that names Mira's place.
- Also: "the gate is literally right there and I cant reach it" (pushing into the hedge beside the
  arch, 3.2 m from the talk spot); the camera; flying away from the isle.

**Changed after run 21:** a note counts as read only while Zip stands still with its text on
screen (1.2 s); Mira's board has her festival lantern hanging on it, the same paper lantern Zip hung
on the skiff for her, so the board that matters is marked without a word.

## Blind run 22: the main game on v92 (16 Oct 2026; commuter, 22)

**6/10**, not sure / leaning yes ("I'd give it one more bus ride for the story and the puzzles, and
I'd drop it if the walking around is still that fiddly"). Put the phone down at step 112, just after
landing on Blossom Isle ("Loved the word-engine bit, but I keep losing things behind me and getting
stuck on scenery"). The interview stopped after the teach-back when the machine restarted again;
the rating was asked of the same tester afterwards, with no reveal.

- **Landed unprompted:** the story hook (Mira taken, the voice gone, "a villain who's oddly fine
  with you thinking"), the humour, and the engine: "it guesses one word at a time from what's
  already there, then feeds its own guess back in to guess the next one"; asked about "toward"
  alone: "it reads the whole sentence so far, and more words means a sharper guess".
- **Context, probed (never reached the Gate's decision):** expected it to "take whatever notes I
  carried at face value… no checking whether they were true"; "maybe that an AI only works from
  what's put in front of it".
- **Weak:** the voice coming back coil by coil ("a cute robot word for a chunk of voice"); the
  villager's "That ship took Mira!" went past them; "toward" tapped from afar didn't count (steps 44–52).
- **The getting about, a third run in a row:** "about half my time went on the camera diving into
  the ground, walking past things so they ended up behind me, a 'turn toward the goal' button that
  only turns you partway, and getting stuck on scenery". Step 13: wedged in the V between the
  chatting pair (1.1 m apart after the 11 Oct move), the camera squeezed over Zip's head looking
  straight down. Small: the "Brilliant!" button gone before the tap; "spotted by drones" with no
  drone seen.

**Changed after run 22:** the chatting pair stand close (no V to walk into); tapping the goal arrow
lays a trail of light along the way round walls, from Zip's feet, so a turn toward the way rather
than the goal reads as a route, not a half-turn.

**Where the three runs since 11 Oct agree:** the engine lands every time, unprompted; the Gate's
lesson comes out when asked, but no player has yet opened it (two never read Mira's page, one never
got there); and getting about, the camera above all, is what each one would put the phone down for.

**Camera, measured after runs 19–22 (17 Oct, Desmic: "go ahead with the fixes"):**

- **"The camera diving into the ground" / "a top-down view of my own head".** Not the camera going
  low (no view in town or on Blossom Isle ever had the lens under 0.45 m), but looking straight down:
  with the camera tilted fully down (a drag), 10.1% of town views sat more than 60° above Zip's head,
  because when pressed against something it rose 1.3 m over him. It now rises only as far as a 55°
  look-down allows, and a drag tilts down to 0.75 rad (was 0.9). Now 0 of 376 (new `camprobe` H).
  The price: when pressed in close, Zip fades a little more often with the camera tilted fully
  down (at the usual tilt, unchanged at 5.6%).
- **"Stuck on scenery".** A push at 45° into every edge in town and on Blossom Isle slides along it
  (1 of 184 pushes stuck in town, 0 of 199 on the isle): the sticking players felt was the view and
  the wedge between the chatting pair, both fixed.
- **"Only turns partway".** The trail of light after the arrow (above).

## Blind run 23: the main game on v94 (16 Oct 2026, interviewed 23 Oct; explorer, 21)

**7/10, yes** ("If moving around felt as smooth as the puzzles, I'd say 8 or 9"). Played all 199
steps to the Word Loom, the first player to open the Gate: first try, by reasoning ("Mira says up
the stairs; that matches the keeper… the Warden is lying about East Falls"), and to call Mira first
try. The container restarted between play and interview for the third run running; the play server
now picks a finished run back up from its folder (`--resume 1`), so the interview went ahead.

**How far to trust it.** In the interview the tester said the screenshots reached it only from
about step 99 (earlier ones came back "media removed: request limit") and withdrew its early visual
remarks. The play log says otherwise: what it said at the time matches the screenshots (step 23,
"camera keeps diving into my own head": the shot shows the lens pressed into Zip against a lamp post
at the outlook, just after the arrow turned it; step 64, the percentages). Its context keeps only
the latest hundred or so images, so by the interview the early ones were gone and it concluded it
had never had them. The early complaints stand; its memory of the first half is thin. Open: keep a
tester's screenshots within that limit (fewer, or smaller).

- **Landed unprompted:** premise, Mira taken, the journey, what it teaches, the loop ("you do the
  feedback loop by hand once before it runs on its own"), the Gate ("It only opens where the notes
  you hand it say to go"; "an AI that can only work from what you put in front of it"), the relay
  ("the next word depends on what you let it read").
- **Partial:** whether the whole ring or only the newest word shapes the guess ("If it only looks at
  the last word… If it uses the whole ring…": couldn't say). After the reveal, on the Gate: "I framed
  it as 'pick the trustworthy notes'… not the Gate being blind to the truth"; they never saw a wrong
  opening. "The first-try stars steered me away from the instructive wrong answers."
- **Missed:** the voice coming back coil by coil, and that it wakes the skiff ("the voice thread had
  gone quiet"). Pieces and room: never played; guessed from what they knew of tokens.
- **The getting about, a fourth run:** "the thinking parts pulled me in, and the moving-around parts
  nearly pushed me out." On the isle: 36 steps on the notes ("they're all the same little
  signboard"), "turn-toward-goal just shoved my camera into a tree" (step 165, the screen all
  blossom), "Camera spins every time I strafe" (step 151; the play log shows no turn while strafing:
  the turns were a 119° glance when a note set a new goal, step 154, and the arrow), and "Stuck on
  this tree… walking isn't moving me" (steps 178–180; also 148–149).
- **Relay:** left "Surrender." out because it "looks dodgy, different colour", by its style, not by
  what the relay should read; never saw the word the relay made ("it cut to Mira").

**Changed after run 23 (23 Oct), each measured:**

- **Pockets.** New reachprobe check: the game's own push from every walkable spot on Blossom Isle
  (0.25 m grid, 16 ways); a spot stuck across a 45° cone fails. It found five, the run 23 spot among
  them ((-4.5, 40.3): a tree and a rock 1.16 m apart by the rim). Round solids on an island closer
  than Zip's width plus 0.55 m are now one solid, and one that near the rim gets a low mound sloping
  off along the edge: **0 pockets on the isle**. The town has three against walls (a warning).
- **The lens in a crown.** The fade judged a tree by its trunk; a crown is wide. It now fades
  anything the lens is in or within 0.8 m of. New camprobe I (every isle spot, four headings):
  1 of 304 settled views left the lens in a drawn crown, now 0; the
  run 23 case was mid-swing, which a settled view samples only by chance.
- **No swing to a goal behind.** A new goal more than 90° round no longer turns the camera; the
  goal arrow pulses, and a tap turns (camprobe B: 0° and a pulse; a goal 60° off still gets one
  glance).
- **Four boards, four looks:** last year's poster in faded pinks under bunting, with the Old Bridge
  drawn; the keeper's notice framed and sealed, the bridge crossed out and an arrow to the stairs;
  Mira's page torn (and her lantern); the Warden's dark sign. Pictures, no words.
- **Relay:** the Warden's word looks like the others; on the right send the relay makes its next
  word into the gap ("Zip.") before Mira answers; the star reads "Sent just your own words".

**Changed after run 23, part two (24 Oct, Desmic: "keep making improvements… surprise me"):**

- **New orders at the Gate.** With the Gate open toward Mira, a Warden drone plucks his sign off its
  board and plants it in the arch. The Gate: "New orders, pal! … So where will I open now?" East
  Falls / the bell gardens, where Mira is / nowhere, it's a lie / can't tell. Whatever the player
  says, the arch opens onto the East Falls and an empty cage swinging over the water, and the Gate
  answers the guess ("The bell gardens? That's where she IS. I don't know where she is. I know what
  my note says."; "I can't tell a lie from a lettuce, pal. I read, I open."). Zip pulls the sign
  out; "Note to self: whoever writes the notes runs the Gate." A new judged decision
  (`literal-prediction`, Gate rules v2) that tests the misconception run 23 kept after the reveal,
  after success and without forcing a failure. Voiced (8 Gate lines, the one left over included).
- **The flight, measured first** (new `flightprobe`: four kinds of pilot, rings of 7):
  | pilot | before | after |
  |---|---|---|
  | hands off | 4, landed 19 s | 5, 19 s |
  | full speed held | 3, 17 s | 4, 17 s |
  | in long pushes (as testers fly) | 1, **never landed in 120 s** | 2, landed 73 s |
  | taps the goal arrow | 3 | 5 |
  Steering eases in and turns at most ~55°/s (was 86°/s at once: a two-second push swung the
  skiff right round); the wind keeps helping while a push agrees with it; near a ring the wind
  draws the skiff in; in the air the goal arrow turns the skiff onto the lane (it turned a camera
  that the flight doesn't use); the camera leans toward the next ring; a drifting ribbon of light
  runs ring to ring; rings are bigger with a halo on the next one; drones are twice the size with
  a blinking eye and a brighter beam.

**Open after run 23:** the arrow's turn at Mira's outlook can still end with the lens pressed into
Zip by the lamp post (step 23); a first try at a probe for it measured the game's own goal rather
than the probe's, so no change was kept. The flight (steering, the wind rings and drones found only
on the results card) is unchanged. And a design question for Desmic: the first-try stars reward
never seeing the Gate or the relay go wrong, which is where the lesson shows (this player's "pick
the trustworthy notes" rather than "the machine can't tell what's true").

## Blind run 24: the main game on v96 (24 Oct 2026; commuter, 22)

**6/10, yes, probably** ("if the next area is mostly more wandering, I'd drop it pretty quickly").
Put the phone down at step 161 at the Gate, after two wrong pairs: "Liked the word engine bit and
the gate puzzle, but walking around this island to swap notes is killing me." The same screenshot
caveat as run 23 (the tester says the first ~70 never loaded; its notes at the time match them).

- **Landed unprompted:** premise, Mira taken, the voice knocked out, what it teaches, the engine
  ("give it a good start, then feed its own guesses back in"; "too few words and it just says
  'um'"), humour. **Probed:** the Gate ("it doesn't judge whether a note is true; it just follows
  whatever you give it"), though in play they picked notes by which was true and skipped the
  Warden's sign as a trap; the journey. **Missed:** Loom Isle (never reached); coil by coil.
- **Never read Mira's page** (the fourth player to miss it), so never reached the new orders.
- **Complaints:** swapping meant walking back to a board, and "Put it back" never showed (step
  154 they tapped the poster in the satchel strip: nothing happened); "Turn toward the goal… points
  behind me" (steps 9–21); "camera is stuck inside the robot" (step 63); the green ✓ beside a Gate
  that didn't open read as "I won" (step 133).

**What the play log showed that the tester couldn't:** at steps 59–62 and 157–160 stick pushes of
up to 2 s moved Zip not at all. The goal arrow, sitting at the lower-left edge whenever the goal was
behind, was on top of the thumb-stick zone and took the thumb: the push turned the camera instead.
Measured on Blossom Isle (three spots, 24 headings): **the arrow covered the stick zone in 30 of 61
views.** Likely behind much of runs 22–24's "the arrow points behind me", "the camera spins" and
"stuck" (the pulse added in v95 made it bigger still).

**Changed after run 24:**

- The goal arrow stays above the stick zone and the action button: 30 of 61 → 0 (camprobe K).
- A note in the satchel strip is a button: tapped, it goes back to its board, from anywhere.
- The guess reads "Your guess: Lotus Terraces stairs · guessed right ✓" (or "· guessed wrong ✗"),
  not a bare tick beside a shut Gate.

## Blind run 25: the main game on v97 (24 Oct 2026; rarely plays games, 20)

**6/10, yes**, and the first player to finish both stops: Mira's page read, the Gate open, the new
orders, Mira called, Tavi freed at the Word Loom ("that was actually kind of fun once I stopped
getting lost. the walking around part was the annoying bit"). 222 steps.

- **Landed unprompted:** premise, Mira taken, what it teaches ("sneakily teaching you how AI chatbots
  work: guessing the next word, only knowing what you feed it, word pieces"), the Gate, pieces.
- **The new orders worked as a test.** At the planted sign they said aloud "the gate just does
  whatever the last note says… so East Falls, even though it is a trap", picked East Falls, and
  later: "these AI things only know what you hand them, and someone sneaky can hide orders in what
  they read." The clearest of the lessons, in their words. But they never saw the drone plant it:
  "the Warden's sign came back… the game didn't really show me".
- **Room, at the moment:** "doesn't count words, it counts pieces… short isn't the same as small",
  and that a cut-off end would lose "Tavi". Guessed 8 pieces for the call (it was 9).
- **Sequence, probed:** strong at the engine ("each guess goes on the end and it reads everything
  again"), misread at the relay: they left the "Channel 7." card out because the console already
  said "CH 7 · LIVE" ("felt like the dial didn't count"), and couldn't tell what the star "Sent
  just your own words" wanted, since the card isn't their words.
- **Missed, again (five runs now):** the voice coming back coil by coil, and that it is what wakes
  the skiff ("in my head collecting words was for the boat, not for fixing my voice"; "the story
  and the lessons felt like two separate things"). Left for Desmic: how the voice's return should
  show (see the report).
- **Getting about:** 29 steps to reach Mira; "the camera keeps swinging every time I move" (the
  play log shows the swings were their own taps on the goal arrow, which they used constantly);
  "am I stuck on this bush?"; and tapping the stars card's button after it had already gone on by
  itself (steps 180, 193: an AI tester is slower than the card's 11 s).

**Changed after run 25:**

- The new orders are a directed shot: from the landing's side, the camera follows the drone from
  the Warden's board to the arch (and Zip stands still meanwhile); the drone and the carried sign
  are bigger.
- The relay's word console no longer says "CH 7" (the channel card is where the channel is); the
  star reads "Sent the right words, first try".
- The satchel's notes stop being tappable once the Gate is open.

## Blind run 26: the main game on v99 (25 Oct 2026; student, 19)

**Put the phone down at step 49, before reaching Mira**, so no interview. Their words: "ugh,
camera is stuck in the flag thing", "where did my robot go… camera is lost", "this camera keeps
flipping around on me", "I keep ending up back at the entrance", and last: "I can literally see her
in the light beam and I can not get there. Pretty game but I am done." The first run to quit in the
opening since run 14. The play log showed three causes:

- **A wedge by the pilot stone** (steps 33-36): pushing along the outlook's wall toward Mira, Zip
  stopped dead for 8 s in the V between the pilot stone and the wall, 3.7 m from Mira. Reachprobe
  had found the town's pockets but only warned (sealing covered the islands only).
- **A banner that never faded** (steps 13-14): the lens sat in the east banner's cloth, solid
  blue. Its fade opacity had gone NaN in the cold open (Zip's outline behind the lens: ∞/∞), so it
  never faded again.
- **Walking past the turn** (steps 39-45): "Turn toward the goal" faces the next corner of the way
  round the big tree, 2.5 m off; the player then held forward for 3-4 s (10 m) and ended up by the
  entrance.

The neural-net engine (v99) was never reached.

**Changed after run 26:**

- Round solids against any wall or the town's edge are sealed like the islands' (the gap filled, a
  low mound along the wall on both sides); reachprobe finds no town pockets now, and fails on any.
- Faders ignore a non-finite overlap and reset a non-finite opacity; flowcheck checks every fader
  is finite after the cold open.
- After a tap on the goal arrow, holding forward follows the way round to the goal for up to 12 s,
  the camera coming round behind; at the goal Zip waits while the push is held. Sideways or back
  for a quarter second, or dragging the view, hands it back. New probe `arrowwalk` (tap, then 4 s
  pushes, from five spots): all five reach Mira either way, but in 6 pushes and 43 m instead of 10
  pushes and 92 m (measured again after the moves below; the first measure, before them, was 6 and
  45 m against 13 and 134 m).
- The fillers are kept in a 1 m grid: about 2,400 of them cost about 4 µs a walkable test.
- The neighbour who says "toward" moved from the nook between Mira, the big tree and the wall (sealed
  with them, so her word could only be heard from 2.3 m; the speedrun stalled on the skiff's words) to the
  alcove by the east wall, out of every way through.

## Blind run 27: the main game on v100 (25 Oct 2026; explorer, 21)

**7/10, yes**, and both stops finished in 164 steps; Mira reached at step 14 (run 26 never got
there in 49). "Cute. The gate and relay bits were clever." What lifted it: "the writing is genuinely
funny", the loom "caught me out with 'enchanted'", "puzzles aren't just click-the-obvious-answer".
Why not an 8: "a pretty corridor" with nothing found off the path, fiddly controls and camera, the
second flight skipped, "most of the actual play is tapping choice buttons in panels".

- **Landed unprompted:** premise, Mira, the journey, what it teaches ("secretly teaching you how AI
  language models work… like autocomplete"), sequence ("the loop that feeds each guess back in is
  broken, so you feed it back yourself"), context (the Gate "just follows whatever it's handed"; at
  the relay "only knows what's in front of it, the same lesson as the Gate"). Probed: pieces and
  room (guessed 8 for the call, it was 9: "of all the puzzles that one taught me the most, because I
  was confidently wrong about 'enchanted'"; chose the six-piece call by counting).
- **The voice coming back, for the first time in six runs:** "every puzzle you solve lights up
  another part of Zip and brings his voice back", unprompted. But from Zip's lines, not the net:
  they quoted "One coil lit. The rest of me is still dark." and "Another coil lit. Mira, I'm coming."
  and called the engine a "hologram"; after the reveal, "I saw the engine and the voice as two
  related things, not as the same thing". The play log showed why: the engine's thoughts were held
  while it was open and played mid-flight, "One coil lit" with nothing lit on screen.
- **Sequence, a gap:** asked what a ring of only "Blossom" would make, they said "Isle, less
  confidently" (it makes "petals"), though their rule was right: keep the words, add the new one.
- **Friction:** "Turn toward the goal" unclear for "go read the notes"; the camera "smashing into my
  face" once; the lantern hung from across the courtyard; the relay cleared every pick after a
  wrong send ("confused me for a second"); the flight to Loom Isle skipped ("a little
  disappointing"); stars "more like a report card than a goal".

**Changed after run 27:**

- Thoughts had while the engine is open show while it is open (Zip's thoughts were hidden there and
  queued); one from before stops as it opens, and any left when it closes are dropped. Flowcheck
  checks the thought shows in the engine.
- At the end of Loom Isle, "My voice… it's clearer. Another coil lit." plays while his net lights
  above him, not after.
- The relay keeps the picked words after a wrong send (rules v3); flowcheck checks it.
- The "rise" word moved out from behind the big tree: once the pockets were sealed, the decoy
  "sink" was nearer from every spot a player could stand on.
- The hop to Loom Isle is flown: a short lane of four rings, no drones, "Fly to Loom Isle"; hands
  off it still lands (flowcheck checks it).
- Zip's first thought at the engine names it as his voice: "My voice… from the inside? I'm
  basically a sci-fi movie." then "One coil lit. The rest of me is still dark."
- **Stray sparks** (the explorer's "nothing found off the path"): eight sparks of Zip's voice left
  in corners of the town and on the far sides of both isles, each a gold mote with a thin beam over
  it, seen from afar. Walking into one takes it: a glimpse of his net over his head, one more node
  lit, "✦ Stray spark 3 of 8". Every net shown after (the engine, the end of Loom Isle) has those
  nodes lit. The menu counts them; a new run puts them back. Flowcheck walks to all eight.
- The "How real AI differs" card ties his net to the real thing: "Real models are nets like mine,
  with billions of links." (re-voiced).

## Blind run 28: the main game on v103 (26 Oct 2026; explorer, 21)

**7/10, yes**, both stops finished in 173 steps; Mira reached at step 29. "Fix the camera… it's an
8 or 9."

- **The net, recognised at last:** at the engine, unprompted, "oh it is a little neural net.
  guessing the next word with percentages". Then "oh so I have to feed its own guess back in. that
  is how it writes a sentence."
- **Landed unprompted:** premise, Mira, the journey, what it teaches, context (strongest: "it only
  knows what you hand it, and whoever writes the notes controls it"), pieces and room (exact split
  recalled; the three-word call "about 7 pieces… words that look short can cost more"). Sequence at
  probed level: unsure whether "Blossom" was added or replaced the ring until asked; and, like run
  27, guessed a ring of only "Blossom" would still say "Isle" (it says "petals").
- **Still missed: his voice is the engine.** "I treated the voice and the engine as two separate
  things"; the coil lines and the glowing net read as flavour.
- **Stray sparks:** found the first at step 9 ("collectibles. I am getting all of them"), took a
  second at step 19 without knowing (the count toast lasts 2.2 s; an AI tester is slower), then
  "nothing reminded me". Wedged in the corner the first spark drew them into, the camera in Zip's
  head.
- **Other friction:** 27 steps to Mira; "Turn toward the goal" unclear; "did forward just send me
  back the way I came?"; the flight "over fast, barely got to steer"; each puzzle "one-and-done",
  wanting a stage that combines them. The early screenshots were stripped from the tester's context
  later, and it first claimed it never saw them (trust noted; its early mutters match the pictures).

**Changed after run 28:**

- After the skiff wakes, as it lifts off, Zip says it outright: "My first words out loud since the
  attack. That net was my voice. Every light in it is a bit more of me."
- Sparks: the count stays up 4.5 s; a faint chime the first time one is near (found by ear); on
  landing on an isle with sparks left, "Stray sparks of me out here too. I can feel them."; the first
  one says "There must be more. Off the paths, out at the edges."; the plaza one moved out of the
  corner it drew the player into.
- When the loop is repaired, unless the player already tried it: "Just “Blossom” on its own? I'd
  have said “petals”. It needs the whole line, not the last word." (runs 27 and 28 both guessed
  "Isle").
- The camera no longer sits inside a wall that is right behind Zip (the whole screen one colour):
  the lens stops just short of it, looking ahead the way he faces. Camprobe L checks town spots
  against walls at eight headings.

  (L runs in the page, as F and H do: 232 settled views in under 1.5 min. Two false alarms
  explained and fixed in the measure, not the camera: risen over a low planter the lens looks down
  over it on purpose, so the line is drawn from the risen point; and a hit on the camera's voxel
  grid alone, within its one-cell margin, is the margin, not the wall.)
- Wind rings in the flight now play a rising note for each one flown in a row (a clean line plays
  a little tune, with a chime for all of them) and bloom outward as they're flown; "n in a row"
  from the third. Run 27: the second hop felt "a little disappointing"; the flight was the most
  passive stretch of the game.
- **The flight is flown across a lane now, not by heading.** The wind carries the skiff along the
  lane and the stick slides it left and right (up to 9 m either side); hands off it drifts back to
  the middle. The rings sit off to alternate sides (the first and last on the line), so a ring is
  something to steer for. Flightprobe, before → after: in pushes (as testers fly) 2 of 7 rings and
  77 s of 30 m loops → 4 of 7, landed in 15 s; hands off 5 of 7 (the wind's pull caught them: nothing
  to do) → 2 of 7; a new "steered" player, lining up each ring, 7 of 7. The flight's second star
  (all rings but one) now takes steering.

## Beauty and awe, first pass (27 Oct 2026)

Desmic: beauty and awe are the big aspect now; the ceiling is set by good devices, and the F15 is
the floor (a lower setting of the same moment, not a smaller design). The F15 holds ~89 fps on
Medium, so there is headroom to spend.

- **The Warden's engine on the horizon** (`src/kit/far-net.ts`, game-agnostic; placed by
  `src/worlds/first-words-spire.ts`). A vast neural net stands beyond the isles, 470 m tall, its
  foot in the cloud sea: thousands of nodes in layers, links between neighbouring layers, a dark
  lattice that reads against a daylight sky, with activations climbing it in slow waves and, now and
  then, a surge from foot to crown. All motion is in the shaders (one uniform per frame), so the tier
  only sets how dense it is: 14×48 nodes on Low, 20×84 on Medium, 24×120 on High. It is where the
  ship takes Mira: the goal on the horizon (BotW's castle), and the "billions of links" of the
  engine card made visible next to Zip's few dozen.
- **The opening shows the world first.** A 4.2 s crane from out over the cloud sea, past the
  outlook, the town ahead and the engine on the horizon as a surge climbs it; then the cut to Mira
  calling. No goal marker, arrow or place label in any cutscene now.
- **The attack's departure shot** is wide, behind Zip, framed by the conservatory arch: the ship
  climbs out over the town and dwindles toward the engine on the horizon (it was a low shot looking
  straight up through tree crowns). The engine surges as the Warden says "come and get her".
- **Arrivals.** Landing on an isle, the chase camera rises and draws back to show the place (the
  Gate, the path, the isle above) before Zip steps off; the engine surges as you land.
- First time out over the sky, 13 s in: "That tower on the horizon. It's a net. Like mine, but…
  enormous. The ship flew that way. Hold on, Mira."
- Cost, measured (renderer.info, one frame of the outlook view): +7 draw calls on every tier;
  672 nodes / 1,248 links on Low, 1,680 / 3,192 on Medium, 2,880 / 5,520 on High, beside 220k-310k
  scene triangles. Flowcheck now checks that the opening has the engine in frame.

## Blind run 29: the main game on v107 (30 Oct 2026; student, 19)

First run with the Warden's engine on the horizon, the opening crane and the lane flight. Stopped at
step 141 (the end of Loom Isle); run 26 (same persona, v99) quit at step 49, before Mira.

- **Understood, unprompted, before the reveal: all nine intent items.** Next word ("one word at a
  time with each guess fed back in"; predicted that "Blossom" alone would not give "Isle", "the
  guess comes from everything in the ring"); context ("whoever writes the notes controls the Gate…
  AI trusting whatever's in its input"); pieces ("tokens"; split "Mira" as "Mi"+"ra" by the game's
  rule). Teach-back strong.
- **The engine on the horizon read as meant:** "the huge glowing tower or net… the big AI or the
  final area" (no question pointed at it). Said at the end: "That was actually fun. Lowkey learned
  how chatbots work. Would play the next isle."
- **7/10, yes to the next part.** Not 8: the puzzles are "mostly picking from 3 or 4 buttons… a bit
  guessable"; walking between them "the weakest part"; a lot of tapping through dialogue. Wants "a
  puzzle where I had to think harder or build something myself".
- **Missed:** Zip's voice coming back coil by coil ("I thought they were just flavour"); the stray
  sparks (ignored).

**Changed after run 29:**

- A tap on a thing that can be used (the satchel, the relay, the Gate, Mira, the pilot stone, the
  loom, the mooring) walks Zip up to it and uses it ("tapping the satchel does nothing; nothing says
  you have to walk right up"; 20 steps lost finding it). Game-agnostic: `guide.addTapTargets`.
- Thoughts about the flight are dropped on landing ("Flying through rings…" played on the isle).
- The relay's channel-3 fallback says why the dial didn't count: "The dial says 7, but on a jammed
  line the relay goes only by the words it reads" (it felt "a bit unfair… I already set the dial").
- The Gate's stars come after the Warden's orders, not before (the twist "didn't seem to count").
- "That drone has a very Warden look" waits until the drone is in the shot.
- The repair's "petals" line reworded so it doesn't sound like a comment on the player's cast.
- The Gate's violet seal fades when the lens is right at it (the view swung "inside the portal").
- Open: "Turn toward the goal" felt unreliable; bubbles stacking (board labels over Zip's thoughts,
  the static bark under "Is this Mario?"); puzzles as button-picking; the voice-coil thread.

## The loom becomes a call you build (30 Oct 2026)

Run 29's main complaint (puzzles "mostly picking from 3 or 4 buttons… a bit guessable"; wanted "a
puzzle where I had to think harder or build something myself") and Desmic's "puzzles test, not
confirm". The Word Loom's last step was a choice between two given calls; now the player weaves
their own from word tiles in three rows: **do what** (Free, Release, Unhex, Disenchant), **who**
(Tavi, the weaver, the weaver Tavi), **from what** (from the loom, from the enchanted loom).

- The tiles go onto the call as whole words; only when it **weaves** does the loom split them, the
  pieces dropping onto the rail one by one. So the call has to be reasoned from the rule shown
  earlier, not read off a counter. Exactly four calls fit (Free/Release + Tavi/the weaver + from the
  loom = 6). The tempting verbs are short in letters and long in pieces (Unhex 2, Disenchant 3);
  "Tavi" (4 letters) costs what "the weaver" (9 letters) costs.
- A call that spills shows what the loom actually wove ("Un hex Ta vi from the…") and which words
  broke into parts; a new tile swaps that part and keeps the rest.
- The loom in the world echoes the rail: its six slots light gold as pieces land, flash violet-red
  when the call spills, glow when it fits. A shot during the puzzle keeps the loom in the top half
  of a phone, above the console.
- Rules (`loom.word-loom` v2): parts are enums, the piece count an integer kept by the place/take-off
  actions; `weave` frees Tavi when pieces ≤ 6. Logged: `build-call` right (fits) or wrong
  (short-in-letters / too-many-pieces), first weave apart from retries. Rulecheck: perfect run
  lift ×3 → predict.pieces → verb.free → who.tavi → from.loom → weave; rules-parity agrees with the
  server's engine. Content check: every tile's pieces spell it, some call fits, and a letter-short
  verb is the one that doesn't.

## Stop 3: Chime Isle, sampling and warmth (30 Oct 2026)

Run 29's tester ended on "make the next isle, I want to get Mira back"; chasing Mira is the big
picture. Built data-first, as Stop 2 was: learning design (`design/stop3-warmth-learning-design.json`,
sources free to read) → rules (`chime.warmth`) → station with what the engine knows and a content
check → story script → island spec (`worlds/chime-isle.ts`) → console (`chime.ts`).

- **The idea:** the engine doesn't always say its brightest guess; it picks by chance, weighted by
  brightness. Warmth reshapes the spread (real temperature at three notches: each weight raised to
  1/T). Cold to be sure, warm to surprise, never so hot it stops making sense.
- **Shown, not told:** the guess fan's bars are the chances; turning the dial makes them glide
  sharper or flatter; every cast spins a light down the fan that lands on a word.
- **Tests, not confirms:** two casts of the same words land on different words (guided); then predict
  five cold casts before seeing them; then set the warmth before casting at two machines with
  opposite needs: the bell vault's lock (the town's exact saying: cold) and Oriel the bard, whose
  crowd wants a line it hasn't heard (warm; cold gives "Heard it!", hot gives word salad). The dial
  stays where the lock left it, so the bard needs a deliberate turn (rulecheck first found the bard
  passable on the default).
- **The isle:** a festival isle of silent bells past Loom Isle, nearer the Warden's engine; a new
  chime tower prop (three tiers of bells that swing, a lock wheel that spins and judders, a vault
  door that opens), Oriel and a small crowd (the town's people kit) who wave or groan. The flight
  from Loom Isle is flown (five rings); the arrival shot looks at the tower.
- **Checks:** rulecheck perfect run (cast ×2 → predict.same → dial.cold → cast.lock → dial.warm →
  cast.bard); the content check (weights sum to 1, cold leaves the brightest ≥95%, hot flattens it
  under 40%, the lock needs the brightest, the bard's tired line is the brightest); flowcheck plays
  it with wrong first tries and checks the evidence; the speedrun plays it from its rules.
- **Found on the way:** the mooring for the next hop sat where no walkable ground was within reach
  of the Board prompt (a softlock at the end of Stop 2); flowcheck now checks the mooring can be
  reached on foot, and it moved. The blind tester's text view had no loom or chime console text
  (pixels only); added.

## Blind run 30: the demo, title to the end card, on v113 (31 Oct 2026; explorer, 21)

First blind run through Stop 3 and the demo's ending, and the first with the dream layer (time of
day, moon, aurora, air of letters, rivers of light). Played 243 steps to "End of the demo"; 7/10,
yes to the next isle.

- **Understood before the reveal, in their own words:** next word ("a next-word guesser… brightest
  first; too little to go on, it says 'um'"), the loop ("whatever it says gets stuck on the end and
  becomes part of the input"), context (the Gate "believes whatever it's handed"), pieces ("I've
  stopped going by length… it's about how common the word is"; predicted Oriel splits like Ta-vi),
  room, sampling and warmth ("Cold squashes everything onto the top word, Hot spreads the odds out
  but doesn't flip them"). Teach-back covered all of them.
- **The dream came across, unprompted:** "The art is lovely, especially Chime Isle at dusk with the
  aurora and the festival lights"; "a pastel floating-island world"; "it looks great"; and the end
  shot as "that tornado of letters" they want to reach. The net in Zip's engine as awe: unclear.
- **Misread:** the relay, solved as a second Gate ("drop the Warden's word"); never saw the word it
  made (it showed for 1.9 s). "Feeds itself" was told, not seen. Zip's voice coil by coil mixed up
  with the sparks.
- **Weakest stretch: Blossom Isle.** The camera jammed against Zip's back or into bushes, "big
  see-through shapes" cut across the view; the satchel's prompt needed 1.4 m and they stood at ~2.
  "That was the stretch where I was closest to putting it down."
- **Also:** tapping Hot when the dial was found jumped straight to the question ("let me play with
  the dials before quizzing me"); the warm bard line vanished after 2.6 s into the stars; the spark
  hunt had "no hint" at the end; the old lady, dithered at a sixth while filling the view, read as
  "fuzzy and staticky"; stars for being spotted by a drone and for being fooled at the Gate felt
  unfair; "Hang the lantern" and "Shield Mira!" did nothing visible.

**Changed after run 30 (v114):**
- Occluders: a small thing (a sign) or a character right at the lens now fades away entirely
  instead of to a sixth (the grey ghost box at the Gate; the static over the old lady).
- The found warmth dial can be tried before the question (it reshapes the fan and says what it
  did); the warm bard line stays on screen ("Oriel sings: …") until "Bravo!".
- The relay's made word ("Zip.") is held until "Hear Mira".
- "Feeds itself" is shown: "Watch: 'Isle' flows back into the ring on its own… and it reads the
  whole line again, by itself, for the next one."
- The satchel's prompt reaches 2.4 m. Two stray sparks on Chime Isle (ten in all); the end card says
  how many are left and where.
- The Loom's spark beam is warmer and softer (it read as a white wall of light).
- Not yet: the Blossom camera, the unfair stars, the lantern and Shield choices.

## Blind run 31: the demo on High, v115 (31 Oct 2026; commuter, 22)

First blind run on the High tier (glow, sharper, denser air). Stopped at the end of Loom Isle (step
157: "cute game, the gate and loom bits were fun… good place to stop"); 7/10, yes to the next part.

- **Understood unprompted:** next word ("showing you how a chatbot predicts the next word"; "Blossom
  at 72%, then load that and get Isle, was the coolest moment"), context ("whoever writes the notes
  controls the gate"; "the relay only goes by the words you let it read"), pieces as a rule. Room
  came out when asked, and strongly ("Free (1) + the weaver (2) + from the loom (3) = 6"; ruled out
  "from the enchanted loom" as five pieces). Sampling and warmth: not reached.
- **The world, unprompted:** "this really pretty floating-islands world, pink trees, clouds, a planet
  with rings in the sky"; "looks great". The light beams marking things "really helpful".
- **Weakest:** getting around ("I spun around a lot looking for stuff… too much of my time went to
  fiddling instead of playing"); the first minute ("no idea what the game was actually about" until
  the Warden took the voice; the sim-lab framing "floated there unexplained", though by the end it
  was their twist theory: Zip is the model being trained). Stars read as "a report card, not a goal";
  first-try stars mark down the experimenting the engine invites.
- **Found:** the tester's own drag tipped the camera to look down on Zip pressed against a wall
  ("stuck staring down at my own head"); the engine said "No more words" with every word on the
  ring; and, in the play server, a tap on "Weave" matched the chip "the weaver" first (also run 30's
  "flipped" loom pick): not a game bug.

**Changed after run 31 (v116):** the goal gets a tall beam of light like the stray sparks' (both
runs found those beams "really helpful" and the arrow "less so"), a few pixels wide at any distance;
the camera's look-down limit is lower (0.6 rad, was 0.75); the engine says "Every word you have is on
the ring" instead of "No more words"; the faint rivers of letters into the Warden's engine now show
from the first morning (they were dusk only); the play server taps an exact label before a partial one.

## Blind run 32: the demo on High, v124 (7 Nov 2026; rarely plays games, 20)

The first run since the living faces, the far-future nanite Zip and his shape-shifting. Played the
whole demo, title to the end card (159 steps); 7/10, yes to the next part ("I want to know what
happens with Mira and the Warden, and I'm curious what the next isle teaches you").

- **Understood unprompted, every item but one:** next word ("oh it is like autocomplete. kinda cute",
  step 70; "one word at a time, and each guess becomes part of what it reads next"), context ("the
  gate just does what the note says", step 96; "like a chatbot only knowing what's in front of it"),
  pieces and room (the loom: "avoid the name, avoid the weird long words"), warmth (Warm over Hot:
  "'Lanterns over the spoons'… new, sure, but it's nonsense"). Sampling came out when probed, then
  strongly: "every cast is a new roll. Same words in doesn't mean the same word out." The story,
  unprompted; the voice coming back "coil by coil" read as flavour.
- **Best:** the puzzles where they got caught out (the relay: "it's the bit that stuck, because I
  actually made the mistake myself"; the Gate: "like I'd figured out the trick"); Zip's jokes and the
  cabbage. **Weakest:** the first few minutes ("mostly watching and tapping Next. I probably would've
  stopped there if a friend hadn't handed it to me"; the sim / training run / rewind framing "muddied"
  the story); walking "fiddly and kind of pointless"; puzzles "hard to fail… a guided tour".
- **Found:** "Shield Mira!" then losing her anyway "made me feel like the button was fake"; Mira's
  line at the relay sat under the satchel panel (step 114); "Step away" did nothing while the engine
  was reading (it was disabled, step 43). The interviewer took the star cards and a Warden whisper for
  inventions: both are real (the play log misses some short-lived screens), so trust is higher.

**Changed after run 32 (v125):** the shield now works, for a moment: Zip throws his nanites over Mira
as a dome of light, the film holds while it holds, then the Warden's beam cracks it from the top and
it shatters (and he is knocked back); a speech bubble hides the satchel panel while it is up; "Step
away" is always pressable (mid-cast it steps away once the engine has said its word). The opening is
Desmic's call (he is judging it); this run's evidence is passed on to him.

## Blind run 33: the new opening (calibration errand), 9 Nov 2026 (rarely plays games, 20; touch; software GL)

The first blind run of the opening's errand (`docs/OPENING-REDESIGN-20261108.md`): Mira's word "lantern" to take
and say, the first coil lighting, the attack draining it. 69 steps, title to the loop repaired at the skiff
("Isle"); put the phone down there. 6/10, yes to the next part "at least a bit". Interview: 11 questions (4 wordings
refused for leaks and rephrased), reveal last. Report: `s33/report.md` (cloud scratch, not kept).

- **The errand's Echo landed, unprompted:** "When she talks, the word 'lantern' floats out of her sentence and you
  tap it to suck it in. Then a glowing brain-net lights up over your head, which was cool." Steps 13–16: three steps.
- **Sequence, unprompted then probed:** "each word it says becomes part of what it reads… it doesn't just look at
  the last word, it looks at the whole line so far"; "it only clicked properly when I saw 'Isle' fly back in by
  itself". Reflection: "I sort of pictured it looking up an answer somewhere."
- **Context, misread (the game leads them there):** "I think it guesses based on things people have been saying
  around town, so it's worth listening to the NPCs"; after the reveal: "the words come out of people's sentences,
  so it feels like it's remembering them." "Blossom" wins at 72% right after "the wind blows toward Blossom Isle"
  was heard. Not fixed: a design question (see below).
- **The voice story, missed:** "wait, when did I lose my voice? I missed that part" (step 31). Screens came ~5 s
  apart and the Warden's "Talking, I don't" and the drain fell between them (partly sampling); "coil" points at
  nothing visible to them ("I didn't know what a 'coil' was… Zip being dramatic").
- **Felt:** the world ("like a cartoon movie… I kept wanting to look around more than do the task"), the humour.
  **Not:** getting about ("a lot of my time was turning and looking for where to go"); agency ("I mostly followed
  the instructions"; "Shield Mira" and "say lantern" felt like "pressing the button the game wanted").
- **Found:**
  1. The `tutorial` thought replayed after Mira's lines (a card pauses a thought; she spoke at 3.2 s, the thought
     needed 3.4 s) and its second line repeated the engine's "One coil lit…" thought.
  2. ~11 s with no goal after "Say 'lantern'" ("the goal just disappeared and I waited around").
  3. The engine's notice and the Warden's line stacked at the top (step 67; "I kind of skimmed it").
  4. "Turn toward the goal" put the camera into Zip's head (steps 41, 62; run 31 the same).
  5. Also reported, not looked at yet: the title's "Gus: Is the traini…" bubble cut off; the see-through fade near
     Zip or a post "looked a bit glitchy"; a far word needs a second tap.

**Changed after run 33:**
- (1) the thought is one line ("Is this… a tutorial?") and plays during the film, as the coil lights;
- (2) Mira answers 0.8 s after the film instead of 4.3 s;
- (3) the Warden's line is placed below the engine's notice, measured where it lands (checked: 14 px apart at
  393×760; it had first been put against the wrong parent and still overlapped by 4 px);
- (4) the arrow's turn picks the nearest yaw (up to ±52°) where the camera has room (`roomyYaw`, `main.ts`). Measured
  at three of run 33's spots × four starting yaws: mean camera distance 3.95 m → 4.78 m; one spot (5.21, −6.9) stays
  cramped (0.77 m) because the whole arc that faces the goal is walled; the first clear yaw is 90° off, which would
  put the goal off a phone screen;
- the theft's glimpse holds 4.4 s (was 3.2) and the drain now puts out the whole net, core included (`drainTo(…, all)`;
  before, only 14% of the web went dark and it did not read: measured frame by frame);
- `viewProbe` (test hook) gives its raycaster the camera: sprites crashed `replay.mjs`. The replay itself did not get
  past the opening (Zip never left the start), so it proved nothing and needs work before it is used again.

**Open (for Desmic):** the context lesson vs. the Echo. Words come out of people's sentences, so players think the
engine remembers what it heard. Either the Gate/relay must show plainly that only the ring counts (e.g. the same ring
with and without a heard line gives the same guess), or the 72% for "Blossom" should not come right after the line
that names it. Also: "coil" has no visible referent; name what the player sees (the net) or show the coil.

## Blind run 34: the errand, words on the wind (explorer, 21; touch; software GL), 10 Nov 2026

First run after the Word Road slice and "words on the wind" (build 1055994). 58 steps, title to 1 of 3 skiff words;
put the phone down there, so **the ring and the word road were not reached**. 7/10, yes to the next part ("I want to
see the skiff fly and find out what that tower is"). 7 questions, reveal last; the two agents passed questions and
answers between themselves (the orchestrator read the transcript at the end).

- **Story landed unprompted:** premise, Mira taken, the voice ("'thinking I allow, talking I don't' and smashes my
  voice": the theft was seen this time). Mira had "about three lines" before she was taken.
- **The two payoffs were not seen:** "I never saw a lantern or a skiff, I just pressed the button and she said
  good" (Say "lantern" is offered where Zip stands by Mira, so the lantern hangs off-screen); the voice coming back
  "sort of happened without a moment. That was a bit of a letdown after the Warden scene."
- **The net read as decoration:** "I didn't see it do anything when I absorbed or said a word."
- **Agency missing:** "the doing has been walking to a marker and tapping one button"; hoped that "sink" would
  really sink the skiff: "I'd learn more from watching it sink than from a no."
- **Teaches, misread:** "how an AI learns words from hearing them" (same pull as run 33: Echo looks like learning).
- **Loved:** the tower shot ("Whoa… Not skipping this"), stray sparks ("the bit I enjoyed most"), Zip's humour.
- **Found:** a tap on a word at Zip's side did nothing (it sat inside the walking stick's touch zone, lower-left 46% × 44%,
  which ate the tap); the one-button target flipped between words before the tap landed; three speaker lines stacked
  as the words lifted off; the inner-courtyard camera sat over Zip's head and would not tilt (steps 15, 28–30); the
  voice beam was overshot for 7 steps (small trigger, nothing on the ground); the camera behind a pillar turned Zip
  into "a cloud of dots"; stuck on the pond wall with no feedback.
- **In hand (10 Nov):** quick taps in the stick zone pass to the world; an Opus worker is making Say "lantern" a
  watched event (chest opens, the word flies to the hook, the lantern rises, then the net), sticky aim, landed words
  drawn over the world, speaker lines one at a time, and the courtyard camera (measured first). Results below when done.

**Changed after run 34 (built by an Opus worker from a written brief, reviewed and tuned by the supervisor):**
- **Say "lantern" is watched:** Zip turns, his chest opens, the gold word grows out of it and arcs to the skiff's hook
  (1.5 s) in one directed shot from past the hook looking back at him; the lantern rises onto the hook with the chime;
  then the net film. Thoughts wait and the HUD hides during the shot; reduced motion hangs it at once; any error hangs
  it anyway. Seen at 393×760 and 1100×700 (frames `lant-*`); the word made larger (.68) and the shot ends on the
  lantern after review (it sat at the frame's edge on a phone). The "Lantern hung ✓" toast is gone (the player saw it).
- **Taking words:** quick taps in the walking stick's zone reach the world (touch test: a word at (67,464) absorbed by
  one tap; hold-and-drag there still walks 4.7 m in 1.5 s); the aimed word is sticky (`kit/target.ts` `stickyTarget`,
  unit-tested, not watched in play); words at his side draw over posts and bells; speaker lines show one at a time
  (max on screen measured: 1); the counter updates at the tap.
- **Courtyard camera, two measured causes:** (1) squeezed against a pillar the lift pointed the camera 52–59° down
  whatever the pitch; a drag up now ends 1–4° up with Zip on screen (open-air spots identical before/after); (2) look
  drags that began on a world button ("Absorb …") were cancelled by the browser (4 of 8 lost); now 8 of 8 turn the
  camera, a tap still presses the button.
- Checks: `npm run check` clean; flowcheck title → flight 42/42. The mouth check's threshold is now "moved at all"
  (> .1): its peak follows real-time audio and read .15–.76 here, failing 4 runs in 10 at .2.
- **Not done from run 34:** the voice's return as a moment and its small trigger; the pond-wall stall; thoughts over
  the Absorb button in the skiff beat; the speedrun route's errand steps are edited but not run.

**Second batch after run 34 (Opus worker, resumed after a usage-limit stop; reviewed 13 Nov):**
- **The voice's return is a moment (about 3.1 s):** a pulsing ring on the paving marks the spark at the radius that
  counts (`kit/spot-ring.ts`); catch radius 1.3 → 2 m (a walk-through caught at 1.94 m); on the catch Zip turns, the
  camera cuts to face him, the spark arcs into his opening chest, his net lights over his head and he says "lantern"
  again as a glowing word; then control, the `coil-new` thought and the save as before. Reduced motion: no shot.
  Before: a burst, a "Got it!" toast and nothing on camera. Frames `spk4-*` (phone), `spkL-*` (laptop).
  Supervisor: the spark hops away once, not twice.
- **Absorbing a word shows on Zip:** his chest opens as the word lands and closes again (measured: shut by ~1.6 s
  after each of three taps; before, it stayed open), and a ring of light widens from his middle (`zipRig.pulse`),
  since the open chest cannot be seen from behind him.
- **Thoughts keep off the Absorb button:** they wait while the one-button offer shows and 1 s after (overlaps on a
  phone: 6 sampled frames → 0); one kept waiting over 8 s is dropped (supervisor).
- **Pond wall, measured, no change:** sliding works (1.2–6.3 m in 2 s in every direction except straight into a rim
  or a corner); the stall is the cloud-sea edge by the pond at about (3.6, 9.5), an invisible boundary with no kerb.
  Open: give that edge something visible.
- Checks: `npm run check` clean; flowcheck title → flight 43/43 (one new check: the catch plays once and hands back).
  Not verified: sound timing, feel at real frame rates, a real phone.

## Blind run 35: first run through the ring and the word road (student, 19; touch; software GL; Opus tester and interviewer), 13 Nov 2026

Build bc3f882. 84 steps: title → errand → attack → spark → three words → cast → flight → Blossom Isle → the Gate
(notes read; stopped at "Change your notes, then speak again"). 7/10, yes to the next part. 11 questions, reveal last.
Meet Mira took 8 steps (run 34: 26).

- **Say "lantern" landed:** "whoa, his head lights up like a little brain network when he speaks"; "a 'whoa' moment, it
  looked really nice". But the net film "stayed on screen too long with nothing happening", and after the reveal: "I
  thought it was just a cool effect", not the model doing the work.
- **Sequence, unprompted then probed:** "guessing the next word like phone autocomplete" (Blossom 72%); only
  "Blossom" in the ring → "petals", because "the whole line is what made it say Isle". **Context, probed:** "the gate
  just does what the notes say, it doesn't know who wrote them." Sampling belief, as before: "it picks the likeliest one".
- **The word road did not land:** "I didn't really see much of the flight because it was so quick"; the words on the
  rings were "only half noticed", through Zip's line; 2 of 7 rings flown. The rings sit off the lane as a steering
  challenge, so a hands-off flight misses most of the sentence, and the flight lasts 11–15 s.
- **The voice's return:** seen ("bright and full"), read as the whole voice back: the small net's core is always lit,
  so "one part lit, the rest dark" does not show.
- **The decoy:** "sink" was taken as one of "THE three words"; the goal stayed "2 of 3" and "nothing told me why
  right away… did it not register?"; six steps of camera spinning before Zip's "Probably not one for the skiff"
  (held back by the new thought-hold while offers show). "That line was funny but it came late."
- **Agency:** "I mostly just tapped what seemed sensible; I didn't have to think hard… make the puzzles a bit harder
  so I actually have to think."
- **Found:** "Turn toward the goal" missing in the flight (step 61) and weak elsewhere; star cards closed before the
  tap (steps 59, 64: timed, an AI tester is slow); camera stuck behind the bells and a planter.

**Decided after run 35 (supervisor):** with a sentence on it, the flight's rings lie ON the lane and the flight is
paced to the words, so a hands-off player flies through every word of their own sentence (steering becomes the extra,
not the price of seeing it); a decoy gets Zip's reaction at once (it bypasses the thought-hold); the net film after
"lantern" is shortened. Open design work: puzzles that need thought (run 35 and 34 both), and showing the dark rest
of the net at the voice's return.

**Changed after run 35, part 2 (13 Nov; not published):** built by an Opus worker from a written brief,
reviewed by the supervisor (frames looked at on phone and landscape; flow test rerun).

- **The sentence is the road.** Rings that carry a word sit on the lane, and the flight is paced to the
  words (about 1.85 s each). Hands off: 2 of 7 rings before, 7 of 7 after; gaps 2–3 s before, 1.8–1.9 s
  after; flight 21 s → 16.5 s. Words are 1.5 m tall on dark glass at the top of the ring (36–48 px on a
  phone one second out); the guesses each word beat hang beside it. Flights without words are unchanged
  (Loom hop: 2 of 4 rings, 9.0 s → 8.8 s, same ring offsets).
- **The decoy answers at once.** Zip's "Sink. Probably not one for the skiff" never showed within 9 s
  before; now it shows 0.8 s after the tap, with the word. Story data can mark a thought `react: true`
  (`kit/story-script.ts`, `guide.ts`): it goes ahead of the queue and is not held by the offer button.
- **Shorter film after "lantern".** Say tap to Mira's next line: 9.9 s → 7.9 s (the net film is 3.6 s).
- **Supervisor edits:** the second remark on the first ring (the Sups line) is dropped, because on a phone
  the bubble covered the next word; the Sups jokes stay on "missed one" and "every ring". A dead
  assignment hidden in a comment in `voice-moment.ts` is removed (behaviour unchanged).
- **Checks:** `tsc`, build, `npm run check` clean; flow test 43 of 43, and skiff+flight 25 of 25 after the
  supervisor edits; flight probe 10 pass, 0 fail, 1 warning ("in bursts" loses 2–3 of 7 words: the probe's
  2.5 s pushes are longer than the gap between words).
- **Not verified:** real devices, frame rate, audio, keyboard mode for the decoy, steering feel.
- **Open:** steering has little purpose on the road (nothing to steer for); Zip's sentence line still
  crosses "Blossom" for a moment on phones; threads between words are faint.

**Progression slice 1: the skiff on the next-word engine (13 Nov; not published).** Built by two Opus workers
from `docs/PROGRESSION-DESIGN-20261113.md` (the first was cut off by a machine restart; the second audited and
finished); reviewed by the supervisor (phone frames of every outcome looked at).

- **What changed for the player.** The skiff's answer comes from a small next-word engine reading a corpus that
  is story data (`kit/ladder.ts`, `kit/ngram.ts`). "Skiff rise" rises and hangs ("It's up. It isn't going
  anywhere." then, once, "Wrong is free here. The skiff doesn't even charge for hovering."); only then does
  "toward" come on the wind. Before the next cast the player may tap the word they think the engine will say
  (recorded, never gating). "Skiff rise toward" → the engine says "Bellweather" (60%) and the skiff comes home
  ("'Bellweather.' We are in Bellweather."); then "Blossom" comes (Mira's hat ribbon), the engine finishes
  "Isle" itself, and the cracked loop follows as before.
- **Measured (phone 393×760, touch, low, game seconds, obvious tries):** 13 taps, 43.9 s, 2 casts, 1 real
  decision before; 17 taps, 64.4 s, 4 casts, 4 real decisions plus an optional prediction after.
- **Proved from data (`tools/laddercheck.mjs`, in `npm run check`):** solvable; two phrasings wake it; the obvious
  try does not finish it; the lesson cannot be skipped (no ring from the first four words reaches the isle); five
  different ways to be wrong; the rules' outcome table equals the engine ring for ring (1,561 rings).
- **Checks:** `tsc`, both builds, `npm run check` clean; flow test 52 of 52 (the skiff part has more checks);
  flight probe 10 pass, 1 warning (bursts, as before).
- **Weak, for the next blind run to judge:** the wrong-way scene reads as "it came back" more than "it went
  somewhere wrong" (the isle lies past the town, so direction cannot tell them apart; the word lighting in the
  net and Zip's line carry it); the "unfinished" strain looks much like the hang; the guess words are small on
  a phone (about 12 px).
- **Not verified:** audio, motion at real frame rates, real phones, voice clips for the new lines.

- **Server parity:** run against the real `app/game_rules.py`: 6 specs, 300 walks each, both engines agree.

## Blind run 36: the skiff on the next-word engine (13 Nov 2026; student, 19; touch, phone; not published)

Played 136 steps, title to "Tavi is free!" (end of Loom Isle); 7.5/10, yes to the next part ("the stop on Loom
Isle was the best one, so it seems to be getting better"). Method note: the interviewer agent was cut short, so
the supervisor put seven questions to the tester in one batch (no follow-ups, no reveal); question 5 named
"Bellweather", a word from their screen.

- **The new skiff ladder worked as designed.** Cast 1 ("Skiff rise"): "I hadn't given it enough words to say
  where." Cast 2: predicted "the", the engine said "Bellweather": "okay, it's not just grammar, it has its own
  favourite"; "so I figured it needed the actual place name". Asked why it said Bellweather: "that's the word it
  had seen the most… it's not choosing where you want to go, it's choosing what usually comes next." The engine in
  general: "looks at the words you've given it and guesses the next word, then adds it and keeps going." They
  linked it forward unprompted: the gate and relay "felt like the same idea: it only goes by what it reads, not
  by what's true."
- **Not understood:** the cracked loop ("I just did what it told me"). The percentages in the net were not read.
  The first cast with a guess "was a bit confusing until it clicked".
- **Best:** the Gate's trick ("it just obeys the note"), the relay miss ("annoying but fair, and I got why"),
  the loom. The world's look; Zip's jokes.
- **Weakest:** the opening ("a fair bit of tapping Next"; "Shield Mira!… couldn't tell it did anything");
  "Turn toward the goal" did not seem to turn them and they wandered among the notice boards on Blossom Isle
  (the moment they most wanted to stop); the bells blocked the camera once; the satchel panel stays in the corner.
- **Found in the log:** taps on "Brilliant!" / "Continue" were ignored at steps 66, 70 and 120 (to check); the
  first goal did not appear until step 6.
- **Against run 35** ("make the puzzles a bit harder so I actually have to think"): this tester named the
  puzzles that made them think as the best part, and scored 7.5 against 7.

**The new first five minutes (14 Nov; not published).** Built by an Opus worker from
`docs/FEEL-AND-OPENING-DESIGN-20261113.md`; reviewed by the supervisor (frames of every beat looked at in
landscape 844×390 and on the phone).

- **What the player does now:** the title sits over the live morning with the Warden's engine on the horizon
  ("Wake up"); Zip's eyes open; he catches three words rising from the bell garden while Mira catches the rest;
  casts "lantern"; a neighbour says "Bread!" and a loaf appears, a gardener says "Bloom!"; Mira's game ("Skiff,
  fly to…": left alone the engine says "the moon" and the skiff rears at it; with "Blossom" it says "Isle");
  "Today you come with me"; the attack, where the one action is casting "with" to make the dome; then "Call
  Mira" from a cracked, empty ring comes out as static and the chase starts.
- **Cut:** all narration and the lab log, every one of Mira's "Next" cards, two toasts, two barks. The old lab
  title is behind `?titlelab=1`. Zip's sim, NPC, tutorial and Mario thoughts stay.
- **Measured (same bot, phone, game seconds):** first input 27.1 s → 4.6 s; first cast 40 s → 21.1 s; the attack
  69.4 s → 61.5 s; "Next" cards 6 → 0; actions in the world 6 → 9.
- **Data and kit:** `worlds/first-words-opening.ts` (beats, morning words, festival, Mira's corpus and ladder),
  `kit/made-things.ts` (a spoken word becomes a thing), `kit/ladder.ts` gains a whole-loop mode. Mira's game is
  not judged: no evidence, no stars.
- **Checks:** `tsc`, both builds, `npm run check` clean; flow test 63 of 63; server parity 7 of 7 specs agree.
- **Weak, seen in the frames:** the gardener's "Bloom!" is filmed from behind; the townsfolk's word bubbles are
  faint; the moon is not in frame when the skiff rears at it; the engine on the title is large and bright, not
  faint; in landscape the title menu sits over the town.
- **Not verified:** motion and audio at real frame rates, voiced timing, keyboard flow test, High tier, the
  rivers of letters swelling at the attack, a slow human player (the bot catches every word).

## Blind run 37: the new opening (14 Nov 2026; rarely plays; touch, phone; not published)

70 actions (the cap), title to the skiff's second cast; 7/10, would keep playing ("I want to know what happened
to Mira"). Method: seven neutral questions put by the supervisor in one batch, no follow-ups, no reveal. (A first
attempt at this run was lost to a usage limit; this is a fresh tester.)

- **The world's rule landed:** "words work like magic: you say them to things". **Mira:** "his friend… they've
  known each other a long time" (from her teasing barks). **The stake:** "Zip had a voice before, he could talk
  and cast words, and now he can't… That part was a bit sad, and it hit me." Most remembered: "Mira vanishing with
  just her hat left, and Zip's 'MIR— kkzzht'". Run 36 on the old opening remembered none of this.
- **Unprompted "whoa":** "The glowing net appearing over the boat was a 'whoa' moment too." (Desmic's measure.)
- **Mira's game was skipped past its lesson:** with "Blossom" already caught, the tester overrode the engine's
  "moon?" at once and never saw the moon outcome: "I'm not sure if going against its guess mattered." (Our own
  finding again: the right word within reach skips the lesson.) They did call it "like autocomplete".
- **The shield did not read:** "A 'Cast with' button popped up and I tapped it without really knowing why."
- **The first seconds:** "black bars for a few seconds, then words just hanging in the air. I didn't really know
  what I was supposed to do"; words "small and kind of hard to spot"; an "Absorb Blossom" offer vanished before
  it could be pressed.
- **Navigation, for the third run in a row:** "Turn toward the goal" "barely did anything", the goal arrow
  confused, and "once the camera went inside a wall and everything was dots. That's when I most wanted to put it
  down."
- **Not understood:** the gardener's line about lilies closing when a message goes astray.

**Changed after runs 36–37 (14 Nov; not published):** built by an Opus worker (interrupted once by the usage
limit, resumed from its notes); reviewed by the supervisor (landscape frames of every opening beat looked at).

- **"Turn toward the goal" now turns.** Root cause: a tap on an action button left a touch "look drag" running,
  which cancelled every later turn. One tap now eases the view onto the goal itself in 0.75 s. Taps that end
  facing the goal (`tools/wayprobe.mjs`, phone, touch): courtyard 0 of 18 → 18 of 18; notice boards 0 of 16 →
  17 of 17; skiff court 21 of 21 both. Off-aim after 1.5 s: 64° → 5° (courtyard), 33° → 5° (boards).
- **The arrow is a compass for the thumb** (up = push up to walk there); it was off by up to 89°, now 0° in all
  but two samples (7°, 27°). The gold marker draws through walls.
- **Camera:** a last guard keeps the lens out of surfaces; bells and ropes thin out when they block Zip.
  Courtyard spin, 144 views: Zip hidden 6 → 1 (a planter; his head shows). Scripted walks: 0 frames inside
  geometry.
- **Notice boards:** "Read the notes (n of 4 left)", counting down, the marker on the nearest unread note.
- **Opening:** "Blossom" comes only after the engine's first "the moon" (Mira tosses it: "Not the moon! Here."),
  proved by laddercheck (nothing from the morning words reaches the isle); the moon is in frame; no black bars at
  the wake; Mira barks at 0.2 s and catches a word herself; rising words 20–22 px → 30–40 px tall on a phone and
  absorbable from 3.6 m; an offered word hovers. The shield cast is the word "shield" (caught that morning),
  Mira shouts "Zip! Shield!", the word flies into the dome. The lilies line is replaced; "Bloom!" is filmed from
  the front; bubbles are opaque.
- **Landscape first:** the title tap tries fullscreen and the landscape lock (failure is silent); upright phones
  get one dismissable hint from Zip ("Turn me sideways, the sky's wider."); a landscape layout (title in a left
  column, one-row tray) checked at 844×390 and 932×430. Harness, flow test and play server take `--viewport WxH`.
- **The cracked loop:** a red broken link flares and the returning word bounces off before the line (not looked
  at in frames).
- **Checks:** `tsc`, builds, `npm run check`, laddercheck clean; flow test 64 of 64; parity 7 specs agree.
- **Not done / not verified:** the ignored "Brilliant!"/"Continue" taps of run 36 (not reproduced); fullscreen and
  the lock on a real Android phone or inside the artifact; how the turn feels in real time; audio.

## Blind run 38: first run in landscape (15 Nov 2026; commuter; touch, 844×390; not published)

110 actions (the cap), title to reaching Mira on the relay; 7.5/10, "I'd keep playing on the next bus". Method:
nine neutral questions put by the supervisor in one batch, no follow-ups, no reveal.

- **Mira's game now teaches:** they cast with nothing added, "the skiff heard 'Skiff fly to the moon.' Mira said
  'Not the moon! Here.'… giving it the right word changes the guess." (Run 37 skipped this.)
- **The strongest statement of the lesson so far, unprompted by any such word on screen:** "Zip's engine looks at
  the words so far and picks the likeliest next one, based on what it's read most. It's basically a tiny version
  of how chatbots predict words." Most remembered: "where it picked 'Bellweather' over my guess, and the flight
  through giant glowing words."
- **The opening's story came back whole** (Mira the friend, the game, the Warden, "cracks your voice"). The
  shield is remembered as Mira's shout and a button; the dome was not mentioned.
- **Landscape:** "Sideways on the phone worked, but at times there was a lot on screen: speech bubbles, thought
  bubbles, the satchel bar and the goal at the top."
- **Still weak:** "Absorb lantern" pressed and the count stayed "0 of 3" until they walked forward (to check:
  lantern may not count, or the absorb was out of reach); "Turn toward the goal… sometimes seemed to point
  somewhere odd"; got stuck walking once on Blossom Isle; "hunting for the last notice board" was again when they
  most wanted to stop, with "long waits for dialogue".
- **Scores across the last four runs:** 7, 7.5, 7, 7.5. The puzzles and the lesson have moved; getting around
  Blossom Isle is now the main drag.

## Task G: the Peal, the Big Say, Blossom Isle boards (15–16 Nov 2026; built by an Opus worker, reviewed by the supervisor)

No blind run yet on this build; this entry records the change and what was measured.

- **The Peal** (`kit/peal.ts`, `kit/peal-bells.ts`, `worlds/first-words-peal.ts`): Beep 1 / Boop 2 /
  Ding 3 / Chime 4 / Peal 5 / Full Peal 7 / BELLWEATHER! 9. Only a right call made before the outcome
  raises it; the "…um?" call on the skiff's first cast and the bard's warm call count double. A careful
  player reaches 6 / 7 / 11 by Stops 1 / 2 / 3; an imperfect one 2 / 3 / 6. `tools/pealcheck.mjs` (in
  `npm run check`) proves from data: never falls, gates nothing, writes nothing to the learning record,
  a repeat or withdrawn call adds nothing. Saved with the checkpoint. Seven music layers join without
  restarting the music (mix RMS .036 → .072, peaks ≤ .32, by `audioprobe.mjs`); nobody has heard it.
- **The Big Say** (`kit/big-say.ts`, `kit/hitstop.ts`, `worlds/first-words-bigsay.ts`): "Runaway
  Sentence!" (Mira's game ends itself), "Skywrite!" (first-cast flight to Blossom), "Wordquake!" (the
  "um" call beats the favourite). Clock holds 0.15 s (cap 0.5 s), input never blocked; sky words are
  locked to the screen. Frames at 393×760 and 844×390: 0 overlaps with the prompt or bubbles.
  Supervisor's look: "Skywrite!" reads well; the top prompt repeats the sky sentence (minor, open).
- **Blossom Isle**: a soft shaft over each unread board and a petal trail to the next. A walker that
  forgets what it read: 109.5 s with 2 notes never read → 27 s with all 4 read. The petals read weakly
  against the pink flowers (open). The satchel folds to a chip while walking (full bar in 32/32
  samples → 16/32). Thoughts wait while someone speaks.
- **Not reproduced, unchanged:** the stuck spot (320 walks, 0 snags on open ground) and "Absorb
  lantern" staying at 0 of 3 (4 trials, count updated ~1 s after the press).
- **Flow test:** baseline 146 pass / 21 fail → 162 / 5. The six old Chime Isle failures were the
  test's fixed wall-clock wait ending before the console's spin under software GL; the test now waits
  for the next enabled button (Chime 22/22). The 5 left are the stray sparks on Loom and Chime
  (unreachable; "all ten found" = 6), failing before this task too: open.
- **Not verified:** audio by ear; the Peal's look on Loom and Chime; landscape Gate and relay
  overlays; frame rate on a real GPU; callout words with a native speaker in India.

## Blind run 39: the Peal build, title to Chime Isle (16 Nov 2026; student, 19; touch, landscape 844×390; not published)

140 actions, reached Chime Isle's bell vault (dial set to Cold, cast, stopped before the outcome). **8/10, would
keep playing** ("it's beautiful, the jokes land, and the puzzles made me think a bit"). Method: one batch of ten
neutral questions sent by the supervisor, no follow-ups. Trend: 7.5, 7, 7.5, **8**.

- **Understood unprompted:** next word ("it just guesses the next word from what's in front of it, and you steer
  it by what you give it"); context and no truth ("it'll happily follow a lie"; "It doesn't know what's true,
  only what it's been handed"); most-read word wins ("it said Bellweather because that was the word it had read
  most"); chance and warmth ("usually the likeliest, but not always. If you turn the warmth up, odd words get
  more chance").
- **Predict-then-cast works:** "Guessing first made me actually think about how it works instead of just
  tapping. The first miss was kind of funny." Called the Gate right twice, including the Warden's slipped note
  ("because the gate just obeys notes"); that was the moment remembered most.
- **The Peal was not noticed.** "Boop" and "Ding" are in the play log, so it rose twice; asked which words or
  effects appeared that were not speech or instructions, the tester listed floating words, the fan's guesses,
  the word trail, stray sparks and the tower's bars, and nothing of the Peal or a Big Say. No Big Say word is
  in the play log (it samples at steps, so a short one can be missed: unknown whether one fired). As built it
  is too quiet to be the "SSS" moment asked for; audio could not reach this tester either.
- **Friction:** stuck on a door frame near the lantern spot in the first minute; the count read "2 of 3" after
  also taking kite and bell ("didn't really know what counted"); bounced between notice boards on Blossom Isle
  (milder than runs 36–38: no longer the put-it-down moment); the flight "so short that I barely did anything",
  "spotted by drones" without seeing any; camera drag "a bit fiddly".
- **Most wanted to stop:** Chime Isle, "Cast disappeared and 'Turning it cold…' sat there for something like
  half a minute… I thought it had frozen". The console's spin runs on wall-clock `setTimeout` (the same cause as
  the old flow-test failures); under software rendering that is long, on a phone it may be short, but it should
  run on the game clock and show that it is working either way.
- **Unprompted beauty:** "Gorgeous, first of all. Pastel sky, a ringed moon, words floating around."

## Task H: a Peal nobody can miss, run-39 fixes, and beauty from the ground (16 Nov 2026; Opus worker, reviewed by the supervisor)

No blind run yet on this build. Frame rate cannot be measured in software GL; counts are from `renderer.info`.

- **The Peal's step-up** (after run 39 missed it): the rank word is large and screen-locked for about 2 s with a
  pen stroke-in and a pulse, the step's bells swing over it, the sky flashes warm, and the rank stays on Zip as
  lit bells down his scarf (at play distance they read as glowing studs: open). It moves clear of prompts and
  bubbles (0 overlaps at 844×390 and 393×760) and waits for a Big Say. First rise, Zip: "You called what I'd say
  before I said it. The bells keep score of that, apparently. Nosy bells." Run 39's log does show the runaway
  line at step 22, so a Big Say fired there; triggers unchanged.
- **Chime console** runs on the game clock and shows the dial turning, "Cast k of 5…" and five pips.
- **Door frame near the lantern** (run 39): the portal's left jamb caught Zip by 6 cm. A corner assist in
  `slideStep` side-steps up to 0.4 m: inward stops 21/27 → 8/27 (the 8 aim at the jamb's middle), outward 18 → 13.
- **"2 of 3"**: the goal names the words still to catch; an extra word gets a line from Zip.
- **The reveal** is the walk back through the arch after the attack (the way out faces open sea; Blossom Isle is
  gameplay-fixed behind). Engine and ringed moon moved into the arch's frame; a gentle camera ease that a drag
  cancels (it only gets from −40° to −24° of a −9° target: open). Supervisor's look: the moon now sits in the
  arch and reads; the engine is pale in morning haze; not yet awe.
- **Courts:** balustrades replace the outlook's south wall and east end (`kit/balustrade.ts`; 0 of 42 walks
  cross). Cloud sea in frame along the path 2.2% → 2.4%: buildings and framing hide the sea, not the wall. Open.
- **Horizon:** cloud banks and towers lit by each mood (`kit/horizon-clouds.ts`, `?banks=0`), horizon capped below
  white. Supervisor's look: they give the horizon shape; the towers repeat visibly.
- **Conservatory:** lit rooms behind the courtyard glazing (`kit/window-interior.ts`) and bell banners
  (`kit/banners.ts`, data in `worlds/bellweather-dress.ts`). Supervisor's look: the banners are good; the rooms
  read as flat orange boards in the worker's frames (lighting tweaked after, not re-shot): open.
- **Low tier flight:** soft-edged drone beams, a lit drone; large white wedges at upper left remain, unidentified.
- **Flight entry:** materials warmed during the skiff beat; programs compiled on the flight's first frames
  Low 2 → 0, High 15 → 9. Real-GPU timing not verified.
- **Test hook fix:** `__arcade.simulate()` now ticks the sky and dream air (frames taken through it showed the
  starting mood before).
- **Checks:** tsc, both builds, `npm run check` 0; flow `chime` 22/22; `title,meet,spark,skiff,flight` 70/70.
  Not run: the full flow, `wayprobe --input touch`. Not checked: Mira's moon shot after the moon moved; the
  title shot beyond "engine in frame"; anything on a real GPU; audio.
- **Counts (High):** arch view 925k → 945k triangles, 764 → 777 calls, 216 → 237 programs.

## Blind run 40: the H/I/J build with the flicker fix, title to Blossom Isle (21 Nov 2026; rarely plays games, 20; touch, landscape 844×390; not published)

- **Build** b-0ab143bad3eb (cloud copy; the H build plus tasks I, J, the blank-frame fix and the bench's bad-pixel count).
  Cap 140; the tester stopped at 95 on Blossom Isle, before the Gate. Batch interview, no follow-ups.
- **Score 6/10**, would keep playing "only if the note button worked" (runs 36–40: 7.5, 7, 7.5, 8, 6).
- **The bug that ended it: "Take the note" undid itself.** The tester tapped it four times on two notes; the satchel stayed
  empty. Reproduced live (not in capture mode): the tap took the note, the button became "Put it back", and the
  browser's synthesized click arrived ~1 s later (a slow frame), past the 600 ms window that was meant to ignore it, and
  put the note back. Same pattern in the engine's word ring. Fixed by `kit/tap-guard.ts` (decides by the event, not the
  clock); new check `tools/tapsafe.mjs`; escape `qe-late-click-undoes-tap`. Live reproduction after the fix: both notes in
  the satchel. Headless flow tests could not see it (capture mode delivers the click at once).
- **What landed, in the tester's words:** "it finishes your sentence one word at a time, like autocomplete. It only uses
  words you've fed it, and it picks what it has seen most, even if that's wrong"; "It seems to like 'Bellweather'
  because 'It had read it most'"; the loop: "you have to put the word it just said ('Isle') back in yourself. Then it
  reads the whole line again". The Gate "only knows what you hand it" and notes disagree. Unprompted: "whoa, a glowy brain
  thing", "whoa! flying on a giant word. ok that is cool", the world "pretty: clouds, floating islands, a ringed planet".
- **Predict-then-cast:** guessed "slowly" (wrong: "My engine and I disagree"), "Blossom?" (wrong: "Bellweather"); never
  right, so **the Peal never rose** (the log shows no rank): the step-up from run 39 is still untested by a blind run.
- **What did not land / friction:** Mira taken without being seen ("did he take Mira? I did not even see it happen");
  "Absorb “lantern”" then "0 of 3" for a moment; the button offered "Absorb “kite”" when the goal named "shield"; the
  rise/sink buttons alternated and the words were not visible; "the skiff word keeps floating away"; the first cast "filled
  itself in" ("I did not really do anything"); the camera looked straight down at Zip early on; "Turn toward the goal"
  sometimes did little; tapping the ground moved Zip unintentionally; walked in circles between signs on the isle;
  stars for drones and rings not understood ("I didn't notice any drones").
- **Navigation:** flying easy ("the 109 m marker helped"); walking harder.
- **Next:** re-run on the tap-guard build (a persona that calls outcomes so the Peal can rise); "kite" offered when the
  goal says "shield"; Mira's capture shown on screen.

## Blind run 41: task K's look and the tap fix, title to Chime Isle (21 Nov 2026; explorer; touch, landscape 844×390; not published)

- **Build** b-5810c0eecb1e (f004392 plus the bench's view switches). Cap 150; stopped at 149 on Chime Isle at the
  tower's first question. The furthest a blind tester has got. Batch interview, no follow-ups.
- **Score 7/10, would keep playing**: "I genuinely wanted to cast until it said cabbage, and I want to know what happens
  to Mira." Runs 37–41: 7, 7.5, 8, 6, 7.
- **The notes worked** (run 40's blocker, fixed in 7a6da7a): took Mira's page and the Keeper's notice, skipped the
  Warden's note as "obviously a trap".
- **What landed, in the tester's words:** "Your engine guesses the next word from what's loaded in its ring. It picks the
  word it has 'read most'"; "Every word it says has to go back in before it can make the next one"; the Gate "opens
  wherever the notes in your satchel say, even when a note is a lie"; the relay "goes only by the words it reads"; the
  loom "reads pieces, not words: common words are one piece, but names and rare words split". Most remembered: the Gate
  ("Note to self: whoever writes the notes runs the Gate"). "Getting things wrong felt fair … the wrong guesses taught me
  the most." Unprompted "whoa": the aurora on Chime Isle; "Skywriting! That's sick."
- **The Peal, still unseen:** two right calls at the Gate (Lotus Terraces stairs, East Falls) rang it up to Boop, but
  the tester named only the star cards. Traced: Zip's line saying what fed it was queued as an "anywhere" thought, which
  the thought queue dropped outside the engine view (and could go stale while the Gate talked); the rank word itself
  shows for 1.5 s, between a screenshot tester's stills. Fixed (`guide.ts`: anywhere is not engine-only, `keep`
  lines never go stale); flowcheck now checks the rise and the line (isle 17/0); escape `qe-peal-line-silently-dropped`.
- **Friction:** camera wedged in a wall at the conservatory entrance and under a building during the first cast; Mira's
  capture barely seen ("worked it out from her hat lying on the ground"); "Absorb" offering "kite" while the goal says
  "shield" (handled kindly: "Pretty word. Not one of the three"); "Call Mira" doing nothing right after the capture;
  "Turn toward the goal" twice pointing at an edge; "empty 'Brilliant!'/'Continue' moments"; "a lot of puzzles were also
  'pick one of 4 buttons' panels"; flying "maybe too easy".
- **Next:** camera collisions at the conservatory entrance and during the first cast (runs 40 and 41); Mira's capture
  on screen (runs 40 and 41); fewer button panels; a run that should now see the Peal's line.

## Blind run 42: the camera, the grab shot, the Peal line, the way thread, and the new play server (26 Nov 2026; commuter, 22; touch, landscape 844×390; not published)

- **Actions and how far:** 134 actions over 100 looks, from the title through the morning, the skiff, the flight and Blossom Isle (the Gate and the relay). The tester put the phone down at the skiff to Loom Isle: "Good spot to pause. My stop anyway. Would pick this up again for Loom Isle."
- **Score / would keep playing:** no score. The tester could not be reached again after it said DONE, so there was no interview. This run has only what it said aloud while playing.
  - The play server now asks a batch of neutral questions the moment the tester stops, in the same conversation (`--questions`, `tools/playtest/batch-questions.md`). Each question is checked on its own: one using a word the tester never met is left out.
- **Method:** the first run on the new play server. The game clock runs in real time, each look carries `meanwhile`, and the state of every look is kept. After the run: `tools/triage.mjs`, and the tester's own pictures for each sore moment.
- **What landed, in its own words (unprompted):**
  - "Oh it is like a little neural net brain" (the ring);
  - "Oh so normally the word it says goes back in. Broken, so I feed Isle back myself. Got it." (the loop);
  - "Oh this is about how AI works, sneaky";
  - "Ok that was clever, the gate believes any note you hand it. Three for three."
  - The Gate's sources were weighed one by one: "Last year poster says Old Bridge. Out of date… Skip it"; "Mira says up the stairs… Matches the keeper"; "the drone slipped a note in. The gate just obeys whatever notes say, so… East Falls, even though it is the warden lying".
  - At the relay: "Surrender is the warden butting in… Leave surrender out."
  - The Peal: "Three stars! Kinda satisfying."
- **What did not land:**
  - The morning: "Wait where did the words go? I need 'the'", then "Ugh, camera keeps spinning. Lost the word again". The word was on the wind. The goal arrow turned the view about 160° toward it, the camera then slid three times away from walls while walking, and the word drifted out of view. The tester's own pictures show it at the screen's edge twice.
  - The flight: "Wait, I just held forward and got all 7 rings? That was basically on rails. Easy stars."
- **Navigation and clutter:**
  - the camera in the morning chase (above);
  - two "Brilliant!" banners went by themselves before the tap. The tester took 6–7 s after each look; the banner waits 11 s from when it appears, which was during a 5 s wait. A tester's slowness, not a player's, but noted.
- **Bugs:** none seen. No "pick one of 4 buttons" complaint: the Gate's three calls were reasoned from the notes, so that plan waits.
- **Trend (runs 38–42):** 7.5, 8, 6, 7, none.

## Blind run 43: the whole demo with the interview at the end (27 Nov 2026; student, 19; touch, landscape 844×390; not published)

- **Actions and how far:** 152 looks, title to the end of Chime Isle ("That's Stop 3 for now. More isles soon!").
- **Score / would keep playing:** 7/10. "I'd keep playing if there was more, because I want to get Mira back and the puzzles were quick and clever, but the flying needs to actually be a challenge, and there's a lot of tapping 'Brilliant!' and popups."
- **Method:** the first interview asked by the play server the moment the tester stopped. Seven neutral questions in one batch, answered in the same conversation, no follow-ups. The engine question was asked because the tester had met the word.
- **What landed, in its own words:**
  - "It's basically teaching you how AI text stuff works, but it's disguised pretty well."
  - The engine: "It guesses the next word from the words you give it. Each possible word has a chance, and it usually picks a likely one but not always. Turn it cold and it's always the safe pick, warm and it gets a bit creative, hot and it goes weird. And it reads words in chunks, so long or weird words like names cost more pieces."
  - The gate: "it doesn't know what's true, it just does what its notes say" (the moment remembered best).
  - Also: "Skiff fly to the moon" made them laugh; "cabbage… at 3%"; Chime Isle at sunset "the prettiest bit"; the gate's face "cute".
  - Way-finding: "the 'turn toward the goal' button and the light beams carried me."
- **What did not land:**
  - **The flight:** "over in like two seconds; I got told I was spotted by drones and never even saw one." This is the second run in a row (run 42: "basically on rails. Easy stars").
  - **The loom's count:** "I guessed 8 and it was 9, and I wasn't sure it was even counting 'loom' since it left that word out of the breakdown." The pieces with no slot were faded and struck through, so they read as dropped. The play server's text list also left "loom" out, because the message line contained it. Both fixed.
  - **The relay:** "the picture lagged behind and it wasn't super clear what tapping the words did at first."
- **Navigation and clutter:**
  - Hunting the notes on the first island was "a bit fiddly, I kept walking past signs and getting a note popup by accident".
  - The camera "sometimes ended up behind a tree".
  - "A lot of tapping 'Brilliant!' and popups" (run 41 said the same).
  - "a couple of cutscenes made me wait around".
- **Bugs:** the loom's leftover pieces looked deleted (fixed above). Nothing else.
- **Trend (runs 39–43):** 8, 6, 7, none, 7. The repeated complaints are now the flight (runs 42, 43) and the praise banners and popups (runs 41, 43).

## Blind run 44: the drones' lights, the stars banner, the loom's pieces (27 Nov 2026; explorer; touch, landscape 844×390; not published)

- **Actions and how far:** 164 looks, title to Loom Isle; Tavi freed, Chime Isle next. 3 of 10 sparks found. Put down: "a good place to put it down. Chime Isle next time."
- **Score / would keep playing:** 7/10, yes. "the puzzles get more interesting each island and the Warden messing with the inputs is a fun twist… It would be higher if the flying was a real thing and the start had less button tapping."
- **Method:** the batch interview asked by the play server at the stop, answered in the same conversation.
- **What landed, in its own words:**
  - The engine: "It is like autocomplete. You feed it some words, it guesses the next one, and that word gets fed back in so it keeps going. It only knows what you give it, so if you give it bad or fake words it happily goes the wrong way. And it does not see words, it sees pieces, so weird words and names cost more."
  - "Somewhere in there it told me outright that this is how real AI models work."
  - The moon ("that is when it clicked that it guesses the next word itself and you only control what goes in").
  - The gate's gotcha.
  - The loom: "Tavi is a name, so that splits. Enchanted is kind of rare, splits too. Say 8." Then "Close. En-chant-ed, three pieces."
  - It hunted the sparks. The stars banner was not mentioned.
- **What did not land:**
  - **The flight, for the third run running:** "Another flight that ended before it started"; "spotted twice… Wanted to actually fly that." The tester's looks were 6–7 s apart, and a flight is 15–17 s: two looks, and nothing could be steered between them.
    - The play server now holds the game's clock while the tester reads a still (`--hold`, default on). It runs again for each play action. A person sees the screen all the time; a tester sees stills.
  - **"Whoa, camera is inside a tree. Everything is purple mush":** the still caught the near-lens fade one frame in (draw=lazy). A screenshot now draws the settled fade; escape `qe-test-still-half-faded`.
  - **The way thread:** "those letters keep following me around on the ground", "letters scattered on the grass that I never figured out". It is seen but not read as the way.
  - **The start:** "just tapping three Absorb buttons in a row, which felt like nothing."
- **Navigation:**
  - "stuck on a hedge more than once";
  - going back for Mira's page "going in circles past the same signs" (nine looks with nothing new);
  - "The Turn toward the goal button saved me a lot."
- **Bugs:** `tools/jump.mjs` did not parse (an apostrophe in a quoted string, 26 Nov). Fixed. `tools/toolsyntax.mjs` now parses every tool as part of `npm run check`.
- **Trend (runs 40–44):** 6, 7, none, 7, 7.

## Blind run 45: the first run with the clock held between looks (27 Nov 2026; rarely plays games, 20; touch, landscape 844×390; not published)

- **Actions and how far:** 148 looks, the whole demo, to "That's Stop 3 for now". At the end: "aw that is it for now? I wanted to find Mira".
- **Score / would keep playing:** 7/10, yes. "I want to actually find Mira and see what the next thing my robot learns is. The puzzles were short and I mostly got them, which felt good."
- **Method:** `--hold 1`: the game's clock held while the tester read each still, and ran for each play action. The batch interview came at the stop.
- **What landed, in its own words:**
  - The engine: "It looks at the words you gave it and guesses the next one, and it's not always the same guess, more like picking from a list of likely ones. It splits words into pieces, it only fits so many, and it'll believe whatever you put in, even lies. You can turn it cold to make it say the safe word every time or warm so it says something new."
  - The gate ("it doesn't know what's true, it just reads whatever you hand it").
  - The Chime dial: "13 percent cabbage now haha. hot = chaos"; "needs the exact word, so cold".
  - The loom: "Tavi is a name so it breaks, and enchanted is kinda rare... 8?", then "keep it all common words."
  - Zip's jokes ("very loyal engine, terrible navigator").
- **The flight, with the clock held:** five looks in flight instead of two. The tester steered, got through six rings, and was spotted once ("whatever. pretty island"). Interview: "The flying bit was quick, I barely steered." No "over in two seconds" this time. Runs 42–44's flight complaint was mostly the tester's slowness.
- **What did not land:**
  - The start was "kind of confusing honestly… I was just catching floating words without knowing why", until the moon.
  - The first guess bubbles: "I didn't get what I was guessing and I was wrong twice, the Bellweather one felt random."
  - "right after the brain popped up I just waited around not sure if I should do something."
- **Navigation:** "the turn toward the goal button, I used that a lot"; "wandered and bumped into stuff" on the way to the satchel and notes.
- **Trend (runs 41–45):** 7, none, 7, 7, 7.

## Blind run 46: the new opening (rule first, say at the place, the shield hold) (27 Nov 2026; commuter; touch, landscape 844×390; not published)

- **Run:** build b-d43a3a716d20 (task O merged plus 23 new voice clips); 63 looks and 73 actions. The tester went from
  the title to the skiff waking with three stars, so Mira is still taken. **7/10**, and would keep playing: "I would
  probably play the next bit on my next ride to see if I get Mira back."
- **Method:** play server with the clock held between looks, then the batch interview with no follow-ups.
- **Landed, in the tester's words:**
  - The rule, unprompted: "Words float in the air and you grab them, then say them in the right spot and they come
    true. You say bloom at a bare flower bed and flowers pop up, you say kite and a kite goes up, lantern and a boat
    swings in with a lantern."
  - The Warden: "says it allows thinking but not talking, grabs Mira, and steals your voice".
  - The engine: "a brain that finishes sentences … guesses the next word and keeps going by itself, sometimes
    somewhere dumb like the moon".
  - The loop crack after the attack was understood.
  - The lab lines: "weird in a fun way". The town is "gorgeous … a cozy Ghibli-ish sky village".
  - Best moment: the runaway "Skiff fly to the moon" and "I said ALL of that?", which made them laugh. "um" after
    "slowly" was funny.
- **Did not land:**
  - The payoff of the first say was late: "I did not see much happen when I said bloom at first, then I turned and
    saw sprouts and flowers". In step 6 the bed is still bare right after the say.
  - Nothing marks the "outlook wind": "I walked the wrong way looking for the outlook wind because nothing showed me
    where that was".
  - The guess step: "I did not really know why I was guessing" (task C addresses this).
  - "Finish her sentence" was shown when her sentence already looked finished.
  - "A bit too many cutscenes and waiting for a bus game."
- **Navigation and clutter:** "Turn toward the goal" and the arrow "saved me twice". The second skiff word took some
  wandering. "The robot thought bubbles sat over the middle of the screen a lot."
- **Possible bugs:** the triage shows the game clock at 0.2–0.5x real time in the morning. Other workers' builds
  were loading the 2 CPUs, so this is a test artefact. The first floating word sits behind Zip's head (also seen on
  the RTX).
- **Trend:** 7, 7, 7, 7 over runs 43–46. The opening's rule now lands unprompted for the first time; the score
  waits on the guess step and on pacing.
- **Next:** task O2 (an immediate payoff at each say, markers at the say spots, thoughts out of the centre, the
  "Finish her sentence" prompt, less waiting) is in progress. Task C covers the guess step.

## Blind run 47: the sayings, threads and the Loom's spools (27 Nov 2026; student; touch, landscape 844×390; not published)

- **Run:** build b-6107a2c138c6 (tasks O, G and C merged), 144 looks, from the title to Chime Isle at the warmth
  dial. Score **7/10**; would keep playing: "in another break between lectures, because I want to find Mira and
  the jokes are good".
- **Method:** play server with the clock held between looks, then a batch interview with no follow-ups. The
  session's server restarted mid-run; the tester resumed from its transcript and the play server kept running.
- **Landed (tester's own words):**
  - The rule: "words you say actually happen. You catch words floating around and say them in the right spot."
  - The engine call is now explained by what the engine read: "it kept going 'Bellweather' because it read that
    most." First time a tester gave the reason for that call.
  - **Loom:** "Every cut right! The loom cuts it into 9 pieces." The count was worked out, not guessed. Before
    this, four testers in a row answered 8.
  - The Gate: "it only knows what it's handed"; "about the thing not knowing what's true, only what's in front of
    it".
  - Temperature: "cold means it always picks the top word and hot means it gets random and might say cabbage".
  - Jokes, the cabbage option, the pastel look.
- **Did not land:**
  - The opening was "quick and a bit chaotic … I just tapped the big buttons. Absorb, say, absorb, say". The lab
    frame still confuses ("which I didn't fully get").
  - The Loom: "a lot of reading … where I came closest to zoning out".
  - Flight: "basically a cutscene"; being "spotted by drones 3 times when I barely had time to do anything" felt
    unfair.
- **Navigation:**
  - "Turn toward the goal" was used "loads".
  - At the skiff the "Absorb sink" button sat there and the engine button didn't appear until it was absorbed,
    which left the tester confused.
  - After freeing Tavi, "Mira's marks lead on" left them unsure where to go (task F adds real lanterns).
- **Bugs:** none seen.
- **Trend:** 7, 7, 7, 7, 7 over runs 43–47. The learning now lands across all four ideas (sampling, context,
  tokens, temperature). The score is held down by text, pace and the flight.
- **Next:** O2 (opening payoffs, less text); F (marks and ending); the flight as play (Wave 3 "fly the fan"); the
  Loom with less reading; drones fair on short flights; the skiff engine button shouldn't wait on an optional word.

## Critic runs 1 and 2: a game director on a Game of the Year jury (28-29 Nov 2026; critic persona; keyboard, 1280x720, High; build b-9054fb5dd47a; not published)

- **Persona (all the tester was told):** "You are 38. You directed games at a big studio for fifteen years and now write
  criticism. Every year you sit on a Game of the Year jury, and you have played every major release this year. You are
  judging this game for the jury, and you hold it to that bar." Desmic asked for it with no pre-context.
- **Method:** play server, blind protocol, clock held between looks; then one batch of jury questions
  (`tools/playtest/critic-questions.md`). Run 1's answer was cut at 4000 characters by the server and three
  questions were refused by the leak guard; both fixed (71f6e5b) before run 2.
- **Run 1:** 112 actions, stopped at "Board the skiff to Loom Isle". **Run 2:** 122 actions, stopped after two islands.
- **Verdicts:** both "Not for Game of the Year"; both would put it forward "with real enthusiasm / real conviction"
  for an educational, impact or innovation category. Run 2: 6/10 as a critic ("an 8 or 9 idea and art direction, held
  back by thin interaction and a camera that fights you"); as a player it put it down after two islands, "I had seen
  the pattern: every stop is a small lesson with one right answer and three stars".
- **Landed, unprompted, in both:** next-word odds from counts in the scenery ("I worked that out myself from a
  signpost"), autoregression, vocabulary, prompt injection ("told as a fairy tale"; the Gate is "the best character"),
  attention. Art: "the strongest thing here … looks like a real studio game".
- **Ranked criticisms (both runs agree):** (1) choices are not real: decoys are labelled (the Warden's note, the
  Warden's channel, "Surrender."), three stars first try everywhere; the tie guess changed nothing; (2) the camera
  swings on its own, ends in corners, clips the skiff hull and a pillar; "Turn toward the goal" pointed at Zip's
  face; tapping a board walked Zip to the cliff edge; (3) the verbs never grow (absorb, say, cast, pick) and the
  flight is too short to be play; (4) too much text on screen at once (signs echoed as bubbles, chatter, thoughts,
  pills, chips); (5) a scripted loss with a button ("Cast shield", the dome appears, Mira is taken anyway);
  (6) targeting stuck on "sink"; (7) a borrowed rescue plot; Zip's quips wink more than they build a character.
- **Its director's list (run 2):** make choices real (hide decoys' authorship; wrong answers cost and teach; reason
  from the odds); fix the camera (no auto-swing, collisions, facing-aware targeting); make the flight where the ideas
  are played; cut on-screen text by half.

### Run 1 answer (cut at 4000 characters)
1. It opens as a lab 'training run' and drops you into Bellweather, a city of sky islands where words come true. You are Zip, a robot courier with bunny ears. At first you catch floating words and say them where they belong: 'bloom' at a bare flower bed and the flowers pop, 'kite' at the outlook and a kite goes up. Then the real idea shows itself. Mira starts a sentence, 'Skiff, fly to...', and your engine finishes it. The engine is a next-word predictor with its guesses floating over it. Left alone it runs away to 'the moon', and when you hand it 'Blossom' it lands. A villain called the Warden arrives in a bat-shaped flying castle, takes Mira and knocks your voice out. Getting it back is where the game teaches: you gather words from a harbour log, load them into a ring, and guess what comes next. Three options tied at 33% and the engine just says 'um'. Add 'toward' and 'Bellweather' wins because it was read most often. Then the Warden cracks your loop, so you have to feed each output word back in by hand, which makes autoregression a broken machine you repair. Next comes a flying section where you steer the skiff through rings labelled with next-word probabilities. On Blossom Isle there is a gate that opens only where the notes in your two-slot satchel tell it to. You choose among a stale festival poster, the Warden's lie, the keeper's notice and Mira's torn page. A drone slips the Warden's note into the satchel, the gate obeys it, and you pull it out. That is prompt injection told as a fairy tale. Last is a radio relay where you pick which words the next word should read, which is attention. The chapter ends with 'Board the skiff to Loom Isle.'

2. Not for Game of the Year. I would put it forward with real enthusiasm for an impact, education or innovation category. Each mechanic is the concept it teaches: the runaway sentence, the 'um' on a tie, the cracked loop you feed by hand, the poisoned satchel. I have not seen how a language model works explained this well through play. But the craft around those ideas is not at the bar. The camera, the navigation, the amount of text and the flight section all get in the way, and a jury would notice in five minutes.

3. Ranked:
(a) Camera and navigation on the islands. Reading four notice boards on a small island took me about 25 actions. Tapping a board spun the camera and walked me to the cliff edge. 'Turn toward the goal' pointed the camera at Zip's face, not at the goal. Right after the gate opened I pushed forward and ended up at the edge of the island, not through the gate. At the very start the camera jammed against an NPC.
(b) Agency gaps. My guess on the three-way tie ('slowly') changed nothing, so the guess button feels like a slot machine and not a decision. The first kite fired when I tapped the ring, and it felt as if the game said the word for me. In the flight I could not tell what I was steering. I got a star for 'found the odd one, (end)' by accident, and I was 'spotted by drones' that I never saw.
(c) Too much text. At the conservatory entrance there were four speech bubbles plus a sign saying 'toward Blossom Isle' five ways. The harbour log bubble stayed on screen for a dozen screens, and lines flashed past in passing. On a phone this buries the one line that matters. I see that the repeated sign is the training data, and that is clever once it pays off, but until then it reads as clutter.
(d) The relay puzzle felt like a gotcha. I picked 'Mira, it's', the natural reading, and failed because 'Channel 7.' also had to be included. The rule had been stated, but the failure taught less than the success did.
(e) A borrowed plot. A villain's castle carries off the girl, and a bystander says 'Is this Mario?'. Pointing at the cliché does not fix it. The Warden does get one good line: 'Thinking, I allow. Talking, I don't.'
(f) Zip's quips never stop. Some land ('Nosy bells'), and many are filler ('I'm basically a sci-fi movie').
(g) Small visual issues. The art direction is 

### Run 2 answer
1. The First Words opens on a terminal-green title card with matrix rain and glitch bands, with two dev voices joking about announcing AGI. Then it cuts to a sunlit sky town of floating islands, cherry trees and festival bells. You are Zip, a little rabbit-eared courier robot with an orange scarf. Mira, a girl from the town, has a game: words float in the air, you absorb them, and when you say them in the right place they come true. Say 'bloom' and a bare bed flowers. Say 'kite' at the outlook and a kite goes up. Then the real idea shows. Mira starts 'Skiff, fly to...' and your engine finishes it, drawn as a glowing constellation with odds on each next word. Left alone, it says 'the moon' and flips the boat. A purple Warden ship takes Mira, breaks your voice and cracks your loop, and you go after her. On the way you learn, in costume, next-word odds counted from the signposts you read, a model that can only say words in its vocabulary, the output feeding back in, a gate that only knows the notes in your satchel, a planted note that hijacks that gate, and a relay where you pick which words it pays attention to. I stopped after two islands, as it pointed me to a third.

2. Not for Game of the Year. It is not close to the bar of the year's big releases as a game: the play is mostly walk two metres, press E, pick the obvious option. I would put it forward, with real conviction, for an educational or innovation category, and I would argue for it there. Its central conceit is the best idea I have seen this year for teaching how a language model works. The harbour-log bigram moment and the gate prompt-injection beat are genuinely clever. But in its current form the cleverness is in the script, not in what my hands do.

3. It turns an abstract system into a place. The odds above the ring were not made-up numbers: 'Skiff rise' appears three times on the harbour sign, so 'rise' was 60 percent, and I worked that out myself from a signpost. I can't think of another game this year where reading the scenery is the actual mechanic, or that makes a lesson out of a model being confidently wrong ('Runaway Sentence!'). The prompt-injection beat, where the gate says 'I don't know where Mira is. I know what my note says', is a line I will quote.

4. Ranked:
(a) Almost no real decisions. Every choice has one right answer, and the wrong ones are labelled: the decoy note is literally signed by the Warden, the wrong channel is the Warden's, and 'Surrender.' is the bad word. When I let the engine run to 'the moon', Mira handed me 'Blossom' as the only new chip. I got three stars, 'first try', at every stop without ever being in doubt. Learning needs a chance to be wrong in a way that teaches, and the game mostly takes that chance away.
(b) The verbs never grow. Absorb, say, cast, take note, answer a multiple-choice question. Even the flight with the drones lasted about twenty seconds; I steered twice and it ended. The one physical-skill section was over before I had to fly.
(c) The camera. It swings on its own as you walk, so 'left' changes meaning mid-step. Twice it ended up in a corner with my robot off screen. It clipped into the skiff hull during the kidnapping so the top third of the frame was a beige slab, and it went through a pillar at the conservatory arch. The 'Turn toward the goal' button exists because of this, and once it timed out on me.
(d) Scripted failure that feels like my failure. The game flashed 'Cast shield', I cast it, a dome appeared, and Mira was taken anyway. If the loss is scripted, don't hand me the button.
(e) Targeting. On the rise/sink pair the reticle stuck to 'sink' no matter where I stood, so I had to take the decoy to reach the right word. The game made a joke of it, but it was a control problem dressed up as a choice.
(f) Some of it is unclear. The first time I guessed a word I didn't know the engine would say 'um' because the word wasn't in its ring, and casting a second time after absorbing 'toward' gave 'um' again until I loaded it by hand. The loop-cracked and loop-mended beats went by in passing captions; I understood them because I know the subject, and I doubt a twelve-year-old would.
(g) Text clutter. Signs repeat their whole text as floating speech bubbles, NPC chatter, Zip's thought bubbles, the quest pill and tutorial chips are all on screen at once. 'W A S D to walk' on a phone build.

5. Plot and people: a simple rescue. Mira is warm and has a voice, the Gate is the best character, and the Warden is a cartoon with a couple of good lines ('Thinking, I allow. Talking, I don't'). Zip's self-aware quips ('No seatbelts. Classic tutorial vehicle', 'Is this Mario?') are funny once and then wear thin. They wink at the player more than they build a character.
Gameplay and growth: each stop adds a concept, so the ideas grow, but the inputs stay the same. The ring puzzle is the only place where my input shaped the outcome, and even there the space was three or four chips.
Controls and camera: the stick is fine, the auto-rotating camera fights you, and the occlusion and clipping are the worst technical issue.
On screen: a lot. Word labels float over everything and chips orbit Zip. The constellation ring is beautiful and readable, the rest is busy.
Art, light and sound: the art is the strongest thing here, a soft-lit low-poly sky world with lovely golden-hour light, petals, a ringed planet in the sky, god-rays on the bells. It looks like a real studio game. I can't speak to sound; I didn't register any I could judge.
Pacing: the opening is gentle and pleasant, the kidnapping lands, and the ring is a real peak. After that it falls into a rhythm of walk, read, pick the obvious answer, get three stars, and the flight between islands is too short to be a change of pace.

6. I can explain why a simple model's next word is just counts from what it has read: it said 'rise' 60 percent of the time after 'Skiff' because the sign said 'Skiff rise' three times out of five. I knew that before in the abstract, but I now have a picture of it. I understand more concretely why a model can't say a word it has never seen, why a retrieval-style system obeys a planted note over the truth, and that each output word is fed back in as input. Honestly, as someone who already knew this, I learned the framing more than the facts. The framing is very good.

7. First: make the choices real. Hide the decoys' authorship, let wrong answers cost something and teach something, and build puzzles where you have to reason from the odds, like loading words so the likely continuation becomes the one you need. Second: fix the camera. A fixed-follow or player-controlled camera, no auto-swing, collision handling around pillars and the skiff, and a targeting system that respects where I am facing. Third: turn the flight between islands into the place where the ideas get played rather than told, a longer run where you steer through probability rings to build the sentence you need while dodging drones. Then cut the on-screen text by half.

8. As a critic: 6 out of 10. An 8 or 9 idea and art direction, held back by thin interaction and a camera that fights you. As a player: I put it down after two islands, and not because I was annoyed. I had seen the pattern: every stop is a small lesson with one right answer and three stars. I'd come back to see the next concept, out of curiosity about how they dramatise it, not because the play pulled me in.

## Critic run 3: the 29 Nov build (29 Nov 2026; critic persona; keyboard, 1280x720, High; cloud main 88f2f1a with tasks U, R, J2, K4; not published)

- **Method:** as runs 1 and 2: the play server, the blind protocol, then one batch of jury questions. The full answer
  was not saved to the run folder (only the play log and the screenshots were); this entry is from the supervisor's notes.
  To fix: the play server should write interview answers to the run folder.
- **Run:** 124 actions (the cap); stopped in the flight from Blossom Isle to Loom Isle, so the new ring stops (Loom,
  Chime) were not reached.
- **Verdict:** 6.5/10 (runs 1 and 2: 6/10). "The core teaching mechanics are 9-level ideas; the game holding them is a 5."
- **Still wrong, in its order:** the camera and getting around; the shield input thrown away at the attack; too much
  text at once (the star-challenge bubble "hangs over the world permanently"); the engine guess is under-explained; the
  relay felt like a "gotcha" (it picked "Mira, it's", the relay fell back to channel 3, and the second try with
  "Channel 7." worked; Rank B); the flights are slight; the meta jokes.
- **Seen in the play log:** the goal stars sit on screen as a standing label ("☆ Listen in on the Warden's channel
  ☆ Find 2 misfires at the relay") through the whole relay scene; Zip's thought "Round and round. Very scenic." during
  the flight is one of the filler lines the story pass cuts.
- **What it led to:** task K5 (camera), task V (one voice at a time; goals leave the world; the guess as a clear action;
  an honest relay set-up), task S (the attack rewritten so the shield holds), and the rule in Vision 2.1: no Stop 4 until
  the first 20 minutes score 8+.
- **Trend:** critics 6, 6, 6.5. Blind players 7, 7, 7, 7, 7 (runs 43-47).
- **Not verified:** nothing past Blossom Isle on this build with a critic; feel, sound and frame rate (a tester sees
  stills with the clock held).

## Blind run 48: the stops that teach, one voice, readable signs, the court kit (11 Dec 2026; explorer, 21; touch, landscape 844×390; not published)

- **Build / reach:** b-ec85a9759d55 (cloud 57bbd1a). 119 actions; from the title to the open Gate on Blossom Isle
  ("Call Mira from the relay"), then put the phone down "as a natural break". Outlook rank C (0 of its 2 goal stars).
- **Score / would keep playing:** 7/10, yes: "the world is pretty and the gate getting hijacked by a fake note was a
  clever twist - but I'd want clearer objectives and a proper go at the flying."
- **Method:** the play server's own interview at the stop, then one batch of nine neutral questions by message, no
  follow-ups.
- **What landed, in the tester's words:**
  - The engine, unprompted: "It's a guessing machine. You give it the start of a sentence and it picks the next word
    from whatever text it has soaked up, then feeds that word back in and keeps going. If you don't stop it it runs
    off - to the moon. Basically a tiny language model."
  - What it reads: "Lots of little signs around ... and it turns out those actually matter because that is what the
    engine has been reading." "I guessed it would say Blossom and it said Bellweather because it had read their chant
    three times. That's when it clicked that it just says whatever it has seen most, not what I meant." This is the
    first run in which a tester says the signs are the engine's reading and names the count.
  - Provenance at the Gate (rebuilt in P1-L2): while playing, "Unsigned note telling me where to go? Sounds like a trap.
    Skipping that one." and "Mira signed hers, stick with the bell gardens."; afterwards "the gate follows its note,
    not the truth."
  - The look: "The outlook with the boat hanging in the air and kites over the floating islands is gorgeous."
- **What did not:**
  - Objectives: "After the voice got stolen the objectives kept flickering - Find 2 misfires at the Gate, Listen in on
    the Warden's channel, Find 2 misfires at the relay, Take the satchel - I wasn't sure which one was real." The star
    goals of stops not yet reached read as objectives.
  - The flight: "over before I worked out I could steer ... a bit of a letdown". Flying has been the first wish in
    runs 43, 44 and now 48.
  - Getting around: "the camera swung on its own a lot", "I pushed forward and the robot just stood there until I
    tried sideways", "I walked into a window once". The play log counts 15 or more camera turns of 30 degrees or more
    without a drag, most from story shots.
  - Blossom Isle's note boards: "boards close together, I kept landing on the same ferry board twice and had to hunt
    for Mira's page"; "the satchel/notes bit dragged a little".
  - Writing: "festival board stays up while casting, captions pile up, objective banners flicker between conflicting
    goals" (the sign close-up of P1-V2 stays through the whole ring).
- **Seen in the play log:** the lab title screen "threw me for a second"; one action did nothing; the goal line read
  "Read the notes . Take up to two." once (the count missing).
- **What it leads to:** task P1-G (one objective at a time: star goals shown only at their own stop and never in the
  objective's place; the first flight long enough to learn steering, with a steering beat; forward always moves; the
  note boards spaced; the sign close-up steps back once read).
- **Trend:** blind players 7, 7, 7, 7, 7, 7 (runs 43-48). The idea lands more completely than before (the reading, the
  count, provenance); the score does not move, and the reasons given are the same two: objectives and flying.
- **Not verified:** anything past the Gate on this build with a blind tester (the relay, Loom Isle's new console, Chime
  Isle); feel, sound and frame rate.

## Blind run 49: one objective, the first flight, the spread note boards, the new Zip, the themes (11 Dec 2026; rarely plays games, 20; touch, landscape 844×390; not published)

- **Build / reach:** b-d94ded0355c3 (cloud f2aab5f). 128 actions; from the title to the Gate on Blossom Isle, where
  the tester put the phone down after two failed tries. Outlook rank B ("I got the guessing star at least").
- **Score / would keep playing:** 6/10. "It looks lovely and the boat part was cool, but I got lost and the gate puzzle
  lost me. I might keep going if a friend told me what the gate wants, but probably not on my own."
- **Method:** the play server's own interview at the stop, one batch, no follow-ups.
- **What landed, in the tester's words:**
  - The flight (rebuilt in P1-G after run 48): "Then the boat actually flew and I steered it through petal rings. That
    felt like the best bit, like I made it happen." "Flying the boat was easier and more fun than walking."
  - The engine: "It's like a brain made of words. You put a couple of words in and it guesses the next word by itself,
    based on stuff it has read around town, like the signs. Sometimes it guesses something dumb like moon." While
    playing: "Lots of signs said rise toward something. I will guess toward."
  - The look: "Islands floating on clouds, pink trees, kites, a huge net-looking tower on the horizon. It felt cozy
    until the eye showed up."
  - Objectives: no complaint this time (run 48's first complaint); the sequence in the play log is one objective at a time.
- **What did not:**
  - The Gate (rebuilt in P1-L2): "I took the keeper's notice and then the ferry note about the bell gardens, guessed
    Lotus Terraces, it said I guessed right, but then the gate said to where exactly, a way needs a place, and nothing
    happened. I did it twice and got the same thing. I didn't know which note it wanted so I put it down there."
  - Finding the notes (spread in P1-G after run 48 found them too close): "I kept walking past signs and missing them,
    and on the island I went round in circles. The note counter said 5 of 6 unread even though I felt like I'd walked
    past most of them." She read 2 of 6 boards in about 35 actions and never found Mira's torn page.
  - The lab frame: "There were lab people talking over a loading screen and I didn't know who they were"; "some weird
    stuff with people in a lab ... which I didn't really follow".
  - "Um? What does um mean. Did it work or not?" at the skiff's first hang.
  - "I did not know how to dodge the light though" (the drones in the flight).
- **Seen in the play log:** with one note in hand the button offered was "Talk to the Gate" while the objective still
  read "Read the notes (5 of 6 left). Take up to two."; she talked with one note. After the stammer the objective read
  "Change your notes, then speak again (5 of 6 unread)" with no pointer to what to change. The Gate said the identical
  line twice. The tester called the Warden's ship "a purple bat thing" (the Eye model is not built yet).
- **What it leads to:** priority 0 in task P1-W: the Gate names what is missing and never repeats a line, a hint ladder
  at the Gate like the other stops', unread boards visible from a distance with the goal arrow on the nearest, the
  counter proven, "Talk to the Gate" not offered first until two notes are held.
- **Trend:** blind players 7, 7, 7, 7, 7, 7, 6 (runs 43-49). The flight went from the first complaint to the best
  moment in one task. The Gate went from "a clever twist" for a player who games (run 48) to a wall for one who does
  not: the stops that teach need the hint ladder the earlier stops have.
- **Not verified:** anything past the Gate with a blind tester on the new builds (the relay, Loom Isle's console, Chime
  Isle); the new music and Zip's new body were on this build but the tester sees stills with the sound unheard.

## Blind run 50: the Gate's hints, words a thumb can pick, the view given back (11 Dec 2026; student, 19; touch, landscape 844×390; not published)

- **Build / reach:** b-a13746fa55c8 (cloud merge of P1-W; PC 79f4469). 154 actions; from the title through the skiff,
  the flight, the Gate and the relay to "Board the skiff to Loom Isle". The first blind tester past the Gate on the
  rebuilt stops.
- **Score / would keep playing:** 7/10. "I'd probably keep playing between classes because the puzzles where you guess
  the word are actually fun and I want to see what happens with the robot being an AI, but it needs less text clutter
  and a better camera."
- **Method:** the play server's own interview at the stop, one batch, no follow-ups.
- **What landed, in the tester's words:**
  - The engine, unprompted: "It guesses the next word based on what it's read before. Whatever word came after most
    often in the signs it's seen, that's what it says. So if you want it to say something different you have to change
    the words you give it. Like autocomplete on your phone." While playing: "wait the robot is a language model? ok
    thats kind of a cool twist".
  - The skiff, as the best-remembered moment: "I guessed it'd say Bellweather because all the signs said 'toward
    Bellweather', and I was right, which felt smart, but it went the wrong place. Then I noticed the festival sign
    said 'rise to Blossom' so I swapped in 'to' and it worked. That's when I actually got how it works."
  - The Gate: opened at the first try, unassisted, by weighing the notes ("i only trust the keepers notice. the rest
    are old or sketchy"; then "mira signed this one. stairs to the bell gardens. that plus the keeper one = lotus
    terraces stairs"). The lesson record marks source-support and context-selection right at the first try.
  - The relay: "channel 3 was literally the bad guy, that was funny".
- **What did not:**
  - Words at the screen edge (P1-W's own weak spot, held sideways): "Words kept sliding off the side of the screen and
    I had to spin around a lot." At step 47: "the word keeps sliding off screen, this is annoying. following the rings
    instead".
  - The goal arrow on the isle: "ugh the goal arrow keeps flipping me around. back at the cliff again"; "The 'turn
    toward the goal' button sometimes pointed me at a cliff edge." This was when she most wanted to quit.
  - Clutter: "there's a LOT of text everywhere, signs and speech bubbles and floating words all on top of each other,
    sometimes hard to read on a phone."
  - The first minute: "Honestly kind of confusing. There's a 'sim lab' screen with people commenting on the robot like
    it's being tested, then suddenly you're in the town with loads of text flying around."
  - The flight's stars: "one star?? i thought i went through the rings. says the wind picked the words. confusing".
  - "got the bell word but no idea where to use it now"; and after "rise... um" she was not sure whether to go and
    read signs.
- **Seen in the play log:** the server counted 78 camera turns of 30 degrees or more without a drag over 154 steps, 7
  of them from the goal arrow, most of the rest from shots. The hint ladder at the Gate never ran, because she did not
  miss. No page errors.
- **What it leads to:** (1) held sideways, bring the words back toward Zip without bringing back the callout
  regression: the row at the far edge fixed a test and made a tester's first complaint; (2) the goal arrow on the isle
  must not flip or point over a drop; (3) the flight's star line has to say what earned or lost each star; (4) the
  lab frame is a complaint in three runs now (48 unclear, 49, 50), so it is the next task by the three-run rule.
- **Trend:** blind players 7, 7, 7, 7, 7, 7, 6, 7 (runs 43-50). The Gate went from a wall (run 49) to passed at the
  first try, but by a tester who games; a tester who rarely plays has not met the new hints yet.
- **Not verified:** the Gate's hint ladder with a blind tester who misses; Loom Isle's console and Chime Isle with a
  blind tester on the new builds; feel, sound and frame rate (the tester sees stills).

## Blind run 51: words beside Zip held sideways, the goal arrow, the flight's star lines, the lab's title (12 Dec 2026; commuter, 22; touch, landscape 844×390; not published)

- **Build / reach:** b-a1d1281f8af4 (cloud merge of P1-X and P1-Z4; PC 37ad2ff; the code-built Zip). 128 actions; from
  the title through the skiff, the flight (three stars) and the Gate on Blossom Isle, opened at the first try.
- **Score / would keep playing:** 7/10. "I'd probably play another bit on the next bus because the misfires are funny
  and the flying is good, but the walking around and the amount of text would put me off if it keeps up."
- **Method:** the play server's own interview at the stop, one batch, no follow-ups.
- **What landed, in the tester's words:**
  - The lab frame, unprompted in the first answer (a complaint in runs 48-50; the title line is P1-X's): "There's a
    framing bit where it's actually two people, Pim and Gus, running a training run on an AI in a simulated town, and
    you're the AI."
  - The engine: "It's like autocomplete. You load a few words and it guesses what comes next based on what it's read
    around town. If the signs mostly say 'toward Bellweather', that's where it'll send you, even if it's wrong, so you
    have to feed it the right words." And: "The signs around town are basically the 'training data'".
  - The misfire as the best-remembered moment: "I just hit Cast without picking anything and it went 'Skiff fly to
    the moon', big NEW MISFIRE ... Made me laugh and that's when I got that the engine just guesses the next word."
  - The Gate and the planted note: "the gate obeyed the fake 'held at East Falls' note and I had to pull the Warden's
    sign out". While playing: "the gate just does whatever notes say, so... it will probably go to the falls". The
    lesson record marks all four Gate decisions right at the first try, unassisted.
  - The flight: "three stars, nice. the flying bit was the most fun so far".
  - No complaint about words leaving the screen (run 50's first complaint; P1-X).
- **What did not:**
  - The notes on the isle, where she most wanted to put it down: "I didn't know how many I had to read, where the
    others were, and I kept looping back to the keeper's notice." "On Blossom Isle with all the notice boards I kept
    walking back to the same board, the camera swings around and left/right didn't go where I expected." At step
    100: "ugh I keep ending up back at the same notice board. which way is everything".
  - The first minute: "Honestly a bit chaotic. Lots of text popping up and disappearing, people talking over each
    other, a hacker-y lab screen, and I wasn't totally sure if I'd caught the first word or not."
  - "during the long talky cutscene with the Warden I just sat there waiting."
  - The amount of text, again.
- **Seen in the play log:** 74 camera turns of 30 degrees or more without a drag over 128 steps, 9 of them from the
  goal arrow (run 50: 78 over 154 steps, 7 from the arrow). The Gate's hint ladder did not run (no miss).
- **What it leads to:** finding and reading the note boards on the isle is a complaint in three runs now (49 "went
  round in circles", 50 the arrow flipping, 51 looping back to one board), so it is the next task: the player must
  always know how many notes there are, which are read, and where the next one is, and passing a board must not send
  her back to it. Then the amount of text in the first minute, and a way through the Warden's scene for a player
  who is waiting.
- **Trend:** blind players 7, 7, 7, 7, 7, 7, 6, 7, 7 (runs 43-51). Two testers in a row past the Gate at the first
  try; the lab frame went from a complaint to part of the retelling. The score has not moved: walking and text are
  what hold it.
- **Not verified:** the Gate's hint ladder with a blind tester who misses; the relay, Loom Isle and Chime Isle on the
  new builds (run 50 reached the relay only); the sculpted Zip with a tester; feel, sound and frame rate.

## Blind run 52: the Warden's scene given acts; the isle's note boards not reached (12 Dec 2026; explorer; touch, landscape 844×390; not published)

Build b-7147825087e1 (P1-Y). 92 steps of 150; put the phone down part-way through the first skiff flight, by choice.
Method: the play server's own interview, one batch, no follow-ups.

- **Score 7/10, would keep playing:** "the word engine idea is actually clever and I want to know what's up with the
  Warden, the lab, and Courier 14. Needs smoother camera and snappier cutscenes."
- **How far:** through the outlook (rank A, 2 of 3 stars, the three-misfires star found by playing about) and into
  the flight. **The isle was not reached, so part 1 of P1-Y (the note boards) is still untested by a person.**
- **The idea, unprompted and exact:** "the engine just says whatever it's read most after those words"; "It's
  autocomplete. You give it the start of a sentence and it guesses the next word from what it has read, and that word
  gets fed back in so it keeps going ... you steer it by picking the words before." While playing (step 70): "It read
  Bellweather six times in the town chants, so that is what comes next. I need it to say Blossom."
- **The lab frame landed again:** "Wait, Zip is a language model and the people in the lab are watching? ... ok that
  is a cool twist. Not skipping this."
- **What landed:** the outlook view ("that view is sick"), the misfires as things to collect ("HAHA it sent the boat
  to the moon"), small details (the Courier 14 plate, Mira's dropped hat), signs and posters turning out to matter.
- **The Warden's scene, the part under test, did not land:** "I keep hitting hold the shield and nothing changes. Am
  I supposed to hold it down?" and "Most wanted to put it down was around that shield cutscene, it dragged with lots
  of waiting." 18 steps passed there with no goal on screen. The new act is offered but a press shows the player
  nothing she can see, and its name says "hold".
- **Other complaints:** no sign that the first word was caught ("Did I catch it? Nothing popped up"); the view swung
  on saying "bloom" so the bed's flowering was missed; the camera "pointing straight at the floor" once (step 53);
  the harbour log covering the screen; word buttons greyed for a moment after a cast; stuck on a wall once; the
  flight's steering "floaty".
- **Measured by the server:** 20 turns of the view of 30° or more without a drag, two of them by the goal arrow (156°
  at step 45, 135° at step 51); 7 presses that did nothing.
- **Looks like a bug:** the camera at the floor at step 53; presses refused while buttons are greyed after a cast.
- **Trend, runs 44-52:** 7, 7, 7, 7, 7, 6, 7, 7, 7.

## Blind run 53: the isle's note boards, started at the isle (12 Dec 2026; rarely plays; touch, landscape 844×390; not published)

Build b-b774302b7632 (P1-Y, P1-Z5, P1-H1 off, P1-Y2). Started at the isle (`--start '&title=0&beat=isle'`), so the
opening and the Warden's scene were not seen. 64 steps of 110; finished Blossom Isle (the Gate and the relay), Rank
A, 3 of 6 stars. Method: the play server's own interview, one batch, no follow-ups.

- **Score 7/10; "I'd maybe play the next island later if a friend reminded me, but I'm done for now."**
- **The note boards are no longer the wall.** Five boards read in about fifteen steps, three steps a board, no
  looping back (run 51 looped to the keeper's notice and could not tell how many were left). She did not mention the
  boards' lights or the Gate's lamps; the count she used was the objective's text.
- **The idea, unprompted:** "I think it's like autocomplete? It only reads what you give it, in order, and then
  finishes the sentence with whatever it's seen most in its log. So if you start it wrong it'll happily say the wrong
  thing ... Same deal with the gate, it doesn't know anything, it just does what the note says."
- **What landed:** the relay ("the Warden answered 'Found you. Thanks for calling.' That gave me a little chill, the
  creepy note was his"); stars for mistakes ("felt nice instead of punishing"); the trick notes ("made me feel smart
  for catching them"); the Gate ("kind of adorable and a little dumb"); the look ("like a storybook").
- **The new wall is getting about:** "Moving was the worst part. The camera kept swinging around on its own after I
  walked, and twice I ended up facing my own character or walking off past the thing I wanted." Walking two notes back
  to the Gate took 18 steps: "I got lost behind a hedge and kept spinning around, that's when I almost put it down";
  while playing, "wait where did the gate go, I keep losing it".
- **Measured by the server:** the view turned 30° or more without a drag ten times; six of them were the goal arrow,
  by 111°, 82°, 113°, 153°, 175° and 117°. No presses that did nothing.
- **Looks like a bug:** after reaching Mira the objective still said "Call Mira from the relay".
- **Not clear to her:** "take the satchel" until she tapped the bag; the stars list in the corner.
- **Camera or getting about has now been the main complaint in runs 51, 52 and 53**: it is the next task.
- **Trend, runs 45-53:** 7, 7, 7, 7, 6, 7, 7, 7, 7.

## Blind run 54: the camera task (P1-Y3), a full run from the title (12 Dec 2026; student; touch, landscape 844×390; not published)

Build b-8ffd59b80c6a. 121 steps of 150; through the opening, the outlook (rank C), the flight and the Gate on
Blossom Isle, to "Call Mira from the relay": the farthest a full run has reached. Method: the play server's own
interview, one batch, no follow-ups.

- **Score 7/10; "I'd probably keep playing later because the story hooked me and I want to get Mira back, but the
  stuck bug and the camera need fixing."**
- **A bug that reads as a regression from P1-Y3: Zip pinned in place.** Beat `spark`, goal "Get your voice back",
  steps 42-45: he stays at [4.37, 0.13, -11.4] through four pushes in three directions and a press of the arrow.
  "why can't I move?? Zip is just stuck here"; "every direction did nothing, and I had to use 'Return to arrival' in
  the pause menu ... I thought it was broken." She had opened and closed the pause menu just before.
- **The trail was noticed and used:** "Mostly fine with the yellow dot trail and the 'turn toward the goal' button."
- **The view still turns unasked:** the server logged turns labelled "glance" of 161°, 158° and 119° (steps 43, 45,
  64) and "other" turns of 166°, 169° and 161° (steps 2, 33, 41), beside two arrow presses (174°, 124°). "The camera
  also swings around when you walk sideways, so on the Blossom Isle I kept losing which notice board was which and
  walked in circles." P1-Y3's own measure had said no unasked turns over 30°; it did not cover the spark beat.
- **The idea, unprompted:** "It's like autocomplete. You load some words onto the ring and it guesses the next word
  based on what it's read around town ... You steer it by choosing which words you give it." And from play: "the
  festival sign says toward Blossom like four times... gonna guess Blossom"; "That's when I got that it just says
  whatever it's read the most, not what you mean."
- **The lab frame:** not understood at the title, clicked at "Am I a language model?": "a cool twist".
- **Other complaints:** "Catch" took "sink" when she wanted "toward"; not clear that the engine wanted more words at
  "Skiff rise...um"; a title-screen line, "Opens a feedback form", read as odd.
- **The Warden's scene and the first catch were not mentioned** as problems (run 52 had named both).
- **Trend, runs 46-54:** 7, 7, 7, 6, 7, 7, 7, 7, 7.

## Blind run 55: the interface in paint (P1-H2, `?hud=world`), a run from the title (12 Dec 2026; commuter; touch, landscape 844×390; not published)

Build b-e782c54ba563 (the sculpted Zip, the paint interface switched on, without P1-Y4). 65 steps of 110; through
the opening and the Warden's scene, then pinned at the outlook; put the phone down at step 65. Method: the play
server's own interview, one batch, no follow-ups.

- **Score 6/10; "The look and the sentence-misfire idea are really good and I would like to see more, but I got
  stuck and lost, so on the bus I would probably not open it again unless someone told me how to continue."**
- **Pinned again, at the same place as run 54.** Steps 46-59, Zip at [4.49, -11.42] outside the outlook rail after
  Mira is taken: "the stick only turned her in place and she would not walk anywhere. I tried recenter camera,
  nothing." The frames show him standing past the railing. This is the fault P1-Y4 fixes; that fix was not in this
  build. "Being stuck unable to walk was when I wanted to quit."
- **After "Return to arrival", lost.** "I was walking around a light beam near the start and the dots kept pointing
  in different directions and nothing happened." "I did not know what get your voice back meant in practice, the
  pause menu said sparks of voice found 0 of 10 but I never saw one." The server shows no goal on screen for all
  65 steps: with the switch on the goal is only Zip's passing thought.
- **The paint interface drew no complaint about cards or clutter, and one about pace:** "The speech bubbles type
  out slowly and sometimes I only caught half a line before it moved on." The tester called them speech bubbles.
- **The idea, unprompted:** "It finishes sentences by picking whatever word comes next, it does not really decide.
  If you give it the right word it goes where you want, if not it just guesses, like the moon." And: "Zip said
  something like I did not choose moon, it just came next. That was funny and kind of clever."
- **The first minute:** "Catching bloom and making the flowers pop up was instantly clear and satisfying." The lab
  frame at the title "made me curious".
- **Getting about:** "At first fine, there is a dotted trail of glowing dots to follow." "The camera also swung
  around on its own a bit": the server logged turns labelled "other" of 166°, 35°, 111°, 40° and 36° beside the
  directed shots (labels as before P1-Y4).
- **Read with care:** a score of 6 with the switch on cannot be set against the 7s with it off, because the pin
  ended this run at the outlook. A second run on a build with P1-Y4 is needed before anything is concluded about
  the paint interface.
- **Trend, runs 46-55:** 7, 7, 7, 6, 7, 7, 7, 7, 7, 6.

## Blind run 56: the interface in paint again, with the pin fixed (13 Dec 2026; explorer; touch, landscape 844×390; not published)

Build b-b537a7b17fb2 (the paint interface switched on, P1-Y4 in). 72 steps of 110; through the opening, the
Warden's scene and the spark beat to the skiff rising by the player's own engine; put the phone down at step 72.
Method: the play server's own interview, one batch, no follow-ups.

- **Score 7/10; "I would keep playing, mostly because the sentence-finishing thing is a clever hook and the world
  is lovely and I want to know what the Eye is and what Courier 14 is about. I would like slower dialogue and a
  calmer camera."**
- **Not pinned.** The tester walked on from the outlook after Mira was taken, followed the lights, found a stray
  spark ("tucked behind the bushes. Love finding stuff like that") and reached the skiff.
- **The paint interface: the lines go by too fast, for the second run running.** "the dialogue ribbons go by fast
  and I missed a few lines" (run 55: "I only caught half a line before it moved on"). The tester called them
  ribbons; nothing was said about cards, clutter or not finding a button. The server shows no goal on screen for
  all 72 steps.
- **The idea, unprompted:** "It is like a little brain in a bubble that finishes your sentences. You load a few
  words, cast, and it guesses the rest from what it has read on signs and logs around town. If you give it too
  little it runs off and says something dumb like the moon." "the word I picked steered it. Clicking that felt
  good." The signs were named as "what the engine learns from".
- **Unprompted wants:** "A misfire collection? I kind of want to collect them all now." "a Courier 14 VACANT sign
  that I suspect means something."
- **Getting about:** "the camera fought me. The drag turn amounts felt inconsistent, sometimes I spun all the way
  round and ended up facing my bunny." "The firefly trail helps but it is easy to lose, and I went to the railing
  thinking the bell garden was that floating island with a glass bridge, which was a dead end."
- **The Warden's scene still lands as a blur:** "Lots of stuff fired at once, Push back three times, cutscene, then
  suddenly I was somewhere else with a Call Mira button and I was not totally sure what had just happened."
- **Next from runs 55 and 56:** painted lines hold longer; the goal has a lasting place in the world when the
  switch is on; the way to the bell garden from the outlook; drag-to-look amounts.
- **Trend, runs 46-56:** 7, 7, 7, 6, 7, 7, 7, 7, 7, 6, 7.

## Blind run 57: painted speech that holds its reading time (P1-H2b), paint on (14 Dec 2026; rarely; touch, landscape 844×390; not published)

Build b-0cf97ae9883f with `&hud=world`. 60 steps of 75; through the opening, Mira's sentence, the Warden's scene and
into the spark beat; one stray spark found; put the phone down at step 60, lost in the town. Run at the same time as
run 58 (same build, same persona, paint off) for the Astra review's BW-09. Method: the play server's own interview,
one batch, no follow-ups.

- **Score 6/10; "It looks lovely and the word stuff is cute, but I got lost walking around and I'm not sure I'd go
  back on my own, maybe if a friend showed me where to go."**
- **Reading: no complaint this time.** Runs 55 and 56 both said the lines went by too fast; this tester said nothing
  about speed or missed lines and retold the sentence beat in order ("I put Skiff fly to the lantern and it said
  misfire and the engine added high at the end ... left it blank and it said fly to the moon, which was funny. Then
  Mira said not the moon, here, and gave me the word Blossom"). One run; it does not prove the fix.
- **Lost after Mira is taken.** From the outlook the tester walked to the bell garden's edge (the "Bell garden"
  label was on screen at steps 49 and 51), turned away and crossed the town to the far side ([−6.4, 9.0], then
  [2.9, 9.3]). "I kept turning the wrong way trying to follow the yellow dots"; "I didn't know where I was meant to
  end up after Mira got taken". Last thought: "I keep spinning around and I am not sure where the dots go anymore."
- **The goal did come back, twice** (steps 47 and 52: "catch that spark: it's my voice"), about 6.9 s on screen in
  all. It names no place. It did not come back in the last eight steps, while the stray spark's three thoughts were
  being painted and the tester walked away from the goal. Not looked into yet.
- **No way-finder was found.** With paint on there is no "Turn toward the goal" button; a tap on Zip does it, and
  nothing says so. The tester never tapped Zip. Run 58's tester, with the button: "The Turn toward the goal button
  saved me".
- **Camera:** "the camera kept going behind walls and through my own character".
- **The idea, unprompted:** "It's like Zip's brain, it finishes sentences for you, kind of guessing the next words,
  and it guesses wrong sometimes, like the moon thing. The robot even asks am I a language model".
- **The opening:** "I didn't have to figure anything out. The flowers blooming was a good little payoff. I didn't
  totally get why at first though, it kind of just tells you say them where they belong and you hope the button
  shows up."
- **Confusion:** "the misfire after lantern, I didn't know what it wanted"; "I thought lantern was right".

## Blind run 58: the same build with the old interface (14 Dec 2026; rarely; touch, landscape 844×390; not published)

Build b-0cf97ae9883f, paint off. 63 steps of 75; through the opening, the Warden's scene and the spark beat to the
skiff rising by the player's own engine ("2 stars and Rank C"); stopped there by choice. Method as run 57.

- **Score 7/10; "It looks great and the word stuff is kind of clever, but there is a lot of text popping up at once
  and I was not always sure why things happened. I might play a bit more to see if I get Mira back, but I would not
  be playing it for hours."**
- **Clutter, in the tester's words:** "there is a lot of text popping up at once". Run 57's tester, with paint, said
  nothing of the kind.
- **Getting about:** "Moving was okay but a bit clumsy, I got stuck on a pole once and the camera sometimes pointed
  down at the floor. The Turn toward the goal button saved me, and the little glowy dots on the ground helped."
- **The idea, unprompted:** "It is like a brain that guesses the next word. It goes with whatever word it has seen
  the most around it, like it read the sign about Bellweather three times so it kept saying Bellweather. If you want
  it to say something else you have to feed it the right words yourself. I think the point is that is how AI text
  stuff works?"
- **Best moment:** "The skywrite bit ... the words came out huge in the sky with Skywrite and the boat went. That
  felt like I actually fixed something."
- **Not sure what to do:** "When the ring asked me to guess which word it would say I had no idea what I was
  supposed to base that on, I just guessed and got it wrong twice." "when it said Bellweather instead of Blossom I
  was confused about what I was supposed to change."
- **The title:** "The start screen with the green matrix stuff made me think it would be a hacker game".

**Paint on against paint off (BW-09), one run each:** 6 against 7. The gap is finding the way, not reading: the
paint run lost the way-finder button and got lost; the old-interface run was saved by it and complained of text
"popping up at once". **Next from these two:** in paint, a way-finder a new player can find, and a goal thought that
names the place (both belong to P1-Y5 = BW-02, which was next anyway); why the goal stayed away at the end of
run 57.

**Trend, runs 46-58:** 7, 7, 7, 6, 7, 7, 7, 7, 7, 6, 7, 6, 7.

## 16 December 2026 — scripted creation checks (unscored)

Starting at ef213b7, "a bridge of flowers" lost the flowers, "a lantern that floats" stayed grounded,
and "a kite that carries me" drew a complaint about "carries" despite the ride working. On local build
b-caa81f008125, linked descriptions work in free creation. With the camera placed for comparison,
keyboard input in the courtyard produced a woven span, a wave of flowers, removal with "unsay bridge",
and a kite ride that landed back on the ground. Chrome used the RTX 3060 Laptop on High at 1920x1080.
The 52 touch and 18 keyboard checks are scripted. Speech recognition used a test double. The blind run
count is unchanged. Evidence is in `_scratch_review/codex-20261216/` under packed*. A future player
test should record what the player tries to make without suggesting phrases.

## 16 December 2026 — Wind Garden (scripted, unscored)

The first walk stopped mid-bridge. Collision samples showed that the invisible shapes used to smooth
island edges sealed both ends of the bridge. In the crossing, leave the banks open to temporary floors.
The next High run on the RTX 3060 Laptop reached the other shore by walking and by cloud. The bell
responded to arrival. The player can also lay a plank, walk out on it and extend the path with another.
The crossing checks cover the exposed edge, long descriptions, deck width, removal underfoot versus on
land, the two-piece path and flight versus landing. Test command from the arcade directory after a build
is `node tools/dreamtest.mjs --only crossing --input touch --viewport 844x390`, or use keyboard input.
No live mic, physical phone or blind player in this run.

## Blind run 59: the first level's first minutes, a Gemini agent as the fresh player (26 Dec 2026; student; keyboard, landscape 844×390; not published)

- **Who played:** Gemini Helium at medium effort, through Antigravity's command line 1.6.4 (`agy -p`), signed in by Desmic on his Google AI Plus account. His word for it, 25 December about 23:36: "signed in, check it and run the play-test". This is the first fresh player of the first level.
- **Build:** `b-bd5f59f09bb7`, the staged tree of commit 8c181eb (the words landing and the seal's contest are in it), from a fixed copy in `_scratch_review/agy1/out`. Logic lane: the Intel chip at the Low tier, in stills. Nothing here says anything about look, motion, sound or speed.
- **How far:** 20 actions; the title 57 s, the lab and the film 49 s, 33 game seconds of the morning. It started the run, saw the film as stills, typed one word of its own, followed the red painted way to the flowered arch at the court's edge, pushed and jumped at the railing there, caught Mira's page there without noticing, and walked back. The supervisor ended it at 20 actions because of the allowance; the tester did not choose to stop.
- **Score:** 7.5 out of 10. "If I were alone I'd definitely keep playing for a bit longer to figure out how to catch Mira's page, see what happens with the bells, and actually get across to that giant glowing white portal."
- **Method, and where it bent:** the brief from `GET /brief` (`tester-keys.md`) and one paragraph about its own tools and about pausing every 15 actions; the play in two stretches of one conversation (15 actions, then 5). Partway through the second stretch Antigravity, running unattended, refused the agent's commands ("a tool required the \"command\" permission that headless mode cannot prompt for"); a one-session allow rule for curl was not honoured. So the supervisor sent `stop` itself, gave the server's ten questions (`pass-questions.md`) to the tester as text, and posted its answers to `/interview` word for word. One batch, no follow-ups, no reveal, no interviewer.
- **What landed, in its words:** "the word literally popped out in glowing green 3D letters and trailed after me"; "seeing `lighthouse` turn into a physical glowing word floating beside me ... was a really cool surprise"; "I'd definitely play that very first word-prompt moment again with a bunch of ridiculous words just to see how the world and the NPCs react". It typed its own word "instead of picking `star`, `bridge`, `cloud`, `dragon`, or `kite`". "The jump from a cheeky \"vibes: immaculate\" terminal menu into a gorgeous floating-island world where the word you type literally spawns beside you hooked me immediately." Its eye went "to the massive turquoise waterfall wall and the glowing white circular ring ... on the far island".
- **What did not:** the arch at the court's edge. "I fully expected the golden archway to be a portal or doorway across to the other island, and was surprised when I just bumped against the edge"; "I'd skip the bit where I spent several moves nudging left, right, and jumping inside the golden archway trying to line up with a ledge I couldn't actually reach, because it felt clunky". About six of its twenty actions went there. It never learned what to do next: "heading back into the plaza to figure out what I missed".
- **To check by eye (ledger rows AG1226-01 to -03):** the arch that reads as the way across and says nothing when it is shut; the page caught (the report has "the morning, the page caught" from step 17) while the tester still meant "to figure out how to catch Mira's page"; "the camera rotated right behind a thick tan pillar and railing post, blocking most of the right side of the screen" near the bowl stairs. A tester in stills may miss what a person sees move.
- **What it made of the story so far:** Pim and Gus "training AI version 15 because the last one scored 99 on \"helpful\" and apparently messed something up"; a kid ties his scarf; a tower "Gran called ... the listening tower"; it expects a bridge to the white ring once the court's business with Mira's line is done.
- **Cost:** the 20 actions and the interview took the week's allowance from 100 % to 34 % (the first 15 actions alone 43 %), about a minute of wall time an action. On the Plus plan that is one short run a week.
- **Trend:** the first run on this level; the old game's runs are not comparable.
- **Records:** `quality/agy1-20261226/`: `report.md`, `trace.md`, `brief.txt`, `run/interview-answers.txt` (the whole answers), the pictures in `shots/`.
- **Desmic on how it was run (26 Dec, about 03:57, typed):** "yes, also spending it on intel card was bad idea, rtx could have flagged many defects". The Intel chip was the supervisor's choice, to keep the RTX look windows for builders; it cost every finding about look and motion. From now on a scarce or outside tester plays on the RTX at High (`VL_GPU=1 VL_QUALITY=high`, through the look lock), and the session is recorded so the Gemini app can watch the same play in motion afterwards.

## Blind run 60: the first level from the title, Skydive as the fresh player (26 Dec 2026; a 22-year-old who plays on a laptop; keyboard and mouse, about 1024×576 on the RTX at High; not published)

- **Who played:** Skydive, started by Desmic himself on his PC (26 December, about 04:10), from the one page `tools/playtest/tester-skydive.md`. The game was the fixed copy `_scratch_review\skydive\game`, build `b-dac4af5a1fe5` of commit 60ed43c, opened by `skydive-play.cmd` in Chrome on the RTX, sound on.
- **How far:** about three minutes in all (22:40:21 to 22:43:06 UTC), of 25 allowed: the title, the lab and the film, then the court. It walked under an arch, picked "bridge" and got a bridge, typed "dragon" and got a dragon, pressed E at the ring and rode it. It never got off, and stopped there. It did not use the later starts.
- **Score:** 6 out of 10 ("as an interface assessment"): "the word responses were vivid but the ride exit unclear. I'd continue testing on foot if I could leave the ride."
- **What it saw and heard:** "Observed through separate desktop frames; no recording saved. Menu showed Sound On, but game audio was not available in the capture." So nothing here speaks of sound or of motion; nobody has heard the game yet.
- **Method:** the page and its 23 questions (`skydive-questions.md`), answered into `interview.md` after it stopped; no follow-ups. It says of itself throughout "AI-operated playtest, not a human player's self-report", and declined the questions about enjoyment as a person would answer them.
- **What landed, in its words:** "The word-to-world moments were engaging"; "Selecting bridge and pressing Enter after a short experiment made the word-to-world mechanic click"; "The dragon appearing and offering a ride was a surprise, as was the line: \"It asked me if I'm real.\""; "Dragon creation was the strongest moment". "WASD and mouse prompts showed movement, word orbs suggested what to try, and E marked boarding." "I moved immediately after the WASD prompt." The picture that stayed: "The red dragon with teal wings over floating islands".
- **What did not (ledger rows SK1226-01 to -03):** it could not get off the dragon: "E, Space and 'Back to safe ground' had no obvious immediate effect" (checked in the code the same hour: the only way off is the stick held back while low, and nothing says so; with RD1). The wait after the film: "the particle field lingered about 23 seconds", "no instruction, so waited" (the card was shared with two builders' windows for its first two minutes, so the city was probably late; not measured). The microphone beside the typed line: "Chrome's permission prompt overlaid the scene and looked like browser UI".
- **Its three changes before a friend plays:** "1. Clear dismount and safe-ground return. 2. A skippable intro and transition progress cue. 3. Separate typed input from the mic and prevent accidental duplicate word clicks."
- **What it did not meet:** the flowered arch as a false way across (it "moved under an arch" and went on), Mira's page, anything past the first minutes of the morning.
- **Where the run was weaker than it should have been:** the supervisor had given the card back to the builders until its game was up, so its first two minutes shared the RTX; and Skydive itself sees frames and no sound. The time it has left is better spent after the way off a ride is in the copy.
- **Trend:** run 59 (Gemini, in stills on the Intel chip) 7.5; this run 6. Both stopped inside the first minutes of the morning, both named the first word becoming a thing as the best moment.
- **Records:** `quality/playtests/skydive-first-level/`: `notes.md`, `stop.md`, `interview.md` (no recording).

## Not play-tests: a first-time viewer on stills, before and after the first minute was rebuilt (26 Dec 2026; Astra through the Codex command line; not published)

Written 09:25. Astra cannot play, hear or see motion there; it reads stills. Told nothing about the game, in a folder outside the repo, with file names that give nothing away, it was asked what it understands, what it would press, and how the picture stands against a top game. The same reviewer twice, so the two can be compared.

- **Morning's build (the first two minutes as recorded; `quality/astra-av8-first-minutes-20261226/`):** could not say what to do first, nor who it was; sixteen rows, AS1226-01 to -16.
- **The rebuilt first minute, FW1's build, not landed (`quality/astra-av9-first-minute-20261226/`):** "I think my first task is to answer a dragon request through magic words"; "able to turn words into things"; the strongest reason to go on is the dragon with "It asked me if I'm real." Still unclear: who says each line, how to answer on a desktop (it would click the word), what the bare "Enter" does; four rows, AS1226-17 to -20.
- **Cost:** about 13 % of Astra's 5-hour window and 2 % of its week for one run of 25 stills.
- **What it is not:** a play-test. Nobody pressed anything; the stills came from the builder's own scripted run, and the phone-size ones were made with keys, not a finger. Its proposed fixes (name labels, buttons, captions) were not taken; the needs behind them were.

## Not play-tests: Astra directs five pictures and writes down the look (26 Dec 2026; Astra through the Codex command line; 27 stills; not published)

- **What it was:** the last pass in which Astra was handed stills the supervisor had picked (AV10, 13:00 to 13:14): 27 stills of the first minute, the stone, the ring, the far view and the bridge at 1920x1080 and 844x390. The brief and the report are `quality/astra-av10-pictures-20261226/` (the stills are in `E:\av10-pictures\`).
- **What it gave:** defects still by still; exact direction for five pictures (the child's answer, the words on offer on a phone, on the stone, Zip from further off, the words at the ring) as projected sizes and clearances; the look written down (shapes, edges, ten palette anchors as roles, lettering, where detail goes); three strongest stills (`stone-19-a`, `rail-19`, `tall-19`); seven breaks in the look; ten checks for a new picture; the ten changes that would do most.
- **Its largest findings:** the child who judges has no readable face and the dragon no picture weight; on a phone the writing line is crowded and eight words are on offer where three can be read; the ring's words have no order of importance; from far off Zip's fine body pattern breaks his three masses (pale shoulders, dark legs, orange scarf) into noise; a polished "Enter" capsule and a red diagnostic string do not belong to the painted look.
- **What it could not judge, in its own words:** whether an overlap is intersecting geometry or a camera ambiguity; input, collision, motion, sound.
- **Cost:** about 16 % of Astra's 5-hour window.
- **What Desmic said of this way of working (13:09 to 13:11):** "why won't you let it play and discover all this?"; "you would be wasting tokens again"; "wasting a ferrari for picking up grocery". From here Astra plays, finds and fixes by itself (task AP1, `docs/briefs/task-AP1.md`); this report is its starting list.
