# Real paint-over test (10 Dec 2026, main session)

Question left open by task P1-T: does a real paint-over (one that moves values and invents texture) survive the
projection? Method: the four three-quarter renders of the stall (`/tmp/claude-0/P1T/run3w/views/`, on flat grey) were
painted over by ChatGPT's image editing in Desmic's account, one chat, one view after another ("same style ... so the
two match where they overlap"; full prompt in the main session log). Each result was captured from the viewer at
641 px (not the original file) and upscaled to 1024, masked to the render's silhouette dilated 11 px, and baked with
`tools/assets/paintproject.py` (cached bakes, 35 s). The three top and under views kept the stand-in painting.

Results
- Geometry held: silhouette IoU against the render 0.943, 0.933, 0.934; back-left drifted 25-32 px (IoU 0.59) and
  was registered by its bounding box to 0.90. Bounding boxes otherwise within 3 px.
- The paint survives: the stone's sediment bands, the brass highlights and wear, and the awning's weave read in the
  game renderer and relight with the sun (morning lit/shade 20-44; `relight.json`). Compare
  `stall-standin-vs-paintover.jpg`.
- Problem 1, colour drift: the rose stone comes out yellow-gold. The image model painted its own warm light into the
  picture, and the per-channel divide by the bake rig's light amplifies it. Fix: match each part's mean colour to the
  material's bible colour before the divide (keep the painting's variation, not its hue), and divide by the light's
  luminance rather than per channel.
- Problem 2, resolution: 641 px captures are soft at 1024. Download the originals.
- Problem 3, decor glyphs: the painted strata carry Latin-like letters; the bible wants invented glyphs only. Say so in
  the prompt ("no letters of any real alphabet").
- Problem 4, mixed painters: the top and under views (stand-in) do not match the painted ones.
- Not verified: real GPU, phones, in the game world.
