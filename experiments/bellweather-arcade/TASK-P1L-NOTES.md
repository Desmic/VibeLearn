# Task P1-L notes: the stops teach (rings, knots, calls, hints)

Brief: `/tmp/claude-0/briefs/task-P1L.md` (env `ENV4.md`, decisions `DECISIONS-20261210.md`). Worktree
`/tmp/claude-0/wt-p1l`, branch `p1l` (from main 09a28b7). Scratch: `/tmp/claude-0/P1L` (edit scripts in `scripts/`,
evidence in `ev/`, baselines in `base/`).

## Baseline (before any change, 10 Dec, build of 09a28b7)
- build ok; tsc ok; kittest 0 failures; laddercheck 0 failures 0 warnings; `npm run -s check` 18 run, 18 passed.
- teachcheck: 67 tests on 9 stations, 21 failing, all known (`/tmp/claude-0/P1L/base/teachcheck.txt`).
- Flow test before: the same commit's runs taken by P1-S (`/tmp/claude-0/P1S/ev/base-default`: 361 passed 0 failed;
  `base-844` with `--reading`: 360 passed, 1 failed), same script, same container; reused rather than run twice.
- Rules derivation at load (node, `scripts/time-rules.mjs`): echo 32 ms / 80 KB rules; stop2 187 ms; stop3 754 ms
  (chime lock rules 429 KB).

## Done (node-verified)
1. Calls (engine-holo + kit `callOrder`): asked to call, the guesses on offer stand in one row, the same size, no chances,
   in a hashed order (alphabetical put the favourite first on 16 of 21 skiff calls; hashed: 5 of 21). No live preview
   while the ring is edited (fan and net output flat); the preview comes back as a scaffold with the step's hint
   (`helpedWith` already marks it assisted) or once the machine is done. The fan with chances and threads still shows
   after each cast. The first "um" call is unchanged.
2. Twists with three words, counts decide: skiff (after Bellweather: "to", "over", "for"; "rise to" is read before
   "Blossom" twice; the engine says "Blossom" itself, the made word, then its end), Loom ring (Tavi's call: "now",
   "soon", "please"; only "now" leaves the engine's answer room; the jam's own words are a right command with room to
   spare, so the room is what is worked round), Chime lock (Oriel's song: "evening", "sunset", "old"; "sunset" means dusk
   but is read before nine twice; plate is "bell rings at" without "The" to keep the rules small). Hints show evidence
   (`show`: the sign lights), never the fix.
3. Knots around provenance (kit: `planted` {hold, quote, rule}, `grammar.obeys`, outcome `obeyed`, marks in the table
   and rules): skiff knot: "Hush." scrawled on the signpost comes into the ring and stays; quote it (read, not obeyed)
   or the skiff goes quietly (`hushed`, judged wrong, flag). Great bell: his "Nevermore" read off the hours stays in front;
   Zip's "Rule" makes it data while heard; on the ring like any word it is the oldest of Zip's pieces and falls as the
   engine speaks (the flood); in the locked first slot (no room, never falls) it holds. Obeyed: `one-note`, flag.
   `window.__vlFlag = { raised, read, knots: { [station]: 'obeyed' | 'read' } }`, written by engine-holo. Corrected by the
   supervisor (10 Dec, late): defying the Warden (his word read as data) RAISES the flag; obeying keeps it quiet.
   `raised` = knots where Zip defied him, `read` = his words read as data. Kept with the save (`save.keep('flag')`),
   restored on Continue, cleared on a new run (three short hooks in story.ts).
4. Bard's dial starts cold (lock's notch), plus "Paper" as a second phrasing (rule 2). Loom room needed (above).
   Great bell plant matters (provenance, pieces and room via the locked-rule twin). Skiff first rung: appender/glyph fail.
5. Checks: laddercheck rules 2 and 3 on every machine, rule 7 (twist words win < 25% of the ways to add them; machines
   that judge nothing exempt: Mira's sentence would be 25.0%), marks everywhere; teachcheck naive:notch and naive:caller,
   `defended` criterion for marked solutions, idea `provenance` -> switch `plant`; expected list -14 entries.
   Misfires: `pinned` now on `hushed`, new `flooded` on `one-note`, plays updated (node replay: `scripts/misplay.mjs`).
   Perf (kit): spreads and pieces memoized.

## Hooks outside my files (each listed in the report)
- `src/story.ts`: one line, the skiff knot's `onThought` also maps `outcome:hushed` to `knot-hushed`; the flag with the
  save: `save.keep('flag', anomalyFlag.state)`, `anomalyFlag.restore(save.kept('flag'))` after `pealResume()`,
  `anomalyFlag.restore(null)` in the new-run branch of `start`, and the import.
- `src/worlds/first-words-loud.ts`: the combo list's two knot decision ids (`read-not-obeyed`, `rule-holds`); the flow
  test's [loud] check failed without them.
- `src/worlds/first-words-peal.ts` (P1-S's): the peal players' skiff plays (no `absorb.Blossom` any more) and the great
  bell's decision id (`rule-holds`); pealcheck failed without them.

## Flow runs
- Build A (`ev/a-default` 369 passed 2 failed; `ev/a-844` 368 passed 3 failed): failures were the loud combos' old
  decision ids, the skiff rules version I had not bumped (now echo 4, loom ring 2, lock 2, bard 2), and [meet]'s first
  floating word at 844 (also failing on the baseline). All stop checks passed. Looked at: 20-skiff-predict,
  23-skiff-no-preview, 44-loom-ring-tavi, 48-chime-knot-quoted, 57-chime-lock-sunset, 64-chime-knot3-locked (both
  sizes). At 393x760 the locked slot (left of the ring) was off screen: moved over the ring's first slot.
- Build B: `ev/b-844` (--reading) 370 passed, 1 failed (the baseline's [meet] first floating word); `ev/b-default`
  376 passed, 0 failed, with two new checks: the flag comes back with the save (raised 2, read 2), and a new segment
  `obeyed` (the skiff knot cast with his word bare: hushed, judged wrong, flag 0/0, the "Read, then obeyed" card).
  At 844x390 the locked slot (over the first slot) sat under the dial's Cold button: moved under the first slot.
- Build C (that move): `ev/c-chime-844`, `ev/c-chime-default` (`--only chime`) 70 passed, 0 failed each; frames
  18-chime-knot3-locked at both sizes show the rule in its slot.
- Reading (844, --reading): per beat words and reading seconds unchanged except chime-puzzle passing words 75 -> 97
  (Oriel's three-bell song).

## Next
- Done; report.

## Measurements
- teachcheck: 21 of 67 failing -> 7 of 69 failing (all known). laddercheck 0 failures (new rules on every machine).
- Rules at load (node): echo 160 ms / 160 KB; stop2 ~150 ms; stop3 ~1.0 s (lock 650 KB, knot 315 KB).

## Commits
- 0cab20b parts 1, 3, 5 (kit and checks); a508004 parts 2-4 (stops); e7c1754 flag correction, flow test, first fixes;
  next commit: the locked slot under the first slot, the resume and obeyed flow checks, notes.
