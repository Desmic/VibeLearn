# Task MI1: Mira, before she is lost

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules), then `docs/RESPECT-THE-PLAYER.md` and `docs/DIRECTING.md` closely. Notes:
`experiments/bellweather-arcade/TASK-MI1-NOTES.md`. Paths below are from `experiments/bellweather-arcade`. Line numbers
are from this morning and the files are moving, so search the name.

## Why

The Warden's scene turns on Mira giving herself up, and the player has never met her. Today she stands at a far rail,
waves once without a word, and her first line ("He wants the new words.") is already inside that scene.

Desmic, 21 Dec: "we have to build a gameplay mechanic and loop such that they, they want to play they want to invest
their time in story as well" (`docs/DECISIONS-20261210.md`). 20 Dec: "How would you direct a movie? So that tell a story
visually using pictures and sounds and experience. Acting of actors." (`docs/DIRECTING.md`). 18 Dec: "The gameplay
should be fun, or else we fail." (`docs/PLAY-FIRST.md`).

It answers four gaps in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` (search the titles; read from code, not watched):

- "Mira has no scene with Zip before she gives herself up": the player loses a stranger.
- "The morning holds one errand and then the Warden: nobody plays with him."
- "There is no quiet moment before the Warden in which the player comes to love Zip."
- "People and names": saying "Mira" beside her makes a confused worm. Yours is only her turning at her own name.

Who she is: `docs/WORLD-BIBLE.md`, "Mira, who makes the town's new words", and `docs/THE-STORY.md` sections 3 and 7. She
makes words nobody has said before because she cannot help it. She has been stuck on this year's first line for longer
than she admits. She is "Always doing something: writing in the air, leaning on a rail, walking backward while talking."
Her word game is the town's custom for welcoming an arrival. She has no hat.

## What the player gets, most felt first

About a minute with her, played with the controls in the player's hands. The aim is that they like her, and nobody says
that they should.

1. **A game with her.** She comes to him, busy with a line of her own, starts something and leaves it hanging. The player
   finishes it with any word, and what appears is neither what she meant nor what the player expected. She laughs, or
   steals it, or does something worse with it. It should be fun enough to want a second go.
2. **Her page, given back.** The page the player caught goes into her hands. She reads it, gets to the place where it
   stops, and it still stops. The player sees what that costs her in her face and hands.
3. **One quiet moment.** A few seconds where nothing is asked: the two of them, and the player with them, looking at
   something. Then the morning goes on.
4. **Her name.** Say "Mira" near her and she turns.

A starting idea, yours to throw away: she writes a half-line of light in the air ("three giant…"), the player says
"snail", and three giant snails arrive. By the code the maker can do this today: it takes the last thing named and lets
the words before it change size, number or colour, if they are in its word table (`first-words-dream-words.ts`, from line
138: "giant" is there, "enormous" is not). Then swap: he starts, she finishes, and she is the one who says the unlikely thing.

## What exists to build on

- **Her body.** `src/people/real-people.ts`: the scene object named `Mira` carries `userData.person` (a `RealPerson`,
  line 67: `play`, `over`, `motion`, `lookAt`, `feel`). `userData.directed` (`Directed`, line 65: motion, look, feel) has
  the last word over whatever else asks for those three. It does not touch `play` or `over`: a clip you play goes on
  until you stop it. `direct()` in `src/first-run.ts` (157) shows its use.
- **Who moves her now.** `src/painted-life.ts` places her at (5.3, -10.95), about 18 m from where Zip starts, and
  `actMira` (222) resets her motion, look and feeling every frame in the morning; `directed` overrides that.
  `userData.stepping` gives her walking clip while you move her position, but `actMira` takes it for her walk out to the
  Warden (motion `go`, feeling `resolve`): set all three fields of `directed` while she steps (`motion: null` keeps her
  plain walk), and clear `stepping` when she stops. `userData.speaking` is set by `src/story.ts` (2104) while a line of
  hers shows; it gives her talking clip when Zip is within 6 m.
- **Clips** already in `public/characters/`: `RailLean`, `ReachUp`, `StoolChin` (cmu-story), `LaughSmall`, `LaughBig`
  (cmu-crowd), `Listen`, `TalkHands` (meshy-talk), `ReachOut`, `ShadeEyes` (mixamo-story), `RailIdle` (ual2-life). Load
  a file with `useClipFiles` (`src/people/clip-library.ts:52`).
- **Making.** `window.__vlPlay` (`src/city/play.ts`, `api` near 1511):
  - `say(text)` makes a thing. `src/dream/dream.ts:196` sends every accepted typed or spoken line through
    `play.say(text)`, so your file can wrap that function while a line of hers hangs and put her words in front.
    Restore it afterwards. The same place can catch her name near her, before it becomes the worm.
  - The wheel does not pass through `say`. Listen on `onSaid` and `onMade`. The run's `start()` sets `onSaid` and `onMade`
    outright, dropping whoever was there, so put yours on after it has run, and call the earlier listener as well as
    your own (`first-run.ts:663` does this for `onPageCaught`).
  - `things`, `page.state` ('waiting', 'loose', 'caught'...) and `loosePage()` are there. `loosePage()` lets a
    waiting page go now. Its flight in is a fixed path that starts at (4.7, 2.3, -10.1), beside her place at the rail, so
    it could blow out of her own hand if she is standing there.
- **The page.** What flies is `festivalLetter` in `src/city/festival.ts`: a folded, sealed letter with no writing on it.
  Its `foldAt` folds it and shrinks it away into a palm. The catch flies it into Zip and it disappears there. Nobody
  gives it back. For a page she can open and read, with a line that stops, draw your own sheet in your scene file;
  `pageMesh` in `src/city/play.ts` (private to it) shows how the sheet on the ground is drawn.
- **Words in the air.** `glyph` (`src/kit/holo.ts:84`), and `inked` (`src/city/quiet-signs.ts:20`) for letters without a
  dark card.
- **A lens that leans in while the player keeps control.** `get lean()` in `src/first-run.ts` (627) returns a shot the
  camera eases to, or null. Letting go when he walks is written inside it (it watches his speed), so your `lens` needs
  the same. The held shots of the Warden's scene, which take the controls away, are the other kind.
- **Speech.** `window.__vlGuide.bark('Mira', text, secs)` puts a line over her and plays its clip if there is one.
- **Her music.** `src/worlds/first-words-sound.ts` (42, 62) cues her theme, "Follow my lights", on her first line. Today
  that line falls where the music is at zero. In the morning it may simply be heard; check that the cue fires. MU1 is writing a
  morning piece and settles how the two meet.
- **Old lines.** `src/worlds/first-words-story.ts`, `morning` and `sentence`: her earlier word game, off in this level.
  Some have clips, among them "Ha! Mine!" and "Not the moon! Here."

Things to know before you design:

- **Timing.** The page comes loose after four makings and 60 s, or at 100 s. Once it is caught, the Warden comes after
  90 s as soon as a letter is typed or a thing is made, and at 270 s whatever happens (`first-words-play.ts:109`,
  `first-words-run.ts:52`). A word game is made of makings, so without a hold he would walk into the middle of it.
- **The page after the loss.** The play puts her page on the ground, and its word "kite" is the first he gets back. If she
  has kept it, that makes no sense; if she hands it back to him to look after, it does. That sheet now reads "Kite day!
  meet me by the long bridge — Mira", which is an invitation and not an unfinished line. If your line should be
  on it, write the exact change in your notes, with "kite" still in it.
- **Other voices.** Zip remarks on creatures he makes, and passers-by remark on makings. Both can talk over her. CT1's
  town will hold its remarks while your scene's `busy` is true; note where Zip's own should hold back.

## What starts now, and what waits

**Now, without touching a file in other hands:**

- The scene, `src/city/mira-welcome.ts`, with one entry, `buildMiraWelcome(o)`, returning `tick(dt)`, `lens` (a shot or
  null), `busy`, `done` and `release()`. `release()` hands her back clean, wherever she is, if the Warden comes.
- Its lines and staging as data, `src/worlds/first-words-mira.ts`: each line with speaker, text and direction. Her voice
  is a hosted one with a small daily allowance, so keep her lines few. For VZ1, export them also as one flat list,
  `VOICE_LINES: { speaker, text, direction }[]`; WK1, LW1, CT1 and JN1 use the same name and shape.
- The scene played in the game. Let your build script (`tools/probes/mi1-build.sh`) add the wiring to the **copy's**
  source only (`_scratch_review/mi1/game-a`), not to the checkout. Others are editing those files, so have it find its
  place by a piece of text and stop with a message when that text is gone. If MF2 has not landed, use her model as it
  stands in the tree (MF2's work so far is already in it) and say so beside the stills. `people=kit` gives the plain
  figure only: it has no `play`, `over`, `motion` or `directed`, so it can stand in for where she is, not for her acting.

This part can be seen and judged by itself: the whole minute, played in the build copy. Stop and report there.

**Later, each on the supervisor's word:**

- After MF2: her finished face in this scene, looked at again.
- After MF2 and SP1 (which splits `src/first-run.ts` by moment): the wiring in the morning's own file. Build it and call
  `tick`, let `lean` return its `lens`, and hold the Warden while `busy`. Write the exact lines in your notes.
- After SB3 and TS4: one small hook in `src/painted-life.ts`, which CT1 makes (that file is CT1's by then). Your scene sets
  `userData.welcoming = true` on Mira's root while it has her and `release()` clears it; the hook reads it, so that the solid
  circle at her old place goes and her automatic first wave stays out. Set the flag from the start, and patch the hook into
  your copy's source if you want to see it.
- After VZ1: her new lines acted.

## Files

**Yours:** `src/city/mira-welcome.ts`, `src/worlds/first-words-mira.ts`, `src/kit/air-writing.ts` if the writing in the
air deserves a kit file of its own, `tools/probes/mi1-*`, `quality/mi1/`, `TASK-MI1-NOTES.md`, `_scratch_review/mi1/`.
No existing file is yours to edit; a change you find you need in one goes in your notes.

**Read, not edit:** everything named above. In other hands: `src/first-run.ts`, `src/city/play.ts`, `src/main.ts`
(several, then SP1); `src/painted-life.ts` (SB3, TS4); `src/story.ts` (TS4); `src/dream/dream.ts` (PL1, SB3);
`src/people/` and Mira's model (MF2, ZM1); `src/court-scene.ts` (CM2); `src/zip/` (ZM1);
`src/worlds/first-words-voice.ts` and `public/voice/` (VZ1);
`src/worlds/first-words-sound.ts` (FS1, HA1); `src/city/quiet-signs.ts` (SB3).

You may call Zip's existing looks and feelings. Where he should react in a way he cannot yet, write in your notes the
moment, what he reacts to and what you would want to see.

## Decided already, and not yours to decide

- The scene is played with the controls in the player's hands, not watched.
- The arranging game as her game was a planner's proposal, not a promise. If something simpler between the two of them is
  more fun, make that.
- Nothing in this package is waiting on Desmic. Which game, which quiet moment and what her line says are yours; say what
  you chose and why.

## What to show

- At 844x390 and at 1920x1080: she comes to him; her line hanging; the thing they made, with her face as it lands; the
  page in her hands; the quiet moment. Add one strip of the laugh or the page, since a still cannot show acting. One full
  run at each size can hold all of it. `tools/probes/lib/player.mjs` plays with a player's own hands (`say`, `goTo`,
  `until`, `still`) and skips the film with `film: 0`; the game's `loosePage()` saves waiting for the page.
- On the logic lane (`VL_CHIP=intel`): an ordinary word, a silly one and "Mira"; a word sent from the wheel; walking off in
  the middle; saying nothing at all; `release()` in the middle, with her standing free afterwards.
- A table of her lines and any others: speaker, text, direction, whether a clip exists. The voice worker takes it from there.
- Say plainly what was not seen or heard: her voice in the new lines, her theme if you could not confirm it, true speed,
  her finished face, and the scene inside the real morning.
- Your own verdict: did you like her, and where did the minute sag?

If something in this brief cannot be done as written, stop and report instead of working around it.
