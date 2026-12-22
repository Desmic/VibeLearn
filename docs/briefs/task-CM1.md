# Task CM1: the lens never snaps, and he stands on the ground

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-CM1-NOTES.md`; write the model you run as at its top.

## Why

- The bar is a top game's camera (feel: Zelda BotW/TotK). The outside reviewer's list
  (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`) ranks **N01** in its ten priorities: read rows N01 and N02
  there and look at their stills.
- GT1 found the cause of the snap today (`TASK-GT1-NOTES.md`, "N01 and N02", with a proposed mend): under the
  arch a pillar blocks the lens, `camOver` in `src/main.ts` (about line 626) lifts it, and the view drops from
  -1 to -34 degrees in about 0.35 s, during a spoken line. The orange stall awning also fills the lens there.
  GT1 could not bring back the reviewer's canopy and bell moments on its own walk.
- GT1 and the supervisor's stills (`quality/gt1/big-g6.jpg`, first picture; `quality/ps1/c5-1920-all.jpg`): by the seal
  Zip stands sunk into the sand to the shins.

## What to build, in order. Finish and see each before the next.

1. **Bring the moments back.** Walk the reviewer's route at the times its rows give (the recorder: `&trace=1`,
   `node tools/trace.mjs <trace.json> --around T`; `tools/probes/README.md`), at both sizes, until you have the
   snap, the canopy and the bells in stills half a second apart or closer. A mend of something not seen is
   not a mend.
2. **The lens does not snap.** When something comes between the lens and him, it finds its new place the
   way a good third-person camera does: early, eased, with the smallest change of angle that keeps him in the
   picture, and not at all in the middle of a spoken line if it can wait. Thin things (a pillar, a pole, a
   banner) are passed or faded, not climbed over. Nothing large and near fills the picture for more than a
   moment (the awning, a crown, a bell). Say what you chose for each kind of thing and why. This is the
   follow camera of all play: walk the court, the play before the Warden, the pool and the seal after your
   change and show it is no worse anywhere (stills, and the recorder's camera rows: largest change of pitch
   and yaw per 100 ms before and after, from look runs it is a count of events, not a frame time).
3. **He stands on the ground by the seal** (and anywhere else you find him sunk or floating on the level's
   walk): find whether it is the ground's height, his foot offset or the sand's surface, and mend the cause.

## Whose files

Yours: the follow camera in `src/main.ts` (`camOver` and what it calls; mark every line "(task CM1)"), the kit
camera files it uses (`src/kit/framing.ts`, `camera-class.ts` if needed), the ground under him at the seal
(`src/city/seal-place.ts` or the terrain data, PS1 has finished there). Others today: LN1 (`src/city/play.ts`, its
`viewYaw` line in `main.ts`), LD1 (boot and loaders in `main.ts`, `src/kit/*` warm-up), SB1 (`src/hud-world.ts`, the pause
icon line in `main.ts`), MR1 (`src/court-scene.ts`, `src/first-run.ts`: the directed shots are not the follow camera and
are not yours), TS2 (`src/city/trap-place.ts`: it wants the lens to give the thin place room near the wall;
read its notes and do not undo that), RP1 (text).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under `_scratch_review/cm1/` (copy
  `tools/probes/ht1-build.sh` to `cm1-build.sh`).
- No git command that changes anything, no subagents, no outside services, nothing downloaded, no
  `npm install`. Deleting is not permitted on this PC: move, never delete. Stop only processes you started,
  by an id you have checked is yours, never by a name pattern.
- Look runs only: `VL_LOOK=1` in front of a probe built on `tools/probes/lib/player.mjs` (two share the card).
  Never take the lock by hand. Close every browser you open. Muted, landscape, High, Chrome on the RTX
  (confirm the renderer), at 844x390 and 1920x1080. Report no frame time.
- Existing A/B switches (`lookover=0`, `slide=0`, `frame=0`) keep working. Kit code names no game content.
  Keep line endings; re-read a shared file immediately before each edit.
- Checked by `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

N01, N02 and the sunk feet: seen before (stills, times), what the cause was, seen after at both sizes; the
largest camera changes per 100 ms before and after on the same walk; where the camera is still not a top
game's; what you did not see. You cannot judge motion at true speed: say so, and name the moments the
outside reviewer should watch.
