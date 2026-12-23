# FG1: review for landing (24 December 2026)

**Verdict: land with notes.** The new kit file and the tools can land as they are. They change nothing a player sees: in the checkout nothing calls the file. The wired lines are a second landing, and should wait for a picture of FG1's own and one mend (defect 1).

Judged by reading only. No program was started.

## What I read and looked at

- `TASK-FG1-NOTES.md`, `docs/briefs/task-FG1.md`, `_scratch_review/fg1/report-1.txt`, `report-2.txt`, the build, wire and look logs.
- `src/kit/live-shadow.ts` whole; `tools/probes/fg1-wire.py`, `fg1-look.mjs`, `fg1-build.sh`, `fg1-run.sh`, `fg1-sheet.py`.
- The places it is wired into: `src/main.ts`, `src/people/real-people.ts`, `src/zip/zip-v3.ts`, `src/painted.ts`, `src/painted-promenade.ts`, and three's own shadow map and renderer code.
- LT1: `kit/light-plan.ts`, `worlds/first-words-light-plan.ts`, the `sky-mood.ts` diff, `lt1-wire.py`, part of its notes. GP1: "For FG1" in its notes and the matching lines of `city/ground-paint.ts`.
- Sheets: `quality/gp1/gp1-ground-3.jpg`, `quality/jb1/walk-844-film-1.jpg`, `walk-844-film-2.jpg`, `walk-844-rest-1.jpg`, `walk-844-gate-1.jpg`.

## Files

No changed known file carries an FG1 mark, so there are no hunks to sort.

| file | stage | reason |
|---|---|---|
| `src/kit/live-shadow.ts` | whole | New. Imports only `three`. Names no person or place of the game. Nothing imports it yet. The notes record a clean type check. |
| `tools/probes/fg1-wire.py` | whole | Tool. Refuses to write outside `_scratch_review`. Its text places are all still in today's three files. |
| `tools/probes/fg1-look.mjs`, `fg1-build.sh`, `fg1-run.sh`, `fg1-sheet.py` | whole | Tools only. |
| `docs/briefs/task-FG1.md`, `TASK-FG1-NOTES.md` | whole | Papers. The notes need the correction in defect 4. |

Order of making in the wire script (the JB1-D1 kind of fault): none found. `zipShadow` is made before `post`, which the same draw function already needs; `zip`, `gfx` and `sun` are made earlier; `sunTurned` stands beside `tickMood`. The joined build b-0d357857aa24 has these lines in its `main.ts` and starts.

## What must land together

1. **Now, alone:** the files above.
2. **The wiring, as one landing:**
   - `src/kit/live-shadow.ts`;
   - `main.ts`: FG1's import, switches and `zipShadow` lines, the line in `render()`, the `sunTurned` change; and LT1's import and `__vlLight` line;
   - `real-people.ts`: two lines; `zip-v3.ts`: two lines;
   - from LT1: the `lay` hunks of `src/kit/sky-mood.ts`, `src/kit/light-plan.ts`, `src/worlds/first-words-light-plan.ts`. Without all three LT1's line in `main.ts` does not compile. Without that line the plan lights nothing.
3. **GP1's ground needs no line from FG1.** `ground-paint.ts:241` sets `receiveShadow = true`, and its shade uses the sun's own shadow map (`vlLitS`), so Zip's shadow falls on it. FG1 also works on the old ground. The two may land in either order.
4. Best in the same round: TQ1's `styleTex.clone` line (LT1's notes say new light otherwise reaches drawn materials only by luck), and TQ1 taking out the two painted shade circles when the great tree lands.

## The sheets

- `quality/fg1/` **does not exist**. FG1 has no picture of its own. Both look runs were still waiting for their turn at 02:24, on a build of 22:45 with the old ground.
- FG1's code **has** run, in JB1's joined build. JB1 reports no page error. Those sheets have no before and after, so they do not show what FG1 itself adds.
- `walk-844-film-1.jpg`: the morning. Zip stands out by his pale and teal body. Mira's face at s-13 and s-14 is easy to read. The standing group on the right does not stand out: the woman in dark violet nearly merges with the violet paving and the dark planting.
- `walk-844-rest-1.jpg`, `walk-844-film-2.jpg`: the Warden's scene. In s-07 of the first, long dark shapes lie on the pale paving from the feet of Zip and Mira. That fits a real shadow, but I cannot tell from a still which are Zip's moving one. People in the violet shade (s-02, s-03) have readable faces and heavy dark clothes.
- `walk-844-gate-1.jpg`: the talking gate and the lab. Zip is too small to judge his shade.
- `gp1-ground-3.jpg`: GP1's test page with a stand-in figure. The stand-in's dark blue legs sink into the dark violet shade. It shows the risk; it is not evidence for FG1.

**JB1-D6 stays open.** FG1's light on faces helps close up. It gives clothes only .4 of the strength, so bodies in dark cloth still sink into the shade at normal distance. Ground, plan and `hold` have to be set together, on High, with `hold` 0, 1 and 2 side by side.

## Defects

1. **Fix next round: in shade Zip loses his footing on High.** `tools/probes/fg1-wire.py:39`. The soft spot under him is set to .16 whenever the moving shadow is switched on. Where the ground is already in shade his shadow adds nothing there, so only the thin spot is left. Medium and Low keep .42. Input: High, Zip under the gate, or on the near paving, which LT1 reckons about 70 % dark. The same happens when he is off the kept map, because `lay` then draws nothing. The best tier then looks less grounded than the cheaper ones. Mend: thin the spot only by how much sun reaches the ground at his feet, and only when a shadow was drawn.
2. **Fix next round: the light on faces comes from paving that may not be sunlit.** `src/kit/live-shadow.ts:43`. The term asks where the lens looks and whether the figure's own point is in shade. It never asks whether the ground before the figure has sun. Input: LT1's scene `dark` (before the gate), which wants "only his edges"; Zip and anyone there still get the warm fill. By the numbers it is not small: .2 of a 4.7 sun is .94, against .9 for the whole violet bounce in the morning. Not seen to look wrong; look at it there.
3. **Nit: a turn of the sun during a flight is forgotten.** `tools/probes/fg1-wire.py:42`. The new `sunTurned` line stands after the line that leaves the function in flight. Input: the sun ends its turn while he flies and he lands within 8 m of where the map was last centred. The old shadows stay. Mend: note the turn before the flight line.
4. **Nit: the notes are out of date.** `TASK-FG1-NOTES.md:7` says the code has never run. It ran in JB1's joined build on 24 December. The table of shots is still right.
5. **Nit: the queue script trusts an old log.** `tools/probes/fg1-run.sh:6-7`. It waits for words in `fg1-build.log` that an earlier build has already written. Input: start it while a new build runs; it queues at once, on a half-written build.

For the supervisor: FG1's two look runs may still hold places in the look queue for an out-of-date build. JB1's shots replace them.

## Standing points

- **Tiers.** Shade on figures is on all three, from the same map the ground reads. The moving shadow is High only; Medium and Low keep the soft spot. That is the supervisor's written decision, but it is a visible difference between tiers, so it should be shown to the owner.
- **Cost on Low.** By reading: one more small value per corner and a few sums per pixel, no extra pass, no extra draw. The notes' figure (under .1 ms) is an estimate. Nothing was timed.
- **Kit rule:** kept.
- No spoken lines, no story facts, no third-party assets, no secrets.

## The rest of the claims, by reading

- The patch put aside and put back: the order is right, a redraw of the map clears it, and the copy uses the same depth format as three's map.
- The mirror in the pool draws first on some frames. The shadow is laid in then and stays for the main picture, as it should.
- Near-lens copies of materials keep the reading.
- After a loss of the graphics the hook is set again. TQ1-D3 (no sun shadow after a loss) is older and separate, but with FG1 wired the missing shade will show on figures too.

## Not verified

- Any picture of FG1 before and after; the 1 m question on standing people; 1920x1080; Medium, Low, a phone.
- Movement: shimmer at the shadow's edge, a blink when the map is redrawn, a long first frame.
- Any timing.
- Whether the new files type-check against exactly the committed tree. The import is only `three`, so I expect it.
- Which quality setting JB1's walk ran on.
- Line endings of the new files.

## Second reader

By reading only. No program was started.

1. **Soft spot thinned to .16 in shade (`fg1-wire.py:39`): holds.** The line runs every frame and asks only `zipShadow.on`. `lay` (`live-shadow.ts:115-117`) can return without drawing (off the map, hidden, not yet whole), and the spot still goes to .16. In shade the drawn shadow changes nothing on the ground. Medium and Low keep .42 (`main.ts:1195`).
2. **Warm light on faces without asking for sunlit ground (`live-shadow.ts:43`): holds, but the example is too strong.** The term uses the lens, the sun and the figure's own `vlLit`, nothing about the ground. The .94 is the morning's figure for people (.2 x 4.7), with the lens wholly toward the sun. In LT1's scene `dark` the sun is 3.1, so at most .62 for people and .25 for Zip. That sun stands 74 round and 40 up, so with the lens straight along the way it is only about a tenth of that. It shows there only when the player turns the lens toward the sun. The better place to look is the morning: near paving in leaf shade, sun ahead.
3. **Sun turn forgotten in flight (`fg1-wire.py:42`): holds.** `tickMood` returns at `main.ts:965`, before the wired line at 967. Older code has the same gap; FG1's mend does not cover it. Nit.
4. **Notes say "never run" (`TASK-FG1-NOTES.md:7`): holds.** `fg1` is in the wire order of `jb1-build.sh:8`, and the ledger names the joined build b-0d357857aa24. I did not open that build's own source.
5. **`fg1-run.sh:6` trusts words already in the log: holds, but narrower than written.** `wait-for.mjs` looks for the words anywhere in the log and never at its age. If the new build's log is written from empty, the old words are gone once it starts. It goes wrong when the run is started before the new build, or when the log is added to. `fg1-build.sh` does not write the log or the words itself, so I cannot tell which way it is started. Nit.

### Files and imports

- `src/kit/live-shadow.ts`: imports only `three`. No other task's name. No person or place of the game is named. Nothing in `src` imports it. It compiles alone; `tsc2.log` says rc 0.
- Its copy of the map's depth fits three's own map: both are `UnsignedIntType` depth, and `main.ts:156` sets the PCF kind that has that format.
- `fg1-wire.py`, `fg1-look.mjs`, `fg1-build.sh`, `fg1-run.sh`, `fg1-sheet.py`: tools, nothing in the game calls them. All the wire's text places in the three files that I looked up are there today. No value is read before it is made: `zip` and `gfx` are made above, and `zipShadow` stands before `post`, which the same draw function needs already.
- No line in FG1's files is another task's, except the LT1 lines that the wire script carries on purpose.
- Line endings: the source and the tools use plain line feeds. `.gitattributes` has `* text=auto`, so that is safe.

## Staging risks

- `tools/probes/fg1-wire.py`: carries copies of LT1's lines. If it is run on a tree without `src/kit/light-plan.ts` and `src/worlds/first-words-light-plan.ts`, `main.ts` does not compile. As a tool it is safe to commit.
- `tools/probes/fg1-look.mjs`: uses `tools/probes/lib/player.mjs`, which has uncommitted changes of its own. I did not read that diff. It cannot break the type check of `src`.
- `src/kit/sky-mood.ts` (LT1's `lay`) is changed in the working copy. It must not be staged with FG1.

## Missed

None of these holds the landing. They are for the notes and the wiring.

- `src/kit/live-shadow.ts:50` with `fg1-wire.py:22`: standing people read the map from 1 m nearer the sun. So Zip's own moving shadow is also lost on them when he stands closer than 1 m along the sun's ray, as in a close talk. The notes (line 33) say people get his shadow, and list only walls as the loss (line 55).
- `src/painted-life.ts:176-180`: Mira casts into the kept map but walks away from where she was drawn; CT1 gave her a foot shade for that reason. Once wired, the shade she left behind also falls on bodies: Zip reads from .1 m, so he goes dark walking through a shadow nobody is throwing. Until now only the ground showed it. The notes (line 56) name it for others in general, not for Mira or Zip. Look at it in the Warden's scene.
- JB1-D6 names FG1 for "people and Zip must stand out". FG1 gives clothes only .4 of the face's share (`live-shadow.ts:43`), and shade on figures makes them darker, not lighter. FG1 alone will not close it. In `walk-844-rest-1.jpg` (s-02, s-03, s-11) dark clothes sit heavy on the violet paving, and Zip is dark in s-19 and s-20. I cannot tell how much of that is FG1.

What must land together, for the wiring only: FG1's lines in `main.ts`, `real-people.ts` and `zip-v3.ts`; LT1's `lay` in `sky-mood.ts` and its two new files. GP1's ground already receives the sun's map (`ground-paint.ts:241`), so it needs nothing from FG1.

Not verified: any before-and-after picture (`quality/fg1/` does not exist, the 844x390 run was still queued at 02:32), movement, timing, the cost on Low (by reading: no extra pass and no extra draw), phones.

**Final verdict: land with notes.** The new file and tools land alone; the wiring waits for the mend of defect 1 and for pictures.
