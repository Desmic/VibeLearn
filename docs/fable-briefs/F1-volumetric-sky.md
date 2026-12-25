# F1: a volumetric sky for Bellweather (Fable brief)

**25 December 2026 · Historical for its place and views.** Bellweather lies inside a curve where its lake bends up the sky; it is not a set of sky islands ([the story](../THE-STORY.md) section 8).

## Context
- **The game:** Bellweather, a three.js r186 WebGL2 game. Sky islands sit above a sea of cloud. It teaches how
  language models work.
- **Where it is:** `experiments/bellweather-arcade`. Read `docs/VISION-2.0.md` and `docs/audit-20261127/R-graphics.md`
  (§P2, G2, Moments 4) first.
- **The bar:** Arcane for beauty, BotW for air and distance. Desmic: "a beautiful dream", "something magical that
  pulls users in". "The sky is the hero" is the art direction's big bet: the world is literally made of sky.

## Today
- `src/kit/cloud-sea.ts` is a height field of cumulus domes, ray-marched per pixel in one full-screen draw, writing
  depth. High: 64 steps at full resolution. Medium: 28 steps at 0.5. Low: 16 steps at 0.4, in a small target laid
  over the frame.
- It is lit by the mood's sun (`kit/sky-mood.ts`). There are also horizon cloud masses (`cloud-masses`) and a mist.
- **Cost on an RTX 3060 at High, pixel ratio 1.5:** 1.7 ms (arch-reveal) to 3.8 ms (word-road). Intel UHD at Medium:
  3.0 ms.
- **What players see:** from the flight (the `word-road` bench view) the whole frame below the isles is one beige
  wash, with no forms, crevices or shadows. From the courts it is a flat cream band, and the horizon burns pale.

## What to design and build
1. **High: a volumetric slab.** Its top is today's height field (keep the cumulus character). Raymarch density at
   reduced resolution with blue-noise offsets and temporal reprojection. Use Beer–Powder and a dual-lobe HG phase. The
   result needs silver linings toward the sun, dark interiors, the isles' shadows on the sea, and a soft ambient from
   the mood's sky colours. References: Schneider & Vos (HZD, SIGGRAPH 2015), Hillaire (Frostbite 2016). Look at
   `@takram/three-clouds` (MIT) for proven code before writing your own. It is globe-oriented and built on pmndrs
   postprocessing; this game is a flat local world.
2. **Fly-through banks on the flight lane** (`src/kit/lane-flight.ts`). The skiff dives into a bank, the screen goes
   white-gold, and it bursts out above the next isle (Moment 4). A cirrus layer in the sky dome.
3. **Every tier keeps the same look, scaled down.** Medium and Low keep today's height field, shaded with the same
   colours and phase so they read as the same sky. Never make High worse to suit phones.
4. **It must still sort with the world.** Isles, rocks and falls sink into the sea, so write depth or an equivalent.
   It must not break the AO pass (N8AO), the painterly Kuwahara pass or the bloom.
5. **Zero blank or NaN frames.** A NaN in a shader once blanked the RTX screen, and Desmic said "we don't want this for
   users to see". Every division and every log/pow input must be guarded.

## Budget and measurement
- **Budget:** about 3–5 ms more than today on the RTX at High at pixel ratio 1.5. Other work is freeing about 8 ms.
- **Measure with the in-game bench.** Serve `out/` (`bash tools/build.sh`) over HTTP, not `file://`, and open it with
  the entry settings from `tools/games/first-words.mjs` `testEntry` plus `&quality=high&adaptive=0&title=0`:
  - `bench=cost&benchviews=word-road,hero-vista`: the GPU cost of each effect;
  - `bench=full`: all 11 views.
  - `__vlBadPixels` must stay 0.
- **Look:** the `word-road`, `hero-vista` and `bell-garden` views, before and after, side by side.

## Deliver
- A short design note (`docs/VOLUMETRIC-SKY-DESIGN.md`).
- The code, as kit pieces (`src/kit/`, game-agnostic) with the game's data in `src/worlds/`, on a local branch, with
  before/after numbers and screenshots.
- `npx tsc --noEmit` and `npm run -s check` must stay at their baseline (4 known ✗ lines).
- Do not push.
