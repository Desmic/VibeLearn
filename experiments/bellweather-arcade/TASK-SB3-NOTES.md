Model: Claude Opus 5.6 (claude-opus-5-6)

# Task SB3 notes: words that sit well in the picture
Brief docs/briefs/task-SB3.md. 23 Dec 2026. No git changes. Scratch `_scratch_review/sb3/`, one build copy `game-a` (node_modules, public JUNCTIONS: never remove).
- Build: `bash tools/probes/sb3-build.sh`. Look: `_scratch_review/sb3/q0.sh <label> scene,drop,bell,arch:844x390 loss:844x390 pool:844x390`. Sheets: `tools/probes/sb3-sheet.py`.
- b0 = before (b-bccc82a5c544, the tree of 23 Dec morning).
## Written
- kit/air-letters.ts: rows balanced (`breaks`), a stroke's side and its run out of the picture (`side`, `bleed`), `wide`.
- hud-world.ts: side, bleed, narrow lettering for a voice outside the picture.
- quiet-signs.ts: words in the brush face; byLens takes a size. play.ts: flying words lettered without a card, beside him, small and thin near the lens; mark size; lettersInSight.
- marks.ts: a dark edge, a whole wing and an outlined one. painted-life.ts: walkers stop short of a word being read. dream.ts: a phrase that makes nothing has no card.
- hud-world.ts, second pass: a far move fades and is written again where it goes (`hop`); own body counted as ground; signs do not push off a line being read (`waitSign`);
  glowing words are ground (`wordsUp`); a speaker who has left takes a read line along; CR3b-02 (drawGhost runs again, new storage key, the walking hint is started here for
  touch players: the first level never started it); CR3b-06 (a cut told by speed over real time, except in a scene).
- first-run.ts: the voices taken are brush words from over the head, and they fade (setHolo; `material.opacity` did nothing). lab-scene.ts: lettering to 46 px on a large screen.
- play.ts: W15 was his half-said line as a white winged letter creature in the edge of Mira's picture: not shown while the scene runs.
## Seen
- a1 (b-df9a773e8861) thumb-844: a swipe of .62 rad and of 1.66 rad inside a .35 s stall leaves the line where it stands (CR3b-06).
- Third pass (b-ccc3c37875bc): inward-ring.ts + inward-place.ts + hud-world.ts: the spent pearls of his ring go out where they cross the seal's face (AV5 C, "old pearls colliding with source text");
  painted-life.ts: someone already standing before the letters steps aside, even in the hush after the Warden (D1222-32: the braided woman stood on BELL);
  play.ts `stones()`: SB3-D1, a word laid over the gap sends off the letters of the word that fell short there.
- a2/i2 (b-a806a3f00aac and before), looked at: scene, gap, pool, mark at 844 on the RTX; scene, gap, loss at 844 on the Intel (places only).
- The caption bar of my own sheets covers the top 20 px of each still: "folk3's line cut off at the top" was that, no fault (raw stills looked at).
- The marks over a thing (kit/marks.ts) only come after several failures running (`signs.fails()`): bracket seen in a2-mark-844; the wing drawn on its own by sb3-lab.mjs.
## New faults
- SB3-D1 (mended): the gap, b-da951218f515, 844: BRIDGE's letters fell through EGG's still lying there, neither could be read.
## Seen on the RTX, build b-ccc3c37875bc unless said
- scene-1920 (a3): 17 lines, 1 move over 12 px inside a shot (b0: 18 lines, 9 moves, some 600 to 1121 px). BELL stands clear of the braided woman. `quality/sb3/scene-1920.jpg`
- gap-1920: EGG goes as BRIDGE comes, BRIDGE reads; his line keeps above him as he hops, never across him. `gap-1920.jpg`
- thumb at both sizes: a painted thumb presses the stick and pushes forward, `thumb-844.jpg`, `thumb-1920.jpg` (1920: b-23f9cc930be6 or later). Swipes of .62 and 1.66 rad in a .35 s stall: the line stands.
- loss-844, mark-844, pool-844: earlier builds of the evening (pool b-a806a3f00aac, before the pearls went out over the seal).
- scene-844 (a3): 18 lines, 5 short moves inside a shot (36 to 97 px), the offer in two rows, nobody in front of BRIDGE, LANTERN, BELL. `scene-844.jpg`, `letters-844.jpg`
- pool-1920 (a3): 17 moves, most of them a line following its speaker up out of the picture; the sleeper's line began on the disc's lower rim and went along twice (246, 415 px): the rim now counts
  as ground when a place is chosen (hud-world.ts `ground`). Seen again in a4.
- SB3-D2 (open, small): at 844 a dim glowing word can still lie behind a line where room is short: "dark" behind the gardener's second row, "bird" behind "Her page. All this time." (`scene-844.jpg`,
  s-70 and s-82; build b-ccc3c37875bc). They are only leaned away from (soft ground), since pushing a line off them would move it while it is read.
- SB3-D3 (open, small): a girl walks before a word that has settled small (GARDEN's N, `letters-844.jpg` s-54); the way is kept free only while a word is fresh, by choice.
## Last looks, final build b-fa5f2c6036f6
- pool at both sizes (a4): 844 10 moves, 1920 14 (most follow a speaker leaving the picture); the sleeper's line starts beside her and steps once clear of the ring; pearls off the seal's writing.
- voices taken at both sizes: small brush words, no dark cards, none over a face in the stills. Mira's line holds still through her shot at 1920 (W11).
- lab at 1920: 46 px. The marks drawn from the source on teal, cream and red at 80 and 40 px: `lab-1920-and-marks.jpg` (the wing itself did not come up in play).
- near shot at 1920: the passer's line shows, over the blurred court (`near-1920.jpg`, b-ccc3c37875bc).
## Done. Next, if anybody goes on
- SB3-D2, SB3-D3 (small, open). Not seen: the touch action button's drawn thumb; the Warden's joke line with him off screen; true speed and sound.
- Raw stills removed; `_scratch_review/sb3/game-a` stays (junctions inside: never remove recursively).
