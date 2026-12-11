# Task P1-Z notes: Zip's new home form (bible v15, head fins option 3)

Brief: `/tmp/claude-0/briefs/task-P1Z.md`. Worktree `/tmp/claude-0/wt-p1z` (branch `p1z`, off main 0bf4b9a), scratch
`/tmp/claude-0/P1Z`. Measuring script: `/tmp/claude-0/P1Z/tools/zipshots.mjs` (run by `job-shots.sh <build> <out>` under
`withlock.sh`), sheets by `/tmp/claude-0/P1Z/tools/compose.py`.

## Done
- Read the brief, ENV4, the bible (sections 2, 4, 6), the look sheet, review A's Zip lines, the concept sheet (option 3
  cropped: `/tmp/claude-0/P1Z/opt3-crop.png`), zip-rig.ts, zip.ts, face-rig.ts, nanite-skin.ts, nanite-swarm.ts, and
  Zip's uses in main.ts, guide.ts, story.ts and flowcheck.mjs.
- Built the before (`/tmp/claude-0/P1Z/build-before`, main 0bf4b9a).

- Before run (`/tmp/claude-0/P1Z/ev/before`, 0bf4b9a, software GL, High): Zip alone 6 draws (5 skinned meshes + the
  motes' Points), 84,676 triangles, 6 materials (all Lambert after lambertize, + the motes' shader); 1.99 m tall with
  ears (head top ~1.75 m): as tall as the townsfolk (1.93-2.01 m with hats). Scene: hero-vista 141 draws / 412,977 tris.
- New body in `src/zip-rig.ts` (v15, option 3 fins), first pass: 5 skinned meshes kept (pearl, graphite, face glass,
  light, cloth); root scaled 0.625 so the 1.75-unit skeleton and every clip draw him at 1.05 m; parts written in design
  metres. A Node dump (`tools/rigdump.mjs` + `preview.py`, flat-shaded ortho) for proportion passes without a browser.
- `src/kit/nanite-skin.ts`: an `iris` option (a faint thin-film sheen at the edges; survives lambertize).

- t2 (browser): eyes back (the strips' facing test read a degenerate vertex), the face glass no longer navy (Standard,
  not Physical: lambertize added a sky sheen; then the game's hero fill lit a white base grey: the base is the reflection
  colour and vertex colours scale it to #05080F), the rim's teal line outside the lip, 1.048 m in idle.
- t3: the bell's flare moved to its bottom 9 cm (a bell, not an A-line dress), scarf tail off the back, fins 17 cm,
  neck glow narrower. Commit ee997bc (first pass + engine-holo hooks). `npm run -s check` 18/18.
- Flow tests on build t3 queued (`job-flow.sh`, both sizes, as the supervisor's); t3 shots queued.
- After t3: head 3 cm over the crown (was 2.6), a capsule a little wider than tall; scarf weft grid (1 cm tile).

- (11 Dec, after a session restart) audited: nothing running, tsc clean; committed 04e69c6 (head gap, weft), merged
  main 2dcf097 (8c73bab; engine-holo hooks merged cleanly).
- Supervisor's art review of t2 (child in an A-line dress, monitor face, cat-ear fins, blown-out white from behind, too
  small on screen): t5-t7 rework, commit edc7e4e: handbell torso (domed crown, convex, widest at the hips, crisp lip,
  open lit mouth), optional bellbrass lip ring (?zipbrass=0 off), teardrop legs (30% of his height) and drop arms,
  flush wide face plate, swept fins, Standard (not Physical) shell with less glow and no hero fill (main.ts hook), root
  0.705 (1.05 m idle), follow camera from ZIP_FORM (pivot, base height; start zoom 3.4, wheel minimum 2.4) in main.ts.
- Found and fixed: the signal core's unit-size sphere pushed his box 15 cm under his feet (main.ts stands him by it).
- Before, same final script (before4): Zip's screen share at the follow camera's start zoom 0.307 (1280x720) and
  0.22 (390x844); t5 (zoom 4.3): 0.224 / 0.169: so zoom 3.4 in t7.

- t8 (ba424db merged): flow default 386/2 (thought bubble in the middle third; the skiff's "sink" Tap), 844 379/6
  (callouts queued: loud.ts's clear-of-Zip box still 1.55 m tall). Fixed with two hooks: guide.ts head() scales Zip's
  anchors by ZIP_FORM.headTop/1.75; loud.ts zipRect uses ZIP_FORM.headTop (commit e84c3f5). Skiff segment 56/0.
- Merged main 57bbd1a (67c0869; guide.ts and loud.ts merged cleanly, hooks on top). Build t11.
- Final (t11 = 67c0869): `npm run -s check` 18/18; flow default 393/0, 844x390 --reading 393/0.
- Shots after ba424db: the isolated (layer 7) turnaround draw came out blank in all but one view (not found why); the
  turnaround is now taken through the game's own chain with __arcade.frame (in the court), the 40 px strip from the
  Node ortho dump of the idle pose (`tools/preview.py`).
- Known short of the bar: the porthole ring sits half sunk in the dome (reads as a small arc); the brass lip ring is
  hard to see at play distance; fins small at 40 px; the bell's lit mouth shows only from below the rim.

## Next
- Final report to the supervisor.

## Measurements
| build | Zip draws | Zip tris | materials | height | hero-vista draws / tris |
| --- | --- | --- | --- | --- | --- |
| before (0bf4b9a) | 6 | 84,676 | 6 | 1.99 m (with ears) | 141 / 412,977 |
| t1 | 6 | 11,858 | 6 | 1.006 m (idle) | 141 / 340,159 |

## Commits
| t11 final (67c0869) | 6 | 10,002 (Low 4,578) | 6 | 1.047 m (idle) | follow start zoom: share 0.28 (1280), 0.21 (390); before 0.307 / 0.22 |

## Commits
ee997bc first pass; 04e69c6 head gap, weft; 8c73bab merge 2dcf097; edc7e4e art-review rework + main.ts camera/hero-fill
hooks; 17b1115 merge ba424db; e84c3f5 guide.ts/loud.ts hooks; 67c0869 merge 57bbd1a; (this) notes.


## P1-Z2 (supervisor's colour and identity pass, 11 Dec)
- Merged main 1b75b2c (a612540). Commits: 2b? see git log: body pass (chest ring proud and skinned with the bell, painted
  warm pearl in vertex colours, kit specularBand on the shell, hands and the feet's last third of teal light, a 1.2 cm
  bellbrass rim under the teal seam, a chunkier knit scarf twice round with a tail to the hip, 18 cm creased fins with
  a bigger root glow, soles held on the ground by lifting the hips to the lower sole), story.ts ZIP_FORM hooks (f0fd171).
- Brass decided "with" (z2 vs z2nb, eye-level 3/4 on a clear patch): a warm edge, but thin at play distance.
- Shots on a clear patch (-1, 3) at 1280x720 and 844x390 (`/tmp/claude-0/P1Z/ev/z2`, `z2nb`); idle height 1.054 m,
  feet on the ground in idle, walk and jog (Node dump). Zip alone 6 draws, 10,554 tris (Low 4,782).
- Build z2 (f0fd171): check 18/18; flow default 393/0, 844x390 --reading 393/0.

## P1-Z3 (supervisor's exact pass, 11 Dec)
- Merged main 7c4b59b (99cff2e). Commits: 1b? (first ramp try, superseded), f6341be ?zip=old, 8083392 limbs in the shell's
  own material by vertex alpha + shade glow + ring on the hips, 8ce02e9 softer sun on his shell.
- On-screen samples (software GL, 1280, clear patch; `tools/sample.py`): z2 -> z3g. Shade front #929AA1 -> #B39BA1
  (target #B79AA8); shade hem #849B9E -> #A4878E; lit back #FFD494 -> #F3D0AD (target #EBD9C3); lit hem (back) -> #F0C7A2
  (target #DDAF9C).
- Brass: 2 cm lip and a shoulder band; at the follow camera's start zoom at 844x390 (Zip ~109 px tall, 1 px ~ 1 cm) the
  lip is a faint warm line, the shoulder band not visible.
- Build z3g (8ce02e9): check 18/18; flow default 393/0, 844x390 --reading 393/0. Zip alone 6 draws, 11,402 tris.
