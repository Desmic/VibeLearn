---
name: bellweather-look
description: Art-direction rules for Bellweather. Load before touching anything visual or audible (models, textures,
  materials, light, camera, effects, interface, sound, concept prompts). The world itself is docs/WORLD-BIBLE.md.
---

# Bellweather: the look (rule sheet, 10 Dec 2026)

**18 December 2026, Desmic.** [Painting 34](../FLIGHT-SCHOOL-AND-THE-THIEF.md#34--the-flight-school) is the agreed target for the new world. Judge new art against it first.

**18 December 2026, Desmic, later the same day.** “Painted and smooth like arcane. With bold animation and artistic expression like Spider-Man into the Spider-Verse.” Surfaces are painted and smooth: no halftone dots, hatching or print effects. Start with two times of day, mid-afternoon and midnight. A medium number of people; the city reads as lived in. His words are in `docs/DECISIONS-20261210.md`.

**17 December update.** See [the flight school and the thief](../FLIGHT-SCHOOL-AND-THE-THIEF.md) for Desmic’s request for a more distinctive look and the latest visual studies. Treat the earlier palette, percentages and counts as adjustable starting points. The new studies explore ink shadows, coral, pale yellow, turquoise, angular painted faces, folded forms and print textures in motion.

The world in one line: a warm festival sky town in year 4000 where speech compiles into matter, everything made
carries the sentence that made it, and a made thing stays (Desmic, 25 December: nothing frays for want of saying). Read `docs/WORLD-BIBLE.md` for the
why; this sheet is the how. A rule here that blocks the bar is raised with Desmic, not ignored.

## 1. Original palette study
| Role | Hex |
| --- | --- |
| Bellbrass lit / mid / shade | `#F2D49A` `#C99A4E` `#7E5A2E` |
| Rose saidstone lit / mid / shade | `#F3CDBA` `#E2A89A` `#A86E78` |
| Cream porcelain | `#F4EAD6` |
| Coral | `#D98A6A` |
| Ink navy | `#203448` |
| Dusk violet | `#5B4A8E` |
| Shadow ink (darkest town value) | `#2C2350` |
| Meadow green / leaf teal | `#466D58` `#2A766B` |
| Blossom pink | `#FF8FB1` |
| **Hard light teal** (body / front / readout ink) | `#14C4B4` `#8FF0DC` `#0E2A2E` |
| Lumen gold (warm core of light) | `#FFBF66` |
| Dim lattice (fraying, never emissive) | `#5E9C96` |
| **Warden** white / shade / signal red | `#EEF1F5` `#9AA6B8` `#E1263F` |
| Zip: shell / graphite / face glass / eyes / scarf | `#F4F0E8` `#1D2838` `#05080F` `#6EE0D4` `#DF742E` |

- Teal = live speech only. Never on a Warden object. Red = the Warden only (and his word where he puts it).
- Four states of matter: live (teal), kept (brass, rose, cream, violet), being unsaid (dim lattice, colour down 30–60%; never from neglect),
  blank (Warden white). Every asset belongs to one; say which in your report.

## 2. Light rig per time of day (values live in `src/worlds/first-words-moods.ts`; change them there, not here)
| Mood | Where | Sun (dir, colour, intensity) | Shade / rim | Feel |
| --- | --- | --- | --- | --- |
| Morning | Court, Blossom | `[-16, 9, 7]`, `#ffdcaa`, 3.7 (about 27° up) | shade `#8fa6ea`, rim `#ffe0a8` | Long shadows, blossom backlit, cool blue shade |
| Afternoon | Loom | `[-17, 9, 9]`, `#ffb870`, 3.8 | shade `#9a9ae6`, rim `#ffb46e` | Gold air, towers tall on the horizon |
| Dusk | Chime, ending | `[-11, 3.4, 15]`, `#ff9a5e`, 1.95 | shade `#7a5ed8`, rim `#ff8a62` | Aurora, lamps on, Spire brightest on the horizon |
| Warden's hall | Inside the Spire | no sun: cold top light `#EEF1F5`, no fill colour | shade `#9AA6B8` | Only the jars are warm |
| Lab feed | Cut-ins | flat monitor white-blue, 4:3 inset, slight blur | none | Plain present day; never painted |
- Hard light is emissive, casts no shadow, and lights its surroundings only through glow and a small light pool.
- Keep the horizon band below white in every mood; atmosphere shifts distance toward the `band` colour.
- The attack drains saturation in the square by 60% over 2 s; each mended stop gives some back.

## 3. Materials
- **Hero assets: paint over, project, divide out the light** (bible §2, "Our texture method"). Render the hero views
  in the place's light rig (characters in bind pose) with an object-ID pass; paint over one layer per object with loose
  strokes from the render's colours, abstraction and silhouette-sharpening value corrections; project from each view
  onto a copy inflated 1–2 cm (characters) or 5–10 cm (buildings, rock) and bake into the model's own UVs (blend by
  facing², nothing under 30° to a view); bake that rig's grey diffuse light and store paint ÷ light (clamp 0.15) as
  albedo. Leads and landmarks add an alpha-tested brush-stroke shell (1–3 cm; 5–15 cm on roofs and rock), faded past
  25 m, High and Medium only. The Warden's Blank and hard light are never painted. Check every projected asset turning
  360° for seams and smears; record tool, prompt and date.
- **Tileables, trim sheet, kit and crowd outfits** (no projection). Paint into the albedo: soft top-light (upper planes 10–15% lighter, lower
  planes cooler and violet), occlusion in shadow ink at 40–70%, edge wear as 1–3 px lighter strokes on convex edges,
  ±4% hue variation, brush strokes 3–8 cm long in world space. No painted cast shadows; no painted highlight more than
  20% above the lit mid.
- **Texel density:** 512 px/m on props; 1k sheets for hero props; 2k for leads; KTX2 on High, half size on phones.
- **Kept things show their sentence:** saidstone has horizontal glyph strata 2–6 cm apart; brass has engraved glyph
  bands; weft shows a 1 cm woven grid. Glyphs are the invented script (arcs, dots, bars), never Latin letters.
- **Fraying:** 1 px dim-lattice lines under chipped paint, only on a thing being unsaid, never on hero faces.
- **The Blank** (Warden): satin white, no grain, no wear, perfect edges, clean specular.
- **Renderer side:** materials on the specular allowlist (bellbrass, lantern glass, Zip's shell, grown alloy) skip
  Lambert and get one stepped specular band; everything else stays Lambert plus the painted pass.
- **Said seam:** every compiled thing and every garment keeps one 3 mm teal seam (emissive 0.6 on cloth, 1.0 on props).
- **Shapes:** verticals end in a bell flare (1.4–1.8× width over the bottom 12%); horizontals are ribbons that curl at
  the ends; openings are ovals or round-topped (1:1.6). The Warden: circle, square, line, equal spacing.
- **Budgets:** leads 15–25k triangles; crowd 5–8k; kit modules 200–2,000; landmarks 20–40k; the Eye 30–60k.

## 4. Lens and framing (three.js vertical FOV)
| Shot | FOV | Camera | Use |
| --- | --- | --- | --- |
| Play follow | 52° (today's) | behind and above Zip, K5 rules | Walking |
| Establishing | 45–55° | high, landmark on a third, horizon on a third | Arrivals, reveals |
| Medium | 38–42° | at the speaker's eye height | Conversations |
| Close-up | 28–32°, depth of field on the eyes | eye level, face on the upper third | Mira goes, Zip's realisations |
| Low hero | 55–60° | 0.4 m above ground looking up | The Eye, the Spire, the signal spire |
- One focal point per frame, on a third, with the highest contrast and the nearest teal.
- Three value groups (fore, middle, far). Morning: dark foreground, light distance. Dusk: silhouettes against sky.
- At least 40% of the frame is quiet (sky, plain wall, cloud, path). Three bright accents at most.
- Paths, rails and bridges lead toward the focal point, never across it.
- No dark vertical within 15% of centre taller than 40% of frame. Fade or move it (review A, finding 10).
- Faces: never film a lead's big moment from behind. The Warden is never filmed from above.

## 5. Motion
- **Characters:** anticipation before every big move; overshoot and settle; hold key poses 4–8 frames; nobody stands
  still more than 8 s without a micro-action (weight shift, glance, adjusting a tool). Every crowd member has a pursuit
  he or she is absorbed in.
- **Zip:** no hinges: limbs flow; locks and scarf on springs, lagging 80–120 ms; head gap widens 1 cm when startled; eyes change
  shape rather than size; trailing motes only in fast motion.
- **The Warden:** slow, 1.2× longer eases than anyone, never snaps, never raises hands above the shoulders; the mask
  turns a beat after the head; the eyes behind it blink together.
- **Effects:** painted flipbooks (sparks, petals, word dust) step on twos (12 fps); hard light moves smoothly at full
  rate. The compile is 1.6 s: lattice from the foot, fill behind a bright front, glyphs on the edges, resolve, one
  seam left. The fray is the compile reversed, colour first.
- **Crowd reactions:** heads turn toward a compile within 0.4–0.8 s, staggered; never all at once (except under the
  Warden's unison, which is the point).
- **Camera:** prefer a cut to a long swing; ease every move; roll only in flight, at most 8°; no shake except impacts.

## 6. Interface
- **Type:** one display face for words in the world and titles (proposed: Fraunces, SIL OFL) and one text face for UI
  (proposed: Manrope, SIL OFL), loaded once with `@font-face`. No Trebuchet, Georgia or system fonts.
- **Floating words:** MSDF glyphs of light, teal `#14C4B4` with a `#8FF0DC` front edge, no box, no brackets.
- **Where words appear:** on the thing they concern; speech in one bubble over the speaker; at most one bubble on
  screen; prompts sit on the object to touch. No bottom trays; the engine ring is a hologram from Zip's chest.
- **Chrome:** the brand plate only on the title and pause. Cards use one painted 9-slice frame: cream `#F4EAD6` field,
  bellbrass `#C99A4E` border, shadow-ink `#2C2350` text. Smallest text 16 px at 393 px wide.
- **Decor text** in the world is the invented glyph script; readable English only where the player must read it
  (story clues, signs that matter, the word in play).

## 7. Sound cues
| Cue | Sound |
| --- | --- |
| Town bed | Walla in an invented language, brass clinks, hard-light hum (two quiet tones a fifth apart), wind in rail threads |
| Compile | Rising breath through glass, soft click at resolve |
| Fray | The compile reversed, ending in dry paper |
| Bell | Recorded bellbrass, 7 pitches, long tail with a whispered syllable reversed |
| Zip steps | Light ceramic taps; soft on grass, ringing on brass |
| The Eye / the Warden | Walla cuts out; sub-bass pressure; one clean 880 Hz tone when his eyes blink |
| Themes | "First Word" (Zip, 4 rising notes, celesta and viola); "Follow my lights" (Mira, piano and alto voice); "Hush" (Warden, held glass note, falling minor third, unresolved) |
No oscillator beeps in shipped sound; synthesis is for prototypes only, labelled as such.

## 8. Never
- Anything copied from a show or game; an artist's or studio's name in a prompt; real people's likeness.
- Real cultures as costume (conical straw hats included); uniforms; bodysuits; goggles; implants; logos.
- Wooden boats, rope, thatch, torches; chrome, neon grids, bolted robot joints, monitor-headed robots, gears.
- Teal on the Warden; red in the town; a box behind a floating word; more than one bubble; readable text in concepts.

## 9. Before you call a visual done
1. Palette: every colour in the frame maps to section 1? Teal only on live things, red only on the Warden's?
2. State: which of live / kept / fraying / blank is each new asset, and does it look it?
3. Shapes: flares on verticals, ribbons on horizontals, ovals for openings (or Warden geometry)?
4. Silhouette: readable at 64 px (characters at 40 px)? Big / medium / small about 60 / 30 / 10?
5. Painted: brush marks visible at 1 m, painted occlusion, edge wear, no painted cast shadows? Projected paint
   un-lit (relights when turned), no seams or smears in a 360° sheet?
6. Frame: one focal point on a third, three value groups, 40% quiet, three accents at most, no dark centre post?
7. Words: no box, one bubble at most, decor in glyph script, nothing over a face?
8. Motion (if any): anticipation, holds, no idle over 8 s, effects on twos?
9. Budget: triangles and texture sizes within section 3; same look on every tier, only cheaper?
10. Evidence: a frame at 1280×720 and one at 844×390 compared side by side with the reference frames below, on the
    RTX for colour and glow (software GL is not a GPU's colour: say so).

## 10. Reference frames
- **The target:** [Painting 34](../FLIGHT-SCHOOL-AND-THE-THIEF.md#34--the-flight-school), the agreed look (Desmic, 18 Dec);
  the picture is `experiments/bellweather-arcade/authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`.
- **The game now:** the newest stills are in `experiments/bellweather-arcade/quality/`, in folders named for their task. Most are on
  Desmic's PC only, not in git. The newest entries of `docs/STATE.md` name the sheets the supervisor looked at.

### Historical: frames of 10 Dec (replaced 23 Dec by the two above)
RTX 3060; they were in `/tmp/claude-0/ev/rtx/` on the cloud copy; Desmic's PC has frames of the same names from
that day in `_scratch_review/gfx/review/`. They are not in git; notes in `docs/review-20261210/RTX-NOTES.md`. Best of the game as it was then:
- `chime-a.jpg`: dusk palette, aurora, lit path, warm lamps against violet: the best frame in the game.
- `chime-b.jpg`: the ending a step closer: Spire, ringed moon and sun stacked behind Zip; warm against violet.
- `chime-c.jpg`: the ending composition: the Spire, the ringed moon, the sun and the cloud sea in one shot.
- `skiff-a.jpg`: the warm morning court: paving, blossom, the Conservatory's curve, long shadows.
- `meet-a.jpg`: the Conservatory architecture under morning light (ignore its word box and hats).
- `gate-a.jpg`: the meadows and grass only (ignore the cardboard gate and the two bubbles in the sky).
What not to repeat: `meet-c.jpg` (five text boxes at once), the bubbles in `gate-a.jpg`, `skiff-era0-a.jpg` (the old
wooden look), straw hats anywhere.
