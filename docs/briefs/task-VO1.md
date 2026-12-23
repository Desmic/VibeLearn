# Task VO1: everybody else's voices

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first, then
`docs/WORKFLOWS.md` section 8 and `experiments/bellweather-arcade/TASK-LX1-NOTES.md` (sections 1, 5, 6, 8). Notes:
`experiments/bellweather-arcade/TASK-VO1-NOTES.md`. Paths below are from `experiments/bellweather-arcade` unless they start with
`docs/` or `_scratch_review/`.

## WHY

Desmic, 20 December (`docs/DIRECTING.md`): "tell a story visually using pictures and sounds and experience. Acting of actors."
On voices, 12 December (`docs/DECISIONS-20261210.md`): "gemini is very powerful but need good usage of meta tags I think, B came
out without any issues almost all the time ... so I would advise to keep both today's and B". (B is the open model on his card.)

The two gaps, both in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`:
- "The scenes that carry the story outside Zip and Mira have no voices: the lab, the seal, the Gate and the town."
- "Outside the Warden's scene the town and the lab are almost entirely mute". Of these lines
  `tools/voice-lines.mjs` collects only the passers-by's (`TOWN_LINES`, `TOWN_AFTER`); the others are not in the list, so nobody can act them.

## WHAT THE PLAYER GETS

Most felt first; each is worth having alone. The order is a suggestion: change it if the level tells you otherwise, and say why.

1. **Mira is somebody before she is lost.** Her six new lines in the minute with her, so the voice that says "Take me, and leave
   theirs." is one the player already knows.
2. **The seal is him.** Its three lines in the Warden's tired, kind voice.
3. **The first words after the loss.** The gardener by the dark arch, then the few things people manage to say in the square.
4. **A morning full of people.** The child who wants a dragon that is not nice, the rider, the old woman and her gift, the two
   gardeners, each a different person with your eyes shut.
5. **The pool half asleep, the door with one rule, and the lab's last two lines.**

## WHAT EXISTS TO BUILD ON

- **Lines as data.** `VOICE_LINES` (speaker, text, direction) in `src/worlds/first-words-mira.ts` (6), `first-words-town.ts` (the
  town's; `quality/ct1/lines.md` shows each with what is seen), `first-words-joins.ts` (Zip, 16; one,
  "Is somebody home?", needs a piece he cannot hold yet: `JOIN_LATER`), `first-words-wall-ride.ts` (Zip, 2; nothing
  plays them yet, LW1-R16), `first-words-lexicon.ts` (Zip, 245; they are
  said from SY1 on, when a word's own remark replaces the `creature-*` line: `TASK-WK1-NOTES.md`, line 99). Without such a list: `SEAL_LINES` and the two `sources` tables in
  `first-words-inward.ts`, the `gardener` source in `first-words-play.ts` (line 191), `TOWN_LINES` in `bellweather-lines.ts`,
  `FIRST_RUN.end.lab` in `first-words-run.ts` (line 160).
- **The cast.** `FIRST_WORDS_CAST` and `FIRST_WORDS_DIRECTION` in `src/worlds/first-words-voice.ts`. LX1 cast the pool, the door, the seal
  and `Town` as proposals. `TOWN_UNCAST` in `first-words-town.ts` says who nine uncast people are: Rider, OldWoman, GlassMan,
  Garden-rival, Sleeper, Walker, MadeOne, BigKid, LittleKid.
- **The tools.** `tools/voice.mjs` acts hosted lines (`--dry` calls nothing, `--keys` picks lines); `tools/voice-open.mjs` and `voice-open.py`
  are the open model's; `tools/lipsync.mjs` makes mouths. `_scratch_review/lx1/table.mjs` shows how LX1 matched every line to its
  clip; its key lists are older than several rewordings, so make new ones.
- **The lookup.** `clipKey`, `noteFor` and `directionFor` in `src/kit/voice.ts`. A key is made of model, voice, style, direction and words:
  change any one and an existing clip falls silent.

Things that would cost you a day:
- **Some lines will never be heard.** Once CT1's town is wired in, `PLAY_TOWN`'s callers (speaker `Town`, 14 lines) stop
  (`tools/probes/ct1-wire.py`, line 42). MadeOne, BigKid and LittleKid wait for AS4's bodies. Mark such rows and spend nothing on them yet.
- **Directions are found by the words alone.** "Not mine." is said by the rose grower and by his rival, with two directions; the table
  can hold one. Look for others and propose a mend.
- **The four `TOWN_AFTER` lines are listed for six voices each,** 24 clips. Weigh whether one or two voices a line would do.
- **`chatB` is a bearded man with the Gardener's woman's voice** in `TOWN_LINES` (CT1-D1). The child (`Kid`) and Mira both use the
  hosted voice Leda.
- **`tools/voice.mjs` rewrites the manifest from `lines.json` alone,** after acting as well as with `--encode`, and so drops clips the list
  does not name (VZ1-D3). `tools/voice-open.mjs --encode` keeps them, but only if the manifest was still whole when it began.
- **`cleanText` strips angle brackets,** so Google's tags (`<laugh>`, `<breath>`, `<short pause>`; the head of `act()` in `tools/voice.mjs`), probably what
  Desmic means by "meta tags", never reach the model today. The game finds a clip through the same function: a mend has to keep the
  keys of the clips there are.
- **One line can cost several requests.** `post()` in `tools/voice.mjs` tries again up to six times on a busy or failing server, and
  `--dry` counts none of that.

## WHAT STARTS NOW AND WHAT WAITS

**Now, with no window, no card, no service and no file in other hands:**
1. The sheet, `src/worlds/first-words-cast-sheet.ts`: every line of the first level that has no clip, in the order a player would miss it, with
   speaker, where it is heard, direction, who acts it (hosted main model, hosted Lite, open model), and a state: ready, waits for
   (whom), or silent on purpose. Take the words from the lists above by import, so a rewording cannot leave a second copy behind.
   In the same file, a proposed cast entry for each uncast speaker, and any tag you would put inside a line.
2. Zip's rows, as a group of their own. He is cast (voice A, open model) and VZ1 has his lines, so these only need an order. After the
   loss he is not heard: the joins' "All that, and it’s ticklish." is said only at the door, so it is silent on purpose.
3. `tools/vo1-sheet.mjs`: prints the sheet as a table, checks every row against the manifest, and reports a speaker without a cast
   entry, a missing direction, and one text with two directions.
4. The run plan, printed by the same script: day by day, about ten requests for each of the two hosted models, a failed request
   counted too. Mira's six and the seal's three fit the main model's first day. Casting some of the new townspeople on the main model
   would use both allowances every day.
5. Something to hear now: `_scratch_review/vo1/listen/index.html`, plain `<audio>` tags over clips and masters that already exist, no service
   and no card. For each speaker with a voice, two or three of its clips beside the lines it would get next; Mira's and the Kid's side by
   side (both Leda); the Gate's two voices side by side (`authoring/voice/hosted-gate/` and its clips in `public/voice/`), so that Desmic can
   choose. The new speakers have nothing to hear yet: their rows give the proposed voice and who they are.
6. The exact changes `tools/voice-lines.mjs`, `tools/voice.mjs` and `first-words-voice.ts` will need, written in your notes.

The script reads the compiled game, as `tools/voice-lines.mjs` does (`--root`), so it needs your build copy first; `tools/build.sh` compiles
every file under `src/`, imported or not. Then stop and report. The supervisor reads the sheet before any line is acted.

**Waits for the supervisor's word, both that VZ1 has landed and that the sheet is approved:** the voice files. Then, in this order: the lister collects the new lists; the
manifest trap is mended before the first request; the cast entries go in; the hosted lines are acted a day at a time, encoded, and
given mouths. The allowance comes back once a day, so report after each day's lines; the supervisor resumes you for the next. Five older clips have no mouth shapes (Mira 9a5385a7, 7da31692; the Warden f142f1b4, 9ef3255d, b5cb9319): do them too.

**Waits for others:**
- CT1's lines are heard when its town is wired in, MI1's when her minute is; both after the split (SP1).
- Gus's and Pim's closing lines are drawn as text by `src/lab-scene.ts` (line 166 on; SB3) and `src/first-run.ts` (`F.end.lab`, line 346; QM2, GT2 after the split), and nothing there would play
  a clip. Write the line each needs for its owner.
- A second batch follows the new lines of AF1, GT2, IM1 and the others of this wave. FM1 may ask for a morning chorus and SD1 for
  breaths and laughs; say in the sheet what it would take.

## FILES

**Yours now:** `src/worlds/first-words-cast-sheet.ts`, `tools/vo1-sheet.mjs`, `tools/probes/vo1-build.sh`, `quality/vo1/`, `TASK-VO1-NOTES.md`,
`_scratch_review/vo1/`.
**Yours once VZ1 has landed:** `tools/voice-lines.mjs`, `tools/voice.mjs`, `tools/voice-open.mjs`, `tools/voice-open.py`, `src/kit/voice.ts`,
`src/worlds/first-words-voice.ts`, `public/voice/`, `authoring/voice/` (masters, never committed).
`src/kit/voice.ts` goes from VZ1 to you, and then to TQ1: say in your report when you are done with it.
**Read, do not edit:** every line list named above (MI1, CT1, JN1, LW1, WK1, TS4, QM1, QM2), `src/lab-scene.ts` (SB3), `src/first-run.ts` (QM2),
`src/guide.ts`, `src/zip/` (ZM1). If a line reads badly aloud, write the change for its owner; do not reword it.

## DECIDED ALREADY

- Zip's voice is A (the supervisor, 23 December).
- For this package only, the supervisor allows one outside service: `node tools/voice.mjs`, within the free tier (about ten requests a
  day for each model), after VZ1 has landed. Its key is in the git-ignored `.env` and is never printed or copied. Nothing else outside.
- No voice is modelled on a real person.
- The film's opening lab lines type themselves on screen by design (SB1). Leave them out of the run plan.
- Lines a player types about self-harm: today's silence stays, and no row is written for them.

## NOT YOURS TO DECIDE

- Which of the Gate's two voices stays is Desmic's, and open. Its question, "What are you after?", waits for that.
- The casting is yours to propose and the supervisor's to approve. The open model needs the whole card, so any run of it (Gus, Pim,
  folk2, the Gate, Zip) is a hold the supervisor grants.

## WHAT TO SHOW

- Now: the printed table and run plan in `quality/vo1/`; how many lines are ready, waiting and silent on purpose; the ten you would act first,
  and why; the listening page's path; the type check. No stills of the game: nothing in it changes yet.
- Later, for each day: which lines were made, with which direction, each clip's length against its words and its loudness, Mira's new takes
  beside her two old ones (VZ1 found those 3 dB apart and very different in brightness), and the new
  clips on the listening page. Then one logic run (`VL_CHIP=intel`) showing from the game's own
  trace that the lines play.
- Only Desmic and Astra can hear. Say what was made and what the numbers are, and say plainly that nobody has listened.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Gus's and Pim's closing lines.** VO1 writes the line that would play each clip; GT2 puts it into `src/lab-scene.ts` and
  `src/run/gate.ts` when those are its own. Whether they are heard at all is the supervisor's.
- **This wave's `VOICE_LINES`,** when they exist, all in `src/worlds/`: `first-words-said.ts` (SY1),
  `first-words-zip-notices.ts` (ZP1), `first-words-aftermath.ts` (AF1), `first-words-rides.ts` (RD1),
  `first-words-way-out.ts` (PB1), `first-words-pool.ts` (IN1), `first-words-saying.ts` (FM1), `first-words-idle-morning.ts`
  (IM1). GT2's new lines are proposals first. Import none of them until its worker has reported.

If something in this brief cannot be done as written, stop and report instead of working around it.
