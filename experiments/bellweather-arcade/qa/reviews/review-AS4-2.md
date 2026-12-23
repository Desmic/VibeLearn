# AS4: review for landing (24 December 2026)

**Verdict: land with notes.** The 41 model files, `lighter.json`, the scripts and the sheets can land as one set. No source file is touched and no other task's lines are mixed in. The full models change the game's picture at landing. That change is wanted, but it has been seen only in Blender.

## What I read and looked at
- The notes, the brief, the earlier review (`qa/reviews/review-AS4.json`), and `people-as4.md`.
- In the working copy: `mend_people_as4.py`, `mend_elder_as4.py`, `mend_cloth_as4.py`, `build_thistle_as4.py`, `lighter/calm.py`, `lighter.py`, `look.py`, `sheets.py`, `table.py`, `far-distances.json`, `lighter.json`, `meshy.txt`, `tq1-wire.py`. No diff was prepared for the authoring files, so I read them whole and cannot list hunks.
- Sheets: calm-cloth-1 to 4, faces-1 to 4, thistle-for-desmic, all-fourteen, baker-farther, baker-poses, elder-poses, warden-onesided, warden-close.
- `.git/index`, searched for names only.

## Does landing change the game?
Yes. `src/people/real-people.ts:151` loads `/characters/<who>.glb`, so the twelve townspeople and the elder change at once: calmer cloth, new shut lids, steadier mouths, the elder's scarf. This was asked for (`docs/reviews/AAA-BAR-20261223.md`, line 290, order line 20). Rigs and `<who>.json` are unchanged. The `-low` and `-far` files are loaded by nothing until TQ1.

## Person by person, was against now (full and low, standing, in Blender)
| person | judgement |
|---|---|
| baker | Better. The patchwork back is now broad folds, the floating red scrap is gone, the open mouth is a curve and not a box. The low back is plain. |
| gardener | Slightly better. Leaves and flowers kept. The shut lids are clearly darker than the skin. The square corner of the open mouth remains. |
| tuner | Better. The robe back is calmer, the woven scarf is kept. |
| weaver | Better in front. The full back lost its thin red and gold lines and is quiet; the low back is nearly plain. The lids are clean but paler than the skin round them. The mouth is a lens now, not a box. |
| kiter | Little change. The cape is kept; its pattern is soft in low. |
| child | Better. Clean lids where they were torn. |
| twists | Better. Stray scratches gone, trims kept. |
| braid | Better. The ragged lids are gone; they are darker, like make-up. The ear lobe looks held. |
| topknot | Little change on the vest. Lids better. The ragged edge of the open mouth remains. |
| cloud | Little change. Lids better. |
| seagreen | Better coat. The right lid still has faint upright marks, mostly under his hair. |
| tails | Better. The wrap is calmer. The lids are the darkest of all, with a clear rim. |

I saw no new hole, no grey or pink lid and no damaged hand. The thin line that lay across the open eyes of most of them is gone.

## Does lighter.json match the files?
As far as reading can tell, yes. For all 41 changed files the colour picture's byte size written in `lighter.json` was found inside the matching GLB, and a wrong number was not found in the control. Total file sizes, triangles and the SHA-256 values were not checked. Its `about` text is out of date (defect 3).

## Files
Stage whole, all AS4's:
- `public/characters/`: the twelve and the elder, each full, `-low`, `-far` (39 files); `warden-low.glb`, `warden-far.glb`; `lighter.json`.
- `authoring/characters/people/`: `mend_people_as4.py`, `mend_elder_as4.py`, `mend_cloth_as4.py`, `build_thistle_as4.py` (the last must go with `mend_cloth_as4.py`, which reads its lid functions out of it), `lighter/calm.py`, `lighter/lighter.py`, `lighter/look.py`, `lighter/sheets.py`, `lighter/far-distances.json`.
- `TASK-AS4-NOTES.md`, `authoring/concepts/people-as4.md`, `quality/as4/` (calm-cloth, faces, farther, eyes-mouth, onesided and thistle sheets are new to git or not found in its index).

Keep out:
- The 13 changed `.blend` files, by the rule. They are already tracked by git, so `git add -u` or `git commit -a` would take them. The notes do not give their sizes.
- `thistle.blend`, and the `mira-before-mf1` / `mira-before-mf2-20261223` files, which are not AS4's.

## Defects
1. **Fix next round.** `authoring/characters/people/mend_cloth_as4.py:59-62` and `lighter/lighter.py:294-295`. Both start from `<who>.blend`. If the `.blend` files stay out, the ones in git are older than the GLBs that land. On a fresh clone, `lighter.py baker low` makes a copy with the old patchy cloth and torn lids, beside a mended full model. `lighter.json` names that `.blend` as the source. Either commit the 13 (they are tracked already) or record where the right ones are kept.
2. **Fix next round.** `mend_people_as4.py:23` and `:115-118`. It always opens `_scratch_review/as4/before-full/<who>.blend` when that exists, then writes over the public GLB and the `.blend`. Running `mend_people_as4.py braid` again now would silently undo braid's calm cloth and new lids. It needs a stop or a warning.
3. **Nit.** `lighter/table.py:34` writes a fixed `about` text: looked at from 7, 12 and 18 m, "24 and 30 are estimates". The notes and the `-farther` sheets say 24 and 30 m were looked at. TQ1 reads that file.
4. **Nit.** The far distances (`lighter/far-distances.json:2-5`) were judged before the cloth round. `baker-farther.jpg` and `baker-poses.jpg` still show the old patchwork and the red scrap. The present full and far copies were not compared at distance.
5. **Fix next round, known to the worker.** `baker-far.glb` has dark blots on the back and the baker's and weaver's backs are nearly plain in low and far. No player sees this until TQ1.
6. **Nit.** The shut lids of braid, tails and gardener are darker than their skin with a clear rim (`faces-1`, `faces-3`, `faces-4`). Seen for a moment in a close view. Better than before.
7. **Nit.** `quality/as4/thistle-for-desmic.jpg` says the baker's calmer cloth is "not in the version you play". That stops being true at landing.

## Thistle
Not in `public/` or `src/`. The sheet is honest about what is not final. `public/kits/LICENSES/meshy.txt` already covers the 24 lighter copies; she must be added there when she is used.

## Keys
A search of the scripts and JSON under `authoring/characters/people` for keys, tokens and addresses found nothing.

## Not verified by reading
- Any of it in the game: its light, tints, blinking in motion, the elder walking, a phone, speed or memory.
- That rest shape, bones, weights and shape order are as before, and the lid and scarf measurements in the notes.
- File sizes, triangles and hashes in `lighter.json`.
- The third-round far copies: no sheet in `quality/as4/` that I opened shows them.
- `_scratch_review/as4/thistle/wire.py`: outside this landing, not read.
- What changed line by line in `lighter.py`, `look.py`, `sheets.py`, `far-distances.json`: no diffs were prepared. Line endings of these were not checked either.

## Second reader

AS4, read 24 December 2026. Read whole: the notes, the four new scripts, calm.py, lighter.py, look.py, sheets.py, table.py, far-distances.json, lighter.json, people-as4.md, meshy.txt. Looked at: calm-cloth-1 to 4, faces-1 to 4, thistle-for-desmic, baker-farther.

1. **Holds.** The .blend files left out leave git behind the models. `lighter.py:294-295` opens `people/<who>.blend`; `mend_cloth_as4.py:59-62` copies that same file as its start when `_scratch_review/as4/before-cloth` is absent. All 13 are " M" in status-public.txt, so git has the older ones.
2. **Holds.** `mend_people_as4.py:23` opens `before-full/<who>.blend` when it exists; lines 115-118 write the public GLB and the .blend. Nothing stops it. It bites on this PC, where that folder is; on a fresh clone it would start from the .blend instead.
3. **Holds, on the worker's word for the far copy.** The notes ("third round") name the blots on baker-far. No sheet I opened shows the far copy after the cloth round. The plain low backs of baker and weaver are plain to see in calm-cloth-1 and 2.
4. **Holds.** baker-farther.jpg still shows the old patchwork, so her 24 m was judged on the older files. The elder and the Warden had no cloth round, so their distances are not touched by this.
5. **Holds.** `table.py:34` writes "looked at from 7, 12 and 18 m, so their 24 and 30 are estimates"; `look.py:137-142` renders 12, 18, 24 and 30 m and baker-farther.jpg shows them. lighter.json line 2 carries the old text.
6. **Holds.** Darker lids with a rim are clear on tails, braid and gardener (faces-1, 3, 4). Still better than the torn ones.
7. **Holds.** The sheet reads "the baker's calmer cloth is new too, and not in the version you play".

Pictures, person by person: "now" is as good as or better than "was" for all twelve. I saw no new hole, no grey or pink lid, no damaged hand. The thin line across the open eyes is gone. The gardener's square mouth corner and topknot's ragged mouth were there before.

## Staging risks

- `authoring/characters/people/`: do not add the folder, and do not use `git add -u` or `commit -a`. That takes the 13 tracked .blend files; adding the folder also takes thistle.blend and the four mira-before-* files. .gitignore stops only `*.blend1`.
- `public/`: do not add the folder. The same status list holds other tasks' props, `voice/lines.json` and `silence.wav`. Name the 41 GLBs and lighter.json.
- `mend_cloth_as4.py` and `build_thistle_as4.py` must go together: the first cuts its lid functions out of the second's text (lines 21-26) and stops without it.
- The 39 people files and lighter.json are one set: lighter.json records the full models' hashes.
- Other names the scripts use are in unchanged tracked files: build_meshy_person.py (setup, mouth_line, smooth, tri_uv, coords, LID, _PX, STAGES) and tools/lib/heavy-gate.mjs. No game source imports any of this, so the type check is not touched.
- Line endings: no CR in any .py or .json under authoring/characters/people. No diffs were prepared, so whether a whole-file change exists could not be checked.

## Missed

- **For the notes, look at it in the game.** The new lids were seen only fully open and fully shut. `look.py:126-129` sets blink to 1. The game holds them part-way: `src/people/real-people.ts:485` lowers `blink` a little whenever a person looks down, and every blink passes through the middle. The lid moves in a straight line from a fold 2.5 mm under the skin (`build_thistle_as4.py:153`) to a place before it, so half-way it could cut through the painted eye. Not shown to fail; not looked at for the twelve. Thistle's script does take a half-shut still.
- **Limit of the evidence.** For a shut eye `look.py:51-59` and `:133` work out new lid normals before the still is taken. Such stills cannot show whether the normals stored in the GLB, which the game uses, are right. The faces sheets look like these stills; I could not confirm which script laid them out.
- **Nit.** `TASK-AS4-NOTES.md:102-103` still asks for the 24 lighter copies to be added to meshy.txt. They are there (`public/kits/LICENSES/meshy.txt:70-75`, not in the changed list).
- **Nit.** `mend_cloth_as4.py:62` has the same trap as defect 2 for the next round: it always starts from `before-cloth`, so running it after any later mend undoes that mend.

No key, token or address was found in the scripts or JSON under authoring/characters/people.

Not verified: file hashes, sizes, triangles, bones and weights; anything in the running game.

Final verdict: **land with notes**. Look once at the twelve blinking and looking down in the game's own light.
