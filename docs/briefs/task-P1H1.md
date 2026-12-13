# Task P1-H1: the in-world interface, first stage: three treatments of two moments, as real frames

## Why
Desmic, 12 Dec: "what bothers me the most is HUD and text or info on screen, it is way too intrusive, also not
appealing, all things should feel as part of the game where you never leave immersion, also text cards read as card
you would see on a website and not in game, rework on that, make it so that we are living in game." And: the game
"should feel magical like being dreamed out using words"; "funny, fun, immersive".

Read `docs/IN-WORLD-INTERFACE.md` first: its rules and its table are your brief. This task is its first stage, and it
stops at a choice: Desmic picks a treatment from real frames before anything is converted wholesale.

Also read: `ENV4.md`, `docs/WORLD-BIBLE.md` §1, §2 ("the only teal in the world is live speech"; the palette; "feels
like art" as rules), `src/guide.ts`, `src/kit/overlay.ts`, `src/style.css`, `src/echo.ts` (how the catchable words
are drawn in the world: the same material is available to you), `src/story.ts`, `src/main.ts` (the joystick),
`/tmp/claude-0/P1Y/first-minute-text.md` if it exists yet (another worker's list of every piece of text in the first
minute), and the four screens in `/tmp/claude-0/hud-now.jpg`.

The joystick stays the primary way to move. The phone held sideways (844x390) is the default: design and judge there
first; 393x760 must still work.

## What to build

### 1. A switch and two moments
- `?hud=world` turns the in-world interface on; with it off the game is exactly as now (the default, and what the flow
  tests run). `&say=a|b|c` picks a treatment while there is more than one.
- Two moments, reachable by a script at both sizes with a fixed clock:
  - **M1, the skiff beat's first word on offer** (screen 1 of `hud-now.jpg`): a townsperson speaks ("That Eye took
    Mira! Right off the outlook."), the goal is "Find the skiff's words", the place is the inner courtyard, two words
    stand on offer with a "Catch" button, a sign's text is in view.
  - **M2, arriving on Blossom Isle** (screen 4): Mira speaks a three-line line, a new goal arrives, boards stand
    around.

### 2. Three treatments of speech, each complete enough to judge
For each: the line arrives with the voice (word by word or phrase by phrase), holds for the reading time, and leaves;
it is anchored to the speaker in the world, stays whole on screen, never covers the speaker's face or the thing Zip is
about to touch, and stays readable over any background.
- **A. Said in light.** The words hang in the air beside the speaker as the world's own lettering of light, in the
  speaker's colour (teal is live speech; each lead has a tint), with a soft glow and a thin dark edge for contrast.
  No backing shape at all. They drift a little and thin out to motes when done.
- **B. A stroke of paint.** A brush stroke of the speaker's colour sweeps out from them and the words are lettered
  on it in the dark ink of the world's linework; the stroke dries and flakes away when done. The stroke is the
  backing: it is paint, with a brush's edge, never a rounded rectangle.
- **C. Strung words.** The line is made of the same word-objects the player catches: small solid words strung on a
  thread of light from the speaker's mouth, bobbing in the air like the kites' lines, which the wind takes when done.
- Letterforms: not a system font. Try at least three open-licence faces from npm (`@fontsource/...`, OFL) that suit an
  adult, painted world, one of them a lettered or brush face and one a warm serif; subset to the characters used;
  budget 60 KB per face in woff2. Show the same line in each and pick one per treatment, saying why.
- Whether the lettering is drawn by the page over the canvas or inside the canvas is yours to decide from a measure
  (frame time in the follow view with a line up, and how it looks under the painted post chain). Say which and why.

### 3. The rest of the always-on layer, once, shared by the three treatments
- **Zip's thought carries the goal.** On a new goal, and when the player has stood still for a few seconds, Zip
  letters a short thought in the air by his head ("the skiff needs two words"), small, in his own teal; it is not on
  screen otherwise. The objective banner is not drawn with the switch on.
- **Things offer themselves.** A word in reach brightens, rings and leans to Zip; the player touches the word. No
  "Catch" button, no TAP label, no brackets. The first time, a ghost of a thumb taps it once.
- **The place names itself.** No place chip: on arrival the camera's first second favours the place's own sign or
  arch if there is one in view; if there is none, nothing is shown (list the places that have no sign).
- **The joystick fades**: not drawn when no thumb is down, after it has been used once.
- Pause stays, small, as a mark that belongs to the lab's screen (the title's console look), in the corner.
- One thing to read at a time: while someone speaks, Zip's thought waits; world signs' text is not enlarged or
  inset while a line is up.

### 4. Evidence, then stop
- For M1 and M2 at 844x390 (and one check sheet at 393x760): the same frame as now, A, B and C, side by side; and for
  each treatment a strip of six frames across one line's life (arrives, half said, held, leaving, gone).
- Measures for each treatment at 844x390: the lettering's x-height in pixels; contrast of the lettering against what
  is behind it, sampled at ten points (lowest value); the share of the screen covered by interface, now and with the
  switch on; things asking to be read at once, now and with the switch on; frame time in software GL with a line up,
  now and with the switch on.
- Say which treatment you would choose and what is wrong with each.
- Then stop and report. Do not convert the rest of the game: Desmic chooses first.

## Constraints
- With the switch off, nothing changes: the default flow tests at both sizes stay at 0 failed and `npm run -s check`
  stays 18/18. The flow tests need not pass with the switch on yet; say what breaks with it on.
- The lesson is untouched: every act the player makes is still hers and still recorded.
- Rules 1, 2, 3, 5 and 9 of the interface document are not negotiable in the treatments: no cards, chips, pills or
  system font; one speaker at a time; readable first.
- Data over special cases: each speaker's colour, the reading time, sizes and distances are data.
- Keep each file's line endings (most sources are CRLF; `src/main.ts` is LF). New text files CRLF.
- Other workers are active: P1-Y in `src/island.ts`, the goal arrow and the isle's boards; P1-Z5 in `src/zip-rig.ts`
  and `src/zip/*`. Do not edit those. If you need a hook in one of them, write it down for the supervisor.
- One game instance of yours at a time under a lock file the supervisor names in your launch message; two cores.
- If a constraint cannot be met, stop and report; do not work around it.

## Report
What is committed (branch head, frozen build id and path); the sheets and strips by path; the measures in one table;
the faces tried and chosen with their sizes and licences; drawn by the page or in the canvas, and why; your choice and
each treatment's faults; what breaks with the switch on; what is not verified (a real phone, a real GPU, a person's
eye); what stage two should know.
