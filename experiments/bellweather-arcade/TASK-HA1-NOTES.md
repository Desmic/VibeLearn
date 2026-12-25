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

## Third list (23 Dec, from 14:50; list in _scratch_review/sup/followup-HA1F.txt)
- All eleven mends are coded in cast.ts, sash.ts, ground-ripple.ts, first-words-film.ts (tsc clean). Build b-2b94b1a42fd0 in game-a.
- Low, longest frame at 50.16, BEFORE (b-3d96b20635a2, tools/probes/ha1-low.mjs, 844x390, timing hold, three loads): 3562, 2972, 2993 ms; median 21-28 ms.
- Stage: the scarf reads (carried, laid, wound, tied). The hand-made braces read as waving, so the crowd now plays recorded recoils (Cower, BackAway).
- Left: card runs (sheets, skips, less motion, Low, Medium, v5), Low AFTER timing, sound (tools/probes/ha1-sound.mjs), the report.
- Low, longest frame at 50.16, AFTER (b-53e2928e30f8, same script and hold, 16:30): 34.7, 34.7 ms (load 3 timed out); median 20.8 ms; shader programs do not grow (330 to 330).
- 23 Dec 16:20 card runs g1920, g844, gr844, glow, gmed, gskip, gskipr, gsound: VOID. The PC was at 100 % and the film was over before the page was ready. The probes now hold the film
  between 20 and 28 s until they let it go. gv5 (v5, 844x390) is good and looked at: scarf, hand-over, faces() right.
- FS1-R9: a skip into the hand-over now puts his skin at rest at once (`jump`, feel calm in .05 s).
- Type error TS2722 at cast.ts 335: was mine (a.p.play called without ?.), in the checkout about 15:25 to 16:10, mended; tsc 0 at 17:40.
- Running: _scratch_review/ha1/round.sh (tsc, build, h1920 h844 hsound hr844 hlow hskip hskipr hmed); logs beside it, `card.done` when over.
- Final build b-e14af1c5d869 (18:21), tsc 0. Eight card runs queued on it at 18:22 to 18:24 behind about 40 others. When `_scratch_review/ha1/card.done` exists: `bash _scratch_review/ha1/after.sh`
  makes the sheets; look, copy to quality/ha1 as f3-*, then report. Do not rebuild game-a before that.
- The figures at the strike: all with arms over the head are the film's own (CROWD_STRUCK); those who stand and raise their hands are the court's (nearTick).
- The flower-haired aproned woman's open grin is sculpted into her model (`baker`): no face setting takes it out. For AS4.
- 23 Dec 22:00 to 22:41, card runs on b-e14af1c5d869, looked at: h844 (default Zip), hr844 (less motion), hlow, hmed, hskip (1920: 50.7, 51.5), hskipr (844, less motion: 50.7, 51.5, 58.9): kneel, rise,
  scarf, hand-over, skips all right; no patches after a skip on High. Failed: h1920 (Chrome did not start), hskip 58.9, hsound (Chrome could not open the sound device). Again as i1920, iskip, isound (round2.sh, card2.done).
- **HA1-D5** (low): the cut sides of the paving's plates look olive at 50.65 to 51.3 (High and Low, 844x390), not the paving's own warm stone. `quality/ha1/f3-844-strike.jpg`. `ground-ripple.ts`, the side colour.
- 23 Dec, midnight (supervisor's answer): lands after i1920 has shown the strike and the scarf at 1920x1080. HA1-D5: one colour in `src/kit/ground-ripple.ts`, when round2's runs have ended; shown in the next still that is taken anyway, no run of its own.
- R18 is open in the ledger. R15 and R27 are coded, not checked. **There is no sound recording of the arrival yet** (two tries failed: the film was over, then Chrome had no sound device); the listening pass waits for Desmic.
- The split (3e49015f): nothing of this task is in `play.ts`, `first-run.ts`, `first-words-play.ts`, `first-words-run.ts`, or in the files cut from them. Files that land with this task: `src/film/cast.ts`, `src/kit/sash.ts`,
  `src/kit/ground-ripple.ts`, `src/worlds/first-words-film.ts`; `tools/probes/ha1-film.mjs`, `ha1-skip.mjs`, `ha1-stage.mjs`, `ha1-low.mjs`, `ha1-sound.mjs`; this file; `quality/ha1/f3-*.jpg`.
- Runs waiting: `_scratch_review/ha1/i1920.log`, `iskip.log`, `isound.log`; over when `_scratch_review/ha1/card2.done` exists.

## Fourth round (24 Dec, about 02:50 to 03:10, claude-opus-5-6)
Round 3 landed in 24140b5. The three queued runs (build b-e14af1c5d869) have been looked at:
- i1920 (1920x1080, High, default Zip): the strike, the scarf and the hand-over read as at 844x390 (`f3-1920-strike.jpg`, `-scarf.jpg`, `-handover.jpg`). Shows: olive plate sides at 50.65 (R30); a few raised open palms
  among the court's people; faint broken joints; the child's hair and Zip's face almost touching from 58.5 to 59.75. Closes R36's condition. Stills, not motion; not v5.
- iskip (58.9, 1920x1080): two stills AFTER control: whole, scarf on, standing (`f3-1920-skip-58.9.jpg`). Does not show the hand-over shot itself.
- isound: **a recording exists**: `quality/ha1/f3-sound-arrival.wav` (42.5 s, mono, 48 kHz; film time = second + 13.49), table beside it. No gaps, no clipping. Measured: about -40 dB, -60 for the hush (50.29), strike -22 at
  50.39 (peak -15), falling to -50 by 51.7 and -60 to -72 at 53.5 to 53.9, back at -50 from 54.4. NOBODY HAS HEARD IT.
Mended (marked), tsc 0, build b-5a55606ce6d1 in game-a, seen only on the stage probe (software GL, bare floor; `f4-stage-strike-and-skip.jpg`, old over new):
- R29: `jump` takes the cower off the crowd. Reproduced on the old build (skip at 51.3: they duck behind him to at least 62.6), gone on the new.
- R30 (D5): plate sides rosy stone, and the glow on them too (a dim yellow read as olive). Low's own path has the same mend, NOT seen.
- R34: they duck at full pace for about half a second, then stay down. R32: the child uses `brace` (not seen: she is not in the strike's frame). R33: comment moved.
- R31: the ends are plainly .60 and .48 m for both bodies, the lengths the sheets were judged at; the measuring that never ran is taken out. Nothing changes in the picture.
- `ha1-stage.mjs` takes `61.1j` among its times: a skip to there.
R25: cause not known to me. hmed and hlow stop before the hand-over shot, so they cannot say whether the post draws the dashes. GP1's single painted surface takes the stack away.
Not seen on the card: everything in this round. Still coded, not checked: R15, R27. R18's `ease5` is seen in stills only.
