# GT2: review for landing (24 December 2026)

**Verdict: land with notes.** The new files are sound by reading and nothing in the checkout calls them, so landing them changes nothing for a player yet. Three things should be settled before the wiring lands: the accepted face is not the default, the credits do not exist, and the level can still end with no input.

Judged by reading and by looking at pictures. No program was started.

## Read and looked at

- Read whole: the notes, the brief, `report-1.txt`, `gate-face.ts`, `first-words-gate-face.ts`, `gate-isle.ts`, all five `gt2-*` probes.
- Read as the wiring's targets: `run/gate.ts`, `first-words-run-gate.ts`, `first-run.ts`, `run/warden.ts`, `run/run-ctx.ts`, `lab-scene.ts`, parts of `island.ts`, `kit.ts`, `painted.ts`.
- Read for the neighbours: AS2's (from line 130), SV1's, OR1's and JB1's notes; SV1's `resume.ts`.
- GT2 has no sheet of its own: `quality/gt2/` has no files, and its two queued runs and logic run were still waiting in the last log line (02:23).
- `quality/jb1/walk-844-gate-1.jpg` and `walk-844-rest-gate-1.jpg` (the joined build, 844x390): the new face stands in the grown arch in OR1's isle, eyes open, then the wide with Zip under it, then the lab with two columns (ZIP, WARDEN), the Warden's word a dark block, Gus's and Pim's lines. The face is the plain gold round four. No acting, question, puzzled look, last picture or name is in them.
- `quality/as2/f5-*` (Blender): round five has much stronger colour than round four. These sheets still show the red beside the nose and the crimson over the eyes that AS2 says it mended afterwards.
- `quality/as2/f3-last-picture-844x390.jpg` (Blender): today's name lies across the face. This bears out why GT2 moves it.
- `quality/or1/isle-from-the-builder.jpg` (stand-in light): the opening of the last picture has the roof against the bough; higher, there is a band of sky. The court's great tree is in the middle of the arch.

## Files

| File | Mark | Why |
|---|---|---|
| `src/city/gate-face.ts` | GT2, new | stage whole. Imports `loadProp`, `faceCue`, `lambertize`: all in committed files with no pending diff |
| `src/worlds/first-words-gate-face.ts` | GT2, new | stage whole. Imports types from the file above only |
| `tools/probes/gt2-all.sh`, `gt2-build.sh`, `gt2-look.mjs`, `gt2-sheet.py`, `gt2-wire.py` | GT2, new | stage whole, tools |
| `TASK-GT2-NOTES.md` | GT2 | stage whole |
| `src/city/gate-isle.ts`, `src/worlds/first-words-gate-isle.ts` | **OR1**, not GT2 | the first lines say `(task OR1)`; it only mentions GT2. Judge and land with OR1 and PT1 |
| `public/props/way/gate-face-r5.glb`, `gate-face.glb` (changed) | AS2 | not GT2's to stage, but see D1 |

No changed known file carries a GT2 mark (`INDEX.txt`), so there are no hunks to split.

## The special points

- **Which face loads.** By default `way/gate-face` (round four). `way/gate-face-r5` loads only with `gateface=r5`. If that file is missing the code warns and uses round four, so nothing breaks without it. It should land with this batch, because it is the accepted face.
- **What the end shows.** In the wire script only: the last picture through the Gate, then "Bellweather / The First Words" low over the paving, on a dark fade. It is page text laid over the picture, as the committed one is; it is not a card and has no button. A page of Mira's blows into the Gate's book. Nothing links outward.
- **Credits.** Not built. The notes hold a written plan with the owner's names. The title's Credits still shows only the old joke (`src/title.ts:180`).
- **OR1's lens.** OR1 asks for lens (.85, 1.85, 51.7), look (0, 2.9, 46). The wire has (.85, 1.85, 52.3) and (0, 2.7, 46). OR1's sky count was not made for these numbers.
- **SV1's "For GT2".** It asks for `$.passGate()` and an end for the lab (`window.__vlLab.pass()`), each going to the last picture at once with its own end called once. Neither is in the code or the wire.
- **Can the level end without the player's input?** Yes, see D3.

## The wire script

- Read for a value used before it is made: none found. `gateFace` and `gateAct` are made before anything that uses them, and `$` hands them on by getter.
- Its texts match the checkout's files as far as I compared them. JB1's joined build with it started and reached the lab.
- After Continue the face still loads, because SV1's `leaves()` runs the step `free`. If AF1 later supplies `sceneLeaves`, that step is skipped (`resume.ts:33`) and the load call must go there too.

## Defects

None blocks landing.

**D1, fix next round.** `src/worlds/first-words-gate-face.ts:18`. The default is round four; round five was accepted as the Gate's face (AS2's notes, 23:52). State: any normal address without `gateface=r5`. Result: the player sees the older, plainer paint, as in JB1's sheets. Mend: `files.face` to `way/gate-face-r5`, landed with that file.

**D2, fix next round.** `src/title.ts:180` and `tools/probes/gt2-wire.py:40-44`. No credits at the end; "Desmic as the creator", Claude and GPT are named nowhere there. State: play to the end. Result: the name, then nothing, and the player stays held (`first-run.ts:274`, phase `end`).

**D3, fix next round (committed code, now GT2's scene).** `src/first-run.ts:383` with `first-words-run-return.ts:9` and `:28`. State: the seal is open and the player puts the controls down. After 9 s (26 s if Zip has not yet spoken aloud) `toGate()` runs; the question, Zip's answer, the lab and the name follow by themselves. The wire makes this held stretch longer (question at 11.1 s, dark 13.6 s after the answer) and leaves the cause. It goes against "nothing may end a scene without the player's own input".

**D4, fix next round.** `tools/probes/gt2-wire.py:80`. The monitor's six next words for Zip are fixed (home, dawn, her, a kite, why, more). The committed ring shows words this player really used (`lab-scene.ts:42-46`). State: a player who never said "kite". Result: the lab shows words that are not his, given as what Zip's engine has next. The notes admit it.

**D5, fix next round.** `tools/probes/gt2-wire.py:40`. No `passGate` and no lab `pass`. State: a player who has seen the ending holds to pass it. Result: nothing; the whole sequence must be watched again.

**D6, nit.** `tools/probes/gt2-wire.py:66`. The last picture's opening lens is not OR1's (numbers above).

**D7, nit.** `src/city/gate-face.ts:78`. A blink the acting asks for is dropped if the Gate's own random blink is under way. State: its own blink starts just before 4.1 s of `answered`. Result: the slow blink before it lets him in does not come.

**D8, nit.** `tools/probes/gt2-sheet.py:14`. It saves into `quality/gt2/` and never makes the folder. If the folder is not there the sheet step stops with an error.

## New story facts (for the owner when he plays; all only seen once wired)

1. A page of Mira's blows over the arch and the Gate's book shuts on it. On by default (`MIRA_PAGE = true`, line 15).
2. After Zip has gone on, the Gate looks at the player with one brow up.
3. The lab: the Warden's engine had one certain next word, withheld ("nothing" with `wardenword=1`).
4. The lab: Zip's six possible next words.

No spoken line is new or reworded.

## Not verified

- The acting in motion, the question, the puzzled look, the pages, the last picture, the name's place, Mira's page.
- Round five in the game, and AS2's two mends to it.
- 1920x1080, sound, the mouth with a voice, the cost of the face.
- The node and key names inside the GLB files: compared with AS2's build and check scripts only. Round four loads in the joined build.
- Types against today's committed tree: only the worker's and JB1's word.
- No key, token or address was found in GT2's files.

## Second reader

By reading and one picture (`quality/jb1/walk-844-gate-1.jpg`). No program was started.

- D1, default face is round four: HOLDS. `first-words-gate-face.ts:18` names `way/gate-face`; `others.r5` is used only when the address says `gateface=r5` (`gt2-wire.py:28`). AS2's notes line 240 say round five is accepted by the supervisor. (AS2's line 244 did ask for it behind that switch, so the worker did as told; the default is now out of date.) The JB1 sheet shows the plain gold face.
- D2, no credits at the end: HOLDS. Nothing in `run/gate.ts` or the wire adds a line after the name, and phase `end` stays frozen (`first-run.ts:274`). The brief makes the credits second-part work that waits for UI1, so it is unbuilt work, not a fault in these files. `title.ts:180` does name Desmic; it does not name Claude or GPT.
- D3, the end comes with no input: HOLDS. `first-run.ts:383` runs `toGate()` on time alone, and line 386 asks the question on time alone. Committed code, not in GT2's files to land. `first-run.ts` is LW1's and the core's on this point (the brief: "LW1 decides when toGate() is called").
- D4, Zip's six words are fixed: HOLDS. `gt2-wire.py:80` has them as text; line 89 returns before the committed ring, which reads `met` and `borrowed` (`lab-scene.ts:42-46`). The notes admit it.
- D5, no way to pass the Gate and the lab: HOLDS. No `passGate` in `src/run`, no `pass` in `lab-scene.ts`, none in the wire. SV1 has not joined its hold to them either (`resume.ts:77` works in phase `scene` only), so both sides are needed.
- D6, last picture's lens is not OR1's: HOLDS, a nit. The wire has z 52.3 and look y 2.7; OR1 asked for 51.7 and 2.9. GT2 chose its own by projection (notes, "Changed on 24 Dec") and says the sky is for the joined run to show.
- D7, an asked blink can be dropped: HOLDS, a nit. `gate-face.ts:78` needs `blinkT < 0`; the Gate's own blink lasts about .28 s and may be running at 4.1 s of `answered`. Rare.
- D8, the sheet script does not make its folder: HOLDS, a nit. `gt2-sheet.py:14` saves into `quality/gt2/` with no `makedirs`, and `gt2-look.mjs` makes only its own frames folder. Whether an empty folder is there cannot be seen by reading.

## Staging risks

- `src/city/gate-face.ts`: none found. Imports `loadProp` (`kit/kit.ts:107`), `faceCue` (`kit/face-rig.ts:16`), `lambertize` (`painted.ts:459`); none of those files has a diff. Not in `src/kit`, so naming the Gate is allowed.
- `src/worlds/first-words-gate-face.ts`: none for the type check (types from the file above only). It names two model files as text. `gate-arch-grown.glb` is on disk and not in `status-public.txt`, so it is taken as committed.
- `tools/probes/gt2-wire.py`: a tool. No value read before it is made: `P`, `gateFace`, `gateAct`, `replyAt` stand above `gateNow`, `toGate` and `lastPicture`. It refuses a path outside `_scratch_review`.
- Other `gt2-*` probes: tools, start nothing by themselves. No carriage returns in any `gt2-*` file.
- `TASK-GT2-NOTES.md`: its git state is not in the status lists; look before staging.
- No whole-file line-ending change can be judged: GT2 has no diff file.
- `docs/briefs/task-GT2.md` is changed (status line 3) and has no diff in `diffs/`. Read its diff before staging.

## Missed

- `docs/briefs/task-GT2.md:1`: a changed known file of this task, in neither the stage list nor the keep-out list. No diff was prepared, so nobody has judged what changed.
- `src/city/gate-face.ts:51` and `:60-63`: the fall back to round four covers only a file that does not load. If round five loads but lacks one key or node, line 60, 61 or 63 throws, line 67 takes everything out, and the old empty arch stands with no face. AS2 says names and keys are the same; nobody has loaded round five in the game. Matters the day it becomes the default.
- `src/run/resume.ts:49` with `src/first-run.ts:383`: once SV1 is wired, Continue on a finished game puts him at the open seal with the clock running. If his first word aloud was said, about 9 s later the whole ending plays again with nothing pressed, and it cannot be passed (D5). It makes D3 and D5 worse together.
- `src/run/resume.ts:33`: if AF1 supplies `sceneLeaves`, step `free` is skipped on Continue, and with it the only call that loads the face (`gt2-wire.py:47`). The old arch would stand at the end. The first report says this; its result list does not.
- `tools/probes/gt2-wire.py:66`: OR1's second request, (b), is not answered. The court's great tree stands dead centre in the arch, under the face, as the last picture opens and in "the two of them". OR1 suggests the lens at x .1; the wire keeps x .85.

None of these holds the landing: no file in the checkout calls the new code.

Final verdict: land with notes.
