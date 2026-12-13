# Task P1-H2b: painted speech that can be read, a goal the player can find again, and the last cards of the first five minutes

## Why
Two blind testers played with the paint interface on (`?hud=world`), and both lost lines:
- Run 55: "The speech bubbles type out slowly and sometimes I only caught half a line before it moved on."
- Run 56: "the dialogue ribbons go by fast and I missed a few lines"; she wanted "slower dialogue".
- Run 55, after Mira is taken: "I did not know what get your voice back meant in practice".

The Astra agent then measured it on the RTX (its review, `docs/reviews/BELLWEATHER_ASTRA_HIGH_2026-12-13.md`,
sections BW-01h and BW-01i): counting animation callbacks in which a line was fully drawn and not leaving, Mira's
"Words are up" was full in 130 of 739 samples and first full 2.75 s after it began; the opening's "catch bloom"
thought was never full on the fast path and was cut off twice on the normal title path before a third attempt
completed. So a line spends most of its life arriving or leaving.

The rule this breaks is ours (`docs/IN-WORLD-INTERFACE.md`, rule 9 and "What this must not break"): "Readable always
wins over pretty"; "a line stays long enough to be read". Desmic's direction stands: "all things should feel as part
of the game where you never leave immersion"; the stroke of paint (treatment B) is the chosen language.

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/WORKFLOWS.md` sections 3, 4 and 9; `docs/IN-WORLD-INTERFACE.md`
(rules, the table, "Where it stands"); the Astra review's sections BW-01a to BW-01i and its BW-01 row under
"Assignable work"; `TASK-P1H2-NOTES.md`; `src/kit/air-letters.ts`, `src/hud-world.ts`,
`src/worlds/first-words-hud.ts`, `src/guide.ts` (the speech arbiter and the thought queue), `tools/hud-goals.mjs`,
`tools/hudmoments.mjs`, `tools/firstminute.mjs`, `tools/playserver.mjs`.

## Where things stand
Cloud main 141e650, build b-0f60646a07d7 (the Astra agent's BW-01 is in: stale and doubled prompts are gone, a tap on
Zip recalls the goal, a painted action is full within 160 ms, lettering keeps off passing faces). Gates on it: check
18/18; `node tools/hud-goals.mjs` passes; flow at 844x390 `--reading` 425 passed, 1 failed with the switch off and on
(P1-Y4's outlook-rail test, left as written: not yours to change). `air.paintState()` reports, per painted line, its
age, whether it is leaving and whether it is fully drawn.

What nobody has measured: for every spoken line and thought in the first five minutes, how long it is fully drawn
against how long a person needs to read it.

## What to build, in order; finish and measure each part before the next

### 1. Measure first: a reading table for the first five minutes
- Give `tools/firstminute.mjs` (or a sibling tool, registered in `tools/checks.json`) a mode that plays from the title
  to the end of the first flight with the switch on and writes, for every painted line (speech, thought, action,
  label): its words, the time from its first pixel to fully drawn, the time it stayed fully drawn, why it left
  (expired, next speaker, goal changed, player acted), and the time a reader needs.
- "Needs": 0.8 s plus 0.30 s a word (about 200 words a minute, slower than silent reading because the eye is also on
  the game). Put the two numbers in `src/worlds/first-words-hud.ts` as data; do not scatter them.
- Run it at 844x390 with voices on and with `&voices=0`. Report how many lines get less full time than they need,
  the worst ten, and the whole stretch's length in seconds. This is the "before".

### 2. Every line is fully drawn for at least the time it needs
- A line arrives quickly and then holds. Today a voiced line's reveal takes a share of the voice clip's length
  (`voicedShare`), so it finishes writing about when the speaker finishes talking and then leaves. Make the reveal
  short (the brush may still sweep, but the last word is inked within about a third of the reading time, and never
  later than 1.2 s), and keep the line up until both are true: its voice has ended and it has been full for its
  reading time.
- The next speaker waits for that (the arbiter already gives one speaker the floor; the floor now includes the
  reading time). Zip's thoughts and the goal thought follow the same rule. An action the player can press never waits.
- The player acting on what a line asked for may still dismiss it at once (the Astra agent's `air.dismiss`): do not
  undo that.
- Watch the pace: the stretch from the title to the first flight must not grow by more than 10% in seconds on the
  scripted path. If lines pile up, cut or shorten spoken lines in data and list every cut with its reason, rather
  than letting them queue. Voiced lines whose words change lose their clip (`docs/WORKFLOWS.md` section 8): prefer
  cutting a whole line to rewording one, and list every clip orphaned.
- Extend `tools/hud-goals.mjs` with cases for this (a long line stays its reading time; a second speaker waits; an
  action does not; a dismissed goal still goes at once).
- Target: no line in the reading table gets less than its needed time unless the player dismissed it; say how many
  still do and why.

### 3. The goal can always be found again
- The play server and `tools/firstminute.mjs` read the goal from the page's own elements, which are unseen with the
  switch on, so both blind runs logged "no goal shown" for every step. Make them report what is painted instead
  (`__vlHudWorld.census()` or `air.paintState()`), in both the per-step state and the report, so the next run can say
  for how many seconds a goal was readable.
- A lost player gets the goal back without knowing any gesture: when the goal has been off screen and the player has
  made no headway toward its beacon for a while (walking away from it, or standing, both count; the numbers are data),
  Zip's thought returns and the way's motes show, once per such spell. A tap on Zip keeps working as it does.
- Each goal thought in the first five minutes must name an act and a thing. "get your voice back" names neither:
  propose wording for it and for any other thought that fails the test, in the table in
  `src/worlds/first-words-hud.ts`. These are painted thoughts, not voiced lines.
- No banner, no chip, no card: rule 4 stands.

### 4. The last old pieces in the first five minutes, in the same paint (only after parts 1-3 pass)
- The loud callouts ("NEW MISFIRE!", "SIDE QUEST!", ranks): lettered across the sky in the world's display face, per
  the table in the interface document.
- The film's "Skip ›": a small mark of the lab's screen in a corner, like the pause mark, never a web button.
- The small yellow "shield" tag over the child in the attack: part of the thing it names, or gone.
- The satchel bar on the isle only if time remains; say if it is left.

## Not in this task
The engine tray and Zip's ring, the relay, Loom and Chime consoles, the journal and menus (stage three). The route
from the outlook to the bell garden and drag-to-look amounts (task P1-Y5). The attack's staging (BW-03). Voices: act
nothing, re-encode nothing. The outlook-rail test.

## Constraints
- The switch stays off by default; with it off nothing changes on screen (prove it: the switch-off flow tests and a
  frame comparison of two moments).
- Checks that must stay clean: `npm run -s check` 18 of 18; `node tools/hud-goals.mjs`; the flow test at 844x390
  `--reading` with the switch off and with `VL_EXTRA='&hud=world'`: no failure other than the outlook-rail test.
  Landscape only (Desmic, 14 Dec, after this brief was first written): no 393x760 runs; design for 844x390 and look
  at 740x360, 932x430 and desktop 1280x720.
- Do not weaken what any check asserts. List every check you touch and why.
- Files you may edit: `src/kit/air-letters.ts`, `src/hud-world.ts`, `src/worlds/first-words-hud.ts`, `src/guide.ts`
  (the arbiter's hold only), `src/style.css` (scoped to `.hud-world`), the story's data files under `src/worlds/` for
  cuts, the tools named above and `tools/checks.json`. A one-line hook elsewhere is allowed if unavoidable; list it.
- Kit code stays game-agnostic: reading-time numbers and thought wording come in as data.
- Keep each file's line endings.

## Measure and report
- The reading table before and after (lines short of their time; worst ten; the stretch's length), voices on and off.
- First minute, time with more than one thing to read: before and after (it was 5.0 s at 844x390).
- Sheets at 844x390, old interface | paint, for: Mira's "Words are up"; the first goal thought; the goal returning to
  a lost player at the outlook; a loud callout; the film with its skip mark. Plus one strip of a long line's life.
  Look at every frame.
- The cuts, the orphaned clips, the checks touched, the files changed.
- Say plainly what is not verified: a real GPU, a phone, a person's eye and ear.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
