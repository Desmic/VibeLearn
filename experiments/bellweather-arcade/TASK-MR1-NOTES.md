Model: Claude Opus 5.6 (claude-opus-5-6)

# Task MR1 notes: Mira's line in the Warden's scene is acted and seen

Brief: `docs/briefs/task-MR1.md`. 22 Dec 2026, Desmic's PC. Temp: `_scratch_review/mr1/` (builds game-<label>). Evidence: `quality/mr1/`.
Tools: tools/probes/mr1-build.sh (copy build), mr1-scene.mjs (stills by the run's clock, takes the lock itself), mr1-sheet.py.

## Done
- b0 = the tree before any change (git cf51066).

## Next
- before strips: library and meshy, both sizes.

## What the before run shows (quality/mr1/before-library-844, build b0, times are the scene's clock)
- Voices as heard by the page's meter: ask 5.3-6.9; offer 12.3-20.5 (the joke's cut at 18.2 is across it); either 24.8-26.8 (its step is 22.4: the
  Warden waits for nothing on screen, two shots pass first); W "He wants the new words." 35.5-36.8; "They're mine!..." 38.5-41.2; Zip's joke has no clip.
- W12/W05: 38.6-39.4 her left hand is up, palm out, by her head (offer's clip), never on her chest; right arm cut by Zip's shoulder; 39.8-41.0 the
  shot is Zip's (a loose hand of hers at the right edge); 41.4-42.2 back to her in profile, arm still out; 43.0-44.6 she has left: sky, a kite and a weather vane.
- W09: the offer is up through the joke's shot to 20.8 and falls to a sliver as Zip's line comes; Zip's joke stays up through two cuts (22.8, 23.8-25.3).
  Her line's painted copy moves three times (39.0, 39.8, 41.4, 42.2).
- W13/W06: 39.8-41.0 an amber lamp glow beside his cheek, a dark awning behind his hair. W07: 45.0-50.1 she is a small red shape under the robe, then a white ball.

## Done (source changed, build m3)
- kit/motion-layers.ts layHand; people-acting.ts motion `mine`, PEOPLE_HANDS, softer `resolve` shapes, ballShut; real-people.ts `userData.directed`, hands, lids.
- first-words-run.ts new shots own/walk/loss, new steps; first-run.ts line ends before its cut (the clock waits for the voice); light behind her first.
- court-scene.ts + court-acting.ts: the old man's graveSee/graveLost/graveStill. tools/wholerun.mjs: the scene's still times.
- A survey probe of mine held the lock about 2.5 min (rays through every mesh); stopped by its pid, lock given back; now bounded and self-closing.

## PAUSED 22 Dec, about 17:58, for the owner's Windows restart (nothing of mine running, no lock held, tsc clean)
Seen so far: build m3 at both sizes (quality/mr1/m3-play-844, m3-play-1920). Build m4 is made and has NOT been watched.
- m3, right: her palm lies on her from `mine` to the end of the look; one shot holds the whole line and 2 s after; the hand held low is in
  the frame; she is large walking out (47.8-51.6); one line at a time in the stills looked at (at 844 "He" of her line before was still drying
  at the cut, 39.8); Zip's shut eyes large (54.4-56).
- m3, wrong, and what m4 changes for it (unseen): palm ~5 cm low (raised); her brows still a little worried (knit .9, wide 0); she turned to Zip
  so far her face was lost (LOOK.turn .32 -> .12, lens further round to Zip's side: own [1.25,1.2,1.5]); half of Zip's face at the frame's left
  edge at 844 (same lens change); hand crossed her mouth at the cut, 39.8 at 1920 (`give` now starts .4 s before the cut `own`); the light at the
  end a hard ball 52.6-53.4 (smaller, softer); lamp glows by Zip's face in `seen` (47.4) and `loss` (`glows()` in first-run.ts hides halo points in
  near shots by layer); Zip's head cut by the top bar in `loss` (lens nearer, looks higher); line taken down .75 s before a cut (was .6);
  the old woman behind Mira (court actor `woman`) grinned through the line (graveSee/Lost/Still for her as for the old man; all the
  court wears graveSee/graveLost before the emptying).
- Voice, seconds by the page's meter in m3: ask 1.5; offer 12.3 to about 20 real (the scene's clock waits at 17.6 for it); either 2.0; "He wants
  the new words." 1.2; "They're mine!..." 2.7 (clock 40.2-42.9). The scene's clock 59.7 s took 63.9 s real. (Not frame timings.)
- `?mine=meshy` no longer plays the Meshy clip in her line: the scene directs `mine` whatever the switch says. The before strips have it.
Half done: `stung` (his face after "You do not know either.") still uses the old faceShot: he is small, her arm fills the right edge. `nearShots`
in first-run.ts names `stung`, but that step's shot is `either`, so the lamp glows are not hidden there. Wants a near shot of its own, side from the survey.

Runs that were queued and must be re-queued (all look runs, from experiments/bellweather-arcade):
1. for s in 844x390 1920x1080: VL_LOOK=1 bash tools/probes/mr1-run.sh m4 m4 "-" $s "8:26:1,26.5:39:1,39.2:60:0.2"
2. VL_LOOK=1 node tools/probes/mr1-survey.mjs --root ../../_scratch_review/mr1/game-m4/out --out ../../_scratch_review/mr1/sv1 --at 25.6,46.6 --who zip --dist 1.6 --up 1.28 --eye 1.36 --lens 24 --az "-55,-35,-15,5,25,45"   (never finished once)
3. VL_LOOK=1 bash tools/probes/mr1-run.sh b0 before meshy 1920x1080 "35.4:46:0.2,46.5:55.3:0.8"   (the one before strip still missing)
Exact next step: run 1, look at both sizes (sheets: MSYS_NO_PATHCONV=1 python tools/probes/mr1-sheet.py out.jpg cols width dir t0 t1 /step), then 2 for `stung`
and the lamps, change, build m5 (`bash tools/probes/mr1-build.sh m5 b0`), look again at both sizes. Then paired sheets, a last build of the whole tree.
Machine: until 17:52 on 22 Dec thirteen stuck installer processes took about half this PC's processor (since 16 Dec). They are stopped now.

## Resumed 22 Dec 18:12
- m4 watched at both sizes (quality/mr1/m4-play-844, -1920). Right: her line framed against the wave, palm on the breastbone, Zip out of the frame, nothing in her
  place; the light at the end smaller; the lamps' halos gone. Wrong: the line before still half dry at the cut (clear .75 -> 1.05); a light by Zip's cheek in `seen`
  (`word-carrier-bud`, the play's own glowing buds: now hidden in near shots); her eyes on Zip 13 degrees high (looks are measured from the neck: .24 m lower now),
  body turn .12 -> .22; the grinning old woman behind Mira is the BAKER (painted-life's, not the court's `woman`): `crowd()` in first-run.ts directs the street's faces
  from `come` to `free` (F.crowd; graveHer for the baker). `stung` is a near shot of its own now (sv1: clear at 5-25 degrees off the Warden's line).
- before-meshy-1920 taken: all four before strips are there. mr1-morph.mjs: a face held with its shapes set by hand. m5 was only surveyed; m6 has all of this.
- m6 watched at 844 (quality/mr1/m6-play-844): `stung` near and clear; lines gone before each cut; her eyes on Zip; no light by his cheek in `seen`. Left: the baker still
  smiled a little (paint): now she also bows her head (F.crowd.of.baker.down); a sliver of Zip's arm at the left edge of `own` at 844: at [.09,..].
- m7 = the WHOLE working tree at 19:38 (everybody's edits), id b-513e6bab9539. Final runs: quality/mr1/after-play-844 and after-play-1920 (0.1 s through her line).

## Defects found (outside this task)
- (none new filed yet; see the report) her line's paint lies over the hanging bell sign at 844 in `own` (air-letters places it: src/kit/air-letters.ts, not mine).

## Final state (builds m8, m9: the whole working tree; m9 id b-7f6334221919)
- m7 showed a scrap of the line before at 39.9: `give` sat between the line and the cut, so the wait began too late. `give` now has `wait: true`; gone by 39.5 (m8 1920, m9 844).
- The light gathers as it goes to his hands (it still blooms round and white for about 0.5 s, 53.0-53.4).
- `own` looks lower (1.23), her low hand held higher: both hands in the frame at 844 (handR y .79 of the height; the bar starts at .925).
- Evidence kept: quality/mr1/final-play-1920 (m8), last-play-844 (m9), last-play-1920 (m9, queued), before-*.
- Queued last: mr1-morph on Mira's shut lids (ballShut .93 against 1 and .88).

## Done (22 Dec, 21:10). Final build m9 (id b-7f6334221919) watched at both sizes; tsc clean; nothing committed.
- Evidence: quality/mr1/pair-844.jpg, pair-1920.jpg (before | after), last-play-844, last-play-1920, lids-shut-before-top-after-bottom.jpg.
- AV4-W12, W05, W07, W06, W09: mended in stills. W13: mended for Zip's face; a small lantern ball still sits by Mira's chin in `look` (1920, 44-45).
- Lids: white corners gone (eye shrinks to .93; .88 adds nothing). The lid is still a flat brown oval, darker than her skin: that is the model's paint.
- The sign overlap noted above under "Defects found" is gone in m9 (`own` looks lower, the line now sits on the wave at both sizes).

## Defects found
- MR1-D1 (b-7f6334221919, 844, 18.8-21.3): Zip's joke is painted across his and Mira's bodies in the wide shot (faces clear); in m7 the same line stood at the top, so the placing varies by run. src/kit/air-letters.ts. Open.
- MR1-D2 (same, both sizes, 53.0-53.4): Mira's light blooms to a round white ball for about 0.5 s. src/first-run.ts glow/glowBack. Open.
- MR1-D3 (same, 1920, 44-45): the lantern by her chin. Open.
- MR1-D4 (same): Mira's lid colour, and the baker's painted smile. Need the models' textures. Open.
