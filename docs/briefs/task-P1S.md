# Task P1-S: the v14 story pass, rebuilt with review D's amendments

## Why
Review D: "As built, the story is a borrowed rescue plot ... The deep layer Desmic describes (an inner world of AIs, two
founders watching run v15, a previous run that was capable but not aligned) is on the title screen and nowhere else."
Score as built 4/10; the v14 plan is "a 7 on paper". A 9 is "the Portal standard: a villain whose every line is in
character and quotable, a twist the player works out from clues before anyone says it, a protagonist whose jokes come
from what he notices and whose voice audibly comes back, one joke per beat that also teaches, and an ending dilemma the
player feels in the stomach." The first build of this pass (task S, 29 Nov) was lost when the cloud machine was
replaced; this is the rebuild. Desmic agreed the world bible's direction on 10 Dec ("go ahead").

Read first: `ENV4.md`, `DECISIONS-20261210.md` (binding: D1 the flag's price, D2 voice Zip, C3 the knots, the world
twist), `docs/STORY-V14-SCRIPT.md` (the base), review D in full (`docs/review-20261210/D.md`; its finding 6 amendments
replace the script where they differ), `docs/WORLD-BIBLE.md` sections 1, 4 and 5, and what task P0-C already changed
(`experiments/bellweather-arcade/TASK-P0C-NOTES.md`: the Warden's new lines and direction, Zip's cuts, the title chat,
the ending's last thought; build on them, do not undo them).

## What to build, in order (finish and verify each before the next)
1. **The attack turned around.** The shield holds; Mira steps out and trades herself for the town's voices ("I write
   them! Take me, and leave theirs."), "Follow my lights"; Zip's thought "That's not how the Mario one goes." Cut "Guess
   I'll have to save her now". The square's colour drains as the voices are taken (the bible's fray): use the existing
   colour/mood controls and the stolen-voice jars, no new art. The Warden's ship is called the Eye in any text.
2. **The anomaly flag as stakes.** Four lab cut-ins (the script's), with D's amendments: cut-in 2 uses the cereal-box
   prompt-injection joke, not the prince; Pim "Anomaly flag's at two." / Gus "What happens at three?" / Pim "Same as
   last time." The flag climbs as Zip fixes stops; show it on the lab monitor the title already has
   (`zip.courier · anomaly flag: N`). Read the knot outcome from `window.__vlFlag` if task P1-L has set it (it builds
   the knots in parallel); otherwise count stops fixed.
3. **The clues.** The Loom clue as an eval transcript woven in the cloth (`v14 · eval 0931 · Q: "Is the bridge safe?" ·
   A: "Yes." · rating ★★★★★ · PASS`, Zip: "Five stars. The bridge is gone. Somebody was proud of that."). The script's
   other clues (the berth plate `COURIER 14 · VACANT`, Pim's voice in a jar "v14, say something else. Anything else.",
   the status line) with the plan's rule: players learn it from clues, never from a speech.
4. **The ending.** "Hello, fifteen." plus the ears (the left ear bent like Zip's); cut both explanations. If Zip treated
   the Warden's words as read-not-obeyed at the knots, a variant ("You read my words. You didn't follow them."). The
   last question "Do I tell them?" with the flag visible, then the last thought P0-C wrote. One honest line in the lab
   epilogue that the real thing is a learned net, not a count table (decision C1), in the lab's voice, as a joke.
5. **Zip's voice comes back.** Choose about 15 key lines for Zip to be voiced, from robotic early to clearer late (cast
   direction per line in `src/worlds/first-words-voice.ts`); regenerate `public/voice/lines.json` with
   `node tools/voice-lines.mjs` (after a build). Do not call the TTS API: list the new and changed voiced lines.
6. **Side cast and townsfolk** (D finding 8): each named townsperson sets up something that pays off later; cut the
   template lines. Keep the Gate exactly as he is.

## Constraints
- Worktree `/tmp/claude-0/wt-p1s` (branch `p1s`), scratch `/tmp/claude-0/P1S`. You own the story files: `src/title.ts`,
  `src/worlds/first-words-story.ts`, `first-words-lab.ts`, `first-words-demo.ts`, `first-words-opening.ts`,
  `first-words-voice.ts`, `bellweather-lines.ts`, `first-words-marks.ts`, `first-words-peal.ts`, and `src/story.ts` where
  a beat needs wiring. Task P1-L works in parallel on the stops (`stop2-loom.ts`, `stop3-chime.ts`,
  `first-words-echo.ts`, `engine-holo.ts`, misfires, teachcheck data): in those files only reword lines, never change
  mechanics, and list each edit.
- House style: sentences of twelve words or fewer, barks in passing, no narration; one joke per beat, and it teaches.
  Original lines only; no quotes from existing games or films.
- storycheck, tsc, kittest, `npm run -s check`, and the flow test at the default size and 844x390 `--reading` before and
  after. Update the flow test where the story's steps change, never to hide a failure.

## Measure and report
- Every new or changed line, by beat, in one table (speaker, old, new, voiced or not).
- Words on blocking screens and reading-only seconds (the flow test's reading report) before -> after.
- Frames of the attack, each cut-in, the Loom clue and the ending at 844x390 and 393x760; look at each.
- Not verified (audio, feel). Proposed changes in their own section; flag anything Desmic should hear or read first.
