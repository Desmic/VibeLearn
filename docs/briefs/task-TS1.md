# Task TS1: the shell answers him (a player shut in can find the way out by looking)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-TS1-NOTES.md`; write the model you run as at its top. Read
first: `TASK-AG1-NOTES.md` and `TASK-AG2-NOTES.md` (the arranging game and the Warden's shell),
`TASK-FX1-NOTES.md`, and rows **B04 to B09** of `quality/av4/ODDITIES.md` (an outside reviewer who watched and
listened to this stretch).

## Why

- Desmic, 21 Dec, on the Warden's trap: "He purposefully gives an opening in that puzzle"; "He desperately wants
  to be corrected." The trap is the lesson and always has a way out. And: "Show, don't tell"; "all things should
  feel as part of the game where you never leave immersion"; "The gameplay should be fun, or else we fail."
- What a player meets today after the loss (FX1's measurements, the reviewer's rows): the shell is a wall 6.2 m
  round the court that looks like faint white web lines. He can say "bell" at the arch, the dark way reports
  solved and he says "Hear that? The walls rang back. Now I know where they are.", and then he walks on the
  spot against a bright transparent boundary: "No clear blocked response" (B09). Facing the bells on foot did
  not collect their picture and nothing says to aim closer or stand still (B04). The same spoken take repeats
  every 21 to 22 s while he is shut in and bell strikes pulse "like an alarm" (B08). A bubble's words did not
  match the voice heard (B06). A large aubergine wall behind the bells "reads like temporary scenery" (B05).
  The supervisor's own script did exactly this for five minutes and was taken for a frozen game.

## What to build, in order (finish and look at each before the next)

1. **The wall answers a push.** Where he walks into the shell it must respond at that place, at once: the web
   brightens and bows outward from his hands, a low held tone under it, his body shows effort and is pressed
   back a little (use his existing reactions). Three pushes in different places teach "this is a wall, and it
   is the Warden's". No text, no card.
2. **The thin place shows itself.** The way out exists (a bell rung at the thin place opens it in about half a
   second: `PIECE_TRAP` in `src/worlds/first-words-pieces.ts`). Make it findable by looking: the web is visibly
   thinner and slower there from anywhere inside, it stirs when any bell sounds, and a push near it answers
   differently (it gives). The Warden left it on purpose: it should read as left, not as a fault in the wall.
3. **A bell rung while shut in is heard by the shell, not by the dark way.** Today "bell" at the arch solves the
   dark and Zip says he knows where the walls are, while still shut in. While the shell is closed, a bell's
   ring should travel to the shell and show the thin place (item 2); the dark way keeps its own solving for
   when he can reach it. Keep his line for the moment it is true. Do not reword a voiced line (rewording
   silences it): move when it is said.
4. **Collecting a picture.** Facing the bells on foot must collect their picture if a player would say he was
   looking at them (the cone and hold in `src/kit/gather-pieces.ts`); when he is nearly looking, the thing
   itself should answer (a glint, a lean of the lens), so he knows to hold.
5. **Nothing nags.** While he is shut in no line or bark repeats within two minutes, and bell strikes do not
   pulse under speech (B08). If task DX1's recorder exists by then (`?trace=1`, `tools/trace.mjs`,
   `TASK-DX1-NOTES.md`), use it to find who repeats; otherwise find it by reading `src/guide.ts` and the play's
   sound calls. Sound files themselves are the outside reviewer's: change when a sound is asked for, not how it
   sounds, and list what you need from it in your notes.
6. If there is time: B05, the flat aubergine wall behind the bells (what draws it, and make it a wall of this
   city or take it away), and the sign text hanging a second time in the air by the shell (FX1's stills
   `quality/sup/run23-1920/s-33` to `s-35`).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/ts1/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- Others are in the source: task SW3 is in the dropped-word code of `src/city/play.ts` (`dropLetters`, the
  letter blocks) and `src/kit/letter-blocks.ts`, `src/kit/air-letters.ts`; task DX1 adds one-line `trace(...)`
  calls in shared files; the reviewer may be in the sound files. Re-read a shared file immediately before each
  edit and change only your own lines.
- The inner story is never a mechanic, meter, reward or goal; no HUD button, no card, no arrow.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-ts1`; never move a lock you did not take. Three others share
  it: short runs, and wait your turn. Start late in the level with FX1's `tools/probes/fx1-bell.mjs`.
- Runs muted, landscape, High, Chrome on the RTX, at 844x390 and 1920x1080. `capture=1` stops the game's loop:
  use `--live 1` for anything that moves.
- Kit code (`src/kit/`) names no game content. Keep each file's line endings. Cost: no more than +0.2 ms a
  frame while shut in, measured the same way before and after.
- Checked by `npx tsc --noEmit` clean, a build, and the scene watched; not by the flow test, `npm run check`, kit
  tests or benchmarks.

## Report

For each item: what a player now sees, with consecutive-frame sheets at both sizes (`quality/ts1/`); a run in
which a player who knows nothing gets out (which moves, how long); files touched; cost; what is weak; what you
did not see (motion at true speed and sound: say so).
