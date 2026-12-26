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

# 25 December 2026, part two of the task: the jury's 48 rows on words and signs

Model: Claude Opus 5.6 (`claude-opus-5-6`). Rows and their status: `qa/reviews/walk-jury-20261225-words.md`. Probe: `tools/probes/sb3-words.mjs`.

## What was found, by cause
- **Lines by nobody** (V1-48, V2-20, V3-14, V3-15, V3-16, V2-19): a speaker behind the lens was given a place at .72 of the picture's height, which is the floor; a line under a speaker's chin cost hardly more than one beside the head; where their last line stood pulled the next one there after they had walked on; and paint ran out over the edge for a voice from outside.
- **The ring on his body**: `chestRing` in kit/piece-wheel.ts, 0.85 m up (his hips), drawn over everything, lit by the largest of five causes; `gather.holdK` stayed up as long as a moment could be held anywhere near.
- **The red wave** (V5-48, V3-11): the game's own, kit/say-line.ts, the `nonsense` mark; it also marked half-typed words.
- **The words he may say**: each had a fixed place in metres round him, so long words lay on each other, a phone drew them tiny, and the guessed ones were cut by whatever stood in front.

## The rules now
- hud-world.ts `eyeLine`, `plan`: a voice from outside stands at the edge nearest it at the height of a head; under the chin costs more the lower it is; nothing runs out of the frame. Data: `HUD_WORLD.keepClear` (things a line never covers).
- pieces-place.ts `tickHeart`, `HEART`: his chest brightens (a soft light, hidden by what stands before him) for 1.5 s when the wheel gains a thing or after 2.4 s beside a moment to hold, twice, then 26 s of rest; not in scenes, close shots, or while one of HN1's signs is up.
- play-guesses.ts `settleFan`, `FAN`: the words are set out in the picture after they have their places by him.
- say-line.ts: grains of light fall from a word he does not hold, once it has stood .6 s.
- mira-welcome.ts `wholeInPicture`: her writing is brought down whole when the top of the picture cuts it.
- run/warden.ts `tickLifts`: of the words lifted off people one that would lie on another is out until it is clear.
- hud-world.ts `folkSays`: a townsperson's line keeps to the head of whoever said it, also after their bubble has gone (V1-38, V1-48).
- **Hand signs, changed after HN1 finished** (src/hand-signs.ts, worlds/first-words-hand-signs.ts; agreed with the supervisor 25 Dec): "move" and "look" are shown at most twice (`SIGN_TIMES.most`), about 60 s apart (`awayLong`), then never again. HN1's notes describe the older rule, where an unanswered sign came back every 36 s without end. Why: it nagged a player who walks but does not turn the view. The sign also takes the spot beside him that covers least (`pickSide`). Not seen in play yet.

## Seen on the RTX, build b-a92e7dbb93bc (25 Dec, 844x390 and 1920x1080)
- The Warden's scene and the shell: every line by its speaker, whole in the frame, clear of faces; no ring on his body.
- Mira's lines "over her own face": not a fault, the count's own mistake. `tools/probes/sb1-watch.mjs` counts against the guide's face box (src/guide.ts `faceBox`), which stood about .4 m above her head in the Warden's scene. Her true box is the one in `__vlHudWorld.standing()`.
- The same count says nothing of townsfolk (their lines are not in `guide.onScreen()`): their distance reads 0.00 whatever it is. Look at the stills.
- 844, morning: "See the tower" went to the top of the picture: the free strip by her head was thinner than a step of the search grid. `plan` now also tries just beside each thing it may not cover (in b-fdb0491b4118).

## Last mends and looks, 25 Dec evening (RTX, 844x390 and 1920x1080, landscape, muted)
- Builds: b-3c6153272719 (morning, chase, Warden, shell, seal, beyond), b-a5de622f1bfc (morning, chase, seal, beyond), b-64b122d8a5ae (morning up to Mira's first line, seal, beyond; the last source edits are in it).
- V1-38 cause: at 844 the line is 311 px wide and the strip left of "say anything" about 302, so every place near her cost as much as lying across a face. A touch now costs by how deep it goes (`graze`, hud-world.ts).
- The seal's writing is ground for the sayable words and for his line (`sealWrites`, hud-world.ts); words on his open line cost most of all (play-guesses.ts).
- The small labels on a dark plate (V1-03, V6-22) are in the town's brush (play-guesses.ts, and one line in src/dream/dream.ts). The sayable words are drawn after the stream, which ate their lower halves.
- Hand signs: whole in the frame however the lens moves; Enter beside him instead of on his hips; Enter at the end of his line where there is no room under it; moved when his line comes to stand on them; none at the bridge or the seal until the seal is open (ST3).
- The 9 s after the seal is won (supervisor, 21:07): no Enter or "say something" sign can show. Read in the code, not seen: src/hand-signs.ts holds every sign while the phase is "words", which ends only when the seal has opened and Zip's own speech is back (first-run.ts `onSealOpen`), and "say" also needs `canSay`.
- V2-24: the picture of a thing taken in (gather-pieces.ts) opens above the thing, .14 of the picture tall instead of .2. Seen at 1920 over the sea, clear of people; not seen with the goose.
## Open, small
- SB3-D4: in the shell the F mark covers Zip's head when he stands far off (844, b-3c6153272719). `signMark.place`, pieces-place.ts, ST2's line.
- SB3-D5: a sign can touch the edge of his line or of a word for a moment after a lens change (844 mouse, 1920 arrows by "cloud"; b-64b122d8a5ae).
- SB3-D6: Mira's line, drying, crosses "a dozen tiny lamps" for a moment at 844 (b-64b122d8a5ae).
- SB3-D7: a made "snail" near the lens is a very large word, cut by the frame at 844 (b-047e555a4ae9). A made thing: play-making.ts.
- SB3-D8: at 844 the word "kite" stands in the frog's ring by the seal (b-64b122d8a5ae).
- SB3-D9: at 1920 a line still jumps across the picture while it is read when the lens sweeps in the chase (up to 1009 px, b-3c6153272719; 622, b-a5de622f1bfc).
- Not seen: the moment after the shell opens (V4-28, V4-29, V5-04, V5-06, V5-46, V5-47), "That was him.", "He's pretending.", "I keep saying my own name.", a finger on the stick in these builds.

## The review's rows R1 to R8 (qa/reviews/review-SB3-words-1.md), 25 Dec, late evening
Seen on the RTX at 844x390 and 1920x1080, part `mend` of the probe: b-a5f6ac3c0e2b (R1, R3, somebody speaking) and b-7e1e76342b48 (all; the last source edits are in it).
- R1: a guessed word keeps its own growth (`userData.grown`, play-guesses.ts). In her close shot it is as tall as the row: 30.4 px at 844, 84.2 at 1920.
- R2, R7: the lettering is found by `userData.ofLight` (hud-world.ts `fanWords`). While Mira's page is read there is no row at all. A second cause was found in the look: a word moved "behind the lens" in `tendFan` was drawn where it had stood, because the world's places are read once before that (kit/world-walk.ts). It is now put out (`visible`) and lit again by `tickFan`.
- R3: the letters take the click (`toLetters`). "bridge" clicked on its letters wrote "bridge" at both sizes.
- R4: his chest light is also in his skin (`CELL_HEART`, kit/cell-skin.ts): the cells of his trunk warm to gold, most at the outline. The first try lay under the shader's ceiling of light and could not be told from the sun on his cream back; it now lies over it. quality/sb3/chest-from-behind-lit-unlit-1920.jpg.
- R5 (judged real, small): a sign's stroke starts again only when its side, distance or lift has changed. R6: a showing longer than .3 s counts and rests. R8 (judged real, rare): the speaker is looked for again when the bubble is over .9 m from the remembered head. R5, R6 and R8 are read in the code, not seen in play.
- SB3-D10, open, small: with the line open in her close shot a guessed word ("bird") touches the word over it ("dragon"), both sizes, b-7e1e76342b48. There is no room under the row; higher, the row would lie on Zip's head. `settleFan`.


## 26 December, the seal's four picture rows (AS1226-01 to -04)

Model: claude-opus-5-6.

- **AS1226-02, the tide.** `src/kit/breaker.ts` (the high wave: ragged crest highest off its middle, uneven curl, lobed front, lace instead of strands, quieter water behind him) and `src/city/seal-contest.ts` (a thin sheet runs ahead of the wave and draws home; foam at the seal's foot, the sides, his legs and where the wave comes down; the stone stays wet and dries over 14 s). The sheet's thin edge lay under the wave's shadow plane (y .05), which greyed its foam: it now lies at .085. `api.front`, which the rules read, is unchanged.
- **AS1226-03, the words.** `src/kit/inward-ring.ts` (`lead`, sizes in `LEAD`), `src/city/inward-place.ts` (`aside`: the speakers' hanging lines and the E mark step back while he has a word to say), `src/city/seal-place.ts` (`lean`: the seal's own next word stands back). Only while the seal's duel is on.
- **AS1226-01, the cut line.** Not the rim: the line was drying, and the painter took its letters from the far end first (34.6 to 35.8 s in the take). `src/kit/air-letters.ts`: its words now go together, then the paint dries back. This holds for every painted line in the game.
- **AS1226-04, the woman on the shell seat.** Not in SB3's files: `src/city/pool-life.ts` `makeSleeper` (task IN1), data `src/worlds/first-words-pool.ts` `POOL.sleeper` (person 5213, clip `Doze`). Left alone.
- **The opening light.** `src/city/seal-place.ts`: the glow inside the rim .85 to .36.
- Before, timing lock, High, 1920x1080, `b-5a10695867ce`: frame median/p90 and GPU median/p90 ms: none 14/20.9, 7.62/9; low 14/20.9, 8.17/9.7; high 14/20.9, 8.07/9.35; none again 13.9/20.9, 8.01/8.61; high again 20.7/20.9, 8.58/10.42.
- Script: `tools/probes/sb3-seal.mjs` (look, and `--time 1`).
- Final build `b-91ccbaa51755` (the sheet's edge now runs out in fingers) against the old `b-5a10695867ce`, timing lock, High, 1920x1080, none/low/high turn about for ten rounds in one page (`--time 2`), order before, after, after, before. GPU median ms none/low/high: before 8.14/8.62/8.34 and 8.68/8.70/8.72; after 8.76/8.59/8.77 and 8.44/8.83/8.76. Mean frame ms: before 18.39/17.17/19.65 and 17.90/18.59/18.22; after 19.14/18.99/19.86 and 18.10/19.97/16.95. No difference outside the scatter. The earlier `--time 1` runs drift with the machine (the empty scene slows too) and settle nothing; one run at 28 ms with no water up was a slowed card and is not counted.
- Sheets in `quality/sb3/`: `as01-line-…`, `as02-tide-…-1920/-844`, `as03-choosing-…`, `opening-light-…`. The tide's come from the final build, by hand at the same moments; the live round was seen at 1920x1080 and 844x390 one edge change earlier (`b-382e0aa4a0f9`).
- Open: his first choice is drawn over the woman on the seat when the lens stands behind him (neither may be moved here). The pull was not looked at. Escape now opens the pause menu at the seal's start; the script goes on from it.

## 26 December, morning: the readers' six rows on the seal's picture (qa/reviews/review-SB3-seal-picture-1.md)
Model: claude-opus-5-6. Build `b-e747a32a9c63`. RTX, High, look lock, muted, 1920x1080 and 844x390, rounds played with typed words: `tools/probes/sb3-round.mjs` (`--only boat,kite,town,mira`).

- **TIDE-1.** `src/city/seal-contest.ts`, `lead` only: it runs out over the gather (`k * 8`) and home with the water. Seen at 844, stills about .2 s apart: from nothing to the full strip in about half a second, then the wave rises out of it.
- **WORDS-1.** `src/city/inward-place.ts` `firstOwn`: the first word he can say has rank 0, the others at least 1. `src/kit/inward-ring.ts` `topmost`: at the seal it also takes the fan's first place; the key numbers stay with their words. After two lost tries and the door touched: "open" large and first, "shut" small below it.
- **WORDS-2.** `src/city/inward-place.ts` `Src.back`: each line steps back by itself (`stands(ws)`); the door keeps its line and its E mark until it is touched. While he already has a line that supplies a word he can say now, all of them step back.
- **PAINT-1.** `src/kit/air-letters.ts`: the stroke fades with its words. Two rows seen leaving together at the seal (844).
- **WORDS-3.** `api.offers` in `src/city/inward-place.ts`, read by `src/city/seal-place.ts` (`lean`).
- **WORDS-4.** `ring.lead` holds until the ring has closed: no word grows after the win.
- **The woman on the seat.** His newest word stands higher on the ring at the seal (`a0` .5, was .1): the first choice is clear of her at both sizes. A second and third choice still pass near her head at the lens's usual place.
- **The pull, looked at for the first time:** the streaks run in under the seal, the lily holds, the band goes out. No fault seen.
- **Not a fault of the game:** in these runs the view turned to the court at his first made word. It is the child's morning request (`run/first-ask.ts`, stage `made`), still waiting because the test start (`pf3=seal`) skips the morning; Mira's greeting comes at the seal for the same reason. The script turns the view back by drags.
- One run was lost to a build taken while `main.ts` and `kit/own-lens.ts` were being saved by ST1 (`ownLens.mark is not a function`); the script now stops at the first page error.
- Once, at 1920 (`b-f73cd01abe34`), the boat lost to the high tide after a lost frog; in the three later rounds with the same words it held. Not looked into; the contest's log was not kept for that run.
- Sheets in `quality/sb3/`: `round-high-tide-runs-in-844`, `round-high-tide-…`, `round-pull-…`, `round-choosing-…`, `line-two-rows-leaves-seal-844`.
- Not seen: a two-row line leaving in the town. Four different lines there, among them Mira's greeting at 844, each took one row; the two-row pair is from the seal, by the same painter. One row leaving in the town: `line-one-row-leaves-town-1920`.

## 26 December, late morning: the third round (qa/reviews/review-unowned-rows-traced-1.md)
Model: claude-opus-5-6. Played on the RTX, High, look lock, muted, 1920x1080 and 844x390: `tools/probes/sb3-rows.mjs` (`--only pull,high,tie,leaveA,leaveB,ride`; frames taken in the page, 40 to 60 ms apart where a second matters). Builds `b-00cc09e06fba` (the tides) and `b-d7251574540b` (everything).

- **SEAL2-1, SEAL2-2.** `src/city/seal-contest.ts` buildTide: the pull's sheet and its wet run out over the first eighth of the gather; the wave's shadow comes with the sheet and goes in the first third of the way home.
- **SEAL2-3.** Same file: he walks off while a tide gathers, and the gather runs back at four times its pace, then the water is gone. A scene still cuts it. Seen for the high tide and the pull: about 1.1 s from his leaving to dry stone.
- **SEAL2-4.** `src/kit/inward-ring.ts` `frontAt`: the flying words end where the newest word stands at the seal.
- **SEAL2-5.** `src/city/inward-place.ts`: words as likely as the leading one lead too. The still showed what the reader feared: the lower large word lay on the seated woman's face at both sizes. So `inward-ring.ts` `lift`: with two on offer at the seal, both stand .075 of the frame's height higher.
- **SEAL2-6.** Four contests were played (boat, lily; kite, boat; both sizes) and none was lost; the logs are in `_scratch_review/sb3/w2-1920.log` and `w2-844.log`. The boat said at once after a loss was not provoked. The contest's log now has a `met` line for each tide: every thing that stood, its place (x from the middle, d from the seal's foot), its age, what it needs, and what was counted. The wider limit was not put in.
- **AS1226-06.** `src/city/trap-place.ts` `uFace`, `src/run/warden-leaves.ts`. A full gap (.09 to .15) read as broken arcs from one of the two places: four cut ends in the sky. Now nothing on the face (inside .04), a quarter round the hood, whole from .15.
- **AS1226-05.** `src/style.css`: the pause mark is 50 by 40 px at 1920x1080, 30 by 24 at 844x390 as before. The Skip mark's place follows it (not seen: no Skip was up in these runs).
- **HANDS-3 (from RD1).** `near()` in `src/city/inward-place.ts` gives nothing while he is carried, so neither E nor the mark. Seen beside the heron's line on a kite's loop, twice, at 844x390 only: E sends him down and takes no words; on foot at the same place the mark is up and E takes them. The word "ride" was given by the play's own hook (`act('ride')`), because he has not got it back at that point of the level.
- Final build `b-971e92e73547` (the lift at .075, HANDS-3). Sheets in `quality/sb3/`: `row-*`.

## 26 December, afternoon: the fourth round (qa/reviews/review-astra-rows-traced-1.md)
Model: claude-opus-5-6. Seen on the RTX, High, look lock, muted, at 1920x1080 and 844x390: `tools/probes/sb3-walk.mjs` (`--only bridges,talk,far,stone`) and `tools/probes/sb3-near.mjs` (`--only warden,early,bud,pool`). No speed was measured.

- **AP1-12, FOOT-2.** `src/worlds/first-words-inward.ts`: the three light bridges lie at .122 with a bow of .01, just under his soles (.13). Feet whole at both ends and the middle of the two pool bridges, and at the start of the one past the seal; from z -55.2 the Gate comes, so nobody walks further on it. FOOT-4: the seal's join shows no step.
- **AP1-18.** `src/kit/sky-mood.ts` `centre` takes the caller's height; `src/main.ts` gives his own height while he stands on a water stone, and 0 everywhere else. After the ride home the box is back at 0. Things he makes throw no sun shadow: the kept map is not drawn again when something is made, in the court either.
- **WORDS-1.** `src/hand-signs.ts`: the talk mark goes to the line's other end when its place is on him, with a memory; where there is no room at that end (844x390 with a keyboard) it stands beyond him. A phone has no such mark (`touch: null`). To see it in a probe, `VL_ORIGIN=http://gpu.localhost`: the usual address has no microphone.
- **AP1-24.** `src/worlds/first-words-run-warden.ts` `low.aside`, `src/run/warden.ts` place(): the lens moves aside only while he would stand on the robe, once as the shot begins, and to the other side if Mira would stand over him at the nearer one.
- **PICT-1.** `src/city/play-problems.ts` carrier('bud'): dimmed alone, the bud was a flat yellow egg, so close to the lens it draws in to a small light as well (.38 of its size at 1.4 m). As before from 3.6 m.
- **AP1-13.** `src/kit/inward-ring.ts`: said words at .8 at the pool. The oldest is readable at 844x390.
- Seen, not touched: on the second bridge, looked at from the side, the sunlit ribbon's bloom lays a warm veil over his legs (the first bridge is in shade). On the stone the E mark is cut by the lower edge or lies on his hips from some angles.
- Final build `b-14d4034609d9` (the mark beyond him); the other rows were seen last in `b-286aa7d61bba`, the same but for that line. The exact picture with no room at the left end did not come up again in the last run; the mark was clear of his face in all ten pictures that show it. Sheets in `quality/sb3/`: `r4-*`.

## 26 December, round five (model claude-opus-5-6): shade under what he makes; the "where else" rows

Before-build `b-14d4034609d9`. Probes: `tools/probes/sb3-shade.mjs` (the court: dragon, house, umbrella), `tools/probes/sb3-where.mjs` (`--only find,gap,pool,near,lost`).

- **R4-1, no shade under what is made.** Seen at the court on High. My reading in round four was half the cause: the kept map is not redrawn, but nothing made was set to cast either (0 of 66 meshes of the dragon, 0 of 8 of the house, 0 of 2 of an umbrella), so a redraw by hand changed nothing. `window.__vlShadowRedraw` (SV1) was there and nobody called it.
  Mend: new `src/kit/made-shade.ts`, driven by one line in `src/city/play.ts`. Standing still and whole: in the kept map, one redraw. Moved, grown, gone: out, one redraw (at most one per .5 s, many at once are one). In the air or walking: a soft spot on the ground, one draw for all of them.
- **G-LENS-1** seen: dragged at the gap's edge, the picture did not move, the yaw went to -132 degrees underneath, and one step swung the view to there. Mend in `src/city/gap-edge.ts`: a drag (or the turn keys, a pad's stick) takes the picture off until he has walked.
- **G-LENS-6** seen: from z 2.75 Mira stands across half of the Warden. Mend: the staging box's near edge 2.6 -> 4.4.
- **G-LENS-5** not seen at three places (planter, rail, open paving): he and the letters were in the picture.
- **State at 18:52** (last build `b-b8afcc9a9280`; SUN-1 is in the source only, in no build yet; tsc clean).
  - R4-1: 7 of the house's 8 meshes in the kept map, one redraw = 129 draws, 668,430 triangles on High (no time taken). No picture yet that shows the house's own shadow apart from the tree's: the pair drifted. `sb3-shade.mjs --sun` now holds the lens still; high, medium and low at 844x390 wait in the logic line (`r5e-*.log`). What follows him gets a spot only.
  - SUN-1 seen (logic lane, 844x390): back from a stone the map was drawn with the sun 30.8 m under its target; the next drawing had it 24.4 m over. Mend in `src/kit/sky-mood.ts` centre(). Not seen after.
  - G-LENS-1 seen mended at 1920x1080 (`b-88306de31632`).
  - G-CONTACT-1 seen mended at 1920x1080 by switching it in one page: the landing isle only; the pool's and seal's paving took his shadow already.
  - G-ANSWER-7 seen ("only", dim, after "kite"): nothing on screen. Mend in, not seen after (`r5p.log` waits).
  - G-LENS-6 seen at z 2.75; mend in, not seen after (`r5p.log`).
  - G-LENS-5 not seen at five places, among them beside the stairs, the one solid thing 2.5 m up that the camera's classes show round the court (8 of the sampled stands). Not mended.
