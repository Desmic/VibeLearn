# HA1: review for landing (24 December 2026)

**Verdict: land with notes.** By reading, the code does what the notes say, compiles on what is committed, and mixes with nobody else's lines. One condition is not met yet: the notes say (supervisor, midnight) that it lands after run i1920 has shown the strike and the scarf at 1920x1080. That run was still queued at 01:12, so nobody has seen those two scenes at that size on the final build (b-e14af1c5d869).

## What was read
- `TASK-HA1-NOTES.md`; the follow-up list `_scratch_review/sup/followup-HA1F.txt`.
- The diffs of cast.ts, sash.ts, ground-ripple.ts, first-words-film.ts, way-dress.ts, facade.ts, zip-motion.ts and the probes ha1-film, ha1-skip, ha1-stage. For the names used: the diffs of real-people.ts, clip-library.ts, people-acting.ts, film-sound.ts, opening-film.ts, lib/player.mjs.
- Whole on disk: cast.ts, ground-ripple.ts, people/body-motion.ts, ha1-low.mjs, ha1-sound.mjs. sash.ts only as its diff.
- Sheets opened: f3-844-strike, f3-844-scarf, f3-844-handover, f3-844-low-strike, f3-844-skips-less-motion, f3-1920-skips, f3-v5-844-strike. The other f3 sheets were not opened.
- Logs: hskip, i1920, iskip, isound; h844 and hlow by search.
- The brief `docs/briefs/task-HA1.md` exists and was not read.

## Files to stage whole
| File (under experiments/bellweather-arcade/) | Why |
|---|---|
| src/film/cast.ts | Every hunk is HA1's. The FS1 and ZM1 in the marks are only named inside HA1's comments. Unmarked lines are part of the same changes (the import of findClip, limbs, the log line, the curly blocks, stanceOf). |
| src/kit/sash.ts | Every hunk is HA1's (R20 to R23). Names no person or place of the game. |
| src/kit/ground-ripple.ts | Every hunk is HA1's (R13, R14, R24). Names no person or place of the game. |
| src/worlds/first-words-film.ts | Every hunk is HA1's (R16, R17, R26). Two unmarked lines (`struck`, the 57.8 key) belong to them. No spoken line changes. |
| tools/probes/ha1-film.mjs, ha1-skip.mjs, ha1-stage.mjs | HA1's own probes; the changed lines are mostly unmarked but plainly its own. |
| tools/probes/ha1-low.mjs, ha1-sound.mjs | New, marked HA1. |
| TASK-HA1-NOTES.md, quality/ha1/f3-*.jpg | HA1's own. Neither is covered by the status lists, so their git state was not checked. |

## Keep out (they name HA1 but are not its lines)
- src/city/way-dress.ts: the one hunk is WL1's, answering HA1-R25.
- src/facade.ts: hunk @@ -198 is WL1's (HA1-D4); the hunks @@ -412 and @@ -437 are CM2's.
- src/zip/zip-motion.ts: all ZM1's (HA1-R4, FT1-D1 are the findings it answers).
- src/film/film-sound.ts, src/opening-film.ts: FS1's.

## What it needs from others
Nothing in order to compile. `addFeelings`, `findClip`, `curl`, `idle`, `directed`, the sound's `arrival / hush / strike / whole`, and the probes' `prep` are all in committed text (none is an added line of a diff). `still` in the kneel calls is ZM1's unlanded option; the calls go through a plain object type, so without ZM1 it is ignored and HA1's own `settle()` does the work, as it did in the landed version. The less-motion pictures were taken in the shared checkout, probably with ZM1's change in; HA1 without it was not seen.

## Defects
None blocks landing.

1. **Fix next round. src/film/cast.ts:510 (`jump`), with 335.** The strike now starts a recorded cower on each of the film's crowd; only the cue `looks5` (51.75 to 52.7 s) takes it off. A skip clears the cues and jumps to 61.1 s, where `looks5` is too late to fire. The clip is 3.3 s long, played at 1.35 to 1.85. So after a tap between about 50.3 and 52 s those people stand behind the finished Zip with their arms over their heads, faces happy, for up to about 2 s of the 2.3 s hand-over shot. The skip stills are taken after control is given, so they cannot show it. Mend: `a.p.play?.(null, ...)` for the crowd in `jump`.
2. **Fix next round. src/kit/ground-ripple.ts:35 and 42 (HA1-D5, known, open).** The cut sides of the plates look olive at 50.65 to 51.3 s on High and Low, not the paving's warm stone. Seen in f3-844-strike and f3-844-low-strike. The supervisor allowed the one-colour mend after the queued runs.
3. **Nit. src/film/cast.ts:177 (HA1-R22).** The scarf's ends are meant to be 1.2 times his own two tails. `buildGift()` runs at build (442) before anything has called `scarfOn`, which is what finds the tails, so `tailLines()` is always empty there. The ends are always the fallback .60 and .48 m, for v4 and v5 alike. They are shorter than before, and read well in the 844 sheet; but nothing is measured.
4. **Nit. src/film/cast.ts:369 with 70.** `ch.braced = true` does nothing: the child's own `act` always calls `applyPose`, never `brace`. If her stance has her arms out at the strike, she keeps the old waving look HA1-R16 was to cure.
5. **Nit. src/worlds/first-words-film.ts:98 to 101.** `struck` was put between the ripple's comment and `ripple`, so that comment now describes the wrong line.
6. **Nit, from the pictures (HA1-R16, partly mended).** At 50.65 to 52.0 s the court's man at the right holds one open hand up and still reads as greeting. The flower-haired woman's grin is in her model (AS4).

## Standing points
- No spoken line is new or reworded. The word "across" is only held higher in the frame. Nothing explains what was seen.
- New behaviour for the owner to see: the townspeople cower with their arms over their heads at the strike, and look shocked from half a second before it.
- No new button. No secret found. No diff rewrites a whole file by line endings.

## Not verified
- The strike and the scarf at 1920x1080 on the final build (i1920 queued). The only 1920x1080 sheet of this round is the skips at 50.7 and 51.5.
- The skip at 58.9 on High without less motion (Chrome did not start; iskip queued). It was seen with less motion at 844x390.
- The sound of the arrival: no recording exists (isound queued). Nobody has heard it.
- HA1-R15 and R27: coded, not checked by the worker. R18 is noted as open in the ledger, though cast.ts:376 now has its line (`ease5`).
- True motion: only stills were looked at. Phones not tried.
- The type check (0 errors, notes) and the Low timing (about 3,000 ms before, 34.7 ms after) are the worker's; not repeated. The Low timing was read on an earlier build (b-53e2928e30f8), two loads of three.

## Second reader

By reading only; nothing was run. Read: the diffs of cast.ts, first-words-film.ts, sash.ts, ground-ripple.ts, the three known probes, way-dress.ts, facade.ts, zip-motion.ts, opening-film.ts, film-sound.ts, clip-library.ts and lib/player.mjs; the files themselves for cast.ts, sash.ts, ground-ripple.ts, first-words-film.ts, opening-film.ts, ha1-low.mjs, ha1-sound.mjs, body-motion.ts and part of real-people.ts; the notes; seven sheets.

1. **Holds.** cast.ts:510, a skip leaves the crowd in the cower. `jump` clears the cues and lands at 61.1 s; `looks5` (51.75 to 52.71) is then far more than .5 s late, so `once` marks it fired and does not run it. `ease5` calls `idle(null)`, which stops only the waiting clip, not `Cower` (real-people.ts:315). The clip runs to its own end. The window is a little wider than the review says: about 50.4 to 52.7 s. While the film plays the clip runs at 40 % pace (line 334 `still` .6, body-motion.ts:154), so most of it is still to come when the player taps. The clip's length (3.3 s) is the review's figure, not checked.
2. **Holds.** ground-ripple.ts:35 and 42, olive sides. Plain to see at 50.65 and 50.95 in f3-844-strike.jpg and f3-844-low-strike.jpg.
3. **Holds.** cast.ts:177, the scarf's ends are never measured. `tails` is null until the first `scarfOn`, which comes at 50.4 s; `buildGift` runs at build (442). The ends are always .60 and .48 m.
4. **Holds.** cast.ts:369, `braced` does nothing for the child. Line 70 replaces the act made in `mk` and always calls `applyPose`. How much it shows was not seen.
5. **Holds.** first-words-film.ts:98 to 101, the ripple's comment sits over `struck`. Comment only.

## Staging risks
- No added line of another task in cast.ts, sash.ts, ground-ripple.ts, first-words-film.ts or the three known probes. FS1 and ZM1 are only named in HA1's comments. No whole-file line-ending change.
- Imports: `addFeelings`, `findClip`, `mixamoStory`, `directed`, `curl`, `idle`, the sound's four cues and the probes' `prep` are on no added line of the diffs, so they are committed. `Solid` is in sash.ts: cast.ts and sash.ts must land together, and so must cast.ts with first-words-film.ts (`struck`, `after`) and ground-ripple.ts (`screen`). The clips Cower, KneelIdle and KneelUp are in public/characters/mixamo-story.json, which is not in the status list, so unchanged.
- `still` (ZM1's) goes through `o?: object`: it compiles without ZM1 and is ignored. No dependency.
- way-dress.ts, facade.ts, zip-motion.ts, film-sound.ts, opening-film.ts: rightly kept out. No line is HA1's.
- The type check was run on the shared checkout, not on what the commit will hold.

## Missed
- cast.ts:334 and 335: the crowd's `still` is .6 at the strike, so the cower plays at 40 % of the pace written in CROWD_STRUCK (1.5 becomes .6). They duck slowly and are eased out of it after about a quarter of the clip. Nit, for the next round, with defect 1: set `still` to 0 from the strike until `looks5`.
- The broken dark lines on the paving (HA1-R25, HA1-D4) are still in HA1's own new sheets (f3-844-strike, f3-844-scarf, f3-844-handover). Their mends are WL1's lines in way-dress.ts and facade.ts. If HA1 lands first, the film still shows them. Older than HA1; for the notes.
- The supervisor's condition in the notes (line 104) is still open: i1920 was still waiting in line at 01:18. The review names it but its verdict does not make it a condition.
- No spoken line is new or changed; "across" is the same word. Nothing explains what was seen.

Final verdict: **land with notes**. No code reason to hold. Before the commit, the strike and the scarf have to be seen at 1920x1080 on this code (i1920, or the joined build's stills), unless the supervisor lifts that condition.
