Model: Claude Opus 5.6 (claude-opus-5-6)

# Task CM1 notes: the lens never snaps, and he stands on the ground
Brief docs/briefs/task-CM1.md. 22 Dec 2026, Desmic's PC. Scratch `_scratch_review/cm1/` (builds game-<label>; each node_modules is a JUNCTION: never remove). Evidence `quality/cm1/`.
Tools: `tools/probes/cm1-build.sh <label> [base]`, `VL_LOOK=1 node tools/probes/cm1-walk.mjs ...`.

## Done
- b0 = the tree before any change of mine.
- **Seen before** (b0, 844x390, the level's own route from the Warden's scene; `quality/cm1/b0-844`, sheets s1.jpg s2.jpg s4.jpg):
  - N01's snap down in a line, t 110.6 to 111.3 and 116.6 to 117.4 (AV4's 313 to 321, the old man's "It went dark when he passed"): NOT `camOver` (0 all the while). The court's
    close-in (`closeInBlend`, main.ts) mixed the player's view and the talk's close shot on a straight line, 142 degrees apart round him, so the lens passed .7 m from him: 51 degrees
    of yaw in 100 ms, tilt to -12. The same at 105.8 ("They're holding hands"). GT1's walk had no talk in it, so it never met this.
  - The lean by the pool and at the seal hands back the same way: 32 to 50 degrees in 100 ms (t 160.9, 166.3, 172.7, 180.1).
  - Not mine (cuts of play.ts): t 72.1, 74.4 (BRIDGE falls), 140.6 (the gap's shot).
  - Sunk: knee deep on the seal's isle (`quality/cm1/ground-b0-844`): his walk is a level plane, the isle's model (city.ts free isles) has dunes on it.
## Code (unseen until noted)
- `kit/lens-glide.ts`: way round chosen, turn rate capped, kept clear of walls. `main.ts` HAND/handOver: every hand-over (talk, lean, shot back to play) goes round him by it.
- `main.ts` CAM_WAY: sees the way ahead, rise over low things is a spring and not begun in a line, own tilt under 40 deg/s, thin things passed.
- `kit/press-flat.ts` + city.ts: the walked isles' tops level under the walk.
- **Seen before, the arch** (b0, 844x390, GT1's kind of walk, `quality/cm1/b0arch-844`, sheet s6.jpg): up to 48.5 deg of tilt (t 30.7) and 75.5 deg of turn (t 32.9) in 100 ms by the arch's
  pillar, the lens .4 to 1 m from him, `over` 0; pillar or awning fills the picture at t 19.1, 21.6, 30.9 to 38.7. This is N01's snap down and N02's filled picture.
- Ground measured by rays (`quality/cm1/ground-b0-844/ground.json`): the seal's isle up to .68 m above his soles, the pool's isle .57, the landing .42 at -21.5; the city's isle models.
- Builds: b0 before; c2 camera only; c3 ground, wrong fill of edges; c4 = both, fill limited to .4 m.
- **Seen after, the ground** (c4, 844x390, `quality/cm1/ground-c4-844`, s7.jpg, s8.jpg side by side): highest ground over his soles on the walked isles .029 m (was .675). Left: isle edges
  under the hard-light bridges' ends (-.7 to -1.1), which the bridge covers. 1920x1080 still to see.
- Next: c4arch and c2/c4 whole walk at both sizes against b0.
- **Seen after, the hand-overs** (c2, 844x390, same route, `quality/cm1/c2-844`, s10.jpg): the old man's line t 112.8 to 123.9: the lens goes round him, all in the picture; 12 to 18 deg of turn
  per 100 ms (was 33 to 51), tilt under 3.8 (was 5.5). Pool and seal 14 to 15 (was 32 to 50). Left on top: play.ts's cuts (t 72.7, 75, 148.5).
- **The arch, cause** (grid-b0): the arcade's piers are real, not stale; they thinned out only right by the lens, so the camera held them solid and threw the lens in. c4 (thin rule only) still
  snapped 34 deg. c5: the arcade's stone and the kite-maker's stall get `clearSight` 'dither' (way-dress.ts, court-place.ts, one line each).
- **Seen after, the arch** (c5, 844x390, `quality/cm1/c5arch-844`, s11.jpg): tilt 48.5 -> 4.2, turn 75.5 -> 5.4 deg per 100 ms (the 45 at t 5.5 is the scene's cut, in every build); he is seen
  through the pier, the awning thins out. Flowers on the arch fill a third of one still (t 22.3).
- Next: c5 whole walk 1920, arch 1920 before/after, ground 1920, switches lookover=0 slide=0 frame=0.
- c5 whole walk at 1920 seen (s12.jpg court, s13.jpg pool and seal; b0-1920 before): hand-overs 12 to 18 deg per 100 ms (were 23 to 37), pool/seal 14 to 15; feet on the ground at the seal.
  FOUND by looking: my levelling left 15 points of a .82 m dune crest standing as purple teeth by the pool (limit .8). Mended in c6 (`most` 1.2; checked against the model's own points). Not yet seen.
- c6 ground seen (844, `quality/cm1/ground-c6-844`, s16.jpg): teeth gone, pool whole and level, highest isle ground over his soles .15 m (two points at the pool isle's outer edge), seal .03.
- c5arch-1920 (s15.jpg): tilt 27.2 -> 14.6 (one event, t 40.0, him -.45,-3.87), turn 48 -> 4.9. What presses the lens to 1 m there: asked by cm1-ray.mjs (c6).
- lookover=0 starts and walks (old all-solid camera, as harsh as before by design). slide=0, frame=0 queued.
- The t 40.0 press, cause (cm1-ray.mjs c6): a jamb of the OLD arch (dcb9a4) still drawn inside the arcade's front pier at -1.4,-3.6; its faces straddled OA_RETIRE's first box. Two cut boxes inside the
  piers' own footprint (first-words-city.ts). Build c7. slide=0, frame=0, lookover=0 start and walk on c5 (844).
- c5/c6/c7 builds carry another worker's main.ts line where it was in the working tree (GI1's signs, from c6 on).
- **c7 seen** (final code): arch 1920 (s18.jpg): tilt 2.5, turn 5.2 deg per 100 ms at most, never pressed in. Whole walk 844 (s19.jpg court and shell, s20.jpg pool and seal): own camera at most 3.8 tilt,
  17.9 turn (hand-over to a talk). Left on top are cuts and shots of play.ts: t 72.2, 74.5, 141.0, 146.6.
- Not seen: c7 whole walk at 1920 (c5 was; between them the dune's teeth and the old jambs went); the pool after the teeth mend at 1920; motion at true speed.
- For others: the "bird" letters over the lens (play.ts), the flowers on the arch (no clearing), pale half-clear boxes on the north piers (there before).
## Next: nothing open here; review and commit by the coordinator.
