Model: Opus 5.6 (claude-opus-5-6)

# Task BP1: ready for a fresh player

Brief: docs/briefs/task-BP1.md. 23 Dec 2026. Every run is on the logic lane (Intel chip, Low, 844x390, muted): what the game does, never look, motion, sound or speed.
Nothing here is a play-test. No fresh player has played.

## 1. The wrong-answer probe

Build for the whole table: **b-2f208e9f2ede**, sources copied 08:20, finished 08:25 on 23 Dec, `_scratch_review/bp1/game-a/out`. TS4 was changing the shell and the seal that morning: read those rows with this build in mind.

`node tools/lock.mjs logic bp1 -- node tools/probes/bp1-wrong.mjs --root <build>/out --out <folder> --session morning|hands|shell|empty|way|gap|pool|seal`

- "Did first" counts a line, a voice, a named sound, a word made or fallen, the lens or control taken, the shell's wall, his ring and his say line. It does not count light, people turning or painted marks: look at the still beside a silence. A silence may be right.
- Long stands were watched for 45, 60 or 120 game seconds, so "120 of 120" means nothing for as long as it looked, not that something comes at 121.
- Got there by: **A** the game's own start (`title=0`, or `run=warden` for the shell). **B** real keys, except that the bell was picked from his ring by a REMOTE call to get out of the shell. **C** as B, and the pool solved by REMOTE calls. **D** as C, and the seal won by REMOTE calls. The wrong moves themselves are all real keys, clicks and taps.

Builds: b-2f208e9f2ede

**The three longest silences**

| Place | What the player did | What the game did first | After (game s) | Longest silence (s of the s watched) | Got there by |
|---|---|---|---|---|---|
| shell | wait: stands still once he is shut in | nothing | — | 120 of 120 (from 0) | A |
| gap | wait: stands before it | nothing | — | 120 of 120 (from 0) | B |
| pool | wait: stands by the water | nothing | — | 120 of 120 (from 0) | B |

**Every move, in the order of the level**

| Place | What the player did | What the game did first | After (game s) | Longest silence (s of the s watched) | Got there by |
|---|---|---|---|---|---|
| morning | wait: stands still from the first moment | nothing | — | 45 of 45 (from 0) | A |
| morning | guess: says “hello” | nothing | — | 12 of 12 (from 0) | A |
| morning | guess: says “zzqx” | sound made; then at 0 s Zip “A zzqx? It doesn’t know what it is either.” | 0.0 | 7 of 12 (from 5) | A |
| morning | guess: sends an empty line | sound hmm; then at 0 s Zip “I said nothing. Nothing happened. Fair.” | 0.0 | 10 of 10 (from 0) | A |
| morning | guess: says “what do i do” | sound paper; then at 8 s Zip “Mira’s page! The wind’s got it!” | 8.4 | 8 of 12 (from 0) | A |
| morning | guess: says “rock” while the page blows about | sound made; then at 0 s Zip “A rock. It is mostly in the way.” | 0.0 | 11 of 14 (from 3) | A |
| morning | touch: taps all over the picture | he is moved (no key held); then at 1 s a passer-by, folk1 “See the tower on the horizon? Gran called it the l | 1.0 | 4 of 10 (from 6) | A |
| morning | touch: holds Space, then Enter twice | his wheel of pictures opens | 0.6 | 4 of 12 (from 5) | A |
| morning | wander: walks away from everyone, 9 s | sound bump | 8.8 | 9 of 12 (from 0) | A |
| morning | touch: clicks on Zip with the mouse, types “boat”, Enter [at 303,259: line open true, keys go to BODY; after typing it holds ""; after Enter open true, holds ""] | nothing | — | 10 of 10 (from 0) | A |
| morning | touch: the same with a finger on Zip and a real keyboard [at 303,259: line open true, keys go to BODY; after typing it holds ""; after Enter open true, holds ""] | nothing | — | 10 of 10 (from 0) | A |
| morning | guess: Enter, types “boat”, Enter (the way that works, beside them) | sound made; then at 3 s Town “Again! Do it again!” | 0.0 | 7 of 10 (from 3) | A |
| shell | wait: stands still once he is shut in | nothing | — | 120 of 120 (from 0) | A |
| shell | guess: says “open” where he stands | sound air; then at 0 s Zip “Just letters. Well. Letters are something.” | 0.2 | 13 of 14 (from 1) | A |
| shell | guess: says “help”, the second word | sound air; then at 6 s Gardener “It went dark when he passed. And the old bell has stopped. I | 0.3 | 5 of 14 (from 7) | A |
| shell | wander: walks into the wall on the far side, 5 s | sound chime | 1.0 | 2 of 10 (from 6) | A |
| shell | touch: taps all over the picture | sound bell; then at 7 s a passer-by, folk3 “That bell plays one tune. Has done for years.” | 0.1 | 3 of 10 (from 5) | A |
| shell | touch: holds Space with no word of his, then Enter twice [the wheel opened] | his wheel of pictures opens | 0.6 | 9 of 10 (from 1) | A |
| shell | guess: then Enter, types “help”, Enter [Enter did not open his line] | nothing | — | 10 of 10 (from 0) | A |
| shell | touch: presses Escape | his wheel closes | 0.1 | 6 of 6 (from 0) | A |
| shell | guess: then Enter, types “help”, Enter | sound air; then at 0 s Zip “Just letters. Well. Letters are something.” | 0.3 | 5 of 12 (from 7) | A |
| shell | guess: says “hammer” at the thin place | sound chime; then at 1 s Zip “Letters again. Good for standing on, not much else.” | 0.2 | 9 of 14 (from 5) | A |
| shell | wander: leans on the thin place, 5 s | words he has: ["kite","bird"] | 0.2 | 5 of 10 (from 5) | A |
| shell | wait: stands at the thin place | a passer-by, folk3 “Same tune every hour. Safe, I suppose.” | 11.0 | 49 of 60 (from 11) | A |
| signs | touch: goes to the bird on its perch and taps it | nothing | — | 10 of 10 (from 0) | B |
| signs | guess: says “hello” in the court | Zip “Letters again. Good for standing on, not much else.” | 0.0 | 8 of 12 (from 5) | B |
| dark way | guess: says “lamp” (not his) | sound air | 0.2 | 12 of 14 (from 2) | B |
| dark way | guess: says “kite” (his; no answer here) | sound made | 0.0 | 14 of 14 (from 1) | B |
| dark way | wander: walks into it, 5 s | sound bump | 2.3 | 5 of 10 (from 5) | B |
| dark way | touch: taps all over the picture | he is moved (no key held) | 3.9 | 5 of 10 (from 5) | B |
| dark way | wait: stands before it | a passer-by, folk3 “Same tune every hour. Safe, I suppose.” | 97.1 | 97 of 120 (from 0) | B |
| door | guess: says “open the door” | sound air | 1.4 | 12 of 14 (from 2) | B |
| door | wander: pushes on it, 5 s | sound bump | 1.5 | 6 of 10 (from 5) | B |
| door | touch: taps it | his say line opens | 0.3 | 10 of 10 (from 0) | B |
| door | wait: stands before it | nothing | — | 60 of 60 (from 0) | B |
| gap | wait: stands before it | nothing | — | 120 of 120 (from 0) | B |
| gap | wander: walks at the edge, 5 s | sound bump | 0.2 | 6 of 10 (from 4) | B |
| gap | guess: says “jump” | sound air; then at 1 s Zip “Some of a bridge.” | 0.0 | 15 of 16 (from 2) | B |
| gap | touch: taps all over the picture | he is moved (no key held); then at 4 s a passer-by, folk3 “Same tune every hour. Safe, I suppose.” | 0.5 | 7 of 10 (from 4) | B |
| gap | guess: says “kite” (his; one of the answers) | sound made; then at 1 s Zip “All aboard. That’s me. I’m all.” | 0.0 | 14 of 16 (from 2) | B |
| pool | wait: stands at the rim | the lens is taken (the lean over his open ring) | 0.6 | 60 of 60 (from 1) | B |
| pool | guess: types “bridge” and Enter [Enter did not open his line] | the lens is taken (the lean over his open ring) | 0.4 | 10 of 10 (from 0) | B |
| pool | touch: presses 1, the first word offered | nothing | — | 10 of 10 (from 0) | B |
| pool | touch: touches the lily (E), then presses 1, 1, 1 | sound grain; then at 0 s inward-lily “Lily holds a frog, a…” | 0.0 | 9 of 12 (from 3) | B |
| pool | touch: touches the heron, who has the wrong word (E) | sound grain; then at 0 s inward-heron “I fish at night, at night, at…” | 0.0 | 10 of 12 (from 2) | B |
| pool | touch: taps all over the picture | he is moved (no key held); then at 2 s inward-heron “I fish at night, at night, at…” | 1.6 | 2 of 10 (from 7) | B |
| pool | wait: stands by the water | nothing | — | 120 of 120 (from 0) | B |
| pool | wander: walks past the pool to the seal, unsolved | nothing | — | 40 of 40 (from 0) | B |
| pool | guess: at the seal, unsolved: types “open” and Enter | sound air; then at 0 s Zip “Letters again. Good for standing on, not much else.” | 0.1 | 13 of 14 (from 1) | B |
| seal | wait: stands before the seal and does nothing | the lens is taken (the lean over his open ring) | 0.6 | 5 of 120 (from 105) | C |
| seal | guess: presses 1 whenever a word is offered, 6 times | offered on his ring: everything the | 0.1 | 3 of 16 (from 1) | C |
| seal | guess: types “stop” and Enter [Enter did not open his line] | the lens is taken (the lean over his open ring) | 0.3 | 5 of 14 (from 3) | C |
| seal | touch: taps all over the picture | he is moved (no key held) | 1.1 | 4 of 14 (from 9) | C |
| seal | wander: turns his back and walks away, 6 s | Zip ““reed”. Come here.” | 2.1 | 4 of 14 (from 6) | C |
| his voice is back | wait: stands still | the lens is taken (a near shot (run: after)) | 5.3 | 19 of 27 (from 5) | D |

Sheet: `quality/bp1/silences.jpg`.

### Silences and dead ends that look like faults

- **BP1-D1, serious. A click on Zip opens his say line and the keyboard is dead in it.** Anywhere outside his ring. The line says "say anything…", but letters are not written (they walk him instead), Enter does not send, Escape does not close; only another click on Zip does. Shown with a mouse and with a finger in the morning (`runs/hands`), and by stray taps in the shell, at the dark way and at the door (a click aimed at the door hit him). In `runs/way` the dark way could then no longer be solved by typing. `src/dream/dream.ts` `onUp` calls `openLine(true)` for every pointer, which passes `noKeys` to `src/kit/say-line.ts` `open`; `onKey` returns when the line is open. Still so in the source at 13:05: SB3's new `keyed` guard is off for a line opened this way. **For the owner of `src/dream/dream.ts`:** `else openLine(e.pointerType !== 'mouse');` in `onUp`; for a finger with a real keyboard, let the first letter key give the field the keys. Not tried.
- **BP1-D1b. Dragging to look round while his line is open also took the keyboard away** (`drive2` steps 22 to 58: the line held "w", and Space, R and two Enters did nothing until the Warden came). `src/kit/say-line.ts`. SB3 has since changed this file so that Enter and Backspace take the line back; read in the source only, not seen running.
- **BP1-D2. At the dark way a wrong word vanishes.** "lamp" falls as letters and "kite" is made, both inside the dark: one faint letter by the pillar, no kite, and Zip says nothing. Seen in two runs. `src/city/play.ts` (`spot`, and where `dropLetters` lands).
- **BP1-D3. Shut in with no word of his, holding Space opens a ring with nothing in it.** Nothing is drawn, it stays open, and Enter goes to it instead of opening his say line until Escape or a click. `src/city/pieces-place.ts` (`onKey`, and the hold that opens it). Confirmed in `runs/empty`: ring open, Enter, "help", Enter: nothing for 10 s. After Escape the same keys work at once.
- **BP1-D4. The gap says nothing and is hard to see.** Two minutes in the doorway: no line, and from the picture there one cannot tell that the ground ends. Walking at it gives only bumps. `src/city/play.ts` (the gap's stop), and the camera there.
- **BP1-D5. The shell, for somebody who only waits:** 120 s with nothing after "…I'm still in here." It may be meant; two minutes is long. `src/city/trap-place.ts`. TS4 is at work there.
- **BP1-D6. The seal before the pool is solved:** 40 s in front of it with nothing at all, no hint that the pool comes first. `src/city/seal-place.ts`.
- **BP1-D7. "hello" and "what do i do" in the morning get no answer.** Known: the replies exist in `src/worlds/first-words-lexicon.ts` (`replyTo`) and wait for SY1 to call them.

Probably right as they are: the pool (his ring, the hanging lines and the marks stand there the whole time) and the seal, which never went quiet for more than about 5 s.

## 2. The play server on this level

- `tools/playserver.mjs --level first` is the default; `--level old` is the old game, chosen by itself for `--start` with `beat=`/`lab=` and for `--intent game|utter|ngram`. The old paths were checked by reading and `node --check` only, not run.
- New hands: `type`, `hold` (`tools/lib/hands.mjs`). The brief for a keyboard: `tools/playtest/tester-keys.md`. `tools/playtest/drive.mjs` posts a written list.
- **The clock.** Held while the tester thinks, only while the player can act. The film's own time stops with it, but the lab's lines and every voice run on page time, so title, lab, film, Warden and Gate play on unheld and the next look brings up to eight pictures of what passed. When control comes back the game runs 5 s before it may be held, before a look is answered and before the hands move. In the first three drives this did not hold (last cause: a `wait` still running at the hand-over overwrote the 5 s), the clock was held or the picture taken at the hand-over itself, so his say line, which opens 3.65 s in, had not opened when I looked and my first typed line walked him instead. If the hand-over gets longer (`arrive` in `src/worlds/first-words-run.ts`), lengthen `handOver` too.
- `_scratch_review/bp1/drive1`: whole path from title to interview and `end`; my list was one step off and paused the game. `drive2`: the whole way again, through the morning, the page, the Warden and into the shell ("help" became loose letters, and his line was handed over). It showed the hand-over fault and BP1-D1b.
- `drive3` showed the hand-over fault once more. `drive4`, after the last change to the server: from the title, first look with his line open; the trace says "red kite" → a thing (kite), "hello" → nothing seen, "zzqx" → a creature of letters, "bigger" → a change to the last thing. Holding Space for 1 s was accepted, but no wheel shows in the picture taken after letting go, so the server has not been shown opening it (the probe opened it with the same hold). Interview, refusal and `end` as before.
- Sheet: `quality/bp1/server-drive.jpg` (six steps of `drive4`, two of `drive2` for the Warden and the shell). The part of the level after the shell was not driven through the server, only by the probe.

### Still the old game's
`batch-questions.md`, the critic's questions, `tools/jump.mjs` and `tools/triage.mjs`, and everything behind `--level old`. `--resume` was not run on this level.

## Not seen
1920x1080; any look, motion, sound or speed (Intel, Low, muted); the voices themselves; a phone's touch through the server on this level; any build newer than 08:25. No fresh player has played.

## 3. The interview

- `tools/playtest/first-level-intent.json`: the level's intent, **my wording, DRAFT**. `node tools/intent.mjs --level` prints it. Its `everyday` list keeps plain words ("hear", "nothing") from being refused as design words.
- Default questions: `tools/playtest/pass-questions.md`, unchanged.
- `node tools/blindcheck.mjs` passes. The guard refused "What did the Warden want?" and "…lose his speech at the seal?" from somebody who had met neither.

## For the owner of tools/playtest/tester-skydive.md (left as it is)
- It starts the game with `play-dream.cmd`, which now only calls `play-local.cmd dream`, the same address as `play-local.cmd` alone. Name `play-local.cmd`.
- Its last section and hour frame ("up to 35 minutes of play") fit a level said to be about twenty minutes; the supervisor may want to shorten it.

## Runs (`_scratch_review/bp1/runs/<name>`, log beside it)
Rows used: `morning2` 1 to 8 and `morning` 8 (in `morning2` the Warden came during the walk), `hands`, `shell` 1 to 5, `empty`, `shell2` 3 and 4, `way2` 1 to 11, `gap`, `pool`, `seal`. Set aside: `morning` 1 to 7, 9 and 10 (the same moves again, or after the page had been caught), `shell` 6 to 9 (D1 swallowed the keys), `shell2` 2 (D3 swallowed them), `way` (stopped by D1), `way2` 12 to 15 ("kite" carried him over the gap, so the next two were at the pool; `gap` replaces them).
`merge.py` in `_scratch_review/bp1` joins them into the table and writes this page from `notes-body.md`; `sheets.py` makes the sheets.
