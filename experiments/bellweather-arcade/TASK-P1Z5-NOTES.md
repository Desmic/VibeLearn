# Task P1-Z5 notes: the sculpted Zip holds up in the game's light

Brief: `/tmp/claude-0/briefs/task-P1Z5.md`. Worktree `/tmp/claude-0/wt-p1z5` (branch `p1z5`, off main d62df2e), scratch
`/tmp/claude-0/P1Z5` (tools in `tools/`, evidence in `ev/`). Game jobs under `flock -n /tmp/claude-0/game.lock.2`.

## Done
- Read ENV4, the brief, TASK-P1Z4-NOTES, P1-Z notes (Z2/Z3), zip-rig.ts, zip-sculpt.ts, nanite-skin, lambertize, painted shading.
- Looked at the references (rtx compare, sheet crops, zp-low-head, sculpt back/follow, code follow).
- New parts file: earL/earR split into zipShell + zipFinInner (556+154, 490+242 tris; same total as before), all other
  parts byte-identical in geometry; parts JSON unchanged; ring file unchanged.

- Base build `/tmp/claude-0/P1Z5/build-base` (b-21559cff100f: main d62df2e with the OLD parts file, as main ships).
- Measure `tools/wash.mjs` + `wash.py` (scratch): views follow, close34, front, back, against (lens on his shade side,
  looking toward the sun) at town and dusk, 393x760 and 844x390; Zip's mask and view-space normals from a second render
  of him alone; screen: px, blown (>=245 all three), L230 (luminance >=230), lit/shade mean (n.sun > .2 / < -.1), sat;
  HDR (High's beauty target, linear, before glow and tone curve): mean luminance lit/shade, share over the glow's
  threshold (.95), mean excess. `KNOCK=` switches terms off on his drawn materials (diagnosis). `--gpu` for the RTX.
- Base: software GL shows 0.00% blown for both Zips in every view; HDR and screen means close (ev/base-code, base-sculpt).
  The RTX frames (ref/) also have no pixel >=245 in all three channels in Zip's box: the "white-out" is a pale, flat,
  unsaturated shell plus glow, not clipping. Knock-outs (sculpt, ev/kS-*): hero fill +.15 of .64 lit luminance (flat,
  white: lambertize drops userData, so `noHeroFill` never worked: the fill is on every one of his materials, both Zips),
  specular band +.10 and nearly all of the over-threshold share (12.3% -> 0.3%), glow pass (screen L230 9.8% -> 0.3%),
  shade glow +.06 (shade only), painted rim +.005-.05 (most from behind), painted shade bounce +.03, hemi +.015, nanite
  rim/iris +.003, normal map ~0.
- Part 0: loader keeps every piece by part and role (surface / ZIP_LIT_PIECES zipMouth, zipFinInner; same-role pieces
  merged); fins' inner faces in the light material on the limb row (teal at the root thinning to pearl), on the fin's
  bone. Build p0b (b-f2aac4e42e15). Frames ev/p0b-sculpt, sheet ev/p0-sheet.png, crop ev/p0b-fin-crop.png.
  Asset check: the re-cut file has 14 primitives / 5 materials (fins' inner faces): budget entry draws 12 -> 14,
  materials 5 (same tris; in game still 5 draws) - flagged in the report. `npm run -s check` 17/18 before that (assetcheck
  only), assetcheck passes after.

- Part 0 committed (0e84317). Machine restarted after it (08:15); resumed from these notes.
- Coordinator (after restart): Desmic "small chest ring looks fine": part 2 keeps the chest ring exactly as drawn, NO wide
  halo / bigger glow; only make sure its own line of light stays visible after the white-out fix and that pulse() flares
  it. Rim line and joins' light stand. Call the fins "ears" in the report.
- Part 1: the shell's look is data (`ZipLook` in zip/zip-sculpt.ts; code-built ZIP_PAINT in zip-rig.ts with the same
  terms and its old values; the sculpt's ZIP_SCULPT_LOOK beside the parts): base (the material's colour = what the hero
  fill glows; paint divided by it), band, shade glow, sun softening, rose shares, normal-map strength. Iterations p1a
  (too dark), p1b (band a hard white patch), p1c (kept): base #e0c8c0, band k .22 at .956 soft .03 #ffe8da, sunSat .3,
  sunK .74, shade [.16,.065,.085], pearl #dcc5bf rose #cc958f roseBell 1 roseLimb .4, normal map x2.5.
  Concept pearl sampled (ref/zip-sheet-crops.jpg): lower bell mean #D1B09E, brightest tenth #FBEDD9, darkest quarter
  #A0827C; aimed lit mean ~#D8B8A5 under the game's gold sun. Table ev/p1-table.txt. Code-built 20/20 wash frames identical.
  Sheets ev/p1a-sheet.png, crops ev/p1b-crop.png, ev/p1c-detail.png (normal map 1 vs 2.5, detail view).
  Still: dusk-against L230 0.90% vs code 0.69% (blown 0 both); the knit reads at the detail view, not at the follow
  view (sub-pixel there whatever the strength).

- Part 1 committed (6577aac).
- Part 2 (ZIP_SCULPT_LIGHTS, form data in zip-sculpt.ts): a teal line round the lip, fitted to the bell's section 1.2 cm
  above the rim (3 mm thick, 3.5 mm proud; at 1.5 mm it sank into the shell in places, p2a); the neck glow 2.9 -> 5 mm,
  the arm rings 2.6 -> 4.5 mm thick. Chest ring unchanged as drawn (Desmic): its line stays visible (crops). Build p2b
  (b-c14d649cc8f6); crops ev/p2a-crop.png, ev/p2b-crop.png (code | sculpt p1c | sculpt p2b, under + shoulder).
- Coordinator, second message (Desmic): the ears are bunny ears and expressive, not folded, they must act. New item
  after part 2 (before the low tier and pulse): ear poses per feeling as data for BOTH Zips (allowed on-screen change
  to the code-built Zip), talk beats/bob, listen-turn to a speaker, seeded idle flicks; poses add to the springs; shapes
  as drawn; check root gap on the sculpt; sheet of feelings at 844x390 follow + close; strip of a flick and a listen-turn;
  measure ear-tip pixel movement per feeling at the follow view at 844x390.

- Part 2 committed (2c28c7f).
- Ears E1 (both Zips, zip-rig.ts): ZIP_EARS (per feeling: each ear's up / back / tip at its root, rate, settle, alt), a
  second-order spring per ear on top of the old motion springs; axes from each ear's drawn root-to-tip direction (the
  sculpt's ears hardly moved on model axes: ears2 -> ears3); listen-turn (nearer ear forward and up while he looks at
  someone and is quiet), talk bob + lift on each rise of cue.talk, seeded single flicks every 2.5-8.5 s (replaces the old
  sin(t*1.3) > .985 twitch: the code-built Zip's idle changes). ZIP_FEEL lost its fins column. Script tools/ears.mjs
  (ejob.sh, esheet.py): ev/ears3-code, ev/ears3-sculpt (844x390), sheet ev/ears3-close.png.
- Coordinator, third message (Desmic 08:45): ears longer, rabbit-like (0.24 m root to tip, leaf shape, widest at 1/3,
  cupped, pearl out / teal in, rest 15-20 deg out from vertical, a few back, mirror pair, no fixed bend), as data for both
  Zips; try stretching the sculpt's ear parts along their axis, else give the sculpt the generated ears and say the parts
  need a re-cut; re-measure; no passing through head/visor/each other/near plane; a bend if cheap; sheet at 0.18/0.24/0.30.
  Say whether each shift still plays on the sculpt.

- E1 committed (a0a17ae).
- Ears E2 (zip-rig.ts): ZIP_EAR table (length .24 for a head .30 wide, scaled to each Zip's head: code-built .24 design
  units, sculpt .248 m; leaf widest at 1/3, root .34 of the width, rounded tip, cupped .35, pearl outside / teal-lit inside
  from the light's limb row, rest 17 deg out, 5 back, inside turned 20 deg out, root 38 deg from the head's top, sunk 6 mm,
  bend at .55: new bones EarL2 / EarR2 appended to the bone list (clips bind by name: none broken; ZipRig.bones type
  marks them optional for ?zip=old). Generated geometry for both Zips. Sculpt 'stretch' tried (scratch build e2s,
  ev/e2s-look.png): its fins stretched read as sideways blades, not rabbit ears -> 'generated' for the sculpt; its ear
  parts (and their zipFinInner faces) are loaded but not drawn: they need a re-cut in Blender (supervisor).
  Poses retuned for upright ears (+ a per-feeling bend `fold`, neutral .2 back), flick impulse 2.5-4 rad/s.
  ears.mjs collisions (ear vertices past 12% of length vs the head's ellipsoid in the head's bind space, L-R nearest,
  near plane), worst over each feeling's 2.5 s settle and 3 s of jog and walk: inHead 0 everywhere except code-built
  close/thinking 6 vertices (a flick on top of the alternation), minLR >= .128, near 0. Tip movement at follow 844x390
  (px from neutral): code warm 2.7 happy 3.7 proud 2.7 curious 6.8 worried 17 sad 23.4 afraid 22.5 shocked 5 determined
  10.2 thinking 2.8; sculpt 2.4 / 3.2 / 2.3 / 6.0 / 14.6 / 20.6 / 19.4 / 4.3 / 8.7 / 2.5. Sheets ev/e2d-close.png,
  ev/e2d-follow.png. Build e2d (b-1178fb099ed8).

- E2 committed (b30d39a). Then: ears.mjs read stale bones between draws (fixed: root.updateMatrixWorld); thinking's
  alternation .18 -> .1; flicks now an outward twitch scaled to the pose's spring (~.25 rad): inward they met the head.
  Build e2h (b-45734beb0b9a): collisions over every feeling (2.5 s each, follow and close) + 3 s jog + 3 s walk: 0 ear
  vertices in the head, 0 past the near plane, ears never closer than .128 (code) / .112 (sculpt) design m. Tip px:
  ev/ears-move-844.txt. Sheets: ev/ears-feelings-close-844.png, ev/ears-feelings-follow-844.png, ev/ears-strips-844.png
  (rows: code flick, code listen, sculpt flick, sculpt listen), ev/ears-lengths-844.png (.18/.24/.30, scratch builds
  len18/len30; close34 framing uses his box, so longer ears frame him smaller).
- Found: the sculpt's HEAD part carries a fin-root stub at his right-back (277 head vertices |x|>.12, y>.93, up to
  z .18): with the new ears it reads as a third small ear when he turns (ev/sculpt-head-stub.png). Needs the re-cut.

- E2b committed (abf4cb8).
- Part 3: tools/legs.mjs (ljob.sh): feet = pearl vertices led by Foot/LowerLeg below 12 cm; smallest 3D gap and smallest
  lateral separation of their centres (his frame, metres) over 8 s of idle and 2 s of walk (1.2 m/s), 1/30 s steps.
  Before (e2h): code idle .192 / walk .041; sculpt idle .086 / walk .013 (lateral .095 / .042). Fix: ZIP_SCULPT_STANCE
  {maxIn .01} (form data beside the parts): after the clips, a foot more than 1 cm toward his middle from where it is
  drawn turns its leg back out at the hip about his forward axis. After (p3a, b-2b45b7a1e94a): sculpt idle .089 / walk
  .031 (lateral .099 / .049); code unchanged (.192 / .041). Frames ev/legs-sculpt-before-after.png (idle, 6 frames
  0.67 s apart, 30 deg: the narrow drawn stance still overlaps in depth from three-quarter views; no crossing measured).

- Part 3 committed (88b6559).
- Part 4: Low tier: the sculpt is not loaded on Low (main.ts: `gfx.tier!=='low'`): the code-built Zip at Low's segments
  stands in (Zip alone, 393x760: Low 5,544 tris / 6 calls for both switches; High code-built 12,188 / 5, sculpt 24,155 /
  5; ev/cost-*). Pulse/talk: zip-rig.ts sets the drawn (lambertized, or near-fade clone) light material's intensity to its
  own resting value (userData.litBase, .9) + the same rise as the rig's light; probe (tools/pulseprobe.mjs): base
  .9 -> .9 -> .9 both Zips; p4a .9 -> 3.405 on pulse -> .9 after 1 s, both. Build p4a (b-6e23e904dc71).

- Part 4 committed (8de604d). Final frozen build `/tmp/claude-0/P1Z5/build-final` (b-6e23e904dc71, code 8de604d).
- Final evidence (machine restarted once during it; all runs had finished): shots before (build-base) and after, both
  Zips, both sizes, town+dusk (ev/base-*-all, ev/fin-*; the wash batch wrote into fin-* too, same names for follow and
  close34, same views); wash final (ev/fin-code, ev/fin-sculpt wash.json). Sheets ev/sheets/final-{393,844}-{views,
  faces-forms,wash}.png. All four shifts play on both Zips (faces-forms sheet). `npm run -s check` 18/18 on the final
  build (ev/check-final.log).

- Flows on build-final: default 393x760 408/0; 844x390 --reading 410/0; 393x760 &zip=sculpt 408/0 (rerun after a restart).

## Next
- Final report.

## Measurements

## Commits
