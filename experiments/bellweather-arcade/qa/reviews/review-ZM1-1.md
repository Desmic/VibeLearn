# ZM1: review for landing (24 December 2026)

**Verdict: land with notes.** The code, the model files and the three new clip files must go in together. Nothing in it waits on another task. Two things to mend soon: Meshy's licence record and provenance for this body, and his back on Low.

Judged by reading only. No program was started.

## What I read

- `TASK-ZM1-NOTES.md`, `docs/briefs/task-ZM1.md`, the ZM1 parts of `TASK-FT1-NOTES.md`.
- Whole diffs: `cell-skin.ts`, `cloth-strip.ts`, `living-patterns.ts`, `clip-library.ts`, `stage-clips.ts`, `zip-hero-look.ts`, `zip-body.ts`, `zip-expressions.ts`, `zip-motion.ts`, `zip-senses.ts`, `zip-v3.ts`, `zip-v5.ts`, `zm1-look.mjs`. In `main.ts`, `wall-ride.ts` and `film/cast.ts` I read the hunks that name ZM1.
- Whole files: the `src/zip` files above, `zip-v4.ts`, `cell-skin.ts`, `clip-library.ts`, `zm1-back.mjs`, `zm1-gait.mjs`, `leap_clips.py`, `meshy.txt`.
- Pictures `quality/zm1/22`, `23`, `26`, `27`.
- Which files git knows: `status.txt`, `status-public.txt`, and the path names inside `.git/index` (searched as text).

## Whose hunks

| file | hunks | whose |
|---|---|---|
| `src/kit/cell-skin.ts` | all | ZM1. The two unmarked lines (the raised edge, the plate glow) are the same change |
| `src/kit/cloth-strip.ts` | all | ZM1 |
| `src/kit/living-patterns.ts` | the one hunk | ZM1; the two unmarked lines are the function it changes |
| `src/people/clip-library.ts` | the one hunk | ZM1 (IM1, JG1 and LW1 are only named as users) |
| `src/stage-clips.ts` | the one hunk | the v5 switch, marked ZM1 |
| `src/worlds/zip-hero-look.ts` | both | ZM1 |
| `src/zip/zip-body.ts`, `zip-expressions.ts`, `zip-senses.ts` | all | ZM1 |
| `src/zip/zip-motion.ts` | all | ZM1; unmarked lines are its `still` option and a line split in two |
| `src/zip/zip-v3.ts`, `zip-v5.ts` | all | ZM1; unmarked lines are parts of the same edits |
| `src/main.ts` | `@@ -240,9 +260,9 @@` only | MIXED in the diff as saved: line 263 is ZM1's switch, line 265 (`couldNotLoad()`) is UI1's. An unchanged line lies between, so `stage.py`, which cuts hunks with no context, parts them by mark |
| `src/city/wall-ride.ts`, `src/film/cast.ts` | none | LW1's and HA1's; they only mention ZM1 |

No file shows a line-ending rewrite.

## Does v5 as the default work in a fresh clone?

Yes, if the changed files below land with the code. Every path the code loads for v5 is known to git:

| loaded | tracked | changed now |
|---|---|---|
| `/characters/zip-v5.json` | yes | yes |
| `zip-v5.glb`, `zip-v5-mid.glb`, `zip-v5-low.glb` | yes | yes |
| `zip-v5-plates.png`, `-plates-1k.png` | yes | yes |
| `zip-v5-form`, `-normal`, `-face`, `-face-normal` `.webp`, each also `-1k` | yes | yes |
| `zip-v5-clips.json` | yes | yes |
| `meshy-feel.json`, `zip-ual-clips.json`, `ual-acting.json` | yes | no |
| the fallback `zip-v4.glb`, `zip-v4.json` | yes | no |
| `zip-idle-clips.json`, `zip-leap-clips.json`, `zip-ride-clips.json` | **no, new** | must land with `clip-library.ts` |

The three new clip files hold every clip name the notes and `clip-library.ts` promise (6, 7 and 10 clips).

Code and models belong together: the new hair (20 locks), the eyelid line in `zip-v5.ts` and the new plate pictures were made for each other.

## Does it do what the notes say?

As far as reading can tell, yes.

- **Feet.** `stride` is 0, so the opening of the legs is skipped for v3, v4 and v5. The hips are raised by what the lowest sole would go under the ground. It is measured before it is added, and the hips go back to the kept pose each frame, so it cannot pile up. It fades out while a stop holds the feet. I looked for a leap or a landing being lifted by mistake: the leap clips keep both ankles above their standing height, so no.
- **Less motion.** A clip acted once ends at once; a held or looped clip stands in its named frame; the cross-fade is skipped.
- **Failed file.** Any picture or the model failing gives v4.
- **Scarf round other people.** At most two people, five thick lines each; the store of ten fits. Their bones are only read.
- **Switch.** No `zip=` gives v5, `zip=v4` the old body, `zip=v3` as before.

## Defects

**ZM1-R1, fix next round. Licence and provenance of the body everybody now sees.** `public/kits/LICENSES/meshy.txt` ends with task AS4 and never names Zip v5, its model task or its four motions. `authoring/characters/ai/zip-v5/fbx-20261223/SOURCE.txt` holds the task ids and points at `meshy.txt` for the licence, but that folder is not in git, so a fresh clone has neither. Also, `meshy.txt` line 6 says Meshy's embedded identifiers must not be removed. The raw v5 model carries them (`meshy:AIGenerated`, `Provider`, `System`, `ContentID`), `zip-v4.glb` carries them on as `meshyXmp`, and `zip-v5.glb` has none. Its low copy has only a one-line source text without task ids. Mend: a "Used as (task ZM1)" entry in `meshy.txt` with the ids from `SOURCE.txt` (can go in at this landing), and the packet put back in the three GLBs, as v4's build does.

**ZM1-R2, fix next round. His back on Low.** `src/kit/cell-skin.ts` line 68 (and 132, 135, 138). On carved bodies `calm` quiets the plates on his back so that the fine cells take over. On Low the fine cells are not drawn (lines 71 and 140), but `calm` still is. State: `quality=low`, seen from behind, which is the normal play view. The plates' relief drops by three quarters, their seams by 85%, their own shading by most, and nothing replaces them: a nearly plain pale back. Low is meant to be the same look drawn cheaper. The before-and-after picture (`quality/zm1/26`) was drawn on High only. Likely mend: `calm` 0 when `low`.

**ZM1-R3, nit. Old comments.** `src/people/clip-library.ts` line 22 says the v5 clips load "only with `zip=v5`"; `src/main.ts` lines 27 and 28 still call v4 the default.

**ZM1-R4, nit. No asset budget.** `tools/asset-budgets.json` has entries for v3 and v4 and none for v5 (170,037 triangles on High).

## Still open, known, not caused here

- **Planted feet slide in a run.** ZM1 did not take FT1's gaits: the `Sprint` clip above the jog, one clock by the ground covered, slower while a foot is down, his legs there sooner at a start. At 4.8 m/s, the pace FT1's `main.ts` wire will bring, he runs on the jog clip played fast, and planted feet slide. FT1 says its gaits go in before or with that wire. They have their own fault: letting go in the middle of the stick slips more. The wire is not in this landing.
- His hips rise and fall 25 cm in the jog clip, before and after.
- **The pale ring at his hips** in `quality/zm1/22` and `23` is the word wheel's chest ring: `src/city/pieces-place.ts` line 44 puts it .85 m up, his own ring is at 1.18. Another task's file. Why it was lit in those pictures is not known.

## Files to keep out

- `authoring/characters/ai/zip-v5/` (raw Meshy GLB and FBX files): not in git now. `meshy.txt` says raw files stay out. The notes in `SOURCE.txt` say Meshy deletes its copies about 26 December, so this folder on drive E may be the only copy: do not clear it.
- `src/city/wall-ride.ts`, `src/film/cast.ts`: other tasks' work.

No raw Mixamo file is part of this. The bone names in the raw Meshy rig follow Mixamo's naming; the motions are Meshy's or made by hand.

## Other tasks

ZM1 needs nothing from an unlanded task. The other way round, these need ZM1 landed first or with them: JG1 (`src/city/leap-place.ts` asks for `zipLeap`), LW1 (`src/city/wall-ride-try.ts` asks for `zipRide`, and `wall-ride.ts` plays those clips), HA1 (`src/film/cast.ts` uses the `still` option).

## Not verified

- That it compiles or draws: read, not run. The notes report a clean type check in the worker's copy, not in the joined checkout.
- The last mends (feet, back) have never been seen in the game or on the RTX. The feet were measured on bones only, the back drawn in software.
- The second tuning of his hair after a stop: not seen.
- The new surprise and curiosity colours in a real talk: not seen.
- The scarf keeping out of other people's arms: shown by calculation only; the game run never brought them together.
- No timing on any tier. On High and Medium the fine cells are now worked out twice for many pixels of him (two sizes blended), where it was once.
- The `authoring` folder is not in the status lists. `idle_clips.py`, `leap_clips.py` and `ride_clips.py` are not in git's list. Whether the older scripts there differ from what is committed I could not see; the notes say several were changed on 23 December, so stage them too.

## Second reader

Read only; no program was started.

- **ZM1-R1 holds.** `public/kits/LICENSES/meshy.txt` ends with task AS4 (line 70 on) and never names Zip v5. A text search finds `meshyXmp`, `AIGenerated` and `ContentID` in `zip-v4.glb` and none of them in `zip-v5.glb`. One correction: High and Low (Medium not searched) do carry a one-line source ("Meshy (Pro, customer-owned, private licence): authoring/characters/ai/zip-v5 ..."), written by `build_zip_v5_rig.py` line 262. It points at a folder git does not hold and has no task ids. The text entry costs nothing: add it in this landing. Ids, from `SOURCE.txt`: model 01a29faa-ba11-765e-8f9c-0fc3fffa5836, rig 01a29fac-748f-732d-b086-eaf8c69ce4d9, motions 01a29fad-aedb-714e-91de-652221e4fc44 (idle), 01a29fad-b522-71d1-857b-636c2d35f130 (cast), 01a29fad-b96c-764a-98ad-a451142a73e9 (landing), 01a29fad-c92e-7636-aa2f-845236fa96c1 (making).
- **ZM1-R2 holds, and is wider than Low.** `cell-skin.ts` line 68 sets `calm` on every carved body; lines 71 and 140 leave the fine cells out on Low; nothing in `zip-body.ts` or `zip-v5.ts` turns `calm` off for Low. See "Missed" 1 for High and Medium. "Nearly plain" is a little strong: in the software picture the V-shaped plate lines still show faintly from afar.
- **ZM1-R3 holds (nit).** `clip-library.ts` line 22 says "only with `zip=v5`"; `main.ts` lines 27 and 28 still call v4 the default. `main.ts` lines 258 and 262 also still say v3 is the default.
- **ZM1-R4 holds (nit).** `tools/asset-budgets.json` names `zip-v3.glb` (line 97) and `zip-v4.glb` (line 98), no v5 file.

## Whose lines, and imports

- Read all 13 diffs of ZM1's known files. Every added line is ZM1's. The marks HA1, FT1, MF2, AF1, IM1, JG1, LW1 and ZN1 on them only name who asked, or are old. No whole-file line-ending change.
- Imports: `zip-v5.ts` uses `loadZipV4`, `ZIP_V4_OPTS` and `ZIP_V4_EXPRESSIONS`; their files are committed and the names do not come from another task's added line. `nonPerturbedNormal` exists in the installed three.
- `zm1-look.mjs` uses `prep` of `tools/probes/lib/player.mjs`. That file has a large unlanded diff, but `prep` stands on unchanged lines there, so it is committed. `zm1-back.mjs` and `zm1-gait.mjs` import `tools/lib/offline-chrome.mjs`, which git knows. No dependency on another task.
- Files loaded for v5: `zip-v5.json`, three GLBs, ten pictures, `zip-v5-clips.json`, `meshy-feel.json`, `zip-ual-clips.json`, `ual-acting.json`, and `zip-v4.glb` and `.json` as the fallback. All are in git's index. The v5 ones are changed and must land. The three new clip files are not in the index and must land with `clip-library.ts`.
- No raw Mixamo file is in the list.

## Staging risks

- `src/main.ts`: take only line 263 (and the old line it replaces). Line 265 (`couldNotLoad()`) is UI1's and needs UI1's import from `lost-screen.ts`. Look at the staged diff.
- `public/characters/`: name the 15 v5 files and the 3 clip files one by one. Some 40 other changed models there are other tasks'.
- `authoring/characters/`: add the ten scripts of `zip-v5/` by name. `authoring/characters/ai/zip-v5/` (raw Meshy files) is not in git, and I found no rule naming it in the root `.gitignore`, so adding the whole folder could take it in.
- Code and the v5 GLBs and pictures go in one commit: the 20 hair locks, the lid line and the plate pictures belong together.

## Missed

1. `src/kit/cell-skin.ts` lines 68, 72 and 73: on High and Medium too, the fine cells are gone at the play's distance while `calm` still quiets the back plates. The cells stop growing at 1.04 cm (line 72) and fade out by .62 of a cell a pixel (line 73). Worked out by hand at 4.2 m with the 56 degree lens: about 7% of their strength at 1920x1080, none at 844x390 (pixel ratio 1.5 or 2). The third panel of `quality/zm1/26` shows it on High: paler and flatter than before, no cells. A mend for Low alone will not cure it: let `calm` fade with `cellK`. By reading and arithmetic; not seen on the RTX. Next round, not a hold.
2. `TASK-ZM1-NOTES.md` lines 196 and 234 say the switch is "NOT in the checkout" and the last mends are "in my copy only". Both are in the checkout now. Nit.

Still open, not caused here: at 4.8 m/s (FT1's wire) he runs on the jog clip played fast (`zip-motion.ts` line 138) and planted feet slide. ZM1 took only the closed stride, plus its own lift of the hips. Not taken: the `Sprint` clip, one clock by the ground covered, the earlier legs at a start. FT1 wants its gaits in with or before its wire. The hips' 25 cm bounce also stays.

Not verified: that it compiles, any look on the RTX, frame time, and whether the older authoring scripts differ from what is committed.

**Final verdict: land with notes.** Nothing found that should hold it; write the `meshy.txt` entry in the same landing.
