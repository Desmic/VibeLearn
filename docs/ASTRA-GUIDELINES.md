# Working with Astra: guidelines that keep evolving

26 December 2026, written by the supervisor. Owner: Desmic. His words (about 13:50): "don't want this to be repeated
again, so put guidelines for using astra, not rules but guidelines which keeps on evolving".

**These are guidelines, not rules.** They are what worked and what went wrong so far. When a run teaches something
new, change the guideline and add a dated line to "How these changed" at the end. If one of them stands in the way of
a better use of Astra, say so and do the better thing.

## What Astra is here

- The model `gpt-6-astra` on Desmic's ChatGPT plan, run unattended through the Codex command line (`codex exec`).
- Its strength is the eye: pictures, composition, light and value, design language, spotting what looks wrong, and
  fixes whose right value can only be found by looking.
- Through the command line it sees pictures (frames) and can measure sound. It does not hear, and it does not see
  motion: say "frames, not motion" and "measured, not heard" wherever that is the basis. True listening is Desmic,
  or a Gemini run that passes a sound check.
- Its usage is the scarce thing: a 5-hour window and a week. Everything below follows from that and from his words.

## His words (the direction these guidelines serve)

- "astra is back so we can use it for visual and audio work, it can help us improve graphics, motion, audio etc. ...
  keep eye out for usage limit, use it well"
- "you can use it to identify series of visual and audio defects (also fix some complex looking task for agents
  which don't have native video or audio understanding)"
- "zips legs/body clips through objects/floor, some visual defects, graphics improvement ... try to do this in one
  pass also considering the tokens usage"
- "using astra for graphical, work design language, animations, some feels etc. is wise, use it find and improve things"
- "why won't you let it play and discover all this?" / "you would be wasting tokens again"
- "the way you are using astra seems like wasting a ferrari for picking up grocery"
- "you should be able to know the reasoning and defects it found, so that you or subagents can continue work once
  5 hour limit is over, also keep track of when the limit would be back"
- "reason for babysitting astra?" / "also it wastes tokens"

## The guidelines

1. **A whole job, not an errand.** Astra plays or explores the game itself, finds what falls short, improves it and
   looks again. Do not hand it stills the supervisor picked and ask for a review: that decides for it what it sees
   and spends its window on a small thing.
2. **One start, then leave it alone.** Prepare everything first (guideline 3), start it once, and read its notes when
   it reports that it is done. No stopping to steer, no progress checks by the supervisor, no "is it done yet". A stop
   throws away its warm context and costs the supervisor's tokens too. If something is wrong with the set-up, that is
   a lesson for the next start, not a reason to interrupt this one. (Stop it only for harm: writing where it must
   not, or a runaway that is plainly spending the window on nothing, such as polling a queue.)
   **If one must be stopped, stop Codex itself:** ending the shell that started it leaves `codex.exe` running on
   Windows. End that process, then check that the session record's token total has stopped growing, before anything
   else is started. Never run two Astra sessions at once: they spend the same window.
3. **Prepare so that its usage goes on seeing, not on plumbing.** Before the start have ready: its own git worktree
   at the right commit; a built game in it; the way to play in one command (a play script that takes its turn for the
   card by itself and tiles its stills); the newest uncut recording of the whole level with a tool that cuts sheets,
   close bursts and single frames from it in one call; the head of the look line (`VL_LOOK_FIRST=1`) and no timed
   run holding the card. Do the waiting things yourself (builds, queues), not through Astra.
4. **A small context.** Every tool call sends its whole context again, so the price of each step grows with what it
   has read. Give it one self-contained message: the owner's words, the tools as exact commands, the job in order,
   what stays as it is, the rules. Tell it not to read the docs or `AGENTS.md` (`-c project_doc_max_bytes=0` keeps
   Codex from loading it). Long code tracing does not belong in its session (guideline 6).
5. **Waiting costs as much as working.** A poll of a running command is a full step. Tell it to wait for a long
   command in one blocking call, and never put a Codex session in a queue behind other work. Never test "can it
   start the game?" with a separate Codex session that waits in line.
6. **Split the work by strength.** Astra looks, judges and tunes by eye. The Claude builders, who are plentiful and
   cannot see well, trace code and do the mends from Astra's rows. Astra then judges the before and after of what
   needed an eye. Collision, state and other tracing-heavy faults leave Astra's session as exact rows.
7. **Notes as it goes, in the repo.** Every defect, its reasoning and each fix go into its notes file the moment
   they exist (`TASK-<id>-NOTES.md` in its worktree, evidence under `quality/<id>/`), so that a session cut off by
   the limit loses nothing and builders carry on from it. A finding that is only in its head is lost.
8. **Keep track of the limit and say when it is back.** After each run read the last `rate_limits` entry of the
   newest `~/.codex/sessions/<year>/<month>/<day>/rollout-*.jsonl` (`primary` is the 5-hour window, `secondary` the
   week; `resets_at` is in epoch seconds) and write the percent used and both return times into `docs/STATE.md`.
9. **One batched job per window.** Collect what needs its eye and give it together, rather than several small runs.
10. **Its own place, the sandbox on.** A worktree of its own (`E:\vl-astra`), `-s workspace-write`, approvals
    never, write roots named one by one; no git changes, nothing installed or downloaded, `.env` never opened; its
    output piped through a filter that removes addresses. The switch that bypasses the sandbox is not used without
    Desmic's word; if the sandbox refuses something the job needs, tell him exactly what.
11. **His designs stay.** When Astra proposes panels, labels, name tags, buttons or outlines, take the need behind
    the proposal and meet it in the world's own language (paint and light in the air); do not take the furniture.
12. **A long job in short sessions (from the evening of 26 December; to be tried on the next run).** A picture never
    leaves a session's context, so every picture looked at makes every later step dearer: the evening's one session
    began at 22,000 tokens a step and ended at 190,000. Size a job to what a window really holds (about 45 pictures
    in one session, see the costs below), and give a larger job as parts of about fifteen pictures, each a fresh
    `codex exec` with its own short message that reads only the end of the notes file, run one after another by one
    script. That is still one start for the supervisor and nothing to watch. Put first what must not be lost, and
    do not keep the report for the end: the notes are the report.

## What things cost (measured 26 December 2026)

- About 1 % of the 5-hour window per 5,500 fresh tokens (new text or pictures), and about 1 % per 140,000 cached
  tokens (the context sent again). So with a context of 60,000 tokens every step costs near half a percent before it
  does anything; with 10,000 tokens it costs under a tenth.
- A tiled sheet of stills: roughly a third to half a percent to look at once.
- A whole stills review (25 to 27 stills): 13 to 16 % of a window.
- A full 5-hour window is about 15 % of the week.
- The Codex sandbox on Windows prepares folder permissions the first time a command runs in a new folder. Started at
  a drive root, that walked the drive for minutes. Keep its working directory inside its worktree.
- **One whole window, measured on the evening of 26 December (task AP2, one lean start, nobody touched it):** the
  5-hour window went from 0 to 98 % in 31 minutes, and the week from 23 % to 39 %. In that time: 47 pictures looked
  at, four runs of the Zip bench, one rebuild, one play of the opening, nine lines of shader and look values changed.
  7.8 million tokens were sent, 7.6 million of them cached. On the Plus plan a window is therefore about half an
  hour of Astra's seeing, and a week is about six windows.

## How to start it (as of 26 December)

```
cd /e/vl-astra
codex exec -s workspace-write -c 'approval_policy="never"' -c 'project_doc_max_bytes=0' \
  --add-dir E:/Projects/VibeLearn/_scratch_review \
  --add-dir E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/<id> \
  -o <last-message file> - < <prompt file> 2>&1 \
  | sed -u -E 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/[address]/g' > <log file>
```

Run it as a background command and wait for it to end. `codex exec resume <session id> - < <prompt file>` continues
a session with a new message (its context comes back with it, so a fresh lean session is often cheaper). The job of
26 December is `docs/briefs/task-AP1.md`; the lean message that finally started it is
`_scratch_review/ap1/lean-1.txt`; the cutting tool is `tools/probes/ap1-cut.py` in its worktree.

## What went wrong on 26 December (so it is not repeated)

1. Stills picked by the supervisor were handed to it twice (AV9, AV10) before it was given a whole job. Desmic:
   "wasting a ferrari for picking up grocery".
2. A small Codex session meant only to check that the sandbox could start the game waited in the look line behind a
   21-minute recording and polled all the while: about 900,000 tokens, some 17 % of the window, for nothing.
3. The first whole session read the docs and the builders' probes (a context of 60,000 tokens), and its first
   command hung while the sandbox prepared permissions on a drive root. Stopped.
4. Resumed with advice, it spent 22 % of the window in eight minutes on one play run and on reading camera code.
   Stopped again, and restarted lean. Three interventions in twenty minutes. Desmic: "reason for babysitting
   astra?", "also it wastes tokens".
5. In all, the window went from 16 % to 55 % with one short play run to show for it. Guidelines 2 to 5 are the
   answer: prepare first, start once, small context, no waiting through Astra.
6. The second stop stopped nothing: the shell ended, Codex ran on. The "stopped" session and the lean one worked
   side by side on the same window (the first went on to play the court, the Warden's scene and the pool), and the
   limit came at 13:54, after the lean session had made twelve steps. Their notes ran together too: both counted
   their rows from AP1-03.
7. The day's result from a whole 5-hour window: 22 defect rows across the level with Astra's reasoning, four rows of
   what to keep, no fixes (`experiments/bellweather-arcade/TASK-AP1-NOTES.md`). The contact rows (feet on rails,
   rims and stones) stayed suspicions, because its one close cut was aimed too high.

## How these changed

- 26 Dec 2026: first written, from the day above.
- 26 Dec 2026, 14:05: a stopped shell leaves Codex running (guideline 2, and item 6 of what went wrong); the day's
  result written down (item 7).
- 26 Dec 2026, 19:00: the first hands-off run (task AP2) measured and written into the costs; guideline 12 added
  (a long job in short sessions). What worked: one start, no stops, and nothing lost when the limit came, because
  every picture's judgement went into the notes as it was made. What to do better: the build is prepared last, so no
  landing has to be waited for; the bench runs on its own build; the report is not a last step.
