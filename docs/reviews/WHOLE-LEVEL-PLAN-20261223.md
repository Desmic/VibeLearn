# The whole first level: what is missing, and the next wave of work (23 December 2026)

How this page was made: a read-only workflow of 28 Opus agents, started by the supervisor (Claude) on 23 December at Desmic's word that there is "no limit on number of subagents". Thirteen readers each looked at the level through one lens (story, play, interface, world and cast, sound and voice and music, feel and reward, tiers and devices, entry and ending, documents; then four a critic named: how his mind shows, what any word becomes, whether a newcomer understands and gets unstuck, Zip as a companion). A refuter per lens tried to show each gap was already built, overruled by a newer note, in a running worker's hands, or not something a player would feel: 181 gaps stood or partly stood, 16 were refuted. A planner turned the 181 into the packages below. **Nothing was run, watched or heard: every gap comes from reading the pages against the committed code (`1a7e0b3` to `c6db6cf`), and each is to be confirmed in the running game by whoever takes it.** The pages are direction, not a checklist; nothing here is a rule or a gate (Desmic: "no amount of rule should hinder our creative freedom"). Every gap with its page, quote, file and line: [the gap list](WHOLE-LEVEL-GAPS-20261223.md) (machine form: `results/whole-level-gaps-20261223.json`).

The planner's page follows as it was written. Its last line about Render was checked by the supervisor at 06:1x on 23 December: the Bellweather site's last deploy is the manual one of 7 November and no push of this day triggered one.

---

## The next wave: from a run that works to a first level that is whole

Planner's page, 23 December 2026. It is built only from the gaps that survived the refuter. File ownership was checked against today's briefs and the working tree. Nothing was run or watched. Gap titles are shortened. Game paths are relative to `experiments/bellweather-arcade`.

## 1. What the level still lacks

1. **Joy after the loss.** Zip gets everything back at the seal, and the level takes control away within seconds. The wall of water is never ridden.
2. **Mira.** The player loses a stranger. She has no scene, no word game and no thanks for her page.
3. **"Say anything."** Common words (friend, love, elephant, ocean) become the same lilac worm. "Make it red" makes an apple. "Hello" gets silence.
4. **Beauty in what he makes.** Most made things are balls, boxes and cones beside a painted town.
5. **Zip noticing.** After the first making, his face and body do not answer what was made, what was solved, or the person beside him.
6. **Music.** There is none from the first moment of control until after the seal.
7. **Play in the hands.** Rides and crossings run by themselves. He cannot climb or bump into what he makes.
8. **A reason to arrange.** One word, "bell", opens three places in a row. Two things joined look like the last one alone. The wheel can be missed completely.
9. **A town that is changed.** People stroll and wave seconds after the loss. No dares, nobody keeps a gift, no living creature is near. Most voices are silent.
10. **An ending, and a way back in.** The Gate has no face, the name comes up and the player is held there, and any reload starts the level again.

## 2. Work packages

### How to keep two workers out of one file

Three files are the bottleneck: `src/city/play.ts`, `src/first-run.ts` and `src/main.ts`. Most of the wave wants one of them.

- **SP1 (below) splits the first two by moment** as soon as their present owners land. Without it, about eight packages queue behind each other.
- **`src/main.ts` goes to one worker at a time:** SV1, then HN1, then TQ1. New code goes in new files, so each turn is short.
- **New lines** go in each package's own data file, with speaker and direction. VO1 collects them and is the only one in the voice file.
- **Zip's reactions** are asked for through one small call that ZP1 owns, such as "notice this". Other workers call it. They do not edit `src/zip/`.

### Can start now, beside the eleven

None of these needs a game window for its first half.

| Package | What starts now |
|---|---|
| WD1 | The words, all of it |
| AS1 | Real shapes for made things |
| AS2 | The Gate's face, the door, the lodge |
| AS3 | Creatures, the pool's things, things for hands |
| AS4 | New people and lighter copies |
| MU1 | Writing the music |
| LW1 | The ride's own new files |
| MI1, CT1 | Their scenes and lines, in new data files |
| AR1 | The table of joins, in a new data file |
| VO1 | The line-list tool and the cast sheet |
| BP1 | Tools for a fresh player and for wrong answers |
| PH1 | A home link for his phones, off by default |
| DC1 | The documents (section 4) |

**Hand to UI1 today:** its card still offers the frozen old game's chapters, and a Journal of things nobody can earn here. Hide both in this level and keep them behind a test switch. The Play tab came from Desmic's own request of 11 October, so hide it, do not delete it. This answers "The pause card's Play tab offers the old game's chapters" (found three times) and "The Journal tab is the old game's collection book".

### Where to spend the two windows

1. First: LW1, MI1 and SY1.
2. Then: AF1, CT1 and ZP1.
3. Then: RD1, AR1 and IN1.
4. Then: GT2, WL2 and FM1.

Checks of what the game does (saving, keys, answers accepted) can use the Intel lane.

### The packages, most felt first

#### SP1. Split the two big files (it opens the way for the rest)
- **Why:** no gap asks for it. It is only so that many can work at once.
- **The player gets:** nothing different. The level should play the same.
- **Owns:** `src/city/play.ts`, `src/worlds/first-words-play.ts`, `src/first-run.ts`, `src/worlds/first-words-run.ts`.
- **Splits into:**
  - From play: saying and making; the guesses; the open problems and sources; rides, crossings and bodies; rows.
  - From the run: the morning; the Warden; the way and the voice's return; the Gate and the end.
- **Waits for:** PL1, TS4, MF2, and any marked edits SB3, CM2 or FS1 have in these files.
- **Window:** no. One run on the Intel lane, film to lab. **Size:** small to medium.
- **Must not decide:** anything about the play.

#### LW1. The wall of water, ridden with everything back
- **Why:** Desmic: "So that people can do fun activities like surfing, next level kind of surfing on that." The page: "The lake wall. No rules. Ride something she made up the wall of water."
- **The player gets:**
  - After the first word aloud, a big open place and the power to use it.
  - Something he said becomes the thing he rides, and the player steers it up the wall.
  - No rules and no way to lose. The Gate comes when they are ready.
  - An invitation to speak when the voice returns, so nobody waits out the silence.
- **Answers:** the quiet breather is not in the run; the level's breather does not exist; the breather after the seal is absent; all his words come back and there is nothing to do with them; all his powers come back and the level ends; nothing invites her to use his voice; the played middle is thin; the last part of "the pool's power is used in one place".
- **Owns:** `src/city/sky-surf.ts`; a new wall-ride place file and data file; a new kit file for a steered seat, which RD1 reuses; after SP1, the "way and voice's return" part of the run; `tools/wholerun.mjs` for the new route.
- **Waits for:** nothing for its own files. The wiring waits for TS4 and SP1. `src/kit/lake-wall.ts` and the water stay WL1's until it lands.
- **Window:** yes, first in the queue. **Size:** large.
- **Must not decide:** whether his bare isle is in level one. Leave a natural landing for it.

#### MI1. Mira, before she is lost
- **Why:** THE-STORY: "Mira's word game is the custom for welcoming an arrival". Desmic: "they want to play they want to invest their time in story as well".
- **The player gets:**
  - A short scene with Mira in the morning, with the controls in their hands. She starts, he finishes, and something neither expected appears.
  - The page given back to her, and the line she cannot finish.
  - One small quiet moment between the three of them.
- **Answers:** Mira has no scene with Zip; the morning holds one errand and nobody plays with him; no quiet moment in which the player comes to love Zip; people and names mean nothing to him (Mira turning at her own name).
- **Owns:** a new Mira's-welcome file under `src/city/` and its data; after SP1, the morning part of the run.
- **Waits for:** nothing for the script. The wiring waits for MF2 (her face and model) and SP1. Mira's standing place is in `src/painted-life.ts`, which is CT1's, so ask for a small hook.
- **Window:** yes. **Size:** large.
- **Must not decide:** nothing here is Desmic's alone. The arranging game as her game is a proposal, not a promise. If a simpler game is more fun, make that.

#### WD1. The words he knows (NOW)
- **Why:** "No word is refused." Desmic: "imagine minecraft but with words, magical no limit".
- **The player gets:**
  - Common words with a nature of their own, and several kinds of puzzled creature instead of one worm.
  - Joined names kept whole ("ice cream"), "stars" as several, "an octopus".
  - Accents and other scripts kept.
  - A guard that stops slurs and lets "killer whale" through.
- **Answers:** most of what a newcomer says is the same worm; plurals make one; "A octopus"; other scripts and accents are cut; the rude-word guard; the joined-names half of "only the last noun is heard".
- **Owns:** `src/worlds/first-words-dream-words.ts`, `src/kit/word-space.ts`, `src/kit/word-kind.ts`, `src/kit/utter.ts`, a new word table under `src/worlds/`.
- **Waits for:** nobody. The say-side uses of it are SY1's.
- **Window:** no. **Size:** medium.
- **Must not decide:** the wording of Zip's answer to words of self-harm, or where the help link sits. (Desmic decided the rest on 23 December: he answers with the sky, no helpline number stands in the scene, and a help link is one tap away outside it.) Until Desmic has chosen the wording, those words make nothing and get no joke.

#### SY1. Talking to him works
- **Why:** PLAY-FIRST: "Anything he says appears and answers with delight". Desmic: the game "should feel magical like being dreamed out using words".
- **The player gets:**
  - "Make it red" turns the kite red. "More" gives more. A thing can be taken back.
  - Hello gets a hello. Her own name gets a moment.
  - Two things in a sentence are both there. The cat, duck and snowman jokes are finally heard.
  - A few words reach the sky and pass by themselves: rain, night with the lamps lit, wind, music.
- **Answers:** commands start over; greeting or asking gets no answer; a sentence with two things makes only the last; only the last noun is heard; painted things arrive without a word; his remarks are one line per kind; she cannot take a thing back; people and names; nothing she says changes the world; verbs never happen (two or three as Zip's own joke); letter creatures are one trick; flower makes nothing visible (confirm it with AS1).
- **Owns:** after SP1, the saying and making part of the play and its data; `src/kit/letter-creature.ts`; a new file for the short world events.
- **Waits for:** PL1, SB3 (letter creatures), SP1, WD1.
- **Window:** yes. **Size:** large. The world events can go to a second worker, since they are a file of their own.
- **Must not decide:** nothing of the owner's. Verbs such as follow and carry stay for later worlds.

#### AS1. Made things worth making (NOW)
- **Why:** START-HERE: "beauty: Arcane" and "Beauty, wonder and awe are the biggest aspect".
- **The player gets:** a real dragon and dog first. Then the commonest dozen (cat, tree, house, moon, flower, boat, bird, fish) made to belong beside the painted town.
- **Answers:** the things he makes are balls, boxes and cones; the most wished-for things have no shape; flower makes almost nothing visible.
- **Owns:** a new folder for made things under `public/props/` with its Blender sources and licence notes; `src/kit/made-things.ts`; a new data file that names the models. WD1 imports it, so the two never share a file.
- **Waits for:** nobody. If a shape is better generated, the supervisor runs the generator. Workers use no outside service.
- **Window:** no for the models; one look at the end. **Size:** large. It splits cleanly by thing between two workers.
- **Must not decide:** nothing of the owner's.

#### ZP1. Zip notices
- **Why:** Desmic: "the player becomes a supporting character in their own right. A human side to Zip's". The page: "His inner change is acted".
- **The player gets:**
  - He looks at what appeared and answers it: fear, appetite, doubt, a laugh.
  - He turns to listen when the player starts to speak. Now and then he checks that they saw.
  - He looks up at the wall of water. Left alone, he finds something to do.
  - He rides like someone riding. After the loss he moves like someone hurt, and recovers.
  - A small habit that is his, and a lasting mark for what he won.
- **Answers:** nothing shows someone is beside Zip; no moment shows the words reaching him; after the first making he does not answer; he stands and walks like the hero he was; no want, habit or gesture; left alone he glances at nothing; his eyes never find the wall or the tree; no visible feeling while riding or solving; funny mostly in lines; some finished acting is never called; the real-run half of "he can only walk and jog".
- **Owns:** `src/zip/`, `src/kit/motion-layers.ts`, `src/worlds/zip-v3-feelings.ts`, `src/worlds/zip-hero-look.ts`, a new file for his reactions.
- **Waits for:** ZM1. The other packages call his reactions; SP1 leaves the places for those calls.
- **Window:** yes. **Size:** large.
- **Must not decide:** whether he ever speaks to the player outright (section 3). Looks and gestures only.

#### AF1. The Warden's scene leaves a mark
- **Why:** Desmic: "He purposefully gives an opening in that puzzle so that it can be solved." THE-STORY: "Zip goes after a friend and after an answer he did not have."
- **The player gets:**
  - Zip reaches for her and his mouth opens on nothing.
  - The old man is seen choosing to go.
  - The Warden is seen leaving, and which way.
  - The shell closes in view, as his act, with its opening left on purpose.
  - Zip picks up Mira's page and keeps it, and the wish to find her is plain from then on.
  - His silent lines look like thoughts.
- **Answers:** nothing says he is going after Mira; nothing says what she wants now; Zip never reaches for her; the pale ones never get a shot; the player cannot see that the Warden shut him in; the Warden is never seen leaving; the ring they share is never framed together; no moment to feel the loss or hold the page; that he still thinks is one line; his lines appear exactly as his speech did; a wrong thing in the shell gets no answer.
- **Owns:** after SP1, the Warden part of the run and its data; `src/warden-figure.ts`; `src/city/trap-place.ts`; the thought style in `src/guide.ts`.
- **Waits for:** MF2, TS4, SB3, SP1.
- **Window:** yes. **Size:** large.
- **Must not decide:** nothing of the owner's. The Warden himself stays quiet; let water, light and sound carry him. The silence after the loss is praised, so keep it.

#### CT1. The town is people
- **Why:** THE-STORY: "Everyone's word makes things there". THE-WHOLE-GAME: "Contests belong to the people of each place". FIRST-LEVEL-BUILD: "The court is quiet."
- **The player gets:**
  - Someone who wants something: a child after a dragon, a biggest-kite dare, two people arguing over a garden.
  - Someone who takes what he made, keeps it, and is changed by it.
  - Neighbours who say things into being. Reactions that know a fire from a duck. A cheer for an odd or clever answer.
  - After the loss, a court that has been hurt.
- **Answers:** nothing kind that Zip does reaches a person; the powerful minutes have only one want; catching the page early leaves nothing wanted; nothing rewards doing something cleverly; the town gives one general cheer; nobody makes anything by speaking; after the Warden everyone goes back to a cheerful morning.
- **Owns:** `src/court-scene.ts`, `src/painted-life.ts`, `src/worlds/first-words-court-acting.ts`, `src/worlds/bellweather-lines.ts`, `src/worlds/bellweather-folk.ts`, `src/people/town-people.ts`, a new file for the asks and dares.
- **Waits for:** MF2 (people), CM2 (near shots), SP1. The lines and dares can be written now. AS3 gives the things for hands and AS4 the new faces.
- **Window:** yes. **Size:** large. Morning first, aftermath second, by the same worker.
- **Must not decide:** nothing of the owner's. Rank letters are asked for in the pages; here a cheer and a word are enough to begin.

#### MU1. The score (writing NOW)
- **Why:** Desmic: "great characters, good music to engage us". The storyboard: "The music settles into the court's own."
- **The player gets:**
  - Music in the morning, so there is something for the Warden to take.
  - Mira's few notes when her page is found.
  - A quiet piece at the pool, pressure at the seal, a lift on the wall, "First Word" heard at the Gate.
  - The town's murmur coming back.
- **Answers:** no music from first control until after the seal; the townspeople never get their voices back; Zip's return is scored at zero volume; Mira's theme cannot be heard; the shell closes in silence.
- **Owns:** `src/worlds/first-words-themes.ts`, `src/kit/instruments.ts`; after FS1, `src/worlds/first-words-sound.ts`.
- **Waits for:** nobody for the writing; FS1 for the wiring.
- **Window:** no for the writing; one sound capture later. Then a listener: one batched chat with Astra. **Size:** medium to large.
- **Must not decide:** nothing of the owner's. The Warden is still heard as things going quiet, not as a tune.

#### RD1. Ride it, climb it, cross it
- **Why:** FIRST-LEVEL-BUILD: "Says more: bigger, many, ride it." START-HERE: "feel: Zelda BotW/TotK".
- **The player gets:**
  - The stick steers the dragon. Steps and towers can be climbed; a wall stops him.
  - He walks his own bridge over the gap, and a paper one sags.
- **Answers:** every ride and crossing runs by itself; he cannot climb, walk on or bump into what he makes; problems are settled and then the crossing is played for the player; what a thing is made of never changes what it does (the bridge first).
- **Owns:** after SP1, the rides, crossings and bodies part of the play; `src/kit/thing-world.ts`. Working code for bodies and climbing already exists in `src/dream/dream.ts` and is bypassed; borrow it.
- **Waits for:** PL1, SP1, and LW1's steered seat.
- **Window:** yes. **Size:** medium. `move()` in `src/main.ts` needs one small marked change.
- **Must not decide:** whether he jumps or glides on foot (section 3).

#### AR1. Two things together make a new thing
- **Why:** Desmic: "you have two words cheer and full. You combine those, become cheerful, and you have that effect" and "a wheel sort of. And power wheel sort of thing. Which would be visually attractive".
- **The player gets:**
  - Odd pairs worth trying, each with a look and a result of its own.
  - A wordless showing that his chest can be held.
  - A moment at the loss that shows what he still has.
  - The wheel worked by keys, borrowed words that look borrowed, and a place for ride and Ghosts on it.
- **Answers:** two things put together never look like a new thing; the wheel and the row can be missed; the wheel is never introduced; the arranging wheel is never needed after the shell; nothing shows his chest can be held; with the keyboard the wheel makes only a single piece; on the wheel a borrowed word looks like his own; losing speech and keeping context is nowhere in the picture; the powers half of "two of the five kinds of piece".
- **Owns:** `src/city/pieces-place.ts`, `src/kit/piece-wheel.ts`, `src/kit/gather-pieces.ts`, `src/worlds/first-words-pieces.ts`, a new table of joins; after SP1, the rows part of the play.
- **Waits for:** PL1, SB3 (the thumb's ghost is in `src/hud-world.ts`), SP1. The table of joins can be written now.
- **Window:** yes. **Size:** large.
- **Must not decide:** nothing of the owner's. No place has to demand a row, but one or two should make a row the most tempting thing to try.

#### PB1. The way out stays a puzzle
- **Why:** THE-WHOLE-GAME: "the gap, the dark way, the door, each with several answers". PLAY-FIRST: "Nobody is stuck for more than about twenty seconds".
- **The player gets:**
  - Each place asks for a fresh idea, and an answer that worked once is not the whole way through.
  - Solving something is felt: Zip, the place and the lens answer.
  - The world gives a little more to someone who is stuck.
  - The gardener can be asked again. More people are worth listening to.
- **Answers:** one word, "bell", opens three places; solving is answered with one line and one sound; nothing notices she is stuck; borrowing has almost no play; words rise into view but cannot be taken; the gardener's clue is said once.
- **Owns:** after SP1, the open problems and sources part of the play and its data; `src/city/quiet-signs.ts`.
- **Waits for:** PL1, TS4, SB3, SP1. Agree with AF1 on help inside the shell, and with AR1 on which pairs tempt where.
- **Window:** one or two looks; most of it can use the Intel lane. **Size:** medium.
- **Must not decide:** nothing of the owner's.

#### GT2. The Gate has a face, and the level ends
- **Why:** WORLD-BIBLE: "Architecture with a face", with eyes that follow Zip. Desmic: "Needs to surpass Warden in all areas. So that it can survive." THE-STORY: "The demo ends on the question".
- **The player gets:**
  - Someone asking "What are you after?", and people living on the isle.
  - A lab moment that says how he did against the one before him, and names what the player was doing at the water.
  - A last thread of Mira. Then the name, the credits, and a way on.
- **Answers:** the Gate is an empty arch; nobody is there when speech comes back or on the isle; the stake is said once; the level stops on a title; after the last picture nothing follows; the lab never names what the player did; Credits is a one-line joke; the ending half of "nothing to stay for".
- **Owns:** after SP1, the Gate and end part of the run; `src/lab-scene.ts`; the lab-ending data in `src/worlds/first-words-film.ts`; a new gate-face file; the credits in `src/title.ts`.
- **Waits for:** FS1, UI1, HA1, SP1. AS2 makes the face; GT2 puts it in.
- **Window:** yes. **Size:** large.
- **Must not decide:** the names in the credits, and what follows the last picture (section 3).

#### IN1. His next word: the guesses, the pool, the seal
- **Why:** "The likelier, the brighter." "Wanting 'ring', the player goes and stands by the bell." Desmic: "later it has to unlock some kind of power ... Otherwise the payoff would not be there."
- **The player gets:**
  - Guesses that change with where he stands and what he has heard, from the morning on.
  - A pool where one word is seen overtaking another. Things there that plainly invite a touch.
  - A real heron, and people by the water with something to do.
  - A seal that is patient with a slow reader, and answers someone who came too soon.
  - One or two finds off the road that belong to no puzzle.
- **Answers:** between the loss and the pool the engine offers nothing; the morning's ghosts come from a fixed text; standing beside something changes nothing; at the pool only one ghost shows; the ghosts are alphabetical before it; his guesses have nothing to be used on and revert after the seal; the seal can be beaten by touching the two speakers; the borrowed word's end is off screen; the pool can be walked past; the seal is read against a clock; the pool does not show its things can be touched; the pool is peopled by stand-ins; one narrow road with nothing optional; the pool's power is used in one place.
- **Owns:** after SP1, the guesses part of the play; `src/city/inward-place.ts`, `src/worlds/first-words-inward.ts`, `src/kit/inward-ring.ts`, `src/city/seal-place.ts`, `src/kit/seal-duel.ts`.
- **Waits for:** TS4, PL1, SB3, SP1. AS2 gives the lodge; AS3 gives the heron, boat and rod.
- **Window:** yes. **Size:** large. The guesses can be one worker and the pool and seal another.
- **Must not decide:** nothing of the owner's. Hiding brightness before the pool was a choice made so that Ghosts arrives as a power. Weigh it, do not just undo it.

#### VO1. Everybody else's voices (the tool NOW)
- **Why:** DIRECTING: "recorded voice are on the main line of work, ahead of systems". The storyboard: "Two tired voices."
- **The player gets:** the seal in the Warden's voice, the Gate, the gardener, the town, Gus and Pim, the new Mira.
- **Answers:** the scenes outside Zip and Mira have no voices; outside the Warden's scene the town and lab are almost mute.
- **Owns:** `tools/voice-lines.mjs`, `public/voice/`; after VZ1, `src/worlds/first-words-voice.ts`.
- **Waits for:** VZ1, which has the engine and the card. A second batch follows the new lines of MI1, CT1, AF1 and GT2.
- **Window:** no, but it holds the card while it makes voices, so batch it while others write. Then a listener. **Size:** large.
- **Must not decide:** the opening lab lines are typed on purpose, so voicing them is a directing choice. The town, pool and seal voices are still marked as proposals. They can be redone, so the supervisor can choose and tell Desmic.

#### SV1. Coming back
- **Why:** the game's own words, "Your progress is saved.", are untrue in this level.
- **The player gets:**
  - A Continue that works: after the scene, the page read, the gap crossed, the pool, the seal.
  - Changing quality keeps the place, and "Return to title" does not throw it away.
  - "Back to safe ground" puts them nearby. A scene already seen can be passed.
- **Answers:** the new level never saves; nothing of the first level is saved; "Continue" belongs to the old game; "Back to safe ground" goes to the start; on a second play only the film can be skipped; the window names it a "study"; the painted interface and the level exist only behind a long address, and a bare address opens an old scene; the graphics card notice over the play.
- **Owns:** `src/save.ts`, `src/worlds/first-words-progress.ts`, `src/title-first.ts`, `index.html`, `src/kit/gpu-hint.ts`; `src/main.ts` for its turn; the run's few lines in `src/story.ts`.
- **Waits for:** FS1, UI1, CM2, TS4 (`src/story.ts`), SP1.
- **Window:** mostly the Intel lane; one look for each resumed place. **Size:** medium.
- **Must not decide:** nothing of the owner's. Old saves are left alone under a new name, never deleted.

#### HN1. Any hands, and the voice with them
- **Why:** Desmic: "they can play the whole game using their controllers, keyboard, or mouse, along with their voice."
- **The player gets:**
  - A pad that does everything. Hold to talk while walking.
  - A keyboard on a phone for those who want it. A mouse click that lets you type.
  - W that walks. Keys and a pinch for the camera.
- **Answers:** no gamepad support (found three times); voice works one tapped phrase at a time; typing is switched off on a phone; clicking his chest opens a line that cannot be typed into; the walking keys type letters; the camera cannot be turned from the keyboard.
- **Owns:** a new gamepad file in `src/kit/`; `src/kit/say-line.ts`, `src/kit/input-mode.ts`, `src/dream/dream.ts`; `src/main.ts` after SV1.
- **Waits for:** PL1, SB3, CM2, SV1. The wheel's own actions come from AR1.
- **Window:** the Intel lane for logic. A real pad and a real phone are Desmic's to try. **Size:** medium. The two small keyboard faults come first.
- **Must not decide:** listening without a press.

#### WL2. The place, second pass
- **Why:** Desmic: "Everything in that world has to show the abundance of material and technology and intelligence we have in the world. Also beauty." DIRECTING: "The day's light is the arc of the level."
- **The player gets:**
  - A door that belongs to the year 4000, and no old teaching boards over the way.
  - Birds that land and scatter, and go silent when the Warden comes.
  - A craft or a kite in the morning sky.
  - Light that moves from morning through the loss to the return.
  - A town whose leaves and water answer when people talk. Walking figures on the halls instead of pegs.
- **Answers:** the old teaching boards still hang; no living creature is near; the way's doors and buildings are medieval; the sky is emptied all morning; the day never moves; the town's own matter never answers; people on the halls are capsules.
- **Owns:** `src/city/court-place.ts`, `src/city/way-dress.ts`, `src/city/city.ts`, `src/city/court-paint.ts`, `src/court-garden.ts`, `src/kit/half-garden.ts`, `src/worlds/first-words-court-garden.ts`, `src/worlds/first-words-city.ts`, `src/worlds/first-words-moods.ts`, `src/worlds/first-words-echo.ts`.
- **Waits for:** WL1. Models come from AS2 and AS3.
- **Window:** yes. **Size:** large. The boards are a quick first win.
- **Must not decide:** nothing of the owner's. The door keeps a latch a bird can lift.

#### FM1. The town says itself (film)
- **Why:** the storyboard: "Then the bells: the whole town says its morning saying together". The Warden's sharpest line rests on it.
- **The player gets:** the street becoming one voice for a moment, bells, and the old man in it. A film that a stray touch cannot throw away, and a returning player can skip on purpose.
- **Answers:** the morning saying is never seen or heard; the film's town never says its morning together; the film skips on any key.
- **Owns:** `src/film/`, `src/opening-film.ts`, the film part of `src/worlds/first-words-film.ts`.
- **Waits for:** HA1, FS1. It takes turns with GT2 on the film data file; GT2 has the ending only.
- **Window:** yes. **Size:** medium. The chorus comes from VO1 or from the wordless voices already built.
- **Must not decide:** nothing of the owner's. Keep the saying short and easy to change.

#### SD1. Small sounds of living things
- **Why:** DIRECTING: "Each person has a sound of their own". START-HERE: "feel: Zelda BotW/TotK".
- **The player gets:** Zip's footsteps, scarf and breath, most of all alone in the court after the loss. Wings, flutter and water from what he makes, and a sound under a ride. A real held breath and a late laugh in the close shots.
- **Answers:** Zip makes no sound with his own body; a made thing is heard once and then goes silent; the people's own sounds are stand-ins.
- **Owns:** `src/sfx.ts`, `src/kit/soundscape.ts`, a new file for his body's sounds.
- **Waits for:** FS1, and ZM1 for where his feet land. The breaths and laughs come from VO1.
- **Window:** a sound capture. Then a listener. **Size:** medium.
- **Must not decide:** nothing of the owner's.

#### AS2, AS3 and AS4. Models (NOW, three workers at once)
- **AS2, the Gate, the door and the lodge.** A face in low relief that can move; a door of grown alloy; the seal's lodge remade. Why: "There is no handle and no lock"; "Architecture with a face". Used by GT2, WL2 and IN1. Size: medium.
- **AS3, creatures and things for hands.** A swift, one ground animal, the heron, the boat, the rod, a watering can, bread, a light walking figure for far away. Used by WL2, IN1 and CT1. Size: medium.
- **AS4, people.**
  - At least one person plainly not of human birth, two more children, an older woman.
  - Lighter copies of everyone and the Warden for phones and for distance.
  - Why: "A few in any crowd are plainly not of human birth." "we can scale down for phones."
  - Answers: every person is an ordinary human in a coat; the same faces stand two and three times; people and the Warden are full size on every tier; the crowd has no lighter body.
  - New faces need a picture and a generation first, which the supervisor does. The lighter copies need neither.
  - Mira's files are MF2's until it lands; Zip's are ZM1's. Size: large.
- **Own:** new folders under `public/props/` and `authoring/`, and new people files under `public/characters/`. No source files.
- **Window:** none. Blender stills, looked at. **Must not decide:** nothing of the owner's; keep the licence record.

#### TQ1. Every tier the same picture, and a lighter load
- **Why:** START-HERE: "Medium and Low are High drawn cheaper (same colours, glow and kind of anti-aliasing), not a different look."
- **The player gets:** glow, smooth edges and the film lens on Low. The great tree and the boats back. The lighter people in use. No second full wait on a good laptop. A town that comes back lit after a graphics loss. Plain subtitles and larger lettering for those who need them.
- **Answers:** Low has no glow, anti-aliasing or lens; Low removes whole parts; Medium lacks contact shadows, strokes and shafts (try the half-size shafts); Auto rests on old measurements; a first-time player waits twice; the first visit's download; shadows after a graphics loss; no setting for plain subtitles; the old game still built behind the new level (measure first, then judge).
- **Owns:** `src/quality.ts`, `src/painted.ts`, `src/kit/finish.ts`, `src/people/real-people.ts`, `src/people/clip-library.ts`, `src/kit/voice.ts`, `src/city/city-shadow.ts`, `src/city/gen-probe.ts`, `src/kit/air-letters.ts`; `src/main.ts` last.
- **Waits for:** MF2, SB3, WL2, HN1, AS4.
- **Window:** yes, late, and the card alone for any number. **Size:** large; it can be split.
- **Must not decide:** nothing of the owner's.

#### BP1. Ready for a fresh player (tools NOW, the run later)
- **Why:** Desmic: "The gameplay should be fun, or else we fail." WORKFLOWS: "These come back when the new first level is whole".
- **The player gets:** nothing directly. We learn what nobody knows yet: what a newcomer says, where they stop, and how long they take.
- **Answers:** no blind player has played this level, and the recorded runs contain no wrong answer.
- **Owns:** `tools/playserver.mjs`, `tools/playtest/`, a new wrong-answer probe with real taps. It leaves `tools/wholerun.mjs` alone.
- **Waits for:** nobody. The blind run comes after LW1, MI1, SY1 and PB1.
- **Window:** the Intel lane. **Size:** small to medium.
- **Must not decide:** bringing blind play back early.

#### PH1. In his hand (NOW)
- **Why:** he reviews on "phones (Galaxy F15, S24 Ultra)", and no phone can open this level.
- **The player gets:** Desmic can open the level on his phone over his home network, with a launcher he starts himself.
- **Answers:** a phone has no way to open the first level; the unpublished part of "no way for anyone but Desmic to play" (preparing the hosted page, not publishing it); the public web build is still wired to the old game.
- **Owns:** `tools/serve-local.mjs`, a new launcher, `tools/hosted/index.html`, `tools/build-hosted.py`. `play-local.cmd` stays as it is.
- **Waits for:** nobody. **Window:** no. **Size:** small.
- **Must not decide:** anything published. The home link is off unless he starts it.

#### DC1. The documents (NOW)
- **Why:** a new session reading the first pages would build the wrong game in the wrong way.
- **Owns:** the pages in section 4, except `CLAUDE.md` and `docs/STATE.md`, which are the supervisor's. **Window:** no. **Size:** medium.
- **Must not decide:** whether the ride and the isle are in level one. Write the ride as "being built" and the isle as "with Desmic".

**For the supervisor, not a worker:** look at Render's last deploy. Its auto-deploy still reads as on, and every landing is now pushed.

## 3. The owner's to decide

Six of the seven first listed here were answered by Desmic on 23 December (`docs/DECISIONS-20261210.md`, the entries of that day); each line now says what he said. Still his: the wording of Zip's sky line and the place of the help link.

- **His bare isle:** answered by Desmic on 23 December, on a call, in his words as relayed to the supervisor: "I think we could showcase that as well. I need to look at it. While playing, so to make up my mind about it, but I think we could keep that in so that me and other testers, if they come along, can test it." So a small taste of it after the ride is built and stays in for testers; he makes up his mind when he has played it. (GT2 writes it as what will be built.)
- **After the name comes up:** answered on the same call: "I think free play would be good." Credits, then free play in the city with the words back.
- **How far Zip may know the player is there:** answered on the same call: "I think we agreed on looks and gestures, right?" Looks and gestures only (ZP1 builds these); no word about the player.
- **Words of self-harm:** decided by Desmic on 23 December (none of the three choices first offered here): Zip answers in the scene with the sky, thoughts as clouds in it; no helpline number is shown in the scene; a help link stays one tap away, outside the scene. Still his, before any of it ships: the exact wording of Zip's line, and where the link sits. Until then such words make nothing and Zip is silent. (`docs/DECISIONS-20261210.md`, 23 December.)
- **The order of work** (typed, 23 December): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later". The packages of section 2 are taken in that order, and small look and wording questions are kept on a list, not put to him.
- **Looks chosen from stills** (typed, 23 December): "Look decisions: Zip: v5; Mira: calm; Gate: painted; Loved things: later; Boat: rework; The spoken house: later; Name on the title: later." (`docs/DECISIONS-20261210.md`, the entry on the four looks.)
- **On foot:** answered on the same call: "I think jump and glide is a good mechanic." Jump and glide are built (JG1); the packages with places a jump could clear (RD1, PB1, HN1, WL2) say what it does to them.
- **Credits:** answered on the same call: "yeah, Desmic as the creator, the Claude as the agent. Claude and GPT as the agents who have made this possible. I think that would be nice." His joke stays as the first line.
- **Publishing:** answered on the same call: "It should be held until I say so. I think we need to held our game to certain quality, then go public." Nothing is published without his word. Render's auto-deploy reads as on but has deployed nothing since 7 November (looked at read-only on 23 December), so no push of that day is public.

## 4. Documents to mend

**START-HERE.md**
- `docs/START-HERE.md:10` and `:37-38`: drop the VISION pages as authority and list them as historical. "The plan is docs/THE-WHOLE-GAME.md; what makes the first level whole is docs/FIRST-LEVEL-BUILD.md; the play is docs/PLAY-FIRST.md (20 December sections)."
- `docs/START-HERE.md:26`: "You are the human beside Zip, a new mind in a floating city of the year 4000 where spoken words come true. Your words reach him; you move with him; he learns people from you."
- `docs/START-HERE.md:29`: not "the rule for every line". "A sensibility for every line; nothing in it is a rule."
- `docs/START-HERE.md:84-85` and `:188-190`: "The first level always runs with hud=world; play-local.cmd sets it."
- `docs/START-HERE.md:102-103`, `:220-227`, `:233-234`: "Work happens in the one checkout on the PC. Many workers at once: each brief names the files it owns, every changed line is marked `(task ID)`, each worker builds into one fixed copy under `_scratch_review/<task>/`, two windows may look at once, memory is the ceiling. The shared rules are docs/briefs/SWARM-20261223.md." Move the cloud and tarball steps under Historical.
- `docs/START-HERE.md:116-128`: add a block "The first level" with `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/city/play.ts`, `src/city/{trap,pieces,inward,seal,court}-place.ts`, `src/film/`, `src/court-scene.ts`, `src/dream/`, `qa/`. Move `story.ts` and the isles under "The old game". (Update again after SP1.)
- `docs/START-HERE.md:157-162`: replace the `beat=` list with the level's own starts, `run=warden` and `run=gate`.
- `docs/START-HERE.md:226`: "Look at the frames yourself and watch the changed scene on the RTX. The flow test waits until the first level is whole."
- `docs/START-HERE.md:236`: "Delete only with Desmic's word, naming what and how much; never through a folder that links to node_modules or public. Keep one build copy per task."
- `docs/START-HERE.md:239-240`: "The supervisor pushes each reviewed landing to `main` and `dev` (Desmic, 23 Dec). Workers never commit or push. Publishing (the hosted demo, the artifact) still waits for his word."

**WORKFLOWS.md**
- `docs/WORKFLOWS.md:3`: the date it was last checked.
- `docs/WORKFLOWS.md:18-31`, `:38-42`, `:125-144`, `:300`: the same one-checkout words as above; cloud steps under Historical.
- `docs/WORKFLOWS.md:20`, `:144`, `:262`, `:295`: the same push words as above.
- `docs/WORKFLOWS.md:84`: take lanterns off the discard list, or say "the old game's trail of lanterns".

**The rest**
- `CLAUDE.md`: its reading list ends with VISION-2.1. It should end with THE-WHOLE-GAME and FIRST-LEVEL-BUILD. This page instructs every session, so the supervisor shows Desmic before changing it.
- `docs/STATE.md:1-3`: "Now (23 December 2026)", ten lines or fewer: what the level is today, who is on what, what waits for Desmic, how work lands. Older entries under "Earlier", newest first.
- `docs/STATE.md:26`: after "Nothing of the arranging game, the wheel or the trap closing is built yet", add "built since (22 Dec)".
- `docs/briefs/TEMPLATE.md:20-22`: replace the 18-of-18 check and the flow test with "Compile, build, start the game, watch the changed scene. The suites are not run until the first level is whole."
- `docs/briefs/ENVIRONMENT.md:10`: "Two windows may look at once; one alone for anything timed (22 Dec)."
- `AGENTS.md:68`, `:70`, `:110`, `:135`: take away "Latest", "read first" and "read this first"; head them "Historical", with their dates.
- `AGENTS.md:98`, `:106-107`, `:218`: mark "Not until the first level is whole (20 Dec)".
- `AGENTS.md:154`: mark the lantern progression as replaced. `AGENTS.md:160`: "Which of the old AI jokes survive is open for Desmic since 20 Dec."
- `AGENTS.md:192-193`: "The player moves Zip directly, and is the human beside him, not Zip (Desmic, 21 Dec)."
- `docs/skills/bellweather-look.md:35` and `:96`: "Zip: one whole pearl body with a real face, patterns of light that change with each feeling, a ring of light in his chest, a scarf that answers wind and movement (THE-STORY section 3). He takes the scene's light; no fixed colour." The supervisor should check this against ZN1's dark plates and ZM1's body first.
- `docs/skills/bellweather-look.md:95`: "a pursuit he or she is absorbed in", not "a job loop". `:150`: point to Painting 34 and the current stills in `quality/`.
- `docs/WORLD-BIBLE.md:10`, `docs/THE-STORY.md:274`: "Mira's trail is her pages, not lanterns. Otherwise there is no rule about lamps: use judgement about what belongs in the year 4000 (Desmic, 21 Dec)."
- `docs/WORLD-BIBLE.md:21`: Zip's and the Warden's designs are not "unchanged". `:30-31`: "THE-STORY wins over this page."
- `docs/WORLD-BIBLE.md:447-486` and `:525-532`: rewrite from THE-STORY section 3 and sheets 43-49 and 53. `:472`: "a child ties his scarf".
- `docs/WORLD-BIBLE.md:769-774`, decisions 9 and 10: "replaced 19-20 Dec".
- `docs/FIRST-LEVEL-BUILD.md:13`, `:21-23`, `:41-44`, `:51`: replace the status columns with today's truth: built (and the file), being mended (task), not built. Say plainly where the ride and the isle stand.
- `docs/THE-WHOLE-GAME.md:369-375`: "Built (22 Dec): the shell closes; pieces from things; the row on the ring; his speech returns at the seal. Being mended: TS4, PL1." `:477`: "World 1 runs from film to lab; it is being finished now."
- `docs/PROJECT-MAP.md:41-42`: "`play-local.cmd`: the first level, film to lab; `play-local.cmd old` opens the frozen court."
- `docs/PROJECT-MAP.md:3`, `:17`, `:23`, `:25-31`: cite THE-STORY for why; replace the journey table with the run in FIRST-LEVEL-BUILD section 1; give the present ending ("He's still learning..." / "Don't tell him.").
- `docs/THE-STORY.md:7`: "The level's words follow this page since 22 December."
- `docs/THE-STORY.md:207`, `:215-216`: "The run is docs/FIRST-LEVEL-BUILD.md section 1", with the rows renamed: the first word, the loss, the gap, the dark way, the door, the pool, the seal, the Gate, the lab. `:219-222`: drop the pointer to the superseded proposal.
- `docs/THE-STORY.md:257` and `docs/PLAY-FIRST.md:5`: "The test (play) and the case (film) are two things in one visit; the duel comes first and proves nothing about the case."
- `docs/PLAY-FIRST.md:3`: "The 20 December sections are built (PF2, PF3, WO1, WH1); the first twelve minutes table is replaced."
- `docs/OPENING-STORYBOARD.md:3-4`: "Built as the opening film (FL1, FL2, HA1); this page is the intent."
- `docs/FLOATING-CITY.md:5`: "Historical: describes the level before 20 December."
- `docs/RESPECT-THE-PLAYER.md:3`: not "Owner of the rule". Beside its table: "Which of these were used is in experiments/bellweather-arcade/TASK-RP1-NOTES.md."
- `docs/IN-WORLD-INTERFACE.md:7-8`: "The first level always runs with hud=world; play-local.cmd sets it."
- `README.md:8`, `:48`, `:104`: mark each "Historical". At the top, name *Bellweather: The First Words* and say how to play it.
- `experiments/bellweather-arcade/README.md`: replace the old pitch ("that teaches how language models work") and the "to end of Stop 2" command with what the game is now and how to start it.
- `render.yaml`: say that the site is parked on the 7 November build by Desmic's word, and that the hosted page opens the old game until PH1 mends it.

## 5. Left for later worlds

- The whole of his isle, and making that lasts between worlds (level one gets at most a taste).
- Signs and sketches as pieces of their own.
- Doings as powers: follow, carry, ring.
- The ribbon as a limit that bites: threads snapping, things crumbling.
- A duel in which made things and gathered pieces fight.
- Full contests with ranks between towns.
- Materials as a deep system beyond the bridge.
- More kinds of hanging isle and hall on the skyline.
- Jump, climb, glide and swim as a full way of moving, unless Desmic wants them sooner.
- Clearing the old game out of the build, once it has been measured.