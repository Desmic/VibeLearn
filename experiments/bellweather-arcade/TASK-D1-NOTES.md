# Task D1 notes: say anything, typed or spoken (behind ?dream=1)

Worker D1, branch `d1`, worktree /tmp/claude-0/wt-d1, scratch /tmp/claude-0/D1, lock /tmp/claude-0/game.lock.2.

## Done
- Baseline: main b-0cf97ae9883f, tsc ok, `npm run -s check` 18/18.
- Code written (uncommitted at first): kit/word-space.ts (new), kit/utter.ts (readFree, 3 archetypes, new reasons, DreamRules),
  kit/made-things.ts (buildParts), kit/say-line.ts (new: painted line, hidden input, listen()), src/dream/dream.ts (new),
  worlds/first-words-dream-words.ts (new: catalogue, vectors, looks, lines, lab variant), utter-lab.ts (dream hooks: Speak
  opens the say line, sayFree, catalogue looks, carry/climb/sound outcomes, 4th platform, ledge, sleeper), style.css block,
  main.ts hooks (listed below).
- main.ts hooks: import line; `let dream` line; lab line gets `...(dream=1&&lab=utter?dreamLabOpts(()=>dream):{})`;
  one line building dream after the lab; `dream?.tick(dt)` after `utterLab?.tick(dt)` in the frame loop and in simulate.

## Next
- Nothing left in the brief; the report is the last step. (If resumed: read the report draft in the final message.)

## Final runs (frozen b-0fe9f52d7fc6 unless said)
- dreamtest 844x390 touch: 35/35. dreamtest 1280x720 keyboard (b-bcb2ad82e61b): 35/35. dreamtest --only lab on b-aa49c9dd6467: 9/9.
- flowcheck --input touch --viewport 844x390 --reading, switch off: 425 passed, 1 failed (outlook rail, known).
- flowcheck title,meet,idle,spark with VL_EXTRA='&dream=1': 57 passed, 1 failed (outlook rail, known).
- utterlab (switch off): first run FAILED (could not absorb rope/away/long/tiny); baseline main passed; rerun on the same
  frozen build passed 14/14. Not reproduced; cause unknown.
- old speak() vs new speak() on 19,469 phrases of the existing labs: 0 differ.
- npm run -s check: 18/18 on b-aa49c9dd6467.

## Measurements
- Catalogue BEFORE (measure.mjs on b-0cf97ae9883f): things 9, modifiers 9, archetypes 3; 200 random phrases: 35 made, 12 distinct.
- Catalogue AFTER (b-0fe9f52d7fc6): things 67, modifiers 46 (39 pure + 7 things that act as stuff; before: 6 + 3),
  archetypes 6; 200 random phrases: 189 made, 116 distinct. Word space: 478 words x 34 dims.
- dreamtest: 844x390 touch 34/35 then fixes; 1280x720 keyboard 35/35 (b-bcb2ad82e61b). npm run -s check 18/18 (b-0fe9f52d7fc6).

## Commits
- 6694288 D1 parts 1-3 (say line, reader, catalogue)
- 6c8d21b D1 part 4 (uttercheck, dreamtest, checks.json)
- 2b97673 carrier leaves after the far gap; notes and final runs (build b-aa49c9dd6467)
