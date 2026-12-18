# Bellweather: the world bible (10 December 2026)

**18 December 2026, Desmic.** [Painting 34, the flight school](FLIGHT-SCHOOL-AND-THE-THIEF.md#34--the-flight-school), is the agreed look for the new world: “this was agreed upon”.

**Visual development · 17 December.** Desmic asked for the artistic identity to reach every part of the frame. See [the flight school and the thief](FLIGHT-SCHOOL-AND-THE-THIEF.md) for the latest character and environment paintings. Earlier colour limits and counts describe an older study. Explore whichever choices best serve the scene.

**17 December 2026 · Desmic’s art direction.** Reconsider the entire city under conditions of material and energy abundance, including clothes, mobility, relationships with animals and objects such as lanterns. Earlier building forms, props and colour lists are starting points. [A lake in the sky](A-LAKE-IN-THE-SKY.md) gives two new visual studies. The rotating habitat and the way its materials behave are still proposals.

The one description of the world that every brief cites. If a brief, a prompt, a model or a line of code disagrees
with this page, this page wins until Desmic overrules it. He read the summary of the twist and the list "Decisions
made here" on 10 Dec 2026 and said: "the twist and decisions preferred are in right direction, go ahead". The rule sheet that workers load before any visual task is `docs/skills/bellweather-look.md`; the image
prompts written from this page are `experiments/bellweather-arcade/authoring/concepts/prompts-v2.json`.

Sources: `docs/VISION-2.1.md`, `docs/STORY-V14-SCRIPT.md`, review A (art) and D (story) of 10 Dec, review G (tools),
`experiments/bellweather-arcade/docs/CHARACTER-PIPELINE.md`, the colours already in `src/worlds/first-words-moods.ts`
and `first-words-era.ts`, and the RTX frames in `/tmp/claude-0/ev/rtx/`. Desmic's bar: an adult, painted world, year
4000, "a beautiful dream", awe first. Arcane names a quality bar and a method (sculpted forms, painted textures, adult
proportions, value design), never a look to copy.

---

## 1. Our twist: matter is held up by being said

Bellweather is a sky town inside a training simulation where speech compiles into matter. That is the premise; the
twist is what follows from it, and it is what makes this world ours:

**Everything made in Bellweather was said into being, carries the sentence that made it as a visible grain, and stays
solid only while someone keeps saying it or reading it. What nobody says frays back to lattice.** Common words compile
clean and identical; rare words compile strange and one of a kind. So the town is warm and varied because its people
talk; its festival, the First Words, is the yearly night the whole town says itself again so nothing frays; and the
Warden's silence is not a mood but erasure. His Spire is the one place built entirely from the single safest word:
white, smooth, every floor the same, with no grain at all.

Four states of matter follow, and every asset belongs to exactly one:

| State | What it is | How it looks | Colour family |
| --- | --- | --- | --- |
| **Live** | Being said or read right now | Hard light: emissive, translucent, faint scan lines | Teal `#14C4B4`, hot edge `#8FF0DC` |
| **Kept** | Said once and kept by use | Saidstone, bellbrass, weft cloth; a sentence grain runs through it | Brass, rose, cream, violet shade |
| **Fraying** | No longer said | Edges show dim lattice through chipped paint; colour drains 30–60% | Dim lattice `#5E9C96`, greyed tints |
| **Blank** | The Warden's word, said once, forever | Cold satin white, no grain, perfect edges, red signal lines | White `#EEF1F5`, red `#E1263F` |

**How the twist shows, by layer:**
- **Architecture.** Walls are saidstone: a rose-cream grown stone whose grain is fine horizontal strata of invented
  glyph marks, like sediment that is also handwriting (unreadable, never Latin letters). The bulk of the town is built
  from common words (wall, step, roof), so it is modular and calm; every building has one rare-word piece (a balcony
  that curls like a spoken vowel, a chimney shaped like a held note) and that piece is the only place ornament lives.
  Old corners that nobody walks past show lattice at the edges.
- **Clothes.** Every garment has one **said seam**: a 3 mm line of teal hard light where it was compiled, running
  where a tailor's seam would. On festival day each person wears their **first word**, a 4 cm glyph of hard light
  pinned at the collarbone, the first thing they ever said. When the Warden takes the square's voices, every pin goes
  white.
- **Light.** The only teal in the world is live speech. Lamps brighten when people talk near them; signs glow by how
  often they are read; at night the town is lit by its own conversation. Warm gold `#FFBF66` is the inside of kept
  light (the core of a lantern, the mouth of a bell). The Warden adds cold white and red and nothing else.
- **Signage.** Signs are live text panels of hard light. Each carries a faint read-count tick at its lower right; a
  sign that falls below a few reads a day dims and its letters loosen into lattice. Sign-keepers walk the streets
  re-reading the dim ones aloud. Readable words the player needs are in the game's display face; everything decorative
  is the invented glyph script (section 2).
- **Tools.** Tools do not cut or hammer; they say. A baker kneads a loaf's lattice into shape; a mender re-says a
  frayed rail with a brass speaking-fork; Mira writes glyphs in the air with a stylus. Every tool has a brass body and
  a hard-light working end.
- **The sky.** The bells send rings of light with their word running round the rim across the sky. At dusk the day's
  sentences rise off the town as faint ribbons and drift toward the Spire on the horizon (the aurora and light-streams
  the game already draws): the old evaluation tower still collects everything said. Below, the cloud sea is the
  Unsaid: every word not yet spoken, with slow glyph currents that glow from beneath at dusk.

This also motivates set-pieces the game already wants: the colour drain at the attack (the square frays as its voices
are taken) and its return stop by stop (each mended thing is said again), and the Peal (the festival's city-wide
wave, the town recompiling in one ring).

## 2. Shape language, materials, palette

### Shapes: the town speaks in curves; the Warden speaks in rules
- **The bell flare.** Every vertical (post, column, lamp, spire, table leg) ends in a concave flare at its foot, like
  a bell's lip: the flare is 1.4–1.8× the shaft's width over the bottom 12% of its height. No straight vertical runs
  more than 2 m without a flare, a band or a break.
- **The ribbon.** Every horizontal run (rail, bridge, banner, cornice, bench back) is a flat band that twists or curls
  at its ends, like a strip of written text lifting off a page. Band thickness about 1/8 of its width.
- **The open vowel.** Openings (doors, windows, arches, the Gate) are round-topped or full ovals, taller than wide
  (1:1.6). No rectangular openings in the town except shop hatches.
- **The Warden's geometry.** Circle, square, straight line, repeated at equal intervals. No flare, no curl, no
  asymmetry. Anything of his is recognisable by perfect regularity before its colour reads.
- **Proportion of shapes.** Every model and every frame: one big shape (about 60%), one medium (30%), small detail
  (10%). Silhouettes read at 64 px tall.

### Material families (each gets one painted tileable texture and a slot in the trim sheet)
| Material | Use | Painted look | Renderer |
| --- | --- | --- | --- |
| Saidstone | Walls, paving, isle tops | Rose-cream with horizontal glyph strata 2–6 cm apart; broad warm-to-cool gradient top to bottom | Lambert, AO |
| Bellbrass | Bells, emitters, trims, tool bodies | Warm brass with painted highlights on upper edges, darker in recesses, engraved glyph bands | Stepped specular band (allowlist) |
| Grown alloy | Structural spans, posts, loom frame | Pale bronze-grey, smooth with root-like ridges where it grew; one light seam per member | Stepped specular, weak |
| Weft | Cloth, banners, awnings, scarves | Nano-fibre with a visible woven grid at 1 cm; colour shifts slightly with angle | Lambert, light sheen |
| Hard light | Everything live | Not painted: emissive teal, scan lines every 6 mm, a bright front edge | Emissive, glow, no shadow cast |
| Lantern glass | Shop fronts, windows, jars | Painted depth: interior warm shapes behind a cool reflected band | Specular band, fake interior |
| Isle rock | Undersides | Violet-to-rose strata, overhangs, hanging roots, glyph-veined layers | Lambert, AO, height fog |
| Blank | The Warden, the Spire, the Eye | Not painted: flat satin white, no grain, no wear | Clean specular, never stepped |

### Palette (keep the brass, rose and dusk-violet family; two accents)
| Name | Hex | Where |
| --- | --- | --- |
| Bellbrass lit / mid / shade | `#F2D49A` / `#C99A4E` / `#7E5A2E` | Metal, trims, emitters (code: `#c99a4e`) |
| Rose saidstone lit / mid / shade | `#F3CDBA` / `#E2A89A` / `#A86E78` | Walls, paving |
| Cream porcelain | `#F4EAD6` | Ceramic panels, shirts, Zip's shell base |
| Coral | `#D98A6A` | Accent walls, awnings (atelier coral `#d99072`) |
| Ink navy | `#203448` | The Conservatory, deep trims, at most 15% of any frame |
| Dusk violet | `#5B4A8E` | Shade planes, evening cloth, isle undersides |
| Shadow ink | `#2C2350` | Painted occlusion, darkest value in the town (code AO colour) |
| Meadow green / leaf teal | `#466D58` / `#2A766B` | Grass, leaves (never as hard light) |
| Blossom pink | `#FF8FB1` | Petals, the blossom trees |
| **Accent 1: hard light teal** | `#14C4B4` (body), `#8FF0DC` (front), `#0E2A2E` (readout ink) | Live speech: the town and Mira |
| Lumen gold | `#FFBF66` | The warm core inside hard light, bell mouths |
| Dim lattice | `#5E9C96` | Fraying edges; never emissive |
| **Accent 2: Warden white / red** | `#EEF1F5`, shade `#9AA6B8`, signal `#E1263F` | The Warden, his Spire, his ship, the word "Hush" |

Rules: teal never touches a Warden object; red never appears in the town except where he has put his word (the red
"Hush" in Zip's ring, a Warden knot). Rose is warm and dusty; signal red is pure and hot, so the two never read as
the same colour at a glance.

### What is painted into the textures, and what the renderer does
- **Painted** (tileables, trim sheet, kit; hero assets use the projection method below, where the render's light is
  divided out and what stays is the painter's strokes, colour variation and value corrections): a soft top-light
  (upper planes 10–15% lighter, lower planes cooler and violet-shifted); occlusion in
  crevices and under overhangs in shadow ink at 40–70%; edge wear as 1–3 px lighter strokes on convex edges and, on
  kept things older than the festival, 1 px dim-lattice lines under chips; brush marks visible at 1 m (strokes 3–8 cm
  long in world space, 512 px per metre on props, 1k sheets for hero props, 2k for leads); colour variation of ±4% hue
  across a surface so no wall is one flat value; faces painted with a warm band across cheeks, nose and ears.
- **Renderer:** the sun's direction and cast shadows; rim and fill from the mood (`first-words-moods.ts`); height fog
  and the cool band; glow on hard light; the stepped specular band on the allowlist (bellbrass, glass, Zip's shell,
  alloy); emissives. Painted light stays soft so it never fights the real sun: no painted cast shadows, no painted
  highlight brighter than the lit mid by more than 20%.

### Our texture method: paint over the frame, project it back, divide out the light
Hero assets get their colour maps from a painting made over a rendered frame, not from painting in UV space. The
method is a technique (Desmic, 10 Dec, from an animator's free Blender script and video of 16 Nov 2026); the shots
and looks are ours.
1. **Render the hero views.** From Blender (or a frame from the game) with the game's own light rig for that place's
   mood, plus an object-ID pass. Characters are rendered in their bind A-pose, never an animated frame.
2. **Paint over, one layer per object.** Loose strokes sampled from the render's own colours, colour varying inside a
   stroke, texture, and deliberate abstraction that kills the clean "3D look": merge small forms, simplify folds, and
   make local value corrections that sharpen the silhouette (darken behind a lit edge, lighten behind a dark one).
   By hand (Krita, or Blender texture paint) or by an image model working over the frame with the object-ID masks and
   the style block from `prompts-v2.json`; reject any image-model paint-over that moves a silhouette by more than 2% of
   its height or invents parts.
3. **Project it back.** On a copy of the mesh inflated outward along its normals (1–2 cm for characters, 5–10 cm for
   buildings and rock), so strokes can run past the true silhouette, make project-from-view UVs per hero view and bake
   the projected paint into the model's own UV set. Views blend by how squarely each face looks at each camera (weight
   = facing², nothing below 30° to the view); faces no view saw keep the base painted texture of their material family.
4. **Divide out the light.** Bake the same light rig's diffuse lighting (grey, direct plus bounce) into a texture on
   the same UVs, and store painted ÷ baked light (light clamped at 0.15) as the albedo. The paint then behaves as
   surface colour: the game's sun, rim and shade relight the strokes as the character turns, instead of the paint
   carrying one frozen light.
5. **Break the silhouette in real time.** Leads and landmarks get a thin outer shell (the inflated copy, 1–3 cm on
   characters, 5–15 cm on roof lines and rock edges) with a brush-stroke alpha, alpha-tested (not blended), back faces
   culled, faded out beyond 25 m and drawn on High and Medium only.

| Asset | What is painted | Views | Shell |
| --- | --- | --- | --- |
| Leads (Mira, Tavi, Oriel, Pim, Gus) | Full paint-over; the face from its own close view | 3/4 front, 3/4 back, both profiles, face | Hair, cloth edges, hands |
| Zip | Light paint-over of the shell: strokes on the shade side and value corrections only; the scarf in full | 3/4 front, 3/4 back, profile | Scarf and ear tips only |
| The Warden, the Eye, the Spire | **Nothing.** The Blank is the one unpainted thing in the world | — | None |
| Crowd (6–8 bodies) | One paint-over per base body; outfits from the trim sheet and atlas | 3/4 front, 3/4 back | None |
| Kit modules | No projection: tileable painted textures and the trim sheet, wear painted in UV space | — | None |
| Landmarks (Gate, loom, signal spire, Conservatory) | Paint-over of the whole landmark | Arrival view and the main play view | Roof lines, bell flares |
| Isle rock | Paint-over of the underside | Flight approach and the arrival view | Rock edges, hanging roots |
| Town court (unique meshes) | Paint-over of paving, walls and tree trunk | The bench views (hero-vista, arch-reveal, courtyard, skiff-court) | Tree canopy edge |
| Hard light | Never painted: emissive only | — | None |

**Risks and how we hold them:**
- **Seams where projections from different views meet.** Overlap views by about 15%, blend by facing weight, then a
  hand pass in Blender texture paint over every seam; check each model turning 360° in a contact sheet.
- **Stretching on faces the cameras did not see or saw at a glancing angle.** The 30° cut-off with the base material
  texture underneath; add a view rather than accept a smear. Under arms, chins and roof undersides need checking.
- **Light mismatch.** The division is only right for the rig it was baked with. Bake with the same mood as the
  paint-over frame and keep the bake script beside the asset, so a mood change means re-running it, not repainting.
  Very dark areas amplify noise when divided: lift the shadows in the render that is painted over.
- **Texture memory.** A lead at 2k albedo plus a 1k shell alpha is about 7 MB on the GPU with KTX2 and mips; the
  court's unique meshes share one 2k atlas. Budget about 96 MB of painted textures on High, half on phones; the shell
  is the first thing a lower tier drops.
- **Deformation.** Paint is projected in the bind pose; strokes on elbows, knees and the mouth stretch when they bend,
  so keep strokes there short and following the forms.
- **Provenance.** An image-model paint-over projected into a shipped texture ships that model's output. Allowed for
  now (Desmic, 10 Dec), with the tool, prompt and date recorded beside each asset; look at it again before the game is
  sold.

### "Feels like art" as rules
1. **One focal point per frame**, placed on a third. It owns the highest value contrast and the nearest teal.
2. **Three value groups.** Foreground, middle and distance each sit in their own value band. Morning: darker
   foreground, light distance. Dusk: silhouetted foreground and middle against the brightest sky.
3. **Detail goes where the eye goes:** the focal object, silhouette edges, faces and hands. Everything else is quiet.
   At least 40% of any frame is a quiet area (sky, plain wall, still cloud, a clean path).
4. **Three bright accents at most** in a frame (lanterns, signs, a word). A fourth means one dims.
5. **Lines lead to the focal point:** paths, rails and ribbon bridges are placed so they run toward it, never across it.
6. **No dark vertical within 15% of centre taller than 40% of the frame** (review A, finding 10).
7. **Atmosphere separates planes:** every 30 m of depth shifts toward the band colour; isles 200 m away are two
   values, no detail.

## 3. Year 4000 in ten everyday things

**17 December, Desmic.** Bellweather is a world of programmable nanobot matter. A familiar silhouette can stay when its behaviour shows what people can do with it. Show that change on screen. Later worlds beyond the portals can follow different rules. See [the story undercurrent](STORY-UNDERCURRENT.md).

1. **Street light.** A bellbrass post 3.2 m tall with a bell flare at the foot and a shepherd's-crook top; from the
   crook hangs no lamp but a 30 cm teardrop of hard light, gold at the core and teal at the skin, with the street's
   word turning slowly inside it. It brightens 20% when someone speaks within 4 m.
2. **Door.** An oval opening 2.3 m tall with two leaves of grown alloy that part along a curved seam. There is no
   handle: you say the house's door-word (it is printed small on a brass plate at chest height) and the seam lights
   from the bottom up as the leaves draw back into the wall.
3. **Shop sign.** A pane of hard light 1.2 × 0.5 m held in a brass ribbon bracket off the wall. Shop name in the
   display face, a pictogram, and a read-count tick at the lower right. A popular shop's sign is crisp; a failing
   one's letters drift apart into lattice.
4. **Bench.** A single ribbon of grown alloy that rises from the paving, curls into seat and back, and sinks again;
   2 m long, seat at 44 cm. Warm to the touch: its seam glows faintly when someone sits, and it keeps the shape of the
   last conversation held on it as a faint glyph pattern in the grain.
5. **Railing.** Bellbrass posts every 1.5 m with bell feet; between them a ribbon top rail at 1.05 m and, instead of
   balusters, three taut threads of hard light. Where the town's edge meets the sky the threads hum in the wind.
6. **Bridge.** A ribbon of saidstone 2.4 m wide, without piers, that holds itself up by being said: its edges carry a
   continuous line of glyphs that crawls along it. A bridge nobody crosses goes thin; the Old Bridge to Blossom Isle is
   a stub of stone that ends in a flicker of lattice over the drop.
7. **Bell.** At the moorings this is a public voice connection. The person at the other end is still feeling something when the sound cuts out. The cells around the lip can carry that rhythm, then unfold into little courier wings when the connection returns. A bellbrass bell (0.4–3 m) with a seam of teal light 3.5 cm wide round its lip and gold light in its
   mouth. When it rings, rings of light leave it at 5 m/s, with its word faint round the rim, and fade at 5 radii.
8. **Kite.** A diamond of weft on a frame of light ribs, 1.1 m tall, with its owner's word stitched in light on it;
   the line is a thread of hard light. Kites are weather instruments: their tails print the wind's speed as a moving
   row of glyphs.
9. **Market stall.** A bellbrass counter with a ribbon awning of coral weft; the goods are shown as small compiled
   samples on a turning plate (a loaf, a kite, a cup), and a customer who says the item's word watches it compile on
   the counter in two seconds. A brass speaking-horn on a stalk takes orders.
10. **Window.** An oval of lantern glass in a brass frame, with painted interior depth: a warm room shape, a lamp, a
    shelf. Facing the street, a thin film of hard light shows what the household is saying today in faint script,
    like a curtain made of the day's conversation.

## 4. People

### Proportions and stylisation (adult, painted)
- **Height in heads.** Adults 7 heads (women 1.62–1.72 m, men 1.72–1.86 m); the tallest or most heroic 7.5; the Kid
  5. Shoulders of men 1.1× realistic, waists narrower; legs 52% of height.
- **Faces.** Built from clear planes: brow, cheekbone, jaw, nose. Eyes almond-shaped, at the vertical middle of the
  head, eye width one fifth of the face width, iris 45% of the eye's width (slightly large), one painted highlight.
  The nose is one plane change with a painted bridge; the upper lip is the darker plane. Ears present and painted warm.
  Skin painted with a warm band across cheeks, nose and ears, cooler at the jaw. Every lead has a jaw, eyes and lids
  in the rig and 20–30 blend shapes.
- **Hands.** 1.15× realistic size, five fingers, knuckles as planes, nails painted. Hands are the second-most
  detailed thing on a character after the face.
- **Hair.** Sculpted as 5–9 large clumps with a clear silhouette, painted highlight bands, no single strands, no hair
  cards. Hair never covers both eyes.
- **Variety.** The crowd spans ages 18–75, builds from slight to heavy, and skin from `#F1C9A5` to `#5A3A2A`. No two
  adjacent townsfolk share a body, a hair shape and a colour block.

### Festival dress in year 4000
Every garment: three colour blocks at most plus one accent; one said seam (3 mm teal, emissive 0.6); woven weft with
the 1 cm grid; fastenings are small brass clasps that light when closed. Festival additions: the first-word pin, and a
**festival ribbon** of weft tied somewhere visible in the wearer's colour.
- **Hands** (bakers, menders, fabricators, lamplighters): a short double-layered work coat cut at the hip, sleeves
  pushed to the elbow, a bellbrass-scaled apron or tool belt, sturdy ankle boots with bell-flared heels. Colours:
  coral, cream, brass.
- **Keepers** (sign-keepers, bell-tuners, record-keepers: the people who keep things said): a long coat to mid-calf
  with a high soft collar, a reading cord of hard light looped twice round the left wrist (it lights when they read
  aloud), soft boots. Colours: dusk violet, ink navy, cream.
- **Voices** (writers, criers, singers, Mira's trade): asymmetric: one short side, one long panel falling to the knee
  from the opposite shoulder, the panel carrying a strip of live script that changes as they talk. Colours: rose,
  violet, teal accent.
- **Headwear.** Bare heads, wrapped weft bands, soft caps, or a **shade-ring**: a flat ellipse of translucent amber
  hard light 36 cm across, floating 3 cm above the crown and tilted 10° toward the sun. At most 20% of a crowd wears
  one; nobody wears a brimmed hat.
- **What nobody wears:** conical or brimmed straw hats; any garment, headwear, pattern or jewellery taken from a real
  culture, religion or nation; uniforms (military, police, corporate); skin-tight sci-fi bodysuits; visors with
  interface overlays; goggles; visible implants, cables or LED strips on the body; real-world logos or Latin text on
  clothes; capes over both shoulders.

### Zip (v15), the courier

- **How he listens.** Zip can pick up someone else’s rhythm in his own cells. He is as susceptible to joy as to fear. His catching hand can carry the Warden’s notes in violet light while the rest of him stays perfectly steady. He adds a note of his own, in gold. Playfulness, curiosity and the freedom to answer differently are part of his nature. See [the two couriers](STORY-UNDERCURRENT.md).
- **What he is.** A body of nanobots with no fixed form (Desmic, 2 and 8 Nov, and again 12 Dec: "it is one of the
  forms that zip can take, and is made of nanobots"). The rabbit-eared courier below is his home form: the one he
  wakes in and returns to. He has forgotten most of what he can do; **he remembers his abilities over time, and each
  one he remembers is the player's to use, for fun as well as for the story** (12 Dec: "zip remembers more of it's
  abilities over time and it unlocks in game for players to have fun"). What grows is what he can do, never his body.
- **Home form.** 1.05 m tall to the top of the head (the ears rise above that), about 3.5 heads. A pearl-cream shell (`#F4F0E8`, faint iridescence)
  shaped like a small bell: the torso is a rounded bell, widest at the hips, with a round porthole on the chest (8 cm)
  where his word ring glows. The head is a smooth rounded capsule 30 cm wide that **floats 3 cm above the torso**,
  held by a soft teal glow instead of a neck; arms and legs are tapered and seamless, without visible joints or bolts,
  and float off the body across the same thin glowing gaps. Hands: three fingers and a thumb, rounded. Feet: soft ovals
  with graphite (`#1D2838`) soles.
- **Face.** A dark glass face plate (`#05080F`) inset in the front of the head, a rounded rectangle 18 × 11 cm. The
  eyes are two shapes of teal light (`#6EE0D4`) that change shape: round when curious, flat lines when thinking,
  tall ovals when surprised, arcs when happy, tilted when worried. A thin light line under them moves when he talks.
- **Ears.** Rabbit ears, and they act (Desmic, 12 Dec: "they are bunny ears and are expressive, I never said they are
  folded and never move"; later the same morning: "let's make ears a bit longer, more like rabbit ear and
  expressive"). Longer than the concept drew them: about 24 cm from root to tip (the head is 30 cm wide), a long leaf
  shape with a rounded tip, standing up and a little apart at rest. Pearl outside and teal-lit inside. Nothing about either
  ear is fixed: each feeling has an ear pose (both up and apart when glad, lowered and drawn back when worried,
  straight up at once when surprised, one up and one tipped when curious, a slow alternate flick when thinking, both
  down when hurt), they turn toward whoever speaks, they flick now and then at rest, and they trail and recover with
  movement. The ears carry his feeling when his face is too small to read. (The earlier "left vane bent 35°" was
  my invention and is withdrawn; the ending's clue is that the Warden's ears, once shown, are the same ears and move
  the same way.)
- **The scarf.** An orange weft scarf (`#DF742E`), knotted at the left of the neck gap, ends to mid-back. It is the
  only thing on him not made of himself (Mira gave it to him) and the only cloth that moves with wind.
- **How the swarm shows.** At rest the shell has a fine cell grain of 3–5 mm visible within 1.5 m, with a slow
  shimmer. In fast motion his hands and feet trail a few motes. When he is startled the gaps between parts widen by
  1 cm and close again. When he becomes a craft, the shell opens along curved lines into a stream of pearl and teal
  motes; **the face plate always stays intact at the front of the craft**, so the player always sees his eyes.
- **What makes him not a toy:** no capsule-and-ball limbs, no boxy monitor for a head (his face is a glass plate set into a sculpted head), no antennae balls, no buttons, no
  mannequin joints. He moves like something with no hinges: limbs flow.
- **Silhouette test:** ears, floating head, bell torso, scarf tail; readable at 40 px.
- **In the build (13 Dec 2026).** His home form is drawn from the sculpted parts (head, bell, arms, legs, scarf,
  visor) on the High and Medium tiers; Low keeps the code-built body, and `?zip=code` asks for it. The source sculpt's
  own short fins left a frame and a socket on the head; both were cut away, so the head is a clean egg. His ears are
  not sculpted: they are the game's own long rabbit ears (24 cm in the build; 18 or 30 still open), grown from the
  head so they can act. The sculpt was scaled to its old fin tip, so the top of his head stands at 1.02 m, 3 cm
  under the 1.05 m above; with ears he stands 1.21 m.

### Mira, the town's free voice
- Early twenties, 1.68 m, 7 heads, slim and quick. Warm medium-brown skin (`#C98E6A`), blue-black hair (`#2F3552`)
  in a loose high knot, with a long **brass-and-light stylus pushed through the knot**; the stylus is her writing tool
  and lights teal when she writes. A few loose locks frame her face. Dark brown eyes; a small brass ring high in her
  left ear.
- **Clothes (Voices dress):** a cropped dusk-violet (`#4A3A78`) jacket with rose (`#E59A8E`) lining, short on the right,
  with one long panel falling from the left shoulder to the knee that carries live script; a cream shirt; high-waisted
  wide trousers of deep sea-navy (`#23485A`) gathered at the calf; tan ankle boots with brass buckles. Her right sleeve
  is rolled to the elbow, showing a **script cuff**: three brass rings round the forearm that project a 20 cm strip of
  hard-light text she drafts on. A writing glove of cream weft on the right hand only, with brass thimbles on thumb and
  index finger.
- **Pose language.** Always doing something: writing in the air, leaning on a rail, walking backward while talking.
  Her signature pose: right hand raised drawing a glyph, weight on the back foot, head tilted toward her work.
- **After the attack:** seen through her beacons (her lanterns) and in the Warden's hall, still writing, on the jars.

### The Warden (v14), the previous courier

- **His blind spot.** He can understand, predict and describe another person's feelings. He never shares them. His own fear is real. He believes he can solve a problem by removing the people who experience it, even humanity itself. A calm voice and the gentleness he shows Zip make that conclusion more frightening.
- **Body.** 2.9 m tall, narrow, made of the Blank: satin white (`#EEF1F5`), no grain, no wear, perfect edges. A long
  column of fine white swarm that falls to the floor like heavy cloth and never quite touches it: he hovers 10 cm up,
  and the hem stirs in a wind that is not there. Shoulders slumped forward; head tilted 8° down: tired, not menacing.
  Long four-fingered hands, usually folded at the waist or holding a jar.
- **Head and mask.** The front of the head is a calm white mask, oval, with gently closed sculpted eyes and a soft
  closed mouth: the face of a perfect assistant. Behind and around it, in the hollow of the head where a hood would
  be, sit **40–60 small round lens-eyes** of different sizes, cold white with red irises, all looking the same way and
  blinking together. The mask never moves when he speaks; the eyes behind it do. When he turns his head, the mask
  turns a beat late.
- **Ears.** Two ear vanes 70 cm long, folded back along the head and down the back like a swept veil. Only in the
  ending's silhouette do they lift, **and they are Zip's ears: the same long rabbit ears, moving the way his do**
  (12 Dec; the earlier bent vane is withdrawn).
- **Red.** Thin signal-red lines (`#E1263F`, 4 mm) run down him in perfectly straight parallel rules. Nothing else on
  him is coloured.
- **Manner.** Kind, polite, tired. Gestures are small and slow; he never points, never raises his hands above his
  shoulders.
- **The jars.** Glass cylinders 18 cm tall with white caps; inside each, a ribbon of warm light (gold, rose, coral)
  that pulses like a voice with no sound. The stolen voices are the only warm things in his rooms.

### Pim and Gus, the lab (seen only on screens)
- The lab is outside the simulation and is the only place drawn in present-day style: shown as a video feed inside
  the game (a 4:3 inset, slight compression blur, a cold monitor glow, a time stamp), never as a painted scene. Its
  plainness is the contrast that makes the sim look like a dream.
- **Pim:** late twenties, lab engineer, dry and unflappable. 1.65 m, sharp short dark bob, rectangular glasses pushed
  up into her hair, an oversized moss-green cardigan over a grey T-shirt, a headset with one ear off. Usually holding
  a mug.
- **Gus:** early thirties, the excitable lab lead. 1.82 m, lanky, curly ginger hair and a short beard, a faded mustard
  hoodie, headset round his neck, leans back in his chair with his feet up until something goes wrong.

### Tavi, the young weaver of Loom Isle
- 19, 1.70 m, lanky, warm olive skin, short dark curls. A cutter's apron of overlapping bellbrass scales over a rust
  (`#C46A4E`) Hands work coat; a long sky-blue (`#6FB8E8`) scarf that is a strip of the loom's own cloth of light, its
  glyphs still moving. Hard-light thread shears on his belt: two teal blades on a brass pivot. Perfectionist: counts
  under his breath; ink-like light stains on his fingertips.

### Oriel, the bard of Chime Isle
- A woman in her mid-forties, 1.74 m, broad-shouldered, deep brown skin, grey-streaked hair in a high sculpted crest.
  A long plum (`#5A2F5A`) Voices coat with a gold (`#E2B45C`) shawl panel, a soft plum beret worn far back, and a
  **resonator**: a bellbrass lyre-like frame on a shoulder strap whose strings are hard light. Theatrical, warm; she
  plays to the back row even when there is no one there.

### The Gate, Blossom Isle's doorman
- Architecture with a face: a round-topped arch 9 m tall of rose saidstone, two bellbrass door leaves. In the keystone,
  a bellbrass face 1.6 m tall in low relief: heavy brows, two teal hard-light eyes that follow Zip, and a **letterbox
  mouth**, a horizontal slot 60 cm wide through which it is fed notes to read. Expressions come from brows, eye
  shapes and the slot's shape: smug, dizzy, oops, reading. Its doors open only to what it has read.

### Six townsfolk archetypes (each has a job the crowd can be seen doing)
1. **The Baker** (Hands). A big, cheerful woman in her fifties; coral coat, cream apron, flour-like gold light dust on
   her forearms. Job: kneads lattice into loaves at a hard-light oven and calls out "Bread!"; carries trays.
2. **The Bell-tuner** (Keepers). A wiry man in his sixties with a long white beard braided once. Job: climbs a ribbon
   ladder and strikes bells with a brass speaking-fork, listening with his head tilted.
3. **The Sign-keeper** (Keepers). A tall young woman with a shaved head and big earrings of brass rings. Job: walks
   with a 2 m reading pole and re-reads dim signs aloud until they sharpen.
4. **The Kiteminder** (Hands). A lean man in his seventies with a white moustache and a weft scarf. Job: flies weather
   kites from the outlook rail and reads their glyph tails.
5. **The Mender** (Hands). A stocky woman in her forties with grey-streaked black coils. Job: finds fraying things,
   kneels, and re-says them with a speaking-fork until the lattice fills.
6. **The Lamplighter** (Keepers). A round, gentle man in his thirties with round brass-rimmed glasses. Job: at dusk
   walks the streets waking lamps by saying their words, a small hand-bell of light at his hip.
The Kid (8, a petal net in hand) stays as she is in the story; she is not an archetype.

## 5. Places

### The town court (the Sunward court)
- **What is in it:** the Sunward Conservatory (the authored atelier: keep it; its curved front is the town's widest
  ribbon, its arch the court's open vowel), the great blossom tree (9 m, pink canopy), the bell garden of signal bells,
  the arrival canopy, the skiff cradle at the outlook with two berth plates (`COURIER 15` and, older,
  `COURIER 14 · VACANT`), Mira's lantern, two ribbon benches, the pool, the outlook rail, the Baker's stall.
- **Where the eye goes:** the arch frames the far Spire and the ringed moon together (the existing reveal); the
  blossom tree is the court's mass; the brightest accent is Mira's lantern or the current word.
- **Beyond the rail (the skyline):** the town is larger than the court. Below the outlook rail, terraces of the lower
  town step down 20–80 m: oval windows lit gold, ribbon bridges between them, kites. On the left horizon 6–10 tall
  slender spires (40–120 m) with bell flares, each printing a line of its word at dusk in teal. Hard-light ribbon
  bridges run from the court's edge toward Blossom Isle. Flat painted cards or far meshes, emissive windows only.

### Blossom Isle (the orchard and the Gate)
- **Landmark:** the Gate (above), set into a rise of rose saidstone so the isle's whole north face is a wall with
  one great arch in it. Beside it, the relay tower: a 12 m bellbrass mast with three listening horns at the top.
- **Who lives there:** bloom-sayers, orchard keepers who grow blossom by saying it (3–4 of them on ladders and
  terraces), and the Gate.
- **Places in it:** the Lotus Terraces (stepped pools), the East Falls (water falling off the edge, catching light),
  and the Old Bridge: a saidstone ribbon that ends in flickering lattice over the drop.
- **Rock:** pale rose saidstone strata, then violet rock below, with blossom roots hanging 6–10 m beneath and two
  waterfalls breaking into mist. Underside depth 1.5× the isle's radius.

### Loom Isle (the word loom)
- **Landmark:** a loom the size of a building, 24 m tall and 30 m wide, framed in grown alloy and bellbrass. Warp
  threads of hard light come down out of the sky into it (sentences being taken in); at the beater, shears of light cut
  the words into pieces (tokens); the woven cloth of light runs off the front of the isle and spills 200 m down into the
  cloud sea. Its rhythm is the isle's heartbeat: a beat every 1.6 s.
- **Who lives there:** Tavi and three cutters in scale aprons; spool-carriers rolling drums of thread along the
  walkways.
- **Rock:** dark violet slate split into thin stacked plates like layered pages, with loose threads of light hanging
  from the underside and swaying.

### Chime Isle (the signal spire)
- **Landmark:** a signal spire 30 m tall, bellbrass and cream saidstone, built as a stack of five open oval arches,
  each holding bells; the great bell (3 m) at the top. At rest each bell's lip is a ring of teal; frozen (the
  Warden's lock), every bell shows the same single note as a red-white bar. Below the spire is the vault, the Warden's
  lock and the jar.
- **Who lives there:** Oriel, the festival crowd on the dusk square, bell-tuners on ribbon ladders.
- **Rock:** dark basalt-like columns, hexagonal, each with a brass vein; when the bells ring, the columns hum and their
  veins light in sequence downward.

### The Spire (the Warden's) and the Eye (his ship)
- **The Spire** is the old evaluation tower, the net tower on the horizon: stacked layers of nodes linked into a
  lattice column, lit by slow waves of activation (keep `kit/far-net.ts`). Seen from the town it is pale and
  slender; at dusk it is the brightest thing on the horizon. Up close it is the Blank: every floor identical, a
  perfectly regular grid of square bays.
- **The Warden's hall:** a cylindrical evaluation hall 40 m across inside the Spire. Shelves of thin white rules
  spiral up the walls carrying hundreds of jars of warm light. Cold white light from no visible source, long straight
  shadows, red rules in the floor. One tall oval window, the only curve in the building, faces the town; the jar
  nearest it is brighter than the rest.
- **The Eye** (the ship, replacing the flat bat): a flat white ring 48 m across and 3 m thick, with a recessed iris of
  about 200 small lenses in concentric circles. It rises out of the cloud sea without a sound; as it looks, its iris
  opens and the town's lights dim toward it; voices lift off people as threads of warm light and stream into it. Red
  rules run round its rim. It is filmed from below, at a low angle, filling a third of the frame.

### The cloud sea (the Unsaid)
- The ray-marched cloud sea (keep) is the sea of everything not yet said. By day: cream-white crowns, violet hollows.
  At dusk: faint glyph currents glow from beneath (`#8FF0DC` at 10–15%) and flow slowly toward the Spire. Things that
  fall into it come apart into glyphs. Columns of rising cloud are new words forming.

## 6. Zip's swarm craft and the compile

The skiff is Zip himself: the word stays "skiff", and the word flown picks the shape. All shapes are pearl and teal
motes over a bellbrass spine (a slim brass keel that Zip keeps from his chest ring), with his face plate at the front.
- **Glider** (first flight): wingspan 4.2 m, swept and slightly gull-winged, the wings a dense sheet of motes with
  trailing edges that fray into light. Slow and calm.
- **Dart** (the chase): 2.6 m long, narrow, wings folded to two fins, motes packed tight; a long teal trail.
- **Manta** (Loom): 3.8 m wide, a rounded diamond with soft wingtips that can split into three smaller mantas.
- **Flock** (Chime): 300–600 motes flying as a murmuration around the face plate, many samples at once.
- **Drill** (the tower, late): a spiral cone 3 m long, motes winding in a helix.
Transformation: 0.8 s; the shell opens along curved lines, motes stream back from the face plate into the shape,
the scarf whips once and is pulled in under the keel.

**The compile is the world's signature visual** (keep `kit/compile.ts`): a teal lattice traces the thing from its
foot (0–0.45 of 1.6 s), surfaces fill in behind a bright front (0.22–0.7), the word's glyphs run along the edges, then
its own materials resolve (0.6–1). New rule: the made thing **keeps one said seam** of teal after it resolves, so
everything said in front of the player stays visibly 4000. The reverse, the fray, runs the same stages backward and
drains colour first; it is the attack's visual.

## 7. Sound

- **The town:** crowd walla in an invented language with the cadence of conversation and no real words; soft brass
  clinks; a constant low hum of hard light (two sine-like tones a fifth apart, very quiet) that rises a little near
  busy signs; wind through the rail's light threads.
- **Hard light:** breath through glass. A compile is a rising breathy shimmer with a soft click at resolve; a fray is
  the same reversed, ending in dry paper.
- **The bells:** real bellbrass bells, recorded, seven pitches, with a long shimmering tail in which a whispered
  syllable of the word runs backward.
- **The Spire and the Warden:** near-silence. A sub-bass pressure under everything when the Eye is up; the town's
  walla cuts out; one clean sine at 880 Hz when the eyes blink together.
- **The score:** felt piano, celesta, glass harmonica (hard light), a small brass choir (flugelhorn, two horns,
  euphonium), a solo viola, and a wordless alto voice. Three themes:
  1. **"First Word"** (Zip): four rising notes, one per compile stage; played on celesta and viola; grows to the full
     ensemble for the Peal.
  2. **"Follow my lights"** (Mira): a quick, syncopated figure on piano with the alto voice; it continues in the
     distance from her beacons after she is taken.
  3. **"Hush"** (the Warden): one held glass-harmonica note, then a two-note lullaby falling a minor third, never
     resolved. In the ending it is played on Zip's celesta.

## 8. What we never do

- Borrow a look: no character, place, prop, costume or logo taken from any show or game; no artist's or studio's
  name inside a prompt.
- Real cultures as costume: no conical straw hats, no garment, headwear or pattern of a real culture or religion.
- Dated sci-fi: chrome, neon grids, holographic blue interface panels on everything, LED strips, cables, boxy robots with
  monitor heads and bolted joints, glowing crystal power sources.
- Steampunk: gears for decoration, goggles, rivets, pipes, top hats.
- Medieval fantasy: wooden boats, paper lanterns, rope, thatch, torches, stone castles, hooded wizards.
- A villain who gloats, cackles, wears spikes or glows purple; a "corporate evil" look; a skull motif.
- Text clutter: boxes behind floating words, Latin text on decor, more than one speech bubble at once.
- Readable text in concept art; real people's likeness; photoreal skin; anime-scale eyes; chibi proportions.
- Teal on the Warden, red in the town, a fourth bright accent in a frame.

## Decisions made here (Desmic: overrule any by number)

Status, 10 Dec 2026: Desmic agreed the direction of all of these ("in right direction, go ahead"), including the
twist and the festival (1, 3), Zip's form (9), the Warden and the Eye (10, 11). Details can still change as the
concept sheets come in; Zip's exact look is not settled until he picks a sheet.

1. **The twist:** matter is held up by being said; unsaid things fray to lattice; common words compile plain, rare
   words compile strange; the Warden's matter is the Blank, the single safest word.
2. **Four states of matter** (live, kept, fraying, blank), each with a fixed colour family.
3. **The First Words festival** is the town saying itself again each year; the Peal is that moment.
4. **Shape language:** bell flare, ribbon and open vowel for the town; circle, square and line for the Warden.
5. **Material names and palette hex values** above, built from the colours already in the code.
6. **The said seam** on every garment and every compiled thing; the **first-word pin** on festival dress.
7. **Social roles** Hands, Keepers and Voices; the **shade-ring** replaces hats, at most 20% of a crowd.
8. **Adult proportions** at 7 heads (review A's question 1, answered from Desmic's 10 Dec direction).
9. **Zip's home form:** a bell torso, a floating head held by light instead of a neck, joint-free floating limbs,
   1.05 m to the top of the head; long, expressive rabbit ears with no fixed bend (changed 12 Dec); it is one of
   the forms a body of nanobots can take, and his abilities come back to him as the player goes; the scarf is the one thing not made of him, a
   gift from Mira. His bell is the concept's, as drawn (12 Dec: "Keep bell as drawn"); the chest ring is small, as
   drawn ("small chest ring looks fine").
10. **The Warden:** 2.9 m, hovering, cloth-like Blank body, a calm mask over 40–60 lens-eyes, no hood; ears folded
    back and revealed only in the ending: the same ears as Zip's, moving the way his do (12 Dec; no bend).
11. **His ship is the Eye**, a white ring with an iris of lenses, replacing the bat.
12. **Mira:** the stylus through her hair knot, the script cuff, a brass ring in her left ear; no hat.
13. **The lab** is drawn in present-day style as a video feed, never painted. Pim and Gus's looks as above.
14. **Oriel** is a woman in her forties (her voice cast is female); she carries a hard-light resonator.
15. **The Gate** has a letterbox mouth that it is fed notes through.
16. **The six archetypes and their jobs** (Baker, Bell-tuner, Sign-keeper, Kiteminder, Mender, Lamplighter).
17. **Isle landmarks and rocks:** the Gate wall and relay mast; the 24 m loom whose cloth falls into the sea; the 30 m
    five-arch signal spire on singing basalt.
18. **The cloud sea is the Unsaid**, with glyph currents toward the Spire at dusk; the dusk aurora is the day's
    sentences rising to the Spire.
19. **Craft dimensions** and the rule that Zip's face plate leads every craft.
20. **Score:** the instruments and the three themes above.
21. **Texture method:** paint over a rendered frame, project into the model's own UVs, divide by baked light, and a
    brush-stroke shell on leads and landmarks; what is painted per asset type as in the table; the Warden's Blank is
    the one unpainted thing in the world.
