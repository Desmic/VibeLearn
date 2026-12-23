# OR1: review for landing (24 December 2026)

**Verdict: land with notes.** The new files read soundly and nothing in the checkout calls them, so landing them changes nothing for a player yet. They need PT1's two plant files in the same commit or before it. Two faults should be mended before the wiring lands: the leaves slide off their boughs in a gust, and the isle can go bare when the lens moves away.

Judged by reading and by looking at pictures. One slip: I started one Bash call that ran only `true`, although the rules say to start no program. It read and changed nothing.

## Read and looked at

- Whole: the notes, the brief, `report-2.txt`, `see2.txt`, `tsc4.txt`, `gate-isle.ts`, `first-words-gate-isle.ts`, `build_gate_isle.py`, all six `or1-*` probes.
- What they lean on: PT1's `painted-foliage.ts` and `first-words-foliage.ts`; `kit/dress.ts`; parts of `terrain.ts`, `canopy.ts`, `quality.ts`, `island.ts`, `court-place.ts`, `way-dress.ts`, `run/gate.ts`.
- `quality/or1/isle-from-the-builder.jpg`: five moments at two sizes, from the game's own builder in stand-in light. The bough passes over the Gate, with sky over the roof in the arrival and drawn back. As the last picture opens the bough lies on the roof; with the lens higher there is a band of sky. The court's great tree is in the middle of the arch in the close pictures. It bears out the notes, and the counts match `see2.txt`.
- `quality/or1/crimson-three-ways.jpg`: Blender stills of lean, wave and grove, with the old picture, painting 34 and a plan. It bears out the choice offered.
- `quality/or1/crimson-lean-sky.jpg`: Blender stills of the chosen tree. The head stands against sky in the arrival and drawn back, and touches the crown in the two close pictures. The notes say so.
- `quality/jb1/walk-844-gate-1.jpg` and `walk-844-rest-gate-1.jpg`: the joined build. The notes say the isle was never seen in the game; these later sheets do show it. The old tree, ladder, walls and path of books stand there. The sheets are small and dark and hold no last picture, name or full arrival.

## Files

| File | Why |
|---|---|
| `src/city/gate-isle.ts` | OR1's, new, stage whole. The mark GT2 in it is only a mention |
| `src/worlds/first-words-gate-isle.ts` | OR1's, new, stage whole |
| `tools/probes/or1-blend.sh`, `or1-see.mjs`, `or1-see-sheet.py`, `or1-sheet.py`, `or1-sheet2.py`, `or1-wire.py` | OR1's tools, stage whole |
| `authoring/props/gate-isle/build_gate_isle.py` | OR1's, stage whole; it runs only with TN1's `town_lib.py` |
| `TASK-OR1-NOTES.md`, `docs/briefs/task-OR1.md` | papers, stage whole |

No changed known file carries an OR1 mark, so there are no hunks to split.

## Must land together

- **PT1.** `gate-isle.ts:2-3` and `first-words-gate-isle.ts:8-9` import from `src/kit/painted-foliage.ts` and `src/worlds/first-words-foliage.ts`. Both are new and unlanded. Without them the type check fails.
- **TN1, for the Blender script only.** `build_gate_isle.py:6` imports `town_lib`, which is new and unlanded. The game does not need it.
- `clearSight` (`canopy.ts`) and `quality` are in committed files with no pending diff.

## The special points

- **Models.** The isle needs none. Ground, path, walls, ladder and spring rim are cut in code, and the leaves come from PT1's kit. There is no `public/props/gate-isle/`, so nothing is missing from `status-public.txt`. The Gate's face files are AS2's and GT2's.
- **Who reads the data.** `src/city/gate-isle.ts` is OR1's builder, not GT2's.
- **The owner's words on "his bare isle"** are about something else. In `docs/DECISIONS-20261210.md:704` it is the taste after the ride, where a few things the player writes stay. OR1 does not build that, and landing OR1 does not answer it.
- **The lens** for the last picture is still an ask to GT2. GT2's review says its wire has slightly different numbers.
- **The wire script.** No value is read before it is made: `oldSolid` and `newIsle` are set at the top of `buildIsland`, before the first call. The seven `opts.solid(` calls it wants are there. It must run in both parts together.

## Defects

None blocks landing the unwired files.

**D1, fix before wiring.** `src/city/gate-isle.ts:112`, with PT1's `src/kit/painted-foliage.ts:283` and `:272`. A pad set by hand takes its share of the wind from its distance to the trunk; the bough under it takes it from the place along the bough. State: a full gust, about every 9 s, on the long bough. The pad at x 8.9 has a share of 1, the wood under it about .33, and the shader squares both. By my reckoning the leaves move about half a metre and the wood about 5 cm, so the leaves slide along the bough and dip onto it. On the short left boughs it is the other way round: the wood's tip moves further than its leaves. The kit's own words are "nothing comes off". The mend is probably PT1's, one line: give a set pad the share and phase of its nearest bough.

**D2, fix before wiring.** `src/city/gate-isle.ts:158-160`. Within 42 m of the isle's middle the old dressing is put away for good, but beyond 42 m the new isle is hidden too. State: the lens comes within 42 m once, then goes back past it (z below about 6 on the court's line, as in free play after the name). Result: neither the old ground nor the new is drawn, and the Gate stands over open rock. The isle also appears all at once at 42 m. I could not tell how often the level's lens crosses that line. Mend: keep at least the ground, walls and old tree drawn from afar once the old ones are away.

**D3, nit.** `src/worlds/first-words-gate-isle.ts:174-178`. Nothing solid stands at the ladder (x -6.5, z 44.9 to 43.5). State: in free play he walks north behind the west wall. Result: he walks through it.

**D4, nit.** `src/worlds/first-words-gate-isle.ts:156`. The text says the ladder stands only if the old man does. The supervisor settled that it always stands, and the builder always draws it. Whoever places people could be misled.

## Beside this task, for whoever stages the batch

`court-paint.ts` and `way-dress.ts` have diffs that only take lines away: WL1's landed mends (LW1-D1, HA1-R25). They are not OR1's. Staging them would undo those mends, so ask WL1 or WL2 first.

## New story facts

Somebody is at work in the old tree: a ladder with a basket on it. Fallen leaves and an old crimson tree stand at the Gate. No spoken line is new or reworded.

## Not verified

- Types: only the worker's own check says exit 0 (`tsc4.txt`), and that tree held other tasks' unlanded files.
- The isle at 1920x1080 in the game, in motion, on Medium and Low, and its cost (66,908 triangles on High by the worker's count, before shadows).
- The name over the dark ground, and the rim tree's shade under it.
- Walking into the walls, tree and spring, and through the old boards' places.
- Whether the lens fills with leaves inside the tall dark plants at the west rim. They lack the see-past-the-leaves treatment the trees have.
- D1 and D2 are from reading, not seen. Sound was not judged.
- The notes list no swifts, nest or bees as built, though the brief hoped for something alive beyond wind and falling leaves.
- Whether git keeps `quality/or1/`: the status lists do not cover that folder.
- No key, token or address was found in OR1's files.

## Second reader

OR1, the Gate's isle. By reading only, plus three picture sheets. No program was started.

- D1, leaves and bough take different shares of the wind (`gate-isle.ts:112`, `painted-foliage.ts:283` against `:272`): HOLDS. Pad at x 8.9: share min(1, 8.9 / 8) = 1. The bough there is a little over half way along, so its share is about .32. Both are squared in the shader, with a push of .55 m. By reckoning the leaves go about .5 m and the wood about .06 m. PT1's great tree has no hand-set pads, so only trees like OR1's show it. The mend belongs in PT1's kit.
- D2, the isle goes bare past 42 m (`gate-isle.ts:158-160`): HOLDS, and it is worse than reported. The first review could not say how often the lens crosses the line. The data says in every full play: the line on the court's axis is z 6; he starts at z 5.6 (`first-words-run-morning.ts:7`) with the lens behind him at about z 9 (PT1's look numbers), so the old ground can be put away as soon as its files are in. When he walks into the court the lens passes z 6 and the new isle goes too. The Warden stands at z 17.5 and the shots `low` (lens z 1.3) and `either` (lens about z 4.7) look toward +z, where the isle lies at z 48. Not seen; whether the isle is inside those frames was not worked out. The old builder also stopped drawing at 42 m, but its ground stayed. Mend before wiring.
- D3, the ladder is not solid (`first-words-gate-isle.ts:174`): HOLDS, a nit. He can go through the arch and west behind the wall; only the tree's foot (-5, 43, r .75) is solid there.
- D4, stale text about the ladder (`first-words-gate-isle.ts:156`): HOLDS, a nit. The plan's own comment (line 74) and the builder say it always stands.

## Staging risks

- `src/city/gate-isle.ts`, `src/worlds/first-words-gate-isle.ts`: need PT1's `src/kit/painted-foliage.ts` and `src/worlds/first-words-foliage.ts` in the same commit or before. Every name they import is there. `quality` and `clearSight` are in files with no pending diff.
- `authoring/props/gate-isle/build_gate_isle.py`: needs TN1's new `town_lib.py`, which leans on `authoring/props/way/way_lib.py`. That file is changed in the working copy, and its diff was not among those prepared, so I could not tell whether the script needs the change. A tool only; the type check is not touched.
- `tools/probes/or1-wire.py`: a tool. No value is read before it is made (`oldSolid` and `newIsle` go in right after `const g`, before the first call). The seven `opts.solid(` calls and the hedge line are there today, and so are both places in `court-place.ts`.
- No known file is in the list, so there are no hunks to split and no line-ending change to fear. No added line of another task was found in the new files.

## Missed

- D2 happens in every full play once wired (above). It should be named as a condition of the wiring, not only as a next-round mend.
- `tools/probes/or1-wire.py:12-15`: the `court` part has no test for the old game, while the `solids` part has one (`newIsle`). With `play=old` or `beat=` on the city level the old boards' and trees' solids stay but the old dressing is put away: unseen walls. The old game is frozen, so a nit for whoever wires.
- The first review did not carry over that GT2's wire leaves OR1's second ask open: the court's great tree stands in the middle of the arch, under the face, in "the two of them" and as the last picture opens. The sheet `isle-from-the-builder.jpg` shows it plainly. It is GT2's lens to move.

The sheet: five moments at two sizes. Bough over the Gate, sky over the roof in the arrival and drawn back, bough on the roof as the last picture opens. It bears out the notes. The model files: the isle needs none. The owner's "bare isle" is another piece (`DECISIONS-20261210.md:704`), as the first review says.

None of these holds the landing: nothing in the checkout calls the new code.

Final verdict: land with notes, together with or after PT1; mend D1 and D2 before the wiring lands.
