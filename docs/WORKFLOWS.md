# Workflows: how work moves through this project

Last checked: 23 December 2026 for where work happens, how it lands and what is pushed (sections 2 and 5, steps 3 and 4
of section 3, and what section 11 says about pushing and picking up); the rest 14 December 2026, except where a later date stands beside it. `docs/START-HERE.md` says what the project is, how Desmic wants work done and what
never to do. This page is the step lists: follow them and your work arrives the same way everyone else's does. If a
step here is wrong, fix this page in the same change.

## 1. Find out where things stand (5 minutes)

1. The **"Now"** block at the top of `docs/STATE.md`: what is on Desmic's PC, which build, which checks, what is
   waiting on him, what is next and in what order.
2. The newest entries of `docs/DECISIONS-20261210.md` (at the end of the file): his words and what was decided.
3. The last two runs at the end of `experiments/bellweather-arcade/tools/AI-PLAYTEST.md`: what testers said.
4. Always: `docs/STORY-AND-WORLD.md` (the story and the world as one, from Desmic's own words; newer than every older story page), then `docs/THE-STORY.md` for detail and `docs/YEAR-4000.md` sections 1 and 3. Then for your task's area: `docs/WORLD-BIBLE.md` (world, cast, Zip; its dated notes first), `docs/IN-WORLD-INTERFACE.md` (everything on
   screen), `docs/DUEL-OF-WORDS.md` (boss fights), `docs/LIVE-SPEECH-ENGINE-FEASIBILITY.md` (live voices).

## 2. Where the work lives

| Place | What it is | Lasts? |
|---|---|---|
| `E:\Projects\VibeLearn` on Desmic's PC | The repository, and the one checkout all work happens in. `main` is the truth. The supervisor pushes each reviewed landing to `main` and `dev` (Desmic, 23 Dec: "push at each landing"). Workers never commit or push. Publishing (the hosted demo, the artifact) still waits for his word. | Yes |
| `E:\Projects\VibeLearn\_scratch_review\` | Each task's one build copy (`<task>\game-a`), listening pages, GPU screenshots. Not in git. | Yes |
| `E:\Projects\VibeLearn\assets\third-party\` | Raw downloads and tools that are not ours (model packs, the voice model and its Python). Git-ignored. | Yes |
| The claude.ai Project "VibeLearn" | Copies of the documents Desmic reads away from the PC (`claude/world-bible.md`, `claude/in-world-interface.md`, `claude/duel-of-words.md`, …). | Yes |

Many workers at once: each brief names the files it owns, every changed line is marked `(task ID)`, each worker builds
into one fixed copy under `_scratch_review/<task>/`, two windows may look at once, memory is the ceiling. The shared
rules are `docs/briefs/SWARM-20261223.md`. The C: drive on the PC is nearly full: write nothing there.

**Historical (until 20 December 2026): the cloud copy.** Work used to be edited, built and tested in a cloud copy and
carried to the PC. Replaced by the one checkout above.

| Place | What it was | Lasted? |
|---|---|---|
| The cloud copy, `/tmp/claude-0/repo` | Where a cloud session edits, builds and tests; a mirror of the PC's `main` plus work not yet ported. | Files survive restarts; running jobs do not |
| `/tmp/claude-0/wt-<branch>` | One git worktree per worker (branch named after the task), `node_modules` symlinked. | Same |
| `/tmp/claude-0/<TASK>/` | A task's evidence: frames, sheets, logs, frozen builds. Not in git. | Same; do not rely on it |

A session that starts without the cloud copy rebuilds it from the PC (stage a `git archive` of `main`), never from
memory.

## 3. A task, start to finish

1. **Cause.** A task starts from Desmic's words or from what testers said (a complaint in two or more runs is the next
   task). Quote the cause in the brief.
2. **Brief.** Write it as a file in `docs/briefs/` from `TEMPLATE.md` (why, what to build in order, constraints,
   what to measure, evidence wanted, "stop and report if a constraint cannot be met"). Name tasks `P<phase>-<letter><n>`
   (P1-H2 is the second interface task of phase 1); a follow-up keeps the letter.
3. **Worker.** One Opus worker per feature, in the one checkout on the PC, launched with a short prompt: role, the
   brief's path, `docs/briefs/ENVIRONMENT.md`, the shared rules (`docs/briefs/SWARM-20261223.md`), the report shape. The
   brief names the files the worker owns, and every line it changes is marked `(task ID)`. Sonnet for mechanical jobs.
   Fable only through Desmic.
4. **While it runs** the supervisor does not touch the worker's files. Two windows may look at the game at once, one
   alone for anything timed; each game run holds a lock (`docs/briefs/ENVIRONMENT.md`, "The game lock on the PC");
   memory is the ceiling, not the processor. (Historical, until 20 Dec: each worker had its own
   worktree and branch of the cloud copy, whose two cores allowed at most two game-running workers and one test run at
   once, queued on three lock files; work that started no browser ran beside them freely.)
5. **Notes.** The worker keeps `TASK-<X>-NOTES.md` in the game folder (done, next, measurements, commits). If the file
   exists when a worker starts, a previous worker was interrupted: audit, then continue. Resume a stopped worker; do
   not start its task again. **A new task gets an id nobody has used** (look for `TASK-<X>-NOTES.md` and `docs/briefs/task-<X>.md` first): on 25 Dec a second job named LN1 wrote over the first LN1's notes.
6. **Review.** Read the report, then look at the frames yourself. Guesses about causes are often wrong: ask for the
   measure (three of the supervisor's guesses on 12 Dec were corrected by a worker's probe).
7. **Merge** the branch into the cloud `main` (`git merge --no-ff`), build, and run the gates (section 4) on the merged
   build, not on the worker's.
8. **Port** to the PC and commit there (section 5). Look on the RTX if the change is about look, motion or frame time
   (section 6).
9. **Write it down** (section 9): `STATE.md`, the daily log, the decisions file if a decision was made, the play-test
   log if a run happened, the design document the change belongs to.
10. **Blind run** on the change (section 7), log it, and take the next task from what it finds.
11. **Tell Desmic**: what is on his PC and what is not, numbers as before -> after, testers' own words, what is weak,
    what is not verified, and any question that is his.

## 4. Gates: what "passes" means

Run from `experiments/bellweather-arcade` on a built `out/` (`bash tools/build.sh`; the build id is in `out/build.json`).

**20 December 2026: build, don't test; and the old game is no longer kept alive.** Desmic: "one criticism about our workflows here is we spend too much time on testing things. Rather than building it. And also, we were simultaneously maintaining an old version of a game and building the new story, the new reference picture, the new world. So that wastes our time, token, and energy." And of the
flow test playing the old game on his screen: "why are we running? ... It doesn't make sense." And: "focus your
energy and also the sub agent's energy more into building the game the story, the world we're trying, and the
gameplay that we are trying to show. Right now." The rules below are Claude's, written on those words, and they
replace the table that follows until a new first level exists.

- **The old game is frozen, not maintained.** The game as it stood (the courier story, the isles, the old Zip, the
  old first level) is kept at the git tag `old-game-20261220` and nowhere else. No task keeps it working, hides new
  work behind a switch to protect it, or runs its tests. New work is the game: it becomes the default as it lands,
  and what it breaks in the old story stays broken.
- **Keep, reuse, discard** (Desmic, the same call): "I think the world graphics or world design wise, we can keep many of the things like clouds and the lighting we have made." "we need to keep the things that we can keep, and discard the things that doesn't fit our vision for all the changes we have decided on." "And reuse anything that we have built so far. If we can." "Frozen" above means the old *story and
  level* are not kept working; it does not mean starting over. Sorted by Claude, from the file names and what the
  workers reported, not from a fresh read of every file:
  - **Kept and built on:** the renderer and finishing chain, the sky, the cloud sea and horizon clouds, the light and
    moods, water, wind, grass; the floating city, the court and its half garden; the camera and input (joystick,
    framing); the next-word engine and the word kit (`ngram`, `likely`, `rare-words`, `utter`, `word-space`,
    `made-things`, `say-line`, `beads`, `glyphs`, `air-letters`); the dream line and crossing; sky surfing; the duel
    of words; the portal; the people's rigs and dress by pursuit; the sound and voice kits; the new Zip.
  - **Kept as parts, to be re-staged:** the Warden's first case (beats and lines stay, the look goes), the lab
    scenes with Pim and Gus, Mira, the bells, the gate.
  - **Discarded** (stays in the tag, gets no more work): the courier story and its lines, the old Zip models
    (`zip-courier`, the rabbit rig, the 18 December hero), the three isles as story stops (Blossom, Loom, Chime) and
    their puzzles, the black spired Warden, the old game's trail of lanterns, the cards and bottom panels of the old interface, the old
    flow test's assertions.
  A worker reuses before it builds: look for the kit piece first, and say in the report what was reused.
- **What checks a task:** it compiles (`node node_modules/typescript/bin/tsc --noEmit`), it builds, the game starts, and the scene the task made
  has been watched on the RTX with sound and looks and sounds as the brief's scene sheet says
  (`docs/DIRECTING.md`). Pictures or a short recording go in the task's notes. That is all.
- **Not run:** the flow test in any form, the static check suite and kit tests (unless the task changed kit code,
  then only the kit tests), before-and-after test runs, blind play-tests, benchmarks. A worker does not prove the
  old game is unchanged, and the supervisor does not repeat a worker's runs: the supervisor looks at the scene.
- **Frame time** is read once when a scene is assembled, in the views that scene uses, and reported. A scene that
  is too slow is fixed then.
- **These come back** when the new first level is whole: a flow test rewritten for that level, a blind play, the
  benchmark, and Desmic's own review.

The table below is the earlier gate, kept for when they come back.

| Gate | Command | Must be |
|---|---|---|
| Static checks | `npm run -s check` | `18 run, 18 passed` (4 ✗ lines inside are expected and named) |
| Flow, phone held sideways | `node tools/flowcheck.mjs --input touch --root <build> --out <dir> --viewport 844x390 --reading` | 0 failed |
| A feature behind a switch | the flow again with `VL_EXTRA='&<switch>'` | 0 failed |

- **Landscape only** (Desmic, 14 Dec: "Landscape only"). 844x390 is the phone reference; also look at a smaller and
  a larger landscape screen (740x360, 932x430) and desktop (1280x720) where the change shows. Portrait is out of
  scope: nothing is built, fixed or gated for an upright phone, and there is no forced rotation or "turn your phone"
  screen. The flow test still defaults to 393x760 when `--viewport` is left out, so always pass it; results at
  393x760 before 14 Dec are history.

- A full flow takes about 9 minutes on a free machine, longer beside other jobs. Run it on a **frozen copy** of the
  build so nothing rebuilds under it: `cp -a out <dir>/out` and symlink the game's `node_modules` beside it
  (`<dir>/node_modules`), or the test cannot import `three` and fails for no real reason.
- **Locks.** Every command that starts a browser runs under `flock /tmp/claude-0/game.lock.<1|2|3> …` as a
  background job, polled with sleeps. Background jobs die when the machine restarts (about seven times on 12 Dec)
  and shortly after the supervisor's reply ends: poll within the turn, and re-queue what was lost.
- **A failure after a merge:** get the same test's result on the build before the merge before blaming the new work.
  A step that fails once and passes on a rerun is reported as a flake, with the load at the time, not hidden.
- **Nobody loosens a failing test to get green.** If a test is wrong (it stands Zip at a wall and expects him to
  walk through it), say so, leave it failing as written, and ask Desmic. A worker whose own guard refused an edit
  must not have that edit approved or made for it by the supervisor.
- Record the gate numbers with the build id in the commit message and in `STATE.md`.

## 5. Land on the PC: review, commit, push

Since 20 December 2026 work happens in the PC's own checkout, so nothing is merged from a cloud branch or ported: this
section stands in for steps 7 and 8 of section 3.

1. The worker hands back a report and its notes, uncommitted. Workers never commit or push.
2. The supervisor reads the report, looks at the stills at 844x390 and 1920x1080, and runs a read-only review over the
   code.
3. Stage the landing by name, split by the `(task ID)` marks where a file holds two tasks' work, and type-check the staged
   tree by itself (`bash _scratch_review/sup/idx-tsc.sh`, a helper on the PC, not in git).
4. Commit by task, with the session's attribution lines; write the defect ledger and `STATE.md` (section 9).
5. Push the reviewed landing to `main` and `dev` (Desmic, 23 Dec: "push at each landing"). Publishing (the hosted demo,
   the artifact) still waits for his word.

**The short landing (since 25 December 2026; it replaces the batch review below, which is kept as a record).** Measured on
batches B8 and B9a: each took about 82 minutes and 73 to 85 review agents, held one task of 52, found no leak, and more than
half of the findings were about code nothing called. So a landing is now: (1) list the changed files by exact path (source,
tools, models, notes; never evidence pictures, sound masters or the files `AGENTS.md` keeps out) and `git add` that list;
(2) scan the staged diff for keys and for Desmic's email; (3) `bash tools/landing/idx-tsc.sh` then
`bash tools/landing/idx-start.sh` (type check, build and one start of the staged tree); (4) one look at the changed scene in
the checkout's own build; (5) commit, push `main` and `dev`. The first one (`d9feb76`, 267 files) took three minutes. A
reader is kept only for changes to saves, deletions and anything sent off the PC. Defects go in the ledger only when a
player of `play-local.cmd` can meet them or somebody saw or heard them in a run; findings about code not yet switched on
stay in that task's notes. Work is joined into the checkout by one owner, group by group, each group seen running before
the next (the order: `_scratch_review/sup/bn/integration.md`, part 3).

**Corrections of 26 December 2026, from a measured look at our own bottlenecks (`docs/research/bottlenecks-20261226.md`).**
(a) *Readers.* The sentence above had slipped: every landing was again being read by four to eight agents (about 123
findings on the day, about 33 of them called noticeable, from reading only), and their rows sent builders round the same
places again. A landing that touches the way through the level (the start, Continue, what opens the next step) or a save
gets ONE reader and one second reader; no other landing is read. Rows go back to the builder only when they stop the level
or a player would notice; the rest are listed in the review file and are not read again. What decides is the uncut walk.
(b) *The start check* runs on the logic lane, as written above (`idx-start.sh`); it had been waiting for an RTX look slot
since a play-test held the logic lane on the night of 25 December (24 starts, 56 minutes of waiting on the day). The look
copy (`_scratch_review/sup/idx-start-look.sh`) is for a night when a play-test holds the logic lane.
(c) *Records twice a day* (midday and the end of the day), not after every landing; a builder's report carries its commit
text, its file list and its ledger lines. (d) *The copy people play* is renewed once a day from the newest landing that
starts clean, after one short walk of the main path, with its known faults listed beside it.

**A batch of many tasks (since 24 December 2026; batch B8 was 22 tasks in one commit).** On a full machine every `git`
command takes minutes, so many small commits cost more than they give, and a review that starts programs stops the machine.

1. Take ONE `git status` and ONE `git diff` of the checkout and split the diff into a file per path (helpers on the PC, not
   in git: `_scratch_review/sup/b9-prep.sh`, `b9-split.py`). The reviewers read those files and start no program.
2. One read-only workflow: per task a reviewer, then a second reader asked to refute it, then a clerk who drafts the ledger
   rows; at the end one planner who says for every file whether it lands whole, by task mark, or is held.
3. Stage exactly what was reviewed: new files whole by path; changed files from the SAVED diff with
   `experiments/bellweather-arcade/tools/landing/stage-multi.py dry|go <plan> --diff <saved diff> --base <commit>`.
   Lines written into a CHANGED known file after the review stay out and are that worker's next round. A NEW source file
   that nothing in the committed game calls lands as it stands; where it changed after the reviewers' list, the commit and
   the STATE entry name it and it is read again before its wire lands (batch B9a: three files). A model the game loads
   must be the one the reviewers saw. Keep a copy of the new source files with the saved diff, so that the reviewed text
   of a new file exists (B9a kept only their sizes). Evidence lands by citation: the sheets and tables that a review, a
   ledger row or the plan names, never a whole `quality/<task>/` folder (B9a: 77 MB by citation against 146 MB).
4. Check the staged tree by itself: `tools/landing/idx-tsc.sh` (types), then `tools/landing/idx-start.sh` (it builds the
   staged tree and opens it once on the Intel chip: frames drawn, no page error). A clean type check does not prove that
   the game starts (ledger JB1-D1).
5. Before the commit, search the added lines of the staged diff for keys and addresses, and the staged names for files that
   must never land (`.env`, sound masters, `.blend` files, others' unfinished work). Then one commit, one push to `main` and
   `dev`, and a check that both remote branches are at the new commit.

- Keep each file's line endings (most are CRLF). In Python open text with `newline=''` or every line of the file changes.
- What Desmic plays: he double-clicks `play-local.cmd`, which rebuilds, serves on `127.0.0.1:8062` and opens Chrome on the
  RTX in its own clean profile.

### Historical (until 20 December 2026): porting from the cloud copy

The PC forbids nothing a normal program does, but the tools that reach it differ: files travel with the
remote-device file tools, commands run through Blender's Python (`subprocess`, flag `0x08000000` for no window; a
long job is started detached and polled, because one call that waits about 100 s drops the link).

1. In the cloud copy: `git diff --name-only <last ported commit> HEAD` gives the files; `git archive` them into a
   tarball; write the commit message to a file.
2. Send both to `E:\Projects\VibeLearn\_scratch_review\`.
3. On the PC: check `git status --short` (expected untracked: `_scratch_review/`, `authoring/characters/ai/standin/`);
   move stale `.git\index.lock` / `HEAD.lock` aside.
4. Write each file in place **keeping the existing file's line endings** (most are CRLF; new text files CRLF;
   `.mp3 .glb .png .woff2 .wav` byte for byte). In Python open text with `newline=''` or every line of the file
   changes.
5. `git add -- <names>`, `git commit -q -F _scratch_review\msg.txt`, with the session's attribution lines.
6. Bring `out\` up to date with a tarball of only the build files that changed (md5 against the previous build).
   After voice clips change: `node tools/lib/voice-pack.mjs out/voice`.
7. Rebuild what Desmic plays: `npx vite build` (or he double-clicks `play-local.cmd`, which rebuilds, serves on
   `127.0.0.1:8062` and opens Chrome on the RTX in its own clean profile).
8. Say in the report that nothing is pushed.

## 6. Look on the real GPU

- Tell Desmic first: a Chrome window opens on his screen. Check the card is idle (`nvidia-smi`); the voice model and
  the game cannot be timed together.
- Playwright on the PC, a second Chrome launched inside the snippet with `--force_high_performance_gpu
  --use-angle=d3d11 --ignore-gpu-blocklist`, the build served by `page.route('http://gpu.test/**')` from `out\`,
  the story's full entry settings plus `quality=high&adaptive=0`. One call is about 60 s: two to five views.
  Confirm the card with `WEBGL_debug_renderer_info`, close the browser in the same call, save shots to
  `_scratch_review\gfx\` and look at them.
- Longer runs, timing protocol and the benchmark: `START-HERE.md` section 6 and `tools/CHECKS.md`.
- Software rendering in the cloud proves layout and logic only. Colour, glow and frame time are claims about the
  RTX or a phone, or they are "not verified".

## 7. Blind play-test

**26 December 2026, Desmic.** A scarce or outside tester (Gemini through Antigravity, Astra, Skydive, a person) plays on the RTX at High, never on the Intel chip: "yes, also spending it on intel card was bad idea, rtx could have flagged many defects" (about blind run 59, which played in stills at Low). Start the play server with `VL_GPU=1 VL_QUALITY=high` through the look lock, and record the session so that a watching model can see the same play in motion afterwards. The Intel lane is for scripts and logic checks.

**18 December 2026, Desmic’s direction.** Finish a coherent pass before spending a fresh player's first look. For Bellweather, the next full pass runs from the title to arrival at Blossom. Use focused automation during iteration. The developer plays the intended build through ordinary controls before handing it to a fresh player. Repeat the blind session when changes could materially alter the experience or when a disputed finding genuinely needs a second opinion. The older per-change cadence in QUALITY-SYSTEM.md is superseded.

Use a fresh agent with no inherited conversation, implementation, intended solutions, prior ratings or author prompts. For direct computer use, supply just the playable tab, a neutral persona and instructions to play naturally, stop freely and describe the stopping point. No debug controls, source or design documents. Use the same player for the interview. Collect unprompted recall first, then ask about their own actions and expectations. Save their account before showing intent or discussing fixes. A premature stop is evidence. Keep the reason and last input, and leave unseen sections unscored.

Use [the milestone questions](../experiments/bellweather-arcade/tools/playtest/pass-questions.md) after play. In server mode add `--questions tools/playtest/pass-questions.md` and the actual city entry parameters to the command below. Run `node tools/blindcheck.mjs --root out` first. It checks the new questions against an empty observation history. The server also checks against the run. For computer use keep the interview out of the play brief.

After the interview, record a rating out of ten and a supporting moment or quotation for each observed area. Keep the player's own score and willingness to continue separate from the review. A 3 indicates repeated obstruction, 5 a workable but forgettable experience, 7 a strong experience with specific friction, and 9 an exceptional one. Use **unobserved** where evidence is missing. Avoid averaging away a blocker.

| Area | Evidence to look for after play |
| --- | --- |
| Curiosity, fun and pacing | Voluntary detours, replay wishes, first urge to quit |
| Agency and challenge | A self-directed experiment, a surprise, a recovery after failure |
| Controls and camera | Intent versus visible result, reversals, obstructed subjects |
| Wayfinding and readability | Hesitations, cues followed, text or action missed |
| Characters and story | Spontaneous recall, motive, emotional reaction and prediction |
| Art, world and light | Remembered details, scale, silhouettes, visual hierarchy |
| Motion and continuity | A continuous shot with a visible cause, response and handoff |
| Sound and music | A heard cue, dialogue clarity and mix under movement |
| Performance and comfort | Renderer, viewport, settings and measured frame pacing beside subjective feedback |

Use motion footage and game audio when available. Record the build, time range and what the player actually received. A silent sequence can support motion findings. Separate clips can establish line delivery. Only game output can establish the mix, timing against action or overlapping voices. Avoid unrelated desktop audio. No live mic is needed. A sighted developer pass, a recorded replay and a fresh interactive run are distinct records.

1. Build; make sure no other game instance runs.
2. `node tools/playserver.mjs --port 7788 --root out --input touch --persona <commuter|explorer|rarely|student>
   --max <70-150> --viewport 844x390 [--start '&hud=world'] --out <dir>` under a lock. Use a persona the last run
   did not.
3. `curl -s localhost:7788/brief > <dir>/brief.txt`; launch a fresh Opus agent told only to `cat` the brief and follow
   it with the curl commands it gives. The server interviews the tester itself.
4. When the tester replies DONE: `curl -X POST localhost:7788/act -d '{"type":"end"}'`, stop the server, read
   `<dir>/report.md` and a few frames.
5. Log it at the end of `tools/AI-PLAYTEST.md`: build, how far, score and "would keep playing", what landed and what
   did not **in the tester's words**, bugs, and the score trend. Never name the lesson or a feature to a tester.
6. A tester limited to stills cannot judge continuous motion, sound or frame rate. Report the actual medium and measure performance separately. One run is one opinion.

## 8. Voices

- Lines, each speaker's voice and each line's direction are data: `src/worlds/first-words-voice.ts`. A clip belongs
  to the **exact words** of its line (its name is a hash of speaker, voice, direction and text).
- **Rewording a voiced line silences it.** After any change to spoken text: `bash tools/build.sh`,
  `node tools/voice-lines.mjs` (lists the lines again into `public/voice/lines.json`), then act the lines that lost
  their clip. On 12 Dec a morning's rewording left the Gate with 6 of 41 lines voiced, unnoticed until evening.
- **Two engines, one voice per speaker.** A cast entry without `engine` is the hosted voice (Gemini TTS, key in the
  PC's `.env`, ten lines a day per model on the free tier): `node tools/voice.mjs [--only <speaker>]` on the PC.
  `engine: 'open'` with a `desc` (a written description of the voice) is the open voice-design model on Desmic's
  card: `node tools/voice-open.mjs [--only <speaker>] [--force]` writes `authoring/voice/open-job.json`; on the PC
  `assets\third-party\tts\venv\Scripts\python gen.py <job.json> B` writes `<out>\B\<key>.wav` (about 25 s a line,
  4 GB of the card).
- Either way the WAVs go into `authoring/voice/` (masters, not committed), then `node tools/voice.mjs --encode`
  where ffmpeg is, or `--reencode --only <speaker>` after replacing masters; commit `public/voice`.
- Voices are designed from descriptions. Never clone a real person. Move every line of a speaker together.
- Nobody but Desmic can hear. Give him a listening page in `_scratch_review\` (plain `<audio>` tags, opened in the
  game's Chrome profile; his everyday Chrome's download manager takes the files) and say which clips look wrong by
  the numbers (length against text).

## 9. What to write down, and where

| When | Where |
|---|---|
| Anything lands, is merged or is ported | `docs/STATE.md`: update the "Now" block, add a dated entry (what changed for the player, numbers, checks, weak spots, not verified). Copy the new "Now" block to `claude/state-now.md` in the claude.ai Project |
| End of a working day | `docs/DAILY-LOG.md`: three to six plain sentences under the day |
| A copy is cut for Desmic to play | `docs/WHEN-YOU-PLAY.md`, rewritten for that copy: what to open, what is new, what is known to be wrong, what nobody has checked, the builders' new lines for his ear (since 25 Dec 2026) |
| Desmic decides something, or an agent decides for him | `docs/DECISIONS-20261210.md`: his words quoted, what was decided, by whom, what stays his. If it touches the story or how the world works, the same day: `docs/STORY-AND-WORLD.md`, the briefs now running and the game's lines, found by searching for the old words; older pages get a dated note, never a rewrite |
| A blind run | `experiments/bellweather-arcade/tools/AI-PLAYTEST.md` |
| The design changed | The design document itself (`WORLD-BIBLE`, `IN-WORLD-INTERFACE`, `DUEL-OF-WORDS`, …), and its copy in the claude.ai Project |
| A new tool | `tools/checks.json` (kitcheck fails on an unlisted tool) |
| A defect is found, fixed or turns out a false alarm (22 Dec) | With its id, build, time, evidence and status, as `experiments/bellweather-arcade/qa/README.md` describes: in the reviewer's list or the worker's notes; never move a `quality/` folder a list points into |
| A workflow changed | This page, and its copy `claude/workflows.md` in the claude.ai Project |

Write for a reader who was not there: full sentences, the build id, before -> after numbers, the tester's own words,
and a "not verified" list. "It passes" without the numbers is not a report.

## 10. What is Desmic's and what is yours

- **Using Astra** (Desmic, 26 Dec: "put guidelines for using astra, not rules but guidelines which keeps on evolving"): `docs/ASTRA-GUIDELINES.md`. A whole job, one start and then hands off, everything prepared first, a small context, notes as it goes, the limit's return time written into STATE. Change the page when a run teaches something and add a dated line to its end.
- **Evidence that leaves the PC** (Desmic, 26 Dec: free space by backing evidence up to his Google Drive, in batches): the procedure, the batches and the log are `docs/EVIDENCE-BACKUP.md`. Add the log row in the same hour as the upload; a folder is removed from the PC only after its copy is verified and he has confirmed it by name. **Cold evidence is on drive D** (Desmic, 26 Dec: "yes move them to drive D"): the five batches moved to `D:\VibeLearn-evidence\<the same path from the repo root>`, each old folder on E keeps a `MOVED-TO-DRIVE-D.txt`; when E runs short again the next cold folders go the same way (no tracked files, no links, named to him first).
- **Yours:** how to build it, the order inside a task, names, data shapes, which test to run, a reversible default
  when he is away (say that you chose it and how to undo it).
- **His:** taste verdicts (which Zip, which voice, which interface), anything about money, accounts, downloads,
  publishing or pushing, anything that cannot be undone, and any change to a test that a guard refused.
- Ask one question at a time, at the end of the report, naming the exact action ("May the worker move the railing
  test's starting spot 1.5 m in from the railing?"). Keep working on everything the question does not block.
- Only he can click a Windows permission prompt (UAC), hear audio, feel the controls, and accept a build.
- **Do not make rules out of things he said.** What Desmic says is direction for the moment he says it; he has said
  "there are no rules here only guidelines which keeps on evolving", and on 14 Dec, of a gate an agent had written
  into the vision: "it wasn't my order, again some agent is making rules out of something I said in the past".
  Before you treat an old remark, or a line in a document, as binding (an order of work, a gate, a "never"), check
  that he said it as a rule and that it is still what he wants; if you cannot tell, do the sensible thing and say
  which reading you took. When you write his words down, quote them with the date and keep your own rules apart
  from his, marked as yours.
- **Quality first; phones get a scaled-down version afterwards.** Desmic, 14 Dec 2026, 13:53, when a worker had held
  textures at 1024 and decimated a model for a phone budget: "there is no phone risk as I said, we can just scale down of games, I explicitly said and now for 1000th time don't sacrifice quality for this, we can scale down for phones, please remove all this limits, make the best game possible".
  He has said this more than once. So: build the High tier for his RTX with no cap on texture size, texture memory,
  triangles, draw calls or megabytes; report those numbers, never trade look for them. Medium and Low are made by
  scaling the finished High down (smaller textures, decimated copies, fewer things), after the look is right. Do
  not write a budget into a brief as a limit on High, and do not ask him to choose between quality and a phone.
- **Remove what costs quality or speed.** Desmic, 14 Dec 2026, 14:11: "of my constraints, using subagents is a lot more
  permissive, even you can also work on some task yourself if you feel like opus is not enough for that task,
  suggestion is to efficiently use subagents, also out of all your constraints I suggest you remove the ones which
  costs us quality or speed in our work". So: the supervisor does a task itself when that is faster or better than
  briefing it; workers are used where they save time. A constraint that is not his and costs quality or speed is
  dropped, and said so. Dropped on 14 Dec: the caps on High; the phone budget on High-tier models (the asset check
  now fails only the phone copies); "concept pictures are never textures" and "never generate a whole isle" (a
  reviewer's advice); the warning before Chrome windows on his screen (real-GPU views run headless where that
  works); the 844x390 window as the look reference (look sheets are judged at 1920x1080, 844x390 stays for the
  play-through tests). Kept because they cost neither: checks before a merge, nothing pushed unless he asks (since
  23 Dec each reviewed landing is pushed, section 5; publishing still waits for his word), raw
  downloads out of git, his name and key kept private, files on E:.
- **Read the frontier briefs.** A scheduled agent writes one each day to the Project as `claude/frontier/<date>.md`
  (new models, tools, three.js techniques, games built by agents). Read the newest at the start of a session and
  search them (`project_search`) before writing a brief; put what you take into the brief, with the date.
- **Target pictures.** City and character concept pictures are in
  `experiments/bellweather-arcade/authoring/concepts/out/`, with the prompt that made each beside it and the prompt
  set in `prompts-v2.json`. Give look workers the pictures that match their views. They are reference, never textures.

## 11. More than one agent: working on the PC directly, and handing over

Desmic sometimes lets another agent (the Astra agent, 13 Dec) review or build straight in the PC's working tree while
the cloud session is away. Both sides follow this.

**If you work in the PC's tree:**
- Start from a clean tree: `git status --short` shows only `_scratch_review/` and `authoring/characters/ai/standin/`.
  If it shows more, someone is mid-work: read the "Now" block before touching anything.
- Evidence (frames, traces, isolated builds) goes under `E:\Projects\VibeLearn\_scratch_review\<agent>-<date>\`.
  Never on C:, which is nearly full (1.7 GB landed there on 13 Dec and was moved to
  `_scratch_review\astra-20261213-evidence\` on the 14th).
- Do not link the repo's `node_modules` into an evidence or build folder with a junction. If you must, say so in the
  handover, because whoever moves or deletes that folder will reach the repo through it (section 12).
- On Windows `npm run -s check` can fail to start `npx`: run `npx.cmd --no-install tsc --noEmit -p
  tsconfig.build.json` for that step and `node tools/check-all.mjs --only <name>` for the rest, and say in the report
  that the 18 did not pass in one run. A build id computed on Windows differs from the cloud's for the same files
  (BW-08), so name the machine with the id.
- Say which builds the repo holds. If you tested an isolated build and left `out/` and `dist/` stale, write that.
- **Hand over in writing.** Prefer a commit. If you leave work uncommitted, the first bullet of the "Now" block says
  so: base commit, files touched, tests run and their results, where the evidence is, what is unfinished, the next
  smallest step. One bullet; the detail goes in a dated entry below or in your review document under `docs/reviews/`.
- **The owner's words reach everyone only if written down.** If Desmic decides something while talking to you, quote
  him with the date in `docs/DECISIONS-20261210.md`. A decision recorded only as "owner update" in a review cannot be
  relied on by the next agent until he confirms it.
- Leave guarded tests as they are (section 4), and do not push: the supervisor pushes each reviewed landing to `main`
  and `dev` (Desmic, 23 Dec). Publishing still waits for his word.

**If you pick up after another agent:**
1. `git status`, `git diff --stat`, and read its review or notes first, whole.
2. Its changes are already in the one checkout: work there, keep each file's line endings, and leave changes that
   are not yours as they are, since another worker may be mid-edit (`docs/briefs/SWARM-20261223.md`). Compile, build, start the game and watch the changed scene on the RTX (section 4). (Historical, until
   20 Dec: its files were copied onto a branch of a clean cloud copy and put through the gates.)
3. Rerun a new failure before blaming the change (on 14 Dec the one new failure, Mira's mouth check, passed 3 of 3 on rerun).
4. Commit its work as its work, with what you verified; then rewrite the "Now" block to the current truth and move
   its running notes into a dated entry.
5. Fold its work queue into "Next" in the agreed order; ask Desmic about anything it attributed to him that this
   record does not hold.

## 12. Traps that cost time (each happened)

- A Python edit that reads and writes text without `newline=''` rewrites every line ending in the file.
- A frozen build without `node_modules` beside it fails 18 flow steps for no real reason.
- `tools/voice.mjs --encode` hung on a master with no trailing silence until the filter padded it.
- A helper script that writes into a folder it does not create fails at the first file, after loading a 4 GB model.
- The measured box of a model part can be wrong for a reason nobody looked for: Zip's ears floated because a
  leftover fin had stretched the head's box. When something sits oddly, measure the thing it sits on.
- The source model's leftovers hide inside parts: look at a new model part alone, from eight sides, before using it.
- On Windows a recursive move or delete walks through directory junctions. Moving an evidence folder with
  `robocopy /MOVE` on 14 Dec emptied the game's own `node_modules`, because six folders in it were junctions to it
  (`npm ci` restored it). Before moving or deleting a folder you did not make, list its links
  (`dir /AL /S /B <folder>`), remove the links first (`rmdir` on a junction removes only the link), then move.
  A folder's size counted through junctions is also wrong: that evidence was reported as 2.4 GB and was 1.7.
- If the game's `node_modules` is missing or broken on the PC: `npm ci --prefer-offline` in the game folder (the
  lockfile is `package-lock.json`; on a slow line add `--fetch-timeout=900000`), then `npx.cmd --no-install tsc
  --noEmit -p tsconfig.build.json` and `npx.cmd --no-install vite build` to prove it.
- Two game instances on the PC at once, or a test browser left open, ruin timings for hours.
- A worker's "zero" claim covers only what its probe looked at; a blind run finds the rest.
