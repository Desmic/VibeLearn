# Task P1-Z: Zip's new home form (bible v15, head fins option 3)

## Why
Review A: Zip reads as a toy robot (chisel-cut helmet, struts, brass ball joints, box plates). Desmic's bar (10 Dec):
"adult arcane like with our twist on it, world feels like art feeling", "immersion is required". He agreed the world
bible, whose Zip is a porcelain-and-blown-glass being from the year 4000, never a toy and never an animal. On 11 Dec he
chose the head vanes: **"zip's ear 3rd option works for now"**: option 3 of
`authoring/concepts/out/01b-zip-vane-options-chatgpt-20261210.png` (the original file, 1672x941; the third figure from
the left): two short flat fins at the temples, angled back like small sails, pearl outside and teal-lit inside, the left
one folded at its tip. The rest of that sheet is the bible's body, but its torso reads like a dress: fix that (below).

Read first: `ENV4.md`, `docs/WORLD-BIBLE.md` section 4 "Zip (v15), the courier" and sections 2 (shapes, materials,
palette) and 6 (the swarm craft, the compile), `docs/skills/bellweather-look.md`, review A's Zip findings
(`docs/review-20261210/`), `src/zip-rig.ts` (how Zip is built: a small skeleton with canonical bone names, hard parts
rigidly skinned one bone each, merged per material; procedural and library clips; ears, scarf, blink and look-at as
secondary motion), `src/zip.ts`, `src/kit/face-rig.ts`, `src/kit/nanite-skin.ts`, `src/kit/nanite-swarm.ts`, and where
main.ts and the story use Zip (scale, the compile, the craft, the face cues, the word ring on the chest).

## What to build, in order (finish and verify each before the next)
1. **Measure first.** Zip's draw calls, triangles and materials today; a turnaround contact sheet (front, 3/4 front,
   profile, 3/4 back, back) at 1280 and the in-game frames at hero-vista and on Blossom Isle at the default size and at
   390x844; a 40 px-tall silhouette strip. Keep the script; you will run it again.
2. **The new body, in `zip-rig.ts`'s parts (keep the skeleton, bone names, clips and every hook):**
   - Bell torso: pearl-cream shell `#F4F0E8` with faint iridescence, a rounded bell widest at the hips, about 3.5 heads
     total at 1.05 m. To keep it from reading as a dress: the bell is short (it ends at the hips, not the knees), its lip
     is a clean rim, and the bell's mouth glows from inside (teal at the rim, lumen gold `#FFBF66` deeper), so the eye
     reads "bell", not "skirt". The legs float below the mouth across a visible gap of light.
   - The chest porthole (8 cm) where his word ring glows: keep whatever the word ring uses today working.
   - Head: a smooth rounded capsule about 30 cm wide floating 3 cm above the torso, held by a soft teal glow, no neck.
   - Face: a dark glass plate `#05080F` inset in the front of the head (rounded rectangle about 18 x 11 cm); the eyes are
     two teal light shapes `#6EE0D4` that change shape with the face cues (round curious, flat thinking, tall surprised,
     arcs happy, tilted worried); a thin light line under them moves when he talks. Map the existing face cues onto them.
   - Head fins (option 3): two short flat fins at the temples, angled back like small sails, about 14-18 cm, pearl
     outside, teal-lit inside; **the left fin folded at 60% of its length by 35°**, always (his identity, the ending's
     clue). They are the EarL/EarR bones: keep their secondary motion, smaller. Never long, never upright, never rabbit.
   - Arms and legs: tapered, seamless, blown-glass-like, no elbows, knees, struts, ball joints, bolts or panel lines; each
     limb part floats off the body across a thin glowing gap. Hands: three fingers and a thumb, rounded. Feet: soft ovals
     with graphite `#1D2838` soles.
   - The scarf: orange weft `#DF742E`, knotted at the left of the neck gap, ends to mid-back; the only cloth that moves.
   - The swarm: the fine cell grain on the shell within 1.5 m (nanite-skin), motes trailing hands and feet in fast motion,
     gaps widening 1 cm when startled, if each is cheap; say what you left out.
3. **Keep everything that uses Zip working:** the compile and craft transformations, the word ring, face cues, the
   follow camera's framing (his head height may change: check the camera does not clip or look over him), the speech
   anchor for his thoughts, the flow test's checks about Zip. `rig=0` and other studies may keep their old figures.
4. **Look, compare, iterate:** the same contact sheet and in-game frames after; put option 3 from the concept sheet
   beside your turnaround; check the 40 px silhouette reads "fins, floating head, bell torso, scarf tail". Iterate on
   proportions until it reads as the sheet does (minus the dress). Look at every frame.
5. **Cost:** draws and triangles before -> after (aim: no more draws than today, under 12k triangles on High, a lower
   tier on Low); report it.

## Constraints
- Worktree `/tmp/claude-0/wt-p1z` (branch `p1z`, off main 0bf4b9a), scratch `/tmp/claude-0/P1Z`. You own `src/zip-rig.ts`,
  `src/zip.ts`, Zip's parts in `src/kit/face-rig.ts`, `nanite-skin.ts`, `nanite-swarm.ts` if needed, and new files under
  `src/zip/` or `authoring/characters/zip/`. Stay out of the court kit (worker P1-K2: `src/court-kit.ts`,
  `src/kit/kit-pieces.ts`), speech, guide, loud and sayings (worker P1-V2), and the stops and story (worker P1-L2), apart
  from one-line hooks you list.
- Original design only: nothing modelled on an existing character, toy, product or show; no real culture's ornament.
- Never two game instances per lock (`flock -n /tmp/claude-0/game.lock.1` or `.2`; other workers use them too).
- The flow test at the default size and at 844x390 `--reading` ends with no new failures (main 365e5c5 baseline (the originals commit after it changes no code): the
  supervisor's runs in `/tmp/claude-0/ev/merge-r/`); `npm run -s check` 18/18.
- If a constraint cannot be met, stop and report; do not work around it.

## Report
Per file; commits; the turnaround and in-game frames before and after (paths), option 3 beside the new Zip; the 40 px
silhouette strip; draws and triangles before -> after; what the bible asks that is not met; not verified (real GPU,
phones); Proposed changes in their own section (for example the texture method's paint-over on the new shell).
