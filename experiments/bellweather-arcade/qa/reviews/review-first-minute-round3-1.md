# One reader over the first minute, round 3 (b96ac64)

26 December 2026, written by the supervisor at 15:19. Since today a landing is read only when it touches the way through the level or a save, by one reader, and only for what stops the level or what a player would notice (`docs/WORKFLOWS.md` section 5; workflow `read-first-minute-round3`, run `wf_51cd0d54-b3e`). Code only; nothing was run.

**Findings: none.** With no finding there was nothing for a second reader to refute.

**The rest (not sent to the builder):** After Continue, a child whose dragon was already settled in the earlier sitting judges the next dragon as if it were the first, because the save does not keep what was settled.

## What the reader followed and found sound

Read from the files as commit b96ac64 holds them; code only, nothing was run.

1. **Continue, nothing made or done yet.** `start('back')` sets `from` to null before anything reads it. So the asking, Mira's scene, the clock and the save all begin as for a new morning, once each. The old save is not overwritten until 20 s of play or a first thing made. A thing given away, or a line that made nothing, still counts through `done`, so that player is not sent back to the start.

2. **Continue, later in the morning.** `ask` stays null, so nothing waits for the child. The line opens by its own timer (`if (!asks) later(line, ...)`). Mira is taken up from the save: left in the middle of her game, she comes again. The dragon opened without words lapses after 40 s of town time, because the lapse counts idle time and not the clock. It holds Mira's last line back for no more than 30 s of play counted from 0.

3. **The child.**
   - Every stage has a way out: `last` 60 s, `judge.wait` 8 s, 8 + 6 s with no answer, and `finish()` when Mira has the floor.
   - Making something first, while they run, or from far off all reach `made`, then `judged`, then `over`.
   - If no path is found, they answer from where they stand, after 8 s at the latest.
   - `finish()` copes with no path home and with a path that stops short.

4. **The pictures.** A step or a drag drops the shot in the same frame. The judging shot is dropped at 8 s if nobody has answered, and at 4.2 s after the answer. The field of view is given back both times, and in `end()`.

5. **The line and keys.** Held W, A, S or D with only walking letters standing clears the line and walks him after 0.42 s, whether or not the keyboard repeats. Any other letter in the line stops that. Enter and the chest still send.

6. **Words to take, by touch.** The first three hang below the line's own box, so the new refusal of taps on the line does not cover them. Later words move off the line and the chest, and only a tap on the line, its marks or the chest is refused. There is one dream and one play line, so the tap test always asks the right line.

7. **Mira.** `openWelcome` runs once on every path. `pastMorning()` only affects the `pf3` test addresses.
