# HP1: review for landing (24 December 2026)

**Verdict: land with notes.** The two source files may be committed as they are: nothing in the checkout calls them, and every name they use is committed or their own. They are a grey block, not a finished place. The defects below must be mended before the stone is wired into the real game.

Judged by reading only. No program was started.

## What I read and looked at
- Notes, brief, `_scratch_review/hp1/` (report-2, fly.txt, wire-check2.txt, build.txt, look-844.txt, all.txt).
- `src/city/high-place.ts` and `src/worlds/first-words-high-place.ts` whole; `hp1-wire.py`, `hp1-look.mjs`, `hp1-all.sh`, `hp1-build.sh`, `hp1-stills.py`, `high-place-fly.mjs`, `high-place-plan.mjs`; the first 60 lines of `hp1-sheet.py`.
- What it meets: `court-place.ts`, `leap-place.ts`, `leap.ts`, `first-words-leap.ts`, `living-sounds.ts` (the bell), `run/warden.ts`, `first-run.ts`, `first-words-run-warden.ts`, the notes of TN1, JG1 and AF1, JB1's report 2.
- Sheets: `quality/hp1/plan.jpg`, and three of JB1's: `walk-844-film-1.jpg`, `walk-844-rest-1.jpg`, `shots/fr1-844-1.jpg`.

## Changed known files
None. No line of `INDEX.txt` names HP1.

## New files
| File | Land? | Why |
|---|---|---|
| `src/city/high-place.ts` | yes | builds the stone, lips, bell, stand-in; imports only `three` and its own data |
| `src/worlds/first-words-high-place.ts` | yes | data and the ground function; imports nothing |
| `tools/high-place-fly.mjs` | yes | flies the climb; reads JG1's `leap.ts` and `first-words-leap.ts` when run |
| `tools/high-place-plan.mjs` | yes, but it no longer runs (D3) | drew the plan sheet |
| `tools/probes/hp1-all.sh`, `hp1-build.sh`, `hp1-look.mjs`, `hp1-sheet.py`, `hp1-stills.py`, `hp1-wire.py` | yes | tools only |
| `docs/briefs/task-HP1.md`, `TASK-HP1-NOTES.md` | yes | papers |
| `tools/probes/hp1-leap-trial.json` | **no** | holds only `[]`; nothing in tools/probes that I searched names it |

`quality/hp1/plan.jpg` is not covered by the status lists I was given; I leave it to the supervisor.

## The questions asked

**TN1's roofs (x 6.5 to 7.5).** The text does neither thing the supervisor decided. The foot is still at x 6.5, z -3.6, half width .8 (`first-words-high-place.ts` line 78). But by the numbers there is no clash. TN1 compared outer boxes. At x 6.5 to 7.5 the stone's upper face is only about .45 to 1.3 m up; the roofs there begin at 4.65 m. The stone is not over 4.65 m until about x 10.6, past TN1's last measured span (x 9.5) and well south of its upper point (x 10.1, z -5.2). In JB1's wider court pictures the two stand apart. I see no need to move it for the roofs; a close still from the east would settle it.

**The five seconds before the Warden.** This is a proposal in the notes (for AF1), not code. No file or wire script I searched holds `highT`, the shot `above` or a call to `bring`.
- Why it would take longer: the step `stop` starts the music leaving at 0 s. The scene's clock is then held just before `come` (1.4 s) while Zip looks down (2.2 s) and glides down (2.6 s). That is 4.8 s, with a limit of 5.8 s.
- Yes, the player would be held without input throughout: `stop` holds the play and takes the say line away, and the leap refuses asks during a scene. It comes on top of a scene of about 62 s without input. Only a player who is up there would get it.
- As it stands, somebody up there is cut hard to the paving (D2).

**Can he fall out of the world or get stuck?** By reading, no, once JG1's leap is wired. A miss more than 2.4 m under the court's floor brings him back to the nearest ground. Off the point he is blown home. The flown table shows the same (landing back on the top, or in the court). He can stand inside the stone's foot (D1). Not tried by a hand.

**Is the way up found or told?** Found. There is no line, marker or goal. What calls is the shape, a glint of brass and a slow turn. Whether anybody notices is not known.

## Does it do what the notes claim?
Yes, as far as reading can tell, and the notes are honest that it was not seen. Seven jumps up, at 1.0 to 1.4 m of jump, is borne out by `fly.txt`. One claim is now doubtful: see the sheets.

## The sheets
- `quality/hp1/plan.jpg`: four spots drawn over real stills, with top view, side view and a table. It bears out the choice of A. It does not show the stone that was built, which leans out over the rail and is 1.3 m lower; the notes say so.
- `quality/hp1/grey-844.jpg`, `grey-1920.jpg`: **they do not exist.** The look run was still waiting for the game lock at 02:23.
- JB1's joined pictures show what I take to be this stone (by its place, shape and bell; no caption names it). From further back (`fr1-844-1.jpg`, "courtwide") it stands dark against the water with the bell near its point: that part of the notes holds. It also reads as a black thorny branch, because the lips stick out like spikes. In the first view at 844x390 (`walk-844-film-1.jpg`, picture 02) it runs to the right edge and I cannot make out the bell.

## Defects
None stops the landing. All of D1, D2, D4 and D5 appear only when the wire script is run.

- **D1, fix next round.** `src/worlds/first-words-high-place.ts` line 98: only the lips, the floor, the curl and the singer are solid. The stone itself is not. State: he jumps on to the east bed (.68 m) and walks to (7.2, -3.4). The stone's face is about 1 m up there, so he stands in it to the knee; nearer x 7.7, to the hip.
- **D2, fix next round.** `src/run/warden.ts` line 172 with this stone wired: he is on the floor at (11.75, 5.95, -1.7) when the Warden comes. He is outside the scene's box, so he is put on the paving in a hard cut. The cure is only proposed.
- **D3, fix next round.** `tools/high-place-plan.mjs` line 13 looks for the dark's row in `src/worlds/first-words-play.ts`. Since the split it is in `first-words-play-problems.ts`. The script stops with "the dark's block was not found". Also line 39 takes `LEAP_HOLDS[0]`, which is now the west half only (reach 2.2 m; the east is .8), so its wind numbers for spot A would be wrong.
- **D4, fix next round.** `src/city/high-place.ts` lines 29 and 30 always draw the grey capsule that stands for the singer. Run the wire script on what ships and the player finds a grey pill at the top. The body has to come first, or the stand-in has to go.
- **D5, nit.** `src/city/high-place.ts` line 39: `d < B.r + .42 && hit || hit` is the same as `hit`, so the wider edge meant to stop a second ring does nothing. Zip moving back and forth over the .6 m line rings it again each time. SD1's bell drops the sound of rings that follow too closely, but the swing and the court's reaction still come.
- **D6, nit.** `tools/probes/hp1-look.mjs` line 23 listens on `window.__vlRang`. The wire script now calls `bellSound` and `__vlTown.rang` instead, so the log always says the bell never rang. `window.__vlHigh.rings` has the count.

## The wire script
Read with care. Three lines into `court-place.ts`. `root` and `W` exist before the place where the stone is built, and `high` is used only later, in `tick`: I see no line that reads a value before it is made. `bellSound` is committed. It refuses to write outside a build copy. JB1 joined it as step 27 of 27; that build type-checked clean and, after a mend of PB1's line, started.

## Depends on
- To compile: nothing unlanded.
- To work: JG1 (`src/city/leap-place.ts`, `src/kit/leap.ts`, `src/worlds/first-words-leap.ts`, and its wire script). Without the leap the lips hold nobody and the bell never hears him. `high-place-fly.mjs` and `high-place-plan.mjs` read JG1's two data and motion files.

## New story facts
- An old bell hangs at the end of a dark stone over the water, older than the town. Anyone may ring it, and the court hears it.
- The Bell-singer lives up there (agreed with CT1).

No new or reworded spoken line.

## Beside this task, not its fault
`src/first-run.ts` line 339 (committed) brings the Warden after 270 s of play whatever the player does. A player enjoying the high place would be taken by it. MI1's wire script replaces that line; I did not check what its clock does.

## Not verified
- The climb, glide, lens and bell with a hand or a thumb; nobody has done them.
- The shape at 1920x1080, and its first view there.
- Whether the stone touches TN1's roofs in a close still (my answer is from the measures).
- That the two source files are unchanged since their clean type check of 22:59 on 23 December; JB1's joined build of 01:02 on 24 December also type-checked clean.
- The rest of `hp1-sheet.py`, and whether `TASK-HP1-NOTES.md` and `plan.jpg` are known to git.

No secret was found.

## Second reader

Task HP1. By reading only; no program was started.

### The first reviewer's defects
- **D1, he can stand inside the foot of the stone: HOLDS, but not at the spot named.** `highGround` (`src/worlds/first-words-high-place.ts` line 98) makes only the lips and the floor solid, plus the curl and the singer. At (7.2, -3.4) the lowest lip already stops him: its block, with half his width, reaches x 7.03 to 8.47 and z -3.52 to -2.08. A little farther north nothing does. At (7.2, -3.65) the stone's face is about 1 m up and he stands on the bed at .68. At (7.7, -3.65) it is about 1.4 m up, so he is in it to the hip.
- **D2, the Warden's coming cuts him off the stone: HOLDS, and it is worse than a cut.** See "Missed", 1.
- **D3, `tools/high-place-plan.mjs` no longer runs: HOLDS.** Line 13 reads `first-words-play.ts`, which now only re-exports; the row is in `first-words-play-problems.ts` line 34. Line 39 takes `LEAP_HOLDS[0]`, the west half (reach 2.2; the east is .8).
- **D4, the grey pill is always drawn: HOLDS.** `src/city/high-place.ts` line 30 has no condition. It matters only once wired.
- **D5, the wider edge does nothing: HOLDS.** Line 39 reduces to `hit`. It rings again at each crossing faster than .3 m/s. `bellSound` holds back only the sound.
- **D6, the look run listens to the wrong name: HOLDS.** `hp1-look.mjs` line 23 sets `__vlRang`; the wire script calls `bellSound` and `__vlTown.rang`. Nothing in src calls `__vlRang`.

### The special points
- **TN1's roofs:** the text does neither thing the supervisor decided (line 78: foot at x 6.5, z -3.6, half width .8, so its edge is at z -4.4). By the numbers they do not touch: the stone is at most about 1.3 m high up to x 7.5, and the roofs start at 4.65 m. It passes 4.65 m near x 10.6, beyond the last span TN1 measured (x 9.5). A close still is wanted.
- **The five seconds:** only a proposal in the notes. `highT` and a call to `bring` are in no file under src and in no script under tools. If built, it is look 2.2 s + down 2.6 s = 4.8 s, at most 5.8 s, without input, and only for a player who is up there.
- **Falling out or getting stuck:** by reading, no, with JG1's leap in. More than 2.4 m under the court's floor he is carried to the nearest ground (`leap.ts` `goBack`, `shore`). Not tried by a hand.
- **Way up:** found, not told. No line, marker or goal.

### Do the new files compile against the committed tree?
`high-place.ts` imports `three` and its own data file. The data file imports nothing. Every other name is reached through `window` in the wire script. `bellSound` is in `living-sounds.ts` line 204, which has no diff. So nothing unlanded is needed to compile. JG1 is needed for it to work.

The wire script: `root` and `W` are made before the stone, and `high` is used only later, in `tick`. No early read found.

### Staging risks
- `tools/probes/hp1-leap-trial.json`: an empty leftover (4 bytes). Keep it out.
- `TASK-HP1-NOTES.md` and `quality/hp1/plan.jpg`: not covered by the status lists. Check by hand that they are staged, or left out on purpose.
- `tools/high-place-fly.mjs` and `tools/high-place-plan.mjs`: they read JG1's `leap.ts` and `first-words-leap.ts` when run. Without JG1 in the same commit they stop at the start. They do not touch the type check.
- `tools/probes/hp1-wire.py`: a tool only. Do not run it on shipping source before D2, D4 and "Missed" 1 are mended.

### Missed
1. **Mira is staged in the air (once HP1 and JG1 are both wired).** `src/run/warden.ts` lines 172 to 178, with `src/main.ts` line 1128 and JG1's line for `cameraUpdate` (`tools/probes/jg1-wire.py` line 28).
   - State: Zip stands on the high floor (feet 5.95 m) when `come` runs.
   - `o.teleport` puts him on his mark and then calls `cameraUpdate(1)` itself. JG1's line there calls `leapPlace.keep()` (`leap-place.ts` line 115), which writes his old height back, because `onTop` is still true. The leap lets go only at the next `begin()`.
   - In the same step `come` reads `o.zip()` and gives Mira that height (`miraSpot`, `zz.y`). So she is placed about 5.8 m over the paving. I found no line that brings her down again: `between` and her walk both start from her own height.
   - The scene of the loss would play with her in the air. JG1's notes say "he is never left in the air"; they do not think of her.
   - The same happens, by less, from a rail, a bed or the middle of a jump. So the mend belongs with JG1 or AF1: let the leap go before `come` reads his place. It must be in before the joined build ships.
2. Nit: `src/worlds/first-words-high-place.ts` lines 2 to 4 still say "Nothing here is built yet". `HIGH_FORM` below them is built.

### What I could not verify
The climb, the glide, the lens and the bell in the running game; the look at 1920x1080; "Missed" 1 in a running build (it follows from the code only). In JB1's 844x390 pictures the stone reads as a dark thorny branch, as the first reviewer says; in the first view I cannot make out the bell either.

**Final verdict: land with notes. The files are safe as code nothing calls; do not wire the stone in before "Missed" 1, D2 and D4 are mended.**
