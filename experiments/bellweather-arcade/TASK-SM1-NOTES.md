Model: Claude Opus 5.6 (claude-opus-5-6)

# Task SM1 notes: loose ends in the picture
Brief docs/briefs/task-SM1.md. Started 23 Dec 2026. No git changes. Scratch `_scratch_review/sm1/`, evidence `quality/sm1/`.
- Build: `bash tools/probes/sm1-build.sh <label> [base]` (base: only the files in $SM1_FILES come from the tree). b0 = before.
- Queue: `bash _scratch_review/sm1/q0.sh <label> "<pool scene play title>"` (both sizes, look runs) -> `quality/sm1/<place>-<label>-<844|1920>`.
## Written (s1; not yet seen)
- seal-place.ts: ink never under .7, words in the disc's upper half; the seal's own lines written in ink on its face (`write`), hud-world.ts skips lettering them.
- inward-place.ts: a hanging line keeps clear of the whole arc of ribbon words (row 2).
- first-run.ts: Mira stands against a soft light to the cut; no front glow. style.css: title scaled by --u over 500 px height. index.html caret = lab-first.ts.
- occluders.ts: a person is whole or gone (never a sixth).
- s1 seen (pool 844, title all sizes): seal writes its lines on its face, words dark at once; title at 1920 fills the height; hanging lines clear of the arc. SB1-D5: the bands are the title's own design (title.ts:121), left.
- The "pale column" at 844 right edge is a garden planter (garden-stone/leaf, 1 m from the lens) half-dithered: canopy.ts near band now 1.2-1.5 m. Left: actor friendB. s2 has that, pearls under the ink, gather glint small.
- s2 (`b-5b431501d5df`) scene 844 seen: Mira a clear figure to 53.42 s. s3 (`b-58effa7fbde8`): cut-off heads rule (occluders), court air lights off in Mira's near shot, the arch's warm panel fades to nothing (way-dress). Queue q3.sh.
- Pink bar in the last picture of the scene (56.6 s, both sizes, was there before): the "ribbon" wonder of `src/city/play.ts` ~991, flat unlit; LN1's file, not touched -> SM1-D1.
- Disk E nearly full (supervisor, 23 Dec): no new build copies. Labels: b0 before, s1 first, s2 second, s3 newest; any rebuild goes over `game-s3` in place.
- game-s3 rebuilt in place with the making's heads rule (reaches the directed shots in the play)
- LN1-D3/TS3-D5 real cause: a real person's body arrives after the fader was collected (mats 0), so they never faded. occluders.ts: late bodies taken in while loading, later ones switched whole; nobody goes in the Warden's scene. Vine flowers shrink near the lens (CM1-D1). game-s3 rebuilt in place with this.
- final game-s3 (in place): seal's line never comes back as a bubble; fisher and sleeper exempt from the people rule.

## End state, 23 Dec
- Final build `_scratch_review/sm1/game-s3` (`b-794a8050caf1`, rebuilt in place). Labels: b0 before, s1/s2 on the way. Sheets: `quality/sm1/sheet-*.jpg`.
- Left as it is: SB1-D5 (the bands are the title's own glitch, title.ts:121); MR1-D4 (lids and the baker's smile are painted in the models' textures: needs new textures, not code).
- Not watched: the walk past the thin place (TS3-D5) and the moving walk through the arch (CM1-D1) on the final build; both mended at the cause.

### Defects found
| id | build, time, size | what | still | status |
|---|---|---|---|---|
| SM1-D1 | every build; Warden's scene 56.3-57 s, both sizes | a flat pink band hangs across the court in the last picture: the play's `ribbon` wonder (`src/city/play.ts` ~991), unlit | quality/sm1/sheet-scene-1920-after.jpg (56.60) | open, LN1's file |
| SM1-D2 | b-7b2dc09821a9; after the first making with `film=0`, 11.9 s, 1920 | the flower arch's post stands by the lens and fills the picture's right sixth | quality/sm1/make-s3-1920/s-03-make2-t11.9-f403.png | open |
| SM1-D3 | every build before b-e5f33aacc1ef | real people whose file arrived after the fader's scan held no materials and never faded | quality/sm1/sheet-first-making-1920-before.jpg | mended |
| SM1-D4 | b-7b2dc09821a9; seal, 34.8-38.6 s, 1920 | (mine) the seal's line came up as a bubble by him when the next exchange began while it spoke | quality/sm1/sheet-seal-1920-after.jpg | mended, see the final run |
| SM1-D5 | b-e5f33aacc1ef; pool, 100.3 s, 844 | (mine) the fisher went for standing over him and left the rod in the air | quality/sm1/sheet-pool-844-after.jpg | mended, see the final run |
- Final runs watched (pool 844, seal 1920, b-794a8050caf1): no bubble from the seal, fisher and sleeper stay. SM1 done; nothing running.
