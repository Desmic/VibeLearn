# AF1: the Warden's scene leaves a mark (first part)

Model: claude-opus-5-6 (Opus 5.6). Begun 23 December 2026. Brief: `docs/briefs/task-AF1.md`.

## Where it stands
- Written: `src/worlds/first-words-aftermath.ts` (data), `src/run/warden-leaves.ts`, `src/city/page-kept.ts`, `src/city/shell-says-no.ts`, additions to `src/warden-figure.ts` (`go`, `hand`, `palm`, `ringLight`; nothing until called).
- Wired only in the copy `_scratch_review/af1/game-a` by `tools/probes/af1-wire.py`; built by `bash tools/probes/room.sh 4 bash tools/probes/af1-build.sh`; looked at by `tools/probes/af1-look.mjs`.
- Next: type check, logic run, look runs at 844x390 and 1920x1080, sheets in `quality/af1/`, `_scratch_review/af1/report-1.txt`.

## The shell's look, with TS4

The board (`docs/reviews/AAA-BAR-20261223.md`, order line 19): the shell in even arcs, white and thin red, like the Warden's figure; the warm light that shows the way out stays.
Proposed by AF1, 23 December 2026. **Not agreed until TS4 has answered under this.**

- **TS4 draws it, AF1 only makes it come.** The arcs, their spacing, the white, the thin red, the warm light: TS4's, in the shell's shader. AF1 changes none of them and draws no second shell.
- **One picture, closed or forming.** The arcs are a function of place on the dome only (angle and height). Forming only uncovers them, so what the player sees rise is what stands there afterwards.
- **How it comes.** From the ground up, first on the side he set out from, then round both ways; the two sides meet at the thin place under his hand.
  Each arc is drawn along its own length as the edge passes. The edge itself is one thin red line, brightest where it is moving, gone when the shell is shut.
- **The warm light is not there while it forms.** It comes when the two sides have met and he has left the last place thin: it is the only warm thing in the picture, and her page lies in it.
- **Names AF1 leans on; please keep them:** the mesh `warden-trap`; uniforms `uK` (how far it is up, 0 to 1), `uSeamA` (the thin place's angle), `uP[1]` and `uPT.y` (the push a wrong thing gives it), `uT`.
  AF1 adds one: `uFrom` (the angle it starts from; 99 = everywhere at once, as today), and `close(lead?, from?)`. In AF1's copy only, by `tools/probes/af1-wire.py`; the lines will come to TS4 as "for the owner of trap-place.ts".
- **The shell's "no" (a kite, a star at the thin place):** the marks gather in the same warm light, never in red.
- Until the redraw exists, AF1's stills show today's web forming: judge the movement and the hand in them, not the web.

## Lines for the core, and for other owners

The exact text of every line, with the line it goes after, is in `tools/probes/af1-wire.py` (it refuses if a text has moved). What each is for:

- **`src/first-run.ts` (before the split; then `src/run/warden.ts` and `src/city/play-loss.ts`):** builds the three modules; the old man sets out at step `old`, not at the fall;
  the reach at `gone`; the mouth and the loss at `loss`; at `after` the Warden is not switched off, he goes; the shell is led by him; `spent` moves to `free`.
- **`src/worlds/first-words-run.ts`:** the steps `old` 58.2, `after` 61.2, `free` 69.2 (were 58.6 and 62.6), and three shots, read from `src/worlds/first-words-aftermath.ts`.
- **For the owner of `src/city/trap-place.ts` and the shell's shader (TS4):** `close(lead?, from?)`, the uniform `uFrom`, `onNo`, and "her page is his once read" (it is not drawn back to the thin place).
  The line 'Her page. All this time.' when the shell opens was written for a page left lying: it no longer fits once he carries it.
- **For the owner of `src/court-scene.ts` (CT1):** the old man's raised hand is laid over his walk after his own update.
- **For the owner of `src/hud-world.ts`:** what Zip has to say between the loss and the seal is drawn as a thought (`&aloud` in the address: as before).
- **For ZM1 (`src/zip/zip-expressions.ts`):** the expression `call`: face browSad 1, browUp .6, wide .9, open .85, frown .5; head [.1, 0, .03]; chest [.05, 0, 0]; still 1; ownMouth true.
- **For PB1 (`EARLY.asks`):** the shell's row for what flies or floats becomes two:
  `{ at: 'shell', kinds: ['flies'], words: [], from: ['bird-perch'] }` and `{ at: 'shell', kinds: ['floats'], words: [], from: [] }`. The `rings` row stays.
- **For MU1:** one sound for the closing: it starts at .5 s of the shot, comes round from both sides, and meets at 4.9 s; then nothing.
- **QM1's guard for half-typed words in `lose()` stays as it is.**

## Settled by the supervisor, 23 December: the shell's look

TS4 draws the arcs (shape, colour, line) in `src/city/trap-place.ts`; AF1 only makes them rise. This replaces "not agreed" above. No second shell.

## For TS4: what the scene needs from your one handle

What AF1 changes: how high it is, where it opens and closes, when. Never shape, colour or line. Wanted, in whatever form you choose:

1. **How far it is shut, told from outside, each frame:** 0 (nothing) to 1 (shut). At 1 the state is `closed` and you have it again. It never goes back down.
2. **Where it begins:** an angle round the court. From there it comes round both ways, and the two sides meet at the thin place. North: 1.45 rad; lake: 2.34 rad.
3. **It rises from the ground up**, and looks right at every value between 0 and 1: the player watches it for 4.4 s (.5 to 4.9 s of the shot).
4. **It moves when the play is held.** The scene holds the play, so AF1 steps `trap.tick(dt)` itself when nothing else has. Tell me if it must not be stepped from outside.
5. **Her page stays where it is until I let it go:** closing puts it at the thin place at once today; AF1 carries it there from Zip's feet (1.9 to 5.1 s).
6. **The warm light** at the thin place only once it is shut.
7. **A call when a thing at the thin place meets none of the answers** (the thing, the place, the way out), and a push at a point of the shell that falls back by itself.
8. Without 1 and 2 it closes by itself as today (`&ag1=trap`).

AF1's copy has its own temporary version of these in `tools/probes/af1-wire.py` (`close(lead, from)`, `uFrom`, `onNo`). It goes when yours exists.

## The 6.6 seconds

- They are written in, not measured. No run of AF1's had started when this number was reported: 62.6 and 69.2 are the scene's own step times.
- So every player gets them, on the RTX too. They are not a slow frame and not a wait for a clip.
- What they are: the old man's shot, 3.0 s (58.2 to 61.2), new; the Warden's going, 8.0 s (61.2 to 69.2), where the shot after the loss was 4.0 s (58.6 to 62.6). The loss shot is .4 s shorter. 3.0 + 4.0 - .4 = 6.6.
- What the player gets for it: the shell is meant to be shut (at 4.9 s of the going) when control comes back. Before, it was still closing.
- Where to cut if it is too long: the 2 s after he has begun to fade (6.1 to 8.0 s of the going), then the old man's shot.
- Not known: whether the run on a real machine keeps to these times, and whether it feels long. The queued look runs log the first; the second needs an eye at true speed.

## For LT1: where the eye should land

Times are the scene's own clock (s). Wishes from the staging, none of them seen in a running game yet.

- **He arrives:** the eye goes to his pale mask, high over the water. He is the lightest thing against a darker, quieter lake and hill; the court in front is in shade. The town's warm colour is still there, lower.
- **Mira is taken (up to 55.8), then Zip's near shot (55.8 to 58.2):** on her, then only on Zip's face and open mouth. The light that takes her is the brightest thing in the scene; when it is gone the picture is darker than before it, and nothing behind his head competes.
- **The old man (58.2 to 61.2):** his raised hand against something plain and lighter, so that its coming down reads at 844x390.
- **The going (61.2 to 69.2):** first the two rings (Zip's on the left, the Warden's behind it), one light through both at about 64.8; then his hand and the last gap in the shell. White, grey and thin red; no warm light in the picture until the shell is shut.
- **Control comes back (69.2):** one warm place, the thin place with her page lying in it. That is the way out, and the only warm thing. The court stays legible but clearly not the morning it was.
- If he goes by the lake instead (`AFTERMATH.exit`), the same order holds, seen toward the lake: the lens looks south there, not north.

## 23 December, 21:45: TS4's handle exists

- `trap.close(lead?, from?)` is in the checkout's `src/city/trap-place.ts` (21:25), the same form and the same way of counting the angle as mine: it answers points 1 to 3, 6 and 8 under "For TS4".
  Points 4 and 5 are done from AF1's side. Point 7: the push stays as I have it; the call when nothing answers (`onNo`) is still a line of mine, wired only in the copy, with "her page is his once read".
- `af1-wire.py` no longer adds a closing of its own. Tried on loose copies of today's six files: every text was found. Not type-checked or built with TS4's shell yet.
- `game-a` is still `b-2c5cdec06af9`, with my temporary closing and the old web, until `logic1.log` has ended.

## First look, 23 December 22:07 to 23:05 (build b-2c5cdec06af9: my temporary closing, the old web)

- Logic run (Intel) and look run at 1920x1080 (RTX, both exits) ran. The 844x390 look run never opened: Chrome's start timed out.
- Seen working: the reach and the open mouth; the old man's hand comes down; the page flies to the thin place; the shell shuts before control returns, both exits; he kneels, takes the page, keeps it, takes it out, puts it back; kite and star are answered; the shell opens to the bell with the page on him.
- The one failed check (the shell took over 15 s to open to the bell, Intel): one frame gap of 56 s in the browser. Frames back, it opened .3 s later on the game's clock. The RTX run did not stall.
- Mended since, not seen yet: north exit (he was cut off by the frame and his ring was not in it: now farther out, facing the court); the old man's lens closer, his hand up longer; the kept page glared white and showed its writing mirrored from behind; he knelt a second time after a gesture of his own had got him up.
- **Recommended: the lake.** His mask, open hand and ring stand behind Zip in one picture, and he is whole in the frame all the way. The choice stays one value.
- For CT1: the people by the gate chat and wave while the shell closes over them.
- The 6.6 seconds, measured: on the RTX at 1920x1080 the scene ran at its written times (54.2 to 69.1 of its clock took 14.9 s of the game's). So they are the staging, nothing else. Whether it feels long still needs an eye at true speed.

## After the split (23 December, 23:55)

- **He goes by the lake** (the supervisor's word, 23 December 23:47): `AFTERMATH.exit` is `'lake'`. North stays as the other value, `&exit=north`.
- **`tools/probes/af1-wire.py` is remade for the split files**, for JB1: `python tools/probes/af1-wire.py <copy>/src --check` looks for every text and writes nothing; without `--check` it wires a build copy.
  Where the lines go now: `src/run/warden.ts` (most of it), `src/first-run.ts` (two lines), `src/worlds/first-words-run-warden.ts` (steps, shots), `src/worlds/first-words-run-early.ts` (PB1's two rows),
  and as before `src/city/trap-place.ts`, `src/court-scene.ts`, `src/hud-world.ts`, `src/zip/zip-expressions.ts`. Nothing goes into `src/city/play-loss.ts`.
- Two new names on the run's shared context, both from `run/warden.ts`: `$.tickAftermath(dt)` and `$.sceneShot()`.
- Whoever joins MI1 or QM2 lines into the same places: the script stops and names the text it cannot find. It never guesses.
- The script for the old four files is kept as `_scratch_review/af1/tmp/af1-wire-before-split.py`.

## HP1's lines for me (`TASK-HP1-NOTES.md`, "For AF1"): do they fit?

Yes. Everything of mine starts at `gone`, long after `come`, and runs on the scene's own clock or from there; a clock that waits before `come` moves none of it. Their shot `above` does not meet my two (`old`, `leaves`).
Four things for whoever writes them in:
1. The places have moved: the shot and its numbers go into `src/worlds/first-words-run-warden.ts`; point 2 into `doStep('stop')` in `src/run/warden.ts`; only point 3 into `src/first-run.ts` (`$.sceneT`).
   `highT` is written in one and read in the other: it needs a getter and a setter on `$`. `cut('above')` is not a function there: it is what the step loop does (`$.shotId`, `$.placeShot`, `$.shotV.cut`).
2. `stop` holds the play. If JG1's leap is stepped by the play, `bring` will not move him: JG1 must say that it runs while the play is held. The time limit in point 3 catches it either way.
3. `come` also moves him when he stands nearer the lake than `S.near`, not only when he is outside `S.box`: `S.zip` is z 6.4 and `S.near` is 6.4 too, so a landing a finger's width past it brings the cut back: aim at z 6.2.
4. The scene's one exact time that a wait there could touch is the music's: `stop` starts it leaving at once. With up to 5 s more before he appears, MU1 should know.
Nothing is built for it.

**For JB1:** on a loose copy of the checkout's `src` of 23 December, 23:50, the remade script found every text and the wired copy type-checks (`tsc` 0). It has not been built or started in the split form.
