# TS4: review for landing (24 December 2026)

**Verdict: land with notes.** No blocking defect found by reading. One condition: nobody has a picture of the redrawn shell. Watch it close and open once on the RTX before the commit. If its shader does not compile, the shell is simply not there.

## What I read

- `TASK-TS4-NOTES.md`, `docs/briefs/task-TS4.md`, `docs/RESPECT-THE-PLAYER.md`, and the note to TS4 in `sup/inbox/TS4.txt`.
- The ten source diffs whose marks name TS4: nine whole, `main.ts` only round its one TS4 mark. The `ts4-look.mjs` diff as well.
- Whole: `trap-place.ts`, `pieces-place.ts`, `kit/blank.ts`, `first-words-pieces.ts`, `play-loss.ts`. In part: `piece-wheel.ts`, `seal-place.ts`, `inward-place.ts`.
- Stills `r2-older-1920.jpg`, `r2-beyond-844.jpg`, `r2-seal-844.jpg`; part of the log of `ts4/f3/older-1920`.
- Nothing was run.

## Files

| File | How | Why |
|---|---|---|
| `src/kit/blank.ts` | whole, new | TS4's. `trap-place.ts` imports it, so it must go in the same commit. It names nobody and no place in code; its header comment cites two docs. |
| `src/city/trap-place.ts` | **whole, not by mark** | Every changed line is TS4's. The `shade` line (now line 74) has no mark. `stage.py` would leave the old one, which uses `f1` and `f2`; those no longer exist, so the shader would not compile. |
| `src/worlds/first-words-pieces.ts` | **whole, not by mark** | TS4's (`draw.at` replaces `draw.out` and `draw.into`). Two comment lines have no mark. Must land with `trap-place.ts`. |
| `src/kit/piece-wheel.ts` | whole | All TS4's. |
| `src/city/seal-place.ts` | whole | All TS4's. The SM1 mark is old text on a line TS4 rewrote. |
| `tools/probes/ts4-look.mjs` | whole | TS4's probe. It has no marks. |
| `src/city/pieces-place.ts` | by mark | Shared with PL1, see below. |

`pieces-place.ts`, by the diff's hunks:
- `@@ -96`: TS4 only.
- `@@ -141`, `-161`, `-177`, `-256`: PL1 only.
- `@@ -184`: **one line holds both** (`let hold ... at?` is PL1's, `none = 0` is TS4's).
- `@@ -194`, `-309`: both tasks, on separate lines.

`stage.py` cuts without context lines, so only the `let hold` line is truly mixed. Staged for TS4 it also brings PL1's optional field `at?`, which is harmless alone. TS4 does not need PL1.

Keep out for TS4 (the TS4 mark there is old, or is only a reference):
- `src/run/early.ts`: all five changed lines are QM2's rewrites.
- `src/city/inward-place.ts`: the line "from TS4" is WL1's. The rest is WL1's and SB3's.
- `src/painted-life.ts`: QM2's and CT1's.
- `src/court-scene.ts` and `src/main.ts`: CM2's lines that mention a TS4 finding.

## Does it need another task's lines?

No. The names it uses (`PIECE_PICTURES`, `settle`, `sealed`, `saying-face`, the wheel's `faces`) are in files where no unlanded line adds them.
Others need TS4: `play-return.ts` (SV1) calls `trap.close(() => 1)`; AF1 needs `close(lead, from)`; `leap-place.ts` reads `window.__vlShell`.

## The special points

**Nothing solves the shell for the player.** The restless gestures are not in the game. TS4 only offers a fact, `window.__vlShell.waited`: seconds without a touch, a key or a turned view. In `src` only `leap-place.ts` reads that object, and not `waited`. So a player who waits a minute still sees nothing new. The gestures are described for ZP1 in the notes, and ZP1's notes do not mention them.
For when ZP1 builds them: "looks toward the bells" and "lays a hand on the thin place" come close to pointing at the answer. Judge that then.

**The answer is not told.** `drawIn` moves only a right thing the player has made himself. `bearAside` runs only after the shell has opened. No line was added or reworded. Nothing talks down.

**ZM1's request.** `src/city/pieces-place.ts` line 44 is now `const chest = () => o.zip().clone().setY(o.zip().y + .85);`. It is unchanged from what is committed: neither TS4's nor PL1's unlanded work. By the file's header it is from AG1. TS4 has not made ZM1's change. `src/dream/dream.ts` line 79 has the same `.85` for the tap that opens his line. Change both together, or the hold and the tap sit at different heights.

## Defects

1. **fix next round: `src/city/pieces-place.ts` line 213.** Shut in with no piece, press and hold his chest with a finger or the mouse. He hums and the ring flickers, as meant. Then on release the say line opens. The new line sets `gate.busy = false` while the finger is still down. `dream.ts` hears the release first (it registers its listeners before the play is built), finds the wheel not busy, and opens the line. The comment says "nothing opens". Only the Space key was tried. Mend: leave `gate.busy` alone there; the release already clears it.
2. **nit: `src/city/pieces-place.ts` lines 124 to 126.** Open the wheel where the top picture's name would cross a hanging sign, with no face there. The name goes above and now stays there. Tap another piece into the row: there is no room above, so the name is hidden until the wheel turns. Before, it went back under the piece.
3. **nit, once HN1's gamepad lands: `src/city/trap-place.ts` lines 220 to 222.** `waited` hears keys, pointers and the mouse wheel. The pad's stick goes through the joystick's `vector` and sends no event (`src/hands.ts` line 226). A player walking with a pad for a minute counts as waiting, so ZP1's gestures could start under his hands.

## Not verified

- The redrawn shell. The notes name build `b-cfd693708085` but list no still from it. I found no `forming` or `waits` log in TS4's `frames`, `f2` or `f3`. The shells in the stills I opened show the old web. Read only, the shader's names and sums look sound.
- `close(lead, from)` with a real `lead`. AF1's notes say it was not yet built with TS4's shell.
- `waited` counting up and falling back to 0.
- The seal's older words giving way in every exchange. The seal stills are from `b-eb73bb6f7879`, before that change, and still show words over one another.
- The cost of `lookRound` and its rays (the whole scene, up to 16 rays when a thing is drawn in). It may cost a long frame at the moment of the answer.
- Types: the notes say `tsc` was clean on the shared checkout, not on what this commit will hold.
- The whole run did not finish past the dark arch on the Intel lane (page stall, cause unknown).

No secret found. No file shows every line changed.

## Second reader

TS4, 24 December 2026. Read only; nothing was run.

1. **Holds.** `src/city/pieces-place.ts` line 213, a chest hold with no piece. `dream.ts` puts its window listeners up (line 158) before it builds the play (line 492), so its release runs first. By then `gate.busy` is already false, `canOpen()` is true, and line 154 opens the line. The tick (line 330) does not set `busy` again. A captured moment keeps `busy` true until the release, so leaving line 213's `gate.busy = false` out is the right mend. Fix next round.
2. **Holds (nit).** `src/city/pieces-place.ts` lines 122 to 126, a name that went above because of a sign. With a row set out, `room` is false. The side can only change under .95 openness, so `st.up` stays true and the name is hidden each frame (`piece-wheel.ts` line 319 shows it again, line 126 hides it again). It needs the same piece to stay at the top.
3. **Holds (nit, for later).** `src/city/trap-place.ts` lines 220 to 222, a pad's stick is not heard. `src/hands.ts` line 226 gives the stick through `vector` and sends no event. No harm now: nothing in the game reads `waited`.

## Staging risks

- `src/city/trap-place.ts`: whole. All changed lines are TS4's; six have no mark, among them the `shade` line. By mark, the old `shade` line (with `f1`, `f2`) stays and the shader does not compile. BP1 and TS1 are only named inside TS4's comments.
- `src/kit/blank.ts`: new, whole, imports nothing. Same commit as `trap-place.ts`.
- `src/worlds/first-words-pieces.ts`: whole, same commit. It takes `draw.out` and `draw.into` away; I found no other reader of them in `src` or `tools`. `draw.by` stays (`src/run/early.ts` uses it).
- `src/kit/piece-wheel.ts`, `src/city/seal-place.ts`: whole, only TS4's lines.
- `tools/probes/ts4-look.mjs`: whole, no marks, all TS4's by content. The helpers it calls are in the committed `lib/player.mjs`.
- `src/city/pieces-place.ts`: by mark. Only line 202 is mixed; it brings PL1's optional `at?`, harmless.
- **`stage.py` starts from HEAD each time and writes the whole file into the index.** Run for TS4 and then for PL1 on `pieces-place.ts`, the second run throws the first one's hunks out. If both land in one commit, stage them in one pass, or put the whole file in (it holds only these two tasks' lines).
- No whole-file line-ending change in any of the diffs. No secret seen.
- Imports: every name used is in committed text or in TS4's own files. `depends_on` stays empty.
- `src/run/early.ts`: keep out. All five changed lines are QM2's.

## Missed

- `src/city/pieces-place.ts` line 125 (nit): once the wheel is open, a name never changes side for a face. If a passer-by walks behind the name while the wheel stands open, the name stays on the face until the wheel is turned or shut. The committed code moved it after .8 s. The side is also fixed at .95 openness, while the top piece is still stepping aside (`piece-wheel.ts` line 299), so it can be chosen for a place the piece then leaves. The comment shows the fixed side is on purpose, against swaying heads. Look at it once by the bells.
- `src/city/trap-place.ts` lines 223 and 279 (nit, for ZP1): "typing" means a focused text field. Opened by a finger, his line has no focus (`src/kit/say-line.ts` line 202, `noKeys`), and speaking into the microphone sends no key or touch. So a phone player thinking or talking with the line open counts as waiting. ZP1 should also ask whether the line is open.
- `src/city/seal-place.ts` line 135 (note): `sealed` at the win only stops the speakers' previews in committed code. A touch on them still sends words over the last line until WL1's line in `src/city/inward-place.ts` (222) lands. Not a reason to wait.
- `TASK-TS4-NOTES.md` is not in the first list, and the status lists do not cover it. Check that it goes in with the rest.

## The special points

- Nothing solves the shell or tells the answer. `drawIn` moves only a right thing the player has made, and Zip looks at the thin place only after that. `before` takes away an opening that came by itself. The restless gestures are not in the game. No line was added or reworded.
- ZM1: line 44 is `const chest = () => o.zip().clone().setY(o.zip().y + .85);`. It is committed and in nobody's unlanded lines; the file's header gives it to AG1. `src/dream/dream.ts` line 79 has the same .85. Change both together.

## Not verified by reading

- The redrawn shell. I read its shader and found no fault in names, types or constants, but no picture of it exists that I could find. CM2's `quality/cm2/r3-shell-844-b-74ea7ae210d7.jpg` still shows the old web. It must be watched closing and opening on the RTX before the commit.
- The types of the staged tree, and the cost of `lookRound` with its rays.

**Final verdict: land with notes**, once the redrawn shell has been watched on the RTX.
