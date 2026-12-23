Model: Claude Opus 5.6 (claude-opus-5-6)

# Task MF2 notes: faces in the Warden's scene

Brief: `docs/briefs/task-MF2.md`. 23 Dec 2026, Desmic's PC. Temp and the one build copy: `_scratch_review/mf2/`. Evidence: `quality/mf2/`.
Kept before any rebuild: `authoring/characters/people/mira-before-mf2-20261223.blend|glb|-rig.ts.txt`.

## Plan
- Mira's model (`mira_face_mf2.py` on the kept blend): lids closed by the skin itself (shape `blink`, mid-way shape), lash line drawn clean, cheek glint, hair speckle, a lower brow for resolve.
- Baker: smile was over-driven (-1.7: black holes at the corners); her hand over her mouth instead.
- She steps between, seen (`plant`), before her line.

## Done so far (23 Dec, 05:20)
- `mira_face_mf2.py`: new eyes on `mira.blend`, `mira.glb`, `rigs/mira.ts` (shapes `blink`, `blinkMid`, `browLow`; `eyeWide`, `lidTense` remade), cheek dent, hair speckle, the near-white collarbone
  lines on her chest painted as skin, shirt creamier. Tried and taken out: parting the hair's long edges (kinked curls, +4,500 faces).
- `real-people.ts`: her lids are driven by `blink`/`blinkMid` (`skinLid`), no ball shrinking. `people-acting.ts`: `resolve` (browLow), motions `stand`, `hush`, hands for both.
- `first-words-run.ts` / `first-run.ts`: step `between` at 39.6 (she steps in front of him), shots `between`, `back`, `own` moved; every later step 2.3 s later; baker's hand to her mouth. `wholerun.mjs` times.
- W06: the light by Zip's cheek in `seen` is `word-carrier-bud`'s halo sprite: it is on layer 5, and `glows()` only took layer 0 off. Now every layer goes (`unseen`), for the court air too.
- Builds in `_scratch_review/mf2/game-a` (`tools/probes/mf2-build.sh`). Probes: `mf2-run.sh`, `mf2-morph.mjs`, `mf2-pick.mjs`.

## Result (23 Dec, build b-ff9aebdba70b; stills, look runs)
- MR1-D4, D1222-41 mended: `quality/mf2/lids-shut-half-open-1920.jpg` (shut and held in the game itself). D1222-40, -46 mended: `scene-before-after-1920.jpg`, `-844.jpg`. D1222-42 mended: the baker, hand to her mouth.
- D1222-43 mended (first by MR1): she looks at the Warden through the line, and turns to Zip after it, now in a shot of its own from where he stands. D1222-44: lashes, hair speckle, cheek, chest edge mended;
  the outline of her curls is still cut in straight pieces near the lens (MF2-D1).
- W06 mended: `zip-seen-light-before-after-1920.jpg`. The hold on bowed Zip (`loss`) kept.
- Her soles were tipped in the first 1920 run (b-2f7d3cc5a75c); `FootL/R` in `APART` level them; both sizes seen again in b-ff9aebdba70b (`feet-after-1920.jpg`).

## New faults, not mended
- MF2-D1: Mira's curls, seen within about a metre, are straight-edged at their outline. The lids sheet and the `back` shot. Needs her hair remodelled.
- MF2-D2: a townswoman's shut lids (`actor-woman`) are flat shapes with a broken edge at 0.6 m; the play never goes that near. Seen in b-ff9aebdba70b by `mf2-morph.mjs --who actor-woman`: `quality/mf2/town-lids-shut-near-1920.jpg`.
- MF2-D3: as she stands in the `between` shot no contact shadow falls under her feet, so the rear one reads as a little off the paving when enlarged: `quality/mf2/feet-after-1920.jpg` (b-ff9aebdba70b).
