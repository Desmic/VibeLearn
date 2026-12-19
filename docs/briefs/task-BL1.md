# Task BL1: the first level's words, re-told (phase 1: the line sheet)

Writing brief, 19 December 2026. Written by Claude (the supervising session) for a writing worker. Phase 1 changes
no game file: it produces a sheet of old line → new line for the supervisor to edit. Phase 2 (applying it, with
checks) is a separate go-ahead.

## Why
Desmic, 19 Dec: "I don't want any inconsistencies" and "Based on what I have told you so far, can you make things
consistent?" The pages now agree; the built level still tells the old story. `docs/CONSISTENCY-AUDIT-20261219.md`
part 4 lists what must change; items 4 to 11 and 14 are words.

## Read first
1. `docs/THE-STORY.md` (all; it is the authority for this task).
2. `docs/CONSISTENCY-AUDIT-20261219.md` part 4, then both sweeps in `docs/audit-20261219/` (they give file and line
   for most of what you need).
3. `docs/WORLD-BIBLE.md` section 4 (Zip, Mira, the Warden, Pim and Gus, the Gate, the six townsfolk) and section 1.
4. `docs/STORY-V14-SCRIPT.md` "Voices" and "Rules" (how each character talks; those rules stand), and
   `docs/WORKFLOWS.md` section 8 (voiced lines).
5. The data: everything in `experiments/bellweather-arcade/src/worlds/` that the city level plays (start from
   `first-words-story.ts`, `bellweather-lines.ts`, `first-words-lab.ts`, `first-words-voice.ts`,
   `first-words-opening.ts`, `first-words-marks.ts`, `first-words-stations.ts`, `first-words-rules.ts`,
   `first-words-gate.ts`, `first-words-limits.ts`, `first-words-misfires.ts`, `first-words-loud.ts`,
   `first-words-peal.ts`, `first-words-rare.ts`, `first-words-dream-words.ts`), `src/title.ts` (the lab's status
   lines), `src/city/festival.ts`, `src/city/word-duel.ts`, and `src/story.ts` / `src/guide.ts` for goal lines and
   prompts. Find out which of these the first level actually shows (URL `level=city`; see how `story.ts` branches
   on it) and say so per line.

## What to produce
`docs/FIRST-LEVEL-LINES-20261219.md` (CRLF): a table per file, one row per player-visible string that disagrees
with THE-STORY, with: file and line; who says it or where it is printed; whether the first level (city) shows it;
the old text exactly; the new text; whether it is voiced today (a clip exists for the exact old text: check
`first-words-voice.ts` and `public/voice/` / `clips.json` as built into `public/`); and which audit item it
answers. Then a short list of strings you looked at and left alone, with the reason.

What the new lines must do:
- **No courier, no resident.** Zip is newly made, dropped in by the World Governance System; the town calls a
  newcomer an *arrival*. Greetings are a welcome. Mira's word game is the custom for welcoming an arrival. The
  berth plates become `ARRIVAL 15` / `ARRIVAL 14 · VACANT` and must still work as the clue that there was one
  before him. Nobody says "the World Governance System" aloud more than once; the town would just say "they made
  you" or name it lightly. Internal ids (`hero-courier`, `zip-courier.ts`, URL params) are not player-visible:
  list them once and leave them.
- **The lab.** Two researchers. They kept the Warden on purpose, as the one v15 is measured against. The anomaly
  flags count what v15 does that v14 never did, and they do not yet know if that is good. Keep Pim and Gus funny
  and deadpan. No line may say the Warden is archived or that the lab does not know he runs. The closing thought
  "Do I tell them?" is replaced by nothing yet: mark it "open: the new closing question is whether Zip lets them
  archive the Warden once he surpasses him; not for this pass" and leave the old line in place.
- **No errand, no trade, no outward problem.** The letter is Mira's page (this year's first line, which she let the
  wind have). No delivery, postmark, satchel, price, coin, "working again". A fallen bridge or a cancelled ferry
  becomes a choice someone made (unsaid by its maker; a quiet path today), never a breakdown. The relay is not a
  radio: the Warden is jamming what lets minds reach each other. "Guards" holding Mira become the Warden's Blank.
- **No servants.** A bell that plays one tune is an instrument. "Other bots don't" goes.
- **Goals are what Zip is after,** not chores: reword goal lines and prompts that read as errands or self-repair
  where a better wording exists without changing what the player does.
- **Terms.** A line that names a technical term before the lab has named it ("Greedy decoding…", "LOW
  PERPLEXITY!", "Am I… a language model?", the "How real AI differs" choice) gets a row marked "move to the lab's
  monitor after the Name step: structural, not for this pass", with no new text.
- **Voice.** Zip: dry, warm, funny, one joke per beat, never explains the lesson, never says he is v15. The Warden:
  calm, polite, tired, never gloats; he is tempting because his offer sounds like kindness. Mira: quick, teasing,
  brave. Keep every line as short as the one it replaces or shorter. Keep the game's fixed vocabulary in mind:
  do not change any word the puzzles, the next-word model's corpus or the checks depend on (sentences the player
  completes, sign texts that are puzzle evidence, corpus files). If a line is puzzle evidence, mark it "evidence:
  wording constrained" and propose only a change that keeps the evidence.
- Change as little as makes the line true. A line that is already fine stays.

## Rules
- Phase 1 writes only `docs/FIRST-LEVEL-LINES-20261219.md`. No edits to any other file, no git commands, no builds,
  no game runs, no browser, no subagents.
- Quote old text exactly (it is the key the voice clips are stored under).
- Save as you go.

## Final report (to the supervisor)
Ten lines at most: rows per file, how many are voiced today, how many are puzzle evidence, the five lines you are
least sure of, and what you did not read.


---

# Phase 2: apply the sheet (go-ahead given by the supervisor, 19 December)

The sheet `docs/FIRST-LEVEL-LINES-20261219.md` has been read and edited by the supervisor (see "Supervisor's edits"
at its top). Apply it to the game.

## What to change
- Every row with new text, **except** rows marked structural, open or deferred (S12 to S14, C9, P5, P6, P8, P9, D1,
  D2, V1, V2). Use the sheet's new text exactly as it now stands (re-read it: S10, S11, S15, S16 and C2 changed).
- With each "evidence: wording constrained" row, change the checks, probes and regexes the row names in the same
  edit (`tools/city-check.mjs`, `tools/flowcheck.mjs`, `tools/hudmoments.mjs`, `tools/hud-goals.mjs`,
  `first-words-hud.ts`), so the tools read the new words.
- Voice directions keyed by a changed line (V3, V4, V5): re-key to the new text, direction as the sheet says.
- Do not rename internal ids, files, URL parameters or asset names. Do not restyle any model.
- If applying a corpus row (G9, G10, G11, N2, N3) makes any check or probe fail and you cannot make it pass without
  changing what the player has to do, **revert that row**, leave the old text, and say so. Do not weaken a check.

## How
- Work in `E:\Projects\VibeLearn\experiments\bellweather-arcade`. Keep every file's line endings exactly (most are
  CRLF: check before writing and verify after; never let an editor convert a file).
- Before changing anything: `npx tsc --noEmit`, then `bash tools/build.sh`, then `PYTHONUTF8=1 python
  tools/fiximports.py`, then `npm run -s check` (expect "18 run, 18 passed"; 4 expected ✗ lines inside it), then
  `node tools/kittest.mjs` (0 failures). Record the results. If the baseline is not clean, stop and report.
- After the changes: the same five again, then `node tools/voice-lines.mjs` (list which lines now have no clip),
  then `node tools/flowcheck.mjs --input touch` (must be 0 failed; it takes ten minutes or more; run it in the
  foreground with a long timeout, or in the background and poll its log). Only one game or browser instance at a
  time: check that no other flowcheck or game browser is running before you start one, and leave none running.
  Never close a Chrome you did not start.
- If the flowcheck fails, find out whether the failure is from your change (compare the failing step with the rows
  you applied) before touching anything else. If you cannot make it pass, say exactly which step fails and why.
- Keep notes in `experiments/bellweather-arcade/TASK-BL1-NOTES.md` (done, next, measurements) as you go.

## Rules
- No git commands that change anything (no add, commit, checkout, stash, reset). `git diff` and `git status` are
  fine. The supervisor reviews the diff and commits.
- Do not run `node tools/voice.mjs` (it spends a daily quota); do not publish, deploy or download anything; no
  subagents.
- Do not touch files outside `experiments/bellweather-arcade/src/`, `experiments/bellweather-arcade/tools/` and
  your notes file.

## Final report (to the supervisor)
Twelve lines at most: rows applied, rows reverted and why, baseline and after results of each check, the flowcheck
result, the list of lines now without a clip (count and speakers), and anything you saw in the code that the sheet
missed.
