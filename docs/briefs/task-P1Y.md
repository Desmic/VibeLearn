# Task P1-Y: the note boards on Blossom Isle (a complaint in three runs), then the first minute's text and the Warden's scene

## Why
Desmic's rule: no Stop 4 until the first 20 minutes score 8+. Blind runs 43-51 scored 7, 7, 7, 7, 7, 7, 6, 7, 7. The
last two testers passed the Gate at the first try and state the engine's idea unprompted; what holds the score is
walking and text. Read runs 49, 50 and 51 in `tools/AI-PLAYTEST.md`.
1. **Finding and reading the note boards** (three runs, so it is due):
   - Run 49: "I kept walking past signs and missing them, and on the island I went round in circles. The note counter
     said 5 of 6 unread even though I felt like I'd walked past most of them."
   - Run 50: "ugh the goal arrow keeps flipping me around. back at the cliff again".
   - Run 51 (after P1-X's arrow rules): "I didn't know how many I had to read, where the others were, and I kept
     looping back to the keeper's notice." "I kept walking back to the same board, the camera swings around and
     left/right didn't go where I expected." This is where she most wanted to put the phone down.
   - P1-X found the main cause it did not fix (`TASK-P1X-NOTES.md`, part 2): a one-second push carries the player
     past a board before the 1.2 s read, so the arrow rightly points back at it and each press turns her 150-180
     degrees. It proposed counting a board as read sooner, or stopping Zip at the board; that changes when a board
     counts as read, which needed my say. You have it: see part 1.
2. **The first minute's text.** Run 51: "Honestly a bit chaotic. Lots of text popping up and disappearing, people
   talking over each other, a hacker-y lab screen, and I wasn't totally sure if I'd caught the first word or not."
   Run 50: "suddenly you're in the town with loads of text flying around"; "there's a LOT of text everywhere, signs
   and speech bubbles and floating words all on top of each other".
3. **The Warden's scene.** Run 51: "during the long talky cutscene with the Warden I just sat there waiting."

Run 51's files: `/tmp/claude-0/ev/blind51/`; run 50's: `/tmp/claude-0/ev/blind50/`. The before build is frozen at
`/tmp/claude-0/ev/merge-x/out` (b-a1d1281f8af4).

Read first: `ENV4.md`, `TASK-P1X-NOTES.md`, `TASK-P1W-NOTES.md`, `TASK-P1G-NOTES.md`, `src/island.ts`,
`src/worlds/blossom-isle.ts`, `src/worlds/first-words-gate.ts`, `src/guide.ts`, `src/main.ts` (the arrow, `safeYaw`,
the follow camera), `tools/pathprobe.mjs`, `tools/arrowprobe.mjs`, `src/story.ts` and
`src/worlds/first-words-story.ts` (the first minute, the Warden's scene), `src/kit/overlay.ts` (how cards and bubbles
are placed and queued).

## What to build, in order (finish and verify each before the next)

### 1. The notes: always know how many, which, and where; never be sent back
- Measure first, on b-a1d1281f8af4 at both sizes: replay run 51's isle steps (and run 49's if its files are still
  there) with pathprobe, and write a scripted probe of the plain case (a player who presses "Turn toward the goal",
  pushes the stick forward for one second at a time and takes what is offered). Report: boards read per 10 actions,
  times the arrow pointed at a board the player had already been within reach of, turn-backs of more than 120
  degrees, actions from landing to holding two notes, and whether the count of notes and of unread ones was on
  screen at each step.
- A board is read when the player has been within reach with its text up for 0.5 s, or has pressed anything while
  within reach. Walking help toward a board (after "Turn toward the goal", or the stick held toward it within a few
  metres) eases Zip to a stop at the board, facing it, so a one-second push cannot carry him past. He can walk on at
  once by pushing again.
- The isle shows what there is to do without a map screen: a row of six small note marks in the objective's chip or
  beside it (read ones filled, the ones in the satchel marked), and each unread board's light shaft visible from
  anywhere on the isle's walkable ground at both sizes (measure: on screen or pointed to by an edge mark).
- The arrow goes to the nearest unread board along the walkable way and, once a board has been in reach, never
  returns to it. With every board read it goes to the Gate.
- Left and right while the camera is easing after a turn: the stick steers by the view the player sees. Find what
  made "left/right didn't go where I expected" in run 51's steps 95-110 and say what it was before fixing it.
- The lesson is untouched: which notes agree, the planted note, the Gate's lines and hint ladder, stars. Reading is
  still the player's act (the note's text is on screen for that half second); nothing picks notes for her.
- Report the same measures after, at both sizes, and the frames you looked at.

### 2. The first minute: one voice, one thing to read
- List every piece of text on screen in the first 60 seconds of a new game at both sizes, by time: what it is, how
  long it stays, what else is up at the same moment (frames every second). Count the moments with more than one
  thing to read and the moments with two speakers' text at once.
- Then: never two speakers' text at once; a line stays long enough to read (the project's reading-speed rule in
  `overlay.ts` or the voice timing, whichever exists: say which); world labels and sign text do not appear while a
  line is up unless the line is about them; and the first caught word is unmistakable (run 51 "wasn't totally sure
  if I'd caught the first word": a clear moment of sound, light and the word landing in the engine's slot).
- Cut or merge lines only where two say the same thing; list each. Zip's jokes stay, fewer and sharper. Changed or
  new lines go through `tools/voice-lines.mjs` as `unvoiced: true`; append to `public/voice/lines.json`, never
  regenerate it.
- Report the counts before and after and the list of lines moved, cut or merged.

### 3. The Warden's scene: something to do, or shorter
- Time the scene from the Eye's arrival to the player having control again, and list the stretches longer than 4 s
  with no input asked of the player (run 51's steps around the attack).
- Keep the story beats (he takes Mira, he cracks Zip's voice). Make the wait shorter or give the player the acts the
  scene already implies (hold the shield, reach for Mira, try to speak and hear it crack), using inputs the game has.
  No new mechanic. A player who does nothing still gets through.
- Report the scene's length and its longest stretch without input, before and after.

## Constraints
- Data over special cases: distances, times and thresholds are data beside the things they describe.
- Keep each file's line endings (most sources are CRLF; check before saving, write bytes back as found).
- `npm run -s check` 18/18 with teachcheck 0 failing; both flow tests at 0 failed (default 393x760; 844x390
  `--reading`). New behaviour gets a flow check. Do not weaken a check; if a count changes, say why.
- Another worker (P1-Z5) is editing `src/zip-rig.ts`, `src/zip/*` and Zip's materials: leave those files alone.
- One game instance of yours at a time, under `flock -n /tmp/claude-0/game.lock.1`; `pgrep` first. The other worker
  uses lock 2. Two cores: keep jobs short.
- If a constraint cannot be met, stop and report; do not work around it.

## Measure and report
- What is committed (branch head, frozen build id and path).
- Per part, the before and after numbers at both sizes, the frames you looked at by path.
- What is not verified, what is weak, and what you would change next.
