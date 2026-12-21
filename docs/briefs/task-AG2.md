# Task AG2: the arranging game's second pass (the wheel's look, the shell, the way on) and the leftovers of 21 December

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
The design is `docs/briefs/task-AG1.md`; what is built is `experiments/bellweather-arcade/TASK-AG1-NOTES.md`
(commit `fdf2383`). Keep your own `TASK-AG2-NOTES.md`.

**Not to be started until the PC has memory.** On 21 December from about 10:20 every game run lost its WebGL context
("The graphics didn't come back") because the machine was out of committed memory. Before your first run read
`\Memory\Committed Bytes` against `\Memory\Commit Limit` (PowerShell `Get-Counter`): with less than 8 GB between them,
stop and report; close no program you did not start.

## Why

Desmic wants the wheel "visually attractive", the play fun for its own sake, and nothing on screen that reads as a
card from a website. The supervisor's review of AG1's stills (`quality/ag1/`) found the faults below. Nothing here
is accepted by Desmic yet; he reviews the level whole.

## What to do, in this order; finish and watch each on the RTX (High, muted, 844x390 and 1920x1080) before the next

1. **Zip while the wheel is open.** He stands washed pale pink and half see-through
   (`quality/ag1/1920/07-wheel-open.png`). He is the player's body and the wheel is at his chest: he keeps his own
   colour and solidity; the light is the wheel's, not his.
2. **The wheel itself.** At 1920x1080 it is small in the frame and at 844x390 the captured pictures cannot be told
   apart. Size it by the screen's short side so a picture is recognisable at 844x390; the piece under the pointer or
   at the top grows and shows its name; when it turns, the pieces keep even spacing (they bunch at one edge now);
   the three kinds (words, pictures, moments) read apart by more than the rim's colour. The row above it and the
   ghost of what it will make must not hide Zip or the thing the row is aimed at.
3. **The yellow drum.** In the court's first view the making place by the channel (a stone basin under a teal cone
   in `quality/mt1/p4-on/court/first-1920x1080.png`) is a solid bright yellow drum in
   `quality/oa1/after9/first-1920x1080.png`. Find what draws it (`&pieces=0`, `&oa=0`, the dream's own states) and
   say whose it is; if it is the pieces' or the dream's, make it a light of this world or take it out.
4. **The shell.** From outside it the whole view is a whitewash (`quality/ag1/flow-844`, frame 05): the camera must
   stay inside with Zip, and the shell must read as a thin pale skin with the city seen through it, not as fog.
   The thin place is behind the bell arch and hard to see: try it on open ground (your `-0.8` candidate), watch it,
   and keep the one that a player who was not told can find by looking.
5. **After it opens.** Walk the real run from the Warden's scene through the shell to the seal and the Gate; nothing
   of the old way on (Mira's page, the seal) may be lost or doubled by the shell.
6. **Stalls.** A capture of the ringing bells still costs about 470 ms. No capture may hold a frame longer than
   50 ms: warm what it needs while the player is walking toward the thing.
7. **The supervisor's unwatched edits** (in `src/first-run.ts`, `src/zip/zip-expressions.ts`,
   `src/worlds/first-words-run.ts`): Zip's `dread` face at the `refuse` step and `loss` at `fall`
   (`an5-scene.mjs --what warden --at 36,39,41,43 --step 1 --extra "&simlife=1"`, 1920x1080: his eyes are open and on
   Mira, his mouth is not smiling); the Warden comes no earlier than 90 s and Mira's page comes loose after four
   makings and a minute. Watch both, put stills in `quality/ag2/`, and say plainly whether each reads. Adjust the
   face's numbers if it does not; do not change the timing without saying why.

## Constraints

- Rules, pieces and words are data (`src/worlds/first-words-pieces.ts`); kit code names no game content.
- Nothing of the pieces draws or runs during a directed scene or the film (your predecessor's fix: keep it).
- The inner story is never a mechanic (`docs/DIRECTING.md` rule 1): a captured moment is a piece of the world, never
  a key made of a person's feeling.
- Keep each file's line endings. No git changes, no subagents, no voice generation, nothing downloaded.
- Before moving or removing any folder, look for links inside it: build copies under `_scratch_review` hold a link
  named `node_modules` to the game's own, and a recursive remove deletes through it.
- One game window at a time, by the lock in `_scratch_review/gamelock`; close every browser you open.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

What the player can now do and see, before and after stills at both sizes, the numbers (frame time with the wheel
shut and open, the longest capture), what is weak, and what you never saw running.
