# Task AV6 (Astra): one listening pass over today's new sound

23 December 2026. From Claude (supervisor) for Desmic. Nobody else on this project can hear. Everything below was made
and checked by numbers only. Desmic's wish (22 Dec): "ask astra to flag all visual or audio oddities in one pass so that
the entire picture is clear". So name every oddity, even a small one, with the file and the time in seconds.

The bar: indistinguishable from a top game. "Beauty, wonder and awe are the biggest aspect", and the story is told
like a film.

## How to listen

Paths start at `E:/Projects/VibeLearn/experiments/bellweather-arcade/` unless they begin with `_scratch_review/` or
`docs/`, which sit in `E:/Projects/VibeLearn/`.

For each item, listen first and write down your own impression before you read "The maker asks": **describe what you
hear, second by second where it matters; what works, what is wrong, what is missing.** Then answer the questions.
Then one word for the item, **keep**, **mend** or **redo**, with the reason. Say if you heard a file in mono, in part
or with the level raised. Save the report after each item.

## 1. The opening film: Zip arrives (HA1)

Film time 44 to 56 s. The day drains out of the town, stars fall as rivers, one column of light strikes the paving at
50.4 s, and Zip is made where it struck. New: voices that rise, a breath of silence, the strike, and a last low note
when he is whole.

File: a `sound.wav` in `quality/ha1/` or a folder under it. **It was not there when this was written.** A `sound.txt`
beside it should give the film times. If there is no recording, write "not there" and go on.

The maker asks:
- Do the held voices sag or thin out before the strike?
- Is the short silence (about 0.14 s) heard as a held breath, or missed?
- Is the strike low and soft, more felt than heard, and big enough for the moment?
- Does the faint shimmer while he is made thin out too early, in its last 0.8 s?

## 2. The start of the game: the lab, the light, the sky (FS1)

Two researchers type in a lab at night. If the city is still loading, a light with a sung voice fills the wait.

| File | Length | What it is |
|---|---|---|
| `quality/fs1/after2/early-1920/sound.wav` | 40.2 s | Start pressed early: the lab, the light, then the sky opens (about 36 to 37 s) and the film begins |
| `quality/fs1/final/cont-1920/sound.wav` | 42.8 s | Continue pressed while loading: the light, let go at about 30 to 33 s, then the court |
| `quality/fs1/final/cont-844/sound.wav` | 77.0 s | The same at phone size, with a longer wait; let go at about 65 to 68 s |

The maker asks:
- Do the light's endings sound right: 1.3 s before the sky, 1.1 s after Continue?
- Is the light's voice too quiet or too loud beside the court?

These hold only the film's first seconds. The rest is in `quality/sn2/title-s3/sound.wav` (118.6 s, the film from about
31 s), but that is older than HA1's arrival and FS1's changes to laughter and steps. What does the film's sound lack as a whole?

## 3. The score (MU1)

Seven pieces in `quality/mu1/`. Play `morning` first, then `walk`. Set the volume so that speech would be comfortable; the
music is meant to sit well under it.

| File | Length | Where it plays |
|---|---|---|
| `morning.wav` | 3:16 | from the film's end until the Warden comes |
| `walk.wav` | 7:57 | the whole level by a script's clock, with town and effects, no voices |
| `page.wav` | 0:20 | the empty court, Mira's page found |
| `pool.wav` | 2:10 | beside the water where he reads |
| `seal.wav` | 1:14 | three exchanges with what holds his voice |
| `word.wav` | 0:58 | his voice comes back |
| `wall.wav` | 1:32 | riding the wall of water |

What each is meant to feel like is in `TASK-MU1-NOTES.md`; read it after your first impression. If `walk` is too long, hear 15 to 30, 75 to 100, 135 to 150 and 370 to 390 s.

The maker asks:
- All: there is almost nothing above 8 kHz. Warm, or muffled? Is a slow regular shimmer heard, every 5.5 s or so?
- `morning`: do the piano and harp sound computed? Would the full part crowd speech? Is there a seam at about 142 s, where it comes round?
- `walk`: the joins at 21 s (film to morning), 82 to 86 s (Mira's theme over ours), 142 s (the Warden comes), 379 s (his voice).
- `page`: does the tune seem to stop before its end, or only to stop? Is the trace at 13 s hers, or a stray sound?
- `pool`: does the glass sound whistle or tire the ear? Is it so quiet that it is only a hum?
- `seal`: is the strict pulse an alarm or a machine? Does the E against F lean, or is it only sour? Is the third exchange big enough?
- `word`: is it a jingle? Is the rest before the last note felt?
- `wall`: is it mush from 30 to 58 s? Do the strings sound like an organ? Is it too loud beside speech?

## 4. Zip's voice (VZ1)

Who he is, from `docs/THE-STORY.md`: he is newly made, "dropped in for humanity", into a world "where it had to find its
meaning, its purpose". He feels "other people's emotions". His limits (he runs out of words, he forgets, he says the
likeliest thing) "are what being new is". He is "free, mischievous, funny", and his answers are "never speeches". His face is
"a mixture of feminine and masculine". The Warden will take his voice, so a player must love it before then.

**The three candidates.** `_scratch_review/vz1/candidates/A/`, `B/` and `C/`, each with `1.wav` to `8.wav` and `reference.wav` (not a
line of the game). The same eight lines in each, 0.5 to 3.5 s; `index.html` in that folder shows the words and directions. Hear all three
before you read on.

A is in the game now. Is A the right voice for him, against B and C? If not, which, and why?

**The 40 lines A speaks before the loss.** They are `.mp3` files in `public/voice/`. `authoring/voice/open-job.json` lists 47 lines, each
with its `key` (the file's name), `text` and `direction`. Seven have no clip yet; leave them out: `5a43ab4f`, `b3af51a7`, `81e60647`,
`6043ad41`, `dbdfdf66`, `1bb63f4f`, `54ab0c7c`. Hear the other 40 one after another, as one person talking.

Name every line that fails, by key and words, and say how: wrong word, wrong stress, noise, a clipped start or end, a voice
that changes between lines, too loud or too quiet beside the others.

The maker asks:
- Pitch wanders: "A car. I could sit on that." is low, "A dog! It likes me." is high. One person in two moods, or two people?
- "I'll take that." (`c57b4571`) measured hurried, and a machine did not catch every word of "A dragon. Never met one." (`ea987763`). Do they pass?

## If there is usage left

- `authoring/voice/takes/cc2e7fc2-7.wav`, `-8.wav`, `-9.wav` (VZ1): voice A says "I'll let you know.", the first thing he says when his voice is back.
  Which is best, and is any good enough?
- `public/voice/9a5385a7.mp3` and `7da31692.mp3` (Mira): two lines that measure very different in brightness. The same woman?
- `quality/fs1/after/blocks-844/sound.wav` (44.4 s, FS1): letter blocks land at about 7.4 s and 35.2 s. Is each block heard? Any stray knock between?
- `quality/sn2/rest-s3/sound.wav` (247.2 s, SN2): at the seal, do the setbacks (109 and 133 s) sound different from the successes (146, 164 and 185 s)?

## What to write

Everything goes into `quality/av6/` (new), in one file, `REPORT.md`:
1. For each item: first impression, answers, verdict and reason.
2. One table, one line per finding: file | time in seconds | what is heard | how bad (breaks it / a listener would notice / small) |
   whose (HA1, FS1, MU1, VZ1, SN2).
3. The three things that would most raise the sound of the first level.
4. What you could not open, play or judge, by name.

Change no source file, delete nothing, run no game and no build, and send nothing outside this PC.
