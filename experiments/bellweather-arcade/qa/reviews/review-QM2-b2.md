# QM2: review for landing (24 December 2026)

**Verdict: land-with-notes.** No defect found that blocks the landing. One small colour fault to mend next round ("black star" comes out pale grey). The newest lines have been type checked (says the notes) but not seen running.

Judged by reading only. Nothing was started.

## What was read
- `TASK-QM2-NOTES.md`, `docs/briefs/task-QM2.md`, `_scratch_review/sup/followup-AS1F.txt`.
- The diffs of `dream.ts`, `painted-life.ts`, `run/early.ts`, `run/warden.ts`, `tools/probes/qm2-look.mjs`; and, to check what QM2's lines lean on, those of `kit/say-line.ts`, `kit/compile.ts`, and parts of `main.ts` and `first-run.ts`.
- `run/early.ts` whole; the parts round the changes in the other source files.
- Sheets opened: `batch1b-844x390`, `light-844x390`, `light-1920x1080`, `lifts12-844x390`. Logs: `J.txt`, `K.txt`, `look4.txt`, `N844.txt`, `N1920.txt`, `I-after.txt`, `M844.txt` (searched or read in part).

## Files
| File | Stage | Reason |
|---|---|---|
| `src/dream/dream.ts` | whole | All 15 added lines carry QM2. The other names on them (HN1, AS1, BP1, MI1, PL1, CR3) are row names or old marks. |
| `src/run/early.ts` | whole | All 5 added lines carry QM2. |
| `tools/probes/qm2-look.mjs` | whole | QM2's own probe. Its added lines have no mark. |
| `src/painted-life.ts` | by mark QM2 | Shared with CT1. |
| `src/run/warden.ts` | by mark QM2 | Shared with MF2. |
| `TASK-QM2-NOTES.md` | whole | QM2's own notes. It is outside the folders the status file covers, so whether git sees a change was not checked. |

### Hunks in `painted-life.ts`
- `@@ -175,6 +176,8 @@` is **mixed**: the `miraWas` line is QM2's. The next line, `mira.root.add(contactShade(mira.root.position))`, is CT1's. In the committed file `contactShade` takes no argument, so CT1's line without CT1's other hunks fails the type check. Take the QM2 line alone.
- `@@ -319,6 +322,7 @@` and `@@ -400,7 +404,8 @@`: QM2 only.
- `@@ -1,4 +1,5 @@` and `@@ -414,12 +419,7 @@`: CT1 only.

### Hunks in `run/warden.ts`
- `@@ -78,7 +79,7 @@` and `@@ -86,15 +87,16 @@`: QM2 only (4 lines). The second also holds SB3's old marks on lines QM2 rewrote.
- All other hunks are MF2's. The five added lines without a mark are in MF2's hunks. No mixed hunk.

## Does it do what the notes say (by reading)
- **A guess he has moved on from (TS4-R2):** yes. The guess now ends at any word said after it; the same word again keeps it. The logic logs agree (guess: no bell; same and alone: a bell).
- **A walker lets go of the place (TS4-R3):** yes; the logic log agrees.
- **A model that fails to load is asked for again (AS1-R6):** yes; asked twice when it failed once.
- **Taken words at least 12 px high, two a person on a low picture (SB3-R13), facing the lens (SB3-R5):** the code does it. Not seen in this form.
- **Mira's steps at her own speed (MF2-R2):** the code measures her real speed, so it is right with MF2's new walk and with the old one. Not seen.
- **Real keys reach a line opened by mouse or finger (BP1-D1):** the code does it, alone and together with SB3's own handler in `say-line.ts`. SB3's runs first; QM2's then takes itself away. Not seen: in `J.txt` all three key checks came out false, which the notes put down to the probe. The mended probe was still waiting for its slot at 01:16 (`K.txt`).
- **The keyboard's mark (HN1-D3):** half of a pair. Without SB3's lines nothing changes.

## AS1-R30 and AS1-R45: what the code says
- **AS1-R30, a glowing house's windows.** Seen as no warmer in build b-66b8975844b3. The log of that run shows why: "Lit", "Room" and "Lamp" are marked `keep` and had the same strength with and without the word. The code now multiplies the light of `keep` parts by `1 + glow * .7`, so 1.7 times for "glowing", in their own colour. The cream stone is `keep` too and grows by the same factor. By reading this answers the row. **Not seen; leave the row open.**
- **AS1-R45, a blue star gives no light.** Seen as blue but dull in the same build. The code now mixes a fifth of white into the light of a part that shines strongly, and raises its strength up to 2.2 times to make up for a dark colour. For "blue star" I work out about 1.9 times for the outer light. By reading this answers the row. **Not seen; leave the row open.**
- The sheets `light-*.jpg` show the build before these two changes. They are no evidence for them.

## Defects
1. **fix-next-round, `src/dream/dream.ts` line 258.** "black star" gives a pale grey, lit star. The word's colour is #26262e (`first-words-dream-words.ts` line 148). A fifth of white is mixed into the light and its strength goes to the cap of 2.2, so the star's outer light comes to about .47 of full in every channel, a light grey on the screen. Before this change its light was nearly nothing and it was dark. Suggestion, not tried: leave the white and the raise out for a colour with almost no hue and little light.
2. **nit, `src/dream/dream.ts` line 260.** The comment says a word never dims the light a thing has. It can: the strength is kept, but the light's colour is replaced by the paint's, whose strongest channel is under 1. "blue crystal star" (a colour and a lit material) gives about a quarter less light than "blue star".

No secret was found in what was read. No file shows a line-ending-only change.

## What a commit will hold
- Nothing QM2 added needs another task's unlanded line to compile.
- Three lines do nothing until another task lands, and are safe before that:
  - CM2: `run/early.ts` line 73 calls `seeSpeaker`, which stands only in CM2's lines of `src/main.ts` (line 1455). The call is optional.
  - SB3: `dream.ts` lines 139 to 151 use `onKeys` and `takeKeys`, only in SB3's lines of `src/kit/say-line.ts` (lines 219 and 221). Optional calls.
  - MI1: `dream.ts` line 494 leaves the drawing on the thing for MI1's `hold()`, which is not in `src/kit/compile.ts` yet.

## Standing points
- No new spoken line, no reworded line, no new fact about the world.
- No kit file changed. No new button.
- `least`, `small` and `few` sit in `run/warden.ts` beside SB3's older numbers of the same kind, not in `src/worlds`. Not worth holding for.

## Not verified
- Anything running. The type check after the split is the notes' word.
- The second light change (AS1-R30, AS1-R45), "glowing star", "gold moon", and a glowing thing that is not a painted model.
- The taken words at two a person. `lifts12-844x390.jpg` is of the older build with three a person; words lie on one another there on the Warden's robe.
- Whether the words were ever really mirrored after a cut, and whether they are not now.
- Mira's feet, the view turning to the gardener, the keys by mouse and finger, the phone's keyboard.
- `N844.txt` and `N1920.txt` hold no result yet. Those runs use a build from before the split of `first-run.ts`.

## Second reader

Judged by reading only. Nothing was started.

- **Defect 1, `src/dream/dream.ts` line 258, "black star" comes out pale grey: HOLDS.** The run log M844.txt gives the plain star's own light (Halo ffd27a x1.00, Star ce943a x1.00), so both count as shining. Black #26262e with a fifth of white is about .22 in every channel, and the raise reaches its cap of 2.2, so the Halo's light is about .47 and the Star's about .29, both grey. The committed line gives nearly none. Fix next round. Not seen.
- **Defect 2, `src/dream/dream.ts` line 260, the comment promises more than the code does: HOLDS (nit).** For "blue crystal star" the second step copies the paint's colour over the lifted light and keeps only the strength. The strongest channel is under 1 and the fifth of white is lost, so the light falls by about a quarter, more by brightness.

## Staging risks

- `src/dream/dream.ts`: whole is right. Every added line carries QM2. No new import. `onKeys` and `takeKeys` are typed as optional on QM2's own line, so it compiles without SB3.
- `src/run/early.ts`: whole is right. All five added lines are QM2's. `seeSpeaker` is typed on the spot and called optionally, so it compiles without CM2.
- `src/painted-life.ts`: by mark only. The hunk at line 176 is mixed: take the `miraWas` line, leave the `contactShade(mira.root.position)` line (CT1). CT1's import of `kit/foot-shade.ts` is a new file git does not know. A search for "QM2" picks the right lines; a search for "MF2" also hits CT1's lines.
- `src/run/warden.ts`: by mark only. QM2's four changed lines stand in two hunks of their own; the rest is MF2's, five lines of it without a mark. QM2's lines use nothing of MF2's.
- `tools/probes/qm2-look.mjs`: whole is right. It is QM2's own file, though its added lines have no mark.
- `TASK-QM2-NOTES.md`: read, no secret. The status file does not cover its folder.
- No diff is a line-ending change.

## Missed

- `src/run/early.ts` line 42 (small, fix next round): "the same word again is the same guess" compares the whole line with the bare word. Say "a bell" in the closed shell, then "a bell" again before the gardener answers: "a bell" is not "bell", so `saidAt` moves past `said`, and line 34 drops the guess. The bell he was right about never comes. With the committed line (`saidAt > w.from`) it did come, so this is a small step back. The probe only tried the bare word. Mend: compare the words without fillers and signs, or look for `early.word` among the words said.

Checked and harmless: three.js copies `userData` through JSON when a thing is copied, and `src/court-scene.ts` line 325 can copy an offered thing after `userData.drawing` is set (I did not trace who calls it). What `compileObject` returns is only two plain values and functions, so the copy gets `{k, done}` and nothing breaks. `play-making.ts` makes its own copy before `compile` in both places. MI1 should call `hold` on a drawing only if it is there.

AS1-R30 and AS1-R45: the code answers both by reading (`keep` lights grow by 1 + glow * .7; a strong light in a dark colour is lifted and raised). The light sheets show the build before that. Leave both rows open.

## Final verdict

land-with-notes: nothing found that should hold it; the "black star" and the "a bell" repeat go to the next round.
