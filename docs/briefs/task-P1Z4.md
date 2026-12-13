# Task P1-Z4: Zip built from sculpted parts, behind `?zip=sculpt`

## Why
Desmic, 11 Dec: "zip is our main character, so we need it to be high quality and needs special care." And on the
silhouette of the concept he picked (option 3 of the 10 Dec sheet): "Keep bell as drawn".
- The Zip in the game is built from code (`src/zip-rig.ts`, P1-Z, his v15 home form). It does everything he needs:
  one small skeleton, clips, eyes of light with shapes, fins and scarf on springs, the nanite skin, the four forms
  (chest, cage, wings, signal), the Peal's charms, pulse, look-at. Its known shortfalls (P1-Z's own report and the
  real-GPU look): a plain surface, a chest boss that read as a tube (P1-W made it a low seat), brass that barely
  shows, small in frame. And its bell is the short handbell of my 11 Dec review, not the longer flared bell of the
  concept Desmic has now asked to keep.
- A sculpt of the concept now exists, made from our own three-view sheet in HY 3D Studio at 1.5M faces, split into
  parts, then cut, reduced and baked in Blender on Desmic's PC:
  `public/characters/zip-sculpt-parts.glb` (already in your worktree, with `zip-sculpt-parts.json`).
  - 11 meshes named `head`, `visor`, `earL`, `earR`, `bell`, `legL`, `legR`, `armL`, `armR`, `scarfWrap`,
    `scarfTail`; about 20,300 triangles in all; one UV layout; one 2048 px tangent-space normal map
    (`zip-sculpt-normal`) baked from the 1.5M sculpt (the scarf's knit and fringe, the bell's embossed ring, the
    visor's recess, the fins' creases). The visor's own surface is left smooth on purpose: his eyes are the rig's.
  - Materials in the file are placeholders that say what each surface is: `zipShell` (pearl), `zipGlass` (the face),
    `zipScarf`, and `zipMouth` (the inside of the bell: the bell is open at its mouth, with a lip turned in, a wall
    rising about 7 cm and a ceiling; the legs run about 9 cm up inside it).
  - Frame: three.js (front -Z, up +Y, feet at y 0, his left is -X), metres, 1.05 m tall, centre line on x = 0.
    The JSON has each part's box and centre and the bell's rim height.
  - The fins are cut 8 mm off the temples (they float there, bible §4). The head sits down in the scarf; the arms
    meet the bell at the shoulders. As drawn.
- Pictures: `/tmp/claude-0/P1Z4/ref/zip-parts-lowhigh.jpg` (the 1.5M sculpt, then the reduced parts with the normal
  map from three sides, then head close-ups), `zip-sheet-crops.jpg` (the concept sheet the sculpt was made from: this
  is the colour and feel to hit: pearl with a rose-warm sheen, teal light at the limb ends, ring and eyes, an orange
  knitted scarf), `zip-parts-split.png` (the parts as the Studio split them).

Read first: `ENV4.md`, `TASK-P1Z-NOTES.md`, `src/zip-rig.ts` (all of it), `src/zip/zip-rig-old.ts` (how a second Zip is
kept behind a switch), `src/kit/nanite-skin.ts`, `src/kit/nanite-swarm.ts`, `src/kit/face-rig.ts`, `src/kit/peal-bells.ts`
(`buildCharms`), `src/kit/kit-pieces.ts` (`specularBand`), `docs/WORLD-BIBLE.md` §2 and §4, `tools/chardev.mjs` and
whatever P1-Z used to shoot him (its notes name the scripts and views).

## What to build, in order (finish and verify each before the next)

### 1. The sculpt on the rig, standing
- `?zip=sculpt` builds Zip from the parts file on the same skeleton, bone names, clips and `ZipRig` interface. The
  default stays the code-built Zip; `?zip=old` stays as it is.
- The rig is built before the first frame today; loading a file is new. Keep the first frame honest: load the parts
  with the other early assets, and if the file fails, fall back to the code-built Zip and log once.
- Proportions are data taken from the parts, not numbers typed into code: a `ZIP_FORM` for the sculpt (height, head
  top, head, chest), and the joints' rest places worked out from the JSON and the meshes (shoulders where the arms
  begin, hips where the legs enter the bell, the head's joint under the head, fin roots at the fins' inner ends, the
  scarf's chain along the tail from the knot). The clips are authored on the 1.75-unit skeleton: keep that
  convention (the root is scaled), and say in the notes how each joint was derived.
- Skinning by the rig's own rule (a part follows one bone, or a blend of two along a chain by where each vertex is):
  head, visor and fins rigid; the bell bends from hips to chest without a seam; arms and legs bend along their chains
  (they are single drops without joints: the blend must not pinch); the scarf's wrap follows the chest and its tail
  the scarf chain.
- Measure and report: triangles, draw calls and skinned meshes for old, code-built and sculpt; the file's size.
  Budget: the sculpt Zip costs no more than 2 draw calls over the code-built one and loads no more than 2 MB (reduce
  the normal map's size or format if 2048 px PNG is over; show a close frame before and after if you do).

### 2. His materials on the sculpt
- Pearl shell: the rig's painted pearl (rose-warm deepening to the bell's lower third and the limb ends, a lighter
  crown, the dusk rose-violet shade side, the stepped specular band) and the nanite skin, now with the sculpt's
  normal map. Limb ends fade into teal light as the rig does it now. No white-out from behind (P1-Z3's finding).
- The face: the rig's dark glass with its painted reflection band on the sculpt's `visor`, and the eyes of light with
  all their shapes (blink, glad, worried, surprised, talk, curious, thinking) fitted to the visor's surface and
  size. They must read at the follow view's distance at both screen sizes.
- The bell's mouth (`zipMouth`): lit from inside, teal at the rim to gold within, as the rig's light ramp does it.
- The chest ring: his word ring's glow sits on the sculpt's embossed ring (find its centre and radius from the mesh or
  the normal map; data), and `pulse()` flares it.
- Light at the joins: a thin glow where the head meets the scarf and where each arm meets the bell, and a bead of
  light under each fin.
- The scarf: the rig's weft material and colour with the sculpt's knit in the normal map; the Peal's charms sit down
  the sculpt's tail.

### 3. Everything he does still works
- `feel()`, `lookAt()`, blink, the fins' and scarf's springs, `wave()`, `cheer()`, walking and jogging with the
  soles on the ground, `pulse()`, `charms()`, `view()`.
- The four forms: `chest` (the chest opens round the ring onto the engine), `cage` (right hand), `wings`, `signal`.
  They grow cell by cell from his surface: use the sculpt's parts as the source. If a form cannot be made right on
  the sculpt in this task, keep it working in a plainer way, and say so plainly with a frame.
- The story's shots, the follow camera's start zoom (`followZoom()` reads `ZIP_FORM`) and anything else that reads
  his size take the sculpt's form when the switch is on.

### 4. Evidence
- The same views for code-built and sculpt, side by side, at 393x760 and 844x390: follow view at start zoom; close
  three-quarter; face close-up with each feeling; talk; wave; cheer; mid-stride walking and jogging from the side;
  from behind at dusk (the white-out check); each of the four forms; the scarf with three charms; under the bell.
- The flow test at 393x760 with the switch on (add it to the test entry the way `zip=old` can be added); the
  default flow tests at both sizes unchanged; `npm run -s check` 18/18.
- Frame time in software GL for the same follow view, both Zips, same script (a real-GPU check is the supervisor's).

## Constraints
- The sculpt's shapes stay as drawn: no reshaping of the bell, head or fins in code. If a part is wrong for the rig
  (a seam, a hole, a normal-map fault, a part that cannot bend), stop on that part and report it with a frame: the
  supervisor re-cuts the parts in Blender. You have no Blender.
- Data over special cases; no second copy of the rig's logic for the sculpt: the parts are a different source of
  geometry and form data for the same rig. If that forces a refactor of `buildZipRig`, do it so the code-built Zip
  is byte-for-byte the same on screen (compare frames) and say what moved.
- Keep each file's line endings (most sources are CRLF). New text files CRLF.
- Add the parts file to `SOURCE-PROVENANCE.md`: made 12 Dec 2026 from our own concept sheet (ChatGPT image from the 10
  Dec option 3 concept) in Tencent HY 3D Studio, cut, reduced and baked in Blender; original design; the service's
  terms were read by Desmic on 11 Dec ("Licence is permissive"). Raw downloads are not in the repo.
- One game instance of yours at a time, under `flock -n /tmp/claude-0/game.lock.2` (another worker uses lock 1);
  `pgrep` first. Two cores: keep jobs short.
- Do not weaken a check. If a constraint cannot be met, stop and report.

## Measure and report
- What is committed (branch head, frozen build id and path).
- The numbers in part 1 and part 4, old / code-built / sculpt.
- The side-by-side sheets by path, and what you think is still worse on the sculpt than on the code-built Zip.
- What is not verified (real GPU, sound, a person's eye), weak spots, and what should change in the parts file.
