# Characters: the body kit

`build_body_kit.py` builds a library of character parts in Blender, all skinned to the shared
17-bone humanoid skeleton (the same names and rest joints as `src/townsfolk-rig.ts`), and
exports `public/characters/body-kit.glb` (Draco).

- **Parts** are named `<slot>.<variant>`: `head.round`, `face.eyes`, `hair.bob|bun|short|long`,
  `hat.wide|cone|beret`, `top.tunic|vest`, `shawl.wrap`, `arms.sleeve|puff`, `lower.coat|skirt|apron`,
  `legs.trousers|stockings`, `shoes.boot`, `bag.satchel|strap`, and more.
- **Colour**: each vertex carries a light detail colour; `uv.x` says how the game tints it:
  0 keep, 1 multiply by the part's main colour, 2 by its accent colour. One kit, any palette.
- **Weights**: hard parts follow one bone; coats and skirts blend from the hips to the legs,
  sleeves bend at the elbow.

In the game (`src/kit/body-kit.ts`) a **look** lists parts and colours. `assembleLook` merges
them into one geometry (one draw call per person), remaps joints by bone name, and the shared
clip library animates it. `townsfolkLook(seed)` varies hats, hair, clothes and colours;
`MIRA_LOOK` is Mira. `?bodies=code` keeps the old code-built people.

**Quality (7 Nov 2026, v135):** shaped heads (a softer jaw and chin, full cheeks, a rounder skull,
soft upper lids, ears with an inner fold), eyes with a warm iris that brightens at the bottom and two
catch-lights, hands with four fingers and a thumb, hair as a shell plus sculpted locks (a side-swept
fringe, ends turning under, crown clumps, tufts), a shaped torso with a collar and belt, sleeves that
bunch at the elbow and flare at the cuff, skirts and coats that fall in folds, boots with a sole, heel and
turned-down cuff. Each part's own ambient occlusion is baked in Cycles into its vertex colour, a cool
violet, averaged per vertex and softened (`bake_occlusion`; `BAKE=False` skips it while iterating).
Part names, colour codes and the face parts are unchanged, so looks, the face rig and the clips need
nothing new. ~22k tris for the whole library, ~150 KB; a person is ~7-9k tris in one draw.

Look at it:
- in Blender: `preview_look.py` lines up looks (`preview-looks.json`, written from the game's looks)
  with the game's tint baked in, for the MCP `look` tool;
- in the game: `VL_QUALITY=high node tools/chardev.mjs --input keyboard --out /tmp/cd --who Mira --folk 4`
  photographs people front, three-quarters and face in the game's own light.

Run in Blender:

```python
import runpy
runpy.run_path(r"E:\...\bellweather-arcade\authoring\characters\build_body_kit.py",
               init_globals={"OUT": r"E:\...\bellweather-arcade\public\characters\body-kit.glb"})
```

Characters are original designs; none is modelled on a real person.

**Generated bodies:** `import_ai_character.py` turns a generated textured GLB (tools/gen3d) into a part
`body.<name>` on the same skeleton, weights copied from the kit; see docs/CHARACTER-PIPELINE.md. Raw
generations and stand-ins live in `ai/<name>/` (not shipped).
