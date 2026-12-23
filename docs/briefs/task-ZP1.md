# Task ZP1: Zip notices. 23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first.

Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-ZP1-NOTES.md`. Game paths are relative to
`experiments/bellweather-arcade`; line numbers are those of 23 December, afternoon: find things by name.

## Why

Desmic, 21 Dec: "the player becomes a supporting character in their own right. A human side to Zip's so that it can learn the
ways of humanity and help humanity." (`docs/THE-STORY.md`, section 6.) Desmic, 20 Dec: "It's about Zip experiencing the world
around it. Through empathy and compassion." (section 0 there.) And `docs/DIRECTING.md`: "Zip is the lead actor."

Today the player makes a dragon, a cake and something silly, and he answers all three with the same arm. The gaps this answers are in
`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`, under "zip-as-companion" (from line 475; read that section whole). They were found by reading, so confirm each in the game:

- After the first making, his face and body do not answer what was made.
- Nothing acted shows that someone is beside him; no moment shows the player's words reaching him.
- After the loss he is grey, but stands, walks and runs like the hero he was. (That gap's neighbour, holding on to Mira's page, is AF1's.)
- He has no want, habit, fear or favourite in his body. Left alone, he glances at nothing.
- His eyes never find the wall of water, the great tree or anything flying past.
- He shows no feeling while riding, at the pool, over the pieces, or when he solves something.
- He is funny mostly in lines. Finished acting, and the mark for a regained ability, are never called.
- From "Zip can only walk and jog" (line 896): the real run only.

## What the player gets, most felt first

Each part is worth having alone. The examples are ideas to beat, not a list to fill.

1. **He answers what was made.** His eyes go to it first, then his body has an opinion: afraid, hungry, doubtful, charmed, helpless with laughter.
   A word nobody foresaw still gets an answer that fits the thing, and the second dragon a different one from the first. Some makings deserve only a glance; stillness is an answer too.
   Words about death, war, faiths and peoples are kept grave in this game: WK1 gives them the nature `still`, the letters stand there and Zip says nothing. A laugh or a jump at "funeral" would undo that.
2. **He hears the player.** When someone starts to type or speak he turns his head to it, and waits. Now and then, after something good, he looks back toward the lens to see if the player saw. Rare enough to be a gift.
3. **The place astonishes him.** In a pause his eyes land on something real: the wall of water, the tree, a bird, the last thing made. The player's eye follows his with no marker.
4. **What he goes through shows.** A way opens and he is proud; a guess fails and he feels it; a borrowed word is received; the loose page is caught.
5. **He is hurt, and recovers.** After the loss his stance, walk and scarf carry it, and it eases with each word and way won. It should read from behind, at 844x390.
6. **He rides like someone riding**, with fear or joy on him.
7. **Something that is his:** one small habit a player could imitate, and after his voice is home a lasting mark of what he won.

## What exists to build on

**His body, called from outside** through `window.__vlZipV3` (interface `ZipV3Extra`, `src/zip/zip-v3.ts:129`):
- `feel(name, secs)`: calm, joy, curiosity, sorrow, courage, fear, surprise, doubt (`src/worlds/zip-v3-feelings.ts`). Repaints his whole body, so it reads from behind.
- `express(name, secs)`: neutral, delight, wonder, joke, effort, loss, resolve, dread, closed (`src/zip/zip-expressions.ts`). It holds until the next call or `null`. `delight` also fires the Happy Jump each time it is put on afresh.
  Most of these faces bring their own eye direction (`delight` and `wonder` up, `loss` down, `joke` aside), which wins over a look at a place: the head turns to the thing and
  the eyes do not. `feel('joy')`, `('curiosity')`, `('sorrow')` and `('surprise')` wear those faces too; `look(x, y)` wins over both.
- `react(name)`: flinch, start, spent, made, bow, startle, getup (`ZIP_V3_REACT`, line 113). `getup` has no caller; `bow` was tried for the joke to the Warden and taken out on purpose.
- `act(clip, opts)`: any loaded clip. It ends when he walks off, unless `hold`. One act replaces another. A clip whose file
  is not in yet waits and then plays, however late, so load the files first. `opts.still` is the frame that stands for it with reduced motion.
- `look(x, y)` for the eyes, `wind(...)` for the scarf, `form(skin)`, `unlock('first-word')` (a finished mark that nothing calls), `state()` (its `expression` and `acting` tell you whether somebody
  else has his face or body now; nothing tells you who holds his look).
- `window.__vlZipLook(point | null)` (`src/main.ts:283`) turns eyes and head to a place in the world. It copies the point, so a moving thing needs a call each tick.
  He turns his head about 60 degrees at most, and in play the lens is usually behind him: a look back at it needs a moment when the lens stands to his side or front (the first making's shot),
  a clip that turns his body, or an honest glance over the shoulder.

**Clips already on disk** (`public/characters/`; load with `useClipFiles`, `src/people/clip-library.ts`), many never used on him:
- `cmu-other` (2.3 MB, fetched when asked): Duck, LookAround, Thinker, HappyStep, ReachTiptoe, LaughThrow, LaughHard, PointFar, Mope, SadWalk, DepressedWalk, CarefulWalk.
- `cmu-crowd`: LaughSmall, LaughBelly, HandsOnHips, JoyArms. `cmu-story`: ReachUp, StoopTend.
- `mixamo-story`: ShadeEyes, NervousLook, ReactLook, ReachOut, KneelDown/KneelIdle/KneelUp, SadIdle, ShrugM, HeadShake, NodYes, BackAway, Cower.
- `meshy-other`: ScratchHead, Dumbfounded, InspectPickUp, HappySway. `meshy-life`: SitFloor, Doze. `meshy-feel`: BreatheLook, WakeLookUp, SadTurn. `ual2-life`: FoldArms.
- `zip-ual-clips` holds a `Sprint` the locomotion never uses.

`src/stage-clips.ts` (address `stage=clips`; `window.__vlStage.play(name)`, `.pose(name, u)`, `.express(name)`) shows any of them on Zip.

**What he does by himself.** `src/zip/zip-senses.ts` watches who is near, the Warden and his words won. `createGaze` in `src/kit/motion-layers.ts` picks random
angles when nobody gives a look. `createZipMotion` in `src/zip/zip-motion.ts` blends idle, walk and jog by speed only; no feeling enters it.

**What the play knows today**, in `src/city/play.ts`: `made` (581), `tellZip` (601), `act` (827), `startRide` (877), `caught` (1011), `lose` (1035), `meet` (1151), `hear` (1158),
`missing` (1343), `solve` (1353), `makeRow` (1554), `endRide` (894), `regain` (1617). A thing carries `id`, `word`, `kind`, `props`, `facts`, `natures` and `members`: enough to
choose an answer for a word nobody foresaw. Take the thing itself from the wire script or the announcement: the list in `window.__vlPlay.things` leaves out `id` and `natures`.
A painted thing has no `natures`. `made()` runs before a row has lent its thing what it is (`inRow`); SP1 will tell `made` only when it is whole, so wire it at those two places.
`window.__vlPlay` also gives `phase`, `page`, `riding`, `problems`. `window.__vlDream.line` gives `isOpen` and `text`. It does not say when the microphone listens: `line.listening`
exists in `src/kit/say-line.ts` and is not passed on, so write down the one line `src/dream/dream.ts` needs. The wall of water is `window.__vlLakeWall`.
In MI1's wiring Mira makes things too (`__vlPlay.hers(...)`): those are hers, and he answers them as a guest would, not as the maker.

**Ideas other workers left for you**
- `TASK-WK1-NOTES.md`, "Where Zip himself should answer a word": ten words with an act each (ghost, love, cake, baby, fear, dance, run, silence, friend, sleep).
- `TOWN_ZIP` (`src/worlds/first-words-town.ts:327`): seven moments where his body answers the townspeople and he says nothing.
- `TASK-JN1-NOTES.md`, "For SY1 and ZP1": his acts at the joins. JN1 thinks the look when the ghost turns into something else, before anything is pressed, is the one most worth having. (It says "ears up"; he has no ears now.)
- `TASK-AS3-NOTES.md`, "Where Zip could react": the heron, the swift that lands, the fisher's float.
- `TASK-ZM1-NOTES.md`, "LW1-R19, the ride clips": SurfRide, SurfToes, SurfHeels, SurfTuck and SurfJoy exist in `zip-ride-clips.json`, each in two (`SurfRideL`, `SurfRideR`), and by its notes play on both bodies. Wiring them into the wall ride is not yours (RD1 and LW1).

**Who else moves him.** Nothing arbitrates looks or faces today: the last caller wins. Besides scenes, the callers in play are PL1's page (every tick
while it is loose), `src/city/mira-welcome.ts`, `src/city/join-place.ts`, the close-ins in `src/court-scene.ts`, greeters (`src/main.ts:972`, 1394), the shell and the seal.
Your file needs to know when to keep out of the way, and to let go of only what it took itself.

## What starts now and what waits

**Now, with no file in other hands:**
- `src/city/zip-notices.ts`, entry `buildZipNotices(...)`: hears what happened, decides what he does, and lets go. Give it two small calls for other workers:
  `notice(what, at)`, and a way for a scene to hold him so that you stay silent.
- `src/worlds/first-words-zip-notices.ts`: the reactions as data.
- Write the listening against the names promised in `docs/briefs/task-SP1.md`, "Announcements". From the play: `said`, `made`, `acted`, `lost`, `regained`, `met`, `heard`,
  `pageLoose`, `pageCaught`, `pageRead`, `stopped`, `tried`, `solved`, `crossed`, `rideBegan`, `rideEnded`. From the run: `started`, `step`, `sceneOver`, `sealOpen`,
  `voiceBack`, `firstAloud`, `leaving`, `gate`, `gateAsks`, `gateAnswered`, `labOver`. `playTick {dt}` comes last in the play's tick and can be your clock. `src/level.ts` does not exist yet, so take the `on` function as an argument.
- To see it: `tools/probes/zp1-wire.py` puts calls into your build copy only, at the places above (pattern: `tools/probes/mi1-wire.py`, `mi1-build.sh`). Nothing of that goes into the checkout.
- Finishable today: parts 1, 3 and 4; part 2 for typing; the feeling half of 6 (his face, pattern and look; the body on a ride is RD1's and LW1's); in 7, trials of the habit, and of the
  mark that exists (`unlock('first-word')`, a gold stream down his right arm; another mark is data in `zip-v3-feelings.ts`, after ZM1). For part 5, choose the stance and walk on the clip stage and write down what the motion needs.

Stop and report there. The later parts are not free yet.

**When the supervisor says the split (SP1) has landed:** replace the wire script with `LEVEL.on`. Creating the listener once takes one line in a shared file; hand that line to the supervisor.

**When the supervisor says ZM1 has landed**, inside `src/zip/`:
- a second, weaker look (what he notices) that gives way to any directed one, and idle glances that take places in the world;
- a hurt stance, walk and scarf that ease as words return (the numbers beside `ZIP_V3_VOICE_TAKEN`), and `Sprint` as the top of his run. The speed itself is in `src/main.ts`: write down the line it needs;
- a pose on a mount's `Seat` point (AS1-R16: he stands on the dragon "like a figure on a shelf"). It was asked of ZM1 and is not there. You make the pose, RD1 calls it from the ride;
  until then RD1 uses `CrouchIdle`.

## Files

**Yours now (new):** `src/city/zip-notices.ts`, `src/worlds/first-words-zip-notices.ts`, `tools/probes/zp1-wire.py`, `tools/probes/zp1-build.sh`, `tools/probes/zp1-look.mjs`,
`TASK-ZP1-NOTES.md`, `quality/zp1/`, and the build copy `_scratch_review/zp1/game-a`.

**Yours after ZM1 lands:** `src/zip/`, `src/kit/motion-layers.ts` (the townspeople use it too: keep their behaviour), `src/worlds/zip-v3-feelings.ts`, `src/worlds/zip-hero-look.ts`.

**Read, not edited:** `src/city/play.ts` (QM1); `src/dream/dream.ts`, `src/first-run.ts` (QM2); `src/main.ts` (UI1 and CM2 today, then SV1, HN1, TQ1); `src/people/` and `src/court-scene.ts` (MF2; ZM1 has a line in
`clip-library.ts`); `src/city/mira-welcome.ts`, `src/run/morning-clock.ts` (MI1); `src/city/town-life.ts`, `first-words-town.ts` (CT1); `src/city/join-place.ts`, `src/city/joins/` (JN1);
`src/city/trap-place.ts`, `seal-place.ts` (TS4); `src/city/wall-ride*.ts` (LW1); `src/worlds/first-words-voice.ts` (VZ1). `src/stage-clips.ts` is there to use.

## Decided already, and not yours to decide

Decided by the supervisor, or already given in another brief:
- **IM1 and you.** IM1 has everything that happens because the player does nothing in the morning, his own idleness included. You have his reactions to things that happen, and where his eyes rest in an ordinary pause. MI1's
  clock (`window.__vlRun.clock`: `idle`, `floor`, `hanging`; only in MI1's build copy until it is wired) tells the two apart. Say in your notes where you stop.
  A long wait after the Warden belongs to nobody yet: ideas for it go in your notes.
- While Mira's page is loose, his eyes are PL1's.
- **The page on the ground is AF1's**: going down to it, keeping it, and looking at it later (`src/city/page-kept.ts`, in its own brief). Stay silent from `pageRead` until he is up again, and
  leave AF1 the hold call so its later looks at the page are not cut short.
- How far he may know the player is there is still the owner's; until he says more, build looks and gestures only, no word about it.
- Any new line goes in your data file as `VOICE_LINES` (speaker, text, direction). Most of this wants none.

The owner's, open:
- Whether the new body, `?zip=v5`, becomes the default. Build for both; judge on today's default and look once on v5.
- Jump and glide on foot: decided on 23 December, and JG1 builds them. Not here, except the clips under "Shared with other packages".
- What Zip answers to words of self-harm. Leave today's behaviour: nothing is made and he is silent. `said` carries raw text, so let his reactions come from what was made, not from reading that text.

The habit and the mark are yours to choose: pick one, and show the runner-up beside it.

## What to show

- One sheet per size (844x390 and 1920x1080, RTX, muted, JPEG) from as few runs as you can. For five or six very different makings: before, his eyes arriving, the reaction at its height, and after. Include one word you did not foresee.
- A second sheet: the look up at the wall of water; the look back at the lens; a way solved; a guess that fails; the ride. The hurt stance
  comes from the clip stage now, and from behind in play after ZM1.
- Clip choices from the stage in one sheet. The choosing itself (which thing gets which answer, a repeat, a `still` word) as a table printed by a script, with no window.
- That he lets go (the loose page, the Warden's scene, a close-in; Mira's floor exists only in MI1's copy, so there call your own hold) is a logic run: `VL_CHIP=intel`.
- Say plainly what stills cannot show: timing, whether a joke lands, true speed, sound. A strip of closely spaced stills helps with timing.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Keeping Zip's reactions out of the way.** ZP1 puts `window.__vlZipNotices` on the page with `notice(what, at)` and
  `hold(who)`, which returns the function that lets go. AF1's `page-kept.ts` holds as `'page'` while Zip reads or looks at
  the page, IM1's `idle-morning.ts` as `'idle'` while a turn uses his body. Both call it with `?.`, so they work before ZP1
  is in.
- **The pose on a mount.** After ZM1 has landed ZP1 makes it, under the name `MountSit`, for a mount's `Seat` point; RD1
  calls it from the ride with `window.__vlZipV3.act('MountSit', { hold: true })`. Until then RD1 uses `CrouchIdle`.
- **His body in the air.** Five clips, asked of ZM1 by name while its round is open, and ZP1's to make if ZM1 closes without
  them: `LeapUp`, `LeapGlide` (with a lean each way), `LeapFall`, `LeapLand`, `LeapLandRun`. JG1 gives their lengths and
  calls them; until they exist it uses `JumpStart`, `JumpLoop` and `JumpLand`. While he is off the ground JG1 calls
  `window.__vlZipNotices?.hold('leap')`, so that a reaction of ZP1's does not take the clip from him in the air.

If something in this brief cannot be done as written, stop and report instead of working around it.
