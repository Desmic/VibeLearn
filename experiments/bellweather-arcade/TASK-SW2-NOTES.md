Model: Claude Opus 5.6 (claude-opus-5-6)

# Task SW2 notes: a dropped word stays readable

Brief: `docs/briefs/task-SW2.md`. 22 Dec 2026, on the PC. No git changes.

## Setup
- Build copies `bash tools/probes/sw2-build.sh <label>` -> `_scratch_review/sw2/game-<label>` (node_modules a JUNCTION: never remove). Runner
  `bash tools/probes/sw2-run.sh <list>` (game lock). List lines: `_scratch_review/sw2/mk.sh <label> <blocks|gate> <844|1920>`.
- Probes: `tools/probes/sw2-blocks.mjs` (seven words, letters' boxes, faults, cost), `sw2-gate.mjs` (every painted line's life).
  Evidence `quality/sw2/<label>-<what>-<size>/`, logs `_scratch_review/sw2/`.
- s0 = the tree before any change (b-90b30be26f15; includes WT2's edits in progress).

## Findings before running
- The pink streamer is the "long" word's carrier: PLAY_SOURCES 'long-ribbon' at (-3.2, 6.6), 2.6 m long, rippling, .5 m from the player's lens
  where LANTERN is dropped (play.ts carrier 'ribbon').
- The green stem and lamp across BRIDGE's B is another carrier: 'star-bud' (-3.6, 2.2).

## Next (superseded by the list below)
- run list-s0 (before), then item 1, 2, 3, 4.

## Done / seen
- s0 (before) SEEN at both sizes: sheet-s0-blocks-844/1920.jpg. 844: his line across RIDGE, KITE's T, all of LANTERN; he stands before LANTERN's T,
  SPOON's middle, DOLPHIN's end; 1920: before LANTERN's T, SPOON, DOLPHIN; people before MOON and DOLPHIN; GARDEN laid inside a wall.
- item 1 (s1 = b-62ee72e298e1): play.ts freshWord() (newest word's box, PLAY_STONES.view s, margin PLAY_STONES.clear), hud-world.ts avoid() takes it
  as moving, eased ground. SEEN: sheet-s1-blocks-844/1920.jpg: the line lies clear of the word in every still.
  Cost: avoid .11/.13 -> .10/.12 ms, freshWord 0-.005 ms a call.
- items 2+3 code (s2 = b-f2ab4effa208): play.ts placeFor() weighs ~1500 places (whole in frame, not behind him, nothing over it: the word carriers
  with the pink ribbon and the lamp, drifting words, made things, people), data PLAY_STONES.place. s3 adds: a bed/bench standing just before a letter.
- item 4: s0-gate log: "I'll let you know." has ONE id: it is not written again. b18's still 06-g18 shows the drying line re-placed over him when the
  shot goes back. air-letters.ts place(): a leaving line is never placed again (s3).
- s2, s4 SEEN (sheet-s2/s4-blocks-*.jpg): KITE, MOON, DOLPHIN (844) whole beside him; LANTERN not: no 4.4 m of free ground beside him there (d4 = s4
  with a dump of the weighing; `_scratch_review/sw2/sim.py` replays it offline). s2's choosing took 110-157 ms, s4 7-62 ms.
- s4 gate 1920: one id for the answer again.
- s5: words over 5 letters get smaller blocks (PLAY_STONES.place.fit, least; not at the gap: stepping stones stay full), the thing hanging nearer the
  lens than he is (the pink streamer) draws in while the word is read (tickFold, PLAY_STONES.fold), ground memo coarser.

## Runs s5 to s11
- s5: the low round bed (`bare-bed`, walkable) hid DOLPHIN. s6: counted (`low`), thin things count more, off the thumb's stick. s7: item 4 fixed.
  s8: a word with no clean place is tried with smaller blocks (`gain`, `least`), a covered letter weighs 7. s9: old blocks count as things in front.
  s10: the second try starts from the first's score. s11: walking people weighed along their way (`ahead`).
- s9 at 1920 only: frames ran at 35-42 ms and the lens left the player's heading 2 s into BRIDGE (word still whole). Not in s10, s10b, s11. Cause not found.
- The probe's "line" fault for BRIDGE at 2.0 s (844) is boxes read just after the lens changed; the still taken then is clear.

## Final report (s11 = b-6546e589833c = the tree; Claude Opus 5.6, claude-opus-5-6)
Sheets in quality/sw2/: before sheet-s0-blocks-<844|1920>.jpg; after sheet-s11-blocks-<844|1920>.jpg, sheet-s11-moon.jpg, sheet-s11-last.jpg;
Gate sheet-s7-gate-<844|1920>.jpg (1920 again in sheet-s11-last.jpg).
1. Speech: clear of the fresh word in every still at both sizes.
2. Whole beside him, both sizes. 844 LANTERN: whole, but its T came to rest one block higher than the rest. Words shrink to .6 where room is short.
3. Pink streamer = the "long" carrier: draws in while a word is read. Lamp stem, bed, people (standing or walking), old blocks: weighed.
   Left: GARDEN at 1920, its G is behind the vine-covered post of the gate (fixed scenery is not weighed).
4. "I'll let you know." goes with its shot at both sizes; it does not stand up again in the wide.
Words: BRIDGE, KITE, LANTERN, MOON, DOLPHIN, SPOON whole and readable at both sizes; GARDEN at 844 yes, at 1920 no (G hidden).
Cost a frame, before -> after (ms; kite/lantern): 844 avoid .11/.13 -> .165/.12, draw .145/.195 -> .22/.165, tick .135/.2 -> .205/.12;
  1920 avoid .11/.13 -> .12/.17, draw .175/.18 -> .165/.26, tick .185/.215 -> .135/.275. Worst sum of the three: +.2 (844 kite), +.18 (1920 lantern);
  between -.12 and +.2, mostly noise. freshWord 0-.005. Median frame 20.8 (before 20.8-27.7).
Cost once, as a word falls: 10-51 ms (before 2-8); the first word 59-65 (before 32-45; one s10 run 106).
Weak: that one-off cost is a dropped frame or two; DOLPHIN at 844 has letters 17 px wide.
Not seen: motion at true speed, sound, the stepping stones at the gap after these edits, phones, words over 7 letters, other places than the court,
a fast turn of the view while a line is up (a jump over 12 % of the width counts as a change of shot).
