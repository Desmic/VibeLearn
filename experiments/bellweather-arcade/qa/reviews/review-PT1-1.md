# PT1: review for landing (24 December 2026)

**Verdict: land with notes.** The two source files stand on committed code only and nothing committed calls them. Land PT1 before, or together with, OR1 and JN1: their new files import from it.

## Read and looked at

- Notes, brief, `_scratch_review/pt1/report-2.txt`; `painted-foliage.ts` and `first-words-foliage.ts` whole; all PT1 probes; `court-place.ts` round the tree, `court-paint.ts` `leafCards`, `canopy.ts`, `wind.ts`; OR1's `gate-isle.ts`; TQ1's note on TQ1-D5 and `tq1-wire.py`.
- No changed known file carries PT1's mark. All of PT1 is new files, so there are no mixed hunks.
- Sheets in `experiments/bellweather-arcade/quality/pt1/`:
  - `great-tree.jpg`: step one, a crown with real boughs and sky, beside the old lump. Superseded.
  - `great-tree-large.jpg`: the same step-one tree at 1920. Superseded.
  - `hedge-and-bed.jpg`: the first hedge and bed, of star leaves. Superseded.
  - `great-tree-2.jpg`: step two, the wide flat crown, before the solid pads. Superseded.
  - `great-tree-3.jpg`: the tree as src has it. Solid pads, thick trunk, roots. Low is the same tree with slightly emptier edges. It bears out the notes, including what they call weak.
- JB1's `quality/jb1/shots/fr1-844-1.jpg` (High, 844x390, a joined build): a tree of PT1's shape stands in the court, by day and at dusk. PT1's notes were written before this and say "not seen in the game". The leafless middle of the crown shows clearly.

## Files

| File | Mark | Reason |
|---|---|---|
| src/kit/painted-foliage.ts | whole | kit; imports three and committed wind.ts; names no person or place of the game |
| src/worlds/first-words-foliage.ts | whole | data; type imports from the kit file only |
| tools/probes/pt1-build.sh, pt1-look.mjs, pt1-sheet.py, pt1-shoot.mjs, pt1-wire.py | whole | tools; the wire script refuses anything but a build copy |
| tools/probes/pt1-page/index.html, main.ts | whole | tool; main.ts imports OR1's plan, so the page builds only once OR1 is in. tsconfig covers src only, so the type check is not touched |
| docs/briefs/task-PT1.md | whole | the brief |

## Wiring

By `pt1-wire.py` only. Its first edit finds its text in today's `court-place.ts` (lines 7 and 358). No line reads a value before it is made. For the real landing leave out the `__pt1` handle.

## TQ1-D5, Low's other tree

PT1's wiring takes away `if (!low)` and grows the tree on every tier from the same data, colours and seed. The old model is hidden on every tier.

| | High | Medium | Low |
|---|---|---|---|
| share of sprays | 1 | .48 | .26 |
| spray size | 1 | x1.44 | x1.45 (capped) |
| leaf area against High, by reckoning | 100 % | 100 % | 55 % |
| leaf | full | plain | plain |
| rings, sides of lumps | 12 | 9 | 8, simpler lump, 3 side lumps in place of 4, no twigs |
| falling leaves | 26 | 18 | 9 |

Boughs and pad places are the same on all tiers. The solid lumps keep the pads whole on Low, and the sheet bears this out. So D5 is mended by design once the tree is wired in; it is not mended by landing these files. Medium at .48 has not been drawn on PT1's page.

## Defects

1. **Fix next round.** `src/kit/painted-foliage.ts` 328 and 329: fallen leaves stop at .06 above the tree's own foot. The great tree's foot is at .43 (the planter's top); the paving is at .13. The crown reaches about 12 m past the planter. A leaf that comes down over the paving stops about .36 m up and lies in the air for four seconds. The old petals fell to .2. It wants a ground height in the data. OR1's tree stands on its ground and is not affected.
2. **Fix next round.** Asked for and not done; the notes list it as next. (a) The solid lumps (line 295) get one tone for top and underside, with only a small lift by the way a plane faces, so from below the pads are the same crimson. (b) `GREAT_TREE`'s top tier has two boughs, and sky shows through the middle. (c) Bare facets on the oak's top mass.
3. **Fix next round.** The lumps cast shadows as solids (line 228), so the shade on the ground is solid patches, not the paintings' dapple (GP1's point).
4. **Nit.** `src/kit/painted-foliage.ts` 232 and 233: the comment says the larger size covers what the missing sprays did. At Low's .26 the cap of 1.45 leaves 55 %.
5. **Nit.** `tools/probes/pt1-look.mjs` 16: it waits for `window.__pt1`. On a joined build without the handle it waits three minutes and ends "no tree".

## Order with others

- OR1 (`src/city/gate-isle.ts`, `src/worlds/first-words-gate-isle.ts`) and JN1 (`src/city/join-place.ts`) need PT1.
- GP1's `src/worlds/first-words-ground.ts` line 60 already has `falls: []`, counting on this tree's shadow. PT1's note about two shades is out of date there. GP1's ground should be wired with the tree or after it.
- TQ1's `crown` step (the two painted shade circles in `painted.ts`) belongs to the day the tree is wired in, or two shades show.

## Not verified

- The type check was not run; names and imports were compared by eye.
- Movement, frame rate, Medium, and Low in the court itself.
- The lens passing through the long bough; bells hanging from boughs; roots against the real planter; leaf over the gate's long point.
- That JB1's build holds exactly today's PT1 source.
- Whether `quality/pt1/` and `TASK-PT1-NOTES.md` are known to git: the status lists do not cover them.

No secret found. No spoken line and no story fact was added.

## Second reader

Read only; nothing was run. Read whole: both source files, every PT1 probe, the brief, the notes. Looked at `great-tree-3.jpg`, `great-tree-2.jpg` and JB1's `fr1-844-1.jpg`.

1. Fallen leaves stop too high (`painted-foliage.ts` 328): **holds**. The test is `f.p.y > .06` in the tree's own space. The foot is at .43, the paving at .13, so a leaf over the paving rests about .36 m up for four seconds.
2. Pads without light tops and dark undersides, thin top tier, bare facets on the oak (295): **holds**. A lump has one tone. Its faces move it by at most about .18, and the `pfUnder` darkening applies only where the normal points up. The sheet shows crimson undersides, sky through the middle and bare planes on the oak. JB1's still shows the thin middle too.
3. Lumps cast solid shadows (228): **holds**. `castShadow = true` on closed lumps, no holes. On `great-tree-3.jpg` the shade is fuller than on `great-tree-2.jpg`, with broken edges only.
4. Comment against the cap (232, 233): **holds**. .26 x 1.45 x 1.45 = .55. By reckoning the plain spray has the same area as the full one, so Medium is about 100 % and Low about 55 %.
5. Look script waits for `__pt1` (`pt1-look.mjs` 16): **holds**. It also reads `__pt1` at 32, 35 and 47, and its build folder is fixed to `_scratch_review/pt1/game-a` (line 6), so it needs more than the handle to run on a joined build.

### Staging risks

- All ten paths are new files: no diff, no other task's lines, no line-ending change.
- `src/kit/painted-foliage.ts` imports three and `WIND` from the committed `kit/wind.ts`. `src/worlds/first-words-foliage.ts` imports types from the kit file only. Neither needs an unlanded task. The kit file names no person or place of the game.
- `tools/probes/pt1-page/main.ts` line 16 imports OR1's unlanded plan. `tsconfig.json` includes only `src/**/*.ts`, so the type check is not broken; the page does not build until OR1 lands.
- `pt1-wire.py`: its anchors are in today's `court-place.ts` (lines 7 and 358) and no value is read before it is made. Its second part imports LT1's light plan; build copy only.
- `TASK-PT1-NOTES.md` and `quality/pt1/` are outside the status lists. The stager must check them. The two .gitignore files do not exclude them.

### Missed

- Nit, `painted-foliage.ts` 285, 296, 297: one random stream serves all tiers, and the tiers draw different amounts from it (no twigs on Low, 3 side lumps for 4, fewer sprays). Boughs and pad places are equal on every tier, but lump places and leaf tones are not. So Low is the same tree and paints, not the same pads leaf for leaf. A stream per pad would mend it. TQ1-D5 is still answered.
- For the wiring, `painted-foliage.ts` 293 and 343 with `src/city/play.ts` 150: the play turns each canopy mass into a ball of its widest radius. PT1's masses are flat pads, so the balls stand well above and below the leaves (about 1.4 m against about .8 m for an end pad). A made thing can be kept out of open air under or between pads. No effect until wired.
- For the wiring, `pt1-wire.py` 20: the old tree is only hidden. Its near model is still loaded on High and Medium (`court-place.ts` 308) and never seen.

None of these holds the landing.

**Final verdict: land with notes. PT1 before, or together with, OR1 and JN1.**
