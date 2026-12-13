# Task P1-Z5: the sculpted Zip holds up in the game's light

## Why
P1-Z4 put Zip's sculpted parts on his rig behind `?zip=sculpt` (read `TASK-P1Z4-NOTES.md` first). Desmic: "zip is our
main character, so we need it to be high quality and needs special care"; "Keep bell as drawn". The code-built Zip
stays the default until the sculpt is better than it on a real GPU. It is not yet. On Desmic's RTX 3060 at High
(`/tmp/claude-0/P1Z5/ref/zip-rtx-compare.jpg`: top row code-built, bottom row sculpt; the single frames are beside it
as `zip-code-*-1280.png` and `zip-sculpt-*-1280.png`):
1. **He washes out.** In the sun, and most of all from behind (`zip-sculpt-back-1280.png`), the pearl blows out to a
   white glow. The sculpted detail in the normal map (the scarf's knit, the ring, the creases) barely shows at game
   distance. The concept (`zip-sheet-crops.jpg`) is a warm pearl with rose and a soft sheen, never white. P1-Z3 fought
   the same white-out on the code-built Zip and won it with paint and a shade-side glow; the sculpt's bigger smooth
   bell brings it back.
2. **He reads slighter than the code-built Zip.** His chest ring is 3.9 cm across against 8.6 cm, there is no lit line
   at the bell's rim, and nothing on him is as bold as the code-built Zip's ring at the follow view's distance.
3. **His legs stand close and the idle sometimes crosses them** (P1-Z4's report: the close three-quarter and the
   dusk-from-behind frames).
4. **The fins have no lit inside.** The concept lights the fins' inner side teal. The parts file in your worktree is
   new: `earL` and `earR` now carry a second material, `zipFinInner`, on the faces that show from the front
   (`ref/zp-low-head.png`). The loader on main keeps one geometry per part name, so with this file the second piece
   of each fin would replace the first: fix the loader first.
5. **The arm-to-bell glow is barely visible**, and the low quality tier draws the full sculpt.
6. Pre-existing, both Zips (P1-Z4's weak spot): `pulse()` and talking set `emissiveIntensity` on the rig's own light
   material, but `main.ts` converts the scene's materials to Lambert, so the drawn copy stays at 0.9 and the pulse
   shows only through the bloom sprite and the wave ring.

Read first: `ENV4.md`, `TASK-P1Z4-NOTES.md`, `TASK-P1Z-NOTES.md` (P1-Z2 and P1-Z3 on the white-out), `src/zip-rig.ts`,
`src/zip/zip-sculpt.ts`, `src/kit/nanite-skin.ts`, `src/kit/kit-pieces.ts` (`specularBand`), how `main.ts` lambertizes
materials and adds each material's colour to its glow, `docs/WORLD-BIBLE.md` §2 and §4. P1-Z4's scripts are in
`/tmp/claude-0/P1Z4/tools/` (`shots.mjs`, `job.sh`, `sheet.py`, `probe3.mjs`): copy them to your scratch folder and
use the same views.

## What to build, in order (finish and verify each before the next)

### 0. The new parts file loads
- The loader takes a part that comes as more than one piece (a part's shell, the bell's `zipMouth`, a fin's
  `zipFinInner`) without losing any. The fins' inner faces are lit like his other lights (teal, soft), and stay
  attached to their fin on its spring. Commit the new parts file with this.

### 1. No white-out, and the sculpt shows
- Software GL does not show the real GPU's blow-out, so first make a measure that does: for the same views as the RTX
  frames (follow, close three-quarter, front, back, at noon and at dusk), read back the drawn frame and report the
  share of Zip's pixels at or above 245 in all three channels, and his mean colour on the lit side and the shade side.
  Give the numbers for the code-built Zip and the sculpt before changing anything. If your software-GL numbers do not
  separate the two Zips at all, say so and report what you can measure; the supervisor will run your script on the RTX.
- Then bring the sculpt's shell to the concept's pearl: a warm cream with rose deepening down the bell and toward the
  limb ends, a lit side that keeps its colour, a dusk rose-violet shade side, and a soft, stepped highlight. Find
  which term blows out (the sky sheen, the hero fill, the shade-side glow, the bloom threshold, the nanite rim) by
  turning each off in turn, and tame that one for him; do not darken the whole scene or the other characters.
- The normal map has to read at the follow view's distance: the scarf's knit and the chest ring at least. Say what
  strength you used and show a crop.
- Target: on your measure the sculpt has no more blown-out pixels than the code-built Zip in any view, and his mean
  lit-side colour is within the concept's pearl (sample `zip-sheet-crops.jpg` and say the values you aimed for).

### 2. He reads as boldly as the code-built Zip
- The word ring's glow on his chest: keep the sculpted ring as drawn, and let the light around it be as readable at the
  follow distance as the code-built ring is (a wider soft halo, the ring line itself brighter). Measure the lit
  area's width in pixels at the follow view for both Zips at both screen sizes.
- A thin line of teal light on the bell's rim, as the code-built Zip has, on the sculpt's lip.
- The joins' light (neck, arms) visible at the close three-quarter view.

### 3. He stands and walks well
- The legs: keep them where they are drawn, and stop the idle and the walk from crossing them (limit how far each
  leg swings toward the other, as form data for the sculpt; the code-built Zip is unchanged). Measure the smallest
  gap between the two feet over the idle and one walk cycle, before and after.

### 4. The rest
- The low quality tier: a lighter sculpt (drop the normal map, or a reduced set of parts) or the code-built Zip.
  Say which and why, with its triangle count.
- `pulse()` and talking reach the drawn material, for both Zips. This changes the code-built Zip on screen only while
  he pulses or talks: show before and after frames of a pulse for both, and keep every other frame of the code-built
  Zip identical.

## Constraints
- The code-built Zip stays the default and, apart from the pulse fix in part 4, stays identical on screen (compare the
  same 44 frames P1-Z4 compared).
- The sculpt's shapes stay as drawn. You have no Blender: if the parts file needs another change, stop on that item
  and report it with a frame.
- Data over special cases: what differs for the sculpt is form data and material data beside the parts, not branches
  through the rig.
- Keep each file's line endings (most sources are CRLF; `tools/checks.json` is CRLF, `tools/asset-budgets.json` is LF:
  P1-Z4 flipped one of them and it had to be put back). New text files CRLF.
- Budgets as before: no more than 2 draw calls over the code-built Zip, the parts file under 2 MB, the asset check
  passing (raise the triangle budget only for the fins' inner faces if they add any).
- `npm run -s check` 18/18; flow tests: default at 393x760 and at 844x390 `--reading`, and 393x760 with
  `VL_EXTRA='&zip=sculpt'`, all with 0 failed.
- One game instance of yours at a time, under `flock -n /tmp/claude-0/game.lock.2`; `pgrep` first. A blind play-test
  may be running on lock 1. Two cores: keep jobs short.
- If a constraint cannot be met, stop and report; do not work around it.

## Measure and report
- What is committed (branch head, frozen build id and path).
- Per part: the before and after numbers named above, for both Zips, at both screen sizes.
- Side-by-side sheets (code-built | sculpt before | sculpt after) by path.
- The script the supervisor should run on the RTX and the views to shoot there.
- What is still worse on the sculpt than on the code-built Zip; what is not verified; weak spots.
