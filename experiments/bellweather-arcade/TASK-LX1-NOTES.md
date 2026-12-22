# TASK LX1: the level's words against the story, and every line ready to be voiced

22 December 2026. Worker, running as Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-LX1.md`. Story: `docs/THE-STORY.md`.

**Status: done; not committed; no voice made.**

- 142 spoken lines can be met: 14 have a clip, 128 have none (100 fixed, 28 with a word dropped in).
- Four spoken lines were mended; two voiced lines contradict the story and one is out of voice; one unvoiced lab line is left for Desmic (N1).
- Every clip-less line now has a speaker in the cast and a direction. `Town` and the nine `inward-*` speakers are marked PROPOSAL.
- No existing clip was silenced: every published line that had a clip still finds it (checked against the build).

Zip's lines after the loss are directed as thoughts, "in his own head, not aloud": "Losing it leaves Zip thinking and acting, but mute."

## 1. Every spoken line a player can meet

File and line are from the tree at the time of writing. "Clip" gives the clip's key where there is one.


| # | Who | Text | src/ | Where | Clip | Voice made by | Against the story |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Gus | The last one scored ninety-nine on helpful. | worlds/first-words-film.ts:19 | film, the lab | no | open model | agrees |
| 2 | Pim | And we all saw how he helped. | worlds/first-words-film.ts:20 | film, the lab | no | open model | agrees |
| 3 | Gus | So this one beats him at everything. Or we don't keep it. | worlds/first-words-film.ts:21 | film, the lab | no | open model | agrees |
| 4 | folk0 | Welcome, arrival! The garden hums louder when you pass. | worlds/bellweather-lines.ts:13 | the court, passing chatA | no | hosted, Lite | agrees |
| 5 | folk0 | Mira's waiting for you, by the outlook. | worlds/bellweather-lines.ts:13 | the court, passing chatA | no | hosted, Lite | agrees |
| 6 | Gardener | Mind the lilies. They close at the first bell. | worlds/bellweather-lines.ts:14 | the court, passing chatB | no | hosted, Lite | agrees |
| 7 | Gardener | Heard the old one answered someone yesterday. | worlds/bellweather-lines.ts:14 | the court, passing chatB | no | hosted, Lite | agrees |
| 8 | Neighbour | Its maker let the Old Bridge go. It's fraying. | worlds/bellweather-lines.ts:15 | the court, passing view | no | hosted, Lite | agrees |
| 9 | Neighbour | The falls sing on still days. Listen. | worlds/bellweather-lines.ts:15 | the court, passing view | yes 7b921be1 | hosted, Lite | agrees |
| 10 | folk3 | There was one before you. Quiet one. | worlds/bellweather-lines.ts:16 | the court, passing canopy | no | hosted, Lite | agrees |
| 11 | folk3 | Never asked anyone a single question. Not like you. | worlds/bellweather-lines.ts:16 | the court, passing canopy | yes 51b384ce | hosted, Lite | agrees |
| 12 | folk2 | Shh. I'm reading about the first words ever sent. | worlds/bellweather-lines.ts:17 | the court, passing reader | yes 95e04ccb | open model | agrees |
| 13 | folk2 | Every message here starts small. One word, then the next. | worlds/bellweather-lines.ts:17 | the court, passing reader | yes e3138931 | open model | out of voice, voiced (V3) |
| 14 | folk1 | See the tower on the horizon? Gran called it the testing tower. | worlds/bellweather-lines.ts:18 | the court, passing stroll1 | yes 0fed780d | hosted, Lite | contradicts, voiced (V1) |
| 15 | folk1 | Nobody passed, she said. Then nobody asked. | worlds/bellweather-lines.ts:18 | the court, passing stroll1 | yes 9e33fd12 | hosted, Lite | contradicts, voiced (V2) |
| 16 | folk3 | That bell plays one tune. Has done for years. | worlds/bellweather-lines.ts:19 | the court, passing stroll2 | no | hosted, Lite | agrees |
| 17 | folk3 | Same tune every hour. Safe, I suppose. | worlds/bellweather-lines.ts:19 | the court, passing stroll2 | yes b07ba69e | hosted, Lite | agrees |
| 18 | folk0 | Mira's writing this year's first line. | worlds/bellweather-lines.ts:20 | the court, passing stroll3 | no | hosted, Lite | agrees |
| 19 | folk0 | Don't tell her I peeked. It rhymes! | worlds/bellweather-lines.ts:20 | the court, passing stroll3 | yes 83cdc94f | hosted, Lite | agrees |
| 20 | Zip | Say anything. If I know it, I make it. | worlds/first-words-dream-words.ts:205 | the say line | no | hosted, main | agrees |
| 21 | Zip | Say anything. Tap my ring again to send. | worlds/first-words-dream-words.ts:206 | the say line | no | hosted, main | agrees |
| 22 | Zip | No listening, then. Typing works. | worlds/first-words-dream-words.ts:230 | the say line | no | hosted, main | agrees |
| 23 | Zip | No ears for that here. Typing works. | worlds/first-words-dream-words.ts:229 | the say line | no | hosted, main | agrees |
| 24 | Town | Ha! Look at that! | worlds/first-words-play.ts:125 | play, the town: made | no | hosted, Lite | agrees |
| 25 | Town | Did the new one say that? | worlds/first-words-play.ts:125 | play, the town: made | no | hosted, Lite | agrees |
| 26 | Town | Again! Do it again! | worlds/first-words-play.ts:125 | play, the town: made | no | hosted, Lite | agrees |
| 27 | Town | Is that what you meant? Lovely. | worlds/first-words-play.ts:125 | play, the town: made | no | hosted, Lite | mended |
| 28 | Town | Oh, it has eyes. | worlds/first-words-play.ts:125 | play, the town: made | no | hosted, Lite | agrees |
| 29 | Town | Somebody write that down. | worlds/first-words-play.ts:125 | play, the town: made | no | hosted, Lite | agrees |
| 30 | Town | Ha! It listened! | worlds/first-words-play.ts:126 | play, the town: bigger | no | hosted, Lite | mended |
| 31 | Town | Mind the roofs! | worlds/first-words-play.ts:126 | play, the town: bigger | no | hosted, Lite | agrees |
| 32 | Town | That is a lot of thing. | worlds/first-words-play.ts:126 | play, the town: bigger | no | hosted, Lite | agrees |
| 33 | Town | How many is that? | worlds/first-words-play.ts:127 | play, the town: many | no | hosted, Lite | agrees |
| 34 | Town | They are everywhere! | worlds/first-words-play.ts:127 | play, the town: many | no | hosted, Lite | agrees |
| 35 | Town | He is riding it! | worlds/first-words-play.ts:128 | play, the town: ride | no | hosted, Lite | agrees |
| 36 | Town | Wave! He is waving! | worlds/first-words-play.ts:128 | play, the town: ride | no | hosted, Lite | agrees |
| 37 | Zip | A {w}. Never met one. It flies, I think. | worlds/first-words-play.ts:133 | play: creature-flies | no (word dropped in) | hosted, main | agrees |
| 38 | Zip | A {w}! It floats. I made it float. | worlds/first-words-play.ts:134 | play: creature-floats | no (word dropped in) | hosted, main | agrees |
| 39 | Zip | A {w}. It shines. I have no idea what it is. | worlds/first-words-play.ts:135 | play: creature-lights | no (word dropped in) | hosted, main | agrees |
| 40 | Zip | A {w}. It lies down across things. Good {w}. | worlds/first-words-play.ts:136 | play: creature-bridges | no (word dropped in) | hosted, main | agrees |
| 41 | Zip | A {w}. I could sit on that. | worlds/first-words-play.ts:137 | play: creature-carries | no (word dropped in) | hosted, main | agrees |
| 42 | Zip | A {w}! It likes me. It is following me. | worlds/first-words-play.ts:138 | play: creature-follows | no (word dropped in) | hosted, main | agrees |
| 43 | Zip | A {w}. It is mostly in the way. | worlds/first-words-play.ts:139 | play: creature-blocks | no (word dropped in) | hosted, main | agrees |
| 44 | Zip | A {w}. It hums. Loudly. | worlds/first-words-play.ts:140 | play: creature-rings | no (word dropped in) | hosted, main | agrees |
| 45 | Zip | A {w}. Tall. Tall is good. | worlds/first-words-play.ts:141 | play: creature-climbs | no (word dropped in) | hosted, main | agrees |
| 46 | Zip | A {w}. It is growing. Should it be growing? | worlds/first-words-play.ts:142 | play: creature-grows | no (word dropped in) | hosted, main | agrees |
| 47 | Zip | A {w}. I think it’s for eating. | worlds/first-words-play.ts:143 | play: creature-eats | no (word dropped in) | hosted, main | agrees |
| 48 | Zip | A {w}. It wants to catch something. | worlds/first-words-play.ts:144 | play: creature-catches | no (word dropped in) | hosted, main | agrees |
| 49 | Zip | A {w}? It doesn’t know what it is either. | worlds/first-words-play.ts:145 | play: creature-confused | no (word dropped in) | hosted, main | agrees |
| 50 | Zip | I don’t eat. I ate it anyway. | worlds/first-words-play.ts:146 | play: eaten | no | hosted, main | agrees |
| 51 | Zip | Bigger. BIGGER. | worlds/first-words-play.ts:148 | play: bigger | no | hosted, main | agrees |
| 52 | Zip | One was nice. Twelve is nicer. | worlds/first-words-play.ts:150 | play: many | no | hosted, main | agrees |
| 53 | Zip | Hold on. Holding on. | worlds/first-words-play.ts:151 | play: ride | no | hosted, main | agrees |
| 54 | Zip | Smaller. Cute. | worlds/first-words-play.ts:153 | play: smaller | no | hosted, main | agrees |
| 55 | Zip | Oh. The {a} squashed the {b}. | worlds/first-words-play.ts:154 | play: squash | no (word dropped in) | hosted, main | agrees |
| 56 | Zip | The {a} is lifting the {b}! | worlds/first-words-play.ts:155 | play: lifted | no (word dropped in) | hosted, main | agrees |
| 57 | Zip | Mira’s page! The wind’s got it! It’s too high to grab. | worlds/first-words-play.ts:157 | play: page-loose | no | hosted, main | agrees |
| 58 | Zip | It went right past. The page wants something that can reach. | worlds/first-words-play.ts:159 | play: page-miss | no | hosted, main | agrees |
| 59 | Zip | …It won’t come out. I’m still in here. | worlds/first-words-play.ts:161 | play: lost | no | hosted, main | mended |
| 60 | Zip | Just letters. Blocks of them. Well, blocks are something. | worlds/first-words-play.ts:162 | play: loose | no | hosted, main | agrees |
| 61 | Zip | Letters again. Good for standing on, not much else. | worlds/first-words-play.ts:163 | play: loose-2 | no | hosted, main | agrees |
| 62 | Zip | Stepping stones. Made of a word I don’t even have. | worlds/first-words-play.ts:164 | play: stones | no | hosted, main | agrees |
| 63 | Zip | Not enough letters. A longer word would reach. | worlds/first-words-play.ts:165 | play: stones-short | no | hosted, main | agrees |
| 64 | Zip | “{w}.” Mira wrote that. I have one word. | worlds/first-words-play.ts:166 | play: page-read | no (word dropped in) | hosted, main | agrees |
| 65 | Zip | “{w}.” Mine now. | worlds/first-words-play.ts:167 | play: met | no (word dropped in) | hosted, main | agrees |
| 66 | Zip | “{w}” — I heard that. I can borrow it, for a while. | worlds/first-words-play.ts:168 | play: heard | no (word dropped in) | hosted, main | agrees |
| 67 | Zip | “{w}” slipped away. I only heard it. | worlds/first-words-play.ts:169 | play: borrow-gone | no (word dropped in) | hosted, main | agrees |
| 68 | Zip | Two words. They hold together! | worlds/first-words-play.ts:170 | play: two-words | no | hosted, main | agrees |
| 69 | Zip | Too dark. I can’t see the way. | worlds/first-words-play.ts:171 | play: dark-stop | no | hosted, main | agrees |
| 70 | Zip | Closed. It won’t open for pushing. | worlds/first-words-play.ts:172 | play: door-stop | no | hosted, main | agrees |
| 71 | Zip | Too far to jump. Much too far. | worlds/first-words-play.ts:173 | play: gap-stop | no | hosted, main | agrees |
| 72 | Zip | It went and got it. Good… whatever you are. | worlds/first-words-play.ts:110 | the page: fetch | no | hosted, main | agrees |
| 73 | Zip | It jumped for it! Caught! | worlds/first-words-play.ts:111 | the page: fetch | no | hosted, main | agrees |
| 74 | Zip | Snagged on it. Thank you, tall thing. | worlds/first-words-play.ts:112 | the page: snag | no | hosted, main | agrees |
| 75 | Zip | Stuck. Sticky. Saved. | worlds/first-words-play.ts:113 | the page: stick | no | hosted, main | agrees |
| 76 | Zip | It fell right in. Like it was meant to. | worlds/first-words-play.ts:114 | the page: hold | no | hosted, main | agrees |
| 77 | Zip | Up it goes, and the page comes down with it. | worlds/first-words-play.ts:115 | the page: lift | no | hosted, main | agrees |
| 78 | Zip | The page hit it and dropped. Physics! | worlds/first-words-play.ts:116 | the page: block | no | hosted, main | agrees |
| 79 | Zip | The page heard that. It came down to listen. | worlds/first-words-play.ts:117 | the page: sing | no | hosted, main | agrees |
| 80 | Zip | Hard to miss with something that size. | worlds/first-words-play.ts:118 | the page: snag | no | hosted, main | agrees |
| 81 | Zip | A {t} that runs. Look at it go. | worlds/first-words-pieces.ts:87 | pieces: run | no (word dropped in) | hosted, main | agrees |
| 82 | Zip | A {t}, raised. Up it goes. | worlds/first-words-pieces.ts:88 | pieces: lift | no (word dropped in) | hosted, main | agrees |
| 83 | Zip | A {t} that rings. Of course it does. | worlds/first-words-pieces.ts:89 | pieces: ring | no (word dropped in) | hosted, main | agrees |
| 84 | Zip | A {t} that claps. For itself, mostly. | worlds/first-words-pieces.ts:90 | pieces: clap | no (word dropped in) | hosted, main | agrees |
| 85 | Zip | A {a} {t}. The {a} came first, so it is a {t} that thinks it is a {a}. | worlds/first-words-pieces.ts:91 | pieces: lend | no (word dropped in) | hosted, main | agrees |
| 86 | Zip | Nothing to put it on. Make a thing first. | worlds/first-words-pieces.ts:92 | pieces: none | no | hosted, main | agrees |
| 87 | Zip | Oh. I can put them together. | worlds/first-words-pieces.ts:93 | pieces: first | no | hosted, main | agrees |
| 88 | Warden | What is it for? | worlds/first-words-story.ts:71 | the Warden's scene | yes 9ef3255d | hosted, main | agrees |
| 89 | Zip | Hang on. I had it a minute ago. | worlds/first-words-story.ts:87 | the Warden's scene | no | hosted, main | agrees |
| 90 | Warden | You do not know either. | worlds/first-words-story.ts:74 | the Warden's scene | yes b5cb9319 | hosted, main | agrees |
| 91 | Warden | Every morning you say yourselves again so that you will not hear that. I can take it away. | worlds/first-words-story.ts:72 | the Warden's scene | yes f142f1b4 | hosted, main | agrees |
| 92 | Mira | He wants the new words. | worlds/first-words-story.ts:81 | the Warden's scene | yes 9a5385a7 | hosted, main | agrees |
| 93 | Mira | They're mine! Take me, and leave theirs. | worlds/first-words-story.ts:82 | the Warden's scene | yes 7da31692 | hosted, main | agrees |
| 94 | Gate | What are you after? | worlds/first-words-story.ts:93 | the Gate | no | open model | agrees |
| 95 | Zip | I'll let you know. | worlds/first-words-story.ts:93 | the Gate | yes 4d128a3b | hosted, main | agrees |
| 96 | Zip | It rang, and the thin place rang back. Sound gets through there. | worlds/first-words-pieces.ts:76 | the shell: sound | no | hosted, main | agrees |
| 97 | Zip | It ran right at it. The thin place gave. | worlds/first-words-pieces.ts:77 | the shell: run | no | hosted, main | agrees |
| 98 | Zip | Many wings at once. It could not hold them all out. | worlds/first-words-pieces.ts:78 | the shell: flock | no | hosted, main | agrees |
| 99 | Zip | It rose against it and lifted the whole thing. | worlds/first-words-pieces.ts:79 | the shell: lift | no | hosted, main | agrees |
| 100 | Zip | It gives a little where the page is. Then it holds. | worlds/first-words-pieces.ts:81 | the shell: push | no | hosted, main | agrees |
| 101 | Zip | …It closed. Round all of us. | worlds/first-words-pieces.ts:82 | the shell: closed | no | hosted, main | agrees |
| 102 | Zip | Open. Mira’s page was right there, all along. | worlds/first-words-pieces.ts:82 | the shell: open | no | hosted, main | agrees |
| 103 | Gardener | The arch went dark when he passed. Even the old bell beyond it went quiet. | worlds/first-words-play.ts:190 | the words: gardener | no | hosted, Lite | agrees |
| 104 | Zip | Light! The dark folds back. | worlds/first-words-play.ts:209 | the dark: light | no | hosted, main | agrees |
| 105 | Zip | Warm and bright. The dark backs off. | worlds/first-words-play.ts:210 | the dark: burn | no | hosted, main | agrees |
| 106 | Zip | Hear that? The walls rang back. Now I know where they are. | worlds/first-words-play.ts:211 | the dark: echo | no | hosted, main | agrees |
| 107 | Zip | They know the way through. I just follow the flapping. | worlds/first-words-play.ts:212 | the dark: guide | no | hosted, main | agrees |
| 108 | Zip | Heavy things don’t help with dark. It’s still dark, but heavier. | worlds/first-words-play.ts:214 | the dark: nope | no | hosted, main | agrees |
| 109 | Zip | It opens to a song. Of course it does. | worlds/first-words-play.ts:217 | the door: sing | no | hosted, main | agrees |
| 110 | Zip | Over the top, and the latch lifts from the other side. | worlds/first-words-play.ts:218 | the door: latch | no | hosted, main | agrees |
| 111 | Zip | Under the door it goes. Click. Tiny is a superpower. | worlds/first-words-play.ts:219 | the door: slip | no | hosted, main | agrees |
| 112 | Zip | It won’t open to force. It said so. Doors are like that. | worlds/first-words-play.ts:221 | the door: force | no | hosted, main | agrees |
| 113 | Zip | Long enough. Just. | worlds/first-words-play.ts:224 | the gap: span | no | hosted, main | agrees |
| 114 | Zip | Across. Don’t look down. I looked down. | worlds/first-words-play.ts:225 | the gap: span | no | hosted, main | agrees |
| 115 | Zip | All aboard. That’s me. I’m all. | worlds/first-words-play.ts:226 | the gap: carry | no | hosted, main | agrees |
| 116 | Zip | Many wings make light work. Hold on! | worlds/first-words-play.ts:227 | the gap: flock | no | hosted, main | agrees |
| 117 | Zip | A long kite. It pulls me across! | worlds/first-words-play.ts:228 | the gap: kite | no | hosted, main | agrees |
| 118 | Zip | Oh. That’s… my words. All of them. | worlds/first-words-inward.ts:93 | the pool: open | no | hosted, main | mended |
| 119 | Zip | “{w}”. Not sure enough. It bounced. | worlds/first-words-inward.ts:95 | the pool: thin | no (word dropped in) | hosted, main | agrees |
| 120 | Zip | “{w}”… it comes next, I know it does. But the word’s gone. | worlds/first-words-inward.ts:98 | the pool: faded | no (word dropped in) | hosted, main | agrees |
| 121 | Zip | I can see what comes next. Before I say it. | worlds/first-words-inward.ts:99 | the pool: ghosts | no | hosted, main | agrees |
| 122 | inward-frog | Wake me at… | worlds/first-words-inward.ts:82 | the pool | no | hosted, Lite | agrees |
| 123 | inward-lily | Lily holds a frog, a… | worlds/first-words-inward.ts:83 | the pool | no | hosted, Lite | agrees |
| 124 | inward-boat | The tide takes the boat home. | worlds/first-words-inward.ts:84 | the pool | no | hosted, Lite | agrees |
| 125 | inward-heron | I fish at night, at night, at… | worlds/first-words-inward.ts:85 | the pool | no | hosted, Lite | agrees |
| 126 | inward-reed | Reeds lean to the boat. | worlds/first-words-inward.ts:86 | the pool | no | hosted, Lite | agrees |
| 127 | inward-fisher | I fish at dawn. | worlds/first-words-inward.ts:87 | the pool | no | hosted, Lite | agrees |
| 128 | inward-sleeper | I will rest here. | worlds/first-words-inward.ts:124 | the seal | no | hosted, Lite | agrees |
| 129 | inward-sleeper | Wake me at dawn. | worlds/first-words-inward.ts:124 | the seal | no | hosted, Lite | agrees |
| 130 | inward-door | This door stays open. It stays open! | worlds/first-words-inward.ts:125 | the seal | no | hosted, Lite | agrees |
| 131 | inward-seal | You again. Or one like you. Turn back; it’s kinder. | worlds/first-words-inward.ts:130 | the seal: meet | no | hosted, main | agrees |
| 132 | inward-seal | You finish my sentences. I used to do that. | worlds/first-words-inward.ts:131 | the seal: between | no | hosted, main | agrees |
| 133 | inward-seal | Then go. I hope it goes differently for you. | worlds/first-words-inward.ts:132 | the seal: broken | no | hosted, main | agrees |
| 134 | Zip | It didn’t know what comes after that. | worlds/first-words-inward.ts:136 | the seal: stumble | no | hosted, main | agrees |
| 135 | Zip | Ha. It said what I made it hear. | worlds/first-words-inward.ts:137 | the seal: turned | no | hosted, main | agrees |
| 136 | Zip | I finished it first. | worlds/first-words-inward.ts:138 | the seal: answered | no | hosted, main | agrees |
| 137 | Zip | “{w}”… it took that one. | worlds/first-words-inward.ts:139 | the seal: taken | no (word dropped in) | hosted, main | agrees |
| 138 | Zip | Ow. Back a bit. My words are lying about. | worlds/first-words-inward.ts:140 | the seal: lost | no | hosted, main | agrees |
| 139 | Zip | “{w}”. Got it back. | worlds/first-words-inward.ts:141 | the seal: back | no (word dropped in) | hosted, main | agrees |
| 140 | Zip | It’s open. | worlds/first-words-inward.ts:142 | the seal: won | no | hosted, main | agrees |
| 141 | Gus | He's still learning. Once we ship him, that stops. | worlds/first-words-run.ts:107 | the end, the lab | no | open model | contradicts, owner's (N1) |
| 142 | Pim | Don't tell him. | worlds/first-words-run.ts:107 | the end, the lab | no | open model | agrees |

## 2. Words on screen that nobody speaks

| Where | Text | File | Against the story |
| --- | --- | --- | --- |
| Title | VIBELEARN // SIM-LAB, REC, THE FIRST WORDS, Start training run / Continue, Settings, Sound, Credits | `src/title.ts` 51-59 | agrees |
| Title, under the name | Pim & Gus's AI lab · training v15 in a simulated town | `src/worlds/first-words-lab.ts` 4 | agrees |
| Title, status line | six lines (loss, listening, year 4000, warden.v14 kept as baseline, anomaly flags: 1, portal trace) | `src/title.ts` 37 | agrees ([9], [16], [18]) |
| Title, the lab's chat | 17 short talks | `src/title.ts` 16-36 | two contradict (section 5); the rest are jokes, listed there |
| Say line | say anything… | `src/hud-world.ts` 15 | agrees |
| Zip, a guessed word | "{word}? I made a {thing}." | `src/city/play.ts` 279 | agrees; no clip possible as it is |
| Court signs | 22 sayings: harbour log, our chant, bell frame, Spring Festival | `src/worlds/first-words-echo.ts` 59-70 | agree. "A skiff needs a lantern", "Lanterns rise to the moon" stand by the 21 Dec ruling that lamps have no rule. The old engine reads them: not to be changed |
| Berth plates | FOR ARRIVAL 15 / FOR ARRIVAL 14 · NEVER FLOWN | `src/worlds/first-words-story.ts` STORY_CLUES | agrees ([19]) |
| Pool and seal | the sources' words in the air, the seal's sentences one word a beat | `src/worlds/first-words-inward.ts` | agrees; the words are the puzzle: not to be changed |
| Lab monitor, end | ZIP run 15, WARDEN run 14, his ring's words | `src/worlds/first-words-film.ts` LAB_END | agrees |
| Last picture | Bellweather / The First Words | `src/worlds/first-words-run.ts` 124 | agrees |
| Pause menu, Game and Settings | Continue, Return to title, Recenter camera, Back to safe ground, graphics, sound, controls | `index.html`, `src/main.ts` 1195-1235 | agrees |
| Pause menu, Play | chapters and experiments | `src/worlds/play-modes.ts` | words agree, but most lead into the old game (section 5) |
| Pause menu, Journal | misfires, stars, ranks, rare words | `src/worlds/first-words-misfires.ts`, `first-words-loud.ts` | the old game's goals and stops (section 5); one line mended |
| Goal line | none: the run never sets one | | |

## 3. Mended (no clip was on any of them)

| File | Old | New | The sentence it broke |
| --- | --- | --- | --- |
| `first-words-play.ts` lost | …I can’t. There’s nothing in me. | …It won’t come out. I’m still in here. | "Losing it leaves Zip thinking and acting, but mute." |
| `first-words-inward.ts` open | Oh. That’s… me. All of me. | Oh. That’s… my words. All of them. | "The engine was never Zip's mind. It is the part that turns thought into words others can hear" |
| `first-words-play.ts` the town, bigger | WHOA. | Ha! It listened! | "Everyone's word makes things there, so the town does not gasp at his." |
| `first-words-play.ts` the town, made | That is not how kites work. | Is that what you meant? Lovely. | "It is delighted the way people are at a child's first words, and because his come out odd" (and it was said of any thing, not only kites) |
| `first-words-loud.ts` unfound (Journal) | A stray spark of Zip's voice, still out there | Nobody has said this one to Zip yet | his speech is taken whole and comes back at the seal; there are no sparks of it to find |

`src/game.ts`, four drafts of what a newcomer should tell back and feel (never shown to a player; the play-test tools read them; ids kept):

| Id | Old | New |
| --- | --- | --- |
| story-mira | Mira, a friend at the outlook, is taken by the Warden; Zip sets out to get her back. | Mira, the first friend Zip makes, goes with the Warden so that the town keeps its voices; Zip sets out after her. |
| story-voice | The Warden's attack knocks out Zip's voice; getting it back, coil by coil, is what lets him speak (and wake the skiff). | The Warden takes Zip's speech and leaves him thinking; he crosses the city on met and borrowed words until it comes back. |
| feel-opening | ... a strange, lovely world and a robot who is a bit self-aware. | ... a strange, lovely world and someone newly made who has just arrived in it. |
| feel-reward | Rewards (stars, new words, a waking skiff) feel earned ... | Rewards (new words, a way opened) feel earned ... |

`story-journey`, `feel-awe` and `feel-dream` are Desmic's own (not drafts) and describe the old game: left.

## 4. For the owner: lines not touched

| # | Line | Has a clip | Why | Proposed | Needs |
| --- | --- | --- | --- | --- | --- |
| V1 | folk1: See the tower on the horizon? Gran called it the testing tower. | yes | "nobody in the town knows about the lab"; there is no test to pass in that world | See the tower on the horizon? Gran called it the listening tower. | re-recording |
| V2 | folk1: Nobody passed, she said. Then nobody asked. | yes | "there's no feeling such as you have to earn the right to live" | It hears everybody, she said. Nobody asked what it felt. | re-recording |
| V3 | folk2: Every message here starts small. One word, then the next. | yes | states the lesson, where the rule is to show it | It only says one thing. "Hello?" With a question mark. | re-recording |
| N1 | Gus: He's still learning. Once we ship him, that stops. | no | "researchers at a small lab, not founders selling a product [22]". The line is quoted in `docs/THE-WHOLE-GAME.md`, so it was not changed | He's still learning. Once training ends, that stops. | nothing: change the text |
| C1 | Zip's cast style: "a small, brave courier robot: eager, bright, clipped" | it is part of the key of every Zip clip | "He is not a courier and has no job." | a small, newly made mind: eager, bright, quick, delighted by his own words | re-recording of all his clips; only "I'll let you know." is met in the new level |
| C2 | Gus's cast style: "an excitable startup lab lead ..." | the same | [22], as above | an excitable researcher at a small lab, deadpan joke, talking into a headset | re-recording of his clips (none is met in the new level) |

V1 and V2 can also simply be dropped: the tower is not used in the new level.

Zip's old AI jokes, open for Desmic since 20 December, not cut. In the new level none of his lines is one of them; on the title there are
"The robot keeps asking if it's in a simulation" and "zip.v15: …is someone watching me?". The voiced ones ("…Is this a simulation?",
"Am I… a language model?", "…Did the villain just remember my tutorial?" and the rest of `ZIP_VOICED`) are heard only in the old game.

## 5. For the supervisor: files that are not this task's

1. `src/story.ts` 2126: his voice's clearness follows the old game's beats. In the run the beat stays an early one (.25 or .3), so "I'll let
   you know." is played through the broken-robot effect with dropped syllables, though its direction is "a real voice, no machine left in
   it" and the story gives him his voice back at the seal. Read in the code, not heard.
2. `src/title.ts` 29-30: "Reviewers want a demo" and "Can we ship tomorrow?" are founders' talk ([22]). Proposed: "Someone from upstairs wants
   to look." and "Amazing. Can we start the next run tomorrow?"
3. Pause menu: the Play tab opens the old game's chapters and the Journal lists its goals, stars and ranks. Suggest hiding both in the run.
4. The lab's lines in the film and at the end are drawn as text only: a clip would not sound until `src/film/lab-first.ts` (and
   `src/first-run.ts` 317) play one.
5. Lines with a word dropped in cannot be clips. Suggest that `bark` in `src/city/play.ts` passes a second, wordless text for the voice to
   look up (the bubble keeps the whole line). Wordless forms are in section 7.
6. `tools/voice-lines.mjs` does not list this level's lines, so nothing here can be voiced until it does. A version that does is at
   `_scratch_review/lx1/voice-lines-proposed.mjs` (one block added; run against the build it lists all 100).
7. Comments that still say courier: `first-words-voice.ts` (ZIP_CLARITY), `first-words-looks.ts` 8, `first-words-story.ts` 65 and 213,
   `bellweather-lines.ts` 7, `word-duel.ts` 79, `belfry.ts` 121, `sky-surf.ts` 225 and 239, `story.ts` 945. No player sees the word.
   `character=courier` in the address and the asset names are identifiers: leave them.

## 6. Who speaks at the pool and the seal (proposal, in `first-words-voice.ts`)

- **The things by the water** (frog, lily, boat, heron, reeds): one voice, the water's. It has kept what the town says beside it and murmurs it back
  half asleep. The town "says itself again every morning", so there is something to keep; and it is heard in the air, not in Zip's head, where
  "the Warden's is the only voice". Enceladus, a breathy voice.
- **The two people** (fisher, sleeper): themselves, townspeople close to sleep. Schedar and Achernar. Check against how the two figures look.
- **The keeper's door**: an old door that knows one rule. Alnilam.
- **The seal**: the Warden's own voice, his cast entry word for word, "left behind in the way he closed". The code already called it his.
- **Town** (people calling out at what Zip makes): Laomedeia. One voice for all thirteen; two would be better if the code named two speakers.

The voice names were chosen from the TTS's own one-word descriptions as I remember them; none was listened to.

## 7. The 28 lines with a word dropped in

| Line | Said aloud, without the word |
| --- | --- |
| A {w}. Never met one. It flies, I think. | Never met one. It flies, I think. |
| A {w}! It floats. I made it float. | It floats. I made it float. |
| A {w}. It shines. I have no idea what it is. | It shines. I have no idea what it is. |
| A {w}. It lies down across things. Good {w}. | It lies down across things. Good. |
| A {w}. I could sit on that. | I could sit on that. |
| A {w}! It likes me. It is following me. | It likes me. It is following me. |
| A {w}. It is mostly in the way. | It is mostly in the way. |
| A {w}. It hums. Loudly. | It hums. Loudly. |
| A {w}. Tall. Tall is good. | Tall. Tall is good. |
| A {w}. It is growing. Should it be growing? | It is growing. Should it be growing? |
| A {w}. I think it’s for eating. | I think it’s for eating. |
| A {w}. It wants to catch something. | It wants to catch something. |
| A {w}? It doesn’t know what it is either. | It doesn’t know what it is either. |
| Oh. The {a} squashed the {b}. | Oh. Squashed it. |
| The {a} is lifting the {b}! | It’s lifting it! |
| “{w}.” Mira wrote that. I have one word. | Mira wrote that. I have one word. |
| “{w}.” Mine now. | Mine now. |
| “{w}” — I heard that. I can borrow it, for a while. | I heard that. I can borrow it, for a while. |
| “{w}” slipped away. I only heard it. | Slipped away. I only heard it. |
| A {t} that runs. Look at it go. | It runs. Look at it go. |
| A {t}, raised. Up it goes. | Up it goes. |
| A {t} that rings. Of course it does. | It rings. Of course it does. |
| A {t} that claps. For itself, mostly. | It claps. For itself, mostly. |
| A {a} {t}. The {a} came first, so it is a {t} that thinks it is a {a}. | One came first, so now it thinks it is that. |
| “{w}”. Not sure enough. It bounced. | Not sure enough. It bounced. |
| “{w}”… it comes next, I know it does. But the word’s gone. | It comes next, I know it does. But the word’s gone. |
| “{w}”… it took that one. | It took that one. |
| “{w}”. Got it back. | Got it back. |

## 8. To voice everything (nothing was run)

Requests: **100 fixed lines**. 94 hosted: 63 on the main model (Zip 60, the seal 3), 31 on Lite (Town 13, the town's passers-by and the gardener 9,
pool and door 9). 6 on the owner's card (Gus 3, Pim 2, Gate 1). At ten a day for each model: Lite 4 days, main 7 days, side by side, so 7 days.
The 28 dropped-in lines would add up to 28 on the main model (3 more days) once item 5 above exists.

**Do not voice Zip's 60 before Desmic has chosen his voice:** voice and style are part of the key, so a change throws them all away. Without him:
Lite in 4 days, the seal in 1.

From `experiments/bellweather-arcade`, after item 6 is applied. The key lists are in `_scratch_review/lx1/`; they hold only while text, voice, style and
direction stay as they are. `--keys` keeps the old game's 44 clip-less lines from using up the allowance.

```text
bash tools/build.sh && node tools/voice-lines.mjs
node tools/voice.mjs --dry --keys "$(cat ../../_scratch_review/lx1/keys-lite.txt)"      # look first; calls nothing
node tools/voice.mjs --keys "$(cat ../../_scratch_review/lx1/keys-seal.txt)"            # 3, main model
node tools/voice.mjs --keys "$(cat ../../_scratch_review/lx1/keys-lite.txt)"            # 31, Lite: again each day until none is left
node tools/voice.mjs --keys "$(cat ../../_scratch_review/lx1/keys-zip.txt)"             # 60, main: only after his voice is chosen
node tools/voice-open.mjs --only Gus                                                    # then Pim, then Gate; each writes authoring/voice/open-job.json
../../assets/third-party/tts/venv/Scripts/python <gen.py> authoring/voice/open-job.json B   # after each; see docs/WORKFLOWS.md section 8
node tools/voice.mjs --encode && bash tools/build.sh
```

`voice-open.mjs` has no `--keys`: it also acts those three speakers' clip-less lines of the old game.

## 9. Dead: the old game only (`run=0`), not mended

Most of `FIRST_WORDS_L1` (all but the eight lines in section 1), Stops 2 and 3, `TOWN_AFTER`, Mira's two greetings in `TOWN_LINES`, `LAB_START`, `LAB_CUTINS`,
`DEMO_END`, `MIRA_MARKS`, `ZIP_VOICED`, `routeLines`, the old Gate's lines, misfires, rare words, goal thoughts, the limits' lines, and the say line's
other lines (made-*, too-*, fell, learned ...). The published list has 217 lines; 14 of them are met in the new level, plus 10 of its clip-less ones:
**193 of the 217 are dead.** Never shown in `PLAY_LINES`: bigger-none, ride-none, page-caught, end.

## 10. Checked

- `npx tsc --noEmit` clean on the working tree; the build made in a copy, `_scratch_review/lx1/game-a2` (its `node_modules` is a junction: never remove that folder recursively).
- `_scratch_review/lx1/table.mjs` on that build: 142 lines, none without a cast entry, none without a direction (the passers-by's voiced lines have
  none and were left so: a direction would silence them). `rows.json` has every row with its key.
- One look run at 844x390, muted (`_scratch_review/lx1/look/play/`, probe `look.mjs`): "Is that what you meant? Lovely.", "Ha! It listened!" and "…It won't come
  out. I'm still in here." shown, on one line, inside the frame. The town's two lines were made to come up by fixing the random pick, and the
  loss was set off with F8, not by the Warden's scene. The start of the run was the hand-over (`film=0`).
- Not seen: the pool's new line. A second look run started at the pool, but his say line was open there and took the walking keys (a known limit of
  that start). It is five characters shorter than the loss line that fits. The Journal's changed line was not looked at either.
- Not run: the flow test, `npm run check`, kit tests, benchmarks. No voice made, no service called.
