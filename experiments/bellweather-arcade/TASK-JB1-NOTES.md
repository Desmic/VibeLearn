# TASK JB1 notes: one joined build, and the feel measured in frames

Model: Claude Opus 5.6 (`claude-opus-5-6`). Started 23 December 2026, evening. First part only, in two steps. Scratch: `_scratch_review/jb1/`.

**THE WALK IN THE JOINED BUILD IS TODAY'S. FT1's new walk is there but off: `stride=1` on the address turns it on** (supervisor, 24 December; FT1's own script does it the other way round).

## Where it stands (24 December, 00:55)
- The checkout is split. All 27 steps of the order go in on a copy of 00:38 (`_scratch_review/jb1/chain/day4/chain.txt`); decisions and clashes: join list, section 0a.
- **BUILD 1: b-0d357857aa24**, 24 December 01:16, all 27 steps and `jb1-mend.py`, types 0 errors, rc 0. Copy `_scratch_review/jb1/game-a`, contents `_scratch_review/jb1/joined.txt`. The first try, b-d2ac815cd5df (01:02), type-checked clean and did not start (fault 1 below). CM2-D5 is not in it.
- **First walk, 844x390, b-0d357857aa24 (01:25 to 01:44): not in one go.** Played: morning, page, Mira, the Warden's scene, the shell closing; then from own starts the duel, the Gate, the lab. No page error. Stopped, all by the test walk's own doing as far as the logs show: film (openGame's Shift skipped it), shell (Space is the leap since JG1, the chest is F), pool (his say line opened and took the letters), wall (the seal's own start is not the story's state). Mended in `feel-frames.mjs`. Sheets `quality/jb1/walk-844-*.jpg`.
- **Second walk, 844x390 (01:51 to 02:03): the film whole (55 s, not skipped), then the scene, shell, page, dark, door, gap and the rim of the pool in one go.** Stopped at the pool's last lock: my walk said "dawn" while "night" was still the likelier word, and IN1's lock wants the likeliest; it now hears the fisher and the frog once more first. The wall of water has not been seen yet (my list of starts went past it; mended). Sheets `quality/jb1/walk-844-openingfilm-1.jpg`, `walk-844-rest-*.jpg`.
- Asked for at 02:07: the supervisor's asks (JB1-D7, D2, D3; parts `d7,d2,d3` of `jb1-own.mjs`) and the whole walk at 1920x1080: `_scratch_review/jb1/looks/whole-1920.txt`, ends `JB1 whole 1920x1080 ENDED`. Then `pool` at 844x390 (scene to Gate in one go, and the asks), then `shots`. RD1's Enter once a second after the seal is in the walk's seal part.
- NEVER edit `jb1-shots.sh` in the place a running shell reads it: at 02:03 that made my own run go on into other shots (FR1's came out of it; I stopped the rest). It is run from a copy in `_scratch_review/jb1/` now.
- Build 2: list in the supervisor's `_scratch_review/sup/pass-on-20261224.txt`; added on 24 December: TQ1 `tiers`, then lt1, then TQ1 `cloud`, NOT `loss` or `copies`; MI1-D15 and D12's line half from the checkout; MU1's renew() when it is there; src copy only after batch B8 is committed and the supervisor says so.
- Started at 01:03: SP1's moments dry, `_scratch_review/jb1/moments/mover.txt` (the mover) and `_scratch_review/jb1/chain/moments/chain.txt` (the order on it, ends `CHAIN DONE`).
- **Next** (`jb1-*` and `feel-frames.mjs` are copied into `game-a/tools/probes`; copy them again after any change): the looks, one size after the other, `whole` before `shots` (command lines on top of `tools/probes/jb1-shots.sh`). What came of each: `_scratch_review/jb1/looks/<size>/<whole|shots>.txt`, last words `JB1 <what> <size> ENDED`. Sheets: `jb1-sheet.py`, into `quality/jb1/`.
- Then SP1's moments dry (`node tools/sp1-moments.mjs --src <copy>/src --new ../../_scratch_review/sp1/land2/new --write`, then `jb1-chain.py` on that copy).
- No timing run before the supervisor names it.
- MI1-D11 is done in `jb1-mi1-ct1.py` (a grave word under her last line is not fitted down). MI1's own script gets it at MI1's next resume.

## Faults only the running build showed (it type-checks clean with them)
1. **`src/city/play-rides.ts` line 44 (joined copy), PB1's line.** Build b-d2ac815cd5df, 24 December, 01:07 and 01:11. Error: `ReferenceError: Cannot access 'g' before initialization`, stack: `at get g (src/city/play.js:60:54)`, `at buildRides (src/city/play-rides.js:19:56)`, `at buildPlay (src/city/play.js:81:15)`, `at buildDream (src/dream/dream.js:870:162)`.
   `buildGapWay({ ..., ground: $.g, ... })` reads `$.g` while `buildRides($)` runs; `play.ts` makes `g` further down. Mended in the copy by `tools/probes/jb1-mend.py` (last step of the order): `ground: () => $.g()`. No other read of this kind in play-making, play-rides, play-problems, play-loss (searched by reading).
   Proof that build b-0d357857aa24 starts: opened once at 01:21 on the RTX 3060 (ANGLE D3D11, named by the page itself), a look hold, 844x390 with touch, `tools/probes/jb1-err.mjs`, the level address with `film=0`: no page error, 195 frames drawn 7.7 s into the game, still `_scratch_review/jb1/err/starts.png`. Only the start: 8 s of play, nothing done.

## Texts missing after SP1's moments (dry run on a copy, 24 December; `_scratch_review/jb1/chain/moments/chain.txt`)
- jb1-mi1-ct1: `first-run.ts` `const d = dream(), typed = d?.line.isOpen && ...`; `city/play.ts` `const L = PLAY_PAGE.loose; if ((madeCount >= L.made && ...) $.loosePage(); }`.
- rd1-split: `first-run.ts` `$.sealOpenAt = t; $.openShot(); /* (task PS1) */ later($.A.back, $.regainSpeech); }`; `city/play-loss.ts` `if ($.riding) { o.ride(null); $.riding = null; }` (0 of 2).
- zp1: `src/level.ts` is there, so it wants to tell through LEVEL.
- pb1-split (four texts of RD1's rides), sy1-glue (`const one = ...; Object.assign(t,`), af1-glue (`come: (why?...)`, MI1's), jg1-glue (`move` with `story?.wallRiding`, RD1's): they look for text the first two would have put in. The rest go in, not type-checked.

## Asked for by the supervisor after the build was started (24 December)
**Shots to add for build 1** (the held batch, both sizes):
- PB1, the dark as a curtain: TN1's shots 8, 9, 10, 11, 14, and 14 again with the dark still shut; one from HP1's spot A toward x 0, dark shut (curtain or grey wall?).
- TN1 and HP1: HP1's high stone against the gate's roofs, x 6.5 to 7.5, 4.6 to 7.7 m up: does stone go through roof? (TN1 computes up to .57 m from outer boxes.)
- MW1: "Shots for the joined run" in its notes, and a thing stopped half made when the Warden comes (pale, unpainted light).
- ZM1: its seven shots and v4 beside v5, at the end of its notes. PT1: one first-view still on Medium (`jb1-own.mjs first` takes it).
- CM2: its two shots, only if `CM2-D5` stands in `src/kit/close-in.ts` of `game-a`; else build 2.

**Build 2** (a fresh copy of src; only on the supervisor's word, after build 1's walk and shots are judged):
- QI1 after in1: `qi1-wire.py <copy>/src --check`, then without (12 places in inward-place.ts, 5 in seal-place.ts). Shots in its notes.
- SV1 last of all: `sv1-wire.py <copy>/src --check`, then without (also PH1-D5). Run: `VL_CHIP=intel node tools/probes/sv1-reload.mjs <copy>/out ../../_scratch_review/sv1/reload`, ends `SV1 RELOAD n of n as they should be`.
- ZP1: `--check` again with AF1 and GT2 in the text. GP1's wire as it is by then: five edits in court-place.ts, one in main.ts, with or after PT1's tree.
- The checkout will hold CM2's lens mends and mist, PT1's Medium at .48, FT1's mended stride.ts, ZM1's v5 mends, GP1's newest ground. CT1 mends its split script; until then `jb1-mi1-ct1.py` stands.

**To tell by SendMessage after the looks:** what was built, each sheet by name, every place where the walk stopped.

## Tools
- `tools/probes/jb1-meet.py`: runs every worker's wiring script on scratch copies of the text, alone, in pairs and in order, and says where two meet
  (`_scratch_review/jb1/dry/meet.txt`). Text only. Run it again after the split with `--split <checkout>/src` and whenever a script changes.
- `tools/probes/jb1-meet-2.py`: the pairs the first could not try, because MI1's and PB1's scripts stop on the checkout (`dry/meet-2.txt`).
- `tools/probes/jb1-build.sh [wires in order]`: the joined copy. Refuses while the checkout is not split.
- `tools/probes/feel-frames.mjs`: the way of `tools/wholerun.mjs` with frame times (`--look`: stills instead, and where a part stops it goes on from the next start), key delay, GPU time and draws at each place. **Never run yet**, syntax only.

## feel-frames: how to use it
`node tools/lock.mjs timing <who> -- node tools/probes/feel-frames.mjs --root <build>/out --out quality/<task>/<run> --size 1920x1080 --from scene --to scene`
- Numbers come from timing runs only. In a look or logic run it walks the same way and withholds every number. One reason among others: the test player can run
  the game's Chrome above normal priority in look and logic runs, never in a timing run. (Since 21:50 on 23 December that is off unless `VL_GAME_PRIO=1` is set.)
- `--only <place>` one place, `--query "x=1"` any address setting, `--again <feel.json>` sets it beside an earlier run: for TQ1 and FG1.
- Order at a place: loaded?, frame times standing, key delay, GPU time. The switches and the processor profile (`--deep`) belong in a run of their own.
- Planned, once named: 1920x1080 from `scene`, to `scene` (the court after the loss); the whole level at 1920x1080; then 844x390.
- It holds MI1's, PB1's and RD1's changed ways by asking the build which it has. None of that has been tried in a running game.

## Measurements
None.

## Build 2 (24 December, from 02:31; the supervisor's word came with commit 24140b5)
- Copy `_scratch_review/jb1/game-b` (build 1 stays in game-a). `tools/probes/jb1-build.sh` builds it (run from a copy, `_scratch_review/jb1/run-build2.sh`); log `_scratch_review/jb1/build-2.txt`, wires `game-b-wire.log`. Its `public` is a real folder with links inside, `characters` a true copy. NEVER remove game-b recursively.
- Order: tq1 tiers first, qi1 after in1, tq1 cloud after lt1, crown after pt1, as4, jb1-mend, sv1 last. The text trial had 0 stops (`_scratch_review/jb1/chain-b/chain.txt`).
- To see, in order: A start check on the Intel chip (`jb1-shots2.sh 844x390 start`); B whole at 844x390; C whole at 1920x1080 with `VL_ORIGIN=http://gpu.localhost`, then `asks`; D `shots2` at both sizes. Always from a copy of `jb1-shots2.sh`. Results in `_scratch_review/jb1/looks-b/`.
- Of walk C say: did it open there, did anything stand still at the first key or the film's start, page errors naming audio, sink or device, and are its times like walk B's.
- Build 1 at 1920x1080 is walked: film to seal in one go, the wall from its own start to the lab. JB1-D11 (RD1): an idle player is stuck at (1.2, -46.8), his own feet stop at the narrow ground. New faults go on from JB1-D12.
- Build 2's src was copied at 02:47: it has RD1's wire but NOT the mend of RD1-D7 in `mount-ride.ts` (02:48:39). RD1-D6 (no frames after "bridge" and "steps") is asked for on the RTX at 1920x1080: part `d6` of `jb1-own.mjs`, first in `asks`.
- 03:14: build 2 is made a SECOND time over itself (the first, b-de58e3e0f903, was never opened): a fresh src with HA1's mends (02:55), RD1-D7 (`mount-ride.ts`) and RD1's new wall way (its wire of 03:02: no walk by his own feet, the stick pushed toward the kite gets him on). Log `_scratch_review/jb1/build-2b.txt`.
- `_scratch_review/jb1/run-c.sh` (running): start check, then walk C first (the supervisor's new order), to `looks-b/whole-1920.txt`. After it: `asks` at 1920x1080 (d6 = RD1-D6), walk B at 844x390, `shots2` at both sizes (HA1's list is in it). No shot for DU1.
- To say of the walks: Enter presses refused after the seal; does pushing toward the kite get him on; are GT2-D4's lamps by the Gate gone; what each walk did not show.

## Joining into the checkout, one group at a time (25 December, from 12:30; claude-opus-5-6). Build 2 is superseded: never walked, does not start, not to be repaired
- Method: `_scratch_review/jb1/join-src` (fresh src, `src-before` beside it), wires there, tsc, then `_scratch_review/jb1/steps/land.sh <n>` (copies back only what changed, refuses if the checkout moved meanwhile, tsc of the checkout, plain build of `game-b`) and `steps/look.sh <n>` (`tools/probes/jb1-step.mjs`: film, first view, first word, five places, both sizes). For the next step copy src fresh and move the old one aside.
- **Step 2, the look group: all eight wires in** (tq1 tiers, lt1, tq1 cloud, fg1, pt1 --land, tq1 crown, gp1, tn1). 9 files (`steps/step-2-files.txt`), tsc 0 in copy and checkout, build b-164b18bc7320. Not committed by me. `tn1-wire.py`: its import now hangs on `import { PLAY_KINDS, PLAY_PROPS`.
- Seen at both sizes: film runs through, first word and lantern make their things, no page error. Stills `quality/jb1/step-2/`. Open, in the report: identical townspeople side by side in the first view; Zip all blue at the runnel (cause not found, `tools/probes/jb1-blue.mjs`); thin curved slivers at the gate's feet; the strip of cloth before the tree ends in a square dark cut.
- The green square top right of the stills is the game's pause button.
- Not looked at: Medium and Low (tq1 tiers), the loss and after, the way out, any frame time.
- **Step 3, the wall and the Gate (25 December, 12:47 to 13:05): all four wires in** (rd1 wall --land, lw1-split, gt2, or1; or1 fits over step 2's court-place.ts). 13 files (`_scratch_review/jb1/steps/step-3-files.txt`, `src/run/wall-way.ts` is new), tsc 0 in copy and checkout, build b-8c2edb9b03c0. `wall-ride.ts` kept its mended line 142. Not committed by me.
- Walked in one go each, no page error: 1920x1080 film to lab (walks to the kite), 844x390 scene to lab (`feel-frames.mjs --idle`: 48 s standing still after the kite waits, then walks). JB1-D11: he is no longer stuck, but nothing takes a player who stands still; he must walk to the kite. GT2-D6: the face is there after the ride. RD1-D6: no picture stood over 1.5 s from the seal to the lab on the RTX.
- `feel-frames.mjs` new: `--idle`, and with `--look` it says where no frame came for over 1.5 s. Stills `quality/jb1/step-3/`.
- Zip's blue is not only the tree's shade: his legs are as blue in full sun at the seal.
- Not looked at: `run=gate` by itself, Medium and Low, sound, a player who steers the ride for long, the moment his feet touch the ground.
- **Step 4, the morning and the Warden (25 December, 13:02 to 13:25): both scripts in** (jb1-mi1-ct1, af1-glue). 25 files (`_scratch_review/jb1/steps/step-4-files.txt`, none new), tsc 0 in copy and checkout, build b-cebe4cc385c0. Not committed by me. Outside the list: `tools/probes/feel-frames.mjs` has `--mira name|clock` (answers Mira as a player) and `--after s|w|none` (key held after the loss).
  - Played film to past the gap in one go at 1920x1080 (Mira called by name) and 844x390 (she came by the clock); two short runs of the loss alone. Stills: `quality/jb1/step-4/`.
  - Open: after the loss a step toward the lens puts it against the shell wall (1920: Zip see-through; 844: he left the picture for three stills). 844 after the film: control returned with the lens on the sea, away from the way out. The goose's big letters stand behind Mira while she reads. Mira stands in the runnel. Man of the glass flowers bends deep (1920x1080-31-mira-gives.jpg).
- **Step 5, the middle (25 December, 13:22 to 14:00): all nine wires in** (jn1-split, rd1 rides --land, pb1-split, jb1-mend, sy1-glue, in1, qi1, wl2, mw1-split). 20 files (`_scratch_review/jb1/steps/step-5-files.txt`, none new), tsc 0 after each wire and in the checkout, build b-d5750b9608a1. No mended text was in a wire's way. Not committed by me.
  - Probes: `jb1-mid.mjs` (new; `--only arrive,join,talk,gap,ride,land,down`), `jb1-kinds.mjs` (new; what a word is taken for, no window), `feel-frames.mjs` (`--gap <word>`, `--ridestart`, the last lock said on the tie).
  - Played: 1920x1080 film to the start of the ride, 844x390 the Warden to the start of the ride, each in one go. Stills `quality/jb1/step-5/`.
  - IN1-R1 confirmed by play for the last lock at 1920: night 1, dawn 1, dawn second in the list, "dawn" opened it on the first asking. The boards by the bells are gone.
  - Open: "chair" is taken for a flier (score 0) and hangs in the air; the wheel did not open for some 5 s at 1920 while a near shot had the camera; the dark's curtain ends in a straight upright edge against the water (844, the court after the loss); a step toward the lens after the loss loses Zip (844: seven stills); five waits of 1.9 to 3.9 s in the scene at 1920 beside a second window, none at 844 alone; at the gap `long kite` with hands off carries him over and then hangs at (4.04, -19.22) for good, 1.57 m from the goal where `ride-place.ts` line 112 wants under 1.5 (holding back sets him down in about 2 s; on the court a dragon left alone had not set him down after 50 s, cause not looked for).
- **Step 6, moving and Zip (25 December, 14:01 to 14:45): all four in** (jb1-glue jg1, hn1, zp1 with `src/zp1-tells.ts`, hp1) and the sign for F (JB1-D8, `tickSign` in `src/city/pieces-place.ts`). 18 files (`_scratch_review/jb1/steps/step-6-files.txt`; `src/zp1-tells.ts` is new), tsc 0 in copy and checkout. Builds: b-dfe0cc721efd (moving, talking, high place, tells), b-5c1cbc7595f9 (walk; with the others' work of 14:26), b-0cf6b57940c0 (the final sign). Not committed by me.
  - hn1 changed `main.ts`, `city/play.ts`, `city/inward-place.ts`, `city/wall-ride-try.ts`. `kit/say-line.ts` and `kit/hold-to-talk.ts` are untouched; `src/hands.ts` is live now and calls `listen()` through `hold-to-talk.ts`.
  - Sign for F: shut in, standing still 1.6 s with something to hold (a word, a picture, a moment), the chest ring breathes; on keys a painted F stands in it; touch and pad get the ring alone. 9 s once the wheel has been opened. Before the page is read he may have nothing, then no letter (F would only hum).
  - Probe: `tools/probes/jb1-move.mjs --only jump,edge,gap,sign,talk` (the microphone is denied before anything asks; "hearing" is a pretend recogniser). Stills `quality/jb1/step-6/`.
  - Open: no crouch before the jump; holding Tab is shown nowhere, and with the microphone refused or absent it only hums; from the high floor the stone's point hides Zip and part of the court when he looks back; at the gap he glides east for some 4 s before the wind brings him back; the high stone is still flat grey-shape art.

## 25 December, step 7: the saves (SV1), landed as d2bc5f6

- `python tools/probes/jb1-glue.py <copy>/src sv1`: SV1's wire without the swap at line 73 (UI1 had made that change). `src/lost-screen.ts` got SV1's two lines for UI1 by hand, `index.html` its tab name.
- Probe: `tools/probes/jb1-back.mjs --root <build>/out --out <folder> --size 844x390 --only court,shell,pool,seal,end`. Leaves the page, opens the title, presses Continue. Court and shell are played saves; the pool begins over the gap from a written save and a lock is really opened; seal and end are written saves.
- At 844x390 (b-e20699ad2868): the court, the shut shell (page unread and read), by the water and the pool with one lock open came back as they were.
- Fault JB1-S7a: a return after the seal or after the end woke him in the Gate's scene; the ride over the edge was lost. The ride is only built in `onSealOpen`, and the Gate's 9 s ran out behind the title. Mended in `src/run/resume.ts` (`$.later(.4, $.wallBuild)`); at 844x390 he now stands by the open seal (b-9dc4eb4e18a5).
- Fault JB1-S7b, made by that mend and found by reading: a return with his voice already back left `$.voiceAt` at -1, and `wall-way.ts` waits for it, so nothing would ever have gone out over the edge. `resume.ts` sets it now.
- Small, open: back in the shell he is far from the lens, half behind the flower bed, close to the baker; one step puts it right.

## 25 December, step 8: the whole walk, uncut

- `node tools/probes/feel-frames.mjs --look --keys --every 4000 --mira name --from film --to gate --root <build>/out --out <folder> --size 1920x1080`. `--keys`: E touches, a digit says an offered word, the mouse taps the wheel's picture; a still every 4 s; `long-stops.json` holds every picture stop over 1 s (`still: true`: one of our own stills was being taken).
- First walk, commit 03f8b7b (b-d27949f5b50f), 1920x1080: stopped at the end of Mira's part. His low kite took him on a ride of 37.6 s, and the probe's half word went to walking; mended in the probe (it waits out a ride and opens the line first). From the Warden to the lab in one go.
- Second walk, commit 453fa78 + `resume.ts` (b-45f0b0e64977): film to lab uncut at 1920x1080 (12 min of play) and at 844x390. Game times at 1920: court 63, Warden 226, free 301, shell open 352, across the gap 469, pool 491, seal 553, open 604, wave 638, Gate 683, lab 714.
- The five worst (stills `quality/jb1/step-8/`): JB1-W1 the unasked ride (169 to 206 s, first walk; RD1); JB1-W2 the Warden's entrance covered at 227 to 242 s: shot `low` has its lens inside ST1's `court-bed`; JB1-W3 heads in the shots of Mira's taking, 279 to 289 s; JB1-W4 Zip out of the picture after the loss with S held, 306 to 330 s (ST2, 5cbd79e says mended); JB1-W5 the lens behind the lodge's post and a bench as his kite waits, about 625 s.
- Held at the seal's first exchange: kite, leaf, star, long, bird, bright, tiny, lily, boat, reed, frog.
- Returns at 1920x1080 (b-45f0b0e64977): all five as left; after the seal and at the end his kite waits, comes and carries him (`waits` 44.6 and 41.7 s, `rides` 50.6 and 47.3 s): both `resume.ts` lines seen working. Stills `quality/jb1/step-7/`.
- 5cbd79e (b-2b8d55f98764), film onward, 1920x1080: JB1-W4 mended (Zip in the picture, S held). JB1-W1 again, 184 to 214 s. The walk stopped in the shut shell: the probe walked straight at ST1's planted bed, and he stands against it without sliding past; the probe goes round it now. `tools/probes/jb1-kite.mjs`: walks straight into the parked kite four times, then E, then Enter during the ride.
- `jb1-kite.mjs` on 5cbd79e: taken on the first pass; on 37f251d (b-687305be7275): four passes, never taken, E takes him, his line opens while he rides.
- Rehearsal, 37f251d, film to lab uncut with MU1's recorder (`mu1-record.mjs <copy> <out> --from film --to gate --mira name --keys --size 1920x1080`), no page error. `quality/jb1/rehearsal-37f251d/`: three parts under 9 MB, one file of 43 MB, stills every 3 s. Game times: Warden 221, free about 294, shell open 336, gap crossed 427, seal open 580, Gate 634, lab 667.
- `tools/probes/jb1-w.mjs` (37f251d, 1920x1080, `run=warden`): only W held from where he is left; at the thin place after about 3 s, not stopped.
- `feel-frames.mjs`: at the gap he waits for ground, then walks over it (`hop: false`), up to three tries, `OVER THE GAP AT` in the log.
- Tonight's copy: 84ae646 built (b-2e5891435bdd), its walk withdrawn at 19:36: the court goes black when the Gate's face is first drawn from it (ST2). Next: the commit the supervisor names; `_scratch_review/jb1/steps/tonight-build.sh <commit>`, `tonight-film.sh`, `filmout.py`, `tonight-skydive.sh`.

## 25 December, tonight's copy: 1484eae, b-1666945ae6d5

- Built from the commit alone (tsc 0, build 0). Film to lab uncut at 1920x1080 with MU1's recorder; no page error in the log. Game times: Warden 215, free 288, shell open 323, dark ended 389, door 416, gap crossed 432, pool solved 492, seal won 557, his line open 565, Gate 631, lab 662.
- `feel-frames.mjs` turns the lens back to the court twice before the door (`LOOKED BACK AT THE COURT`): lit both times (stills s-180 and s-199, `quality/jb1/tonight-1484eae/stills/`). Gap over on the first try at (2.6, -18.2).
- Sound of the recording: mean -23.0 dB, peak -5.0 dB, -19.4 LUFS (the rehearsal was -31.2 LUFS).
- `quality/jb1/tonight-1484eae/`: three parts under 9 MB, one file of 26.9 MB, 300 stills. Not listened to.
- Copied over `_scratch_review/skydive/game`; two files of the older build are left there (`characters/zip-hero.glb`, `.json`), nothing was removed.
- Ledger: W1225-07, -08 seen mended; -09 not settled; -10 still there (8.9 s).

## 25 December, the level to its end: a4d7ab4, b-750a1e285a40

- Built alone into `_scratch_review/jb1/game-c` (`steps/a4-build.sh`; tsc 0, build 0); `game-b` keeps b-1666945ae6d5.
- `feel-frames.mjs`: new last part `home` (`--to home`): logs each line of the last picture, then in the court says one new word (`--last <word>`, else watermelon), looks toward the Gate. `--thumb`: he is walked by a thumb on the stick (touch window); words are still typed, and he is not steered on the wave.
- 1920x1080, film to the court after the credits, uncut, no page error. Game times: Warden 220, words 298, shell open 339, dark ended 399, door 415, gap 424 (first try), pool 492, seal 557, ride 573, Gate 630, lab 661, name 678, credits 684 to 705, court 709, end 739. 844x390 from `run=wall` to the same end, no page error.
- Sound: mean -23.0 dB, peak -4.9 dB, -19.4 LUFS. Not listened to.
- `quality/jb1/tonight-a4d7ab4/`: six pieces under 4.4 MB, one file of 26 MB, `stills/` (337), `stills-844/`. The build is copied over `_scratch_review/skydive/game`; nothing answered on 8177.
- Found: W1225-JB1-01 (the Gate's face is gone from its isle after the credits), W1225-JB1-02. In the recording of the film older frames come back after newer ones (about 109.5 and 113 s of the video): recorder or game not settled.

## 25 December, 23:30: the seal's contest, rehearsed on 8c181eb, b-df6c2d9bd6d9

- Built alone into `_scratch_review/jb1/game-c` (`steps/c-build.sh <commit> <the one that stood there>`; tsc 0, build 0). a4d7ab4's copy moved to `old-c-a4d7ab4`; nothing deleted.
- `feel-frames.mjs`: `seal()` plays the contest when there is one (`--low`, `--high`, `--pull <word>`; kite, boat, kite), then the one closing exchange (door, open). New starts `--from pool` and `--from seal`.
- 1920x1080: pool to open seal in one page (`seal-reh3`), and from pf3=seal with the closing exchange won first time (`seal-reh4`). Runs 1 and 2 stopped in the pool: the script's walk over the bridge ran out of time.
- Seen: the high wave comes about 5 s after the first win and can sweep him while the player still watches (run 1); "red kite" after the seal gives the letters R E D and no kite while a kite stands (cause not found, not compared with a4d7ab4); the boat is very large near the lens; the low sheet had a straight cut edge in one still.
- Next: the whole walk on the commit the supervisor names.

## 26 December, 00:30: "red kite" after the seal, on the same build

- pf3=seal and pf3=inward leave the story at "play": his words do not all come back and no wall is built. That was why "red" fell as letters; not a fault. With `--from seal --query run=warden` the scene is waited out, he is set before the seal by hand, and everything is as in play.
- There "red kite" gives a red kite and the wall ride starts on it (`wa-redkite3`). Said the moment the line opens (`--quick`, `wa-redkite4`), the contest's park() draws it 13 m off through the opening, out of his close shot; the wall fetches it 6 s later and the ride starts.
- The contest's kite and boat fly through, come back in about 5 s and hang by him; the boat fills the top left while his thing waits over the edge. The ride does not start on them.
- `feel-frames.mjs`: `--after "<words>"|nothing`, `--watch`, `--quick`; the way is passed also where he runs past its last point (an uncut try stopped there; not run again since).

## 26 Dec, about 03:05: rehearsal on f7c7e7e (b-075ecebe51a4) (task JB1)
Model: claude-opus-5-6. Look runs only, no numbers. Evidence: quality/jb1/reh-f7c7e7e/ (0-overview.jpg first); raw in _scratch_review/jb1/reh-f7/.
- Title, both sizes: the world shows in its own glitches, in register across room and monitor; question readable; Continue names the place shown; black without bands; the kept picture changes only at the new run's first save. Open: a new player's first strong glitch (the eyes) has no world in it, at both sizes; at 844 the far city shows in colour for a moment after Continue.
- Seal, one take from run=warden + pf3=seal: passed; J1, J3 to J6 seen as mended, J2b not run again. Open: nothing on a waiting carrier says he can board. Letters: three tries at walking onto them, three losses.
- Morning at 844: AG1226-01 and -02 seen, -03 only in part; GW1225-02, -06, -08, -11 seen; -12 cannot be judged from a script. New: WASD types into the open line; the lens stands off him in the walk after Mira's part.
- Page errors: none from the game; 22 'setPointerCapture' errors come from jb1-arch.mjs's own made-up drags.
- Probes: jb1-title.mjs, jb1-arch.mjs (new); feel-frames.mjs: --letters <word>, --linger <s>, --then <word>.
- Next: the uncut walk, on the commit the supervisor names.

## 26 Dec, 06:22 to 08:20: the uncut walk on bfbe476 (b-43a60de5106c) (task JB1)
Model: claude-opus-5-6. Evidence: quality/jb1/walk-bfbe476/ (kept because it shows the fault, not for a visual review); raw in _scratch_review/jb1/walk215/.
- The 1920x1080 walk with sound ran title to stones in one take, 24 min 41 s, no page error, nowhere stuck but the gap after the credits. NOT CLEAN: W1226-JB1-15 (lens stuck close, 12 degrees on foot from the first landing to the end) and -16 (the film leaves 48, not 56). No Skydive copy made.
- JB1-15 repeated by itself at 844x390 on the Intel chip (jb1-lens-ride.mjs): 56 before, 45.7 and 25.5 during two landings with a close shot, 49.8 left for good after the third ride. An earlier run on 215d454 was left at 51.7 after its three rides: the fault is often mild.
- New, not in the ledger: after the credits he cannot walk back to the water. The ground ends 39 m short, at the gap; "bridge" said there comes down beside him in the court and does not lie over it. Met in two runs (one with an ordinary lens). His stones can only be reached from the water. Set at the edge by script, all the rest worked: the kite waits, "ride" carries him about 9 s and puts him back, the ride to the stone, a word on it, off, home.
- W, A, S, D at the morning's start walk him, also while his empty line is open (W1226-JB1-12 not met; not tried with letters already in the line).
- Three rides: off by E from 15.8 m, by a click on the mark, by the menu: he came down each time. The click was made while the mark was not showing.
- 844x390 with a thumb, film=0, Intel chip at Low (what the game does only): morning to the loss, and run=wall to the end: both played through, no page error. Not repeated on the RTX.
- Timing, RTX alone, 1920x1080 High: 28 ms from the film's last frame to the next, key down at 131 ms, he moves at 181 ms; his line opens at 4.1 s. One run; processor 28 % busy at the start, 53 % at the end.
- Probes: feel-frames.mjs (--title <s>, --whole, --cast <ms>, part `stones`, samples-*.json); new: jb1-film-end.mjs, jb1-lens-ride.mjs, jb1-lens-stuck.mjs, jb1-lens-trace.mjs, jb1-lens-diff.py. Sound: _scratch_review/jb1/steps/align215.py (the page's audio clock stands while the page loads; the sound must be laid by the page's own notes, not by one offset).
- Two mu1-record.mjs runs started together write their sound to one folder: start one at a time.

## 26 Dec, 08:05 to 09:05: lens traces BEFORE, bfbe476 (task JB1)
Model: claude-opus-5-6. RTX look runs. Traces and the full list: quality/jb1/lens-traces/before-bfbe476/ (fields-of-view.txt). Ten samples a second: game clock, phase, step, Mira's stage and shot, field of view, close-shot blend.
- film into the morning, Mira and her line (film/): film 62 to 30, then 48 from the hand-over on; Mira's close shot 48 down to 39 and back.
- first making (short/making; touch/ at 844x390): 56 without the film, 48 after the real film; the making's shot leaves the field alone.
- leap (short/leap): 56 throughout, four leaps, feet 1.19 m up each time.
- ride away from people (short/ride): 56, eases to 50 getting on, 50 flying, back to 55.9 about 3 s after he is off. The trace ends there because a townsperson's close shot began 3.0 s after he was off (four tries, one came in every time); so "3 s after landing" is only just covered.
- Warden to the shell (warden/): 56 stop, 24 stung, 60 dome, 38 take, 60 drain, 56 refuse, 34 between, 30 own, 58 look, 24 seen, 60 fall, 30 loss, 28 old, 54 after.
- arranging, gap, pool, seal, wall, Gate, lab, credits (warden/, one run on from the scene, not a separate run=wall): 56 on foot, two dips to 46 at game 140 and 151, 30 at the seal's opening, 46 to 65 on the wall, 46 at the Gate, then 46, 40, 32, 48, 34, 40, 36, 46, 40; 56 on foot after, dips to 46.
- run=gate (gate/): 56, 46, then the same row as above.
- The comparison (tools/probes/jb1-lens-diff.py <before> <after>): finds planted faults of 3.9 s over several steps and .8 s in one, stays silent on .2 s, and gives 0 differences between two separate runs of this build through Gate, lab and credits. NOT tried between two runs for the free play and the wall, where the times depend on the walk: a difference there must be looked at before it is called a fault.
- Next, on the commit the supervisor names: c-build.sh, then steps/lens-traces.sh after-<commit> a, then b (each in its own look hold), then the comparison, then the walk with W held at the hand-over.

## 26 Dec, 09:20 to 10:50: Continue into the quiet court (W1226-JB1-14); the last stretch's labels (W1226-ST4-01) (task JB1)
Model: claude-opus-5-6. RTX look runs (shared card: the lengths are rough). Pictures and rows: quality/jb1/continue-dark/. Build: commit 267ffc8 with src/film/lab-first.ts as in the working tree, b-d0e13776ef81; old: bfbe476. lab-first.ts was clean before I touched it.
- Cause measured: after Continue the gate holds about 100 new things, the three smoke parts among them.
- There are two ways to press it. Before the city is built: the gathering light stands over it, and on the RTX the smoke was there already in the old build (4 of 4). After the city is built: there was NO dark at all, so the reader's mend alone (a longer wait in the dark) would not have reached it; this is the case I had seen.
- Mend, all in lab-first.ts `lifted`: the wait after the saved game is put back also lasts while the gate holds something (1.5 s at most); a press on a standing city now gets the same light and dark, without the first wait for the city's slow frames.
- New build: smoke in the first frame the court shows in 8 of 8 (both presses, both sizes, two each). Old, late press: bare for about 0.5 s in 2 of 2 at 844; at 1920x1080 by chance (seen in the first run, not in the two of the second).
- feel-frames.mjs home(): labels 'the name and credits' and 'the court after' (not run yet).
- Probe: jb1-continue-dark.mjs. NOTE its first RTX run tested the smoke's layer wrongly (on High it is drawn on the late pass's layer); mended before the second.
- For the next walk: also AG1226-03 (back from the arch, the town gate's east wall): a still with his place and the lens's.
- game-c now holds this build; the next one: c-build.sh <commit> 267ffc8.

## 26 Dec, 11:00 to 14:40: CONTINUE-1 to -3; the uncut walk on 2293321 (b-ae9b8a204a83) (task JB1)
Model: claude-opus-5-6. Raw: _scratch_review/jb1/walk229/ (recording, sheets, stills once a second); stills and phone copy: quality/jb1/walk-2293321/.
- Walk: RTX, High, 1920x1080, timing hold, title to the ride home after the credits in one take, 21 min 10 s, rc 0. My fault: Mira was not named, she came and went by herself; a separate take (look slot) has her part: walk229/mira/.
- FOUND: near the town gate the picture runs at 3 to 4 frames a second (median 257 to 347 ms a frame, 5 stretches in the walk, again in the Mira take). Cause by probe (jb1-gate-cost.mjs): slenderAlong in main.ts (called by pickSlide, cameraUpdateInner) raycasts LeafL and LeafR of way-door by brute force, 27 to 36 times each a frame; they carry morph targets, and gatherSlender takes every mesh with the sight-dither material. gap-edge-tip the same, less. The four still pictures of 3.5 to 9.3 s are my own pose() on the railing, 30 such camera steps in one call: not a player's.
- CONTINUE-3 proven at 844x390, touch, Intel: old (502b437) walked 0 and 0 m; with the mend 7.04 and 3.54 m. CONTINUE-2 as before: dark 1.8 s, smoke 3 of 3. CONTINUE-1 taken out on purpose at 12:32: on the RTX the way back then stayed dark 4.5 to 6 s in all, a worse trade than about 1 s without smoke.
- Unlanded, mine: src/film/lab-first.ts (lifting), src/main.ts lines 5 and 1596. tsc 0.
- Probes: feel-frames.mjs (--first, --lose, Mira now before the railing), jb1-continue-dark.mjs (thumb taps Continue), jb1-gate-cost.mjs (new), jb1-reel.mjs (not used: the reel was dropped).
- game-c holds 2293321; old-c-continue holds the build with CONTINUE-2 and -3 (b-9b2624ebab7a).

## 26 Dec, 14:40 to 16:45: the town gate's frame rate; the uncut walk again on 0cdd48a (b-a7f7d5ef0b89) (task JB1)
Model: claude-opus-5-6.
- MEND (src/main.ts, slenderAlong; landed inside 41dac06): a morphing mesh is answered by a triangle tree of itself with its morph baked in (morphStand), baked again when an influence moves by over .15. 183,000 rays at 24 stands answered both ways: none lost or gained, no cover verdict changed; leaves 0 m off, the gap's tip .054 m at most. The half-open leaf was not proven.
- Camera ms a frame by probe (Intel, 844x390, Low), before to after: lens south 127.2 to 5.2, through the gate 80 to 94 to 2.7, rail east 26.3 to 2.1, rail west 117.1 to 1.5.
- Frames a second AFTER (RTX, High, 1920x1080, timing hold, 2293321 + the mend; processor 100 % busy, so gate against court only): court 18.1, gate 17.0 to 24.3. BEFORE is the first walk's 3 to 4, from a recording. The railing was not timed.
- Census of the camera's list: 46 meshes at Low (morning, warden, gate starts), 48 at High (morning only). Only LeafL, LeafR and the two gap-edge tips morph; none skinned.
- Probe: tools/probes/jb1-gate-lens.mjs (same, rays, time, look, smear). Sheets: quality/jb1/gate-lens/.
- WALK: RTX, High, 1920x1080, sound, LOOK SLOT (shared card: its slow stretches, some over 300 ms a frame, say nothing about the game). Title to the ride home in one take, rc 0, 26 min 50 s. Mira is called by name and answered (lamp, goose, bird); he gets down from the railing by hand; the ride comes after the railing.
- Files: _scratch_review/jb1/walk3/walk/walk-0cdd48a-1920-with-sound.webm (602 MB); quality/jb1/walk-0cdd48a/walk-0cdd48a-phone.mp4 (28.6 MB).
- feel-frames.mjs: longer Space holds for the 1.285 rail, off the railing by hand, Mira before the ride.

Seconds into each walk's file (first walk: 2293321; new walk: 0cdd48a):
| scene | first | new |
|---|---|---|
| title | 34.0 | 38.6 |
| START | 56.0 | 60.6 |
| play, W held | 137.1 | 153.4 |
| "dragon" taken (the child judges it next) | 155.7 | 172.2 |
| "a fierce dragon" | 174.2 | 192.1 |
| red kite / bigger / lantern / many | 186.4 / 194.6 / 202.1 / 208.8 | 205.7 / 212.2 / 217.8 / 223.0 |
| Mira's part, played | not played as a player would | about 233 to 455 |
| the arch and back | 218.2 | 455.5 |
| on to the railing | 261.2 | 521.2 |
| along it: walk E, leap E, walk W, leap W, leap E | 296.9, 306.9, 319.0, 332.6, 337.9 | 548.8, 552.5, 555.8, 563.5, 568.6 |
| off the railing | 340.7 (stuck to about 384) | 571.2 |
| the ride: off by E over the court | 395.6 | 602.7 |
| the ride: off by the menu | 426.7 | 655.9 |
| the Warden's scene | 514.5 | 667.9 |
| the shell | 577.0 | 777.5 |
| the words | 603.5 | 807.6 |
| the way | 745.4 | 964.7 |
| the pool | 764.1 | 987.0 |
| the seal (feather) | 815.2 (826.3) | 1044.3 (1068.9) |
| the wall ride | 903.8 | 1163.5 |
| the Gate | 960.2 | 1246.4 |
| the credits and home | 1006.1 | 1311.0 |
| the stones | 1074.4 | 1402.8 |
| RIDE said / on the water / on the stone | 1134.8 / 1152.5 / 1171.6 | 1464.9 / 1482.7 / 1504.4 |
| leaps on the stone | 1183.1, 1197.7, 1210.9 | 1516.0, 1531.7, 1544.0 |

## 26 Dec, 16:40 to 17:00: LOOK-1, the smear beside him on the railing (task JB1)
- It is the town gate (src/city/way-door.ts), not the garden arch: with the gate hidden it is gone, with garden-arch hidden nothing changes (same lens as the walk's, he at 4.1, 1.29, -11.86). So src/court-garden.ts:25 has no part in it.
- Tried on the gate's live materials, he on the 1.285 bar, both sizes: side [.25, .4] and [.5, .65] in place of [.25, .8]. [.25, .4], looking along the bar at 1920: crisp and nearly whole, clearly better. View turned a little: the stone's hollow inside stands open, larger than before. At 844 no clear gain. [.5, .65]: hollow in every east view.
- No source changed. Proposed: a camera row, the lens steps aside or higher when he stands on the bar with the gate between. Not tried.
- Stills: quality/jb1/gate-lens/look1-*.jpg. Probe: jb1-gate-lens.mjs smear, RAIL_UP=1.

## 26 Dec, 17:00 on: one clean timing prepared; LOOK-1 as a camera row (task JB1)
**One command** (not run for numbers yet; the timing hold, nothing else open), from experiments/bellweather-arcade in Git Bash, `<build>` a built copy:
`TEMP=E:/Projects/VibeLearn/_scratch_review/jb1/tmp TMP=E:/Projects/VibeLearn/_scratch_review/jb1/tmp VL_ORIGIN=http://gpu.localhost VL_GPU=1 VL_QUALITY=high node tools/lock.mjs timing jb1 -- node tools/probes/jb1-quiet-timing.mjs <build>/out`
- Output quality/jb1/quiet-timing/<time>/table.md and .json, and a processor profile for each event. The table is written after every row, so it may be stopped early. A third argument after <out> picks parts: court,taps,shell,pool,wall,stones. A part over 9 minutes ends the run and gives the hold back (jb1-gate-lens.mjs too).
- Rows: the open court; three taps to walk (G-COST-1, `tapGround`); the town gate standing twice and turning; the railing standing and turning; the shell's thin place standing and a bell said there (G-COST-2, `clearLine`, `lookRound`, `drawIn`); the pool's rim standing and turning; a ride start (G-COST-5, `fitThing`, `thingShape`) and the wall ride's first 10 s; a water stone standing and turning. For the COST rows the note gives the named function's longest single run in ms, from the profile (sampled every .5 ms), beside the longest frame.
- Anything but a timing hold writes "withheld" for every number.

**LOOK-1, src/main.ts** (`BAR_VIEW`, `barView`, three uses in the follow lens; about 8 lines, all marked): while he stands on a bar, three lines are cast on each hand of him to where the lens would stand with its shoulder there; the shoulder and the slide (up to 1.2 m) go together to the hand with less in the way. Nothing near: the old rules, and its slide is given back. On the ground nothing changes. `__vlDebug.camState.bar` shows side, blocked right, blocked left.
- Seen on the RTX at High, both sizes, HEAD 875f527 with this main.js in place: he beside the gate and further on, five bearings, and the view turned by the mouse and back (1920). Before: the gate half dissolved beside him or its hollow open. After: the gate whole beside him, he clear of it. Sheets quality/jb1/look1/. A little of the leaf nearest him still thins at 1920.
- First tries that failed: lines at his head's height passed over the leaf; lines parallel to the view missed what the shoulder's own step then ran into; the slide stayed at 1.2 m after the gate was behind him.
- **Where else the same kind (a thing between the lens and him on the ground).** A made house, G-GIVEWAY-7: SEEN, logic lane (what stands in front, not how it looks), HEAD 875f527: with a "house" (at -2.1, 1.2; he 1.2 m behind it) and with a "huge house" he is not in the picture at all. The lens does nothing about made things: they are not among its solids, its thin things or its people (src/main.ts), and src/city/play.ts tickLow passes over what is wider than 2 m. Picture quality/jb1/look1/house-hides-him-logic-844.jpg. By reading only: the garden arch (passes within its `near`), the stone passage's piers and a stall's roof all thin on the line to him, so there the half-dissolved strip can still come on the ground; the new rule is for a bar only, because on the ground it would swing the lens at every post.
- He walks off the bar's east end with W held: the wind takes him to 10.5, -2.2 and sets him back on the bar at 9.04 within about 2 s, each time. Not stuck. While he is that low he is under the picture's bottom edge.
- **Proof of the timing's stands** (logic lane, 844x390, Low, build b-9e81981d97d1): logs _scratch_review/jb1/qt2.log (shell, pool), qt3.log (court, wall, stones), qt5.log (taps). The way to the stones needs the wall ride first: from the Gate's own start nothing waits over the water.
- The line after the resize handler in src/main.ts (`import('./city/zip-notices')…__vlDebug={…`): its ZP1 part has landed. What is still unlanded there is ST1's test hook `ownLens,handOver,/* (task ST1) */` and now my `bar:[…]` in camState, in one hunk.
- The slide's giving back (`barSlid`) was added after the 844 look; it was seen at 1920 only. Its last build under it is 875f527, not the evening's landings.
