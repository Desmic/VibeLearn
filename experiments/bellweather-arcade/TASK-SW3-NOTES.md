Model: Claude Opus 5.6 (claude-opus-5-6)

# Task SW3 notes: dropped words, the rest

Brief `docs/briefs/task-SW3.md`. 22 Dec 2026, on the PC. No git changes.

## Setup
- Builds `bash tools/probes/sw3-build.sh <label>` -> `_scratch_review/sw3/game-<label>` (node_modules a JUNCTION: never remove). Runner
  `bash tools/probes/sw3-run.sh <list>` (takes the lock). List lines: `_scratch_review/sw3/mk.sh <label> <cost|prof|stills|gap> <844|1920>`.
- Probe `tools/probes/sw3-fall.mjs` (six words 3 s apart from one spot; gap mode uses the new `?pf3=gap`). `_scratch_review/sw3/ana.mjs` reads a profile.
- b0 = before (b-17e8aef3fce2). s1 = first version (b-f00796ae4a76).

## What was built
- `src/kit/letter-blocks.ts`: blocks kept and reused, made ready ahead (`warm`); a row's letters have slots and never rest on each other.
- `src/kit/lens-depth.ts`: the last picture's depth, small, read back without waiting. `src/main.ts`: `__vlSceneDepth` (one line).
- `src/city/word-place.ts`: SW2's weighing, a slice a frame, with the depth and the older words. `src/city/play.ts` uses it (tickPlacing, land, stones, frameCrossing).
- `src/kit/air-letters.ts` + `src/hud-world.ts`: `AirRect.stay`. Data: PLAY_STONES.
- `src/kit/loose-letters.ts`: letters pooled and always in the scene (hidden), like the blocks.

## Measurements (main-thread ms of the worst frame over that moment's normal frame; 48 frames from the send)
Before (b0), order bridge kite lantern garden dolphin moon. The frame that waited was the send's own:
- 844 pass 0: 89.7 19.1 29.0 18.8 36.1 88.5 | pass 1: 37.5 10.3 12.1 15.3 20.1 7.9
- 1920 pass 0: 69.8 16.9 92.4 69.0 34.5 15.7 | pass 1: 25.7 5.3 23.1 16.7 29.4 8.4
- What it was (b0 profile, 1920, BRIDGE, 77 ms): choosing the place 57 (asking the ground 36, walking the whole scene 9), painting
  the letters 7.5, making the blocks 8; the frame after: the program gate 3-6.
s5: the send costs 0.3-1.7 ms.
- 844 pass 0: 19.7 4.3 1.6 5.1 11.9 10.9 | pass 1: 13.4 9.2 4.0 9.8 36.7 5.5 | pass 2: 9.1 7.7 10.4 7.5 6.5 12.1
- 1920 pass 0: 17.6 4.6 4.4 7.3 7.0 7.2 | pass 1: 11.2 4.4 7.7 5.2 4.3 9.6 | pass 2: 13.7 5.3 3.6 7.8 13.0 7.8
- Many of those worst frames are 17-47 frames after the send, when no weighing runs; s7's probe also measures "quiet" windows and
  `peak` (this work's own dearest frame), to tell ours from the scene's.
- s5-walk-1920: GARDEN lay half in the arch's dark (transparent, so not in the depth). s7: unsolved problems' blocks count as bad ground.

## Final state (build sC, b-daf90856c3e8; sB is the same code with other placing weights)
- Cost, ms over the usual frame, worst of 48 frames, bridge kite lantern garden dolphin moon:
  - 844 (sB): 18.5 6.7 4.2 4.4 5.2 6.7 | 11.7 1.6 7.3 5.5 4.1 4.0 | 7.2 8.0 8.5 3.2 4.7 8.3. Quiet windows 2.5-5.1.
  - 1920 (sA): 18.9 6.8 17.6 6.9 6.2 6.7 | 11.7 6.4 12.1 5.2 9.6 3.6 | 10.6 9.1 7.6 8.4 2.2 14.0. Quiet windows 3.1-12.9.
  - This work's own dearest frame (`peak`): 1.2-5.3 ms in those runs. First word: the letters' own shot makes every frame dearer
    (844: usual 14.8, median during it 22.9), and his line is painted (about 9 ms more once).
- `facade.ts` `sealPockets` (13 ms, on the first ground question after a solid comes or goes) is asked while nothing falls.
- The player's own steady view is remembered (`ownView`); a word said while the lens is elsewhere is weighed for that view, with the
  depth picture carried over (`DepthView.to`). Unsolved problems' blocks (the arch's dark) are bad ground.
- Gap: `?pf3=gap`; BRIDGE crosses, EGG is too short. Sheets `quality/sw3/gap-s8-844.jpg`, `gap-s8-1920.jpg`, `gap-sA-short.jpg`.
- Weak: people walk over letters after they land; EGG's line moves once as the lens goes back past his head.

## Newest: build sE, b-f264808633aa (22 Dec 12:50) is the current code; it replaces "Final state" above
- After sC: weights seen 14, him 12, over 12, thumb 6, ground 8, old 2; `poor: -40, rest: 40`: a poor place found for a remembered view waits
  up to 40 frames for the lens, then is weighed once more (`placeWord(word, again)`). At GARDEN in both 1920 walks it ran, but the lens
  was still not the player's own, so the second weighing also used the remembered view. GARDEN was whole both times.
- Cost on sD (the same code but for that second weighing's lens), ms over usual, bridge kite lantern garden dolphin moon:
  - 844: 13.4 5.1 4.2 6.5 3.4 8.0 | 10.3 7.0 5.7 3.9 5.1 2.7 | 14.3 3.2 6.5 4.6 7.0 8.9
  - 1920: 11.5 9.1 5.2 4.4 6.6 7.3 | 7.9 5.1 7.3 5.1 11.9 5.3 | 13.7 6.4 6.8 7.9 4.5 3.3. Peak of this work 1.0-4.8 both sizes.
  - Quiet windows: 844 3.1-14, 1920 2.6-10.6. Cost not run on sE; its `peak` in the stills and walks is 1.4-4.0.
- Sheets: sheet-sE-844, sheet-sE-1920, sheet-sE-walk-844, sheet-sE-walk-1920 (two runs), gap-sD-1920, gap-s8-844.
- Open: LANTERN close to the frame's right edge after a turn; walkers over letters; first word over 8 ms.
