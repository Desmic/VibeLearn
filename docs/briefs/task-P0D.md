# Task P0-D: the world bible, the look file and the concept prompts (worktree /tmp/claude-0/wt-p0d, branch p0d)

Read `/tmp/claude-0/briefs/ENV4.md` first. Then, in this order: `docs/VISION-2.1.md`, `docs/STORY-V14-SCRIPT.md`,
`docs/review-20261210/A.md` in full (the art review: its findings, "the ten things that most break immersion" and its
asset list), `D.md` findings 1, 2, 6 and 11 (story), `G.md` (asset tools and their limits), `docs/CHARACTER-PIPELINE.md`
in the game's docs, `authoring/concepts/prompts.json` (the first prompt set) and the art-direction docs
(`docs/ART-DIRECTION-REFERENCE-20260928.md`, `docs/GRAPHICS-REVIEW-20261115.md`). This is a writing and design task:
no game code changes, no game runs.

## Why
Review A scored the world 4.5/10: "what is in front of the camera is placeholder-grade", "Year 4000 is not on screen",
and it needs "an asset pipeline, not more shader parameters". Review lesson 3 from Vision 2.1: "World, story and cast
come before mechanics get dressed", with "the bible as data every brief cites". Nothing can be modelled until the world
is written down precisely enough that an image model, a 3D model and five different workers all make the same place.

Desmic's direction, in his words:
- 10 Dec: "adult arcane like with our twist on it, world feels like art feeling"; "currently world, art and graphics is
  not where we want it to be, immersion is required".
- "magical and technologically advanced world set in year 4000"; "boat, lanterns etc. feel out of place".
- The art target is "a world like Arcane: beautiful, awe-inspiring, emotional; inspire, don't copy"; the world should
  feel like "a beautiful dream"; "Inspiring a sense of beauty and awe should be the game's big aspect".
- Zip: "the pinnacle of technology/AI ('imagine robots in 1000 years'), not a dated toy robot"; "nanobot tech that can
  shape-shift"; "he keeps one single home form that must appeal to a general audience".
- Audience 18+, mostly early twenties. Characters and designs are original; nobody modelled on real people; no costume
  borrowed from a real culture (the straw hats are being removed for this reason).
Decided already (Vision 2.1): keep the warm festival town and make its technology visible; teal hard light for the town
and Mira, cold white and red for the Warden; the Warden is v14, the previous training run; the craft is Zip's own swarm.

## Deliver (three files, each finished before the next)
1. **`docs/WORLD-BIBLE.md`** (about 6–9 pages; precise, visual, no filler). It must answer, with specifics a modeller
   can build from:
   - **Our twist.** One paragraph that says what makes this world ours and not "Arcane with robots": propose it (a world
     where speech compiles into matter, so everything made carries the trace of the sentence that made it, is a start;
     push it further), then show how the twist appears in architecture, clothes, light, signage, tools and the sky.
   - **Shape language, materials and palette** with hex values (keep the brass, rose and dusk-violet family and the two
     accents), what is painted into textures (light and shadow painted in, visible brush marks, edge wear) and what the
     renderer does. What "feels like art" means as rules: composition, value grouping, where detail is allowed to be.
   - **How the technology of year 4000 shows** in ten everyday things a player walks past (a street light, a door, a
     shop sign, a bench, a railing, a bridge, a bell, a kite, a market stall, a window), each in two or three lines.
   - **People.** Adult, Arcane-like proportions (give the head-to-body ratio and the stylisation rules for faces, hands
     and hair), festival dress for year 4000 in three social roles, how hard-light craft shows on clothes, and what
     nobody wears. Then one page per lead: Zip (home form and how the swarm shows), Mira, the Warden (v14: a mask over
     many eyes, a courier's ears, tired and kind), Pim and Gus (seen on screens), Tavi, Oriel, the Gate; plus six
     townsfolk archetypes with a job each (the crowd must have work to do).
   - **Places.** The town court (what is in it, where the eye goes, the skyline beyond), and one page each for Blossom,
     Loom and Chime: the landmark at building scale that says what the isle is, who lives there, the rock underneath.
     The Warden's spire and ship. The cloud sea as the data sea.
   - **Zip's swarm craft** in its shapes, and the "compile" as the world's signature visual.
   - **Sound** in the same voice: what the town, the hard light, the bells and the spire sound like; the score's
     instruments and three themes.
   - **What we never do** (a short list of clichés and borrowed designs to avoid).
2. **`docs/skills/bellweather-look.md`**: a one-file art-direction rule sheet every worker loads before touching
   anything visual, in the style of a skill file: palette with hex values, light rig per time of day, material rules,
   lens and framing rules, motion rules, interface rules (type, where words appear), sound cues, a checklist to run
   before calling a visual done, and the reference frames to compare against (name the RTX frames in
   `docs/review-20261210/RTX-NOTES.md` that are the best of the current game). Under 200 lines.
3. **`experiments/bellweather-arcade/authoring/concepts/prompts-v2.json`**: a new prompt set for image models (same
   JSON shape as `prompts.json`), written from the bible: for each lead a turnaround sheet (front, side, back, with
   expressions) in adult Arcane-like proportions; six townsfolk archetypes on one sheet; the modular year-4000 kit on
   one sheet; each of the three landmarks; the town court at dawn and at dusk; the Warden's hall; the swarm craft
   shapes; two mood paintings for awe set-pieces. Each prompt names the palette, the painted-texture look and "original
   design, not based on any existing character or real person, no text or logos", and is written so the same character
   comes out consistent across prompts (fixed descriptors repeated word for word). Also a short
   `authoring/concepts/README.md`: which prompts to run first (five), in which tool, and how each sheet feeds the 3D step
   (review G's pipeline: image model, then Hy3D 3.6 or Meshy, then Mixamo, then Blender).

## Constraints
- Original designs only. "Arcane-like" names a quality bar and a method (painted textures on sculpted forms, adult
  proportions, strong value design), never a look to copy: do not describe any existing character, place or prop from
  any show or game, and do not use an artist's or studio's name inside a prompt.
- Where you make a design decision the sources do not settle, decide, and list it under "Decisions made here" at the end
  of the bible so Desmic can overrule it by reading one list.
- Commit each file on your branch. No game runs. Report: the three paths, the twist in two sentences, the decisions
  list, and anything you think Desmic must choose himself.
