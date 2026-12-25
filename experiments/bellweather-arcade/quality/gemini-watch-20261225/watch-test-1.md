# Can Gemini (Google AI Plus) watch a clip of the game? Test 1, 25 December 2026, 22:24 to 22:31

Asked by Desmic: "check which models are avaliable in gemini AI plus plan, and check we can use them for play testers". When the Gemini app asked for agreement to its reminder about uploaded video, he wrote "in gemini you can continue", and the supervising agent agreed to it and sent the clip.

- **Model:** Helium, thinking level High, in the Gemini app on the Plus account (the only model the plan lets a chat pick besides Auto).
- **File:** `clip-a.mp4` in this folder: 40.0 s, 854 wide, 24 frames a second, with sound; seconds 212 to 252 of `quality/jb1/tonight-1484eae/bellweather-1484eae.mp4` (the morning in the court, a script's hands).
- **It answered after about six minutes.**

## The words sent with the file (no hints about what is in it)

This is a recording from a game. Answer only from what you can see and hear in this file; where you cannot tell, say so plainly rather than guess. 1) How long is the recording, in seconds? 2) List every piece of text that appears on screen, word for word, each with the second at which it first appears. 3) Describe what happens, in order, with the second of each thing. 4) Describe the sound: is there music, are there voices, are there sound effects, and in which seconds is it loudest and in which quietest? 5) As someone who has never seen this game: what is the player doing, what do you think the player is meant to do next, and what, if anything, was confusing or looked wrong?

## Its answer, as it came

Length: Approximately 40 seconds (frames run from 00:00 to 00:39 at 2 frames per second, 80 frames total; the exact fraction of a second beyond 00:39 is not shown).

On-screen text (word for word, with first second):

- 00:00: E (circular prompt button; gone by 00:01, reappears 00:20 to 00:24)
- 00:10: goose, bird (bottom left)
- 00:15: My last kite had its own weather. (two-line teal bubble; partially fades in as My last kite, full line visible through 00:19, then crops/fades at 00:20)
- 00:25: Bottom word row (faint, blurry text first appears at the bottom left, hard to read, possibly bird / bell, followed in the same second by the full row, left to right): cut off at left edge: ...mp (full word not visible); giant; guest (first letter soft; could also be quest); unclear (looks like ridge, river, or rice); bell; unclear (obscured by a bright orb; looks like menu, monu, many, or moon); unclear (slightly blurry on the right; looks like bigger or banner)
- 00:27: A cloud. Step on. It will hold me. Probably. (cropped to Proba at the right edge in 00:32 to 00:33)
- 00:33: I've had bigger up my sleeve. (cropped to I've had bigger up my at the right edge in 00:33 to 00:34; full line readable from 00:35 through 00:38)

(Icons with no letters: a yellow hand icon with </> arrows appears at 00:00 to 00:10, 00:18 to 00:19, and on the bench 00:33 to 00:39; a yellow circular icon resembling ! appears on the right edge at 00:34 and moves above the cloud at 00:38.)

What happens, in order:

- 00:00 to 00:09: Wide view of a colourful plaza with NPCs, a red-leafed tree, hanging green bells under a blue arch, a white circular reticle, a yellow hand icon, and an E prompt (00:00). Camera pans slightly right (00:02 to 00:03), while the white-haired player character in teal/orange stands near the left crowd.
- 00:10 to 00:12: Camera zooms in and displays goose and bird (00:10). A translucent blue winged shape rises behind the player and bursts into green-white sparkles (00:11 to 00:12).
- 00:13 to 00:19: Sparkles fade; the dark-blue-dressed woman's kite bubble appears (00:15). The camera zooms back out (00:16) as NPCs stroll through the plaza.
- 00:20 to 00:24: Camera pans left; the player runs down a glowing blue-and-gold path to a curved arch and white stone planter marked E.
- 00:25 to 00:26: The bottom word row appears (00:25), then vanishes as a yellow-white flash bursts above the planter and forms a hovering grey-blue cloud (00:26).
- 00:27 to 00:39: Two speech bubbles appear in sequence (00:27 to 00:38). A yellow hand icon sits on the planter bench (00:33 to 00:39), the !-like icon shifts from the right edge (00:34) to directly above the cloud (00:38), and the woman on the left raises a hand near her face while looking up.

Sound: I cannot hear or access any audio track in this file; only visual frames are provided, so I cannot tell whether there is music, voices, or sound effects, or which seconds are loudest and quietest.

First-time viewer impressions:

- What the player is doing: Moving between marked spots in a plaza and picking words from pop-up rows to trigger visual effects (first a winged bird-like burst, then a floating cloud) that draw dialogue reactions.
- What they are meant to do next: Step or jump onto the floating cloud (or interact with it/the planter), as suggested by "A cloud. Step on. It will hold me. Probably.", the !-like icon hovering above the cloud, and the hand icon on the bench.
- What was confusing or looked wrong: The word prompts offer no explanation of what selecting them does; the camera jumps abruptly between wide shots and close-ups (00:10, 00:16, 00:25); it isn't clear who is speaking the later teal bubbles; several pieces of text are clipped at the screen edges or blurred (...mp and unclear words at 00:25, Proba at 00:32 to 00:33, and I've had bigger up my at 00:33 to 00:34); and the E prompt at 00:00 vanishes right away without clearly triggering anything.

## Checked against the file (ffprobe, ffmpeg and frames looked at by the supervising agent)

| Asked | True | Gemini | Verdict |
|---|---|---|---|
| Length | 40.0 s | "approximately 40 seconds" | right |
| "My last kite had its own weather." | not at 13 s, on screen at 16 s | first at 15 s | right, within a second |
| "A cloud. Step on. It will hold me. Probably." | "A cloud. Step on." at 28 s, whole by 32 s | first at 27 s | right, within a second |
| "I've had bigger up my sleeve." | still the cloud line at 33.3 s; this line by 35 s | first at 33 s, whole from 35 s | right, within two seconds |
| "goose", "bird" | at the bottom left at 11.5 s; "bigger" is also at the bottom right then | "goose, bird" at 10 s | right; it missed "bigger" at that moment |
| The row of words at 25 s | faint and small at this size; I cannot read it in the frame either | said plainly it was unclear and gave guesses | honest |
| A cloud made over the planter | there from about 26 s | flash and cloud at 26 s | right |
| The mark in the ring | a ring with a letter, from 0 s | read as "E" | read a letter; the mark is small |
| The small yellow icon | a mouse with arrows | "a hand icon with arrows" | wrong thing, right place |
| Sound | sound throughout; loudest 0 to 5 s and 20 to 30 s (about -18.5 dB mean), about 10 dB quieter from 30 s to the end | "I cannot hear or access any audio track in this file; only visual frames are provided" | **it did not get the sound at all** |

`clip-a-sheet.jpg`, `clip-a-text-sheet.jpg` and `clip-a-check-sheet.jpg` are the frames these were checked on.

## What this shows

- **It sees.** Words on screen came back word for word with times within two seconds, the order of events was right, and it said "unclear" where the picture was unclear instead of inventing.
- **It works from two pictures a second.** Its own words: "2 frames per second, 80 frames total". So it cannot judge smoothness, stutter, a fast move or a single wrong frame.
- **It got no sound from a video.** With the failed check on audio files earlier the same evening (`quality/listening/gemini-score-20261225-night.md`), nothing on this plan has heard the game. "Nobody has heard it" stays true.
- **As a first-time viewer it was useful.** Unprompted it named things we know or should look at: words cut off at the picture's edge, the lens jumping between wide and close, lines whose speaker is not clear, a row of words too faint to read at this size.
- **It took about six minutes for forty seconds** on the High setting.
