# AS1: review for landing (24 December 2026)

**Verdict: land with notes.** The third round is one data file, five models with their record, probes, and the scripts that build the models. It compiles against the committed text by reading and needs no other task. Nobody has seen any of it in the game yet. Two things get worse for the player with the taller house (defects 1 and 2); both mends are in other tasks' files.

## What I read
- `TASK-AS1-NOTES.md`, `docs/briefs/task-AS1.md`, and the last review and follow-up (`sup/review-AS1F.txt`, `followup-AS1F.txt`).
- Whole: every diff whose INDEX line names AS1 (eleven), `src/worlds/first-words-made.ts`, `src/kit/made-things.ts`, `src/city/play-rides.ts`, `tools/probes/as1-wire-split.py`.
- Whole: `made_kit.py`, `run.sh`, `generator-requests.md`, and the scripts for boat, house, moon, bird and kite.
- Part and object names inside `boat.glb`, `dog.glb`, `moon.glb`, `bird.glb`; bounds inside `boat.glb` and `house.glb`.
- Sheets opened: boat, boat-outlines, house, moon, kite, bird, dog-sit.

## Whose lines
Only `src/worlds/first-words-made.ts` holds AS1's own source lines. In the other files INDEX lists, "AS1-R2", "AS1-D4" and the like are the numbers of review findings. The lines belong to whoever wrote them:

| File | Hunks (new-file line) naming AS1 | Owner of those lines |
|---|---|---|
| `src/city/play-making.ts` | +184, +253 | QM1 |
| `src/city/play-place.ts` | +18, +72 | WL1 |
| `src/city/play-problems.ts` | +1, +130 | QM1 |
| `src/city/play.ts` | +117 (speaker), +290 | QM1 |
| `src/city/play.ts` | +151 | WL1 |
| `src/court-scene.ts` | +188, +291 | CM2 |
| `src/dream/dream.ts` | +80, +255, +269 | QM2 |
| `src/worlds/first-words-play-making.ts` | +30 | QM1 |

Do not stage any of these for AS1.

`first-words-made.ts` has three hunks (@@ -8, @@ -36, @@ -61), all AS1's. The two added lines with no mark are the second half of the dog's sit and the first line of the boat's moves. Both are plainly the same change. The file can go whole.

## Files to land
**Whole**
- `src/worlds/first-words-made.ts`: sizes of bird, house, moon and boat; the dog's sit; the boat's two wings.
- `public/props/made/boat.glb`, `house.glb`, `moon.glb`, `kite.glb`, `bird.glb`: changed models. They must land in the same commit as the data file. The old boat has no `WingL`/`WingR`, and the new sizes are for the new models.
- `public/props/made/PROVENANCE.json`: the record of source and licence. All eleven models say "modelled in code for this game by Claude; no generator, no outside model or texture", "project-owned".
- `tools/probes/as1-build.sh`, `as1-look.mjs`, `as1-wire.py` (known) and `as1-wire-split.py` (new): AS1's own probes. The few unmarked lines are in the same hunks as marked ones.

**Whole, but the prepared status does not cover these folders** (I could not tell which files changed): `TASK-AS1-NOTES.md`, `authoring/props/made/` (scripts and `generator-requests.md`), `quality/as1/`. All are AS1's.

**Models the code loads:** dragon, dog, cat, fish, tree and star are not in the public status, so they are committed and unchanged. The flower is built in code.

**Licences:** `public/kits/LICENSES/README.md` covers third-party files, and says the rest of `public/props/` is original work made by the scripts in `authoring/`. Nothing there needs a new entry.

**Keep out:** `authoring/props/made/__pycache__/` (ignored by git) and `tools/probes/bash.exe.stackdump` (a crash dump, nobody's).

## Is it the reworked boat?
Yes. `boat.glb` holds `Hull`, `WingL`, `WingR`, `Seat`, `Stand`, `MarkL` and `MarkR`, and no `Sail`. Its file size matches the third round's build record (69,812 bytes). `Stand` is at (-.95, .45 up) from the hull, as the notes say, for LW1. The bounds give about 2.2 m of height, so it is shown at scale 1 as said. The sheet shows no mast and no cloth, two wings, a forked stern, red and gold, and the light under the keel. From the side the two wings overlap and still read as one sail; the notes say so and plan a fourth round.

## Defects
1. **Fix next round. `src/worlds/first-words-made.ts:12` with `src/city/play.ts:256`.** At 3.6 m the house reaches 2.06 m from its middle (1.397 in the file x 1.475). `tickLow`, which takes a standing thing out of the lens's way, skips everything over 2 m (`r > 2`, committed text). The 2.7 m house was under that. So: say "house", then walk until it stands between the lens and him. It no longer steps aside and the lens can look at or through its wall. Mend: raise that limit in play.ts (CM2 or QM1).
2. **Fix next round. `src/worlds/first-words-made.ts:12`.** "House" as the first word at 844x390: the 2.7 m house was already cut off at the foot (AS1-R31) and this one is a third taller. The committed placing holds a first thing within about 3.3 m of him on a phone (`beside` in `placeFor`, play.ts). WL1's unlanded line lets a standing thing go further off (4.4 m), so the house is better landed with WL1 or just after. It does not need WL1 to compile. The framing half of AS1-R31 (QM1) is not in play.ts's diff.
3. **Fix next round. `authoring/props/made/run.sh:6`, `batch.sh:4`.** Both call `tools/lib/heavy-gate.mjs`, which git does not know yet (it is the supervisor's). From a fresh checkout without it, no model can be rebuilt. The game is not affected. Land that file in the same batch.
4. **Nit. `src/worlds/first-words-made.ts:12`, `build_house.py:3`.** The remark says the door is 1.95 m; by the file's numbers and the notes it is 1.99 m.
5. **Nit. `authoring/props/made/generator-requests.md:19`.** It still describes the second round's house ("a door ajar").

## The claims, as far as reading goes
- Every part the new moves name is in the models I searched (boat, dog, moon, bird).
- The boat's wings open outward when it goes: the signs are right for both sides.
- The dog's sit is folded with its rump on the ground in `dog-sit.jpg` (Blender only).
- "All of AS1's lines in others' files have landed" holds: moving parts (play.ts), the seat (play-rides.ts), the empty old wing beat, and the colour lines (dream.ts) are not on added lines of any diff.
- Zip's small lights are gone from boat, house, kite and bird. Until MW1's mark lands, those four carry no sign that he made them.

## Standing points
No spoken line is added or changed. No button. The data is in `src/worlds`; no kit file is touched. No diff shows a whole file changed by line endings. No secret found.

## Not verified
- The third round in the game, at either size. The look runs were still waiting for the game lock at 01:16 (`_scratch_review/as1/r4-844.txt`, `r4-1920.txt`). The sheets are Blender only.
- Those queued runs hold a build from before the split of play.ts.
- Any of it moving, ridden, or in a colour ("red kite", "blue boat"); how the kite and moon look by day in the game; speed; a real phone.
- That the scripts rebuild the shipped models exactly; the type check.
- Which files under `authoring/`, `quality/` and the notes git sees as changed.

## Second reader

By reading only, 24 December 2026. No program was started.

1. **House over the 2 m limit: holds.** `house.glb` reaches 1.397 forward and is 2.440 high, so at 3.6 m it reaches 2.06 m. `measure` (play.ts) takes the farthest side, and moves the middle only when it is more than .5 m off (here .17). `tickLow` (play.ts:256, text that is already committed) skips `r > 2`. By reading, the house never steps out of the lens's way. The boat is also over 2 m (2.14), but it floats, and floating things were skipped before too: nothing new there.
2. **Taller house cut off on a phone: holds, as likely, not proven.** Committed `placeFor` gives a first thing on a phone `max(2.6, r + 1.3)` = 3.36 m, and each metre beyond costs 4. WL1's added line makes it 4.4 m. No still of the 3.6 m house exists, so how much is cut off is not known.
3. **heavy-gate.mjs not in git: holds.** status.txt line 294 is `??`; run.sh:6 and batch.sh:4 call it. Only rebuilding models is affected, not the game.
4. **Door remark 1.95: holds (nit).** 1.35 x 1.475 = 1.99. The next line's "4.1 long" is 4.18 in the build record.
5. **generator-requests.md:19 out of date: holds (nit).** It says "a door ajar"; build_house.py folds both doors flat on the walls.

## Staging risks

- `src/worlds/first-words-made.ts`: three hunks, all AS1's. The two unmarked added lines are the second half of the dog's sit and the first line of the boat's moves. Stage the file whole; staging by mark would drop them. Not a line-ending change. It imports types only, from files with no unlanded change in what it uses.
- The five models, `PROVENANCE.json` and the data file must be one commit. With the old boat, `WingL`/`WingR` are not found and skipped without a word; with the new boat and the old data, `Sail` is.
- `tools/probes/as1-look.mjs`, `as1-wire.py`: a few unmarked added lines in AS1's own hunks. Take the files whole. `as1-build.sh` now picks the new `as1-wire-split.py`, so land both.
- `tools/lib/heavy-gate.mjs` (supervisor's) should be in the same batch.
- `authoring/props/made`, `quality/as1`, the notes: the prepared status does not cover them. Check git status first. Leave out `__pycache__`.
- The AS1 numbers in play.ts, play-making.ts, play-place.ts, play-problems.ts, court-scene.ts, dream.ts and first-words-play-making.ts are review findings on other tasks' lines. Stage by "(task AS1", never by "AS1" alone.

## Missed

- `src/city/play.ts:190` (WL1's unlanded `placeWhole`) with `src/worlds/first-words-made.ts:12`: where no good place is found, a new thing is made at .85, .72 or .61 of its size. A house at .85 has a door 1.69 m high, lower than he is (1.9), which undoes the reason for 3.6 m. Not a reason to hold AS1. WL1 should know it when both are in.
- Nothing else found that should hold it.

Checked and in order: every part named in the changed moves is in boat, dog, bird, kite and moon. `boat.glb` has `Stand` on the hull at (-.95, .45 up), `Seat`, two wings and no `Sail`: it is the reworked boat. Nothing else in `src` looks for this boat's `Sail` (speech-puzzle.ts has its own). The wall ride chooses how a thing carries by its properties, not by a part called "Wing", so the new wings do not make the boat tow him; LW1's use of `Stand` falls back when there is none, so neither task needs the other. All eleven models have source and "project-owned" recorded in `public/props/made/PROVENANCE.json`; LICENSES/README.md covers `public/props/` as original work.

Not verified: the third round in the game at any size (`r4-844.txt` was still waiting for the lock at 01:22; no stills folder). The cat, tree, dog, dragon, fish and star scripts were seen only in their function lines. No type check.

**Final verdict: land with notes.** One commit for data and models; the house's limit in play.ts and its first look at 844x390 come next.
