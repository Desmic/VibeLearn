# Task P0-C: the cheap wins in words, plates and callouts (worktree /tmp/claude-0/wt-p0c, branch p0c)

Read `/tmp/claude-0/briefs/ENV4.md` first, then `docs/review-20261210/D.md` in full (story and dialogue: its findings 2,
3, 4, 5 and its "Quick wins" list carry the exact lines and file:line references), then the "Quick wins" sections of
`A.md` (art) and `B.md` (gameplay), and `C.md` finding 4 plus its fact table (which cards and lines mislead).

## Why
The review's verdict on the story as built is 4/10, and many of its fixes are text and data. Desmic's own beats were
weakened: the simulation line is a wink instead of the smart question, the title joke is not the one he remembers, and
"Am I… a language model?" is locked behind a perfect score. Decided by Desmic on 10 Dec: people will become adult,
Arcane-like "with our twist"; the world should feel like art. Decided by the supervisor (delegated): the title joke
becomes "evilmaxxing"; the straw hats go; telling the lab costs Zip something.

This is NOT the v14 story pass (the attack rewrite, clues, cut-ins): that is rebuilt later, after the code is split.
Do only what is listed.

## Build, in order (finish, verify and commit each before the next)
1. **Title chats** (`src/title.ts`): chat 0 becomes the "evilmaxxing" exchange with "It scored ninety-nine on helpful."
   as review D writes it; apply D's other title edits (cuts listed in its quick win 1).
2. **The first minute:** the simulation line becomes a real question after the first word comes true
   ("I said “bloom”. It bloomed." / "…Is this a simulation?"), as D quick win 2 and finding 5 specify. Move
   "Am I… a language model?" out from behind the Full Peal score to where D says.
3. **The Warden's lines:** rewrite every Warden line with D's table in finding 2 (tired, polite, almost kind; "little
   courier" kept in at most one line); change his voice direction in the voice cast data from "villain… quietly
   amused" to D's direction. Move the three Warden whispers that live in code into the story data so
   `tools/voice-lines.mjs` lists them.
4. **Zip's lines:** cut the filler lines D lists in finding 3 (about 25; keep every line in D's "lands" ledger), remove
   "Guess I'll have to save her now." from the attack, fix the "Very X" tic (keep at most two), replace the "Sups"
   lines and the "Huge… biggest ever" cadence as D's quick win 8 and finding 10 say.
5. **The ending's last thought:** replace "Keep talking? Easy. That's my whole personality." with D's line
   ("If I tell them he's here, they'll look in here. At me."). Do not add "Hello, fifteen." or any cut-in: that needs
   the story pass.
6. **Ranks and combos renamed** with D's finding 10 names (AI-native: from "Stochastic Parrot" up to
   "AGI (announced twice)"), in the loud-progress data only.
7. **Facts that mislead** (review C finding 4 and its fact table): rewrite the three cards and the two in-world lines C
   names, using C's rewrites, so no card presents an app's truncation as a property of the model or implies a system
   prompt is safe. Do NOT redesign the knots.
8. **One verb, one plate.** The catch verb is named the same in the goal line and on the button (pick "Catch"); the
   stale "SUNWARD CONSERVATORY" place plate (`src/main.ts:142-145`) shows the real place name or nothing; the brand
   plate shows on the title and pause only (`style.css`, `src/main.ts`).
9. **Callouts in phone landscape.** At 844x390 all three rank callouts and the SIDE QUEST combo are dropped because no
   free place exists (flow test: `/tmp/claude-0/ev/flow-844/report.md`). Reserve a place for them in landscape so they
   always show, clear of Zip and of prompts; measure with the flow test at `--viewport 844x390` before and after.
10. **Three art quick wins from review A:** drop the conical straw hat from the townsfolk pool (`src/kit/body-kit.ts`
    near line 98); move the chatting pair apart so their hands do not pass through each other (A's quick win 2); remove
    the dark box and brackets behind the floating words, keeping the glow edge (`src/kit/holo.ts:65-74`).

## Constraints
- Every changed or new voiced line: list it in your report (speaker, old text, new text) so the supervisor can re-voice
  it; a changed line must not keep playing its old clip (find how the voice kit keys clips and make a changed line fall
  silent until re-voiced). Update flow-test expectations that quote changed lines.
- Files you own: `src/title.ts`, `src/worlds/*story*`, `*opening*`, `*voice*`, `*loud*`, `*misfires*`, the stop data
  for item 7's lines, `src/guide.ts` and `src/loud.ts` for item 9 (task P0-A is exposing drop reasons in `src/loud.ts`:
  keep your change to placement and report it for the merge), `style.css`, the lines named in `src/main.ts`,
  `src/kit/body-kit.ts`, `src/worlds/bellweather-folk.ts`, `src/kit/holo.ts`. Do not touch `tools/checks.json`,
  `package.json`, `src/painted.ts` or the bench.
- Your lock: `/tmp/claude-0/game.lock.2`.
- Final checks: tsc clean; kittest 0; laddercheck 0; `node tools/storycheck.mjs --root out`; flow test at the default
  size and at 844x390 with no new failures against the baselines (and the four callout failures at 844x390 fixed).
  Contact sheets of the title, the first minute, the ending line, a rank callout in landscape, the townsfolk without
  hats, the chatting pair and a floating word: look at them.
