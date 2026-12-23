# AS2: review for landing (24 December 2026)

**Verdict: land with notes.** The models and scripts can land whole. Nothing in the committed game loads them, so its picture does not change. One record is missing (the licence line for `gate-face-r5.glb`), and the final paint of that file has not been seen by anybody in any still I could find.

Judged by reading and by looking at sheets. Nothing was run.

## What I read and looked at

- `TASK-AS2-NOTES.md`, `docs/briefs/task-AS2.md`, the status files and `diffs/INDEX.txt`. The index names AS2 nowhere: this task has no changed file under `src` or `tools`, so there are no hunks to sort.
- In `authoring/props/way/`, whole: `build_gate_face.py`, `build_way_door.py`, `build_seal_lodge.py`, `build_gate_arch_grown.py`, `way_lib.py`, `check_way.py`, `face_canvas.py`, `sheets2.py` to `sheets5.py`.
- `public/props/way/PROVENANCE.json`. GT2's and WL2's new files that load these models, and GT2's notes and wire script.
- There is no text diff on disk for the five changed Python scripts. I read them as they stand now, not against the committed text, so I cannot say line by line what changed or whether only line endings changed in any of them.

## What loads these models today

A search of `src` for the four file names finds them only in files git does not know yet:

| Model | Named in | State |
|---|---|---|
| `gate-face.glb` (and `gate-arch-grown.glb`) | `src/worlds/first-words-gate-face.ts:18` | GT2, new, wired by `tools/probes/gt2-wire.py` only |
| `gate-face-r5.glb` | `src/worlds/first-words-gate-face.ts:20`, only with `?gateface=r5` | GT2, same |
| `way-door.glb` | `src/worlds/first-words-creatures.ts:7` | WL2, new |
| `seal-lodge.glb` | `src/city/pool-life.ts:217` | IN1, new |

So landing the three changed models changes no picture in the committed game. They become visible when GT2, WL2 and IN1 are joined.

## Files

| File | Mark | Why it can be staged whole |
|---|---|---|
| `public/props/way/gate-face.glb` | changed | round four of the face; same names and keys by the notes |
| `public/props/way/gate-face-r5.glb` | new | round five, the accepted face |
| `public/props/way/way-door.glb` | changed | third round: the clump on the far corner |
| `public/props/way/seal-lodge.glb` | changed | third round: the vine starts under the eave |
| `authoring/props/way/build_gate_face.py`, `build_way_door.py`, `build_seal_lodge.py`, `check_way.py`, `way_lib.py` | changed | in this task's own folder; I saw no other task's mark in them |
| `authoring/props/way/face_canvas.py`, `sheets3.py`, `sheets4.py`, `sheets5.py` | new | first lines name AS2 |
| `TASK-AS2-NOTES.md` | not in the status lists I was given | the notes; land them if git shows them changed |

`build_gate_face.py` line 13 imports `face_canvas.py`: those two must land together.
Keep out: `authoring/props/way/__pycache__/` (already ignored by `.gitignore`).

Other tasks lean on this one, not the reverse: `authoring/props/town/` and `authoring/props/gate-isle/build_gate_isle.py` mention `way_lib` or these models. AS2 needs nothing from another unlanded task.

## Defects

1. **Fix next round. `public/props/way/PROVENANCE.json` lines 6 to 10: no entry for `gate-face-r5.glb`.** The file is not changed in the working copy, so the accepted face would land with no script, origin or licence recorded. It is the project's own work (made by `build_gate_face.py -- full r5`), so this is a missing record and not a licence problem. The entry for `gate-face.glb` also leaves out `face_canvas.py`. One line each; best added in the same commit.
2. **Fix next round (GT2's file). `src/worlds/first-words-gate-face.ts:18` loads `way/gate-face`, round four, by default.** The notes say round five was accepted as the Gate's face. A player who opens the joined game without `?gateface=r5` gets the plainer brass face. GT2 has to change `files.face`, or round five has to take the main name.
3. **Fix next round. The `f5-*.jpg` sheets show round five before its two mends.** They still have the red spot beside the nostril and crimson above the eyes; `face_canvas.py` lines 100 and 137 now paint violet-brown and amber there. The notes say plainly it was not rendered again. Whoever judges the face from these sheets judges paint that is no longer in the file.
4. **Nit. `face_canvas.py:159`:** run by itself it calls `canvas(1024)` without `five=True`, so the quick look always shows round four, never the accepted paint.

## The sheets

- `f4-844x390-in-shade`, `f4-844x390-in-light`: round three against round four at true size. Round four is calm and clear, but close to plain brass, as the notes say. The brow and mouth tell rest, asking and puzzled apart. Bears out the notes.
- `f4-1920x1080-in-shade`, `f4-1920x1080-in-light`: the same at 1920 (I saw them scaled down). Same finding.
- `f4-close-in-shade`, `f4-close-in-light`: the oval patch round the mouth is gone, the shut mouth is a thin line, the lids match the face. A thin line at the lower corners of the mouth's skin still shows in light, which the notes admit.
- `f4-views`: three-quarter and from below; the face holds from Zip's place. Bears out the notes.
- `f4-other-shapes`: let through, no entry, smirk, teeth and frown all read, and the smile thins to its corners. Bears out the notes.
- `f5-844x390-in-shade`, `f5-844x390-in-light`, `f5-close-in-light`: round four against round five. Clearly stronger paint; the mouth-corner line is gone in the close pictures. They predate the mends (defect 3).
- `f3-lodge-vine-844x390`, `f3-door-far-corner-844x390` (the change in the two other models): the vine now starts in a thick clump under the eave, and the door's bare corner has a clump of red leaves. Both bear out the notes.

## The painted face against the plain one, at 844x390

- **Eyes:** equally clear in both. The turquoise irises are the first thing one sees.
- **Brows:** a little weaker in round five. The dark brow lies on a dark red field, so at rest and in shade the two run together; the raised brow in "asking" still reads. The mend to violet-brown is also dark, so this is the thing to look at in the game.
- **Lids:** shut, they are smooth round domes in both. In round five they stand out more, as plain orange balls in a dark red field. Fine for a blink, weak for the long "asleep" look. The notes leave this for later.
- **Mouth:** the same in both, and clear: a thin line shut, a clean dark shape open.
- **Nose:** the red mark beside the nostril shows even at this size in the sheets. The script no longer paints it.
- Overall round five answers "Gate: painted" better: light forehead, orange middle, deep jaw. Round four looks like plain metal at this size.

## Owner's points

No spoken line, no story step and no screen element is in this task. No generator and no third-party asset was used, by the record. The open books at the temples and the nest on the eave are design details of the Gate. No secret was found in what I read.

## What I could not verify

- The insides of the GLB files: node names, the 16 keys, sizes, and that `gate-face.glb` is still round four byte for byte. The notes say `check_way.py` passed.
- That `gate-face-r5.glb` holds the two mends. The script does; the file's paint has not been seen.
- Anything in the game, in motion or with the voice. The notes say the same.
- What changed in the five Python scripts against the committed text, and their line endings.
- Whether the committed `gate-face.glb` is round two or round three.

## Second reader

Read and looked only; nothing was run.

1. **Holds. `public/props/way/PROVENANCE.json:6`, no entry for `gate-face-r5.glb`.** The list has five files and r5 is not one. The `gate-face.glb` line names `way_lib.py` only, not `face_canvas.py`. The top note (no generator, nothing downloaded) covers the folder in general, so it is a missing record, not a rights problem.
2. **Holds, in GT2's file. `src/worlds/first-words-gate-face.ts:18` and `:20`.** `src/city/gate-face.ts:51` falls to `F.files.face` when nothing is asked for, so round four shows by default. That file is new and unwired: nothing for AS2's commit to change.
3. **Holds, but smaller than written. `face_canvas.py:100` and `:137`.** The f5 sheets do show the red spot and the crimson, and no newer still is named. But the mends ARE in the landed file. The mended build's log (`_scratch_review/as2/log-r12-build_gate_face.py.txt`) exported 1,778,772 bytes. The kept unmended copy (`before5/gate-face-r5-unmended.glb`) has a 1,765,272 byte buffer, the file in `public` 1,765,592: 320 more, the same as the difference between the two exports (1,778,452 and 1,778,772). What stays open is only how the mended paint looks.
4. **Holds, nit. `face_canvas.py:159`.** `canvas(1024)` leaves `five=False`, so the quick look is always round four. The game and the build are not touched by it.

## Staging risks

- `build_gate_face.py:13` imports `face_canvas.py` (new): stage both together. `sheets3.py`, `sheets4.py` and `sheets5.py` read `sheets2.py`, which is already known to git and still has the `def ab(` they cut at. All other imports are Blender, numpy, PIL or `way_lib.py`. No file needs another unlanded task.
- `sheets3.py`, `build_way_door.py` and `way_lib.py` have CRLF; `build_gate_face.py`, `build_seal_lodge.py`, `check_way.py`, `face_canvas.py`, `sheets4.py` and `sheets5.py` have LF. With `core.autocrlf true` git stores LF for all, so I expect no whole-file change. There is no diff on disk for the five changed scripts: look at `git diff --stat` before committing.
- I saw no other task's mark in the scripts.
- `TASK-AS2-NOTES.md` is in neither status list. Check with git whether it is changed.
- The four models: named in `src` only by files git does not know (GT2, WL2, IN1). The committed picture does not change.

## Missed

- `TASK-AS2-NOTES.md:233` gives 1,778,452 bytes for `gate-face-r5.glb`. That is the unmended bake; the file to land was exported at 1,778,772. Somebody checking the size would think the wrong file landed. Fix the number.
- `TASK-AS2-NOTES.md:139` still tells GT2 to load `way/gate-face`, while line 244 says `gate-face-r5.glb`. GT2's default follows the older line. Correct line 139.
- `check_way.py` ran on the unmended r5 (its log says 1,778,452 bytes); I found no run on the mended file. By reading the GLB itself: all 16 keys are there in the noted order, and `GateFace`, both eyes, both irises, `GateCowl` and `GateGrown` are there. The door and the lodge also have all their named nodes. So this is a note, not a reason to hold.

## The painted face against the plain one, at 844x390

- Eyes: equally clear, the first thing seen. Mouth: the same in both, a clear line shut and a clear dark shape open.
- Brows: in shade at rest they run into the dark red under them in round five. Asking still reads, but leaves a large dark red area over the raised eye. The mend is also dark (violet-brown), so judge it in the game.
- Lids: round balls in both, more noticeable in round five. Weak for the long "asleep" look.
- Round five answers "Gate: painted" better. Round four is close to plain brass.
- Door and lodge: the added leaves are as the notes say.

**Final verdict: land with notes. Add the r5 licence line in the same commit and correct the two lines in the notes.**
