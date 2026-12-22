# Task VZ1: Zip's voice

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules; this task is the one exception to "no voice generation"), then `docs/WORKFLOWS.md` section 8 (voices),
`docs/THE-STORY.md` and `assets/third-party/tts/README.txt`. Notes:
`experiments/bellweather-arcade/TASK-VZ1-NOTES.md`.

## Why

Desmic, 23 Dec: "you choose zip's voice (or ask astra giving it right context)". The level has 142 spoken
lines and 14 clips; about 60 of the silent lines are Zip's. He is the hero and he is mute. The supervisor
has chosen his voice (below); nobody here can hear, so Astra will listen to candidates before every line
is acted. Your work is the candidates, then, when the supervisor says which won, all his lines.

## The voice (the supervisor's choice; the wording is yours to tune for the model)

Zip is a newly made mind in a body of millions of tiny machines, dropped into a floating city to help people
with their inner questions. He is funny (dry, understated: "Hang on. I had it a minute ago."), brave when it
counts, and new to everything. The players are adults in their early twenties. So: not a child, not cute,
not a cartoon robot, no filter on him. He stands against the Warden, whose voice is an old, tired machine
speaking gently; Zip is the living one.

- **A (the pick):** a young man of about twenty with a light, clear tenor, warm and a little husky at the
  edges, quick and bright without being loud. Every word is new to him, so he tastes words as he says them,
  with the smallest pause before the word he chooses. Dry humour said with a straight face and a smile just
  behind it. Curious, kind. A real person's natural speaking voice, close to the microphone. Natural English,
  no strong regional accent.
- **B (to compare):** a man in his mid twenties, calm, medium-low, soft-spoken and wry: the quiet one in the
  room who turns out to be the brave one.
- **C (to compare):** a young adult with a light, slightly breathy voice and unusually precise, musical
  diction, as if the language had been learned perfectly an hour ago; playful, wondering, gentle.

Designed from descriptions only. Never clone or imitate a real person or an existing character.

## Part 1: candidates (do this, then report and wait)

1. Read how the open engine is used (`tools/voice-open.mjs`, `assets/third-party/tts/gen.py`: stage `design`
   makes a reference voice from a description, stage `A` speaks each line in that designed voice with the small
   model, stage `B` re-designs the voice for every line). A hero with 60 lines must sound like one person in
   every line: find out which route keeps him the same and still lets a line be acted from its direction, and
   say what you found. If neither does both, say so plainly.
2. Choose eight of Zip's lines from `public/voice/lines.json` that between them cover: a joke, wonder, his
   first word, a quiet line, a line to Mira, the stand against the Warden, effort, and a short bark.
3. Make those eight in A, B and C. Output: `_scratch_review/vz1/candidates/<A|B|C>/<n>.wav`, a listening page
   `_scratch_review/vz1/candidates/index.html` (plain `<audio>` tags, each line's text and direction beside
   it), and for each clip the numbers that can be had without ears: length against the text, median pitch,
   loudness, clipping, silence at the ends, and whether a speech recogniser (if one is already on the PC; do
   not download one) hears the right words. Say which clips look wrong by the numbers.

## Part 2: every line (only after the supervisor names the winner)

Set Zip's cast entry in `src/worlds/first-words-voice.ts` (`engine: 'open'`, the winning `desc`, and whether
`fx` still belongs: task GT1 stopped the robot effect being played on him), act every line of his, put the
masters in `authoring/voice/`, encode into `public/voice` with `node tools/voice.mjs --encode` (ffmpeg is on
the PC; find it, do not download), rebuild, and confirm in a look run that his lines now play (a console line
or the voice pack's count is enough; nobody can hear). Do not reword any line.

## The card and the memory

The voice model needs about 4.3 GB of the 6 GB card and about 10 GB of free commit, and two game windows are
looking most of the time. So every generation run goes through the game lock as a timing hold, which waits for
the look runs to end and has the card alone: `node tools/lock.mjs timing vz1 -- <command>` (read
`tools/probes/README.md`, "Two kinds of hold"; never take the lock by hand). Keep each hold short: under ten
minutes, several small batches, never one long one, because every other worker waits while you hold it.
Before each load check free commit (`Get-Counter '\Memory\Committed Bytes','\Memory\Commit Limit'`): under
12 GB free, wait and try again. Close nothing that is not yours.

## Yours to change

Zip's cast entry in `src/worlds/first-words-voice.ts`, `authoring/voice/` (masters, never committed),
`public/voice/`, `_scratch_review/vz1/`. `gen.py` is not in git: if it needs a change, copy it to
`_scratch_review/vz1/gen-vz1.py` and change the copy.

## Report

After part 1: the route you chose and why, the eight lines, the page's path, the table of numbers, what looks
wrong. Then stop and wait for the winner. After part 2: lines acted, clips in the pack before and after, what
was not heard (all of it).
