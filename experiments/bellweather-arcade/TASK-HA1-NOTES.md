# Task HA1 notes: the hero arrives

Worker: Claude Opus 5.6 (`claude-opus-5-6`), on Desmic's PC, 23 Dec 2026. Brief: `docs/briefs/task-HA1.md`. No git changes.

- Build: `bash tools/probes/ha1-build.sh [full]` -> `_scratch_review/ha1/game-a` (node_modules and public are JUNCTIONS: never remove recursively).
- Look: `VL_LOOK=1 node tools/probes/ha1-film.mjs <game-a>/out <out> 844x390 43 66 <t1,t2,...>` (the film played from 43 s, pictures by screencast, the ones
  nearest the film times kept); `ha1-scout.mjs` holds a moment and looks from other lenses. Sheets: `zn1-sheet.py`.

## Before (b-2e151003c44c, `_scratch_review/ha1/before-844.jpg`)
Board 5 in full daylight: thin dotted arcs nobody notices, then he is cut in from the feet up by a slicing plane (legs alone, then a headless body), his scarf's
tails hanging in the air before any scarf is tied, his eyes open before they should. FL2's dimming never showed: the sky sets the exposure after it.

## Direction
The day goes out of the place; its stars come loose and fall as rivers, off the sky and the wall of water; one column strikes the paving; silence; the ground answers
in a ring of plates, the town leans back; he is kneeling where it struck, still being made, and stands as the day returns. The child's scarf stays a person's gift,
so he comes down without it. Board 5 is 1.6 s shorter than before.

## What it is now (film time, s)
- 44 to 47: the day goes to a deep dusk (`birth.light`); the town looks up one after another; light lifts off the water, trees, walls and their breath; the lens
  tilts up into it.
- 47 to 49.9: from high and far out: three rivers of stars come in off the sky and the wall of water and join over the court.
- 49.9: on the paving. 50.4 the column strikes after a held breath of silence; the ring goes out plate by plate, under the lens; the pool takes rings; clothes
  blow outward (`gustCloth`, by the cloth's own mask); the town leans back, an arm up.
- To 54.0: he is on his knees where it struck, facing the lens, coming together out of what fell; he stands; the day is back by 56.4.
- 55 to 58.2 his eyes (were: 55.2..). 58.2: he has gone down on a knee to the child, eye to eye; she ties the scarf (the first time it is on him); a flush of gold
  that goes again; he rises into the hand-over at 61.2 (was 62.6).

## Where things are
- Kit (names no game content): `src/kit/mote-river.ts` (one draw, one clock), `src/kit/ground-ripple.ts` (plates, ring of light, `gustCloth`).
- Data: `src/worlds/first-words-film.ts` `cast.birth`, `cast.handover`, shots `wait`, `fall`, `land`.
- `src/film/cast.ts` board 5: **`landing(secs)` is the one place his landing is played**: it calls his own `gather`; on v5 that plays ZM1's V5Landing; a Zip with no
  landing of his own (v4) kneels (Mixamo KneelIdle) and `stands()`. `light(t)` is put on by `opening-film.ts` (after the sky's own exposure).
- Sound: `film-sound.ts` `arrival(down, making)`. `film/gathering.ts` is no longer used (kept, marked).
- `src/worlds/first-words-sound.ts`: one line, its bed now follows the hand-over's own time (it had the old 60.4 written in).

## Probes
`ha1-build.sh`, `ha1-film.mjs` (pictures), `ha1-scout.mjs` (lenses), `ha1-skip.mjs` (a tap at moments of it), `ha1-lids.mjs` (his eyes), `ha1-kit.mjs` (the two kit pieces
alone in software GL: no card, no queue).

## Seen on the way
- A skip at 46.5, 51.5, 53.6, 57, 59.5: each ends clean: whole, scarf on, no expression left, exposure 1.035, no cast shadow turned on, no motes (CR3b-07/08, CR3c-09).
- HA1-D1: v4's eyelids do not show in the game (they do in the file, and in his own module alone): bone at full turn, blink shape at 1, eyes open in the
  picture. So his eyes are open from 54 on v4. v5's lids shut and open as directed.
- HA1-D2: dark holes in v4's plates on the cheek and hair at his close-up (57.6; and in the `lids` stills).
- HA1-D3: at 64.0, after the film has handed over, black bars top and bottom in one run (v5, 1920; not in the default Zip's run). Cause not looked for.
- v5 from the front (build b-7ec04d31a572): lands crouched, a hand to the ground, rises through the cut, eyes shut, then open at 56.3. Dark patches on his cheek at 57.6 too (HA1-D2).

## Checks
- `npx tsc --noEmit`: clean, 23 Dec 06:44. Pictures: b-f002ee1f79d9 (844, default Zip), b-7ec04d31a572 (1920 default Zip; v5): sheets in `quality/ha1/`.
- Sound measured from an offline render, not heard: voices about -41 dB, -50 just before the strike, strike -22 (peak .18), stones to -50 in 1.2 s, a faint shimmer
  -50 to -67 while he is made, a low note -49 to -55. The shimmer still thins out in its last 0.8 s.
- Last look (b-7ec04d31a572, 07:03 to 07:13): skips at 46.5, 51.5, 53.6, 59.5 (default) and 51.5, 53.6 (v5) end clean (`quality/ha1/skips-844.jpg`); the word "across" is
  smaller and clear of her face at 21, but still over it for a moment as it leaves her (20.5) and goes down (21.5) (`quality/ha1/F11-word.jpg`).

## Open
- HA1-D1 to D3; F03, F04 (not touched), F11's two moments; true speed and the sound by ear.

# Follow-up after the review (23 Dec, claude-opus-5-6)
Corrections to the above: control comes at 63.4 (the hand-over begins at 61.2 and takes 2.2 s; it was 65.0), so the opening is 1.6 s shorter. Default Zip's lids are shut in the wide shot
and open from the cut at 55.0, not from 54. F12 was only partly mended until the scarf was given (below).

- R2, F12: `src/kit/sash.ts` (new): a cloth worked out each frame from her two hands: carried, laid to his throat, its sides wound round, its ends coming down on his own two tails, then drawn in
  over his own scarf. `reachHand` puts her hands where the cloth is. Times and hold: `birth.child.gift`. She has it in her hands from the first of board 5.
- R5: no plate stands up within 1.3 m of the lens (full height from 2.7 m), and every plate wears the paving's own picture, drawn once from above 0.3 s before the strike (`ripple.picture`).
- R6: everybody braces on the strike (`braced`), shocked faces for about 2.5 s; the ring then pushes them back. The court's and town's own people near (16 m) are turned to it as the day goes and
  brace too (`nearTick`: laid over their pose, taken off again; turned home at the end).
- D3: `src/style.css` line 306. R3: `quality().tier`. R7: day is back by 55.1, so there is no step on the cut.
- R1: `arrival` (voices held), `hush` (.14 s before), `strike`, `whole`: cues on the film's clock.
- R4: the film brings his clip on itself when reduced motion is on (`settle`); nothing needed in src/zip.
- R11: "across" starts by her cheek, is read beside her, goes down on that side.
- New probe `tools/probes/ha1-stage.mjs`: the film's own cast on a bare tiled floor in software GL (no card, no queue).

### Follow-up, seen on the RTX (build b-3d96b20635a2, 23 Dec 11:10)

- Runs: `d1-1920`, `d1-844` (43 to 64.5, default Zip), `d5-1920` (v5) on b-3d96b20635a2; `cw-*` (the word) and `skipC` (skip at 50.7, 51.5, 58.9) on b-a4ae6cef57ee.
- The first run (b-a4ae6cef57ee) showed three things, all mended before the second: the bars were still there (`ha1-build.sh`, the short way, left the old `out/style.css`; it writes
  it now); the cloth was a stiff hoop at 58.8 (`sash.ts`: folds across it, tighter round the neck from the start, the hanging ends turn); the town stood with its shoulder to him.
- The town's shoulder: the recorded waiting stances (CROWD_WAIT) carry their actor's own turn, up to a quarter. It was so before this task too. `readStance`/`facing` in `cast.ts` read
  it off the hips and take it back. A run started after 44 s never sees it (the cue is `wait5`): start at 43.
- Evidence: `quality/ha1/f2-*.jpg`. Types: whole project clean on this build's sources.
- **HA1-D4** (open, for the owner of `src/city/court-place.ts`): 52.4 to 52.8, paving left of him, 1920x1080: one slab shows stripes and changes shade between frames; it looks like two
  paving surfaces in one plane (not the ripple's plates: those are not drawn at rest). Not traced to the two meshes. Thin broken dark lines on the paving at 844 look like the same thing.
  `quality/ha1/HA1-D4-paving-flicker-1920.jpg`.
- Not seen: the film in motion (stills only), the strike by ear, reduced motion on the card (stage probe only), Medium and Low, phones.
