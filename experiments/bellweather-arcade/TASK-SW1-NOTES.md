# Task SW1 notes: speech clear of the wheel and near its speaker; the wheel with many words; the pause card

Brief: `docs/briefs/task-SW1.md`. Worker: Opus, 21 Dec 2026, on the PC. No git changes.

## Setup
- Line endings: hud-world.ts, air-letters.ts CRLF; pieces-place.ts, piece-wheel.ts, first-words-pieces.ts, main.ts LF;
  index.html one line, CRLF at its end.
- Build copies: tools/probes/sw1-build.sh <label> -> _scratch_review/sw1/game-<label> (node_modules a JUNCTION). Runner
  tools/probes/sw1-run.sh <list> (lock, released as gamelock-done-<time>-sw1). Probe tools/probes/sw1-probe.mjs, modes
  wheel | gate (&run=gate) | trap (&ag1=trap) | scene (__vlRun.come()) | pause. Lists _scratch_review/sw1/list-<b>.txt,
  logs _scratch_review/sw1/<b>-<size>-<mode>.log, stills quality/sw1/<b>-<size>-<mode>/.
- The pause card's style lives in index.html (style.css is not mine): a <style> block with #menu selectors.

## Done
- read brief, ENVIRONMENT, IN-WORLD-INTERFACE, WH1 and AV3 notes, sources.
- b0 = b-114dfe98e5f7 (before). 844 wheel run looked at: Zip's line lies across the open wheel and over the row's ghost.
  Cost (paired whole draws, wheel root shown/hidden, RTX High 844): shut +0.23 / -0.22, open+line +0.46 / +0.56 ms;
  frame median 20.8-20.9 ms (rAF) in all four.

- code b1 (b-9da912ef7e50), tsc clean:
  - item 1: city/pieces-place.ts `region()` (the circle as three boxes, each piece shown, the ghost and its words, the mic);
    hud-world.ts avoid() takes it as moving-face ground with `ease`; kit/air-letters.ts AirRect.ease: a held line pushed off
    such ground glides there over GLIDE .45 s (smooth), drawn box = where it is drawn.
  - item 2: kit/air-letters.ts AirLineIn.facing (screen side the speaker faces; hud-world.ts facingAt finds Zip by his
    position object, the court actors, bystanders; forward = local -Z as people/arrival.ts); candidates on the side faced
    cost 140*|f|, centred 45*|f|; near-ness to the speaker measured to the line's nearest edge; a close shot (face box over
    13 % of H): candidates beside the chin and under, a line over the face's middle costs 160; a head top out of the picture
    with the face in it is no longer 'off screen'. Zip's own lines carry his face box (zipFace); in a close shot only his
    face is avoided, not his whole body.
  - item 3: kit/piece-wheel.ts WheelLook arc/kindGap/farShrink/thumb (defaults = old behaviour); windowed band: one piece
    size of arc per piece size, pieces past `arc` fade and go back; empty stretch round the back when few; pick radius at
    least `thumb`. Data worlds/first-words-pieces.ts: arc 1.55, kindGap 1.2, farShrink .06, thumb 26.
  - item 4: index.html <style id="pause-hand"> (Caveat Brush, vh sizes, no card, world dimmed); hud-world.ts
    paintPauseCard paints each button's stroke with air-letters' paintRow (exported now); main.ts pause() calls it by a
    dynamic import.

- b1 seen (844 + 1920 wheel, pause): line glides off the open wheel (box [233,39]->[418,15] at 844); wheel shows 5 pieces
  in a crescent, rest round the back; at 1920 the line went to the far bottom-right corner (toSpeaker 717-865 px) and lay
  on a woman's hair at 844 (court actors' heads were not ground). Pause: painted strokes, vh sizes, world dimmed; settings
  choices still had cream boxes; buttons 27-33 px tall at 844 (under a thumb).
  Cost b1 1920: shut -0.36/-0.07, open+line +0.18/+0.89 (noisy: frame median 27.7 in one pass).
- b3 (b-998fcfe53320): air-letters `wk` (a line that would be placed far from its speaker is laid out narrower, .6, and
  placed again; kept if nearer); hud-world: court actors' heads are ground (movingFace), Zip's face box from min(top,
  1.75 m); pieces-place region: the circle boxes stop at the lowest piece; pause: touches 2.4 vh padding (thumb), settings
  choices restyled, stroke height capped at 1.5 x font; probe: hudDrawMs, regionMs.
- b0b stopped my b2b queue (superseded by b3); b3 list = b3 all modes both sizes + b0r 844 wheel (cost re-measure).

- b3 seen: 1920 row-ghost line under Zip below the pool (toSpeaker 333 px, b1 865); 844 row-ghost under Zip (119 px); but
  the narrowed width stuck once taken (844 line-open went top-right, 310 px) and a graze on the mic mark (50 px2) made a held
  line chase the turning wheel; gate 844 Zip's answer on his chest (face 13 % of H counted as a near shot). Pause 844 touches
  39-43 px tall, settings in the hand. CPU: hud draw with wheel open 0.21-0.35 ms vs b0r 0.11-0.12; region 0.03-0.05.
  GPU paired diffs +-1 ms noise both builds (b0r 844 +0.97/+0.19; b3 844 +1.15/+0.33; b3 1920 -0.24/+0.01).
  NOTE: gate shots differ between b0 and b3 builds (CS2's work in the tree changes that scene's camera).
- b5 (b-d1252931e45c): width retry tries the other width both ways and at most twice a second (L.wt); graze tolerance
  (min(300 px2, 3 % of the line)) for eased ground in held/pushed; near shot = face over 18 % of H (was 13); hud api
  avoidNow() test hook; probe logs avoid rects.

- b5 seen: gate 844 Zip's answer above-left of his head (36 px), 1920 above his head (60 px); scene: Warden's joke line
  back where b0 had it; Zip's "Hang on" two-row, near the Warden's hood. Wheel turning still made the line leave the bottom
  spot: pieces fading round the back still counted as ground.
- b6 (b-6e6e6e17c30d): pieces-place region skips pieces whose alpha is under .45. Seen 844: the line stays under Zip
  (119 px) through opening the row, turning and turning back.
- Cost table (GPU = paired whole draws, wheel root shown/hidden, median of 40, two passes each; hud = speech layer draw ms
  with wheel open + line):
  844 before b0 .46/.56, b0r .97/.19, b0s .13/.15; after b3 1.15/.33, b5 1.46/1.70, b6 .74/.68 (b7 repeats queued).
  1920 before b0 .95/.80; after b3 -.24/.01, b5 .25/.07.  hud before .11-.14, after .16-.35 ms; region .03-.05 ms.

- b7 alternating at 844 (b6r, b0u, b6s, b0v), open+line GPU diff: b6 1.44/.92, .00/1.29; b0 .96/.19, 1.11/.40.
  1920 b6 .67/1.07, b0t .73/.34. All 844 numbers: before (10) median .43 mean .51; after b6 (6) median .83 mean .85.
  hud draw before .07-.15, after b6 .21-.35; region .035-.07. => wheel-open cost about +.35-.4 ms GPU and +.2 ms CPU at
  844 by median, inside the probe's spread (single pass values range 0 to 1.7 ms) but NOT shown to be under +0.3 ms.
  Stopped here and reported (brief: a constraint not met is reported, not worked round).

## Open
- the cost limit: unproven/likely exceeded at 844; candidates: region() traverses each piece's meshes every frame (cache
  per piece), facingAt/actor heads every frame (throttle), fading back pieces still drawn (hide under a lower alpha).
- Warden's off-screen joke line still lies bottom-right; Zip's two-row narrowed lines read with a short second row.
