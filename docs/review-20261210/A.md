# Review A: world, art, graphics, animation, immersion (10 Dec 2026)

Reviewer A, build `b-344c9d063cb9` (cloud main = PC main 9dae3d8 + K5b + task W). Evidence lives in
`/tmp/claude-0/review/A/` (scratch). Every screenshot cited below was looked at.

**What rests on what.** My own captures run on software GL (SwiftShader), so their colour, glow and frame rate are not a
GPU's. Judgements about colour, glow and light rest on the supervisor's RTX 3060 frames in `/tmp/claude-0/ev/rtx/`
(13 frames: meet, skiff, gate, chime, and one skiff frame with `era=0`). Judgements about shape, models, layout, scale, UI,
motion and the year-4000 layer hold on either renderer. I could not hear anything. Audio findings come from reading the
code and data, not from listening.

Captures I made (all High):
- `v/e1-1280/`, `v/e0-1280/`: the 11 bench views plus 8 extra views (wide and high looks at town and isles, the ending
  at 11.9 s and 17 s), with `era=1` and `era=0`, at 1280x720 DPR 1.
- `v/e1-844/`: the same views at 844x390 DPR 1.5, with the UI shown (`*-ui.png`) and hidden.
- `v/e0-844/`: some of the views with `era=0`.
- `v/walk-e1-1280/`: a walk through town in story mode. Seven poses forward along the route and four back, game
  camera, UI on.
- `s/e1/`: frame strips at about 10 stills per second of game time. Zip walking, idling and turning; a stroller; the
  chatting pair (wide and close); Mira greeting and her face; the "bloom" and "kite" compiles.
- `p/e1/`: portraits, the title, and six stills of the attack.
- `sheets/`: contact sheets of all of the above, plus sheets of the supervisor's 844x390 flow shots (`flow-*.png`).

---

## Verdict

Against Desmic's bar ("Arcane-level", "a beautiful dream", "year 4000", "indistinguishable from a top game"), the world
scores **4.5/10**.

What is good: the light and palette at dusk. RTX `chime-a.jpg` is a genuinely lovely frame. The atelier architecture
reads as designed. The meadows, the cloud sea and the sky carry a real mood.

What holds it down cannot be fixed by tuning, because the parts in front of the camera are placeholder-grade:
- **The cast.** The cast and the crowd are recoloured dolls on a 17-bone rig with dot faces.
- **The isles.** They are 20–26 m discs dressed with stick signposts, and one is still named `blossom-isle-greybox`.
- **Year 4000.** The year-4000 layer from task W changes almost no pixels of any bench view (measured). The town
  still reads as a straw-hat festival with a wooden sailboat.
- **Interface and sound.** The screen carries web UI in system fonts. The music and effects are oscillator beeps.
- **Awe.** About one and a half of the six designed awe set-pieces exist.

**What a 9 would be.** A first-time player believes in the place within 30 seconds:
- painted, textured surfaces on sculpted forms (the Fortiche method);
- a lead cast with faces that act;
- a crowd that works and reacts;
- hard-light technology woven into every street, so the place reads as 4000 at a glance;
- a scored soundtrack and real foley;
- interface that lives in the world;
- four or more authored set-pieces filmed with intent.

That needs an asset pipeline, not more shader parameters.

## Keep (must survive any rebuild)

- **Light, palette and moods.** The work is in `src/worlds/first-words-moods.ts`, `kit/sky-mood.ts` and task G's look
  (Neutral tone, halation glow, low sun, height band). On the RTX the dusk at Chime (`ev/rtx/chime-a.jpg`, `chime-b.jpg`)
  and the warm morning court (`ev/rtx/skiff-a.jpg`) are the best frames in the game.
- **The cloud sea.** It is ray-marched (`kit/cloud-sea.ts`). In `v/e1-1280/town-high.png` and the RTX chime frames it
  gives the world its "sky town" identity.
- **The meadows.** `kit/grass-field.ts` with the Quaternius kit. Dense, wind-driven grass that reads as BotW-like
  (`v/e1-1280/loom-isle.png`, `ev/rtx/gate-a.jpg`).
- **The atelier architecture.** `public/atelier/`, Blender-built. The Art Deco curve, navy and ceramic, with an arch.
  It is the one authored building, and it holds up in `ev/rtx/meet-a.jpg`.
- **The compile effect** (`kit/compile.ts`). Teal lattice, then fill, then the object's own material
  (`sheets/compile-kite-crop.png`). It is the right visual verb for "words compile into matter". Keep it as the
  grammar of making.
- **Zip's procedural secondary motion** (`zip-rig.ts:391-448`): ear springs, scarf lag, blink and gaze stabilisation.
  His library jog reads cleanly in profile (`sheets/zip-walk-crop.png`).
- **The far engine and ending composition.** The net tower on the horizon, with the planet and the sunset
  (`ev/rtx/chime-c.jpg`, `v/e1-1280/ending-late.png`).
- **The tooling.** Bench views, `era=`/`look=` A/B switches, `__arcade.frame/pose`. They made this review possible. A
  rebuilt pipeline needs the same switches.

---

## Findings, ranked by how much they hold the game back

### 1. The people are toys: the lead cast, the crowd and the villain (rebuild, new assets)

**What is wrong.**
- **One doll kit for everyone.** Every human is built from `public/characters/body-kit.glb`: 28 parts with 22,456
  triangles in total, one vertex-coloured material, no textures, and a 17-bone skeleton with no fingers, toes or face
  bones (`townsfolk-rig.ts:13-20`).
- **Faces are dots.** Faces are morph targets built in code from dots and a smile groove (`kit/face-rig.ts:21`: blink,
  open, smile, browUp, browSad, eyeX, eyeY).
- **Named characters are recolours.** Mira, Tavi and Oriel are recolours of the same parts
  (`worlds/first-words-looks.ts:10-40`). Mira, the "hard-light coder" of Vision 2.1, wears a straw hat, a peasant
  vest and a satchel.
- **Close up, it shows.** Close-ups show a bald sphere head with a helmet of hair and flat painted eyes
  (`s/e1/mira-face/10.png`). The two chatting neighbours stand nose to nose with their hands passing through each
  other (`s/e1/folk-chat-face/08.png`).
- **The talk loop barely moves.** Over 4 s the chatting pair barely changes pose (`sheets/folk-chat.png`). Over 5 s
  Mira's idle changes by a head tilt (`sheets/mira-face.png`).
- **A fixed, small motion library.** All motion comes from 15 CC0 Quaternius clips (`zip-ual-clips.json`: Idle, Walk,
  Jog, Sprint, Talk, Interact, Dance, PickUp, Roll, Sit×2, Jump×3, Stroll). Every person moves the same way.
- **Hats.** 55% of townsfolk get the conical straw hat (`kit/body-kit.ts:98`), which fills a quarter of
  `bell-garden.png`.
- **Zip.** He is a white capsule mannequin with a TV face and rabbit ears (`p/e1/meet-zip-A-front.png`). His walk
  crouches at slow speed (`s/e1/zip-run/06.png`).
- **The Warden** is a 2D canvas sprite: a hood with two eyes (`kit/silhouette.ts:34-69`; `v/e1-1280/ending-window.png`).
  His ship is a flat purple bat of about 2,700 triangles (`public/props/warden-ship.glb`; `sheets/attack.png`).

**Why it matters (18–25).** This audience grew up on Arcane, Genshin, Spider-Verse and TotK. Faces are where they read
story. Dolls with dot eyes read as a children's edutainment game, which is the opposite of "18+, in-depth". The villain
as a sticker undercuts every line he speaks. Arcane's 3D characters carry hand-painted textures and expressive,
exaggerated poses, and its effects are hand-drawn on twos
([RedShark](https://redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline)).

**The fix (assets; see the asset list below).**
1. Settle the proportion question first. `docs/CHARACTER-PIPELINE.md` ends with it still open.
2. Concept sheets: image model, then Desmic picks.
3. Leads modelled from the concepts (image-to-3D draft, hand retopology in Blender, painted textures).
4. A Mixamo-compatible 65-bone rig with fingers.
5. A 20–30 blend-shape face for the four leads.
6. A motion set of about 40 clips (locomotion, conversation gestures, reactions, work loops) from Mixamo and
   retargeting.
7. A 3D Warden with a real mask and many eyes, and a ship that is a set-piece, not a sprite.
8. Crowd bodies: 6–8 base meshes × outfits, sharing the rig.

**Kind and size.** Rebuild. L for the crowd base set, L for each lead pair, M for the Warden. It is the biggest single
lift for immersion.

**Depends on.** A concept direction from Desmic (question 1), an asset budget (question 2), and a rig standard that
`townsfolk-rig.ts` and `zip-rig.ts` both accept (17-bone names today).

### 2. "Year 4000" is not on screen (rebuild the dressing from a world bible)

**What is wrong.** Task W's layer (lumen lanterns, signal bells, live signs, fibre banners; `worlds/first-words-era.ts`)
barely changes the frame.
- **RTX.** `ev/rtx/skiff-a.jpg` against `skiff-era0-a.jpg` differs in **0.3% of pixels**, and those pixels are mostly
  drifting particles (`sheets/rtx-skiff-era-diff.png`).
- **Software, 1280 High.** Share of pixels that changed by more than 20 of 255 between `era=1` and `era=0`:

  | View | Changed |
  | --- | --- |
  | hero-vista | 0.3% |
  | arch-reveal | 0.9% |
  | courtyard | 2.2% |
  | skiff-court | 2.2% |
  | blossom-gate | 2.1% |
  | loom-isle | 2.8% |
  | chime-isle | 4.0% |

  The larger numbers (bell-garden 10%, looking-back 5%) are townsfolk caught mid-animation, not the era layer
  (`sheets/era-bell-garden.png`, `sheets/era-looking-back.png`).
- **The skiff.** It is still a wooden sailboat with a mast (`public/props/skiff.glb`; `v/e1-1280/word-road.png`,
  `skiff-court.png`). Vision 2.1 makes it Zip's swarm craft.
- **The props.** Signs are wooden boards on posts, with serif text and a "Harbour log" (`skiff-court.png`). Bunting is
  rope and cloth. Hats are straw. The loom is a wooden rack (`loom-isle.png`). The compile resolves into a paper kite
  (`sheets/compile-kite-crop.png`).
- **The one futuristic element** is two blue stepped towers on the horizon (`bell-garden.png`).

**Why it matters.** Desmic named this on 29 Nov ("boat, lanterns etc. feel out of place … year 4000"). Players judge
setting in the first frame. A warm festival is fine, but nothing tells a player this is 2,000 years from now.

**The fix.**
- **A world bible first.** One illustrated page per material family, as data that briefs cite:
  - stone becomes grown alloy with light seams;
  - cloth becomes nano-fibre;
  - signs become hard-light panels;
  - hats become light-weave or visors;
  - the skiff becomes a swarm.
- **Then a modular kit** that replaces the boards, posts, bunting, skiff and loom wholesale.
- **Make tech load-bearing in silhouettes.** Hard-light bridges between the court and the isles; a skyline of spires
  that print their words at dusk.

**Kind and size.** Rebuild. M for the bible, L for the kit.

**Depends on.** The concept pass. It has been blocked since 29 Nov on the Gemini 429 quota; it needs a paid key or
another image tool.

### 3. The isles are dioramas; Blossom Isle is a greybox (rebuild)

**What is wrong.**
- **Size.** The isles are discs of radius 10, 12 and 13 m (`worlds/blossom-isle.ts:18`, `loom-isle.ts:21`,
  `chime-isle.ts:20`).
- **Undersides.** They are lathe cones of 11 segments, flat-shaded with vertex-colour strata
  (`painted-landmarks.ts:20-31`, `island.ts`).
- **Blossom Isle.** Its root object is named `blossom-isle-greybox` (`island.ts:57`). Its gate is a cardboard box with
  a cartoon face. Its trees are three spheres. Its signs are four boards on sticks (`v/e1-1280/blossom-gate.png`,
  `blossom-wide.png`; RTX `gate-a.jpg`).
- **No people on Blossom.** There are no inhabitants on Blossom at all.
- **Loom and Chime** are meadow discs with a rack or tower in the middle and signboards
  (`loom-wide.png`, `chime-wide.png`).
- **Each isle is a level.** From above, each isle reads as a tabletop level (`blossom-wide.png`, `loom-wide.png`), not a
  place.

**Why it matters.** The isles are where most play happens: the gate, the relay, the loom, the chime. Placeholder art
where the player spends most of the 20 minutes caps the whole game.

**The fix.** Each isle gets an identity silhouette (Vision 2.1: "floating server-gardens, each a living machine with one
job"):
- **Loom Isle.** A loom the size of a building, with threads of words running off the isle's edge (G-audit Moment 5).
- **Chime Isle.** A signal spire, not a wooden belfry.
- **Blossom Isle.** A gate that is architecture, not a box.
- **Rock.** Sculpted and painted undersides from Blender bakes, with real strata, overhangs and roots.
- **People.** 3–6 inhabitants per isle doing that isle's job.

**Kind and size.** Rebuild. L per isle, or L for all three if a shared kit exists first.

**Depends on.** Finding 2's bible and kit.

### 4. Surfaces are vertex colour, and everything is matte (polish plus assets)

**What is wrong.**
- **Still untextured.** The 27 Nov graphics audit (`docs/audit-20261127/R-graphics.md` P3, G3) found surfaces
  untextured. That is still true: `public/materials/` holds 3 images plus the ivory pigment, and no trim sheet or
  painted set has landed.
- **Everything is matte.** Every Standard material is converted to Lambert (`main.ts:864`, `painted.ts:412-440`), so
  brass bells, glass shop fronts, Zip's ceramic and the hard-light all have no highlight. The only exception is a
  14% sky "sheen" on metal (`painted.ts:426`).
- **Flat walls.** Large flat navy panels fill side views (`v/walk-e1-1280/walk-3-ui.png`, `walk-4-ui.png`,
  `courtyard.png`).
- **Blocky rock.** The hero isle's rock shows blocky facet squares even on the RTX (`ev/rtx/meet-c.jpg`, top).

**Why it matters.** Arcane's look is 3D forms with painted texture, with highlights and shadows painted into the
texture ([RedShark](https://redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline);
[80.lv](https://80.lv/articles/arcane-artists-show-how-they-combine-traditional-art-3d-for-backgrounds)). Ours is
vertex colour and a stroke grain. Year-4000 materials (alloy, glass, hard light) need specular to read as materials
at all.

**The fix.**
- **Textures.** A painted trim sheet plus 6–8 tileable painted textures (plaster, flagstone, brass, glass, alloy,
  nano-cloth, rock strata), fed into the existing triplanar and paint path. KTX2 at 1k on High and 512 on phones.
- **Specular.** A named-material allowlist that skips `lambertize` and gets a stylised stepped specular band (the Guilty
  Gear Xrd approach the audit cites).
- **Bakes.** Decals and baked AO and curvature on the atelier and the hero props.

**Kind and size.** Polish for the code (S–M). Assets for the textures (L, done in waves).

**Depends on.** Finding 2's bible decides the materials.

### 5. The screen is a web page laid over the world (art pass on the UI; polish)

**What is wrong.** What is permanently on screen:
- the brand plate "BELLWEATHER / SUNWARD CONSERVATORY" (every frame in `sheets/flow-*.png` and `ev/rtx/*`);
- a place pill;
- a goal pill;
- a pause disc.

On top of those come cream cards and thought bubbles in system fonts. `style.css` uses only Trebuchet MS, Georgia and
monospace, with no `@font-face`.

How it adds up:
- **Text in the scene.** RTX `meet-c.jpg` has five text boxes in the frame at once. `gate-a.jpg` has two star-challenge
  bubbles hanging in the sky.
- **Floating words.** The words that float in the world, the game's core fantasy, are Trebuchet bold in a dark rounded
  box with brackets (`kit/holo.ts:68`; RTX `meet-a.jpg`, `skiff-b.jpg`). They read as neon shop signs, as the audit
  said on 27 Nov.
- **The engine ring.** At every stop it opens as a bottom tray of buttons and a top banner (`sheets/flow-36.png`,
  `flow-45.png`, `flow-54.png`).
- **The title.** It is a Matrix code-rain terminal with two clip-art founders (`p/e1/title.png`). This is my opinion: it
  is a 1999 reference, and it reads as stock to people in their early twenties.

**Why it matters.** BotW and TotK keep the frame almost clean. Every permanent label is a reminder that this is a web
page. Axis B owns how much text there is. The art problem is that what remains has no art direction.

**The fix.**
- One licensed type pair: a display face for the world and a text face for the UI.
- The brand plate shown only on title and pause.
- Floating words as MSDF glyphs of light, with no box (troika-three-text), dissolving into the ribbon on absorb.
- A painted frame kit (one 9-slice set) for every card.
- The engine ring drawn as a diegetic hologram from Zip's chest, not a tray.
- A title that dissolves into the world (G-audit Moment 1).

**Kind and size.** Polish. M for the font, words and frame kit. M for the title boot-up.

**Depends on.** Axis B's text budget.

### 6. Sound is synthesized beeps; there is no score and no foley (rebuild; not verified by ear)

**What is wrong.**
- **No recorded sound.** Every effect is a WebAudio oscillator or filtered noise (`sfx.ts:20-69`: `tap` is a
  660 Hz triangle, `catch` two triangles, `bell` three sines, `whoosh` band-passed noise).
- **The music** is sine "felt piano" notes from a pentatonic scale every 7–22 s (`kit/soundscape.ts:82`,
  `worlds/first-words-sound.ts:7-20`).
- **Ambience** is synthesized wind noise, synthesized bird chirps and sine bells.
- **Nothing else.** There are no footsteps, no surface sounds, no crowd walla, no composed theme. The Peal's "layers"
  are oscillator chords (`soundscape.ts:129`: sawtooth "choir").
- **The only recorded audio is the voice** (Gemini TTS clips).

**Why it matters.** Opinion, from the code, since I could not listen: half of "immersion" is sound. BotW's piano
fragments work because they are played and mixed by people. A sine-wave "choir" will read as a 1990s web toy on
headphones. The Peal (modelled on DMC5's song that grows with the rank) has no song.

**The fix.**
- A composed main theme with 6 beat cues and stems for the Peal layers (commissioned or licensed).
- A sampled foley set: footsteps per surface for Zip's metal feet, real bells, cloth and wind loops, and crowd walla
  in a made-up language.
- Keep the soundscape engine as the mixer and scheduler.

**Kind and size.** Rebuild (audio assets). L for the music, M for the foley.

**Depends on.** Budget (question 2).

### 7. The town is one 18 x 22 m court, and the crowd does not live (extend)

**What is wrong.**
- **Size.** The walkable town is a rectangle 18 m wide and 22 m deep (`facade.ts:83`: x −9..9, z −12..10). The route
  is one curve 18 m long (`facade.ts:19-22`).
- **The crowd is fixed spots.** Five people stand on fixed spots and three stroll back and forth between two points
  (`worlds/bellweather-folk.ts:9-35`). The stroller walk is clean (`sheets/folk-stroll.png`). But nobody works,
  carries, sits, sweeps, tends a bell, flies a kite or reacts to the place; they only greet Zip.
- **No settlement.** There is no visible city where these people live. The horizon holds two stepped blue towers.
- **The walk-through.** My walk through town (`sheets/townwalk.png`) is one street: an arch, a bell frame and the
  outlook rail. Walls of flat panel fill the sides.

**Why it matters.** "Do the town and the isles feel like places people live in, or like a level?" Today, a level. BotW
sells its villages through towns, stables and inns "bustling with people"
([Twinfinite](https://twinfinite.net/features/breath-of-the-wild-best-zelda/5)). Abeto's three.js game *Messenger*
proves a small browser world can feel inhabited when every resident has a place and a task
([80.lv](https://80.lv/articles/deliver-mail-on-tiny-colorful-planet-in-this-relaxing-web-game)).

**The fix. Don't make it bigger to walk; make it deeper to look at.**
- A dense skyline and a lower city visible over the rail, as far geometry or painted cards, lit at dusk.
- Two side alleys or balconies that are dressed but cannot be walked.
- 15–20 townsfolk with role loops: baker at the oven, bell-tuner on a ladder, kids chasing petals, a hard-light sign
  painter.
- Reactions to Zip's words: a crowd turns to look when "bloom" compiles.
- A schedule tied to the sky mood.

**Kind and size.** Extend. M for the code (role loops on the existing folk system). L for the motion clips and
dressing.

**Depends on.** Finding 1's rig and motion set.

### 8. Few awe set-pieces, and story shots without lens language (polish plus build)

**What is wrong.** Of the six set-pieces Vision 2.0 designed (`docs/VISION-2.0.md:85-91`):
- **Exist:**
  - the Chime dusk with its aurora (the best frame);
  - the ending's light flight to the tower (`dusk-ending.png`, `ending-late.png`);
  - the arch reveal, as a placement and a 2.2 s glance (`worlds/first-words-opening.ts:258`).
- **Missing:** the boot-up, the colour drain and return, the dive through the sentence, and the river of words.

How the story shots are built:
- **Fixed lenses.** They are only position, look target and shake (`story.ts:1250`, `main.ts:489`). There is no FOV
  change, no depth of field, no rack focus and no lens choice per beat.
- **The attack stages its climax with Zip's back to the camera,** at eye height, in front of a grey bollard. The villain
  ship is small in the upper frame and beams Mira up like a UFO abduction (`sheets/attack.png`).
- **The ending reveals the Warden** as a sprite through a stick lattice (`ending-window.png`).
- **The first proof that words come true is small.** "bloom" sprouts teal stems from the bed, flashes a ring and a
  petal puff, and leaves a few small flowers in a 1 m bed, a small share of the frame (`sheets/compile-bloom2.png`,
  frames 6–23). The first payoff in the game should fill the court: the tree, the bunting and the crowd's heads
  turning.

**Why it matters.** People share the "whoa" moments. Vision 2.1 itself says the award case needs "one moment people
clip and share". Today there isn't one.

**The fix.**
- Build Moments 1, 3 and 4 from the G-audit: the boot-up, the colour drain, and the dive. The colour drain is cheap
  now that the LUT and grade exist.
- Add a FOV and DOF channel to story shots, with a shot list per beat: a low angle on the ship, a close-up on Zip's
  face as Mira goes, a rack from the bells to the engine at the arch.
- Restage the attack so the camera sees Zip's face.

**Kind and size.** Polish for the shot channel (S). Build for each set-piece (M each).

**Depends on.** Finding 1 for faces worth a close-up. The v14 story pass (task S, lost) for the new attack.

### 9. The isles run at 14–16 fps on the RTX at High (polish; perf owns the fix)

**What is wrong.** This comes from the supervisor's RTX notes (`ev/rtx/NOTES.md`), not from my own runs:
- **The numbers.** Blossom Isle runs at 16 fps at High; with `ao=0` it runs at 67. Chime runs at 14–16 fps. The town
  runs at 92 idle.
- **Why the bench missed it.** Its sweep views are all in town.

**Why it matters.** At 15 fps every pan judders. The most beautiful place in the game (Chime at dusk) is the one that
stutters.

**The fix.** Axis E's. From the art side: until AO is fixed, the isles on High must not look worse with AO off. The
grass already grounds them.

**Kind and size.** Polish, S–M.

**Depends on.** Axis E.

### 10. Framing: dark verticals and the near-lens dither (polish)

**What is wrong.**
- **Posts through the frame.** A navy post cuts the hero vista (`v/e1-1280/hero-vista.png`, x≈890). A post runs
  through Zip at the skiff court (`skiff-court.png`, `v/e1-844/skiff-court-ui.png`).
- **The near-lens dither.** It dissolves Zip into dots when the lens is close (`p/e1/meet-zip-A-face.png`).
- **The caveat.** These are posed bench views. In play, K5's camera may avoid some of them (not verified in motion).
  The audit flagged the same posts on 27 Nov.

**The fix.**
- A vertical-occluder rule in the bench: flag any dark object taller than 40% of the frame within 15% of centre.
- A per-object "fade first" flag for the court's posts.

**Kind and size.** Polish, S.

**Depends on.** Nothing.

---

## The ten things that most break immersion (in play order of harm)

1. Doll faces up close (Mira's dot eyes; the chatting pair's hands passing through each other):
   `s/e1/mira-face/10.png`, `s/e1/folk-chat-face/08.png`.
2. Cards, bubbles and the brand plate over the scene, five at once in `ev/rtx/meet-c.jpg`.
3. Floating words as neon shop signs (Trebuchet in a box), the core fantasy: `ev/rtx/meet-a.jpg`, `skiff-b.jpg`.
4. Blossom Isle's cardboard gate, ball trees and stick signs, with no inhabitants: `ev/rtx/gate-a.jpg`,
   `v/e1-1280/blossom-gate.png`.
5. A wooden sailboat as the hero craft in "year 4000": `v/e1-1280/word-road.png`.
6. The villain as a 2D sticker, and a UFO tractor beam for the inciting incident: `sheets/attack.png`,
   `ending-window.png`.
7. Beep sound effects and sine-wave music (from the code; not heard).
8. Judder on the isles at 14–16 fps on the RTX (`ev/rtx/NOTES.md`).
9. A crowd with nothing to do (eight people, two loops), and a town that is one street (`sheets/townwalk.png`).
10. Conical straw hats on 55% of townsfolk (`kit/body-kit.ts:98`), the loudest "wrong era" signal and a costume
    borrowed from a real culture.

## What cannot reach the bar by tuning: the asset list for the pipeline

(Image model for concepts, then Hunyuan3D, TRELLIS.2 or Meshy for drafts, then Mixamo for rigs and motion, then
Blender for retopology, paint and bake.)

**Characters (finding 1).**
- **Concept sheets** (front, side, back, expressions) for Zip v2, Mira, the Warden (v14, with a mask over many eyes),
  Pim and Gus, Tavi, Oriel, and 6–8 townsfolk archetypes in year-4000 festival dress.
- **Lead meshes** at 15–25k triangles each, hand-retopologised with face loops. Painted texture at 1k–2k, with light
  and shadow painted in, Fortiche-style.
- **Crowd meshes** at 5–8k triangles each: 6–8 bodies × 3 outfits, sharing the rig, with texture atlases.
- **Rig.** Mixamo-standard humanoid (65 bones with fingers) plus a jaw, eyes and lids. Zip gets the same skeleton plus
  ears and scarf chain.
- **Faces.** 20–30 blend shapes for the four leads (visemes plus brows, lids, smile and frown).
- **Motion (about 40 clips).**
  - Idle: 3 variants per archetype.
  - Locomotion: walk, jog, run, start, stop, turn 90/180, and a slow walk without the crouch.
  - Conversation: 8 gestures (explain, point, shrug, laugh, lean in, arms crossed, nod, shake).
  - Reactions: 6 (gasp, cheer, flinch, look up, cower, applaud).
  - Work loops: 6 (knead and carry, tune a bell, paint a sign, sweep, fly a kite, tinker).
  - Sitting and leaning: 4.
  - Mira gestures and the "coding hard light" pose: 4.
  - The Warden: hover, turn and mask reveal.

**Villain set-pieces (finding 8).**
- A 3D Warden ship designed as a set-piece (30–60k triangles, emissive panels).
- The Warden's tower and window.

**World dressing (finding 2).**
- A modular year-4000 kit: hard-light signs and frames, lumen street lights, alloy posts with light seams, nano-fibre
  bunting, rail and bridge segments.
- Zip's swarm craft in 4–5 shapes (glider, dart, manta, flock).
- A skyline set: 6–10 far spires and buildings, low-poly with emissive windows.

**Isles (finding 3).**
- 3 identity landmarks: a building-scale word loom, a signal spire for Chime, and Blossom's gate as architecture.
- Sculpted rock undersides with strata, overhangs and roots (2–3 variants, baked and painted).

**Surfaces (finding 4).**
- A painted trim sheet plus 6–8 tileable painted textures (plaster, flagstone, brass, glass, alloy, nano-cloth, rock).
- Decal set: moss, stains, petal drifts, light scorch.

**Effects and interface (finding 5).**
- An MSDF glyph font for the floating words, and 6–10 painted flipbook sprites (sparks, petals, word dust).
- A licensed display and text type pair, and one painted 9-slice UI frame set.

**Audio (finding 6).**
- Main theme, 6 beat cues and stems for the Peal layers.
- Foley: footsteps × 4 surfaces, real bell samples × 7 pitches, cloth and wind loops, crowd walla, a compile "print"
  sound, and the ship's engine.

## Quick wins (each under two hours, each visibly helps)

1. **Townsfolk hats.** Drop the conical straw hat from the default pool, or take it under 10%
   (`kit/body-kit.ts:98`). It is the loudest wrong-era and borrowed-costume signal.
2. **The chatting pair.** Stop them interpenetrating: move them 1.0–1.1 m apart and fill the pocket the way
   `sealPockets` does (`worlds/bellweather-folk.ts:15-16`, `facade.ts:45`), or turn them 30° toward the view.
3. **The brand plate.** Show it on the title and pause only (`style.css`/`main.ts`); it is permanent today.
4. **Floating words.** Drop the dark rounded box and brackets behind them (`kit/holo.ts:65-74`: `backing` paints `rgba(6,26,40,.62)` glass behind every glyph). Keep the glow edge
   and set a characterful OFL font, loaded once.
5. **One OFL type pair** for the cards and bubbles, replacing Trebuchet and Georgia (`style.css`).
6. **Specular allowlist.** Let named materials skip `lambertize` (bells, glass fronts, Zip's shell, hard-light) and
   get a single stepped specular band (`painted.ts:412`).
7. **Compiled things keep a teal seam** after the resolve (`kit/compile.ts`, `ERA_COMPILE`), so the made kite, loaf
   and lantern read as 4000 and not as 1900.
8. **The skiff, interim.** Hide the mast and sail, and add `ERA_FIBRE` seams to the hull, until the swarm craft exists.
9. **Story shot lens.** Add an optional `fov` to the story `shot` object and use it in the attack (a 35° close-up on
   Zip as the beam takes Mira) (`story.ts:1250`, `main.ts:489`).
10. **Bench views on the isles.** Add Blossom and Chime to `BENCH_SWEEP_VIEWS`, so the isles' frame rate and look are
    in every A/B from now on (`worlds/first-words-bench.ts:48`).

## Not verified / needs the RTX, a phone or human hands

- **Motion feel.** My strips are stills at about 10 per second on software GL (`s/e1/*`). They show poses and
  intersections, not timing, weight or smoothness. Judge Zip's walk, stop and turn, and the crowd, in Desmic's hands
  on the RTX.
- **Sound.** I could not hear anything; every audio statement comes from the code.
- **The compile on a GPU.** The "bloom" and "kite" compiles are verified only as stills (`sheets/compile-bloom2.png`,
  `sheets/compile-kite-crop.png`). The glow and halation of the teal lattice need the RTX.
- **Phones.** Phone frames (F15, S24) were not taken. My 844x390 frames are software GL at DPR 1.5.
- **K5's camera in motion.** Whether it avoids the dark posts of finding 10 is unverified; my views are posed.
- **Faces moving with voice.** In my strips Mira's mouth did not visibly move (`s/e1/mira-face`): her greeting may not
  have fired, or headless audio may not have driven the mouth.
- **Tavi, Oriel and the Kid** were not found by my portrait script at their beats (not photographed).

## Questions for Desmic

1. **People's proportions.** Adult, Arcane-like proportions with painted faces (the "baker" concept in
   `authoring/characters/ai/baker/concept.png`), or the current big-head doll style made better? Every character asset
   depends on this, and the character doc has had it open since 8 Nov.
2. **Spending on assets.** Can we pay for the pieces a free tier cannot make? That means a paid image-model key or
   Meshy/Tripo Pro for drafts, and a composer or licensed music for the score. If yes, what is the monthly ceiling?
3. **The town's scale.** Keep the one court and make it deeper (a skyline, dressed alleys, a working crowd), or open a
   second walkable street in the first 20 minutes? My recommendation is deeper, which fits "depth before breadth".
