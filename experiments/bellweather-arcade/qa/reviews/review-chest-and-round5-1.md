# A reader over ZP1's chest landing (db8b39b) and FW1's round 5 (90d63c3), 26 December 2026

One reader each (Opus 5.6), by reading the files as each commit leaves them; nothing was run. A second reader went
over the one finding and confirmed it, also by reading. The brief: only what stops the level or what a player would
notice.

## db8b39b, a tap on his chest light (ZP1): no findings

One small thing, not a finding: with the lens wheeled in to its nearest (2.4 m) at 1920x1080 the tap round his chest
grows to about 85 px, and for a mouse the words on offer do not keep off the chest (only a touch player's do), so a
word standing that close would send or close his line instead of being taken. The reader found no ordinary placing
where one does.

Checked and fine: his chest is one value from the model's own numbers (1.1764 m) on every tier, with the older body's
chest or .72 of his head's top as the fallback; the tap to open, send or close changes only where the target stands
and how wide it is (the least of 38 px decides at the walk's usual distance); the offered words keep off the tapped
place on touch; his line is still held whole in the picture; the arranging game's hold, lights and wheel follow the
same chest; the leap's guard only adds a patch round the chest; hand signs do not chase themselves, and stay put when
their place is good enough.

## 90d63c3, the first minute's round 5 (FW1): one finding, confirmed

**"Bigger" said to most animals hardly grows them, or dips them and puts them back, while Zip says "Bigger. BIGGER."**

- What the player does: says an animal that has no model of its own and so is made of its letters (elephant, dinosaur,
  monkey, penguin, rabbit, puppy, kitten), then says or taps "bigger", which the game itself offers beside a made
  thing.
- What the player meets: an elephant or dinosaur seen face on does not grow; it drops to 80 % and comes back in half a
  second. A rabbit, puppy or kitten grows 7 to 14 %. Over this Zip says "Bigger. BIGGER.", the swelling sound plays
  and somebody in town may say "Mind the roofs!". Before this commit the same word took these animals to about 11 m.
  Dog and goose, the two that were run, are models about 1 m across, so their first "bigger" works.
- Cause: in `src/city/play-making.ts`, act(), `size` is the longest side of the body's box, which for a word body is
  the word's length (a row of letters up to 3.3 m). `full = Math.max(was, PLAY_ACT_LOOK.followerTo / size)` with
  `followerTo: 2.8` then gives `to = was` for a word 2.8 m long or more, and the answer (sound, bark, the town's line)
  is given whatever `to` came out as.
- The readers' mend, a proposal until it is run: `Math.max(was, PLAY_ACT_LOOK.followerTo / size, m.base * 1.45)`
  (`m.base` does not change, so a second "bigger" still stops; at 1.45 an elephant is about 4.9 m long and 1.6 m
  tall; at 1.7 it would stand across him in the picture again), and a flag set when any member grows by at least 2 %,
  so that the swelling sound, the bark and the town's line come only when something grew; otherwise the small shake
  and a hum are the whole answer. One long word on the running game at both sizes settles the factor.

With FW1 since 19:17 on 26 December.
