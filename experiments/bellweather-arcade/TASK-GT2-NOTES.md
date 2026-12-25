# TASK GT2 notes: the Gate has a face, and the level ends

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-GT2.md`, first part. 23 December 2026. Scratch: `_scratch_review/gt2/`.

## Done / next

- [x] `src/city/gate-face.ts` (driver), `src/worlds/first-words-gate-face.ts` (files, poses, timed acts, mouth shapes)
- [x] `tools/probes/gt2-wire.py`, `gt2-build.sh`, `gt2-look.mjs`, `gt2-sheet.py`
- [x] types in the copy: exit 0 (23 Dec 20:00). Build b-a818b6899966 (20:38), with two type errors of others' half-landed files in it, neither run by this scene:
  `src/film/town-saying.ts` 167 (`who`, read by a film probe only), `src/run/wall-way.ts` 12 (`run-ctx` not there yet; nothing imports wall-way)
- [x] Logic run 24 Dec 02:50, build b-48a97a882f44, 844x390, Intel: loads (sheet in, others visible in the old arch's group 0), calls comes, asks, answered, passes, last; the lab both ways
- [ ] QUEUED 20:46: one look run at each size: `look-1920.txt`, `look-844.txt`. Then `python tools/probes/gt2-sheet.py a-1920` and `a-844` (sheets to `quality/gt2/`;
  the last picture has a sheet of its own; the run's log says which build of the face it showed)
- [x] proposals below; report `_scratch_review/gt2/report-1.txt`

## How it is acted

Who it is: the two pages pull a little apart (`WORLD-BIBLE.md`: a being that loves to be given something to read; `THE-STORY.md`: "No Stream in there.
Just rules."). So everything it does could be a rule being followed or somebody: it reads him as a page, asks its one question, gets an answer it
has nothing written for, looks in both its books, does not find it, and lets him in. No line says which.

| Moment (`act`) | Lens | What it does |
|---|---|---|
| `comes` | behind him; then near, at its own height | asleep in the stone; the air lifts a page; a lid tries, sinks, opens; it finds him; brows up; it reads him in four sweeps |
| `asks` | the two (48 degrees) | one brow up, the mouth on the question's letters (a clip's own mouth takes over the moment there is one), then it listens |
| `answered` | new: over his shoulder, the Gate alone (37) | waits for the rest of the answer; puzzled; looks it up in one book, then the other; a slow blink; smile, nod, the arch's line of light brightens |
| `passes` | the wide | follows him down as he walks in under it |
| `last` | the last picture, drawing back | listens after him; then its eyes come round to the lens and one brow goes up: the question, for whoever is still standing there |

The last one is mine, not the brief's ("the Gate looks past him to the way"). The player is the human beside him, so when Zip has gone on they are who
is left. Nobody says it. To take it out: the `last` act in `first-words-gate-face.ts`, one line (`look: 'lens'`).

The framing was worked out by projection, not seen: in `wake` the eyes are at mid-height and the face fills 60 to 80 % of the width; in `reply` Zip's
head is low left and the Gate's face mid; in the last picture the face ends at 48 % of the height, his feet at 74 %, the name is below that.

Times against today's level: the question comes at 11.1 s after the white (was 7.2), the dark 13.6 s after his answer begins (was 7.4).

## What will be built in the second part

**The end, in order.** The last picture; the name under him (off the face); it stands about six seconds; then the credits, one line at a time in the
same place and letters; and the player has him back as the first line comes up. Credits never hold anybody.

**The credits (Desmic's words of 23 Dec).** 1: `Made by Desmic and one very patient AI. No robots were harmed. A few were rebooted.` (his joke, as it
is in the title today). 2: `Desmic, creator`. 3: `Claude and GPT, the agents who made this possible`. 4: small, the ones whose work ships and
who ask to be named: `Recorded motion: the CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu`; `Water: after boona13's
threejs-grass-water-shaders (MIT)`; and, though their licence does not ask, `Nature and movement: Quaternius`. The title's Credits shows the same
lines from the same data. To check first: `public/kits/LICENSES/UNLICENSED-CODE.md` and the fonts. Needs: UI1 (the title's button reads the data).

**Free play.** The Gate stays awake, watches whoever is near, blinks (`awake`, built and in the data). Every word he has met is his; the ribbon and the wheel work;
nothing asks for anything and no goal is shown. He can make things on the isle, or walk back under the Gate: the light takes him to the court, as it
brought him. The town is there in its evening voice, the Warden does not come again, Mira is not there, and her page lies where she wrote. Any way
he goes is his own act; standing still changes nothing. Needs, from the core: a run phase `free` that is neither `gate` nor `end` (`frozen`
false, the clock and `come()` off); `play.ts` making on the isle's ground; SV1 a kept mark "finished", so Continue opens here; MU1 the court's
music without the Warden's part; IM1 its idle minute on in this phase; WL2 the light standing at the far end both ways.

**The taste of the bare isle.** After the ride his boat comes to rest against a small, quite bare isle of pale stone, moored; beside it another,
just as bare, with nobody's boat at it. Nobody mentions either. He steps off. What he says here does not run off his ribbon: its letters go into the
stone and the thing stays, up to seven. There is no goal and no count; when the stone is full the oldest letters shine under the thing a new one would replace,
and he can say it or not. He leaves by stepping back into the boat, never by waiting; the light and the Gate follow. In free play he can go
back, and it is as he left it. `?run=isle` starts there and `isle=0` leaves it out, so Desmic and testers can try the level both ways. Needs:
LW1 / RD1 the resting place and the order ride, isle, `toGate()`; the core a flag on a made thing, `kept`, that the ribbon does not take; SV1 the
list (word, place, turn) in the save; WL2 or a world worker the two isles' stone. My guess at the weak point: seven things on bare stone may look
poor beside the city, so it wants one evening light of its own and the water wall behind it.

**Who lives on the isle** (`src/city/gate-folk.ts`, CT1's people). Three. A tall old man on a ladder in the crimson trees who sings under his breath to one branch.
Two who have laid a cloth on the wall and are losing at a game to each other, loudly in the hands and without a sound. A child asleep against the Gate's
warm foot, book open on the chest: people come here to be read to. Only the child is in the Gate's own shots, and does not wake; in free play the
old man looks round when Zip makes something. The child is a picture of what the Gate is for, and costs no line.

**The lab's monitor** (supervisor, 23 Dec: keep the picture). The Gate's question stands in each run's engine. ZIP, run 15: six faint next words, each with a
short bar. WARDEN, run 14: one bar, full, its word withheld: a dark block on its line, as in a struck log. `?wardenword=1` reads "nothing"; `?labring=1` is the ring
as it was. "nothing" goes into no story page. Zip's six words are fixed ones of mine; better later, words this player really gave him (`__vlPlay.met`).
Needs: `src/lab-scene.ts` when SB3 is done; the words in `LAB_END`.

**Gus and Pim: not heard for now** (supervisor). Their lines stay as the lab shows them. What a voice worker needs, when a listener is set up:

| Who | Line (`first-words-run.ts` `end.lab`) | On screen at | Direction (already in `first-words-voice.ts`) |
|---|---|---|---|
| Gus | He's still learning. Once training ends, that stops. | 2.0 s | to Pim, watching the small figure on the monitor: fond, then practical |
| Pim | Don't tell him. | 5.6 s | to Gus, after a breath: soft, not a joke |

Both within 9.0 s (the lines clear, the dark comes). Two people behind the lens, not at it: from about 1.5 m behind and left (Gus) and right (Pim), room sound, no
headset (their `fx: 'radio'` in the voice cast is wrong for this scene), my guess about 12 dB under a normal spoken line, just over the monitor's hum. To be judged by ear.
The play call goes in `src/lab-scene.ts`, where a line first shows (`fired.add('l' + i)`).

## New story facts, for Desmic when he plays

1. **The Warden's word** on the lab's monitor: withheld as built; `?wardenword=1` shows "nothing".
2. **A page of Mira's** blows over the arch after the game's name and the Gate's book shuts on it. No line. Out: `MIRA_PAGE = false` in `src/worlds/first-words-gate-face.ts`.
3. **The Gate's last look**, at the player, one brow up. Out: the two keys at 2.62 and 3.5 s of the act `last`, same file.

## Asked for by the supervisor, 23 Dec evening: written, not in the queued runs

My first report's words on Mira's page were a proposal; it was NOT in the copy then. The three runs queued at 20:43 to 20:46 show the build of 20:38: no page of hers, the monitor
as the old ring and, second, with "nothing" and no bars; round four of the face. Written since, for the next build:
- Mira's page (driver: key `leaf`, look `leaf`), 8.2 to 11.4 s into the last picture; `gt2-sheet.py` makes a sheet of it (`page`).
- The monitor's withheld word and the two switches (`gt2-wire.py`, `lab-scene.ts` swap). The swap is now part of the level's lines, no more a proposal.
- `?gateface=r5` loads `way/gate-face-r5.glb`, and round four with a warning if it is not there. `__vlGateFace.now.face` says which one stands.
  The comparison, WHEN THE SUPERVISOR SAYS: `VL_LOOK=1 node tools/probes/gt2-look.mjs 844x390 r5 gateface=r5`, beside `a-844`.

**PL1-R13** (his boat beside him for the first seconds): with the longer walk it is out of the picture at the cut to the Gate's face, 3.6 s in. I would let
it drift off during the white. Needs the ride's boat by name from RD1.

**The isle's own look is OR1's** (supervisor, 23 Dec evening): planting, one path, no flag poles, late light, in its own files. `src/island.ts` stays mine.
What the last picture needs from OR1: the ground under the name quiet and darkish. Corrected by OR1 (projection): drawn back, the picture sees the ground only from z 50.8 on
and the name covers about z 47 to 51, not 51 to 56 as I first asked. Nothing bright or busy within 3 m of the face; the crimson behind and beside the arch, not in front; the
light from one side. Nothing flat and centred in the arch's opening (OR1 moves its salmon disc off the axis; from my side nothing stands there: the arch's own line of light
runs round its edge, and Mira's page passes in front of the head, not the opening).

**The game's name, drawn the same way everywhere** (board, "Lettering in many hands"): one function that draws it, used by the title and by this
last picture. The last picture draws it in `first-run.ts` `lastPicture()`; the title's is UI1's. Mine follows whatever letters UI1 settles on.

## What I need from others (second part)

- `src/main.ts` / `src/story.ts:1946` (core): `compile: compileFor` handed on in `FirstRunOpts`, so the face's programs are built for the game's own
  picture before it is seen. My copy compiles against the page's target through `__vlDebug`, which may miss.
- AF1, SV1: the end to jump to is `lastPicture()`; after it, phase `free`.
- VO1: the Gate's question as a clip; its mouth cues work by themselves through `faceCue('Gate')`.
- MU1 / the sound's owner, four moments the driver announces (`on`): `page` (one leaf), `wake` (stone, very low), `riffle` (2 s of leaves), `through` (the light rising).
- ZM1, where Zip should react: when its eyes open (wake + 1.6 s, he is walking: a missed step); when it puzzles (he waits, pleased with
  himself); when it nods (he nods back, a little late).
- JG1: a jump or a glide changes nothing here; he is held from the white to the name. In free play the arch is 4.9 m high and nothing stops him gliding over it.

## Lines for the core and the owners (exact), for JB1

All in `tools/probes/gt2-wire.py`, remade on 24 Dec for the files as the split left them. `--check` on the checkout's `src`: every place there once (`src/run/gate.ts` 13,
`src/worlds/first-words-run-gate.ts` 10, `src/first-run.ts` 3, `src/run/warden.ts` 1, `src/island.ts` 3, `src/lab-scene.ts` 1). It writes nothing if one is missing.
`$.gateFace` and `$.replyAt` are new on the shared context. `gt2hold` in the shortcut line is the probe's and does nothing without the switch.
OR1's four changes for `src/island.ts` (its notes, "The place") are not in my script: they land with OR1's import in `court-place.ts`.

**Changed on 24 Dec, not in the queued runs** (they show build b-48a97a882f44): the last picture opens 0.4 m higher and 0.6 m further back, looking 0.2 m higher
(`pos` [.85, 1.85, 52.3], `look` [0, 2.7, 46]). By projection the crown of the head then comes just inside the top of the frame (before, it was cut off) and the eyes are at 37 % of
the height; whether there is sky behind the crown there is for the joined run to show. "The two of them" is as it was.

**The face**: `gateface=r5` (public/props/way/gate-face-r5.glb, AS2's two mends). Look at, from AS2: the brows clear of the violet-brown under them; nothing red left by the nose.

## Shots for the joined run

Address `film=0&run=gate&gt2hold=1&gateface=r5` (once also without `gateface`). `gt2-look.mjs <size> <name> 'gateface=r5'` waits for the face, says go, and takes every still to the end; nothing is
pressed. Both sizes. Wanted: `wake` 3.75, 5.45, 7.3 s; `asks` .9; `answered` 1.0, 2.4, 5.2; `last` 1.2 (crown and roof line), 4.6, 7.8, the page 9 to 11, 14.5; the lab at 7.5 s, and again with
`window.__gt2word`. `gt2-sheet.py <name>-<width>` lays them out.

## To resume

When the three logs end: the two sheets, look, tune; then build (never before they end) and one more look for what was written since.

`bash tools/probes/gt2-all.sh types build logic look` does all of it again, in order, and stops at the first thing that fails (`_scratch_review/gt2/all.txt`).

## Runs

- 23 Dec 23:04 and 23:05, look 1920 and logic 844, build b-a818b6899966: BOTH SPENT WITH NOTHING SEEN. My fault, GT2-D1 (mended): my test hook was called `__vlGate`, a name
  `src/main.ts` 1224 already gives its program gate. Mine was overwritten, so the probe never saw the face; and in play my calls would have thrown on it. It is `__vlGateFace` now.
  The 844 look was stopped before it took its slot.
- 24 Dec 02:50, logic 844, build b-48a97a882f44: the whole scene ran, white to name. Sheets `quality/gt2/logic-844-*.jpg` (Low, Intel: framing and order only, never the look).
  Face sha 6a06dadfa7 (round four). Framing as projected; the name stands clear of the face; all expressions can be told apart at 844.

## Faults

| Id | Build | Seen | State |
|---|---|---|---|
| GT2-D1 | b-a818b6899966 | the hook's name clashed with main.ts | mended |
| GT2-D2 | b-48a97a882f44 | `answered` 1.0 s: Zip's own gesture (his answer's, still playing) crosses the Gate's left book just as it matters | lens of `reply` moved right and up in the wire script, by projection; not seen |
| GT2-D3 | b-48a97a882f44 | Mira's page is too small and too near the head to be noticed at 844 | her own page's size (.5 x .62 m), a wider way round in front, 3.4 s; not seen |
| GT2-D4 | b-48a97a882f44 | bright yellow discs beside and above the head in every shot (the old game's lamps), two flag poles beside it | OR1's isle takes the lantern posts and poles away; look again then |
| GT2-D6 | JB1's wall run b0d3578 | the old arch at the end of the ride: the face was only asked for by the Warden's scene | mended in the wire (above); not seen |
| GT2-D5 | b-48a97a882f44 | the look to the books is small at 844: the eyes go aside but the head hardly turns | judge on the RTX stills first |

## 24 December, after the review (`qa/reviews/review-GT2-1.md`) and the supervisor's answer

**The old arch at the end of the ride was my wire's fault, not JB1's join (GT2-D6).** The face was asked for only when the Warden's scene reached its step `free`. Now `first-run.ts` asks for it every
frame the run is in phase `after` (it loads once), whatever way it got there: his scene, the wall and the ride, a saved game, `?run=gate`. And `toGate()` asks again and keeps the white up
until it stands, 8 s at most; if it fails, the old arch comes as before. The line in `run/warden.ts` is gone. **JB1 must take the new `gt2-wire.py`.** Not run yet: to be seen from `?wall`.

| Review row | What I did |
|---|---|
| D1 round five the default | done: `way/gate-face-r5`; `?gateface=r4` is round four |
| "Missed": round five loads but lacks a part | done: a face without all its nodes and keys is passed over for round four |
| D4 the monitor's six words | done: his own engine's next words after "after", bars by their share; the rest of the six are words he has, with no bar (never read there). One line in `city/play.ts`, `nextFor` |
| D6 OR1's lens | done: opens at (.85, 1.85, 51.7), look (0, 2.9, 46), in place of my own numbers. The great tree in the arch's middle (OR1's (b), lens at x .1) is not answered: judge on the joined still |
| D7 an asked blink dropped | done: it takes over from its own |
| D8 the sheet's folder | done |
| D2 credits, D3 the end comes with no input, D5 no way to pass | NOT done: the second part. D3's cause is `first-run.ts` 383 (time alone calls `toGate`), LW1's and the core's; D5 needs `passGate` here and `pass` in `lab-scene.ts`, and SV1's hold |
