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
# Round two (23 Dec, the supervisor's follow-up and the inbox)
Every line marked (task SB3). Scratch: `_scratch_review/sb3/` (`q0.sh`, `q1.sh`), probe `tools/probes/sb3-more.mjs` (title, keys, fan, made).
## Written
- hud-world.ts: the painted thumb waits for the hand-over and is remembered (SB3-R1, R7); a line drying is ground (SB3-R6, WL1-R16, PL1-R12); things just made are ground, by their real boxes (WK1-R20);
  the open say line is ground (WL1-R15); glowing words go out under a line (SB3-D2, PH1-D4, CM2-R20); frame margin (PL1-R11); not over Zip's head for another speaker, narrow in close shots under 500 px (MF2-R11);
  the lit words he could say (`fan-w:`) are ground, and hang under their bead while a line lies where they are lettered (MI1-D6).
- kit/say-line.ts: no microphone on a page that may not listen (PH1-R10); the arrows walk with the line open, Enter and Backspace take the keys back (PH1-R12); opened by a finger, the first letter or digit of a
  real keyboard takes the keys and is written; Escape lets the line go also when it has no keys (BP1-D1, D1b); it picks among six places, off people.
- kit/hand.ts (new): other scripts lettered with brush weight, picture characters tinted (WK1-R23). A true brush face for Hindi and Russian needs a font file, not fetched.
- kit/inward-ring.ts, city/inward-place.ts: ring words keep off the seal's writing, further along the ring, never lost; ghosts lighter and never specks; flying words with a dark edge and a least size.
- kit/air-letters.ts: more paint at the ragged end (SB3-R15, TS4-R16). `paintRow` is UI1's, untouched.
- tools/probes/lib/player.mjs (shared): `say` focuses the open line when it has lost the keys.
## Seen (RTX, look runs)
- title-844 (b-ce2701432f28 or b-979fb7889157): no thumb behind title or film; on in play; gone for good after the stick was used, also on a second load.
- keys-844: arrows and WASD walk with the line open, empty and half typed; Enter, Backspace, typing on.
- pool-844: 2 of 401 and 3 of 407 looks with speech on a ring word.
- scene+arch-844 (b-979fb7889157): 9 lines, none moved inside a shot.
## Round two, evening: typing on a phone, Mira's page
- HN1-D3 (kit/say-line.ts, after HN1's lines; QM2 has the finger's part in dream.ts, by the names `onKeys` and `takeKeys`): a small keyboard mark past the microphone's, on touch only. Tapped, the hidden field
  takes the keys inside the finger's own touch, and the line stands above the keyboard (visualViewport). It is drawn until a finger has asked on this line, and again when the keys are lost.
  A phone's send key told as a line break sends too. Only a real phone can say: whether the keyboard comes up, whether the line stands clear above it, whether its send key sends.
- PH1-R12, MI1-R1: a line opened by the game takes W A S D. Now one of them alone in the line and held .26 s is rubbed out and becomes a step; a short press is a letter ("dawn", "star").
- MI1-D6, R10 (hud-world.ts `tendFan`, `herBox`; reads `window.__vlMira?.box` and `?.reads`, just before each picture is drawn; play.ts is not touched). What the fan does when her box takes the place a word
  wanted: the word is lettered under its bead instead of over it; if it would still touch her box, the word and its bead are left out of the picture, and take no tap, until there is room. While `reads` is true
  the whole fan is left out, and an empty say line (hint, stroke and marks) is not drawn. A line with words in it stays. The say line and spoken lines count her box as taken ground.
- MI1-R11 (kit/bead-look.ts): the words of the fan are letters with an ink edge, no grey rounded box. MI1-R12: an ink edge round the say line's letters.
- The say line keeps off the words of the fan, and off the row where they are about to stand (it opened across "bridge" and "cloud" at 1920, `quality/sb3/r2-keys-1920.jpg` s-01).
- Ghosts on, a stray tap: DECIDED, a ghost never sends by itself. A tap puts its word on the line; his chest or Enter sends it, as with every other word. So no flag "this came from a ghost" is needed: nothing
  that reaches `send` was one tap on a ghost. NOT YET IN THE GAME: it is one line of play.ts, to be taken out once the checkout is split:
  `if (ghostsOn && row === 'g') { sfx.tap(); o.line.send((cur ? cur + ' ' : '') + word); return; }   // (task PF3: with Ghosts, tapping one says it)`
  (the next line already does the right thing: `o.line.setText((cur ? cur + ' ' : '') + word); sfx.tap();`)
## Midnight, 24 Dec: after the split. Nothing of mine is queued
- `onKeys(x, y)` and `takeKeys()` stand in src/kit/say-line.ts beside `onMic`, in the shape dream.ts 139 to 151 calls. Not seen running: my queued check and looks (build b-22ecdf26c508) were withdrawn at 00:08.
- The ghost's own send (the decision above) is QM1's now, in one of `src/city/play-*.ts`: search `ghostsOn && row === 'g'`.
## Shots for the joined run (JB1)
Address: the launcher's, with `&film=0`; 844x390 (touch) and 1920x1080, muted, RTX.
1. 844, touch: wait until his line opens by itself. Still: the small keyboard's mark stands past the microphone's, on the line, not over a person.
2. Tap the mark (`__vlDream.line.keys` gives x, y in the picture). The mark goes; `document.activeElement` is `.say-input`. Put in the text "a red kite". Still: the words on the line. Enter: a kite.
3. Shut the line, tap his chest: the mark is there again. `tools/probes/sb3-phone.mjs` does 1 to 3, a held D (he walks) and a typed "dawn", as a logic run.
4. 1920: his line open, words round him lit. Still: ink-edged words without a grey box, none crossed by "say anything...".
5. Both sizes: say "Mira", wait for `__vlMira.state.stage === 'gap'`, open his line. Still: her writing with no lit word touching it. And while `__vlMira.reads` is true: no word round him, no empty line.
   `tools/probes/sb3-more.mjs <build>/out <out> <size> fan` does the first half.
6. 1920: the inward ring by the pool, any two stills of the words round it (`tools/probes/sb3-pool.mjs`).
# Round four (24 Dec, from 03:15; Claude Opus 5.6, claude-opus-5-6). By reading only: no window, no build. NOTHING BELOW HAS BEEN SEEN RUNNING
## Written (every line marked)
- BP1-D1b, kit/say-line.ts: after a drag only Enter and Backspace took the keys back. Now `walking` says when the keys were given away on purpose (an arrow, a held step); lost any other way, the next letter takes them.
- SB3-R17, hud-world.ts `draw`: `dimWords()` runs in the early return too. SB3-R18, R21, say-line.ts: the line keeps for itself that a finger is used (`phone`), and tells a phone's keyboard going down by the page's height
  (`tendBoard`). SB3-R20, R23: a held first key is a step too, and a key's own repeat ends the wait.
- JB1-D9, worlds/first-words-hud.ts: the Warden's paint was all but white, so no bristle and no wet rim could show. A cold slate now, '#9aa6c8'. `paintRow` untouched.
- SB3-R13, his spoken lines, hud-world.ts `beside`: at 844 a row of up to 422 px fits neither over his hood nor beside it, and lay across his chin (film-2 s-28 to s-30). In a scene under 500 px high a line is now as wide as the
  room beside the face. By hand for s-28: about 360 px, so three rows of some 270 px, which fit on either side of the hood.
- IN1-D1, city/inward-place.ts `tickPres`: a line whose words are all on his ribbon does not hang over its speaker as well (the doubled "i fish at dawn"); no hanging line lies over his head and chest.
  kit/inward-ring.ts: a ribbon word that would cross his crown goes over it, if the frame has the room.
## IN1-D1 of the ledger: who places what at the pool (for IN1; your notes use the same id for the boxes)
- SB3: whether and where a hanging line shows (`tickPres`), the words round his ring (kit/inward-ring.ts), spoken lines (hud-world.ts).
- IN1: what the speakers say, where they stand, and the two numbers in1-wire.py changes (`PRE.lift`, the frame's top `.49`). I left both texts, and every other text in1-wire.py looks for, as they were.
- Yours to weigh: the lily's nine words are longer than the ribbon of eight, and make two rows at 844.
## For QM2, src/run/warden.ts (SB3-R13, the words lifted off people). Not tried, not type checked
The cause: `least: 12` is the height of the word's SHEET (112 px for 84 px letters, kit/holo.ts), so the small letters are about 4 px high. And all of them fly to one point, his heart, so they pile up on the robe.
The two samples under 12 px at 1920 are probably the first picture after a cut: the size is worked out in the step, with the last shot's lens.
1. In `WT`: `least: 26`. In the type of `lifts`: `k: number`; in `lifts.push({ ... })`: `k: 1`.
2. In `lift`: `m.onBeforeRender = (_r, _s, cam) => { const p = cam as T.PerspectiveCamera; m.quaternion.copy(p.quaternion); m.scale.setScalar(Math.max(m.userData.k ?? 1, WT.least * 2 * p.position.distanceTo(m.position) * Math.tan(T.MathUtils.degToRad(p.fov / 2)) / (Math.max(1, o.host.clientHeight) * WT.height))); m.updateMatrixWorld(); };`
3. In `tickLifts`, before the loop: `const up: { x: number; y: number; w: number }[] = [];`. In place of `L.m.scale.setScalar(...)`: `L.m.userData.k = L.back ? .5 + .5 * e : 1 - .5 * e;`
4. After `L.m.position.copy(liftAt)`: `const P = liftAt.clone().project(o.camera), g = (L.m.geometry as T.PlaneGeometry).parameters, at = { x: (P.x * .5 + .5) * o.host.clientWidth, y: (.5 - P.y * .5) * o.host.clientHeight, w: WT.least * g.width / g.height }, free = !up.some(q => Math.abs(q.x - at.x) < (q.w + at.w) * .4 && Math.abs(q.y - at.y) < WT.least * .7); if (free) up.push(at); L.k = Math.max(0, Math.min(1, L.k + (free ? dt * 5 : -dt * 8)));`
   and the opacity becomes `Math.sin(Math.PI * u) * .85 * L.k`. A word that would lie on another fades until it is clear; the newest go first.
## For the owner of kit/input-mode.ts
A phone's own keyboard turns the whole game's glyphs to desktop. In its keydown: `if (!e.repeat && e.key !== 'Escape' && e.key !== 'Unidentified' && e.keyCode !== 229) set('desktop');`
## Shots for JB1's next joined walk, 844x390 (this round)
A. The Warden's first line ("Every morning you say yourselves again..."), fully written, each shot it is up in; and "You do not know either.": slate paint with bristles, every word readable, his face clear.
B. The words lifted off people, two stills 1 s apart as they cross his robe, and the first picture after the cut (only once QM2 has the lines above).
C. The pool, ring open: just after the fisher is heard, and 5 s later: "i fish at dawn" on the ring only. Then hear two others: it hangs over the fisher again.
D. The pool before the ring opens, lens behind Zip, a speaker straight ahead: no line over his head or chest. And the ring with eight words: none across his crown.
E. The morning, his line open, empty: drag to look round, then type "a red kite". All of it is on the line. Then a held D: he walks and nothing is typed.
F. His line opened over a glowing word in the quiet: the word goes out; shut the line empty: it is back within a second.
Only a real phone: put the keyboard away with the back key, the mark comes back; type a letter, the line stays above the keyboard.
