# Task TS3 notes: a right guess said early

Model: Claude Opus 5.6 (claude-opus-5-6). 22 December 2026. Brief: `docs/briefs/task-TS3.md`. Defect: TS2-D4 (and D1 to D3 looked at again).

- Build: `bash tools/probes/ts3-build.sh <label>` -> `_scratch_review/ts3/game-<label>` (its node_modules is a JUNCTION: never remove that folder). b0 = before (b-63493f1c4843).
- Probe: `bash _scratch_review/ts3/go.sh <label> near|far|page|wrong|way` (tools/probes/ts3-early.mjs, both sizes) -> `quality/ts3/<label>-<way>-<w>`.
- **Seen before** (b0, `quality/ts3/b0-near-844`, `-1920`; sheets `_scratch_review/ts3/b0near-*.jpg`): at the thin place, the page's word read, "bell" falls as letters, "Letters again. Good for
  standing on, not much else.", then nothing for 20 s and more; a second "bell" the same. The shell stays closed at both sizes.
## Written (t1 = b-535c21b63704)
- `src/worlds/first-words-run.ts` EARLY (data), `src/first-run.ts` listen/tickEarly (wraps the play's `say`; when the letters have landed: the ring to the shell; the one who can lend it
  speaks now, by opening their `reach` in PLAY_SOURCES), `src/city/trap-place.ts` `tried()` (ring, thin place answers; Mira's page, if unread, is carried to him and drawn back).
- The same for the dark (light, a ring) and the door (a ring, tiny, a flier). The gap is not silent: any word lays stones ("Some of a bridge.").
- **Seen** t1/t2 (`quality/ts3/t1-near-844`, `t2-short-844`, `t2-short-1920`): "bell" too early -> letters, the ring of light in the shell, the thin place brightens, the gardener's line, the word lent; the
  second "bell" opens the shell. Mended after: his line named "dark", not "bell"; the page's flight was hardly seen (higher, larger: t3).
- t3 (b-65a5030901c5) far at 1920 seen (`quality/ts3/t3-far-1920`, still 05: the page coming from the lit opening): "bell" 7 m from the thin place; page to his feet, gardener, word; opened at the first "bell" there.
  Fault found: the court's close shot of the old man came in across the gardener's answer. Mended: it waits (`EARLY.hold`).
- t4 (b-9fa0a36f141e): all of the above. Queue `_scratch_review/ts3/queue.sh t4 far look on way near short`.
- t4 far seen at both sizes (`quality/ts3/t4-far-844`, `t4-far-1920`): the answer stays in the player's own view; OPENS true at both. Next: look, on, way, near, short of the same queue.
- t4 look seen at both sizes (`_scratch_review/ts3/t4look-844.jpg`, `t4look-1920.jpg`): the opening in view in 15 of 16 at each; place 4 turned misses it at both: the court's close shot of the old man, not the shell.
  Mended in first-run.ts (the close shot waits while the shell is shut). t5 = the shared tree as it stood 23:59 plus that. Queue: `queue.sh t5 look way on short near wrong`.
- t4 on at 1920 seen (`quality/ts3/t4-on-1920`): "light" at the dark before he has a word for it -> star lent, "star" opens the dark. At the door he had already met "tiny" on the way, so the door's early answer was not exercised.
- t5 (b-f8ef34fb3d24) look seen: the opening in view 16 of 16 at both sizes (`_scratch_review/ts3/t5look-844.jpg`, `t5look-1920.jpg`). way at 1920 seen: opens. t4 on at 844 seen: dark opens. Waiting: way 844, short both.
- t5 way, short seen at both sizes: open. t5 wrong at 844: "chair" (wood floats: a try only the shell answers) started the pause and the "bell" said next was met with silence. Mended (first-run.ts); t6 = tree + that: `queue.sh t6 wrong`.
- t6 (b-fb06d06ab278, the shared tree at 00:39, 23 Dec) wrong seen at both sizes: "chair", then "bell": answered, and the next "bell" opens. t4 near seen at both: opens. `tsc` clean. No process of mine left. **Task done.**
- The eight places: before = `quality/ts2/t8-844p.jpg`, `t8-1920p.jpg`; after = `_scratch_review/ts3/t5look-844.jpg`, `t5look-1920.jpg` (16 of 16 at each size have the opening).
- Defects
  - TS3-D1 mended: right word met with silence in the shell (b0 b-63493f1c4843, 22 Dec, both sizes, `_scratch_review/ts3/b0near-844.jpg`, `b0near-1920.jpg`). The same as TS2-D4.
  - TS3-D2 mended: the court's close shot of the old man took the lens inside the shell (t4 b-9fa0a36f141e, 22 Dec 23:56, both, `t4look-*.jpg` place 4 turned). The last cause of TS2-D1.
  - TS3-D3 mended: after "chair" the next right word was met with silence (t5 b-f8ef34fb3d24, 23 Dec 00:32, 844, `t5wrong-844.jpg`).
  - TS3-D4 open, small: the gardener is often behind the lens or off to a side when she answers; her line then sits at the picture's edge with nobody under it (t4, t5, both, `t4near-844.jpg` 06-12, `t5short-1920.jpg` 05).
  - TS3-D5 open, small: a passer-by low at the front of the picture near the thin place (rest of TS2-D2; t5, 844, `t5look-844.jpg` 03 p0-turned; t4, 1920, `t4far-1920.jpg` 22-31).
  - TS3-D6 open, small: a bell left standing answers the dark by itself ("The walls say hello back.") soon after the shell opens (t2 to t5, both, `t5short-844.jpg` 27-29): the dark can go before he has met it. Play code (LN1's).
  - The door's early answer (EARLY.asks, `door`) is built but was not met in a run: he picks up "tiny" on the way there.
