# The first level, whole: what the player gets, and what is left to build

20 December 2026. Written by Claude while Desmic was away ("continue building. What we have agreed upon"). It puts
[the whole game](THE-WHOLE-GAME.md), [Play first](PLAY-FIRST.md) (the 20 December sections), [the story](THE-STORY.md)
section 7 and [the opening storyboard](OPENING-STORYBOARD.md) into one run of play for the floating city, and lists
the building work in order. Desmic reviews "only once we have a full experience in form of first level that is the
floating city"; this page is the definition of that.

## 1. The run of play (about twenty minutes)

| Minute | What the player does | What the film does | Built by, and where it stands (23 December) |
| --- | --- | --- | --- |
| 0 | Watches. | Boards 1 to 5: the lab's two voices; the sky; the city where saying makes; the man and his glass flowers; the town's light gathering into Zip at the pool; a child ties his scarf. | Built (FL1, FL2): `src/opening-film.ts`, `src/film/`. Being mended: HA1 (his arrival), FS1 (the start and the sound). |
| 1 | **Says the first word, any word.** It appears. Says more: bigger, many, ride it. Nothing can run out. | The town laughs as at a child's first word. Zip is pleased with himself. | Built (PF2): `src/city/play.ts`. Being mended: PL1. |
| 2 to 4 | Plays. Mira's page gets loose; anything that fits catches it. Walking by people, their words drift to him. If she stops by someone, the camera comes close. | The morning: five people, each with a few seconds of acting. The old woman laughs at his absurd gift and means it. Far over the lake, a pale still figure. | Built (PF2, SC1): `src/city/play.ts`, `src/court-scene.ts`. Being mended: PL1. |
| 4 to 6 | Is interrupted: the thing she is making stops half-formed and goes white. | The Warden, as painting 41: tall, pale, exhausted. "What is it for?" Faces ease, emptied. Zip jokes. The Warden takes the voices and every word Zip has. Mira goes with him so the town keeps its voices. A few people follow him by choice and stay pale. | Built (SC1, SC2): `src/first-run.ts`, `src/warden-figure.ts`; the loss is the play's `lose()`. Being mended: MF2 (the faces), TS4 (the shell that closes, `src/city/trap-place.ts`). |
| 6 | Has nothing. A word comes out as its letters, little blocks she can stand on. Mira's page is at his feet; its first word is his again. | Zip's patterns are nearly out. The court is quiet. | Built (PF2; the pieces and the way out of the shell, AG1): `src/city/play.ts`, `src/city/pieces-place.ts`. Being mended: PL1, TS4. |
| 6 to 12 | Gets words back by walking past people, touching things, reading glyphs. Borrows a word just heard. Puts two together. Follows Mira's pages through the city: a gap, a dark way, a door that will not open to force. Each has several answers. | The pale ones sit where the Warden left them, at ease, making nothing. | Built (PF2): `src/city/play.ts`. Being mended: PL1. |
| 12 to 15 | **Looks inward** at a quiet place by the water: the ring opens around him. Three locks each want one word, and he can only say what is offered. She changes what he hears first until the wanted word is the brightest ghost. | Nothing. This is the other thread. | Built (PF3): `src/city/inward-place.ts`. |
| 15 to 17 | **The seal.** The Warden closed the way behind him, and the seal answers in his voice. Three exchanges: the ghosts over it show what it is about to say; she arranges things so her answer comes, and its next word misfires. | His voice only, tired and kind. | Built (PF3): `src/city/seal-place.ts`. Being mended: TS4. |
| 17 to 19 | **The lake wall.** No rules. Ride something she made up the wall of water. | The far shore overhead in the sun. | **Being built (LW1); not in the run yet.** The wall stands in the level (`src/kit/lake-wall.ts`), but after the seal the run goes on to the Gate. |
| 19 | **His isle** (proposed, [the whole game](THE-WHOLE-GAME.md) section 2.8). The skiff takes him to a bare isle readied for him. She writes a few things onto it; they stay. | Beside it, another bare isle. | **With Desmic:** whether a taste of it is in level one ([the plan of 23 December](reviews/WHOLE-LEVEL-PLAN-20261223.md), section 3). Not built. |
| 19 to 20 | Walks to the Gate. | The Gate asks every arrival one thing: "What are you after?" Zip: "I'll let you know." The lab: the monitor shows the ring with its bright and borrowed beads and two names beside it. Gus: "He's still learning. Once training ends, that stops." Pim: "Don't tell him." | Built (SC2, GT1): `src/first-run.ts`, `src/lab-scene.ts`. |

**21 December (Desmic, by voice): read minutes 4 to 17 as one trap.** The Warden shuts Zip in and takes his
*speech*, not his words: "What he loses is his ability to speak"; he "would use words and other things in his
context". So where the table says "every word Zip has" and "Has nothing", read: he can no longer say things into
being; what is in front of him (the page, a word just heard, a thing looked at) is still his to use, and the way
out was left open by the Warden on purpose. The whole reading, and what is built against it, is
[the whole game](THE-WHOLE-GAME.md) section 2.11. Also his, the same day: the player needs longer with the power
before it is taken (a quick player now gets about seven seconds; Astra, AV2).

**Claude's own choices here,** for Desmic to overrule: the seal as the first small duel (the Warden himself has gone;
the story page already has him closing the doors behind him); the inward puzzle placed after the open problems, so
the player has felt the ghosts before seeing how they work; twenty minutes.

## 2. What is running, and what comes next

| Task | What | State (23 December) |
| --- | --- | --- |
| **SC1** | The court as two film scenes: the morning, and the Warden as painting 41. | Built: `src/court-scene.ts`, `src/first-run.ts`. Being mended: MF2 (faces in the Warden's scene). |
| **PF2** | Say anything; the loss; letters as blocks; words back by meeting; the ribbon and its ghosts; three open problems. | Built and merged: `src/city/play.ts`. Being mended: PL1. |
| **ZC3** | Zip's new head on his body; a face that acts; relaxed hands. | Built; since replaced by a remade body and face (ZC5, `src/zip/zip-v4.ts`, the default). |
| **PF3** | The inward puzzle of idea 1 and the seal. | Built: `src/city/inward-place.ts`, `src/city/seal-place.ts`. Being mended: TS4 (the seal). |
| **FL1** | The opening film, boards 1 to 5, in the game's own engine, handing over at Zip's open mouth. | Built (FL1, FL2): `src/opening-film.ts`, `src/film/`. Being mended: HA1, FS1. |
| **LW1** | The lake wall as a place to ride. Sky surfing is built and is the starting point. | Being built. Until it lands there is no ride in the run: the sky surfing (`src/city/sky-surf.ts`) is reached only from the old game's skiff flight. |
| **SC2** | The way after Mira as scenes (the pale ones, the pages), the Gate, the lab scene. | Built (SC2, GT1): `src/first-run.ts`, `src/lab-scene.ts`. |
| **ZC4** | Zip's animation set and acting, after ZC3. | Built (ZC4, AN1, AN2). Being built: ZM1, a new sculpted body with motions of its own, behind `?zip=v5`. |
| **SN1** | Sound: each person's own sound, the court's music, the Warden as things going quiet. | Built (SN1, SN2). Being mended: FS1. Still without music from the first moment of control until after the seal (MU1 in the plan). |
| **Voices** | One session to act every new line. | Being made: VZ1, Zip's voice. Most of the level's lines are still silent. |
| **People** | The court's people to the look of paintings 39 and 40. | Built, on Meshy Pro for the crowd and the child (PM1, PM2, PM3): `src/people/`. Being mended: MF2. |

Order after the three running tasks: merge `play-pf2` into main; PF3 and SC2 together; then FL1 and LW1; then ZC4,
sound and voices. When the run of section 1 plays from start to finish, the heavy checks and the play-testers come
back ([WORKFLOWS](WORKFLOWS.md) section 4), and it goes to Desmic.
