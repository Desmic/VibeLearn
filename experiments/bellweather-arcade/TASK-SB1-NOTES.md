Model: Claude Opus 5.6 (claude-opus-5-6)

# Task SB1 notes: speech stays with its speaker and reads at once

Brief `docs/briefs/task-SB1.md`. 22 Dec 2026. No git changes. Defects: AV4-W10, W11, B12 (speech), F02, PS1's three.

- Build: `bash tools/probes/sb1-build.sh <label> [base]` -> `_scratch_review/sb1/game-<label>` (node_modules is a JUNCTION: never remove). b0 = before (b-b4b456e502d1).
- Probes: `sb1-watch.mjs` (scene, shell; every line's place each frame, lines.json), `sb1-pool.mjs` (ps1-look plus the same), all with VL_LOOK=1. Queue: `_scratch_review/sb1/q0.sh <label>`.

## Written
- `src/hud-world.ts`: `stood / measureStands / plan / stand`: each spoken line, thought and label gets its place here and is handed to kit/air-letters.ts as a `pin` (the kit is untouched).
- `src/film/lab-first.ts`: the talk typed, large, a sentence a row; Pim's unsent lines while the city loads (PACE); the film's clock 2.6 s behind while they type.
- `src/main.ts`: one marked line: the pause mark hidden in a cutscene, back for 2.5 s at a touch.
- Builds: n1..n6 = b0 plus SB1's files; w1, w2 = the whole working tree (with MR1 and RP1 in it).

## Results
- Before (b0): scene + shell 17 moves inside a shot in 10 lines at 844, 20 in 13 at 1920; pool and seal 28 moves in 22 lines at 844 and 32 at 1920, 13 and 11 lines over a quarter of the height from who says them; OVER with speech 3 looks of 410 (844), 3 of 262 (1920); the wanted lock away 22 of 125, 7 of 94.
- w1 at 844, whole pool run: 15 small moves, 5 lines far, wanted lock away 18 of 125, but OVER with speech 6 of 421 (one line, "I will rest here.": the sleeper's own new words are born under it). w2: a line standing on writing leaves in .35 s (was .9), and in its first .3 s is placed again at once.
- Mira: the guide's point for her was behind the lens in her offer; her own head is used now (`miraAt`).
- Nobody else's body is lain across (`people`): MR1-D1.
- Lab's lines: an animation that ended, or waited out a delay, while the page was held lost or delayed a whole line: all of them now begin with the first line and run on (LONG). A stall of the card itself (6-8 s of w1's run) still stops the caret.
- A dead line's place was still counted as taken ground when the next line used the same key (found with sb1-ground.mjs): that is what drove Zip's joke to the far corner. Mended in w6.
- Final: w7 = b-e90d14a21467 (scene, shell, both sizes); w6 = b-5944c6795308 (pool and seal, both sizes; late Start 844); w4 = b-269e03198c0f (early Start 1920); w1 = b-4fceceb94aad (early Start 844). w7 differs from w6 in one number (a line under the chin in a close shot costs more).
- Pool run, before -> after: 844: moves inside a shot 21 -> 18 (counted alike, after the first .12 s), lines far from who says them 13 -> 4, OVER with speech 3 of 410 -> 2 of 394, wanted lock away 22 of 125 -> 11 of 127. 1920: 32 -> 14, 11 -> 4, 3 of 262 -> 0 of 253, 7 of 94 -> 4 of 95.
- Scene and shell: 844 15 moves in 10 lines -> 6 in 18; 1920 15 in 13 -> 5 in 15 (counted alike, after the first .12 s).
- Sheets: quality/sb1/pair-844.jpg, pair-1920.jpg; pool-w6-1920/sheet.jpg; start-w1-844, start-w4-1920, start-w6-844/late.jpg.
- Open: the seal's lines at 844 end up beside Zip (the disc fills the picture); a talker met on a walk still sends a long line across the picture; Pim's drafts are new words (for the owner or RP1); index.html's first caret is small and at the old place until the script runs.

## Second round, 23 December (four more places from the supervisor)

- **GI1-D4, taken.** `ground()` in `src/hud-world.ts` keeps every line off any `saying-face` (a sign's writing) that faces the lens within 14 m and is large enough to read. Seen on w8 at both sizes, by the bell sign: `quality/sb1/more-w8-*/sign.jpg`.
- **Astra F14, taken.** `src/style.css` (short wide screens): Gus and Pim sit either side of the monitor and speak there; the pale name plate no longer shows over the lab's title. `src/title.ts`: a bubble has its full size from the first letter. Zip's odd line and the credits were cut off under the monitor's edge at 844; they now take the status line's place. A fifth row (Continue) fits. Probe `tools/probes/sb1-title.mjs`.
- **Astra Gate, taken.** Zip's answer: at 844 its left edge is 60 px in and it stands beside his face; at 1920 beside his face, not high. No new change for that: SB1's first placing. The lab's last two lines: `src/lab-scene.ts` (one line of css), 13 px to 19 px at 844, 26 to 32 at 1920, one row each, clear of the ring.
- **Astra pool, passed on.** The ring's curved text is `src/city/inward-place.ts`; the disc's ink is `src/city/seal-place.ts` (`drawGhosts`, `litWord(..., 'ink')`, opacity `k*(.35+.65*share)`).
- Builds: w8 (sign, gate), w9 (lab lines), w10, w11 (title).
