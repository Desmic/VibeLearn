# Task P1-K2: the year-4000 court, second pass (fix what P1-K left weak, place the rest of the kit, first behaviour)

## Why
P1-K landed on main (fe7ae1d; your predecessor's notes: `experiments/bellweather-arcade/TASK-P1K-NOTES.md`, report
summary below). The court now reads as year 4000 in software GL and on the RTX 3060 (both bench views at the 144 Hz cap
with the kit on; frames in `/mnt/user-data/uploads/VibeLearn/_scratch_review/gfx/kit-on-*.png` and `kit-off-*.png`, and
`/tmp/claude-0/rtx-kit.jpg`). Desmic's bar is unchanged: "adult arcane like with our twist on it, world feels like art
feeling", "immersion is required". The supervisor's review of P1-K found these weak spots, which are this task:
- A crook lamp stands in the middle of the courtyard's walking path (RTX frame `kit-on-courtyard.png`); new kit pieces
  may have no collision, so Zip can walk through them.
- The navy canopy supports are still the dark vertical at about 68% of hero-vista's width (bible "feels like art" rule 6).
- The lower-town terrace cards read flat and their stepped silhouette reads like a stepped pyramid (a real-world
  monument shape we do not want); they should read as terraces of a town: oval windows lit gold, ribbon bridges, kites.
- Door, window, bridge, bell and kite pieces are built but not placed; no hard-light bridge toward Blossom Isle.
- No behaviour: the lamps do not brighten near speech and get no dusk halos (lamp marks are collected before the kit
  loads); the spires do not print their words at dusk.
- Brass and alloy are Lambert with a sheen; the bible asks for a stepped specular band.
- The pixel-change measurement includes clouds and sun moving between captures (2.5% run-to-run noise with the kit,
  0.35% without): measure at a fixed game time.

Read first: `ENV4.md`, `docs/WORLD-BIBLE.md` (sections 2, 3, 5), `docs/skills/bellweather-look.md`,
`TASK-P1K-NOTES.md`, `src/court-kit.ts`, `src/kit/kit-pieces.ts`, `src/worlds/first-words-court-kit.ts`,
`tools/assets/build_kit.py`, `kit_textures.py`, and how lamps, halos and dusk are wired today (`lumen.ts`, the lamp marks
in `main.ts`, `first-words-moods.ts`).

## What to build, in order (finish and verify each before the next)
1. **Nothing stands in the way.** Every kit piece placed in the court gets a collider that matches its footprint (posts,
   bench, lamp foot); move any piece that stands in a walking line (the courtyard lamp first) to the edge of the paving.
   Check with a walk-through: Zip's walk paths from the flow test and the bench poses; no piece within 0.6 m of a path's
   centre line, none closer than 1 m in front of a sign, a door or a speaker's mark.
2. **Measure honestly.** Make the pixel-change capture wait for, or set, a fixed game time and fixed cloud phase, so two
   runs of the same build differ by under 0.5%. Re-measure P1-K's table with it (era=0 vs kit) before changing anything
   else; this is your "before".
3. **The dark vertical goes.** Replace the arrival canopy's dark navy supports with bell-flared bellbrass posts (kit
   material, bible shape rules), keeping the canopy and its collision. Check rule 6 at the four bench views.
4. **Place the rest of the kit in the court, from data:** oval doors and windows on the court's plain walls (one rare-word
   piece per building, the rest calm), a hard-light ribbon bridge from the court's edge toward Blossom Isle that ends a
   little way out in flickering lattice (the Old Bridge's stub idea, bible section 3 item 6), and two or three kites over
   the lower town. At most three bright accents in any bench view; one focal point.
5. **The lower town reads as a town.** Rebuild the terrace cards: irregular terraces of saidstone with oval windows lit
   gold, ribbon bridges between them, roofs that curl; no stepped-pyramid silhouette, no symmetric ziggurat. Keep it to
   one or two draws per layer; check they read at High and Low.
6. **First behaviour, cheap:** kit lamps register as lamps (dusk halos like the old lanterns); a lamp brightens about 20%
   while a line is being spoken within 4 m of it (read whatever "someone is speaking" signal already exists; do not
   change the speech arbiter); the spires print a faint line of glyphs at dusk. All behind data, all off on Low if costly.
7. **Stepped specular band** for bellbrass and alloy (bible materials table), in the shader allowlist; `shadersafe`
   must stay clean.

## Constraints
- Worktree `/tmp/claude-0/wt-p1k2` (branch `p1k2`, off main fe7ae1d), scratch `/tmp/claude-0/P1K2`. You own the kit files
  above, `src/court-kit.ts`, `src/worlds/first-words-court-kit.ts`, `tools/assets/build_kit.py`, `kit_textures.py`, new
  files under `public/props/kit/` and `authoring/props/kit/`, the canopy's dressing, and lamp registration.
- Stay out of: `src/kit/sayings.ts` and sign rendering, speech, guide, loud, toasts and townsfolk greetings (worker P1-V2);
  the stops, Gate, relay, bard and great bell (`src/worlds/stop*`, `src/story.ts`; worker P1-L2). One-line hooks in
  `main.ts` are fine; list them.
- Budgets: the court's total added draws (P1-K plus yours) under 60 and triangles under 150k on High; phones get LOD1 and
  fewer pieces. Texture memory for the town under 70 MB (P1-K estimate: 60 MB).
- Never two game instances per lock; one game lock (`flock -n` on `/tmp/claude-0/game.lock.1` or `.2`) for anything with
  a browser. Look at every frame you capture.
- The flow test at the default size and at 844x390 `--reading` ends with no new failures (main fe7ae1d: see the
  supervisor's numbers in `/tmp/claude-0/ev/merge-k/flow.log` and `flow844.log` when they finish); `npm run -s check`
  18/18.
- Original designs only; nothing modelled on a real building, monument, product, a real culture's ornament, or a show.
- If a constraint cannot be met, stop and report; do not work around it.

## Report
Per file; commits; the fixed-time pixel-change table before -> after; bench draws and triangles before -> after; the
rule-6 check per view; contact sheets of the four bench views (old court, P1-K, yours); what the bible asks that is still
not met; not verified (real GPU, phones); Proposed changes in their own section.
