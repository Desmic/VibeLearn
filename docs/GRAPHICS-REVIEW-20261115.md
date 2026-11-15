# Graphics and speed, looked at on real GPUs (15 Nov 2026)

Looked at by Claude on Desmic's laptop through Playwright: the RTX 3060 (High, 1600×900) and the Intel UHD that
browsers use by default (Low and Medium, 1280×720). Frames are in `_scratch_review/gfx/`. Build b-1cec33a14373.

## Speed

| Where | Tier, GPU | Frame time |
|---|---|---|
| Title / morning / skiff court / flight | High, RTX 3060 | 9–14 ms (72–111 fps) |
| Skiff court | Low, Intel UHD | 42.6 ms (24 fps) |
| Skiff court | Medium, Intel UHD | 48.2 ms (21 fps) |

- **High on the RTX is fine.** Contact shadow at half resolution or lower quality changed nothing (10.3–10.6 ms):
  its cost is the second scene pass, not the shading. Painted filter about 1.1 ms, cloud sea about 0.3 ms.
- **Low was barely cheaper than Medium on the integrated GPU, and the cloud sea was 45% of its frame**
  (42.6 ms → 23.6 ms with the sea off). Cause: the sea is one full-screen pass that writes its own depth, so the
  card cannot skip pixels the town covers and marches every pixel on screen.
- **Fixed today:** on Low and Medium the sea is marched in a small target (0.4× and 0.5× of the resolution) and
  laid over the frame with its depth rebuilt (`kit/cloud-sea.ts`, `cloudSeaRes` in `quality.ts`; `?seares=1` gives
  the old path). Intel UHD, Low: skiff court 41.2 → 26.5 ms (24 → 38 fps); flight 40.0 → 23.3 ms. The court frame
  is the same picture before and after. High is unchanged (it still marches in the frame).
- **Still to do:** 217 shader programs on High (94 on Low) and a 224 ms hitch entering the flight: warm the
  flight's and each isle's materials before they are shown. Dream air and townsfolk cost about 3 ms on Low.

## The look, honestly

- **Works:** warm stone against cool blue shade, the painted strokes on the blossom trees, the flight through the
  sentence on High.
- **Does not yet give awe from the ground:** in the courts the parapet hides the cloud sea, the sky is a smooth
  gradient that burns out to pale yellow at the horizon, and nothing vast is in view (no moon, no engine, one small
  isle). The vastness exists only in the flight and at the title.
- **The conservatory front is large flat navy panels;** next to the trees it reads as unfinished.
- **Words in the world are neon signs with brackets over them;** with the goal beam and the prompt they crowd
  the middle of the frame.
- **Low, in flight:** the light beams are hard white wedges and a drone is a flat navy ball. On High, glow hides
  both. Low needs soft edges on beams without the full-screen glow.
- **A thought and the "Ring 4!" toast overlap** in flight.

## Order of work for beauty (from the design of 13 Nov, now with what the frames show)

1. The reveal through the garden arch: town, Blossom Isle, the engine and the ringed moon in one framed shot.
2. Open the courts to the sky: lower or break the parapet at chosen spots so the cloud sea and far isles are in
   view while walking; put the moon and the engine where the main paths look.
3. Cloud shapes at the horizon in every mood, and keep the horizon band below white.
4. The conservatory front: windows with warm light and depth, trim, banners.
5. Low: soft beam edges; a lit drone.
6. Colour that drains at the attack and returns with each repair.
