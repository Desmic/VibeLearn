# FM1: review for landing (24 December 2026)

**Verdict: land with notes.** The new files are code nothing calls, and by reading they compile against the committed tree. Do NOT run the wire script into the game yet: in the task's own run in the real game a stone pillar stands in front of the "one voice" shot (FM1-L1), and three other points below want mending first.

Judged by reading only. No program was started.

## The main news: the queued runs have finished, and the notes do not say so

The notes and the report say "NOT seen: any of it in the game". Two of the three queued runs ended after the notes' last entry.

- `_scratch_review/fm1/pass1.log` (Intel, Low, 844x390), rc 0, "all as asked". A tap, four taps, a brush, a hand on the edge, a short key, Escape and Shift all leave the film running. A hold passes it. Zip is whole, control is given, and the finger or key still down does not reach the game.
- `_scratch_review/fm1/look-1920.log` (RTX, High), rc 0. Stills from 9 to 19 s and 34 to 47 s are in `_scratch_review/fm1/look-1920/`. All eight bells were found.
- `look-844.log` was still waiting in the queue at its last line (02:22).

I looked at 17 of the 1920 stills. No sheet of them has been made for `quality/fm1/`.

## What I read and looked at

- Whole: `src/film/town-saying.ts`, `src/film/saying-sound.ts`, `src/worlds/first-words-saying.ts`, `src/kit/hold-to-pass.ts` (committed in B8), `tools/probes/fm1-wire.py`, `fm1-build.sh`, `fm1-pass.mjs`, `fm1-film.mjs`, `fm1-stage.mjs`, `fm1-hold.mjs`. `fm1-line.mjs`, `fm1-sound.mjs` and `fm1-sheet.py` were only searched for keys and addresses.
- The files it is to be joined to: `src/opening-film.ts`, `src/film/cast.ts`, `src/worlds/first-words-film.ts`. Also `src/run/resume.ts` (SV1), and parts of `src/film/film-sound.ts` and `src/sfx.ts` with their diffs.
- Notes, brief, `report-1.txt`, `words.txt`, the logs, and "For FM1" in `TASK-SV1-NOTES.md`.

## The sheets (`experiments/bellweather-arcade/quality/fm1/`)

- `stage-awake.jpg`: a bare floor with load, cloths, flock and specks of people. Bears out the notes. The real place looks different (FM1-L3).
- `stage-saying.jpg`: man, bells, child and youth, and the woman holding a hand out to him, on a bare floor. Bears out the notes. It also shows the coloured boards of FM1-L2 behind the bells.
- `stage-saying-mended.jpg`: the child now looks up at the youth (D1 mended); her hand stops short of the man (D2 still open). Bears out the notes.
- `line-sea-and-sky-old-over-new.jpg`: old lens yellow sky, hard edge, then a sudden blue; new lens blue throughout with a soft horizon. Bears out the notes.
- `hold-half-held-bare-page.jpg`: a brushed ring half closed, with light coming in at the edges. Bears out the notes.
- `sound/levels.txt` agrees with the report. I cannot hear the wav files.

## Does it do what the notes claim?

- **The clean first sight: yes, in the game.** Stills at 10.5, 11.5 and 12.5 s have no straight line across the city, and the sky is blue throughout. This supports closing FS1-R11 and FZ1-D4 once it is joined.
- **The film stays: yes, in the game**, by the logic run.
- **The bells shot: good.** The old gate's arch frames the bells and the two ringers. The bells swing.
- **One voice: not yet.** See FM1-L1.
- **The town awake: partly.** Flock, hoist arm and people are there. The cloths are wrong (FM1-L3).

## Defects

None stops the files from landing, because nothing calls them. L1 to L4 should be mended before the wire script's edits go in.

1. **FM1-L1, before joining. A pillar covers the "voice" shot.** `src/worlds/first-words-saying.ts` line 54 (first key, 43.45 s) and line 55. In still 43.50 a stone pillar covers the right 40 % of the picture. The youth the child speaks to is hidden but for a forearm and scraps of cloth that poke through the stone, so the child speaks to a wall. At 44.00 the pillar still covers most of the right half, with a round see-through hole in it. It is clear from 44.5 on. The words begin at 43.25, so nearly half the saying plays against it. The stage had no gate, so it could not show this. TN1's new gate may move the pillar: agree the lens with TN1.
2. **FM1-L2, before joining. Stray cloths and the hoist after an early pass.** `src/film/town-saying.ts` lines 46 to 51, 96 and 112. The hoist and the five cloths are visible from the moment they are made. They are hidden only when the film leaves the stretch from 11 to 19 s. Pass the film before 11 s (a hold counts from 2.5 s) and `awake()` sees no change (`on === waking`), so it hides nothing. The boards and the hoist then stand on the south and west rim through the last shot (2.2 s), until control. By the numbers the cloth at bearing 2.95 is inside that lens. Proof on the stage: the pink and teal boards behind the bells at 42.50 and 43.20 in `stage-saying.jpg`. The logic run passed the film only after 19 s, so it could not meet this. Mend: set both invisible where they are made.
3. **FM1-L3, before joining. The cloths do not hang over the edge.** `src/film/town-saying.ts` lines 95 and 107. `rim()` finds where walking ends, which is inside the parapet, and .55 m more does not clear the wall. In stills 17.5 to 19.0 they are flat orange, white, teal and pink boards standing in the terrace and cutting through the parapet. The 8 to 12 m that should fall are inside the rock.
4. **FM1-L4, before joining. The bells and the crowd can be silent for the whole film.** `src/film/saying-sound.ts` line 102 asks for the sound once, `const A = audio()`, when the cast is built. `audio()` gives null in Chrome without `setSinkId` (a phone on a plain http address) until the device has answered, and the timer that works the sound out is then never started (line 109). If the context is replaced later, it keeps the closed one. `film-sound.ts` handles both through `onNewSound` (its last lines); this file does not. The film itself never waits on the device, so FS1-D5 is respected.
5. **FM1-D2, open, known to the worker.** In the game too (44.5, 45.5) her hand stops in the air before his chest.
6. **Nit.** The flock (`first-words-saying.ts` line 92, `big: 2.3`) reads as folded paper triangles at 17.5 to 18.5 s.
7. **Nit.** In the bells shot the blank dark back of the bell sign stands in the middle of the bells (42.5, 43.0). `cast.ts` line 105 hides signs only between z -13 and -5.5.
8. **Nit.** `src/opening-film.ts` as wired: Escape held for 1.4 s passes the film, because `hold-to-pass.ts` line 48 does not leave Escape out. SV1 leaves it out in its own listener.

## `src/kit/hold-to-pass.ts` (landed in B8)

Read whole. I found nothing wrong in it beyond the Escape point, which is the owner's choice to make. It names no person or place of this game. It takes one hold at a time. A page that stood still does not count as held. What is still held after the pass is kept from the next scene until it is let go. A button named `pad:` is not kept that way; its header promises that only for fingers and keys, so HN1 must see to it.

**Is it used nowhere?** Not quite. `src/run/resume.ts` lines 6 and 77 (SV1) use it for the Warden's scene when it has been seen before. But nothing in `src` calls `buildComingBack`, so nothing a player meets uses it yet.

**Does the film still end on a tap? Yes.** `src/opening-film.ts` line 68: any `pointerdown` or `keydown` after 2.5 s calls `skip()`.

## What SV1 asks

"The film still ends on any tap after its first seconds (`holdInput`). The mark `film` is kept; the hold is FM1's to join." Not done in the checkout. It is written in `fm1-wire.py` and passed its run in FM1's own copy.

## The wire script

`tools/probes/fm1-wire.py` writes only into a folder path with `fm1` in it, and only checks elsewhere. I looked for the known fault (a value read before it is made) and found none. `saying` is built after `crowd`, `man`, `child`, `place` and `yawTo`; `pass` is declared before `holdInput`; `roomForSaying(FILM)` stands after `FILM`. By reading, its places are still in the three files. All of board 5's times and the hand-over are moved together by 1.6 s. The other readers of the film's times that I found (light plan, sound, first run) read them while running, so they follow.

When it is joined, `ha1-skip.mjs` and `fs1-start.mjs` need the hold; the notes give the exact lines. Control comes at 65.0 s, not 63.4.

## Imports against the committed tree

All exist in committed files: `Turn`, `Townsperson`, `layHand`, `HandHold`, `HandShape`, `FILM`, `audio`, `canSound`. `sfx.ts` has unlanded FS1 lines, but not on these names. No other task has to land first.

## Owner's points

- Nothing explains what is seen. No card, no button. The ring is drawn where the finger is, only while something is pressed.
- Passing the film needs the player's own hold. The saying does not end a scene or touch Mira.
- No reworded line. No voiced line changed.
- New lines and facts, for Desmic when he plays: the town's saying "We are here because we say so." (chosen by the supervisor), said by five townspeople in `VOICE_LINES`. No clip exists; in the film it is a wordless chorus.

## Files

No changed known file carries an FM1 mark, so there are no hunks to sort. New files, all wholly FM1's:

- `src/film/town-saying.ts`: the town awake and the saying; nothing calls it.
- `src/film/saying-sound.ts`: bells and crowd; used only by the file above.
- `src/worlds/first-words-saying.ts`: the data and the words.
- `tools/probes/fm1-build.sh`, `fm1-film.mjs`, `fm1-hold.mjs`, `fm1-line.mjs`, `fm1-pass.mjs`, `fm1-sheet.py`, `fm1-sound.mjs`, `fm1-stage.mjs`, `fm1-wire.py`: tools.
- `TASK-FM1-NOTES.md`: the notes. They need one more entry: the two finished runs and FM1-L1 to L4.

Keep out: `quality/fm1/sound/bells.wav`, `crowd.wav`, `together.wav` (sound files wait for the owner).

No secret found in what I read.

## Not verified

- That it compiles: I read the names and the worker's report of a clean type check; I ran nothing.
- The sound: nobody has heard it.
- 844x390 on the RTX: that look run had not finished. The logic run's pictures at that size are Low.
- Anything in motion: I saw stills. Whether mouths and voices feel together is unknown.
- Which object the pillar in FM1-L1 is. It looks like the old gate; I did not trace it.
- FM1-L2 in the game itself: worked out from the code and the stage sheet.
- Whether the film's rule "no face twice", which left two of the crowd out of the voice shot (look-1920.log), leaves somebody speaking to nobody.

## Second reader

By reading only; nothing was run. I looked at nine of the 1920 stills in `_scratch_review/fm1/look-1920/` (18.0, 19.0, 34.0, 40.0, 42.5, 43.5, 44.0, 44.5, 45.5) and `quality/fm1/stage-saying.jpg`.

1. **FM1-L1, the pillar in the voice shot: HOLDS, and it is worse than "the lens is in the wrong place".** The pillar is now identified: the north-west end pier of the arcade that stands today (`src/city/way-dress.ts` lines 206, 207, 249, 254, with `block` [-.6, 4.2, -6.3, -3.4] from `first-words-play-problems.ts` line 34 and `OA_ARCADE` in `first-words-city.ts` line 869). By those numbers the pier is x -1.32 to -.42, z -7.5 to -7.08. The youth stands at (-1.08, -7.72) (`first-words-saying.ts` line 66), .22 m from its face, so part of his body is in the stone: that is why a forearm sticks out. The lens also passes through the arcade's west wall (x -1.32 to -.9) between 43.6 and about 44.3 s. Moving the lens alone does not mend it: move the youth too, or join TN1's gate first.
2. **FM1-L2, cloths and hoist after an early pass: HOLDS.** `longCloth` and the hoist are made visible; `awake(61.2+)` finds `on` and `waking` both false and hides nothing (`town-saying.ts` line 112). In the last shot the cloth at bearing 2.95 is about 28 degrees off the lens's axis, inside its half width of about 38 at 16:9.
3. **FM1-L3, the cloths are boards in the terrace: HOLDS.** Seen at 18.0 and 19.0: flat orange, green and pink boards, the pink one cutting through the parapet.
4. **FM1-L4, sound asked for once: HOLDS.** `saying-sound.ts` line 102 is a `const`, line 109 starts the timer only if it is there, and `audio()` is null in the committed `sfx.ts` too when Chrome has no `setSinkId` and the device has not answered. The film does not wait on the device, so FS1-D5 is kept.
5. **FM1-D2, her hand stops before his chest: HOLDS** (still 45.5).
6. **Nit, the flock: HOLDS** (still 18.0: plain white folded triangles).
7. **Nit, the dark back of the bell sign: HOLDS** (still 42.5). The same kind of dark board stands behind the people at 44.5 and 45.5.
8. **Nit, Escape held passes the film: HOLDS.** `hold-to-pass.ts` line 48 does not list it and the wired `browsers()` does not either. `run/resume.ts` line 74 leaves it out for the Warden's scene.
9. **Nit, the notes are behind: HOLDS.** `pass1.log` ends "all as asked, rc 0"; `look-1920/log.txt` ends "done". `look-844.log` was still waiting at 02:32.

**Imports:** `Turn`, `Townsperson`, `layHand`, `HandHold`, `HandShape`, `FILM`, `audio`, `canSound` are all in committed text (the diff of `sfx.ts` does not touch the last two). Nothing else has to land first. No FM1 file is a known file, so there is no diff to sort.

**Special points.** `src/kit/hold-to-pass.ts`: nothing wrong found beyond Escape. It is used by `src/run/resume.ts`, but nothing calls `buildComingBack`. The film still ends on a tap: yes (`opening-film.ts` line 68). SV1 asks only that the hold be joined: written in the wire script, not done in the checkout. No line reworded; five new `VOICE_LINES` with one text. Nothing explains what is seen.

## Staging risks

- `quality/fm1/sound/bells.wav`, `crowd.wav`, `together.wav`: keep out. Stage by file name, not by folder.
- `src/film/town-saying.ts`, `saying-sound.ts`, `src/worlds/first-words-saying.ts`: land the three together; the first imports the other two.
- `tools/probes/fm1-wire.py`: lands as a tool only. Do not run it on the checkout; it refuses to write there.

## Missed

- `TASK-FM1-NOTES.md` line 73 gives the old gate as z -5.3 to -3.5. The arcade that stands runs z -7.5 to -2.8 (`way-dress.ts` line 207). That wrong figure is the cause of L1. With TN1 joined the arcade is hidden, and by TN1's notes its walls end near z -5.3, south of the lens and the youth: so join TN1 before FM1, or re-block the shot.
- `tools/probes/fm1-wire.py` line 6 writes only where a folder is named exactly `fm1`. `jb1-meet.py` line 40 gives it `dry/fm1-copy`, which it refuses, and any joined copy under another name is refused too. The guard must be loosened before the joined build.
- `src/worlds/first-words-saying.ts` line 44 with `first-words-film.ts` line 77: once joined, the man is told to look at his tower "as if asking it something" at 41.2 s and the first bell rings at 41.7, and his close shot is cut at 42.3 instead of 44.0. The quiet question of board 4 shrinks from 2.8 s to half a second. A directing choice; the notes do not say it.
- `src/worlds/first-words-film.ts` line 11 and `src/opening-film.ts` line 18 still say a tap skips; the wire script changes the behaviour and leaves both comments.
- At 44.5 s a second, thin column still stands right behind the youth (still f-44.50.jpg). The shot is not fully clear until later. I did not prove which object it is.

**Final verdict: land with notes. The new files may land as they are; the wire script's edits wait for L1 to L4.**
