# TASK ST2: from the loss to the door of the pool

Worker model: Claude Opus 5.6 (`claude-opus-5-6`). 25 December 2026. Brief: `docs/briefs/task-ST2.md`.

## Done (part 1 and 1b)

- **The emptied court.** `src/kit/place-drain.ts` (new) takes colour out of a place by where things stand in the world, warm colours first. `src/worlds/first-words-emptied.ts` holds the numbers, `src/city/court-emptied.ts` says each frame where colour stays (the thin place, Zip, her page, letters and made things, the far side of the gap) and lets it come back in waves as the shell, the dark, the door and the gap open. Drawn inside `src/kit/lens-focus.ts`.
- **Quiet.** The same file holds a floor under the court's quiet, by place. `src/city/loss-sounds.ts` (new): a warm hum at the thin place that grows as he nears.
- **The lens in the shell.** Cause, read in the code: `holdLens` in `src/city/trap-place.ts` made the shell a wall for the follow lens and only let it 1.4 m out, and only toward the thin place. A walk toward the lens therefore ran into it. Now it may stand 7 m outside in every direction (`room` in `src/worlds/first-words-pieces.ts`); the court's real walls still stop it.
- **The view given back at `free`.** `src/kit/view-back.ts` (new), set in `src/run/warden-leaves.ts`, read by one line in `src/main.ts`.
- **Light.** `emptied` in `src/worlds/first-words-light-loss.ts`: the sun lost its warmth.

## Said during the work (25 December, by the supervisor from Desmic)

- The hold on the shared files has ended (`d2bc5f6`). Shared files land by `_scratch_review/st2/apply.py --land`.
- The lab knows about the Warden: nothing here may say or imply it does not.
- Made things stay; nothing frays for want of being said. The Warden takes the colour and the voices, and what the player and Zip do brings them back. The parked idea (a word can take a thing back out of the world, as energy) is a reason behind the "unsaid" way out, nothing to build.

## Done (parts 2, 3, 6 in code; what has been looked at is said in the report)

- **The gap** will be walked: `hop` false in my build copy; still true in the checkout until the crossing has been seen (`?hop=0` tries it). The old posts, ropes and planks are gone; a grown tip leans out on each side and closes over what he lays across (`src/city/gap-edge.ts`, `tips` in the way-out data). A bud on the near tip gives him the word "bridge" (`grown-tip` in `PLAY_SOURCES`). A word he has not gathered still falls as letters, and long enough letters are walked. The said bridge: `src/worlds/first-words-dream-bridge.ts`.
- **The Warden's pictures:** the green slab hides in `leaves`, the garden arch in `either` and `wide` (`src/run/warden.ts`); a made thing between lens and subject makes way (`clearWay` in `src/city/play-loss.ts`).
- **The dark:** the door's light glints through it and it leans further from him (`glint`, `holes.him` in the way-out data).
- **Lines:** the table of the brief and the five of the story audit. None of them had a clip.

## Next

2 the gap · 3 the Warden's pictures · 5 the door · 6 the dark · the lines table · what he is going after, as he leaves the court.

## Asked for (files I do not own; all tried in my build copy by `_scratch_review/st2/asks.py`)

- **ST1, `src/worlds/first-words-dream-words.ts`:** the `bridge:` row of `DREAM_LOOKS` becomes `bridge: SAID_BRIDGE,` with `import { SAID_BRIDGE } from './first-words-dream-bridge';` at the top. The said bridge is then one long folded sheet.
- **ST1, `src/city/court-paint.ts`, the lip loop:** before `leaves.setMatrixAt(i, ...)`: `if (L.clear && x > L.clear[0] && x < L.clear[1] && z < L.clear[2]) s.setScalar(0); const bare = s.x === 0;` and in the bloom loop `s.setScalar(bare ? 0 : .7 + r() * .8)`; and in `src/worlds/first-words-city.ts` the `lip` data of `OA_COURT_BODY` gets `clear: [-1.2, 6.2, -9] as [number, number, number]`. The hedge no longer hides the drop.
- **ST1, `src/worlds/first-words-voice.ts`:** four keys, in `_scratch_review/sup/story-lines-ST2-to-ST1.md`. No clips exist for them.
- **Owner of `src/zip/zip-expressions.ts`, line 64 (`call`):** `open: .85, frown: .5` to `open: .6, frown: 1`, and `head: [.1, 0, .03]` to `[.04, 0, .06]`. With the corners up it reads as a laugh.

- **ST1, `src/city/court-paint.ts` `buildCourtBody` and its data:** the court's rock reaches 2.4 m past the lip and fills the drop; `notch` cuts it back under the way out. Exact text: `asks.py`.
- **ST1 or MW1, `src/worlds/first-words-made-look.ts`:** a `bridge` row in `MADE_MARK_PLACES`, so the made mark runs down the crease as the seam of light. Exact text: `asks.py`.
- **ST1, the two `canopy_post` rows (z -8.14):** they stand in the door's picture at 1920x1080; move them out to about x -2.6 and x 5.0. Not tried.

## Measurements (look runs: distances, never times)

Holding S toward the lens after the loss, 1920x1080. Before (b-2b49662e56a1): nearest 1.05 m, see-through in 247 of 347 frames. Now (b-df3c73947bf5): nearest 2.71 m, 0 of 277. In 844x390 before: nearest 1.05 m, see-through in 86 of 190; now: run queued, `_scratch_review/st2/looks/p1-844.log`.
The probe's own count of "out of the picture" stayed 0 in the before runs although stills show him gone: do not trust that column.

## Not verified

The sound (nothing listened to). The walked crossing (the probe pushed him against the door post). 844x390 of everything new. Kite, boat and a long word at the gap.

## For Desmic when he plays

A bud on the grown branch tip by the gap gives Zip the word "bridge". Is that too much of a gift?

## Left for later

Whole planted lip, the dark's layers rebuilt, gardener lens, wind below the edge, saves, reduced motion, pad, tools, tests, Low and Medium.

## For the supervisor

The Warden and Mira leave south over the lake; the way out leads north. Only her pages join the two. Enough?

## Tools

`tools/probes/st2-look.mjs` (stills and a per-frame lens record), `tools/probes/st2-sheet.py` (sheets), `_scratch_review/st2/st2-build.sh`.

## 25 December, 17:00: the Warden's entrance and the taking of Mira (first, by the supervisor's word)
- Committed as 5cbd79e: the emptied court and the lens.
- `src/run/warden.ts`, `src/worlds/first-words-run-warden.ts` (saved, waiting to be seen): the round bed is not drawn in the shots `low`, `either`, `wide`, `back`, `walk`; `back` is taken from behind Zip (`over`), so Mira is seen from the waist and the Warden whole; `walk` is further back; `crown` tilts the lens until the Warden's hood is in the picture; `clear` (m): at a cut nobody but Zip and Mira stands in the picture nearer to the lens than that.
- The pale arches round the court (ST4's still) are not the shell. They are the smoke walls beside the gate, which `restyleVeil` (court-paint.ts) took for the old flat veil. `src/city/way-out.ts`: they carry the mark it asks for. `src/first-run.ts`: `run=wall` puts the way back as walked (`putBack(whatStands({ at: 'seal' }))`). Waiting to be seen.
- Looks: `_scratch_review/st2/queue.sh` (build out-p5): f-1920, f-844 (the scene), q-starts-1920 (the late starts and the crossing with hop=0), q-reach-844.

## 25 December, 20:15

- The Warden's scene seen whole at 1920x1080 and 844x390 (sheets `quality/st2/warden-scene-1920-before-and-now.jpg`, `warden-scene-844-before-and-now.jpg`). `edge` and `clear` keep a cut head and a child out of the shots.
- `hop: false`: the gap is crossed on foot over what was said. Seen with `?hop=0`: bridge, kite, boat, watermelon at 1920; bridge, watermelon at 844.
- THE BLACK COURT (found by SB3): the lens stood inside the smoke beside the door with the court behind it. Shown by hiding the smoke (lit) and hiding the Gate's face (still dark). Mend: `uAway` in `src/city/way-out.ts`: the smoke thins to nothing for a lens inside or past it. Seen at 1920 all round, the shell shut and open.
- `run=wall` stands past the gap: no smoke, no shell there. To test the court after the loss use `run=warden` (about 110 s to the shell).
- D2-01, D2-04 (code review): written in `play.ts`, `trap-place.ts` (the getter `opener`), `court-emptied.ts`; type check clean. D2-05 goes with `hop: false`.
- `src/kit/payoff.ts` is as committed again: a petal I wrote there made not-a-number points (a power of a number just under 0), and it is the old game's code. The jury's flat pieces (V4-41, V5-57) come from somewhere else, not found.
- Written, waiting for a look: her page's back (`page-kept.ts`, `play-loss.ts`, go together); `pieces-place.ts` `signMark.place` +.22 (SB3 decides).
- 20:25: her page's back seen in his hand (844); D2-04 seen (844, `run=gate` in full colour from the first still); the black court mended at 844 too.
- For later (small): from the door's side, with the shell shut, the whole court stands in full colour, because the thin place keeps the colour of what is behind it (`through` in `court-emptied.ts`). It should do so only for a lens on the court's side, without a jump as the lens passes.
- 21:15: D2-05 seen at 1920 with the shipped switch (`quality/st2/gap-tips-close-1920.jpg`). D2-01 seen at 844: a bell made at the thin place opens the shell and is known as what did (sound is not new to the dark afterwards); a bell ringing far off opens nothing and is not counted. NOT seen: a shell opened by a run, a flock or a lift.
- `st2-look.mjs`: new parts `dark` (--short 1), `ideas` (--ideas bell|run); `reach` uses the shipped switch now.
- Handed back at 21:15. Open: the rows still `open` in `qa/reviews/walk-jury-20261225-ST2.md`; the thin place's colour from the door's side.
