# Task P1-H2: the in-world interface in paint, across the first five minutes, until it can be the default

## Why
Desmic played the three treatments on his PC on 12 Dec and chose: "best is say=b&zip=sculpt". Treatment B, a stroke
of paint, is the interface's language from now on. His direction stands: "all things should feel as part of the game
where you never leave immersion, also text cards read as card you would see on a website and not in game ... make it
so that we are living in game", and the game "should feel magical like being dreamed out using words"; "funny, fun,
immersive". The joystick is how you move; the phone held sideways (844x390) is designed for first; 393x760 must work.

Read first: `ENV4.md`; `docs/IN-WORLD-INTERFACE.md` (the rules and the table of every interface element and its
in-world form: this is your brief); `TASK-P1H1-NOTES.md` and the P1-H1 report's faults for B (below);
`src/kit/air-letters.ts`, `src/hud-world.ts`, `src/worlds/first-words-hud.ts`, `tools/hudmoments.mjs`;
`/tmp/claude-0/P1Y/first-minute-text.md` (every piece of text in the first minute, by time);
the sheets in `/tmp/claude-0/P1H1/sheets/`.

## Where things stand
`?hud=world&say=b` gives: speech as brush lettering on a stroke of the speaker's colour; Zip's thought as the goal;
words that offer themselves; no objective banner, place chip, Catch button, TAP label or brackets; a fading joystick;
a small pause mark. Still the old interface: cards with choices, the story cards, toasts, world labels and sign
insets, the star goals and star list, the satchel bar, tap prompts, the goal arrow's button, the engine tray, the
relay and Loom consoles, the Chime's panels, the journal, the menus. The flow tests do not run with the switch on.

## What to build, in order; finish and measure each before the next

### 1. B's own faults (from P1-H1)
- The line slid sideways between held frames (its placement re-chose a side). A line is placed once and holds still.
- A wide stroke "still reads a little like a highlighter-pen label". Make the stroke paint: a brush's uneven edge and
  load (thick where the brush lands, dragging thin), the speaker's colour varying inside it, a little of the scene
  showing through its dry parts, sized to the words and no wider. It belongs to the painted world of the bible (§2):
  look at how the game's own textures are painted.
- Its dry tail "looks like UI glitches in small crops". Fix or cut it.
- It covered the most screen (16.3-17.5% at 844x390, against 13.3-14.4% for today's interface). Bring a spoken
  line's cover to today's or less without dropping below an x-height of 10 px.
- Zip's goal thought must outrank world labels (it waited behind the isle's board label).
- Make `say=b` the only treatment the switch gives (keep A and C in the kit if that costs nothing; no need to
  maintain them).

### 2. Everything that is on screen in the first five minutes, in the same paint
Take the table in `docs/IN-WORLD-INTERFACE.md` row by row for what appears from the title to the end of the first
flight, and give each its in-world form in B's language, with data in `worlds/first-words-hud.ts`:
- choices in a line (Mira's game, the Gate): the choices are painted strokes by the speaker that the player touches;
- story cards and toasts: said by someone or shown by the thing itself; if nobody can say it, cut it and say so;
- world labels and sign text: lettered on the thing or in the air at it, in the world's display face, never a chip;
- tap prompts and the context action: the thing offers itself (as words already do); the first time, the thumb ghost;
- counts: on the things counted (the two skiff words as two lamps on the skiff's berth; stars as bells), per the table;
- the goal arrow's button: P1-Y3 added a trail of motes that shows the way (`kit/way-motes.ts`); with the switch on,
  a tap on Zip (or standing still) shows the trail and gives the gentle turn; no arrow button on screen;
- the attack's acts ("Push back", "Reach for Mira", "Call Mira"): painted on the thing they act on (the dome, Mira).
The engine tray, the relay and Loom consoles, the journal and the menus are NOT in this task (they are stage three);
with the switch on they keep working as they are.

### 3. The flow tests run with the switch on
Give `tools/flowcheck.mjs` helpers that work in both modes (touch the word itself; read the goal from
`__vlHudWorld.census()`; press a painted choice), without weakening what any check asserts: a check that asserted the
goal's text asserts the same text from the new source. Target: `--extra '&hud=world'` (or `VL_EXTRA`) at 393x760 and
at 844x390 `--reading` through the first flight with 0 failed, and the default runs unchanged at 0 failed.
List every check you had to touch and why.

### 4. Evidence
- `tools/hudmoments.mjs` extended to six moments (first word on offer; Mira's game with its choice; the attack with an
  act on offer; the skiff beat's first word; a misfire; arriving on the isle): now and B side by side at 844x390, and
  a 393x760 check sheet. Look at every sheet as a player would.
- Measures at 844x390 for each moment, now and B: things asking to be read at once; share of the screen covered;
  x-height; lowest contrast of the lettering against what is behind it; frame time in software GL.
- The first-minute tool (`tools/firstminute.mjs`) run in both modes: time with more than one thing to read.

## Constraints
- With the switch off nothing changes: default flows 0 failed at both sizes, `npm run -s check` 18/18.
- The switch stays off by default in this task. Say at the end what still stands between it and being the default.
- The lesson is untouched: every act is still the player's and still recorded.
- No cards, chips, pills or system font anywhere the switch reaches; one speaker at a time; readable first.
- Data over special cases. Keep each file's line endings.
- Another worker (P1-Y4) is in `src/main.ts` (the walk and the follow camera), `src/story.ts`, `src/island.ts` and
  `tools/flowcheck.mjs`. Keep your edits to those four small and at clearly separate places; do not touch
  `zip-rig.ts` or `zip/*`.
- One game job of yours at a time under the lock file named in your launch message; two cores; `uptime` before a job.
  The machine restarts several times a day: short jobs, notes current, commit often.
- If a constraint cannot be met, or a tool or permission refuses something, stop and report it. Do not work around it.

## Report
What is committed (branch head, frozen build id and path); the sheets by path first; the measures in one table; the
flow results in both modes at both sizes; every check touched and why; what is still the old interface; what stands
between the switch and the default; not verified (a real GPU, a phone, a person's eye).
