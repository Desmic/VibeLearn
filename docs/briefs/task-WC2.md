# Task WC2: someone Zip can feel and cannot fix, and the Warden as painting 41 shows him

20 December 2026. Written by Claude (supervisor). For one Opus worker. Starts only when the supervisor says worker
ZC1's part 2 is committed (one worker edits the game at a time). City level only (`level=city`).

## Why

- Desmic, 19 December: "the zip is dropped in for humanity. Helping humanity" with its inner questions; two things
  were added to him, **empathy** "to feel other people's emotions" and compassion. And: "The gameplay should be fun,
  or else we fail." Accepted by him the same day: "Zip's close-up empathy shows the quiet weight each person carries."
- A reviewer with no knowledge of the project read the story and play pages on 20 December
  (`docs/reviews/IDEAS-REVIEW-FRESH-EYES-20261220.md`). Its two sharpest findings: **the player cannot do what the
  story says Zip is for** (every verb is about the limits of speech; nothing the player does changes a person), and
  **Zip's help looks the same on screen as the Warden's harm** (both make faces ease).
- Desmic, 20 December, correcting the supervisor's first answer to that: "you cannot really change a person unless
  you change yourself ... All the change that you do will be superficial". So the likeness is kept and used: what Zip
  does for people is outward and does not last, like the Warden's, until Zip himself changes.
- Worker WC1 built the Warden's first case (committed 5714932) and designed three street encounters without building
  them (`experiments/bellweather-arcade/TASK-WC1-NOTES.md`, part 3). The supervisor's read of its pictures: the scene
  plays, but it is far from painting 41. The Warden is a small dark ship in a corner, the faces are too small to
  read, and there are no threads of light.

## Read first

`docs/START-HERE.md`, the Now block of `docs/STATE.md`, `docs/THE-STORY.md` (sections 3, 4, 6 and 7),
`docs/PLAY-FIRST.md`, `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md` (the three encounters),
`docs/IN-WORLD-INTERFACE.md`, `TASK-WC1-NOTES.md`, `TASK-GC1-NOTES.md`, the review named above, and paintings 40 and
41 with their notes in `experiments/bellweather-arcade/authoring/concepts/out/`. Say in your report what you did not
read.

## What to build, in this order. Finish and verify each part before the next.

### 1. One person Zip can feel and cannot fix (the bench friends), playable before the Warden comes

Read `docs/THE-STORY.md` section 0 first: "you cannot really change a person unless you change yourself." Build the
first of WC1's three designed encounters, the two friends at the bench, as a thing the player does in the first five
minutes, optional and unannounced (no goal line, no count, no card):

- **Close, he feels them.** When Zip stands near one of the two and faces them, thin threads of light run from his
  chest to that person, the world's sound drops a little, and for a breath their look shows what is under the
  smile (the face rig has 'lost' and 'eased' from WC1; add what is missing as data). Walking away ends it. This is
  his empathy as a way of looking, never a duty and never scored. It is the centre of this task: Desmic, 20 December,
  "It's about Zip experiencing the world around it. Through empathy and compassion." Make the looking itself
  beautiful and worth doing for its own sake; each of the eleven people in the court can be looked at this way,
  each with their own look under the smile (data, per person), even though only the bench pair answer a word.
- **A word reaches them, outwardly.** Anything the player has Zip say there goes to that person, and it is fun: one
  friend cannot find the word for the other; whatever Zip says, the friend takes it up; a thing he makes for them
  is admired, worn, eaten, laughed at. An unlikely word (by the engine's own odds, `src/kit/ngram.ts`; no list of
  right answers) gets a bigger, funnier reaction than a likely one.
- **And nothing in them changes.** When the laugh has passed, the look under the smile is back and the thread is
  exactly as it was, every time, whatever was said or made. No message, no fail state, no hint that there is a
  right word: the player notices or does not. Keep a per-person value for "changed" in the data and let nothing in
  this level set it; later story beats will, when Zip himself has changed.
- **The Warden does the same thing completely.** Under him the threads lift away from people to him, colour drains,
  the glyph at the collarbone turns white and they go still. It should read as the far end of what Zip was just
  doing at the bench, not as its opposite. If the bench pair are still there when he comes, they are among the
  last to go still.

### 2. The Warden's first case, staged as painting 41

Keep WC1's beats, lines and timing data. Change what is seen:

- **The Warden himself**: the tall narrow white figure of painting 41 hanging over the court (nearly three metres,
  cold satin white, a calm mask, thin straight red lines, long open hands, the vast pale ring of lenses rising
  behind him), built in code or from parts already in the repo. No generated or downloaded models.
- **The threads**: soft gold and rose threads lifting from the crowd's mouths and chests toward him; the glyphs
  turning white one by one; kites hanging still; colour draining from the court's edges toward grey while Zip, Mira
  and her dome keep theirs.
- **The camera**: low, behind the crowd, looking up; then faces close enough to read the easing; Mira stepping
  across Zip. People by pursuit are GC1's (`src/worlds/first-words-pursuits.ts`); use them as they stand.

### 3. If time remains

The second encounter (the perfect loaf), on the same rule. The child's question stays designed only.

## Constraints

- Rules, lines, looks and timings are data in `src/worlds/`; reusable drawing is kit code in `src/kit/`; kitcheck
  must pass. Do not reword any existing voiced line (rewording silences its clip). New lines: few, short, listed in
  your report; they will be silent until a voice session.
- Nothing scores goodness; no reward for reaching a person; no HUD element, card or button list. Speech and prompts
  live in the world.
- The default game and every existing beat work as before. Accepted baseline at 844x390 touch,
  `VL_RTX_OFFLINE=1`: tsc clean; `npm run -s check` 18 run, 18 passed (4 expected ✗); kittest 0 failures; full
  flowcheck 435 passed, 2 failed (both `sayings`, old). Add flowcheck segments for the encounter and keep `case` and
  `gate-ask` passing.
- High is the showcase and must not get slower or worse; Medium and Low are High drawn cheaper. Measure the court's
  views before and after (`tools/courtviews.mjs`, `nvidia-smi` first); if High rises by more than 1 ms a frame, stop
  and report.
- Landscape only (844x390, 1280x720, 1920x1080). Runs muted, one game or browser instance at a time, none left
  running, never close a Chrome you did not start.
- Keep every file's line endings. No new dependencies. No git commands that change anything, no publish, download,
  voice generation or subagents. Deleting is not permitted on this PC. If a constraint cannot be met, stop and
  report; do not work around it.

## Measure and report

- Before and after: tsc, build, fiximports, check, kittest, full flowcheck, the court views' frame cost per tier.
- Pictures on the RTX at 844x390 and 1920x1080 into `experiments/bellweather-arcade/quality/wc2/`: the threads to
  one friend, the look under the smile, the look returning after the laugh, and the Warden scene from the same camera places as
  `quality/wc1/case-844/`, each beside painting 40 or 41. Say plainly where the game falls short of the paintings.
- A true-speed recording of the encounter and of the case (for a motion review) into `quality/wc2/video/`.
- Notes in `experiments/bellweather-arcade/TASK-WC2-NOTES.md`. Final report, fifteen lines at most: what is built,
  numbers before → after, what the pictures show, what is not verified (motion, sound, a person playing), and
  whether a first-time player would notice, without being told, that nothing Zip does to the two friends lasts.
