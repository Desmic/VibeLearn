# Task FW1: the design round behind the brief

26 December 2026. Three designers (Opus) each proposed how the first two minutes of play could explain themselves in the world; two judges scored them against Desmic's words; one writer made `docs/briefs/task-FW1.md` from the result (workflow `design-first-minute`, run `wf_23b86d44-720`). All of it was designed from the code, the design pages and three outside testers' reports; nothing was run. Kept so that the roads not taken can be found again.

## Proposal: Don't Turn Round

The child who tied Zip's scarf in the film is still beside him when the player gets control. She runs off, stops and looks back, so the player walks because someone wants him to come. When he reaches her she asks for a dragon, and "Not a nice one." Zip cannot answer. He looks over his shoulder, straight into the lens, at the player. That look says who the player is, and it is when his line opens for the first time. Any word may be said, and she has an answer for every kind of thing. Then she stares past them both and whispers "Don't turn round." The player drags the view round, and her dragon is hanging over the lake behind them.

It is one small scene with one partner and one want. Walking, saying and looking each come up because the scene needs them. Every line in it is already written in the town's data.

**What it changes:** `experiments/bellweather-arcade/src/run/first-ask.ts (new)` (large); `experiments/bellweather-arcade/src/worlds/first-words-first-ask.ts (new)` (small); `experiments/bellweather-arcade/src/first-run.ts` (small); `experiments/bellweather-arcade/src/worlds/first-words-film.ts` (small); `experiments/bellweather-arcade/src/city/town-life.ts` (medium); `experiments/bellweather-arcade/src/worlds/first-words-town.ts` (small); `experiments/bellweather-arcade/src/kit/who-answers.ts` (small); `experiments/bellweather-arcade/src/hand-signs.ts and src/worlds/first-words-hand-signs.ts` (small); `experiments/bellweather-arcade/src/hud-world.ts` (small); `experiments/bellweather-arcade/src/dream/dream.ts` (small); `experiments/bellweather-arcade/src/worlds/first-words-morning-clock.ts and src/run/morning-clock.ts` (small); `The drifting letters in the air (owner file to be found; not traced for this design)` (small)

**New lines:** none

**Its own risks:** - **The lines are silent for now.** I found no clip for the child's lines in public/voice/lines.json. "Don't turn round." will read well but wants a voice more than any other line here; it, the ask, "…He's nice." and "Oh, he's HORRIBLE." should be recorded first.
- **It changes a joke.** In the data, nothing stands behind him when she whispers. Here something does. It follows from the page that says the world answers what townspeople mean, which is marked as proposed, so Desmic may overrule it. If he does, the same beat works with only the gust and the empty lake, but it is a smaller reward.
- **The dragon's looks.** The model is about 1.75 m and may look coarse at several times that size. Keep it over the water, moving, against the light, and gone in about 8 s. If it fails by eye, use less scale and more distance.
- **Its place.** I have not seen what lies beyond the south and east rails in the running game. The builder should stand there first.
- **Handing the child over** between film, routine, court acting and town life is the likeliest source of bugs: a pop, two children, or one frozen. Build that part first. If it costs more than half the day, start her at [2.48, 4.34] looking at him, and let her come out to meet him.
- **The two-shot** must not fight the player. If it is not right by the evening, ship without it; the ask works from the ordinary view.
- **Zip's name** is never said here. No existing line gives it, and who named him is a story question, so I left it alone.
- **A day is tight.** Cut in this order: two-shot, the overhead pass for those who never turn (let it simply fly off), the old woman's nod.

## Proposal: She gave him the scarf; now she wants a dragon

The game already has a character who can teach all of this: the child who ties Zip's scarf in the last shot of the film. Today she vanishes at the cut. A child in other colours then stands across the stream with the rider and asks for a dragon only at 26 s, or after two makings.

I make them one child and put her request first.
- She runs from Zip's side over the stream, turns, waves and calls him by name. That is the reason to MOVE.
- When he reaches her she asks "Can you do a dragon? Not a nice one." That is the reason to SAY something. She already has an answer for almost anything, so any word still works.
- Only then does Zip's line open. He looks round at whoever is behind the picture: "…Can we?" That tells the player who he is with and who they are to him.

Everything else that speaks or blinks in the first half minute waits its turn.

The testers' confusions, and what removes each:
- Astra: "Neither image tells me a specific first objective, whom to approach, how to submit a word, or what counts as success." → One child, one wave, one request, and her verdict on what he makes.
- Astra: "“say anything…” gives me unlimited scope before giving me one understandable purpose." → The line still says "say anything…", but it opens as the answer to a request.
- Astra: "I would wonder whether the arrows are clickable controls or keyboard instructions." → With the line shut at the start, the sign shows W A S D and those keys simply walk.
- Astra, on the thumb: "I would not know whether to drag the world, tap the ground, or tap a word." → One thing at a time: the thumb on the stick, then the words, then his chest.
- Gemini: "there is no obvious objective line or waypoint telling you where to go first", and "I wasn't sure who was speaking or what my task was." → The first voice belongs to the person who is running and waving. The passer-by, the baker and the gardener wait.
- Gemini: "I cannot tell what player input caused the phrase to expand and conjure." → The player's word leaves the ring on his chest after he has looked at them, and the thing lands beside the child who asked.
- Blind run 59: "heading back into the plaza to figure out what I missed." → Someone in the court wants something from the first second.
- Skydive clicked only after "a short experiment", and met the browser's microphone prompt over the scene. → The microphone mark stays off the first line only.

**What it changes:** `experiments/bellweather-arcade/src/people/town-people.ts` (small); `experiments/bellweather-arcade/src/worlds/first-words-town.ts` (small); `experiments/bellweather-arcade/src/city/town-life.ts` (small); `experiments/bellweather-arcade/src/kit/who-answers.ts` (small); `experiments/bellweather-arcade/src/first-run.ts` (medium); `experiments/bellweather-arcade/src/worlds/first-words-run-morning.ts` (small); `experiments/bellweather-arcade/src/hand-signs.ts` (small); `experiments/bellweather-arcade/src/worlds/first-words-hand-signs.ts` (small); `experiments/bellweather-arcade/src/hud-world.ts` (small); `experiments/bellweather-arcade/src/city/play-guesses.ts` (small); `experiments/bellweather-arcade/src/dream/dream.ts` (small)

**New lines:** The child (Kid): "Zip! Over here!"; Zip: "…Can we?"

**Its own risks:** - **The child is small on a phone.** She is about 1.1 m tall, among adults. Her run starts right beside Zip so the eye is already on her, but check at 844x390 that the woman and the rider do not hide her wave. If they do, stop her 1 m nearer the stream.
- **The handover from the film's child to the court's child could jump.** They change at the cut into play. The builder must see that moment on the RTX, and also the start after a skipped film.
- **Her path crosses the stream.** Her run is a straight glide between points, not a path-find, so look at her feet on the stones and water.
- **Her request is not recorded.** Neither the old line nor the two new ones has a voice, so the opening leans on lettering and acting until the next voice pass. These three should go first in it.
- **Offering dragon beside a request for a dragon is close to picking the answer.** I accept that for the first word: it proves the loop. The puzzle is the second word, because a plain dragon is "nice".
- **A big dragon in the court at 25 s** may crowd the picture before Mira. Her scene already moves his things aside.
- **"…Can we?" could read as a prompt.** If it feels like one, cut the line and keep the look.
- **Timing conflicts.** The town's quiet, the 11 s gap and the first-making shot all hold back speech. The builder should log when each line starts in the first 40 s.

## Proposal: Not a nice one: the child who tied your scarf wants a dragon

The first need in the game is a child's, and it is already written: "Can you do a dragon? Not a nice one." The child who has just tied Zip's scarf runs off across the stones. You follow, because that is the one person you know here. On the way the baker says "Bread!" and a loaf is there, so the rule of the world is seen before it is needed. The child stops on the open paving and asks. Zip looks at the child, then over his shoulder at you: he has the voice, you have the words. Only then does his line open.

Any word is answered. Every reply in the child's want is already some part of a dragon: a lamp is "only his breath", a house is "Is he in?". A plain dragon gets "…He's nice.", the worst word the child has. So the second word is the player's own idea, and that is where they feel clever.

A voice from outside the picture then gives a reason to look round, the rider's kite is the second need, and Mira is the third.

The order is walk, see it done, say, say it better, look round. Each has one reason, and the sign for the hand comes only when the reason is on screen. No card, no list, no counter, one new spoken line.

**What it changes:** `experiments/bellweather-arcade/src/worlds/first-words-run-morning.ts` (small); `experiments/bellweather-arcade/src/first-run.ts` (medium); `experiments/bellweather-arcade/src/city/town-life.ts` (medium); `experiments/bellweather-arcade/src/kit/who-answers.ts` (small); `experiments/bellweather-arcade/src/worlds/first-words-town.ts` (small); `experiments/bellweather-arcade/src/people/town-people.ts` (small); `experiments/bellweather-arcade/src/film/cast.ts` (small); `experiments/bellweather-arcade/src/hand-signs.ts` (medium); `experiments/bellweather-arcade/src/worlds/first-words-hand-signs.ts` (small); `experiments/bellweather-arcade/src/hud-world.ts` (small); `experiments/bellweather-arcade/src/city/play-guesses.ts` (small); `experiments/bellweather-arcade/src/dream/dream.ts` (small); `experiments/bellweather-arcade/src/run/morning-clock.ts and src/worlds/first-words-morning-clock.ts` (small)

**New lines:** Kid (the court's child): "Come on, Zip."

**Its own risks:** - **It could read as an errand.** The child never says go or say, and nothing is marked done. If a tester calls it a quest, cut the return to him at 20 s first.
- **The offered word may crowd out the player's own.** Most will take dragon first. That is why a plain dragon disappoints and the second word is theirs. If second words are all "big" and "tiny", offer dragon alone.
- **Two children at the hand-over.** If the swap shows, start the court's child a step away, already turning to run.
- **The run crosses people.** The stone crossing, the baker and the woman in red are all near the way. Walk it at both sizes, and move the stopping place rather than the people.
- **The voice behind him depends on where he stands.** At about [1, 2], friendA should be out of the picture by the sums; I have not seen it. Choose the speaker by who is out of the frame at that moment.
- **Several systems speak at once here.** Town, passers-by, signs and Zip's own remarks share the air. The lead must hold the others back or the calm is lost.
- **A day is tight.** If time runs short, build in this order: line shut at the start, the child's run and request, signs tied to their reasons, three words, then the voice behind him. The first three are most of the gain.

## A judge

**Winner:** Don't Turn Round. It is the one Desmic would remember and retell: a child's dare, a mind with no answer turning to you, and a dragon hanging over the lake behind you. Build it on the third proposal's cheaper, data-first skeleton, and make the great dragon the last piece of the day, not the first.

- **Don't Turn Round**, 58 of 70. Flaws: None of the four kinds. Real weaknesses: - It is the biggest build: a new scene routine, a two-shot, an animated giant dragon, and a child handed over between film and town. The full version is over a day. - The great dragon comes at 32 to 45 s, 'after her second answer, or about 14 s after her first'. The timed branch can interrupt a player who is composing a better dragon. It then spends 'Oh, he's HORRIBLE.' on the child's dragon, so she outdoes the player at the player's own power. - It changes a written joke. In src/worlds/first-words-town.ts the note for 'dragon-whole' says 'there is nothing there'. The change leans on a line marked (proposed) in STORY-AND-WORLD.md: the world answers what townspeople mean. - It teaches Enter to open the line again, but misses that src/hand-signs.ts learn() marks 'say' as learned after the first send. As the code stands, that sign would never appear. - The dragon prop is 1.75 m, so enlarged several times it may look coarse. Best parts: - 'Don't turn round.' is the best idea in the three. It teaches looking with a joke, a dare and a spectacle, and needs no new line. - The child runs, stops and looks back, so walking has a person as its reason. - Zip has no answer and turns to the lens. The line opens only then, and the child follows his look. - It uses no new lines and rewords none. - If the player never turns, the dragon flies overhead into view, so nobody misses it. - WASD simply walks because the line starts shut. No letters drift near the lens before the player's own. - It has an honest cut order.
- **Not a nice one: the child who tied your scarf wants a dragon**, 49 of 70. Flaws: No outright fatal flaw, but it comes nearest to one. - The first offered words are cut to 'dragon, tiny, big'. Any word can still be typed. On a phone, though, where tapping is the easy way in, those three are in effect the answer key. 'Tiny' and 'big' also give away the clever second word it says should be the player's own idea. - The first word comes late, at 28 to 45 s, after a long run past the baker. It feels the most like following an errand-giver. - It touches thirteen files and swaps two children, so it is over a day. - 'Did the new one say that?' is a weak reason to turn the view: the reward is people looking at you. - 'Come on, Zip.' is a spoken instruction, though a natural one. Best parts: - The baker's 'Bread!' / 'No.', seen in passing, shows the rule of the world before it is needed. Her words are kept as they are and 'Bread!' is reported as recorded. - It says most clearly that the plain dragon must disappoint, so the second word is the player's. - The request happens on open paving with empty floor beside the child, which stages better than among the rider's group. - Mira holds off until 40 s after the first making, so a slow player gets a first word before her game. - The look sign stands at the edge of the picture the voice came from. - One gesture on touch, a tap on his chest, does both sending and opening.
- **She gave him the scarf; now she wants a dragon**, 56 of 70. Flaws: None fatal. - It is the soundest repair and the least magical. After the first making nothing larger happens, and looking round is left to a sign at about 60 s with no strong reason behind it. - '…Can we?' risks explaining what the look already says. Its author offers to cut it, and it should be cut. - 'Zip! Over here!' is close to a spoken waypoint, though it does give his name. - The child asks among the rider and the old woman, where she is small and half hidden on a phone. - The fallback opens the line at 20 s wherever he stands, which brings back today's unexplained prompt for anyone who wanders. Best parts: - It found the real hole. learn() in src/hand-signs.ts marks both 'say' and 'send' as learned at the first word sent, so nobody is ever shown how to open the line for a second word. I confirmed this in the code. - It is mostly data edits and small gates, and it can truly be built in a day. - Each tester complaint is tied to the change that removes it. - The town stays quiet until the first word is answered, which also removes the tower line. - The offered words are larger on a phone and kept off his body. - The three offered words are ordinary and mixed (dragon, cloud, bridge), so the choice stays open. - The child comes back at 16 s for a player who stands still. - Its best measure is whether they open the line themselves for a second word before Mira comes.

**To graft:** From 'She gave him the scarf' (the skeleton):
1. Fix learn() in src/hand-signs.ts so 'say' counts as learned only when the player opened the line. Then show Enter, or a finger on his chest, after the child's first verdict. Do this first: it is small, and it pays even if everything else slips.
2. Drive the child's run and request as data turns in src/worlds/first-words-town.ts, with a start place, instead of a large new routine. Keep new scene code for Zip's look and the dragon.
3. Keep the town quiet until the first word is answered, and move bread, can, bed, the usual and roses later.
4. On touch, make the offered words larger (least size .056 to .07) and keep them off his body. Offer three open words (dragon, cloud, bridge), never 'tiny' or 'big'.
5. Have the child come back to him at about 16 s if he stands still.
6. Run Zip's glances at the player, and the breathing ring, from the request until the first word.

From 'Not a nice one':
7. Have the child stop on open paving with empty floor beside her, clear of the rider and the old woman. At most a few metres from the start, so the first word still comes by about 20 s.
8. Let the baker's 'Bread!' / 'No.' happen in passing if he runs by her before the request. It must finish before the child speaks, and be dropped if it delays her.
9. Hold Mira until about 40 s after the first making, unless she is called by name.

Changes to the winner itself:
10. 'Don't turn round.' must not come on the 14 s timer while the line is open or the player is typing. Bring it after the second making, or after a real lull.
11. Keep 'Oh, he's HORRIBLE.' for the player if they earn it with a tiny dragon. For the great dragon, let her body and the gust carry the moment.
12. Better still, let the great one grow from what the player made: his lamp's breath, his house, his bell. Then she finishes his dragon and does not outdo it.
13. Skip '…Can we?'; the look is enough. If a name is wanted, 'Zip!' alone, shouted as she turns, is the one new line worth having.

Order for the day: line shut at the start and the sign fix; the child's run and request; Zip's look and the line opening; the town's quiet; then the great dragon over the water; the two-shot only if time is left.

**What all three miss:** 1. The request itself was already hard to read. Astra's report on big-06 and big-07 says 'Can you do a dragon? Not a nice one.' sat low among several people, and in the next frame only fragments showed behind the bells. All three rest the opening on that line. None gives the child's words a protected place, clearly hers and never behind the bells or the crowd. It has no recording either, so a player who misses the lettering misses the whole reason.

2. Zip's look to the player may not be seen on a phone. In the 844x390 start still he stands only about 60 px high, so his face is a few pixels. All three hang 'who am I?' on that look. The lens has to come close for that one second, or his whole body and the light in his chest must turn. The winner makes its two-shot the first thing to cut, so the look needs its own small push-in, and that must not be cut.

3. Nobody lets the player feel their words reach him. STORY-AND-WORLD.md already proposes that he turns his head when they speak or type. If his head tips and his patterns stir at the first letter typed, or the first finger on a word, the player knows at once that they are the voice he hears. It is cheap, it is an answer before Enter, and it says 'beside him' better than a glance.

4. Zip is not funny in any of them. He looks, he is stuck, he asks. He is meant to be playful and at ease. His having no answer should be a small comic turn: he opens his mouth and shows her his empty hands, or tries the horrid face himself.

5. Sound is hardly designed. The ring opening, a word leaving him, wings and wind heard behind before 'Don't turn round.' could carry the scene while the lines are silent. A sound from behind is the most natural reason to turn.

6. The wait before play. Skydive called the long wait of particles the weakest part. Only the third proposal mentions it, and then sets it aside. It should be measured the same week.

7. The offered word 'dragon' answers the request in one tap, so the first act is picking. The second word is where the play begins, and the first plain dragon must land quickly enough to make them want it.

## A judge

**Winner:** She gave him the scarf; now she wants a dragon (newcomer)

- **Don't Turn Round (film)**, 53 of 70. Flaws: No outright breach of the brief, but two serious faults. (1) The day is not honest: one new scene routine marked large, a borrowed-body handover, a dragon steered through three states (hang, rear, fly off), a two-shot, new want timing, Mira's clock and an untraced letters file. Its own risk list says the handover alone may take half the day. (2) The child's own horrible dragon arrives on a timer or after her second answer, whatever the player said. That takes the player's victory: the puzzle is how to say a dragon that is not nice, and the town solves it 15 seconds later. It also raises the question why she asked Zip at all if meaning it is enough. It overrules a written joke (the data for `dragon-whole` says 'there is nothing there') and rests on a page marked 'proposed'. The 1.75 m dragon blown up several times is an unseen risk to the picture at the very moment that must be beautiful. Best parts: The best single idea in the set: 'Don't turn round.' as the reason to turn the view. Teaching the camera by curiosity is what a great game does. Zip's silent look over his shoulder into the lens as the moment his line first opens, with the child following his eyes to the player. No new lines at all. No words, signs or drifting letters before the ask. The wait-times: Enter .5 s after the first word on the first line; words held back 3.5 s on a keyboard but immediate on touch. The child comes to him if he stands still. Every branch ends by itself. Honest cut order.
- **Not a nice one (play)**, 48 of 70. Flaws: Close to one: until the first word is sent the row offers only 'dragon', 'tiny' and 'big'. Typing stays open, so it is not a ban, but on a phone, where tapping is the easy way in, it turns 'say anything' into a one-answer puzzle. 'Tiny dragon' is one of the replies that wins the want ('Oh, he's HORRIBLE.'), so the row hands over the punchline the design wants the player to find. The word flying out of the child's mouth to Zip and a finger sign on it completes the instruction. The first ask waits until 18 to 28 s and the first word until 28 to 45 s, after a baker the player may run past: slow for the impatient. The look lesson, a bystander's line from off screen ('Did the new one say that?'), is thin, and its payoff is people looking. The ask is moved away from the old woman and rider, whom several of the child's replies use. Thirteen file changes, three of them medium: over a day. Best parts: Showing the rule before it is needed: the baker says 'Bread!' and a loaf is there, on the way, and that clip is recorded. The empty floor beside the child, which stages where the word will land. Naming the real puzzle: a plain dragon disappoints, so the second word is the player's own idea. Mira held until 40 s after the first making, so a slow player has had their own word first. Trimming the ask and return if a tester calls it an errand. Building order given as line shut, child's run and request, signs tied to reasons.
- **She gave him the scarf; now she wants a dragon (newcomer)**, 57 of 70. Flaws: None fatal. Weaknesses: turning the view is the poor relation, a mouse sign after 60 s with nothing particular to turn to. Nothing in the first 30 s makes the jaw drop beyond the court itself. Two new silent lines in a silent opening; '…Can we?' risks reading as a prompt, and the look says it better. 'Zip! Over here!' assumes she knows his name; I found no source for that in the lines and pages I searched. Moving all five other turns back to 40 to 60 s could leave the court feeling dead for a player who walks away from the child. Best parts: It found the real defect, which I confirmed in src/hand-signs.ts: learn() finishes both 'say' and 'send' on the first logged line, although the game opened that line itself, so nobody is ever shown how to open it again. The build is mostly data the engine already runs: town-life.ts deeds already have way, gait, pace and the walk home, and first-run.ts already holds the timed openLine() to replace. One child through film and play by a colour change. The line opens only when he stands still, never under a held W. The want does not lapse while nothing has been made. The sign for opening the line comes after the child's verdict, when the player wants another go. Each tester complaint is matched to its cure, and the second word opened unaided is the right measure.

**To graft:** Build the newcomer design as the base, then add these, in this order.

1. FROM FILM: Zip's silent look over his shoulder into the lens, the child's eyes following it to the player, and only then the line opening. Drop '…Can we?' and let the look carry it. The WAITING look and turn in src/hand-signs.ts already do most of this.

2. FROM FILM: 'Don't turn round.' becomes the look lesson, in place of a bare mouse sign at 60 s. Keep it as it is written: it comes at the third part the player has made, or by the routine's clock after 60 s if the view has never been turned. Add the gust from behind the camera and the old woman's nod, then the drag sign 1.5 s later. Only if time remains, let something be there: a large dragon over the lake, seen once and gone. Best kept for the player who built it from parts (breath, house, voice), so that it is theirs. Never bring it on a timer over a player who is still trying to say a dragon that is not nice.

3. FROM FILM: no offered words, letters or signs in the picture before the ask. On a keyboard hold the offered words back about 3.5 s so typing comes first; on touch show them at once. Enter is painted about .5 s after the first word on the first line only, not 1.6 s.

4. FROM PLAY: the baker's 'Bread!' and her loaf stay early (do not move them to 45 s). They play once in passing, silent bubble or not, when he passes near her or while the child runs, and never over the child's request. It shows the world's rule before it is asked of him.

5. FROM PLAY: leave clear floor beside the child, so the thing lands between her and Zip and both are in the picture.

6. FROM PLAY: Mira does not leave the rail until about 40 s after the first making, unless she is called by name.

7. OFFERED WORDS: keep three or five of today's plain nouns with dragon among them and none lit above the rest. Never offer tiny, big or scary on the first line: those are the answer.

8. THE CALL: she can simply run, turn and wave. If one new line is allowed, spend it on the call with his name, once the supervisor has settled how she knows it. If not, the wave is enough.

Order for the one day: (a) line shut at the start and opened by the ask; (b) the child's handover, run, wave and request, and her coming back to him; (c) the 'say' sign counted as learned only when the player opened the line; (d) the look to the lens; (e) microphone mark off the first line, other turns held; (f) 'Don't turn round.' with gust and sign. (a) to (c) are most of the gain.

**What all three miss:** 1. THE RIDE TAKES THE SCENE AWAY. All three steer the player to say 'dragon', and a dragon carries, so the ring and E come up on it within seconds. Skydive did exactly this: said dragon, pressed E, left the court and never came back. The child's '…He's nice.' and the second word would be lost at the moment they matter. Two of them mention riding only in passing. Hold the ride offer on that first dragon until she has given her verdict and he has had a chance to answer, or make the ride part of her scene.

2. THE FIRST-MAKING SHOT MAY HIDE HER VERDICT. p.onFirstMade in src/first-run.ts cuts to Zip's delighted face for about 3 s. All three keep it 'as today' while the child judges the thing. Her line may fall off screen or behind the cut. The shot should run word, thing, child, or her reply should wait for it to end. This is the answer in the world the player must see; watch it at both sizes.

3. THE LINE ITSELF IS HARD TO SEE. In the 1920x1080 still, 'say anything…' is dim lettering over patterned paving and red paint. Astra said so. All three improve when it opens; none improves how it reads. It needs quieter ground under it and a brighter first stroke.

4. THE RED PAINT STILL LEADS ELSEWHERE. The strongest line on the floor runs to the arch, where Gemini spent about six of twenty actions. Film and newcomer now send the player right, against it. Either begin the child's run along it, or let it stay faint until the first word is done.

5. SOUND. The request, the call and the verdicts have no recordings, and Mira's meeting comes after. An opening carried by a silent child needs sound now: running feet on stone and water, a laugh or breath from the existing small sounds, the ring's hum as he looks round, a drop in the court's murmur as she asks. None of them designs it.

6. ZIP IS NOT FUNNY YET. He is the partner for the whole game, and in all three he only looks and waits. One wordless joke of his own in the first half minute, such as trying to copy her wave with the wrong arm, or opening his mouth and nothing coming out while he is still pleased with himself, would make the player love him before they serve him.

7. THE WAIT BEFORE CONTROL. Skydive reported about 23 s of lingering particles after the film. The newcomer proposal names it and sets it aside. If it is real on a normal machine it costs more players than anything here, and it should be measured the same day.

## What the writer told Desmic

1. After the film, the child who tied Zip's scarf is still beside him, runs off over the stream and waves, so the first thing you do is walk after somebody.
2. The child asks, "Can you do a dragon? Not a nice one." Zip has nothing, shows empty hands and looks over his shoulder at you; that look tells you who you are, and only then does his line open.
3. You can still say anything at any time, and the child has an answer for nearly every word. A plain dragon is only "nice", so the second word has to be your own idea.
4. The hints for walking, saying, sending and turning the view stay as marks of light, one at a time, each when it is needed. The game now also shows how to open the line a second time, which it never did before.
5. Later the child whispers "Don't turn round." and wind comes from behind you, which is the reason to look round. The rest of the court and Mira wait until you have had your first words.

**Choices he may want to overrule:**

- The dragon request comes first. The judges split between the film-like proposal and the plainer one; I built on the plainer one, because it fits a day and was tied most closely to what the testers said, and kept the film version's best moments: Zip's look to the player and "Don't turn round."
- The child in the film and the child in the court become one child: the court's child takes the film child's colours and size.
- Zip's line no longer opens by itself after the film. It opens when the child has asked, or whenever the player opens it.
- Zip has no answer and turns to the player as a small wordless joke. The lens comes in close for it, so that it can be seen on a phone.
- There are no new lines, so nobody says Zip's name in the first two minutes. Who tells the player his name, and how the child would know it, is left for you.
- Only three words are offered on the first line (dragon, star, bridge) instead of five. Any other word can still be typed or spoken. Offering "dragon" makes the first word easy on purpose; the second word is the real play.
- The microphone mark is hidden until the first word has been sent, so that Chrome's permission box is not the first thing a player meets. Holding Tab still listens.
- The town keeps quiet until the first word is answered: the watering can, the bed that opens in one wave and the roses come later than today. The baker's "Bread!" may still happen in passing.
- Mira comes a little later: not until about 40 seconds after the first thing is made, and at the latest at 150 seconds instead of 110, unless the player says her name.
- "Don't turn round." is also used to teach turning the view. It never interrupts somebody who is typing or still trying.
- A real dragon over the lake behind Zip is the last piece, built only if there is time and it looks beautiful. As written today, the joke is that nothing is there.
- The offer to ride the first dragon should wait until the child has judged it, because Skydive rode off and never came back. That line belongs to another builder's file, so it is reported and not changed in this task.
- The child's lines have no recordings yet, so the opening rests on lettering and acting until the next voice session. I would record these lines first.
- The long wait after the film that Skydive reported (about 23 seconds) is not in this task. It needs its own timed check.
