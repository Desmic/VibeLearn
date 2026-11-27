# R-graphics: beauty, atmosphere, awe (audit 27 Nov 2026)

Evidence: the 14 RTX 3060 High shots (`shots-rtx/`, build b-471d73bb0f3b, 1280x720 @1x), the flow shots for content,
`src/painted.ts`, `src/main.ts`, `src/quality.ts`, `src/kit/*` (cloud-sea, sky-mood, far-net, holo, water, lane-flight),
`worlds/first-words-moods.ts`, `docs/GRAPHICS-REVIEW-20261115.md`, `TASK-K-NOTES.md`, and interviews from runs 40–45.
Caveat: the BENCH overlay covers the top 15–55% of nine RTX shots, and the end card hides most of dusk-ending
(see Requests).

## 1. Verdict

The game is a clean, warm, readable stylised world that testers call "pretty" (runs 43–45). It is not yet beautiful
or awe-inspiring. The gap to Arcane and BotW is not frame rate: High uses about 6 ms of the RTX's frame. The gap is
in three places. The light and air are flat and evenly bright. The surfaces are untextured vertex colour (the whole
game ships 4 material images, see `public/materials/`). The sky and cloud sea, which should carry the vastness, read
as cream fog. Spending the unused GPU on light, air, cloud and painted surfaces, rather than on more objects, would
lift every view at once.

## 2. What works (keep)

- The palette idea: warm peach stone against cool navy, pink blossom, dusk violet. Chime Isle at dusk is the best
  frame in the game: tester run 43 called it "the prettiest bit", and run 41 said "whoa" at the aurora.
- The meadows (`kit/grass-field.ts`). Loom and Chime grass is dense, wind-driven and BotW-grade in density.
- Paint-in-the-material shading (`installPaintedShading`): banded terminator, violet shade bounce, rim light. The
  approach is right, but it is tuned too gently.
- The mood system (`kit/sky-mood.ts`: one day from morning to dusk across the isles) and the far engine as a net
  tower (`kit/far-net.ts`). The dusk ending frame (flow shot 32) is the closest thing to awe in the game.
- The ringed moon, the dream air, and the flight through the sentence ("whoa! flying on a giant word", run 40).
- Perf discipline: the bench, the tiers, shader warm-up, the NaN guard.

## 3. Problems, ranked by what a player feels

**P1. Flat light and no air: every daytime view is evenly lit, with no depth of value.** In open-03s, courtyard,
looking-back and arch-reveal, the sun is high (morning `sunDir [-16,18,7]`, about 45°), so the shadows are short,
the floor is a uniform peach, and nothing is backlit. There is no height fog or layered haze between near, middle
and far: hero-vista's far isles are soft and low in contrast, but not *deep*. The finishing grade
(`painted.ts:193` GradeShader, saturation 1.26 plus an S-curve of 0.45, after ACES) pushes everything toward a
saturated toy look: orange floor, purple boards, navy doors. Bloom only fires above 0.92 (`painted.ts:322`), so
lamps, words and the engine glow but never *bleed*. Arcane's signature is coloured light that bleeds into the air.
Shadows are hard PCF (`main.ts:105`), with stair-steps under the benches in open-03s.

**P2. The sky and the cloud sea don't deliver vastness.** In word-road, the whole frame below the isles is one beige
wash: the cloud sea has no forms, shadows or depth, and the isles float in fog. That should be the game's widest,
most awe-filled moment. In hero-vista and bell-garden the sea is a flat cream band, and the horizon still burns out
toward pale yellow. The cause is in the code: the sea is a *height field* (`kit/cloud-sea.ts`) with an 8% billow and
heavy `far` fading into `skyAt()`. From above, at flight altitude, it has no silhouettes or crevices to shade.
`TASK-K-NOTES.md` also found that the far Kuwahara (radius 4.2 px) "smooths the 1–3 px dots/links into the sky,
part of why High reads pale". Hero-vista's hero isle rock shows blocky rectangular smears from that same filter
(upper left of centre).

**P3. Surfaces read as programmer art up close.** Examples: the conservatory front's large flat navy panels
(courtyard, right third of the frame); the plain peach floor tiles with confetti petals spread evenly (every court
shot); the grey box stones at blossom-gate (foreground, both sides); the bright purple notice boards; the beige
bench and planters; the loom-isle lamp posts as bare sticks. None of these has texture, wear, trim, or a painted
mark at texel scale. Every Standard material is turned into Lambert (`painted.ts:346 lambertize`), so nothing has a
highlight, not even glass or metal. Arcane's look is 3D forms with hand-painted textures. Ours is vertex colour plus
one tiled grain.

**P4. Characters look like toys, not heroes.** Zip (every frame) is a white glossy mannequin: capsule limbs, visible
ball joints, a blank white head from behind, and lambertized so he has no ceramic sheen. The reference
(`docs/references/bellweather-graphic-utopia.png`) has a dark visor face, black/white panel contrast and a glowing
eye, which reads as year-3000 tech. Ours reads as a crash-test dummy. The townsfolk (hero-vista, looking-back,
bell-garden) share the same conical hat and blocky Playmobil bodies, with flat skin. In bell-garden a hat fills a
quarter of the frame. The current shots cannot show how the animation feels (Request 3).

**P5. Words and engine powers look like UI, not magic.** In open-21s and skiff-court the words are Trebuchet MS on a
dark rounded box (`kit/holo.ts:68–73`) with bracket reticles and a flat ellipse ring. They read as neon shop signs.
The engine hologram (flow shot 07) is better (a net of nodes), but it sits behind a bottom panel of buttons. The
words are the core fantasy of the game, and they have the least artful rendering.

**P6. Composition and framing.** Zip sits dead centre in all 11 views, with a location pill on his feet. Dark
vertical poles split three frames: the tree trunk in hero-vista (x≈300–360), the black pole through Zip's head in
skiff-court, and the arch posts in arch-reveal. The near-fade screen-door dither on the skiff-court pole is visible
noise. The courts are walled in: courtyard is half navy door and half parapet. The isles are small and evenly spaced
like table props, with no dominant landmark by day except a small engine.

### Shot-by-shot critique (RTX High)

| Shot | What is beautiful | What looks cheap, flat or muddy | What an art director changes first |
|---|---|---|---|
| open-00-title | Matrix rain, glow, the devs' gag | Generic rounded panel; the devs are flat circles; no hint of the world | Let the world show through the rain (see Moment 1) |
| open-03s | Blossom tree crown; warm/cool split | Flat navy and orange facade; uniform floor; hard, jagged bench shadows; "WASD" pill on Zip | Lower the sun to get long shadows and backlit blossom; texture the facade |
| open-21s | The words reach out to Zip | Three neon boxes plus brackets plus a pill crowding the arch | Words as light glyphs, no boxes; one prompt |
| hero-vista | The strongest composition of isles; pink trees | Black trunk cuts the frame; far isles smeared and blocky; sea is a cream band; NPCs block the view | Move the trunk; layered height haze; a volumetric sea; smaller far Kuwahara radius |
| looking-back | Framed path to the twin towers; sky gradient | Flat vertical walls; blank towers on the horizon | Textures and trim; give the towers silhouettes |
| bell-garden | Clean horizon; the moon-side sky | A hat fills a quarter of the frame; the sea is flat; the pool reads as a box | Camera avoidance for NPCs; real water in the pool |
| courtyard | Warm floor light | Half the frame is a flat navy door; empty | Re-frame and dress the scene, or cut the view |
| skiff-court | Sea of isles behind | Pole through Zip; dithered fade; neon "rise" box | alphaToCoverage fade; FX words |
| arch-reveal | Bunting and bells; moon with rings | The reveal is busy: two prompts, a pill, posts; the engine is faint and misty | Clear the prompts during the reveal; add a light event (Moment 2) |
| word-road | The idea | The whole frame is beige mush; no sea form; the skiff is small | Volumetric cloud tops; low sun; contrast (Moment 4) |
| blossom-gate | Lush grass and flowers; the gate's face | Box stones; bright purple boards | Painted rocks (Blender or CC0); board art |
| loom-isle | Autumn meadow; good density | Low contrast, busy, stick posts | Value grouping: a lit path, darker edges |
| chime-isle | Dusk mood; orange flowers | Dark mud in the lower half; lanterns throw no light on the ground | Light pools under each lantern, more bloom, fireflies |
| dusk-ending | The engine plus sunset (flow shot 32) | Hidden by the card in the RTX shot | Re-shoot without the card |

## 4. Gaps to the bar (ranked by awe per unit of work) and how to build them

**G1. Light, colour and air pipeline (largest gain per day of work; touches every frame).** Size M. Who: Opus worker,
with the main session judging the frames.
- Replace the three-pass finish (`UnrealBloomPass` + `OutputPass` + GradeShader) with one merged pass from pmndrs
  `postprocessing` (MIT; merges effects into one shader). It includes `ToneMappingEffect` (AgX/Neutral),
  `LUT3DEffect`, mipmap `BloomEffect` (Jimenez's CoD:AW bloom), `SMAAEffect`, `DepthOfFieldEffect` and
  `GodRaysEffect` ([repo](https://github.com/pmndrs/postprocessing)). N8AO already has a pmndrs version. Files:
  `painted.ts createPaintedPost`, `main.ts:105`.
- Change ACES to AgX or Neutral (three r186 has both). Retire the 1.26 saturation and the S-curve in favour of a
  **3D LUT per mood**, authored in DaVinci Resolve (free) from frames graded toward the reference. Blend LUTs in
  sky-mood. Add a **story LUT** for the drain and return (Moment 3).
- Bloom from about 0.6 for emissives (or selective by layer), with a wider radius and a warm halation tint: Arcane's
  glow is red-orange at the edges.
- Exponential **height fog** with sun in-scatter, layered between the isles and the sea (Wenzel 2006; UE's
  ExponentialHeightFog). It goes in the `fog_fragment` chunk `painted.ts` already overrides. Add three moods' worth
  of height and density in `first-words-moods.ts`.
- Softer shadows on High: `PCFSoftShadowMap`, or three's PCSS example (`webgl_shadowmap_pcss`). Use three's CSM add-on
  so the far isles cast shadows too. Lower the morning sun in data (`sunDir y 18 → ~9`) for long shadows and
  backlit blossom.
- Halve the far Kuwahara radius (`uMax 4.2 → ~2.2`), or use the anisotropic variant (Kyprianidis 2011), which keeps
  directional strokes instead of smears.
- Cost: about 1.5–3 ms on the RTX at 720p. Medium and Low keep the in-material grade but read the **same LUT** (one
  3D texture fetch inside `colorspace_fragment`), so every tier keeps the same colour script.
- Check: A/B the 11 views at High; per-pass GPU ms (Request 2); count clipped pixels (>0.98) and mean saturation per
  frame; a blind tester's unprompted words.

**G2. A sky with volume: the cloud sea and sky as the vastness.** Size L. Who: Fable for the shader design, Opus for
integration.
- High: make the sea **volumetric**: a density slab whose top is today's height field. Raymarch at quarter
  resolution with blue-noise offsets and temporal reprojection, using Beer-Powder and a dual-lobe HG phase. Light it
  with the mood's sun so you get bright silver linings, dark interiors and shadows the isles cast on the sea.
  References: Schneider & Vos, "The Real-time Volumetric Cloudscapes of Horizon Zero Dawn" (SIGGRAPH 2015);
  Hillaire, "Physically Based Sky, Atmosphere and Cloud Rendering in Frostbite" (2016). Ready-made option:
  `@takram/three-clouds` (MIT). It does raymarched clouds with temporal upscaling, light shafts and haze, but it is
  globe-oriented and needs `postprocessing`. Temporal upscaling cuts the marched texels by 1/16, so test it in a
  flat local scene first ([README](https://cdn.jsdelivr.net/npm/@takram/three-clouds@0.7.4/README.md)).
- Add a few **fly-through cumulus banks** on the flight lane (`kit/lane-flight.ts`), plus a cirrus/altocumulus layer
  in the sky dome with a flow map.
- Medium and Low: the current height field, with the same shading and colours (a scaled-down High).
- Cost: about 3–5 ms at quarter resolution on the RTX at 1080p (estimate, to be measured).
- Check: word-road and hero-vista; measure sea luminance range (p5–p95) and local contrast; 0 bad pixels; turn test
  for blank frames.

**G3. Painted surfaces: Arcane's actual secret.** Size XL, done in waves. Who: Opus with image generation and
Blender; the main session for taste.
- A **trim sheet plus tileable painted texture set**: plaster, stone flags, roof tile, wood, brass, cloth, rock
  strata. Generate with GPT Image or SDXL (tileable), or start from CC0 Poly Haven or ambientCG and paint over them,
  then reduce to 512–1k KTX2/Basis textures.
- Feed albedo variation and painted normals into the existing triplanar path in `painted.ts`.
- Decals (three `DecalGeometry`): moss, water stains, petal drifts *under* trees, sun-faded paint.
- Blender bakes of AO and curvature for hero props: the facade (`public/atelier`), the gate, rocks.
- Exempt glass and metal from `lambertize` and give them a stylised step specular.
- Cost: texture memory (High 1k, phones 512, same art). Draw calls are unchanged.
- Check: the courtyard, open-03s and blossom-gate views; a "programmer art" sweep listing each untextured object
  larger than 5% of a frame.

**G4. Hero characters.** Size L. Who: Opus for the shader and rig, Blender for the models.
- Zip gets a **hero material** outside `lambertize`: pearl ceramic with a thin-film sheen
  (`MeshPhysicalMaterial.iridescence`, or a matcap), a stepped specular band (Motomura, "Guilty Gear Xrd's Art
  Style", GDC 2015), and emissive seams driven by `nanite-skin` activity. Add a dark visor face with a glowing eye
  readable from three-quarter back, as in the reference. Simulate the scarf as a verlet chain.
- Townsfolk: varied hats and hair silhouettes, painted face textures, more idle and walk variety from Quaternius'
  Universal Animation Library (CC0, which `zip-rig.ts` already plans for).
- Check: front, three-quarter and back stills of Zip at High, plus a 10 s walk capture (Request 3).

**G5. A magic language for words and the engine.** Size L. Who: Opus.
- Words as MSDF glyphs (troika-three-text, MIT) made of light: no backing box, letters that assemble from motes and
  dissolve into a ribbon on absorb. Use a particle system such as three.quarks (MIT) for streams, sparks and
  flipbook flashes.
- One FX palette (gold for the player's words, cyan for the engine, violet for the Warden) with bloom-led glow and
  chromatic fringes. Files: `kit/holo.ts`, `echo.ts`, `kit/word-ring.ts`, `kit/lane-flight.ts`.
- Cost: low on every tier (fewer motes on Low).
- Check: open-21s, skiff-court, flight; count frames where prompt and word overlap.

**G6. Composition** (Size M, Opus): an over-the-shoulder offset (Zip a third of the frame left or right), no
location pill on Zip, a vertical-occluder rule in the bench views (flag any dark object taller than 40% of the
frame within 15% of centre), and two or three *massive* day landmarks: a vast bell-tree isle and the engine twice
its current scale, placed on the main sightlines.

## 5. Moments of awe (designed set-pieces on the current route)

1. **The boot-up (title → opening).** The green rain slows. The glyphs turn warm and become falling petals and
   letters, and the camera drops through them into the sky town at dawn, with the sun breaking over the cloud sea.
   This fits the sim frame and Desmic's lab menu. It needs a screen-space glyph dissolve keyed on depth, a scripted
   camera, and one swell of music. Size M.
2. **The arch reveal as a light event** (exists as placement only). On the first crossing, the prompts clear, a gap
   opens in the clouds, sun shafts fan through the arch, the engine's net lights from foot to crown, and the moon
   rises. A brief depth-of-field rack from the bells to the horizon. It needs G1's god rays, DOF and LUT. Size S–M.
3. **The colour drains and returns** (designed 13 Nov, never built: no code found). At the attack the world grades to
   cold grey and the dream air stops. Each engine repair returns one band of colour, and the town visibly blooms
   back. This is a story-LUT weight in sky-mood. Size S once G1 exists. It turns the learning into something you see.
4. **Diving through the sentence (the flight).** The skiff dives into a volumetric bank, the screen goes white-gold,
   then bursts out above Blossom Isle with waterfalls catching a rainbow and the skiff's wake writing letters on the
   sea. It needs G2 banks, a FOV kick and speed lines. Size M after G2.
5. **Water as wonder (Loom Isle).** A river of words: letters flowing like water across the isle and pouring off its
   edge as a glowing waterfall into the cloud sea. When the loom is freed, it runs backward, up into the sky. This
   answers Desmic's water ask with the game's own idea. It needs `kit/water.ts` falls, a dream-air glyph atlas and a
   flow map. Size M.
6. **The Peal at Chime Isle.** On the Peal, the lanterns ignite in a wave from the tower, light pools spread across
   the grass, sky lanterns rise, and the aurora brightens with each bell. It needs ground light pools (decals),
   instanced rising lanterns, bloom and an aurora uniform. Size S–M.

## 6. Quick wins (under a day each) and big bets

**Quick wins** (Opus; check each on the 11 RTX views as an A/B):
- AgX or Neutral tone mapping plus a gentler grade (saturation 1.26 → ~1.08, curve 0.45 → ~0.2).
- Bloom threshold 0.92 → ~0.7 on High, a wider radius, and a warm halation tint.
- `PCFSoftShadowMap` on High. Morning sun lowered in mood data.
- Far Kuwahara `uMax` 4.2 → ~2.2.
- `alphaToCoverage` on near-fade materials (High has MSAA), which removes the dither on the skiff-court pole.
- Location pill off Zip's feet, and fade it after 2 s.
- Word-card font and backing: drop the dark box, use a characterful typeface with a glow edge.
- Ground light pools under the Chime lanterns and the festival lamps.
- Petal decals gathered under the blossom trees, not spread evenly.
- Height-fog term in `fog_fragment` (one band at sea level).

**Big bets:** G1 as a full post migration plus LUTs (M), G2 volumetric sky (L, Fable for the shader), G3 painted
surfaces (XL), G4 the Zip hero look (L), G5 the FX language (L), and Moments 1, 4 and 5.

## 7. Bold ideas (studio-level)

- **A colour script owned by the story.** One LUT per beat (the dawn arrival, the drained attack, golden isles,
  dusk). Like Arcane's sequence palettes, colour carries the emotion and the lesson (Moment 3). It is cheap once G1
  exists and applies to every tier.
- **The sky is the hero.** Spend High's unused 8–10 ms on volumetric clouds the player flies through and that the
  isles shadow. BotW's awe comes from air and distance more than from geometry, and this world is literally made of
  sky.

## 8. Requests (for the main session)

1. Re-shoot the 11 RTX views with the BENCH overlay hidden, and dusk-ending without the end card. Nine frames are
   half covered.
2. High at 1920x1080 and at the laptop's native DPR (High's real pixel ratio is 1.25–2, while the bench ran at
   1x), with GPU ms per pass from timer queries. This gives the true headroom for G1 and G2.
3. 10 s captures at High: Zip walking and running, a townsperson idling, absorbing a word, the skiff launch, and the
   flight. Animation feel cannot be judged from stills.
4. hero-vista and word-road with `paintpost=0`, and with the Kuwahara pass off, to separate the filter's smear from
   the fog.
5. A close front and three-quarter view of Zip at High.

Memory: nothing new for memory. The facts used came from the audit files and the repo, not from the user's memory
store.
