# Task WH1 notes: the wheel and the say line as things of the world

Brief: `docs/briefs/task-WH1.md`. Worker: Opus, 21 Dec 2026, on the PC. No git changes.

## Setup
- Line endings (counted with tr -cd '\r'): piece-wheel.ts, pieces-place.ts, first-words-pieces.ts, gather-pieces.ts LF;
  hud-world.ts, air-letters.ts, kit/say-line.ts CRLF. The say line is drawn in kit/say-line.ts (not hud-world/air-letters);
  dream.ts (GL1's) builds it and passes its look (ink #1f2540, tint Zip #7fe8f4, hint 'say anything…').
- Build copies: tools/probes/wh1-build.sh <label> -> _scratch_review/wh1/game-<label> (node_modules JUNCTION). Runner
  tools/probes/wh1-run.sh <list> (lock). Probe tools/probes/wh1-probe.mjs (WH1_MODE=shell with &ag1=trap).

## Done
- read brief, AG2 notes, sources.
- part 1 (b0 = b-18a5a573d6b3, 21:42-21:49): stills quality/wh1/b0-844, b0-1920, b0-shell-844, b0-shell-1920. Blender was open on
  the card (296 MiB, 0 %), not ours. First timing (one pass): 844 GPU shut 8.27 / open 14.70 ms; 1920 9.97 / 14.15 (noisy:
  probe now measures shut/open twice; b0 rerun for timing with the same script as b1). Seen: navy pills, framed thumbnails,
  pink rims, a navy mic disc; ghost label 'kite running' on a dark plate over his head (844 and 1920); 'clapping' label on a
  plate; serif fallback lettering on the tablets (face not loaded when painted). Say line: flat cyan pill with a mic glyph.
  Not mine, seen: the ghost word 'flies' on a rounded plate under Zip (play.ts fan, GL1's file). Shell probe b0 had no pieces
  (nothing gathered after the loss): probe now gathers bell + flower inside the shell.
- part 2/3 code (b1): kit/piece-wheel.ts rewritten (one ShaderMaterial for pieces: letters of light / kite-sail glass pane /
  round drop, lit from the scene's sun side, hazed when not chosen, chosen one nearer the eye; hoop widens out of the chest
  ring; pieces spin out; head kept clear; letters repainted once the face loads); pieces-place.ts (scene light, head, ghost
  words of light lifted off his head, mic drawn in light); first-words-pieces.ts (shapes, PIECE_WHEEL_LOOK); kit/say-line.ts
  (thread of light from his ring, letters of light with the air's dark, tapering stroke, hint until first send, mote caret,
  mic in light, desktop scale as air-letters). tsc clean.

- b1 (b-9f569ccd40bb) looked at 844 + 1920: say line good (letters of light, thread from the ring); hint too dim. Wheel:
  pieces read as soap bubbles, too pale and see-through (recede alpha .62, fill tint on the pictures), words other than the
  chosen one faint, pane and drop alike, chosen drop too big (plane 1.5). Single-draw GPU timer bimodal (8.6-13.9 ms whatever
  the wheel): probe now also times the pieces' root drawn alone ('GPU wheel only').
- b2 skipped; b3 (b-5bd82fcc66f2): alpha .86-1, glow 1-1.15, haze .22, rhombus pane, plane 1.25, words 1.75 high, hint .72
  with full halo. Run list-b3 queued 22:03 (b3 four probes + b0 timing at both sizes).
- tools/probes/wh1-sheet.py <before> <after>: side-by-side sheets quality/wh1/sheet-844.png / sheet-1920.png.

- b3 looked at (844, 1920, shell 844): panes read as kite sails of glass, drops as bubbles; chosen word clear; the other
  words still faint (halo weak, haze paled the halo too); say line at 1920 not scaled (pointer:coarse true in the harness?
  scale now H/640 as air-letters, no input test); shell 844: the top piece pushed off the top edge by the head push (radial).
  Timing b3 vs b0t (844): whole-frame GPU single draw bimodal 7.7-13 ms in both builds, open or shut; wheel's own draw at
  the timer floor (0.001-0.003 ms) in both; pieces tick 0.09-0.2 ms CPU in both.
- b4 (b-eedc963393a6): stronger halo (4 passes, blur 34), haze only on light, ghost words sized to the page (7 % of the short
  side), head push sideways keeping height, pieces kept whole on the page; probe times the wheel 20 draws per query.
  list-b4: b4 x4 + b0t x2 + b0s shell x2 (b0 with the gathering shell probe), queued 22:17.

- b4 looked at: words of the wheel legible at both sizes; panes and drops told apart; shell 844 chosen pane beside his head,
  in view; say line at 1920 now scaled (H/640). Left: ghost words small; the town's speech lines (air-letters) are placed over
  the wheel at both sizes (they do not know the wheel); hint a little grey at 844.
- b5 (b-2ec26f5f69bd): ghost words 12 % of short side; hint letters .85. list-b5 (b5 x4 + b0t x2 paired) queued 22:31.

- b5 looked at (both sizes, court and shell); sheets made from b0 / b5 / b0s: quality/wh1/sheet-844.png, sheet-1920.png.
- Timing, paired (whole frame drawn with the pieces shown and hidden alternately, 40 pairs, median of differences; RTX, High,
  Blender idle on the card 296 MiB 0 %): b5 wheel open 844 -0.09 / -0.11 ms, 1920 -0.33 / -0.00 ms; b0 open 844 +0.23 / +0.07,
  1920 -0.26 / +0.04. Both within noise (about +-0.3 ms), so the wheel costs under the timer's resolution in both builds.
  logs: _scratch_review/wh1/b0p-*.log, b5p-*.log. tsc clean.

## Next (for whoever picks it up)
- the town's speech lines (air-letters) sit over the wheel when both show; the hoop is faint; motion at true speed and a real
  thumb never seen; the say line's hint words come from dream.ts (GL1's file).
