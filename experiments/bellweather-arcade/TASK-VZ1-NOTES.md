# TASK VZ1: Zip's voice

Model: Claude Opus 5.6 (claude-opus-5-6). 23 December 2026. Part 1 only until the supervisor names the winner.
Everything generated is in `_scratch_review/vz1/` (generator `gen-vz1.py`, job writer `jobs.mjs`, log `gen.log`).

- `public/voice/lines.json` is out of date (21 Dec): Zip is still "a small, brave courier robot" there and the first
  level's lines are not in it. The eight lines are taken word for word from the source, two of them older than LX1.
- A third route, tried here: the design model given the line's direction AND the codes of one chosen reference
  ("anchored"). The package has no public call for it; the model's inner `generate` takes both.
- Supervisor, during Part 1 (Astra's finding W02): Zip must be heard before the loss. Of the eight, 7 and 8 are said
  before it and 1 is his answer to the Warden. **Part 2: act his lines before the loss first.**
- References: four per voice (`refs/`), one chosen by pitch and voicing, nobody has heard them: A2 (median about 130 Hz, a
  man's light voice; A1/A3/A4 sat near 190-230), B2 (112; B1/B3/B4 are 76-100 and creaky), C4 (about 190; C1-3 240-300, a child's range).
- Next: `job-route.json` (which route keeps him one person and still acts), then `job-final.json` (3 takes of 8 lines each).
- Supervisor, on the holds (binding for Part 2 too): `VL_TIMING_CPU=101 node tools/lock.mjs timing vz1 -- ...` (no wait for a quiet
  processor); fewer, fuller holds of about eight minutes, one model load each; every check of script and job done before asking; at least ten
  minutes from the end of one hold to the request for the next; never a hold for what can be tested without the card.
- Route test (`m-route.txt`): the direction alone (route B) swings from 110 to 420 Hz between lines; anchored stays 97-218 except the
  shout (355); the small model stays 116-135 and takes no direction. The long reference (14.7 s) took the card to 6.3 GB, so the
  references were cut to 5-7 s with their pauses closed (`trim.py`, pieces checked with Windows' recogniser): `refs/A|B|C.pt`.
- The speaker-vector likeness is nearly useless raw (A against B 0.98): judge a clip by own voice against the others, same words.
- **Part 1 done, 05:25; stopped for the supervisor's word on A, B or C.** Page: `_scratch_review/vz1/candidates/index.html`; picks and
  numbers `table.txt`; every take trimmed in `tidy/`, untouched in `takes/`. 72 takes, one hold (453 s), one model load.
- Route chosen: anchored (`gen-vz1.py`, mode `anchored`). Whose-voice test (own lines against B's and C's, same words): 70 of 72 takes land on
  their own voice; the direction alone lands on C for 4 of A's 8 lines. Acting: the two calls against the three quiet lines are
  +92 to +212 Hz and +4 to +8 dB in A. An explicit whisper/shout pair on one line showed no clear contrast on either route.
  Putting the direction first (take 3) showed no steady gain and A missed more words (3 of 8): keep direction last.
- Part 2, in order: his lines before the loss first; `lines.json` must be listed again from a fresh build and does not collect the
  play, pieces, dream-words and inward lines (`tools/voice-lines.mjs`); lines with a dropped-in word need a decision;
  two or three takes a line; cast `fx: 'robot'` should go (the voice is a person's).
- Mira's two takes (9a5385a7, 7da31692) are the hosted voice (Leda), 3 dB apart in level and very different in brightness (-2.2, -12.8 dB). See the report.

## Part 2 (23 Dec 2026, Claude Opus 5.6): voice A in the game, the lines before the loss

Steps to act more lines: the top of `tools/voice-open.mjs`. Anchor: `authoring/voice/anchors/` (git-ignored with the rest of that folder; about 0.32 MB).

- **Cast entry**: `engine: 'open'`, `desc` = description A, no robot effect, and `muted`: while `__vlPlay.phase` is 'lost' or 'words' no clip of his
  plays, whatever has one (the wheel, a creature or "bigger" can be met then). `src/kit/voice.ts` has the general hook (`muted`) and `noteFor`: a
  line with a word in it takes its template's direction, so the game finds "A dragon. Never met one..." by the words shown.
- **The list** (`tools/voice-lines.mjs`): his level lines carry `order` (1 before the loss, 2 the Gate) or `unvoiced` with the reason. 100 of his:
  47 before the loss, the Gate's answer, 34 thoughts while his voice is taken, 18 of the old game.
  Not listed, no use found in the source: PLAY_LINES end, page-caught, bigger-none, ride-none.
- **No clip on purpose (his voice is taken)**: play lost, loose, loose-2, stones, stones-short, two-words, dark-stop, door-stop, gap-stop; every answer and
  refusal at the dark, the door, the gap and the shell; the pool's lines; what he says to the seal. page-read, met, heard and borrow-gone have a
  word in them and are thoughts too, so they are not listed at all. (page-read was named for the starter set; it is only met with no voice.)
- **The starter set is not kite, bird, bell...**: a word the catalogue PAINTS (kite, bird, cat, bridge, boat, bell, tree, flower, fish, moon, house, star)
  is made without a remark. The words he remarks on, chosen: dragon, dog, light, sun, fire, robot, pizza, unicorn, castle, horse, car, rocket,
  love, water, ghost, lion (`ZIP_STARTER`), and kite, bird and bell set moving by the wheel.
- **The hold**: 06:10:42 to 06:18, model loaded once, 40 takes in 10 batches at 30-45 s a batch (Part 1: 18-36 s; the processor was at 100 % with other
  work). 61 takes of 101 were not made: most lines have ONE take, not two or three.
- **VZ1-D1** open: 7 lines before the loss without a clip. No take: "The page heard that...", and light, sun, fire ("It shines..."). Take not good
  enough (kept in `authoring/voice/takes/held/`): "…Nearly." (lands on another voice), "Bigger. BIGGER.", "Oh. They fit." (words not heard).
- **VZ1-D2** open: the Gate's answer still plays the old hosted clip (Puck), now without the robot effect: another person's voice. Three takes of voice A
  exist (`authoring/voice/takes/cc2e7fc2-7..9.wav`), not put in: the lines after the seal wait for the supervisor's word.
- **VZ1-D3** found: `node tools/voice.mjs --encode` alone would have dropped 54 clips from the pack, 40 of them other speakers'. 3 are still said in the source
  (Mira: "I write them!...", "Lantern two!...", "Zip… keep talking...") and not collected by the list. `tools/voice-open.mjs --encode` keeps them.
- **In the pack**: 40 new clips (0.49 MB), 14 old hosted clips of his out of the manifest (files left), nobody else's changed; mouth shapes for all 40.
  Types clean. `lines.json` from build b-ccc3c37875bc.
- **In the game** (`tools/probes/vz1-voice.mjs`, Intel lane, 844x390; `_scratch_review/vz1/probe/`): 41 of 48 lines found by the words shown (the 7
  of D1 not), none with `phase` 'lost'. Played, from the game's trace: dragon, dog, smaller, many, pizza, "I don't eat", castle, car,
  Mira's page, ride, "It went and got it", rocket, ghost, the joke in the Warden's scene, the Gate's answer (old clip). Shown and silent after the loss: "Just letters".
- **Not seen in the game**: the wheel's lines (the probe could not open the wheel; found by lookup only), the other page catches, the say line's own
  lines, a line WITH a clip met while his voice is taken ("dragon" and "bigger" sent after the loss brought no line; the mute was tried on the lookup only).
- Pitch wanders between lines (middle pitch 95 Hz for "A car..." to 281-301 Hz for "A dog!..." and "Bigger."): to be listened for. Nobody has heard any of these.
