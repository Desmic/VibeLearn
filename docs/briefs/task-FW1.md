# Task FW1: the first minute explains itself

Written 26 December 2026 by the supervisor. It comes out of a design round of the same morning (three proposals, two judges; the record is `docs/briefs/task-FW1-design-round.md`). Paths are from `experiments/bellweather-arcade/` unless they start with `docs/` or `_scratch_review/`. The shared rules are in `docs/briefs/SWARM-20261223.md`, and are not repeated here. How to build, start and look: `docs/briefs/ENVIRONMENT.md`, its 20 December block only.

Read first: `docs/STORY-AND-WORLD.md` (Zip, the human beside him, Mira), `docs/DIRECTING.md`, `docs/RESPECT-THE-PLAYER.md`, `TASK-ST1-NOTES.md` (its 26 December parts, on the lens at the start), then the files named under "Files".

## Why

Desmic:

- "ideally our game should make it clear on how to play along with tutorials and hints, if those are not there then it may struggle" (25 Dec)
- "all things should feel as part of the game where you never leave immersion, also text cards read as card you would see on a website and not in game" (12 Dec)
- The player is "a supporting character in their own right. A human side to Zip's so that it can learn the ways of humanity" (21 Dec)
- "some dialogues are patronizing, think of art and think of poets, think of great movie, think of a great game" (22 Dec)

Three outside testers, each new to the game:

- **Astra**, from stills: "Neither image tells me a specific first objective, whom to approach, how to submit a word, or what counts as success." And: "“say anything…” gives me unlimited scope before giving me one understandable purpose."
- **Gemini**, watching a recording: "there is no obvious objective line or waypoint telling you where to go first", and "I wasn't sure who was speaking or what my task was." Playing (run 59), it ended "heading back into the plaza to figure out what I missed."
- **Skydive**, playing: it walked at once after the W A S D sign. The words made sense only "after a short experiment". "When I hit the mic, Chrome's permission prompt overlaid the scene and looked like browser UI."

All who made a word liked that moment best. What is missing is a reason to say one.

## Where things stand

Read in the code on 26 December; not run for this brief.

- About 3.7 s after the film the game opens Zip's line by itself, with five words round him (`start()` in `src/first-run.ts`). Nobody has asked for anything. The open line has the keyboard, so the first sign shows arrows, not W A S D.
- `learn()` in `src/hand-signs.ts` counts both `say` and `send` as learned at the first word sent. The game opened that first line itself, so **nobody is ever shown how to open the line for a second word.**
- The best reason to speak is already written: the child's "Can you do a dragon? Not a nice one.", with an answer for nearly anything. It waits for 26 s or two things made, behind the baker, the gardener and others.
- The child who ties Zip's scarf in the film (seed 207) leaves with the film's crowd. A child in other colours (seed 115) stands by the rider.
- Zip already turns his head when a letter is typed (`NOTICE_HEARS`, `src/city/zip-notices.ts`). At 844x390 he is so small that nobody sees it.

## The idea

The child who tied his scarf wants a dragon, and not a nice one. Zip has nothing. He looks over his shoulder at you.

## What the first two minutes will be

Seconds are a guide. The player may walk, turn the view or open the line at any moment; nothing is locked.

1. **0 to 4 s. Him, and the child.** The lens settles behind Zip as now. The child is still beside him, one hand just leaving the scarf. No line, no floating words, no signs.
2. **4 to 8 s. The child runs.** Over the stream, along the red paint, to open paving a few metres ahead. The child turns, looks back and waves with both arms. Zip gives a small pleased wave of his own. If the player has not moved about a second later, the sign comes.
   - *Keys:* W A S D in light beside him. The line is shut, so those keys simply walk.
   - *Thumb:* the painted thumb pushes the stick. The child is up the picture, the way it pushes.
3. **8 to 14 s. The request.** As he comes near, the child steps out, hands open: "Can you do a dragon? Not a nice one." Clear floor lies between them. Nobody else in the court is talking.
4. **14 to 17 s. Zip looks at you.** He opens his mouth. Nothing comes. He shows the child his empty hands, still rather pleased with himself, then turns and looks over his shoulder into the lens. The child follows his eyes to you. The ring on his chest breathes, and his line opens: "say anything…".
5. **17 to 25 s. The first word.** At the first letter, or the first word touched, his head tips and his patterns stir: he hears you.
   - *Keys:* type anything. Enter is drawn by the word half a second after it stands there. Three words to take rise only after 3.5 s untouched.
   - *Thumb:* the three words are there at once, larger than today. Tap one, or the keyboard mark for any other word. Then a finger shows the tap on his glowing chest.
6. **25 to 35 s. The answer.** The word leaves his chest and the thing stands on the floor by the child, who judges it. A dragon: "…He’s nice." A lamp: "That’s only his breath." A house: "Is he in?" Whatever it is, it is some part of a dragon.
7. **35 to 60 s. The second word is the player's own idea.** His line has closed. If they have not opened it, the sign for opening it comes: Enter, or a finger on his chest. A tiny dragon: "Oh, he’s HORRIBLE." A scary one: "…Put him back."
8. **Later, once. "Don’t turn round."** The child stops dead and looks past him, up. Wind comes from behind the lens. The old woman nods at the same place. A moment later the sign for turning the view comes, if it is still needed. This is the reason to look round.
9. **Then the court wakes:** the watering can, the bed that opens in one wave, the roses. Mira comes with "I'm Mira. Don't think. Finish it." By then the player knows what a line is and how to send it.

## What to build, in this order

Finish each part and see it running before the next. **Parts 1 to 4 are the task.** Part 5 is the calm round it. Part 6 is the look. Part 7 only if the day has room.

### 1. The line waits, and the sign for opening it comes back

- On a fresh start the line does not open on the timer. Enter or a tap on his chest opens it from the first second, as ever.
- `say` counts as learned only when the **player** opened the line: key, tap or pad. A line the game or Mira opened does not count. `send` stays as it is.
- Seen alone, this part already gives: W A S D that walk, then the sign that opens the line.

### 2. The child runs, asks, and comes to him if he does not come

- **One child.** Give the court's child (115) the colours and size of the film's (207) in `src/people/town-people.ts`. Leave 207 alone: the scarf shot is fitted to it.
- **The hand-over.** The film's child goes and the court's child appears in the same frame, same place ([-.2, 6.15]), same way round. A start with the film skipped begins the same way. If this costs more than a quarter of your day, let the court's child run up to him from the rider's side instead, and say so.
- **The run.** Over the stepping stones and along the red paint, which then leads to somebody instead of to the closed arch. The stopping place is yours to find by eye: at most 5 m from the start, clear of the baker ([1.35, 2.75]), the rider and the old woman, with floor beside it for the thing. Begin looking near [.4, 1.8]. Check every point against `walkable()`.
- **The place holds.** The child stays there until the request is over, then runs home. Today a borrowed person walks back when their act ends (`release` and `home` in `src/city/town-life.ts`).
- **The request** is the existing line, word for word, opened by this scene when he is within about 3 m. It must not wait for the town's 11 s gap.
- **The request must be read.** It has no recording yet, and Astra saw it lost behind the bells and between people. It hangs clear over the child's head, whole, at both sizes, with nothing in front and no other line in the air. It stays at least 5 s, or until a word stands on his line.
- **If the player says nothing for a long while,** the child does not repeat the line. They show it: arms out for wings, a silent roar, from the clips that exist.
- **If he has not come by about 16 s,** the child comes to him the next time he stands still, and asks there. This covers both the player who has not found the stick and the one who walked off. The child never trails a walking player. If no request has been possible by 60 s, let it go and let the town run as today.
- **The line opens** after the request, once he has stood still .4 s, and never while a walking key or the stick is held.
- The request does not lapse while nothing has been made (today every want is dropped after 40 s).
- If the player says something before being asked, it is made and the child answers it. The request is not then spoken over it.

### 3. The answer is seen, and it leads to a second word

- The first making has its own shot (`MAKING` in `src/city/play.ts`, up to 5.8 s). The child's verdict must fall inside a picture that shows the child, the thing and the words. Either the shot ends on the child, or the verdict waits for the shot to let go. Look at a dragon, a lamp and a house at both sizes.
- When the verdict has gone and the line is shut, the sign for opening it may come.
- **The ride must not take the scene away.** Skydive said "dragon", pressed E and left the court for good. The offer to ride that first thing should wait until the verdict has been heard and the player has had some 8 s to answer it. That is decided in `src/city/play-rides.ts` (the `free` test handed to `ride-place.ts`), which is **not yours**. Expose whether a thing is still being judged, write the exact one-line change in your notes under "For the owner of play-rides.ts", and say it at the top of your report.

### 4. Zip has nothing, and looks at you

- Wordless, about two seconds: mouth open, empty hands, over the shoulder into the lens. It should be a little funny. He is at ease, not ashamed. `first-words-zip-notices.ts` already has a turn made of beats that ends in a shrug with his eyes on the player; begin there.
- The child looks from him to the lens as he does it.
- **The lens comes in for it.** At 844x390 his face is a few pixels, and this look is how the player learns who they are. One eased move, low over his shoulder, his face turned to us and the child beyond. A step or a drag gives the view back at once, with no jump: `TASK-ST1-NOTES.md`, 26 December, C2, says how that went wrong before. **Do not cut this move to save time.** Make it simpler if you must.
- From then until the first letter, the ring on his chest breathes and he glances at the player now and then: `wait()` in `src/hand-signs.ts`, today only under Mira's last line.
- Make sure the turn of his head at the first letter can be seen in the picture that is up at that moment.

### 5. One thing at a time

- **Words to take, first line only:** three, of the town's plain nouns: dragon, star, bridge. None is lit above the others. Never "tiny", "big" or "scary": those are the player's to find. On a phone, larger than today (`FAN.least` .056 toward .07) and off his body and the stick. On keys, held back 3.5 s (`holdFan` exists). From the second line on, today's row.
- **The microphone mark** stays off the line until one word has been sent. Holding Tab still listens.
- **"say anything…"** is dim over the patterned paving at 1920x1080. Give it a brighter stroke or a quieter ground, in paint, not a box.
- **Signs:** one at a time, each with its reason on screen. `move` after the child has looked back; the painted thumb (`src/hud-world.ts`) with it, in place of its own 2.5 s. `send` after .5 s on the first line. `take` no longer waits for `look`. `say`, `jump`, `glide` and `talk` not before the first word has been made.
- **The town** starts nothing of its own, and no stroller greets him, until the first word has been answered or 60 s have gone. Then the can, the usual, the bed and the roses, spaced out.
- **One exception, the baker.** If it fits, "Bread!" and her loaf happen as the child runs by her: a person says a word and the thing is there. It must be over before the child speaks. If it delays or crowds the request, leave it for later.
- **Mira** does not leave the rail until about 40 s after his first making, unless he says her name; her latest moment moves from 110 to 150 s. Her rule for a player who has gone quiet stays.
- **The tiny letters drifting in the air** wait until the first word is sent, if that can be done without `src/main.ts`. If not, report it.

### 6. "Don’t turn round."

- The line and the old woman's nod exist (`dragon-whole` in `src/worlds/first-words-town.ts`). Add wind from behind the lens (his scarf, leaves and petals stream into the picture), and 1.5 s later the sign for turning the view, if it has not been learned.
- It comes at the third part of a dragon, as written. It also comes once for a player who has made at least two things, has never turned the view, and has truly paused: the line shut or empty and nothing done for 10 s. **Never on a timer over somebody typing or still trying.**
- If the request was already met ("HORRIBLE", "Put him back"), there is no whisper. The turning sign then comes once, quietly, after about 60 s.
- Seen without part 7, the joke stands as written: nothing is there but the lake and, by the data, the far tower. Go and look at what the player sees when they turn.

### 7. Only if there is time: something is there

- A great dragon over the water behind him. It hangs, beats its wings once as it comes into the picture, then flies off along the wall of water until it is small. Eight seconds at most.
- Make it through the play's `hers()` door, as Mira's things are, so it is not counted as the player's and offers no ride.
- The model is small and may look coarse at that size. Keep it far, moving and against the light. If it is not beautiful, leave it out and send me the still.
- No line over it. "Oh, he’s HORRIBLE." belongs to the player who earned it.

## New lines

**None.** Do not reword any line. The child's lines have no recording yet and show as lettering. For the next voice session, in this order: "Can you do a dragon? Not a nice one.", "…He’s nice.", "Oh, he’s HORRIBLE.", "Don’t turn round.", "…Put him back.", "That’s only his breath."

## Does it belong

Apply the test of `docs/YEAR-4000.md` to everybody in the scene: nobody here is poor, frail or in need; the elder who nods is hale.

The child asks because a dragon would be wonderful and a nice one is no use to anybody. Nobody here needs help. Nothing is marked as done, counted or thanked. If any moment feels like an errand, change the moment.

## Files

**Yours for this task:**

- New: `src/run/first-ask.ts` (the scene) and `src/worlds/first-words-first-ask.ts` (its places and times).
- `src/first-run.ts`
- `src/hand-signs.ts`, `src/worlds/first-words-hand-signs.ts`
- `src/city/town-life.ts`, `src/kit/who-answers.ts`, `src/worlds/first-words-town.ts`
- `src/people/town-people.ts` (the line for 115 only), `src/film/cast.ts` (the hand-over only)
- `src/city/zip-notices.ts`, `src/worlds/first-words-zip-notices.ts`
- `src/city/play-guesses.ts`, `src/worlds/first-words-play-guesses.ts`
- `src/dream/dream.ts`, `src/kit/say-line.ts`, `src/kit/dream-air.ts`
- `src/hud-world.ts` (the thumb, and the place of the child's line)
- `src/run/morning-clock.ts`, `src/run/morning.ts`, `src/worlds/first-words-morning-clock.ts`, `src/worlds/first-words-run-morning.ts`
- `src/city/play.ts`: only the lines of the first making's shot and the crowd's leaving.

**Stay out of.** Another builder may be in them. A need there is reported, not edited:

- `src/main.ts`, `src/city/leap-place.ts`, `src/city/play-rides.ts`, `src/city/ride-place.ts`
- The score and sound files: `src/sfx.ts`, `src/kit/score.ts`, `src/kit/soundscape.ts`, `src/kit/instruments.ts`, `src/city/living-sounds.ts`, `src/worlds/first-words-score.ts`, `src/worlds/first-words-sound.ts`. You may call a sound that exists. List what you would want: running feet on stone and water, a breath of laughter, the ring as he looks round, the court falling quieter at the request, the wind behind.
- `src/city/mira-welcome.ts`, `src/city/play-making.ts`, `src/run/resume.ts`, `src/kit/air-letters.ts`: they hold changes that are not landed yet.

Mark every changed line `(task FW1)`. Keep each file's line endings. Kit code names no child and no dragon. Tell a later start (`run=warden`, `run=gate`) and a saved game to skip all of this.

## The old opening stays reachable

Keep today's opening behind one switch on the address, `ask=0`, as the game's other A/B switches do (`docs/START-HERE.md`, section 5): with it, the line opens by itself, the town and Mira keep today's times and the child is not staged. Desmic will compare the two.

## What must not change

- **Any word may be said, at any time.** The guard and the town's silences after grave words stay as they are.
- Mira, her minute, her page, the chase, and her last line that hangs.
- The world's turns for an idle player, after a minute under that line.
- The Warden comes only through the player's own making.
- The title and its glitch; the film.
- The first view's composition, the lens's arc after the film, the first making's delight.
- No card, list, counter, arrow over a head or marked goal.

## Not in this task

- The long wait of particles after the film (Skydive: "about 23 seconds"). It may cost more players than anything here. It needs a timed run with the card to itself, and the supervisor has it.
- The flowered arch, how to get off a ride, the crowd's looks, the title. Others have done these or hold them.
- Who tells the player Zip's name. That is a story question; nobody says it here.

## Look at it, and bring back

`node node_modules/typescript/bin/tsc --noEmit` clean; one build in `_scratch_review/fw1/game-a`; the game starts. Then on the RTX in a look slot, **muted, at 1920x1080 and at 844x390** (touch at the small size), with `tools/probes/st1-open.mjs` as a pattern.

**Take the "before" from today's build first**, with the same script and the same spots. Stills, before and after, as JPEG sheets in `quality/fw1/`:

1. One second after control.
2. The child looking back, with the move sign.
3. The request, whole and readable.
4. Zip's look into the lens.
5. The open line, with and without the words to take.
6. The verdict on a dragon, a lamp and a house.
7. The sign for opening the line again.
8. "Don’t turn round.", and what is seen on turning.

Add one strip of the hand-over from film to play at about ten frames a second: one child, no pop. `quality/st1/rows-1226-b/` has today's first second (`r36-s-01`, `r34-s-01`) for comparison.

**Runs that must each reach Mira with nothing stuck and the view the player's own:**

- hands off for two minutes;
- a word typed in the first second;
- a walk the wrong way, to the arch;
- "scary dragon" as the first word;
- a word the town is silent at;
- the view never turned;
- "Mira" said while the child is asking;
- the film skipped.

Never more than one sign and one voice at once in the first 40 s. Log when each line and sign starts, and give the log. These are the game's own times, not a speed measurement.

**The test of the work.** The supervisor will show the first 40 s to somebody who has never seen the game and has been told nothing. They should be able to say, without help:

- who they were with, and that he turned to **them**;
- what the child wanted;
- how to walk, how to say a word, and how to send it;
- what they would say next, and it is not "dragon" again.

It has worked if they tell the story of a child who wanted a horrible dragon. If they tell us which keys were shown, the signs are still doing the scene's work. In play, the one number that matters is whether they open the line **themselves** for a second word before Mira comes.

**Your report:** what changed for the player; which parts are done; the first three stills to look at (full paths); the lines wanted in files that are not yours; the sounds wanted; what you did not see (a real phone, a person's thumb, sound, Medium and Low). Notes in `TASK-FW1-NOTES.md`, with the model you run as.

If something here cannot be done as written, or a limit stands in the way, **stop and report. Do not work around it.** Put changes you would make, ideas and doubts under "Proposed changes". The order, the seconds and the metres are mine and may be wrong: if the moment is better another way, say so with the still that shows it.