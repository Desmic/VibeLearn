Model: Claude Opus 5.6 (claude-opus-5-6)

# Task CM2 notes: nothing in the way, no lurch
Brief docs/briefs/task-CM2.md. Started 23 Dec 2026, no git changes. One build copy `_scratch_review/cm2/game-a` (node_modules, public are JUNCTIONS), `bash tools/probes/cm2-build.sh`. Evidence `quality/cm2/`.

## Log
- Probe `tools/probes/cm2-walk.mjs` (route or own path; people events in people.txt). Raw runs in `_scratch_review/cm2/runs`. b0 = the tree before any change (b-bccc82a5c544).
- b0 seen: play start with film=0, 1920: a trunk of the garden arch 1.37 m from the lens fills the right sixth (SM1-D2 cause). b0hand 844: arch at the edge at 3.8 s only; no pole near.
- b0 people log: people BESIDE/behind the lens were switched off (their outline test is endless there) and came back in view; the cut-off-head rule took whole people away 3 to 4 m off in the walk.
### Written (unseen until noted)
- close-in.ts, court-scene.ts, main.ts: a talk's lens takes the side with the least turn; gentler hand-over; the talk's view becomes the player's view (viewFromShot).
- half-garden.ts, court-garden.ts: arches are their own mesh, clear the lens from 2.2 m. city.ts: pool rim levelled .6 m wider (CM1-D5).
- occluders.ts: `beside`, and the cut-off-head rule in directed shots only. lens-focus.ts, court-scene.ts: he stays sharp beside them (D1222-24).
- play.ts clearOf, first-run.ts commitNear, first-words-run.ts near.both: what he said stays / stands in the near shot (D1222-36, -05).
- lens-glide.ts (CR3b-01): reproduced by calculation with `tools/probes/cm2-glide.mjs` (130 deg in one frame, 320 deg in all), after: 3 deg, 40 deg. main.ts `passedThin` (CR3b-05).
- Astra's part C: play.ts first making: the lens comes in beside him on the side it stands on and holds face and made thing together (`closeOnBoth`), at both sizes, moves with a cap on the turn; the letters' shot goes in and out by a move, not cuts. first-run.ts: no passer-by's talk takes the lens for 9 s after the scene. first-words-run.ts: hand-over 3.4 s (2.6), higher.
- main.ts: a shot that eased in leaves the player the way it looks (the pool's leans swung back after every word). `widerSide`: the shoulder opens to the roomier side, piers and poles that thin out counted. play.ts `tickLow`: a made thing on the ground right by the lens before him draws in.
- Build with all of it: b-70cc54c7d2bf. From 04:27 the runs c1make-1920, c1-844, c1hand-844, i1-844 (Intel) wait in the queue.
### Seen and changed after b-70cc54c7d2bf (23 Dec, 05:00 to 07:00)
- Taken back: "the talk's view becomes the player's view". It left the player walking sideways, and the way was seen through the arcade's side wall (c1-844). Only the pool's and seal's leans keep their view now.
- First making: `closeOnBoth` no longer picks a second side (at 1920 his back and a crook stood in the shot); it goes in along its own line. `barred` marks sides with something standing across.
- lens-glide.ts: the turn speed cap did nothing when the end was placed a frame late; reckoned again while the move begins. A step no longer lifts it 2.5 times over (1.4).
- Talks: he stays whole in the picture (`half`); a talk's lens keeps clear of loose things (`barsLens`: d2-1920 t 119-124 looked through the old bell's roof at the gardener's).
- First word aloud (D1222-05): the shot is up before he speaks, so what flies comes to be in its open side (`intoNear`) and goes to its place after.
- CM1-D5 by numbers (cm2-ground, b-737dee2c4d56): ground over his soles at most -.007 m (was .151); lowest -.196 (was -.161).
- Runs seen: c1make-1920, c1-844, c1hand-844, i1-844, d2make-844/1920, d2-1920, near-844/1920 (b-737dee2c4d56 or older). Waiting on b-48ccffc91e71: d4make-844/1920, d4-844, nearB-844/1920.
### 23 Dec, 07:20 to 10:00
- d4 runs (b-48ccffc91e71): the way at 844 is seen from behind him again; the gardener's talk at both sizes clears the old bell. nearB/nearC: the kite comes to be beside him in the first word's close shot at both sizes (quality/cm2/first-word-*.jpg).
- d5make (b-6487d49a22c6): 844 good (making-844.jpg). 1920: a lamp's crook stood across the picture, close to the lens, t 4.8 to 9.9 (making-1920.jpg): on neither one's line, so `barred` did not see it. Now the space between the two is looked through too, and the push-in is not taken past such a thing. Build b-70a15708bba4. Logic check `tools/probes/cm2-what.mjs`, look `d6make-1920`.
- Left as it is: at the closed door at 1920 a pier of the gallery holds about a fifth of the right side (door-1920-t149.jpg); the other side would lose the wall of water.
- Not met: D1222-37. No line is asked for in the near shot in my four runs, so no caption could show, at either size.
- d6make-1920 (b-70a15708bba4): the crook is out of the picture (making-1920.jpg). One run, and the kite stood elsewhere than in d5make; cm2-what.mjs, which asks whether the choice sees the crook, never got the logic slot and was withdrawn. tsc clean at 10:36. Raw stills deleted; rows and timelines kept in _scratch_review/cm2/runs. Reported 23 Dec.

## Follow-up round, 23 December (model: Claude Opus 5.6)

**Item 1, CM2-R1, done** (build b-ee53862123d5). `src/kit/close-in.ts:95`: `k` rests at 1, so `closeInBlend` begins the move in once.
- Kit alone (`node --no-warnings tools/probes/cm2-rest.mjs`, no browser): the old line began the move 189 times in 12 s and never arrived from 70, 95, 130 or 160 degrees (0.9 to 5 m short); the new one begins once and arrives and rests from all five turns.
- In the game (RTX look runs, `tools/probes/cm2-talks.py <run dir>` reads the rows): every talk he stayed for arrived within 5 cm and rested. By the planter 91 deg (844) and 99 (1920); by the flower bed 128 and 130. Stills: `quality/cm2/r1-talks-844-b-ee53862123d5.jpg`, `quality/cm2/r1-talks-1920-b-ee53862123d5.jpg`.
- Still there, seen in the same stills: he is cut by the right edge in the planter talk at 1920 (R17, item 12); the white-haired rider is seen from behind at both sizes (R16, item 9); between two stops by the planter at 844 (t 22.7) the lens is low and he is not in the picture (R8, item 10).
