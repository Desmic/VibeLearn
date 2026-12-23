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

**Items 2 to 13 and the inbox** (23 December). Builds: b-658883c60b16 (runs f2, f2way, f2med), then the build named at the end of this section.
- R10, R17: `close-in.ts` `spare`, `hold`: a lens is taken only if both stand whole in its picture and neither in front of the other; else both from the side; else it does not come in. `court-scene.ts` `stageSide`: the staged side only if it holds them too. `node --no-warnings tools/probes/cm2-both.mjs` (no browser): 336 stops round somebody, both sizes, open and with a wall: none cut, none refused.
- R16: from the side, toward where they look (`flat`, w .45 or .9; a side that shows no face costs more).
- Seen in f2 and mended: at rest in the planter talk the place jumped (844: 36 degrees in one frame at t 36.3, back at 36.8; 1920 the same at 31.2). It followed the way they face, and they turn as they talk. `faced`: taken once, as the place is chosen.
- R5, R12, R15: `occluders.ts` (PERSON.past/most/wait/making; `settle` once as a move begins, then only somebody closer than .7 m). Seen in f2: `settle` also took away people in view who are outside the picture the move ends in (seven at 1920, t 18.7). They are left as they are now.
- R4: `main.ts` `crowdUp`. R8: `roomPin`. R14: `lens-glide.ts`, the limit holds for the picture's own turn too (`tools/probes/cm2-rate.mjs`: 183 to 89 deg/s, limit 85).
- R11, D1222-10, D1: the crook in the film's hand-over and in the first making was one thing, the bench's lamp in `facade.ts`: moved a metre along the bench, its arm the other way.
- D2, BP1-R17: the pier is `oa-arcade-walls` (way-dress.ts, WL1's). Not thinned (a wider reach would hole the roof). `main.ts` `pastPier`: when he stands still the lens comes in past it.
- TS4-R11, AS1-R14: `court-scene.ts` `plain`: no soft focus while the wheel is open and for 5 s after something is made.
- TS4-R14: `main.ts` `seeSpeaker`; it needs QM2's line.
- R9: CM1-D5 is held by numbers on the pool island, not on the whole walk.
- PL1-D5: at 844 and 1920 (f2way) the boxes by the pool stand at the edge or behind him; the ride that hid him was not repeated. IN1's brief has the row.
- Lines for others: `_scratch_review/cm2/for-QM1.txt` (1, 2 for QM1; 3 for QM2).
- The gardener's talk (f2way, both sizes, t 110) had him exactly in front of the gardener. `spare` now refuses that. The rider's talk (f2) showed the rider's back: the side costs more now when it shows no face.
- The closed door at 844 (f2way, t 148): `pastPier` did not act, since the pier stood in the middle of the right half; it asks at four angles now. At 1920 it came in to 3.1 m and the pier was a strip at the edge (t 145).
- The shell at 844 from eight places (b-74ea7ae210d7, `quality/cm2/r3-shell-844-b-74ea7ae210d7.jpg`): the pillar at place 7 takes about a tenth of the width (TS2-D2: a third). The dome's edge line still shows where the lens stands outside the dome (places 4, 5): TS2-D3 stays open. The 1920 run was too slow to reach the shell: no evidence.
- The board's first making: `_scratch_review/cm2/onemove.py` lays the lines on play.ts. Built only in my copy (b-04ecd0f93e5a, by `_scratch_review/cm2/build-try.sh`); play.ts in the repo is untouched.
- QM1-D3: by the still and the code, not by a ray: the lens stands past the well, under the gate's arch, and sees the back of the hanging board "All roads lead toward Bellweather"; the older shot's `range` has no limit.
- Seen, not mine: a thick white mist over the round flower planter hides people behind it (f2, 1920 t 72 to 80, 844 t 80).
- Not measured: feet at (1.5,-29) and (3,-3.5): the run asked before the ground had loaded, all rays empty.
### 24 December, 00:00 to 00:50 (model: Claude Opus 5.6)
**Judged: f3-844, f3-1920, f3way-844** (b-04ecd0f93e5a, body v4). `f4dragon-1920` ended 01:16, rc 0: QM1-D3 is gone at 1920, no dark panel; dragon, Zip and the people all in the picture (`quality/cm2/r4-dragon-1920-b-04ecd0f93e5a.jpg`). At 844 not run. Nothing of CM2 waits now; game-a may be built over.
- The first making as one move (needs `onemove.py`): at 844 the lens stands still from t 8 to 28 through the whole making; at 1920 it makes one move (13 deg, 1.4 m, t 13.9 to 15), holds, and goes back as he walks. Nobody taken out of the picture in either. `quality/cm2/r4-hand-making-talks-{844,1920}-b-04ecd0f93e5a.jpg`.
- The rider and the gardener show their faces, neither hidden behind Zip.

**Found in these runs, mended after them. In sums or by the code only: NOT yet seen on the running game.**
- CM2-D4: at the closed door the lens went in and out (3.0 to 4.3 m, every 1.2 s) for as long as he stood there. My own `pastPier`: the pier thins for the lens and was then not found. `main.ts`: the answer is kept until he moves or turns the view, and asked again from the nearer place, since a pier is deeper than its face. `quality/cm2/r4-fault-door-lens-saws-844-...jpg`.
- CM2-D5: talk by the flower bed, 1920 t 37 to 42: the lens went 207 degrees round him, all through the talk (the short way was shut). `close-in.ts` `MOST_TURN`: no place more than 120 degrees round is taken; with none left it does not come in. `r4-fault-talk-goes-round-1920-...jpg`.
- CM2-D6: the lens rose and fell .4 m with the rider's bowing head. `calm`: their head at rest, following slowly. `court-scene.ts` takes the same head.
- CM2-D7: for one to six frames the lens leapt 1.7 to 2.6 m, 26 to 55 degrees, and back (1920 t 24.4, 25.0; 844 t 65.1). The bow tipped "he stands behind them" over. Latched now as the way is chosen.
- `node --no-warnings tools/probes/cm2-both.mjs`, last line, a nodding, swaying head: without D6 and D7 the lens moves .32 m up and down and leaps 2.52 m in a frame; with them .06 and .08.
- The mist by the south bench: `garden-breath-mist`, the breath bed at (-4.6, 9.05), `kit/half-garden.ts`: 46 puffs up to 2.5 m across, seven or eight deep. Half as wide, half as strong, .8 m high in place of 1.4.

**LW1's ride.** LW1 mended it in LW1's own files (its notes, "For CM2"); I add nothing. Its question: my 85 deg/s limit lives in `kit/lens-glide.ts` and holds only for a hand-over between two pictures. The ride's shot may turn at 173 deg/s over the crest. For whoever wires it: the ride's first picture should cut or be handed over before the climb, never during it.
**GT2's last picture** (0.4 m higher, 0.6 m further back): fights none of my rules. They act on the walk, the talks and the hand-over, not on a scene's own shot.

**Shots for the joined run** (JB1; both sizes)
1. `cm2-walk.mjs <size> j1 --from hand --to walk --say "a red kite" --after 9 --gap .3 --stills hand,walk --path "-1.5:4.2:2,-3.2:5.6:7,3.0:3.0:2,3.63:3.32:7,4.1:4.6:7,-1.0:6.4:1,-3.0:6.2:7,-2.5:9.0:4"`, then `cm2-talks.py`. Wanted: every talk arrives and rests, no wide swing, no leap; the last stop shows the people behind the breath bed through the mist.
2. `cm2-walk.mjs <size> j2 --from scene --to words --gap .6 --stills words`. Wanted: standing at the closed door the lens comes in once, past the pier, and stays.
