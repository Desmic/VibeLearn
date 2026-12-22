# The whole first level: the gap list (23 December 2026)

Made by the workflow described at the top of [the plan](WHOLE-LEVEL-PLAN-20261223.md). 181 gaps that a refuter could not knock down, by lens, the heaviest first. **Read, not watched: confirm each in the running game before building on it.** "promised" is where a page or the owner says it; "found" is what the committed code has; "checked" is the refuter's evidence.


## story (13)

### Mira has no scene with Zip before she gives herself up for him and the town.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md section 3: 'Mira's word game is the custom for welcoming an arrival'; section 7, Want: 'It is this year's first line, which she cannot finish and let the wind have.'; docs/THE-WHOLE-GAME.md 2.9: the arranging game is 'played with her in the court before the Warden comes'.
- **found:** Her first line in the run is 'He wants the new words.' (src/worlds/first-words-run.ts:111), already inside the Warden's scene. TASK-LX1-NOTES.md, the list of every line a player can meet, gives her only two lines (92, 93), both there. Before that she stands at the outlook (src/painted-life.ts:170, position 5.3,-10.95), is set quiet (src/story.ts:224) and can only wave once, wordlessly, if Zip comes within 4.6 m (src/painted-life.ts:328-330). Her old morning lines are gated off on the city level (!cityLevel, src/story.ts:458 and 1709). Catching her page only sets a flag (src/first-run.ts:628). At step 'come' she is placed beside Zip by a cut (src/first-run.ts:183-186).
- **what a player misses:** The player loses a stranger. They may never have seen her, never heard her, never played the word game with her or given her the page back, so the biggest emotional turn of the level has nothing under it.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/city/play.ts`, `src/painted-life.ts`, `src/worlds/first-words-story.ts`, `src/worlds/first-words-voice.ts`
- **needs:** a voice for new Mira lines; eyes on the RTX for a new two-person scene
- **checked:** Checked at HEAD. src/story.ts:224 sets her quiet; src/painted-life.ts:328-330 leaves one silent wave within 4.6 m. Her first line is 'refuse' at 36.8 s of the Warden's scene (src/worlds/first-words-run.ts:111), and first-run.ts 'come' places her beside Zip by a cut. She is prepared for by name only: passers say 'Mira was up all night over one line' and 'Mira's writing this year's first line' (src/worlds/bellweather-lines.ts:13, 20), and Zip calls 'Mira's page!' (src/worlds/first-words-play.ts:157-158). Nobody gives the page back. No running brief covers it: MF2 is faces inside the Warden's scene only. One softening: THE-WHOLE-GAME 2.9 says the arranging game 'can be' played with her in the court, a proposal rather than a promise; THE-STORY section 3 still makes the word game the welcome custom.

### The quiet breather on the wall of water is not in the run.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md section 7: 'Breather | The sky lake | No rules.'; docs/FIRST-LEVEL-BUILD.md minutes 17-19: 'The lake wall. No rules. Ride something she made up the wall of water.'; docs/DIRECTING.md section 7: 'A quiet beat follows every spectacle'; owner, 19 Dec, docs/DECISIONS-20261210.md:545: 'So that people can do fun activities like surfing, next level kind of surfing on that.'
- **found:** After the seal the run goes to the crossing and then the held Gate scene (src/first-run.ts:694, toGate at 290-300). The surfing code (sky-surf.ts) is reached only from the old skiff flight (src/story.ts:27, 1467), which the run never boards. The opening film shows people riding the wall (riders: 6, src/worlds/first-words-film.ts:44). FIRST-LEVEL-BUILD marks LW1 'not started' and docs/briefs has no LW1 brief.
- **what a player misses:** The film shows people surfing a wall of water and the player never gets to. After loss, dark, locks and the duel there is no joyful release before the ending.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/sky-surf.ts`, `src/story.ts`
- **needs:** eyes on the RTX, ears; possibly the owner's word on how long it is
- **checked:** The only import of the surf is src/story.ts:27 (./city/sky-surf, not src/sky-surf.ts), used in the old Blossom flight's `bank` (about story.ts:1467). src/first-run.ts goes from the seal to toGate(). DECISIONS-20261210.md:545-547 keeps the wall for surfing and calls it 'already the first level's breather'; that was true of the 17 Dec route, not of today's run. FIRST-LEVEL-BUILD.md row 17-19 lists LW1 as 'not started', and docs/briefs has no LW1. No newer note drops it. The only release after the seal is up to 26 s of free speech before the white (first-words-run.ts aloud.silent).

### After the loss, nothing says or shows that Zip is going after Mira, and she leaves the story.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md section 7, Test: 'Zip goes after a friend and after an answer he did not have.'; docs/THE-WHOLE-GAME.md 4.3: Mira's 'pages are the trail between'.
- **found:** She goes south toward the Warden over the lake (Warden at z 17.5, src/worlds/first-words-run.ts:48; her walk is +z, src/first-run.ts:222), while the way on runs north to about z -63 (src/worlds/first-words-run.ts:142). The one thread is loose pages along the way (PLAY_PAGES, src/worlds/first-words-play.ts:244-248; src/city/play.ts:894). The last lines about her are the page he reads ('“{w}.” Mira wrote that. I have one word.', src/worlds/first-words-play.ts:166) and 'Her page. All this time.' at the shell's opening (src/worlds/first-words-pieces.ts:82). None names a wish to find her. TOWN_AFTER holds 'Mira traded herself for our voices. Bring her home.' (src/worlds/bellweather-lines.ts:25), but it is absent from LX1's list of lines a player can meet. The Gate, lab and last picture data hold no trace of her (src/worlds/first-words-run.ts:134-153).
- **what a player misses:** Mira's pages do lead north, the first one says 'meet me by the long bridge', and the gardener says the Warden passed that way. But she is seen walking south to him over the lake, no line, look or shot makes finding her Zip's wish, and from the seal's opening to the last picture nothing remembers that she was taken or that she can be got back.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/worlds/first-words-play.ts`, `src/worlds/bellweather-lines.ts`, `src/city/play.ts`
- **needs:** a voice if a line is added; eyes on the RTX
- **checked:** The trail is built and is hers. The page at his feet reads 'Kite day! meet me by the long bridge — Mira' (src/city/play.ts:825-833), and eight more copies of that same sheet lie along the way north and lift ahead of him (PLAY_PAGES, src/worlds/first-words-play.ts:241-248; play.ts:894-921). The gardener says the Warden went that way: 'It went dark when he passed' (first-words-play.ts, source `gardener`). Refuted: that she drops out at once, and that north has no link to where he went. Not refuted: TOWN_AFTER ('Bring her home') is dead in the run (only story.ts afterAttack sets life.after; LX1 notes section 9), no line or shot states a wish to find her, and nothing after the last page at z -55.6 names or shows her at the Gate, the lab or the last picture. The WHOLE-GAME quote about pages as 'the trail between' is about the worlds, not this level.

### The stake (surpass the Warden or not be kept) is said once over black and does not return.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md section 1, owner: 'Needs to surpass Warden in all areas. So that it can survive.'; section 5: 'The player knows from the lab scenes. The Warden knows: it is his fear.'
- **found:** It is stated in the opening black only (src/worlds/first-words-film.ts:19-21: 'So this one beats him at everything. Or we don't keep it.'). The closing lab lines are about learning (src/worlds/first-words-run.ts:134) and the monitor shows two names and runs without a comparison or a threat (src/worlds/first-words-film.ts:196). The lab cut-ins that carried it, such as 'Why is v14 drawing more power?' / 'It's looking at v15.', are tied to old-game moments (src/worlds/first-words-lab.ts:20-41). In the run, the Warden's lines never show that he fears being replaced.
- **what a player misses:** That Zip must beat the Warden or not be kept is said once, over black. Later there are only echoes: the seal's three lines, a passer's line, two names on the monitor. None of them brings back the danger to Zip, shows the Warden's fear of being replaced, or tells the player how Zip did against him at the end.
- **files:** `src/worlds/first-words-run.ts`, `src/worlds/first-words-film.ts`, `src/lab-scene.ts`, `src/worlds/first-words-lab.ts`
- **needs:** the owner's taste on how plainly it is said; voices for Gus and Pim; eyes
- **checked:** The threat itself is only in src/worlds/first-words-film.ts:19-21. The comparison does return: the seal, in the Warden's voice, says 'You again. Or one like you. Turn back; it's kinder.', 'You finish my sentences. I used to do that.' and 'Then go. I hope it goes differently for you.' (src/worlds/first-words-inward.ts SEAL_LINES), which the reader missed. A passer says 'There was one before you. Quiet one.' (bellweather-lines.ts:16). The closing monitor sets ZIP run 15 beside WARDEN run 14 with 'Once training ends, that stops. / Don't tell him.' (first-words-film.ts LAB_END.names; first-words-run.ts:134). THE-STORY section 5 also keeps Zip himself ignorant until late.

### The scenes that carry the story outside Zip and Mira have no voices: the lab, the seal, the Gate and the town.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/OPENING-STORYBOARD.md board 1: 'Two tired voices'; docs/FIRST-LEVEL-BUILD.md minutes 15-17: 'the seal answers in his voice'.
- **found:** src/worlds/first-words-film.ts:14 says 'plain text (no voice clips exist)'; src/worlds/first-words-inward.ts:131 says 'Silent until the voice session.' TASK-LX1-NOTES.md (22 Dec) counts 142 meetable lines, 14 with a clip. Lab 1-3 and 141-142, Gate 94, seal 131-133 and town reactions 24-36 have none. Brief VZ1 covers only Zip. Clips were not re-counted after 22 Dec.
- **what a player misses:** Known and cast, but nobody is assigned to act them: the seal (meant to be the Warden's own voice), the Gate's question, the gardener and most town lines, and Gus and Pim's two closing lines are silent. VZ1 covers Zip only. The opening lab lines are now deliberately typed on screen, so they are not a missing voice in the same way.
- **files:** `src/worlds/first-words-voice.ts`, `src/worlds/first-words-film.ts`, `src/worlds/first-words-inward.ts`, `tools/voice.mjs`
- **needs:** voices (Gus, Pim, Gate, the seal in the Warden's voice, some townspeople); ears
- **checked:** The silence is real but already on record: ledger row D1222-19 (qa/found-20261222.md:174) counts 5 town barks, 11 pool and seal lines, the gardener, the bell woman and the Gate's question; STATE 23 Dec 03:52 says '128 of 142 lines are silent'; LX1 (22 Dec) gave every silent line a speaker and a direction. The opening lab is now directed as typing: SB1 (STATE 23 Dec 00:11; src/film/lab-first.ts) has Gus and Pim's lines type themselves in, with Pim starting and deleting drafts, so reading them there is the newer design. No clip was added after 22 Dec 20:57 (git log public/voice). No brief acts any voice but Zip's.

### Zip only wears faces while Mira goes; he never reaches for her or tries to speak.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/DIRECTING.md section 4: 'Zip is the lead actor.'; docs/THE-STORY.md section 3: 'Losing it leaves Zip thinking and acting, but mute.'
- **found:** From the drain to the loss his part in the run is expressions and where he looks (src/first-run.ts:205-226). The older scene had a reach (reachMira, src/story.ts:1650) and a shout that comes out broken ('MIR— kkzzht… krrsh…', src/worlds/first-words-story.ts:91). Neither is in the run's steps (src/worlds/first-words-run.ts:97-123). His first failed word is left to the player afterwards.
- **what a player misses:** His voice going is staged (the word turns white, his body goes dark, an inner line), but the player never sees his mouth open on nothing, and from Mira's offer until she is gone he makes no move toward her: he only looks, then bows.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`
- **needs:** eyes on the RTX, ears, one Zip take (VZ1 has chosen his voice but does not add this beat)
- **checked:** src/first-run.ts steps drain to loss give him only express(), feel and zipLook; reachMira (src/story.ts:1650) belongs to the old attack. That half stands. But the taking of the voice is in the scene: at 'drain' play().lose() turns the half-made line white (src/city/play.ts:840-852), zipVoice(true) turns his body near black (quality/av5/c/whole-1920/drain.jpg, 233 to 234 s), and 1.4 s later he has '…I'm still in here.', directed as 'in his own head, not aloud: after the mouth has opened on nothing' (first-words-voice.ts:156). TASK-RP1-NOTES.md:152 admits 'no open mouth is to be seen'. MF2 has the faces and staging of this scene, but no reach or failed shout is among its rows.

### The people who choose to go with the Warden never get a shot.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 4.3, first world: 'Some people follow him by choice and stay pale.'; docs/FIRST-LEVEL-BUILD.md: 'The pale ones sit where the Warden left them, at ease, making nothing.'
- **found:** Two people, the old man and a friend, take a 1.6 m walk at .45 m/s (follow, src/worlds/first-words-run.ts:58). It starts at step 'fall' (src/first-run.ts:221), during the shot from behind Mira toward the Warden (src/worlds/first-words-run.ts:87, 118), and is over before the cuts to 'loss' and 'after', which are on Zip's face. No shot is made for them. Afterwards their performances stop and they stand idle (src/court-scene.ts:233, 244). The old man is the same person the film introduced on board 4.
- **what a player misses:** The most frightening idea in the story, that people want what he offers, happens without the camera noticing. The film's old man never gets his pay-off.
- **files:** `src/worlds/first-words-run.ts`, `src/first-run.ts`, `src/court-scene.ts`
- **needs:** eyes on the RTX
- **checked:** src/worlds/first-words-run.ts:58 and first-run.ts 'fall': the 1.6 m walk at .45 m/s takes about 3.6 s, inside the shot 'walk' (47.7 to 53.5 s), which stands behind Mira facing the Warden. Astra's frames of that shot (quality/av5/c/whole-1920/loss.jpg, 247 to 250.75 s) show Mira and the Warden, not the two. Then come Zip's face and the wide on Zip. No step is aimed at them. The old man is seed 111 both in the film and the court. The one softening: the court's ordinary close-in can still come near the old man afterwards, standing idle (first-run.ts tickEarly comment; court-scene.ts:192, 254), which shows him pale but not choosing.

### The player cannot see that the Warden shut Zip in, or that he left the opening on purpose.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md section 4, owner: 'He purposefully gives an opening in that puzzle so that it can be solved.'; docs/THE-WHOLE-GAME.md 2.11: 'A player who looks back can see that he left it'.
- **found:** At step 'after' the Warden is hidden first (W.show(0)) and then the trap closes (src/first-run.ts:227-231), with the lens close on Zip (src/worlds/first-words-run.ts:77). That the opening is his is stated only in a code comment (src/city/trap-place.ts:12). No gesture, look or light of his touches the page or the thin place.
- **what a player misses:** The shell reads as a thing that happens after he has gone. The hint that he is letting Zip through, which makes him more than a villain, is lost.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/city/trap-place.ts`
- **needs:** eyes on the RTX
- **checked:** first-run.ts 'after': `if (W) W.show(0)` runs first, then trap.close(). Astra's frames show an empty court for about 4 s and then the shell already standing in the player's view (whole-1920/loss.jpg, 253.75 to 258.25 s). trap-place.ts:12 is a comment; placePage() moves the page to the seam with no hand or light of his. TS1 and TS2 made the thin place findable (breath, light, page), and 'Her page. All this time.' (first-words-pieces.ts:82) lets a player look back, but it points to Mira, not to him. 'Nobody says so' in THE-WHOLE-GAME 2.11 forbids saying it, not showing it. TS4 covers answers to a right player and the lens at the shell, not who closed it; MF2 covers faces.

### The level stops on a title and holds there, with no pull toward what comes next.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md section 5: 'The demo ends on the question'.
- **found:** lastPicture() walks Zip on and puts up 'Bellweather / The First Words' over the theme (src/first-run.ts:302-306; src/worlds/first-words-sound.ts:197). Input stays held in phase 'end' (src/first-run.ts:587) and nothing further is scheduled there. The file's header calls it 'The end of the run for now.' (src/first-run.ts:24). src/lab-scene.ts, at finish(), says 'the supervisor decides what follows'. The last picture shows neither Mira, the Warden nor the town he left.
- **what a player misses:** The ending has an intended last image and an unfinished thread in Pim's 'Don't tell him', but once the name is up nothing more happens: the player is held for good, with no credits, return to the title or invitation, and the ending raises neither Mira, the Warden's fate nor a glimpse of the next place.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/lab-scene.ts`
- **needs:** the owner's decision on the last image and what follows it; eyes
- **checked:** GT1 (STATE 22 Dec 19:59) made the last picture on purpose: Zip goes through the Gate and on, the name fades in, the theme returns, replacing a black end (G03). The lab lines before it are a hook: 'Once training ends, that stops.' / 'Don't tell him.' (first-words-run.ts:134). Right: lastPicture() in first-run.ts schedules nothing after the name, phase stays 'end' and `frozen` holds the player for good; only Escape's pause menu (main.ts) still works. The quote is misread: in THE-STORY section 5 'The demo ends on the question' means whether Zip lets them archive the Warden, which the ending never raises.

### Nothing kind that Zip does reaches a person as a scene before the loss.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/OPENING-STORYBOARD.md board 7: 'He gives her the absurd thing he made. She laughs, truly, and her hand goes to her chest' (its later note says boards 6 and 7 happen in the game, directed); docs/FIRST-LEVEL-BUILD.md minutes 2-4: 'The old woman laughs at his absurd gift and means it.'
- **found:** The run calls the court's offer with no object: offer(at, null, 9) (src/first-run.ts:637). The branch where someone takes the thing and keeps it needs an object (if (obj && radius < 1.3), src/court-scene.ts:313-317), so it does not run from there. What is left is whoever is nearest looking and laughing for a few seconds. It is not the old woman in particular, and no shot is set for it.
- **what a player misses:** Zip was made to help people, and the player never sees one person changed by something he gave. The first loving beat of the script is a passing reaction.
- **files:** `src/first-run.ts`, `src/court-scene.ts`, `src/worlds/first-words-court-acting.ts`
- **needs:** eyes on the RTX
- **checked:** src/first-run.ts:637 calls offer(at, null, 9). In court-scene.ts offer(), the keep-in-hand branch needs `obj && radius < 1.3`; the only caller that passes an object is the older path at src/main.ts:1087, not the run. What the run gives is the nearest actor within 3.2 m looking and laughing for about 3.3 s, a sitter who claps, and town barks (PLAY_TOWN). The old woman's hand to her chest (first-words-court-acting.ts:263-270) follows the rider's story, not Zip's gift. Storyboard draft 4 hands boards 6 and 7 to the game, 'directed, around the thing she made'. No brief covers it.

### The morning saying, which the Warden's accusation rests on, is never seen or heard.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** docs/OPENING-STORYBOARD.md board 4: 'the whole town says its morning saying together… for a moment the street is one voice.'; docs/THE-STORY.md section 4: 'the town says itself again every morning'.
- **found:** His offer names it: 'Every morning you say yourselves again so that you will not hear that.' (src/worlds/first-words-story.ts:72). Board 4 in the film data has only the old man and his flowers (src/worlds/first-words-film.ts:72-81, 138-144). No saying appears in LX1's list of meetable lines, and a search of src/film/cast.ts for the morning, bells or a chorus finds none. src/film/film-sound.ts was not read.
- **what a player misses:** His sharpest line refers to something the player has not witnessed, so it passes as poetry when it should sting.
- **files:** `src/worlds/first-words-film.ts`, `src/film/cast.ts`, `src/film/film-sound.ts`, `src/worlds/first-words-court-acting.ts`
- **needs:** a chorus of voices, ears; eyes for the shot
- **checked:** I read src/film/film-sound.ts, which the reader had not: its header says 'Voices are synthesised vowels, never words'; bells() is a three-note phrase with no caller found in src; board 4's sound is wonder and laughter. A search of src/film, opening-film.ts, first-words-film.ts, first-words-sound.ts and court-scene.ts finds no saying or chorus of words. Astra's part C also reports no town bells in the film (STATE 23 Dec 04:21). The Warden's line is live and voiced (first-words-run.ts:102; first-words-story.ts:72). Nearest touch: passers talk of Mira writing 'this year's first line', which is the festival, not the daily saying.

### That Zip still thinks without a voice, and that the Warden can hear it, is one short line.

- **weight:** polish · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md section 3: 'a word engine goes dark, an awake mind keeps thinking'; 'Still thinking in there… I knew it.'
- **found:** The run has '…I'm still in here.' (src/worlds/first-words-play.ts:161). The written Stream lines are old-game data (src/worlds/first-words-story.ts:111-112), used from the old attack (src/story.ts:1493), which the run does not play.
- **what a player misses:** Zip's thinking goes on in many lines after the loss, but they appear in the same kind of bubble as his speech, so mute and speaking Zip read alike. In the court the Warden gives no sign that he hears him still in there; the nearest is his line at the seal, much later.
- **files:** `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/worlds/first-words-play.ts`
- **needs:** a voice, ears
- **checked:** RP1 (STATE 22 Dec 20:57; TASK-RP1-NOTES.md:42) cut the line to '…I'm still in here.' on purpose, 'the most human thing he says in the level', so the shortness is a newer choice. His mind is also plain through the whole mute part: some twenty lines between the loss and the seal ('I have one word.', '…Hello?', 'Rude.', 'Wait. I know this one.'; first-words-play.ts:161-173, first-words-inward.ts). The Warden's voice does answer him at the seal: 'You finish my sentences. I used to do that.' Right: the Stream lines ('Still thinking in there… I knew it.') are old-game only, and in the court he shows no sign of having heard.

### The ring Zip and the Warden share is never deliberately framed together.

- **weight:** polish · **size:** small · **how sure:** to check · **refuter:** stands
- **promised:** docs/THE-STORY.md section 3: 'the film shows the two rings in one frame when it matters.'
- **found:** The scene's shots of both stand behind or beside Zip looking at the Warden (either, wide: src/worlds/first-words-run.ts:67-68), or face Zip with the Warden out of frame (stung, loss). None is described or aimed at the two chests. Whether a ring on Zip's back shows by chance in 'either' was not checked on screen.
- **what a player misses:** The player is not given the picture that says these two are the same kind of thing.
- **files:** `src/worlds/first-words-run.ts`
- **needs:** eyes on the RTX
- **checked:** No shot in first-words-run.ts:62-95 is aimed at both. I looked at Astra's frames of the scene (quality/av5/c/whole-1920/joke.jpg 210 to 223 s, drain.jpg 224 to 236 s): in 'low', 'either' and 'wide' the Warden's pale ring is large in the sky while Zip is seen only from behind at the frame's foot, no ring visible on him; in 'joke', 'refuse' and 'stung' Zip's ring shows and the Warden is out of frame. The built Warden's ring also stands behind him (warden-figure.ts:48-90), not in his chest as THE-STORY [33] says, which makes the likeness harder to read. Polish weight is right.


## play (15)

### When all his words come back there is nothing to do with them: the level takes control away within seconds.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.11, table row 'The way out': "his speech coming back as it opens, so the first thing said aloud afterwards is felt"; 2.1: "Everything, then nothing, then everything again, understood." (2.1 describes the whole game, but the level has the same shape)
- **found:** src/first-run.ts:631 gives his words back when the seal opens. Line 694 then goes to the Gate when he walks past z -55.2 (the seal is at z -47.7) or after a short wait. src/worlds/first-words-run.ts:133 has `end: { wait: 9, onto: -55.2 ...` and :164 `linger: 4`. toGate() (src/first-run.ts:290-299) holds the player, and everything after it is film. No problem, person or place between the seal and the Gate asks for a made thing. Ghosts on the say line then come from the fixed morning text again (play.ts:1204).
- **what a player misses:** The player earns back the best toy in the game and gets one word with it, on a bare walkway, before the picture goes white. The payoff is a close-up of Zip, not play. A top game would hand the power back somewhere large and let the player loose.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX; the owner's decision on where the free making happens (the way, the Gate isle or the court again)
- **checked:** HEAD src/first-run.ts:694: toGate() fires past z -55.2 or on a timer. src/worlds/first-words-run.ts: end.wait 9, aloud.rest 3.6, linger 4, silent 26. After the first word the player gets about 4 to 9 s more. toGate() (290-299) then holds the player. I found no problem, person or source between the seal (z -47.7) and z -55.2; only one of Mira's pages lies there (first-words-play.ts PLAY_PAGES, after:'seal'). The TS4 and PL1 briefs mend faults here (CR3a-03, CR3a-05) and add no play. THE-STORY.md section 7 also promises a Breather, "The sky lake, No rules", which is absent. Detail to add: a player who stays silent gets up to 26 s.

### After the route there is nothing to stay for: no return to the town, no contests, no isle of his own, nothing kept.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.8: "In the first level: a taste only. After the lake wall the skiff takes him to his bare isle; he can write a handful of things onto it ... and they are there when the player comes back." 2.6: "Contests belong to the people of each place". Desmic: "imagine minecraft but with words, magical no limit, funny, fun, immersive, fun events". (2.8 and 2.6 are Claude's proposals; the Minecraft words are his. 2.8's place in the first level is listed as open for him in section 6.)
- **found:** src/first-run.ts:302-306: lastPicture() teleports Zip, adds the 'cutscene' class and fades up the game's name. No control is given back after it. git grep over src for 'contest', 'bare isle' and 'isle of his own' finds only old-game lines (relay.ts, first-words-peal.ts). No localStorage or save call appears in src/city, src/first-run.ts or src/story.ts, so no made thing persists.
- **what a player misses:** The level is one walk to a title card. A scripted run from film to lab took 473 s (docs/STATE.md, 23 Dec 03:27) against the page's own "about fifty minutes" for a world. A player who loved making has no place, person or challenge to go back to and nothing of theirs is still there.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `a new place file under experiments/bellweather-arcade/src/city/`, `a small save module`
- **needs:** the owner's decision (how much of the isle, or free play back in the court with two or three contests, belongs in level one); eyes on the RTX; perhaps a few voices
- **checked:** HEAD src/first-run.ts:302-306: lastPicture() adds 'cutscene', walks Zip and shows the name; no code after it gives control back. localStorage appears only in settings, HUD, bench and kit/save.ts (old game's checkpoints), none of it for made things. 'contest' is found only in relay.ts and first-words-peal.ts. Weight caveat: the isle and contests are Claude's proposals. THE-WHOLE-GAME.md 2.8 leaves the full isle and contests to later worlds, and section 6 item 7 leaves the isle's share of level one to Desmic. The firm part of the gap is no free play and nothing kept after the ending. THE-STORY.md section 7 (Breather, "No rules") supports it.

### One word, 'bell', opens the shell, the dark and the door in a row, so three of the four problems become one.

- **weight:** blocks a whole first level · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.9: "There is never one right row"; 2.11: "the gap, the dark way, the door, each with several answers"; docs/START-HERE.md: "Puzzles make the player build or predict, never just pick."
- **found:** src/worlds/first-words-pieces.ts:76 shell `rings: .5`; src/worlds/first-words-play.ts:211 dark `rings: .5`; :217 door `rings: .5`. A bell always has rings 1 (:56, :61). The game steers him to it: the gardener lends 'bell' (:190), and EARLY sends 'bell' at the shell and rings at the dark and the door (src/worlds/first-words-run.ts:15, 18, 19). A lent word lasts four said words (play.ts:951), enough for all three. The bell picture is never used up. 'kite', the first word he gets back, also opens the door by itself (`flies: .5`, :218).
- **what a player misses:** The first thing that works keeps working, so there is no reason to look at the next place, gather another piece or put two together. The many answers exist in the data but a real player will not meet them.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/tools/wholerun.mjs`
- **needs:** none beyond code and data, then a blind player to see which answers people find
- **checked:** HEAD first-words-pieces.ts PIECE_TRAP.answers has sound rings .5. first-words-play.ts has the dark's echo rings .5 and the door's sing rings .5; PLAY_KIND_PROPS gives rings:1 to that kind. The gardener lends 'bell', and the bud 'chime' at [5.8, 6.2] gives it for good. BORROW_LIFE is 4 (play.ts). LN1's leftIn only stops a bell left standing from solving the dark by itself; he must say it again at each place. Astra's run (TASK-AV5-NOTES.md line 96) solved the dark by 'echo'. PL1 and TS4 do not change the answers. The gap crossing is the one place a bell does nothing.

### Two things put together never look like a new thing: only the last one is built.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.9: "Order changes the meaning. Bird then house is a birdhouse on a post; house then bird is a bird the size of a house. Rain then sun leaves a rainbow"; "Pieces join into words ... 'moon' + 'light' lights a dark stair". Desmic, 21 Dec: "you have two words cheer and full. You combine those, become cheerful, and you have that effect" and "kind of a puzzle that makes everything fun".
- **found:** src/city/play.ts:1332-1347 readRow/makeRow: the last thing is the head and is made exactly as it would be alone. Earlier things only add numbers to its property card (x .85) and to its name. The ghost of the row (:1349-1354) is likewise the head alone. The line said is always "A {a} {t}. It thinks it's a {a}." (src/worlds/first-words-pieces.ts:91). There is no table or rule for joins, no word pieces and no pair with a result of its own.
- **what a player misses:** Star then kite looks like a kite; bell then kite looks like the same kite. The player is told in a joke that they combined and sees nothing, so there is no urge to try odd pairs, which is where the fun of the arranging game was meant to be.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/kit/made-things.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`
- **needs:** eyes on the RTX; some new models or part rules for the best pairs
- **checked:** HEAD src/city/play.ts:1332-1355: readRow takes the last thing as head. makeRow builds that head alone, then raises t.props and t.label; rowGhost shows the head alone. There is no join table and there are no word pieces. Nothing lent is drawn or heard in the open: the timed strike in tick() asks t.kind === 'rings', so a 'bell kite' is silent outside the shell. The exception is not thing plus thing: a captured moment with a thing does show (run, lift, ring, clap; pieces-place.ts tickMovers), and modifiers show. PL1's CR3a-04 changes only when a row is judged.

### He cannot climb, walk on or bump into what he makes, except letter blocks and one kind of ride.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md: "Actions happen in the world at the place they concern" and the bar "feel: Zelda BotW/TotK"; docs/THE-WHOLE-GAME.md 2.2: "Say things into being and use them on open problems."
- **found:** src/city/play.ts adds a solid body only for the problem gates (:1065); members made at :246-253 get none. Height comes only from letter blocks (:1421). 'climb' is mapped to the ride act (src/worlds/first-words-play.ts:77), a fixed 9 s loop round the court (play.ts:722-727). Tower, ladder, steps, hill and wall are in the catalogue (kinds 'climbs', 'blocks') but he walks through them.
- **what a player misses:** Making is mostly for looking at. A player says 'tower' or 'steps' and cannot go up; says 'wall' and walks through it. The most obvious way to play with a world of made things is missing.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/kit/thing-world.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX (the lens on a high place, his feet on a made thing)
- **checked:** HEAD src/city/play.ts: solid.add appears only at :1065 (problem gates); standing height comes only from blocks.standAt. PLAY_ACTS maps climb to ride. src/dream/dream.ts has working code for it (solid at :306, standing on 'climb' things at :446-453), but it runs over dream's own `made` list, and with the play on, send() returns at :193 before anything is added. So the behaviour exists in the repo and the running level bypasses it, which should make the mend cheaper.

### The wheel and the row can be missed completely: nothing shows they exist and no place needs them.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md 2.11: "the row on the ring as the thing she works" and "the wheel as the one instrument for all of it". Desmic, 21 Dec: "a wheel sort of. And power wheel sort of thing. Which would be visually attractive".
- **found:** The wheel opens only by holding his chest ring or Space (src/city/pieces-place.ts:14-16, 192-198). git grep for wheel, Space and Hold finds no hint, first-use moment or control text for it in index.html, title.ts, hud-world.ts, first-words-hud.ts, first-run.ts or first-words-play.ts. Every place it helps is also answered by one spoken word (see 'bell'). It cannot be opened at the pool or the seal (`busy`, src/city/play.ts:1357).
- **what a player misses:** The wheel has only wordless cues: pictures of things he looks at fly into his chest, the ring brightens when a moment can be caught, and a slow tap on the ring opens the wheel by accident. Nothing says a hold does anything. On a keyboard Space is never hinted. No place needs a row, since one spoken word answers each, and it cannot be opened while the pool's or the seal's ring is open. A player can finish without using it.
- **files:** `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX; a blind player to see whether the hold is found
- **checked:** HEAD src/city/pieces-place.ts: the wheel opens on a .35 s hold on his chest or Space. No text, first-use moment or control list names it in index.html, main.ts's Controls tab, title.ts or hud-world.ts. There are wordless cues: a picture of a looked-at thing flies into his chest (gather-pieces.ts flights), and the ring brightens while a moment can be held (wheel.glow(gather.holdK)). The ring is also what a touch player taps to speak, so a slow tap opens the wheel. Every problem has a one-word answer, and busy() shuts the wheel while the pool's or seal's ring is open.

### Between the loss and the pool the next-word engine offers nothing: its suggestions are always filtered out.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.4: "The ghosts are his real next-word engine ... The first idea of the path is therefore in the player's thumb from the first minute" and "Priming is a skill. What he has just heard and what he stands beside change the ghosts."
- **found:** src/city/play.ts:923 starts the engine empty. In the court it reads only Mira's page (:1045), the gardener's lines (:964) and lone sign words (:1054, one word, so no pair to count). fanItems (:1204-1207) keeps a suggestion only if he already has the word. From the words he can hold, the pairs read are kite-day, long-bridge, bell-has, dark-when, and none of those next words are his. The four 'ghosts' he sees are just the words of sources within 5 m (:1210). The text written to feed the engine here, PLAY_TOWN_TEXT (src/worlds/first-words-play.ts:198-199), is not imported or read anywhere.
- **what a player misses:** On the stretch where he has only what is in front of him, the likely next word never appears. The idea the level is built on is shown at the pool and the seal and is a name only in the court.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX (are the ghosts noticed on a phone-sized picture); lines from townspeople worth overhearing
- **checked:** HEAD src/city/play.ts fanItems: allowed() needs canUse(w) in phase 'words'. The engine reads only Mira's page, the gardener's line(s) and one-word signs. Checked every word he can hold there (kite, long, star, dark, bell, leaf, bright, bird, many, tiny): the only pairs are kite-day, long-bridge, dark-when, bell-has, and none of those next words is his. The gardener's repeat lines (EARLY.again) add none. PLAY_TOWN_TEXT is defined at first-words-play.ts:199 and used nowhere (git grep). What the ghost row does show is words he already has, when their source is within 5 m.

### In the free morning the ghosts come from a fixed 13-sentence text and nothing the player does or stands near trains them.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md 2.4: "the likeliest next words given what is on his ribbon and what is near him"; "Wanting 'ring', the player goes and stands by the bell."
- **found:** src/city/play.ts:1193 `allEngine.read(PLAY_ALL_TEXT)` is the only read that engine ever gets (text at src/worlds/first-words-play.ts:272-275). The words of nearby things come from `sources`, which setupSources() fills only at the loss (play.ts:870, 1005), so standing by the bell in the morning changes nothing. With no line begun and nothing said yet there is no context and so no engine ghost at all (:1205-1207). Before the pool the ghosts are put in alphabetical order (:1213).
- **what a player misses:** In the free morning the next-word counts never change: allEngine reads one fixed text once, and neither what he says nor the town's own bells, kites and people alter what is likely. Two things do move the row: his last word picks which of the fixed pairs show, and standing near something he made offers bigger, many and ride. So the player cannot find out that hearing or standing by a thing in the town makes its word likelier, which is what the pool asks for later.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX
- **checked:** HEAD src/city/play.ts:1193: allEngine reads PLAY_ALL_TEXT once and never again. setupSources() runs only in lose(). But in fanItems the context is the last word on the line or of his last sentence, and in phase 'all' standing within 6 m of a thing he made adds 'bigger', 'many' and 'ride' to the ghosts.

### A sentence with two things in it makes only the last one, and place words do nothing.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.5: "Things, qualities, size and number, and joiners are all of worlds 1 to 3"; Desmic: "imagine minecraft but with words, magical no limit".
- **found:** src/city/play.ts:142-143 `const head = heads[heads.length - 1]`: every earlier noun in a typed or spoken line is dropped with no sign, and :145-149 makes one thing. 'on' and 'onto' are listed as words that never carry meaning (src/worlds/first-words-play.ts:81). So 'a cat on a boat' makes a boat.
- **what a player misses:** In the minutes when "anything he says appears", the first natural sentence a player tries loses half of itself without a joke or a mark. It teaches one-word commands. This is the plainest way the no-limit promise breaks.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX (two things placed in one picture)
- **checked:** HEAD src/city/play.ts say(): head = heads[heads.length - 1], one makeCreature or makePainted call, and no line or mark for the nouns dropped. PLAY_STOP (first-words-play.ts) drops on, onto, into, over, under. dream.ts:193 hands every unblocked line to play.say, so no other reader catches it. Numbers are pooled as well: modsOf puts any count on the last noun.

### What a thing is made of changes its look and never what it does.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.5: "Does it hold? (weight against strength)", "the bridge sags and its strength mark flares"; docs/PLAY-FIRST.md: "a mirror beats a laser because mirrors reflect light"
- **found:** src/city/play.ts:281 takes properties from the thing's own word and kind only, and modsOf (:109-117) has no case for a material. PLAY_PROPS (src/worlds/first-words-play.ts:38-53) has no strength. `reflects` is defined at :44 and no rule or code reads it. The catalogue does carry materials with weakness (src/worlds/first-words-dream-words.ts, `candy ... weak: true`), but the play ignores it.
- **what a player misses:** A paper bridge carries him like a stone one, and a glass boat behaves as a wooden boat. A curious player who tests the world with materials finds that the adjectives are paint, so there is little to master.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/kit/word-kind.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX
- **checked:** HEAD src/city/play.ts modsOf handles size, colour, number, glow and float only. makePainted calls propsOf(r.thing, kind), so the material word never reaches the card. PLAY_PROPS has no strength; `reflects` appears once in src, at its definition (first-words-play.ts:44). In first-words-dream-words.ts the `weak` flag has no reader in play.ts. Size, count and glow words do change what a thing does, so the gap is about materials only.

### The problems are settled by a check on a list, then the crossing is played for the player.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md 2.5: "The world asks five questions, and nothing else decides an outcome"; docs/START-HERE.md "Puzzles make the player build or predict"
- **found:** src/city/play.ts:1106-1109: a problem is solved the moment a made thing, or Zip himself, is within about 3.5 m and its card meets a rule. Where the thing stands does not matter. At the gap, crossGap (:1159-1172) lays the span itself and then calls startRide for every answer, spans included, so he is carried over his own bridge in 3.4 s with no input. The stepping stones are an automatic hop too (:648-669). The code comment says "he walks it"; the code carries him.
- **what a player misses:** Judging an answer by a thing's properties is the design and is fine. What is missing is any doing: the thing counts from anywhere within about 3.5 m of the place (or of Zip), so it is never placed or aimed, and at the gap every success carries him over by itself (a 3.4 s ride even on his own bridge, or automatic hops on the letters). The biggest moment on the route is watched. The only thing to judge there is whether the word is long enough.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX (the walk, the lens, a fall that sets him back)
- **checked:** HEAD src/city/play.ts checkProblems (:1106) asks the thing's properties, not a list of words, and THE-WHOLE-GAME.md 2.6 promises this: "Any thing whose card answers it works". The crossing half is right: crossGap calls startRide for every answer, span included (3.4 s, no input), and stepping stones use tickHop. There is one measured condition: a dropped word must have enough letters to reach (ok / 'stones-short'), and a short span sags back.

### The morning holds one errand and then the Warden: nobody plays with him.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** docs/THE-STORY.md section 3: "Mira's word game is the custom for welcoming an arrival"; docs/THE-WHOLE-GAME.md 2.9: "the arranging game can be that game, played with her in the court before the Warden comes"; Desmic: "they want to play they want to invest their time in story as well".
- **found:** The only goal in free play is Mira's page, which comes loose after 4 things and 60 s, or by itself at 100 s (src/worlds/first-words-play.ts:108). The Warden comes from 90 s and at 270 s at the latest (src/worlds/first-words-run.ts:46). The town answers making with one of a dozen or so passing lines (first-words-play.ts:124-129) and a laugh or a clap (src/first-run.ts:637). No person in the new run asks for a thing, wants one, or keeps one. Mira's "I start, you finish" line survives only in the old game's voice list (src/worlds/first-words-voice.ts:82).
- **what a player misses:** The free minutes are a sandbox with one task. No child wants a dragon, nobody dares him, and Mira, whose loss is the story's wound, never plays with him while the player holds the controls. So there is less to miss when it is taken.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/court-scene.ts`
- **needs:** a few voiced lines; eyes on the RTX; the owner's decision on what Mira's game is
- **checked:** HEAD first-words-play.ts PLAY_PAGE.loose (4 made and 60 s, or 100 s alone); first-words-run.ts come 90 to 270 s. PLAY_TOWN is passing lines only. In court-scene.ts offer(), a sitter claps and a near person looks and laughs; first-run.ts passes obj null, so the code that lets a person keep the made thing is never used. Mira only waves, silently, once (painted-life.ts:328-329); her word game is only in the old voice list. PLAY-FIRST.md's 20 Dec section gives part 1 "One open problem", so the single errand is as designed. The missing playmate is still felt, and THE-STORY.md [19] calls the game the custom for an arrival.

### The power won at the pool is used in one place, a scripted three-line duel, and then the level ends.

- **weight:** weakens it · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md section 3, row 1, "Use it": "The whole of the first level; priming, for the rest of the game"; 2.2: "using the power 10" minutes; 2.7, Desmic: "So the words are like Pokemon."
- **found:** Ghosts switches on at the third lock (src/city/play.ts:928). The next things on the way are the seal (src/worlds/first-words-inward.ts:119-123, three fixed sentences with a fixed threat each) and the Gate film. In the duel he may only tap one of his own ghosts or touch one of two speakers (src/city/inward-place.ts:288-292, first-words-inward.ts:126-129). Nothing he has made, met or gathered has any strength there; a made thing cannot be used.
- **what a player misses:** See it and get it are built; use it lasts about a minute. The words he collected are not like creatures with strengths, because in the only fight they do nothing.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`, `experiments/bellweather-arcade/src/city/seal-place.ts`, `experiments/bellweather-arcade/src/kit/seal-duel.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** the owner's decision (does the duel take made things and gathered pieces in level one); eyes on the RTX
- **checked:** HEAD src/city/play.ts: onGhosts sets ghostsOn at the third lock. Next come SEAL.exchanges (three fixed openings, first-words-inward.ts) and the Gate. inward-place.ts sayGhost accepts only a word among his ghosts; the only sources there are the sleeper and the door. No made thing or gathered piece is read by seal-place.ts or kit/seal-duel.ts. After the seal ghostsOn still styles the fan, but nothing there asks for it. TS4 touches only the seal's faults.

### Two of the five kinds of piece, the town's signs and sketches, do not exist, and the wheel holds no powers.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md 2.10 table: a sign is "one of the town's glyphs of light, found in the air or given"; 2.9: "an inner ring of his powers, an outer ring of words that turns by kind, the ghosts nearest the thumb". Desmic: "we should not restrict the game to only one thing", "select your abilities and words".
- **found:** src/kit/gather-pieces.ts `PieceKind = 'word' | 'picture' | 'moment'` and src/worlds/first-words-pieces.ts:40-42 lists the same three. The six pictures each stand for a plain word (:8-15), so a picture of a bell and the word bell do the same thing. The wheel lists words and gathered pieces only (src/city/pieces-place.ts:119-123): no ghosts, no Ghosts power, none of bigger, many or ride as abilities.
- **what a player misses:** The wheel is a list of words, pictures and moments, with no place for powers: ride and the pool's Ghosts are not on it, and many, big and long sit there as plain words. Its ghosts are on the separate fan. A picture makes the same thing its word would; its one difference, that it outlasts the Warden and is never used up, is never shown. Signs and sketches as pieces of their own do not exist, but a player would hardly miss them; the missing powers are what he would feel.
- **files:** `experiments/bellweather-arcade/src/kit/gather-pieces.ts`, `experiments/bellweather-arcade/src/kit/piece-wheel.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`
- **needs:** pictures for the signs; eyes on the RTX
- **checked:** HEAD gather-pieces.ts PieceKind is word, picture or moment. But first-words-pieces.ts PIECE_WORDS puts many, big and long on the wheel, and readRow applies them. The town's glyphs of light on things exist as sources of words (PLAY_SOURCES kind 'sign'). A picture is not the same as the word: lose() clears met and borrowed but not gather.pieces, so a bell picture gathered in the morning survives the Warden and is never spent, and tools/wholerun.mjs opens the shell with it.

### There is no controller support, and voice beside the controls means opening the wheel and tapping a mark each time.

- **weight:** polish · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** Desmic, 21 Dec (docs/DECISIONS-20261210.md): "they can play the whole game using their controllers, keyboard, or mouse, along with their voice ... It will also amplify the emotion and play and fun."
- **found:** git grep for getGamepads or gamepad in src finds nothing. On the wheel, listening starts only from a tap on the microphone mark while the wheel is open (src/city/pieces-place.ts:236-241). The say line has its own mark, tapped after the line is opened (src/dream/dream.ts:21, 118). Walking or riding while speaking is not wired.
- **what a player misses:** A player who sits back with a pad cannot play. A player with a microphone stops playing in order to speak.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/dream/dream.ts`, `experiments/bellweather-arcade/src/kit/say-line.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`
- **needs:** the owner's decision on whether it belongs in the first review; a controller and a microphone to try
- **checked:** git grep on HEAD src finds no getGamepads or gamepad; DECISIONS-20261210.md, 21 Dec: "there is no game controller support yet". pieces-place.ts startMic runs only from a tap on the mark while the wheel is open; dream.ts startMic only from the mark on an open say line. On desktop the open line holds keyboard focus and main.ts:1354 ignores movement keys while an input is focused, so he stands still to speak. On touch the line opens with noKeys, so the stick may still work (not run). Desmic called voice with the controls "a nice addition", so polish is the right weight.


## what-any-word-becomes (18)

### Most of what a newcomer says comes out as the same small lilac worm with a question mark and the same sentence.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md, 'The first level, built around all his powers, then none', Part 1: 'Anything else appears as a creature made of its own letters in light, alive, and it behaves as the kind of thing it is'. docs/THE-WHOLE-GAME.md 2.8, Desmic: 'imagine minecraft but with words, magical no limit'.
- **found:** src/worlds/first-words-play.ts:28 fallback is only ['confused']; :58 and :70 give that kind one card, one plan (worm) and one colour (#c9b8ff); src/city/play.ts:261 shrinks it to .6; :145 is its one line 'A {w}? It doesn't know what it is either.' The space holds 478 words (first-words-dream-words.ts:23-122) and has no people, no feelings, no verbs and few animals. Traced: man, woman, baby, friend, mum, love, happiness, elephant, lion, snake, spider, wolf, ocean, island, forest, volcano, water, wind, night, coffee, burger, phone, computer, money, ghost, angel, pikachu, batman all land here: 63 of the 110 single words I tried.
- **what a player misses:** She says friend, love, elephant, ocean and gets the same wobbling worm and the same joke each time. The joke is good once. By the third word the promise 'say anything' reads as 'it does not know much', and the town built by speech feels small.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/kit/word-kind.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** Mostly data: a much larger word table (a few thousand common words given a kind), several confused plans and lines; then eyes on the RTX.
- **checked:** I ran the committed word data and kind reader with play.ts say()'s branch logic copied by hand, in memory. The space holds 478 words, 67 of them things with a look. friend, love, elephant, ocean, water, wind, night, ghost, man, lion, snake, spider, wolf, island, forest, volcano, coffee, phone, money, person and mira all return kind 'confused'. first-words-play.ts:28 has the only fallback; the line is 'creature-confused'; play.ts makeCreature scales it .6 and tickKinds adds the '?'. Small correction: the space does hold about 35 animals (dog, owl, whale, frog and so on), so 'few animals' is too strong; the commonest wild ones are missing. PF3 chose the confused creature for nonsense, not for ordinary words. docs/THE-STORY.md:306-311 says how many of a new player's words fail is 'still to be measured'. No running brief covers it. The all-powers minutes last between 90 and 270 s (first-words-run.ts:46), and typed words come back after the seal.

### The most wished-for things have no shape of their own: dragon, dog, horse, sun, fire, car, castle, person, robot, sword, pizza.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md Part 1: 'Something the game has painted appears as itself.' docs/THE-WHOLE-GAME.md 2.5: 'over a longer list of a few hundred common things, and letters for everything else'.
- **found:** 67 thing words have a look (src/worlds/first-words-dream-words.ts:126-136, :261-342); another 262 nouns are in the word table with no look and always become letters (src/city/play.ts:145). The game itself offers 'dragon' on the fan (first-words-play.ts:277 PLAY_STAPLES, :272-275 text) and has no dragon. Only 13 of my 110 single words had a shape. A flying dragon is seven blue letters in a row (quality/ln1/sheet-l4-1920b-f.jpg, 71-75 s).
- **what a player misses:** Letters for an unpainted word are the agreed design. What is thin is the handful of commonest wishes, above all 'dragon', which the game itself offers on the fan and in its ghost text, and 'dog'. They get lettering where a first-time player hopes for the thing. A few real models (dragon, dog, perhaps horse, fire, sun) would answer it, or stop offering dragon until it has one. It weakens the opening minutes; it does not block the level.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`, `experiments/bellweather-arcade/src/dream/dream.ts`, `experiments/bellweather-arcade/public/props/`
- **needs:** Models: perhaps 20 to 40 real ones for the commonest words, dragon and dog first; licence records; eyes on the RTX.
- **checked:** True: none of the eleven is in the 67 looks (first-words-dream-words.ts:261 on), and PLAY_STAPLES (first-words-play.ts, last line) offers 'dragon' on the fan. In quality/ln1/sheet-l4-1920b-f.jpg (71-75 s) the dragon is seven blue letters with eyes. But letters for anything unpainted is the agreed design, not a stand-in: PLAY-FIRST.md, 20 Dec, 'The first level', on Desmic's 'So let's build it'. The same page says 'A first area needs art only for what that area shows'. The WHOLE-GAME 2.5 quote is about how long a list the matcher reads, not about models.

### The things he does make are balls, boxes and cones standing beside a painted town.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** START-HERE: 'indistinguishable from a top game (feel: Zelda BotW/TotK; beauty: Arcane)'; 'Beauty, wonder and awe are the biggest aspect'.
- **found:** Of 67 looks, 58 are lists of primitive parts, 3 are small code makers and 6 are models: lamp, skiff, bell, chime, arch, loom (src/worlds/first-words-dream-words.ts:261-342), drawn in plain MeshLambertMaterial (src/kit/made-things.ts buildParts). The cat is two balls, two cones and a stick (:315); the statue is a box, a cylinder and a ball (:325); the tree is a stick and two balls (:288); the house a box and a cone (:312); the moon one ball with three bumps, and it reads as a blank pale disc against the tree in quality/ln1/sheet-l4-1920b-d.jpg and -e.jpg (LN1 added its seas in a later build).
- **what a player misses:** The magic itself is the cheapest-looking thing in the picture. A jury would take the cat, fish, tree, house and statue for placeholders.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`, `experiments/bellweather-arcade/src/kit/made-things.ts`, `experiments/bellweather-arcade/src/dream/dream.ts`
- **needs:** Models, or a painted shader and better sculpted shapes, for the commonest dozen first; eyes on the RTX. I saw the kite, boat, lantern, bird and moon in stills; the others I judge from their part lists.
- **checked:** Counted from the data: 67 looks, 58 part lists, 3 makers, 6 prop models. first-words-dream-words.ts: tree is one cylinder and two balls, house a box, a cone and a door box, tower a cylinder and a cone. In quality/ln1/sheet-l4-1920b-d.jpg and -f.jpg the moon is a blank disc, the boat a box with a cone sail and the bird small primitives beside the painted arch and tree. LN1 (d3c8b96) reshaped lantern, boat, star and moon only; the lanterns read well in those stills. No running brief covers the look of made things (WL1 is the place, ZM1 is Zip).

### Nothing she says ever changes the world: rain, snow, night, wind and music only add a bobbing word.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** START-HERE section 3, Desmic: the game 'should feel magical like being dreamed out using words'; docs/THE-WHOLE-GAME.md 2.8: 'magical no limit, funny, fun, immersive, fun events'.
- **found:** src/city/play.ts say() (:122-150) has three outcomes only: an act on the last thing, a creature, or a painted thing. There is no branch for sky, weather, light or music. Traced: rain and snow become a balloon of letters ('A rain! It floats.'); 'make it night', thunder and wind the confused worm; 'play some music' a bell of letters that strikes one note every 2.2 s (:1412); sun a ring of letters.
- **what a player misses:** No spoken word reaches the sky, the light or the weather, though 'rain', 'night' and 'wind' are natural things to try with a wish machine. This is a strong idea for delight rather than an unmet promise. One or two short, self-passing events (rain; night with the lamps lit; the gust that already exists called by 'wind') would give the opening a story to tell. It weakens the level; it does not block it.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/kit/soundscape.ts`
- **needs:** Four or five short world events (rain, snow, night with lamps, wind, music) that pass by themselves; eyes on the RTX and ears.
- **checked:** The code claim holds: play.ts say() ends only in an act, a creature or a painted thing. Traced: rain, snow and storm become floating letters; night, wind and thunder the confused creature; music a bell of letters. But no page promises weather by word in the first level. The quotes are the general vision (START-HERE section 3) and section 2.8, which is about the later isle. Rain and sun as effects belong to the arranging game (WHOLE-GAME 2.9, rule 2, a proposal). Made things do act on each other and on the page, and gusts already blow (thing-world.ts blow, every 8 to 13 s).

### Commands to the thing she has just made start over: 'make it red' makes an apple, 'make it blue' a fish, and 'more' does nothing.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md Part 1: 'Three acts the player will want back: bigger ... many ... ride it'. docs/THE-WHOLE-GAME.md 2.4: 'Say it again with one change.'
- **found:** A lone modifier goes to the catalogue's guess (src/city/play.ts:146-149 with first-words-dream-words.ts:239-240). Traced after a making: 'make it red' gives apple, blue fish, gold crown, glass lantern, green tree; 'make it glow' a confused worm called glow; 'make the dragon fly' a second dragon. 'more', 'go' and 'up' are listed as acts (first-words-play.ts:75-77) but also as fillers (dream-words :244), so they are stripped first and give silence; 'more cats' gives one cat. Only size, many and ride reach the thing.
- **what a player misses:** She makes a kite and says 'make it red', the most natural second sentence there is. An unrelated apple appears. The feeling of talking to a living world breaks at the second line.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`
- **needs:** none; eyes on the RTX for the recolour of a standing thing. If pointing words are being saved for a later world, 'it' as the last thing made can still work here, since 'bigger' already does.
- **checked:** Traced: make it red gives a guessed apple, blue a fish, gold a crown, green a tree, glass a lantern; make it glow the confused creature 'glow'; make the dragon fly a new dragon; more, go and up give silence (they are in both PLAY_ACTS and the fillers, and content is filtered before the acts are read, play.ts say()); more cats gives one cat. 'make it bigger', 'make it smaller' and 'make it fly' (a ride) do reach the last thing, so 'it' already works for some acts, which makes the colour failure odder. Pointers as a power are planned for later worlds (WHOLE-GAME 2.5), but that does not excuse an unrelated apple.

### 'Flower', the simplest word in the game, makes almost nothing visible.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md, 'What Zip can make': 'The ghosts of the first minute are those things, so a new player's first words work', and the flower is first in that list.
- **found:** src/worlds/first-words-dream-words.ts:311 maps flower to the 'bloom' maker. src/kit/made-things.ts:36-51 builds 14 flowers, each set to scale .01, and only userData.live grows them. The only caller of userData.live is that file's own list (:165, :214). dream.ts:262 calls MAKERS directly and play.ts never ticks live, so they stay at a hundredth of their size. It is also the engine's guess for 'three' and 'many' (:240). The kite's tail and string motion (made-things.ts:66) is lost the same way.
- **what a player misses:** She says flower, there is a chime and a sparkle, then bare paving, and Zip says nothing. She concludes that it does not work.
- **files:** `experiments/bellweather-arcade/src/dream/dream.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** none beyond a look in the game to confirm; I found no still of it
- **checked:** first-words-dream-words.ts maps flower to the 'bloom' maker. made-things.ts sets each flower to scale .01, and only userData.live grows it. git grep on HEAD finds userData.live read only at made-things.ts:165, in that file's own list. dream.ts buildThing calls MAKERS directly and only scales the whole; play.ts never ticks it, and compile.ts changes materials, not scale. 'three' alone also guesses flower x3. The lily at the pool uses the same call (inward-place.ts:54-57, mk.thing('flower') via play.ts:931), so its flower is probably missing too. Not in the ledger, and the only probe that says 'a flower' (sc1shot.mjs) leaves no note about how it looked. Not confirmed on screen.

### Greeting Zip or asking him a question gets no answer at all.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md Part 1: 'No word is refused.' START-HERE: 'Zip is funny'.
- **found:** The filler lists hold hello, hi, zip, me, who, what, where, why, how, you, are, can, yes, no (src/worlds/first-words-dream-words.ts:244; first-words-play.ts:81). In src/city/play.ts:126-148 a line made only of these leaves nothing to use and returns at :148 with no line, thing or mark; dream.ts:193 has only played his speaking sound. The authored line for a phrase that makes nothing (first-words-dream-words.ts:215) is never reached. Traced to silence: 'hello', 'hi zip', 'who are you', 'where am i', 'what is this', 'what should i do', 'what can you do', 'me', 'yes', 'why', 'everything'.
- **what a player misses:** The hero stands there waiting for her words, she says hello, and he ignores her. 'What should I do' is what a lost player types, and that gets nothing too.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** A handful of in-character answers or gestures (a wave, a look round, a shrug), and Desmic's taste on the lines.
- **checked:** Traced on the committed data: hello, hi zip, who are you, where am i, what is this, what should i do, what can you do, me, yes, why and everything all leave no usable word, so play.ts say() returns at 'if (!r.thing) { if (usable.length) ...; return; }'. dream.ts send() has only closed the line and played sfx.speak; L.nothing is never reached because the play returns first. 'help' gives a confused creature. Not in the ledger, not in PL1's or SB3's brief.

### Verbs never happen: jump, dance, sing, sleep, come here, stop and explode are all worms.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/DUEL-OF-WORDS.md, quoted in src/kit/letter-creature.ts:3-5: a creature 'which behaves as its verb says'. PLAY-FIRST Part 1: 'A made thing does something, for a reason.' (THE-WHOLE-GAME 2.5 leaves doings such as follow, carry and ring to worlds 6 and 7.)
- **found:** src/worlds/first-words-play.ts:74-79 holds only sizes, many and ride. jump, run, dance, sing, swim, sleep, explode, stop, sit, follow, come and help are not in the word table; each is the confused creature. 'sing a song' makes the word song.
- **what a player misses:** Verbs for size, number and riding work. Doings such as jump, dance, sing, sleep, stop and follow are held for worlds 6 and 7 by design, yet today they become a confused creature named after the verb. The felt gap is small: Zip himself could answer two or three of them (hop, dance, sing) as a joke, without giving away the later power.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** Existing or new Zip motion clips; the owner's decision on how many doings belong before worlds 6 and 7.
- **checked:** Traced: all of these, and 'follow me', give the confused creature. But 'grow', 'shrink', 'fly', 'ride', 'hop', 'climb' and 'multiply' are acts that work (first-words-play.ts PLAY_ACTS), so 'never' is wrong. WHOLE-GAME 2.5 deliberately leaves doings to later powers: 'Doings (follow, carry, ring) and pointers ... come with the powers that need them (worlds 6 and 7)'. PLAY-FIRST Part 1 names only three acts for this level.

### The painted things arrive without a word from Zip, and the jokes written for them can never be heard.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** START-HERE section 3: 'Zip is funny'; PLAY-FIRST: 'Anything he says appears and answers with delight' (rule 1, Toy).
- **found:** src/worlds/first-words-dream-words.ts:220-226 has lines such as 'A cat. It ignores me. Accurate.', 'A duck. It looks at me like I owe it bread.', 'A snowman. In this weather. Brave.' They are spoken only at dream.ts:216-217, but in the city level dream.ts:193 hands the line to the play and returns. makePainted (src/city/play.ts:277-306) speaks only for a guess, and PLAY_LINES.painted is '' (first-words-play.ts:147).
- **what a player misses:** An unknown word gets a joke and a real cat gets silence, so the better result has the poorer welcome.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** A pick of the existing lines through docs/RESPECT-THE-PLAYER.md; Zip's voice (VZ1).
- **checked:** dream.ts send(): 'if (play) { ...; play.say(text); return; }' runs before the 'made-' lines are read. makePainted in play.ts barks only when r.guessed; PLAY_LINES.painted is ''. So 'A cat. It ignores me. Accurate.', the duck and the snowman are unreachable in the level. RESPECT-THE-PLAYER (22 Dec) says silence is a line and forbids captions, so most painted things may well stay silent, but these are jokes, not captions, and an unknown word does get a line. His face shows delight at the first making only (first-run.ts:635).

### The town gives one general cheer: seven lines for every possible thing.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, the first twelve minutes: 'People react.' docs/RESPECT-THE-PLAYER.md 6: people are busy with their own lives and notice him sideways.
- **found:** src/worlds/first-words-play.ts:124-129: 7 lines for made, 3 bigger, 2 many, 2 ride, chosen at random (src/city/play.ts:68, :93) with no look at the word or its kind, so 'Oh, it has eyes.' or 'Does it bite?' can follow a bridge. court().offer is passed null for the thing (src/first-run.ts:637), so nobody ever takes it in their hands, though court-scene.ts:314-319 is written for that. The stills show 'Somebody write that down.' for moon, fire and lantern (quality/ln1/sheet-l4-1920b-d, -e, -f).
- **what a player misses:** One near person looks and laughs, and a sitter stands and claps, at everything he makes. But neither those gestures nor the seven random lines know what the thing is, and nobody ever takes it in their hands, though that is written (court().offer gets null for the thing). A fire, a dragon and a duck meet the same laugh and the same few sentences, which wears out in a handful of makings.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/court-scene.ts`
- **needs:** Lines and gestures by kind (flies, eats, lights, follows, blocks), later voices; eyes on the RTX.
- **checked:** first-words-play.ts PLAY_TOWN: 7 made, 3 bigger, 2 many, 2 ride, picked at random with no look at the thing (play.ts:68, :93). first-run.ts:637 passes null as the thing, so nobody takes it in hand. The stills show 'Somebody write that down.' repeated. But the reader leaves out that people do react in body: court-scene.ts offer() turns the nearest person within 3.2 m to look at it and laugh for about 3 s, and one seated person near stands and claps (:94-95, :248-250, :303-307).

### Anyone writing in another script or in emoji is told he said nothing, and accents are cut out of words.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md Part 1: 'No word is refused.'
- **found:** src/kit/utter.ts:233 splits on anything outside A-Z, a-z, 0-9; word-space.ts normal() strips the same. Hindi, Cyrillic, Chinese or an emoji alone gives r.empty and 'I said nothing. Nothing happened. Fair.' (dream.ts:192, dream-words :214). 'dragón' makes a creature called n, 'niño' one called o, 'piñata' ata, 'café' caf. Speech recognition is fixed to en-GB (src/kit/say-line.ts:181), and only 11 spellings are aliased (dream-words :245), so 'elefant' and 'casle' are strangers.
- **what a player misses:** She writes her name or a word in her own language, sees it lettered on the line, and he says she said nothing. The letter creature could show any script; the reader throws it away first.
- **files:** `experiments/bellweather-arcade/src/kit/utter.ts`, `experiments/bellweather-arcade/src/kit/word-space.ts`, `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`
- **needs:** A check that the brush face, or its fallback, draws the scripts well.
- **checked:** utter.ts freeWords splits on /[^A-Za-z0-9’']+/. Traced: a Hindi word, a Russian word and an emoji each return empty, so dream.ts says L.empty, 'I said nothing. Nothing happened. Fair.' dragón becomes creature 'n', niño 'o', piñata 'ata', café 'caf'. say-line.ts:181 defaults to en-GB. letter-creature.ts falls back to Georgia/serif, so other scripts could be drawn. Not in the ledger or any brief.

### The rude-word guard lets the obvious ones through as cute creatures with eyes, and blocks innocent phrases.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** src/worlds/first-words-dream-words.ts:173: 'the words he will not say (a short list; a phrase holding one makes nothing and is never shown)'.
- **found:** src/kit/utter.ts:236-240 matches four-letter entries only as whole words, or with ing, ed, er or s removed. Let through and lettered: motherfucker, bullshit, dickhead, cocksucker, n1gger, hitler, suicide, kms. 'suicide' is met with 'A suicide? It doesn't know what it is either.' Five-letter entries are searched with the spaces squeezed out, so 'open island' and 'my pen is blue' are blocked, and so is 'who reads'. 'pussycat', 'blood orange', 'blood moon', 'killer whale', 'cocker spaniel' and 'moby dick' are blocked too, all with 'Not saying that one.'
- **what a player misses:** A streamer's first dirty word becomes a blinking pet on screen, a person in a dark place gets a joke, and a child asking for a killer whale is told off.
- **files:** `experiments/bellweather-arcade/src/kit/utter.ts`, `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`
- **needs:** The owner's decision on tone, and on how Zip answers words of self-harm.
- **checked:** utter.ts isBlocked, run on the committed list. Pass and become the confused creature: motherfucker, bullshit, dickhead, cocksucker, n1gger, hitler, suicide, kms. Blocked: open island, my pen is blue, who reads, killer whale, pussycat, blood orange, blood moon, cocker spaniel, moby dick. The suicide line follows from 'creature-confused'. It is a fault of a built thing, but it is in neither the ledger nor any brief. The audience is 18 and over, so the self-harm answer and the slurs matter more than 'a child told off'.

### People and names: her own name, 'me', 'a friend', Mira and the Warden mean nothing to him.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md frames him as sent to help people with their inner questions; docs/PLAY-FIRST.md: 'the first word and the town's laugh are the player's'.
- **found:** 'me' and 'zip' are fillers and give silence (first-words-dream-words.ts:244). friend, mum, man, girl, Priya, Jake, Mira and warden are not in the table and give the confused worm, lower-cased, with 'A mira? It doesn't know what it is either.' (src/kit/utter.ts:233; first-words-play.ts:145).
- **what a player misses:** Typing her name is something many newcomers will do, and saying Mira while Mira stands there should at least turn her head. A small creature of her own name in light, greeted as a person, could be the moment she keeps.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** Desmic's taste on what Zip does with a name.
- **checked:** Traced: mira, warden, friend, man and person give the confused creature; me gives silence. No branch for names in play.ts say(), dream.ts or first-run.ts; court-scene only reacts to where a thing is made, not to its word. freeWords lower-cases, so the line reads 'A mira? It doesn't know what it is either.' No page promises it outright, so the weight is modest, but Mira stands in the court and is the person the level turns on.

### Letter creatures are one trick: ten flat arrangements of the same glowing plates, and one line per kind.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md Part 1: 'alive, and it behaves as the kind of thing it is (it carries, floats, lights, bridges, follows)'.
- **found:** src/kit/letter-creature.ts:82-95: ten layouts of the same camera-facing letter planes, with the same two eyes and beads; each kind has one fixed colour (first-words-play.ts:66-71) and exactly one line (:133-145). Kinds share plans too: eats and lights are both the halo, confused and follows both the worm, catches and bridges both the deck. A dragon, an owl and a bee are the same blue flapping row and all say 'Never met one. It flies, I think.' Nothing of the particular word (size, fierceness, voice) shows.
- **what a player misses:** Each kind does behave in its own way (flies and fetches, lifts, follows, rings, is eaten). What is thin is the particular word: within a kind every creature has the same size, colour, pace and single line, so a bee, an owl and a dragon are the same blue flapping row saying 'Never met one. It flies, I think.' Size and temper read from the word's own direction, and a few lines per kind, would keep it alive past the third or fourth.
- **files:** `experiments/bellweather-arcade/src/kit/letter-creature.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** Letters bent into an outline (neck, wings, tail), size and temper from the word's own direction, several lines per kind; eyes on the RTX and a sound of its own.
- **checked:** letter-creature.ts: ten plans, one letter size, two eyes and beads. PLAY_BODIES gives one colour per kind and PLAY_LINES one line per kind; bee, owl and dragon all trace to 'flies'. But the behaviour is more than an arrangement: flyers circle and fetch the page, floaters lift light things, followers trot after him, bells ring every 2.2 s, food hops to his hand and is eaten in three bites (play.ts tickKinds, :1412; thing-world.ts). So halo-as-food and halo-as-light, or worm-as-follower and worm-as-confused, act differently. Two of the ten plans, deck and wall, lie or stand as real planes, not billboards.

### Plurals make one: 'stars', 'kites' or 'dogs' gives a single thing.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md Part 1: 'many (a flock of them)'.
- **found:** src/kit/word-space.ts normal() turns a plural into its singular before anything counts it, and modsOf (src/city/play.ts:109-117) reads only number words. Traced: stars, kites, clouds, dogs, dragons each x1. LN1 mended 'twelve lanterns' but not a bare plural.
- **what a player misses:** She asks for stars and gets a star. A sky with a handful of them would have cost nothing and felt generous.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/kit/utter.ts`
- **needs:** none
- **checked:** word-space.ts normal() turns a plural into its singular, and modsOf in play.ts reads only number words. Traced: stars, kites, clouds, flowers x1; dogs and dragons one creature. 'many stars' gives 5, 'more cats' gives 1. LN1's change covered number words only. CR3a-12 in the ledger is the count of 'twelve birds', a different matter.

### In a sentence only the last noun is heard, so a story comes out as its least important word.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.8, Desmic: 'imagine minecraft but with words, magical no limit'.
- **found:** src/city/play.ts:143 takes heads[heads.length - 1]. Beyond the known 'two things make only the last': 'a bridge to the moon' makes a moon, 'a house on fire' the word fire, 'a cat on a skateboard' the word skateboard, 'harry potter' potter, 'ice cream' cream (a light), 'black hole' hole. The rest of the sentence is neither made nor remarked on.
- **what a player misses:** The words she cared about vanish without a sign, and two-word names lose their first half. Even without real combining, joined names and the first noun would answer her better.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`
- **needs:** none for joined names and head choice; combining two things is already reported elsewhere
- **checked:** play.ts say(): 'const head = heads[heads.length - 1]'. Traced: a bridge to the moon makes a moon; a house on fire 'fire'; a cat on a skateboard 'skateboard'; harry potter 'potter'; ice cream 'cream'; black hole 'hole'. The earlier nouns are not remarked on. The reading that binds linked words (utter.ts describe) is bypassed, because play.ts hands readFree only the modifiers and the one head. Not in the ledger or a brief.

### She cannot take a thing back: 'undo', 'unsay' and 'delete it' each add another creature.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** src/dream/dream.ts:26-27, the making's own design: things 'can be unsaid ("unsay", "unsay tower")', with the line 'Unsaid. It frays and goes.' in first-words-dream-words.ts:217.
- **found:** dream.ts:193 hands every line to the play before the take-back at :194 is reached, and play.ts say() has no such branch. Traced: undo, unsay, delete and stop are confused creatures. Only food goes by itself (after about 8 s); the rest stay until there are more than 28 (play.ts:169).
- **what a player misses:** The court fills up with experiments she did not want, and asking to clear one makes it worse.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** none
- **checked:** dream.ts send() returns to the play before 'if (r.unsay)'. play.ts say() has no take-back. Traced: undo, unsay, delete it and stop give confused creatures, and 'undo kite' makes a second kite. Things leave only past maxThings 28 (addThing), when food is eaten, or at the Warden's scene, which clears the court's makings a few minutes in. Polish, as the reader weighed it.

### His lines say 'A octopus' and 'A love': no 'an', no mass words, no plurals.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/RESPECT-THE-PLAYER.md: lines with 'the taste of a poet or a great film'.
- **found:** src/worlds/first-words-play.ts:133-145 all begin 'A {w}', filled as is at src/city/play.ts:275. 'A octopus!', 'A eagle.', 'A music.', 'A rain!', 'A elephant?'. The slip can pass as his newness only if it is meant everywhere.
- **what a player misses:** For any word with an opening vowel it looks like a bug in the hero's voice, and it will be worse once it is spoken.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** The owner's ear, if the broken article is wanted as character.
- **checked:** first-words-play.ts PLAY_LINES 'creature-*' all begin 'A {w}', filled unchanged in makeCreature. octopus, eagle, owl, elephant, rain, snow and music all reach them. No note in LX1, RP1 or RESPECT-THE-PLAYER says the broken article is meant as character, and neither pass changed it. Polish. These lines hold any word, so VZ1 cannot voice them as fixed clips, and the 'worse once spoken' point is weak.


## zip-as-companion (13)

### Nothing in play tells the person at the controls that they are someone beside Zip; every sign says they are Zip.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-STORY.md section 6, line 181 (Desmic, 21 Dec): "the player becomes a supporting character in their own right. A human side to Zip's so that it can learn the ways of humanity and help humanity." The page adds: "The player is not Zip and not a hand on a controller: they are the human beside him", and also "Nobody says so in the game".
- **found:** The 'you are Zip' side, in src/worlds/first-words-play.ts: 'I made it float.' (:134), 'I have one word.' (:166), 'Mine now.' (:167), and the town's 'Did the new one say that?' (:125). The typed line is lettered in the air at Zip's chest (src/dream/dream.ts:20-21, 78, 118). The 'beside Zip' side exists only in the docs. I found no code in src that turns his look to the lens during play, and no line in which he thanks, asks, waits for or disagrees with the person. His only answer to her silence is the three stirs after the seal opens (src/first-run.ts:512-534).
- **what a player misses:** The player is meant never to be told, and his lines before the loss are already written and directed as said to 'the one beside him' (VZ1 will voice them). What is missing is any acted sign of it on screen: in play he never looks to the lens, waits for her, checks she saw or balks. Apart from the stirs of his returning voice after the seal, she gets no sign that he knows she is there.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/src/kit/motion-layers.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** The owner's decision on how far he may look at or answer the lens; then eyes on the RTX
- **checked:** docs/THE-STORY.md section 6, 'Who the player is' (Desmic, 21 Dec) ends 'Nobody says so in the game', so not being told is decided. docs/DECISIONS-20261210.md, 'Who the player is, and the wheel': they are his human side 'by what they do'. The beside-him side is not only in the docs: src/worlds/first-words-voice.ts:133-140, 207-210 directs his lines before the loss 'to the person playing beside him' / 'to the one beside him' (e.g. 'I don't eat. I ate it anyway.'), and VZ1 will act them. No one can hear or see that today: he is unvoiced, and git grep on HEAD finds no look from him to the lens in play (callers of __vlZipLook/zipLook are people, the trap seam, the Warden scene and the Gate). The seal stirs are at src/first-run.ts:512-522.

### After the first making, Zip's face and body do not answer what was made.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md:121: "Free, mischievous, funny. His answers to the Warden are humorous and are things he does, never speeches." START-HERE section 3: "Zip is funny (his answers to the Warden are jokes and things he does)". Applying this to the things she makes is my reading of those lines.
- **found:** Delight and the jump run for the first making only (src/first-run.ts:635). One startle runs on the first 'bigger' (src/city/play.ts:675). Every other making gets the same right-arm raise and body wave, varied only by a big or not-big switch (src/zip/zip-body.ts:111-130, src/zip/zip-senses.ts:72). The making code (play.ts:448-461) has no call that points his head or eyes at the new thing. A known painted thing such as a kite or dragon has an empty line (first-words-play.ts:147) and barks only if it was guessed (play.ts:305).
- **what a player misses:** She makes a dragon, a cake and then something silly, and he answers all three with the same arm. There is no fear, appetite, laugh or doubt. The main fun of the level is making things for someone, and he does not seem to notice which thing it was.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/zip/zip-senses.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** Eyes on the RTX. A few reaction clips would help, but looks, faces and body patterns already exist.
- **checked:** src/first-run.ts:635 (delight on the first making only); src/city/play.ts:675 (startle once, on the first 'bigger'); play.ts:448-461 made() has no look, feel or express call; src/zip/zip-senses.ts:72 passes only a place and big/not big; src/zip/zip-body.ts making()/pose() is one arm raise and wave. git grep for express/feel/react/zipLook callers finds nothing else on a making before the loss (the near shot at src/first-run.ts:526-535 is for his first word after the seal). His words do vary: per-kind barks for creatures, and a joke when food is eaten (play.ts:1285). ZM1 item 4 brings better cast and making clips, but still chosen by big or small, not by what the thing is.

### There is no quiet moment before the Warden in which the player comes to love Zip.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md:47-50: "It's about Zip experiencing the world around it. Through empathy and compassion." docs/THE-WHOLE-GAME.md:282-284 suggests Mira's welcoming word game could be played with her in the court before the Warden.
- **found:** Play before the loss is the first-making two-shot (src/city/play.ts:309-431), free making until the page comes loose at a set time (src/worlds/first-words-play.ts:108, about 60 to 100 s by my reading), then the Warden on the next making after the page (src/first-run.ts:651-652). In play Mira only greets and waves (src/painted-life.ts:329-340). The nearest things are optional: the close-ins on court people, which are about those people. I found no beat of Zip alone, or of Zip with Mira.
- **what a player misses:** The film gives him one tender beat (the child ties his scarf), and there are 90 to 270 seconds of free play before the Warden. In play itself there is no small shared beat with Zip, or between Zip and Mira: she only greets and waves, and the welcoming word game proposed for this place is not built. So the friend he loses is barely met.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** The owner's decision on which moment; eyes on the RTX, ears, perhaps a voice
- **checked:** The opening film has a tender beat: src/film/cast.ts:273-276 (the child ties his scarf, he stands still, looks down at her, smiles at her laugh), which is board 5 in docs/FIRST-LEVEL-BUILD.md section 1, minute 0. The time given is also longer than two minutes for many players: src/worlds/first-words-run.ts come: earliest 90, latest 270 s, with the page loose at 60-100 s (src/worlds/first-words-play.ts:108). In play only the first-making shot, optional close-ins and Mira's wave exist (src/painted-life.ts:329-345); Mira's word game in the court is only a suggestion ('can be', docs/THE-WHOLE-GAME.md:282-284).

### No moment shows the player's words reaching Zip, or Zip taking them in his own way.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md, "Who is speaking", lines 273-276: "The voice in the microphone is not Zip's own: it is the player's, the human beside him", which is also "why he sometimes takes what was said too literally: he is learning a person's ways."
- **found:** The microphone writes straight into his line (src/dream/dream.ts:159), and the sent line goes straight to the making (dream.ts:193, play.say(text)). The lines that might have placed the player are empty: open '', 'open-touch' '', mic '' (src/worlds/first-words-dream-words.ts:205-206, 228). He does guess at unknown words with a bark (src/city/play.ts:305), but that reads as the game guessing, not as him mishearing a person.
- **what a player misses:** The line leaves his ring on a thread of light and the thing is made from his arm, so 'his power' does read. What is absent is the other half: no beat of him hearing her (a turn of the head, a listening look while she speaks or types). His taking a word his own way is one short bark, '...Near enough.', with no look or acting on it.
- **files:** `experiments/bellweather-arcade/src/dream/dream.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** Eyes on the RTX, ears; the owner's decision goes with the first gap
- **checked:** The words are shown as his: src/kit/say-line.ts:92 draws 'a thread of light from his chest ring to where his words go', and src/zip/zip-body.ts making() sends a wave from the ring down his arm and flakes into the thing. Him taking a word his own way exists as one short line, src/city/play.ts:305 ('{word}? ...Near enough.'), plus the 'creature-confused' and other creature barks (src/worlds/first-words-play.ts:133-145). Nothing shows a word coming in from the person: src/dream/dream.ts:153-165 writes the microphone straight into the line, the open and mic lines are '' and send() goes to play.say (dream.ts:193).

### After the loss he is grey, but he still stands, walks and runs like the hero he was.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md:463-465: "His inner change is acted, so at 844 by 390 it has to read in three large things: the colour and pulse of his ring, the pattern across his whole body, and his scarf".
- **found:** The body pattern does its part (see built). The motion takes no feeling as input: the same stance, walk and run before and after (src/zip/zip-motion.ts:37-47, 100-130; src/zip/zip-v3.ts:343). The spent CatchBreath plays once, until he moves (src/first-run.ts:229), and control returns with express(null) (first-run.ts:234). The scarf is moved only by wind and speed and stays orange on purpose (zip-body.ts:313). The ring is held at one dim level until the voice returns (src/worlds/zip-v3-feelings.ts:69, zip-v3.ts:400-402), with no steps; it sits on his chest, and in the play-camera stills, taken from behind, it is not visible at all.
- **what a player misses:** Of the three promised signs only the body pattern changes in the view she plays in. He has lost his voice and walks off with an open chest and a lively scarf, so it looks like a colour filter and not like someone hurt who slowly recovers.
- **files:** `experiments/bellweather-arcade/src/zip/zip-motion.ts`, `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/src/zip/zip-body.ts`, `experiments/bellweather-arcade/src/worlds/zip-v3-feelings.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** Eyes on the RTX at 844x390; perhaps one subdued walk and stance clip. Should be settled with ZM1's new body.
- **checked:** src/zip/zip-motion.ts:111-127 blends idle, walk and jog by speed only. src/zip/zip-v3.ts voice() changes the pattern, plates, pressed mouth, crown lift and ring (ZIP_V3_VOICE_TAKEN), not stance or gait. src/first-run.ts:229 plays 'spent' once and :234 sets express(null). The ring has one dim value until the voice returns. The orange scarf is deliberate (TASK-ZN1-NOTES.md:14), so only its liveliness counts. Effort pushes and flinches at the shell (src/city/trap-place.ts:125-139) are momentary. ZM1's brief asks that the look of the loss still plays and that existing clips carry over; it asks for no subdued stance or walk.

### After control returns, no moment lets him feel the loss or hold on to Mira's page.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minute 6: "Mira's page is at his feet; its first word is his again" and "The court is quiet." docs/THE-STORY.md:110-118 says the loss leaves Zip thinking and acting, but mute.
- **found:** The loss close-up is at 53.5 s, the wide at 56.3 s and the player is free at 60.3 s (src/worlds/first-words-run.ts:120-122). Reading the page gives a bark, 'Mira wrote that. I have one word.' (src/worlds/first-words-play.ts:166). I found no face, look, pose or shot attached to it in src/city/play.ts. The puzzles follow at once.
- **what a player misses:** The loss gets a close shot just before control returns, and one quiet line about the page comes when the shell opens ('Her page. All this time.'). But it is words only: stepping on the page takes its word with no look down, no pose and no shot, he never picks it up or keeps it, and nothing afterwards shows him missing her.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** Eyes on the RTX; a pick-up or hold pose
- **checked:** There is one worded beat after control the reader missed: src/worlds/first-words-pieces.ts:82, 'Her page. All this time.', barked 3.2 s after the shell opens (src/city/trap-place.ts:189), directed 'very quiet, after all that noise' (src/worlds/first-words-voice.ts:184). '...I'm still in here.' follows the loss (src/city/play.ts:871), and the 'loss' and 'after' shots with 'spent' run from 53.5 to 60.3 s, just before control. The pick-up itself is as described: src/city/play.ts:1042-1045 reads it on stepping within .75 m, with no look, pose or shot; he never holds it.

### Zip shows no want, habit, fear or favourite, and has no gesture a player could imitate.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md:97: "It is dropped into a world where it had to find its meaning, its purpose." Line 215: "Zip goes after a friend and after an answer he did not have." That a habit or signature gesture is needed is my judgement, not a page's promise.
- **found:** The want is only spoken: 'What am I after? I'll let you know.' (src/worlds/first-words-play.ts:174) and the Gate answer (src/worlds/first-words-story.ts:93). His one piece of clowning, patting himself down for the lost thing, plays once in the Warden scene as a turn of the whole figure plus looks (src/first-run.ts:668-670). I found no repeated behaviour in play that expresses a taste, a worry or a tic.
- **what a player misses:** In words he has a clear trait: he is courteous and a little rude to objects as if they were people, and he answers the big question with 'I'll let you know.' None of it is acted. No gesture, habit, fear or favourite recurs in his body, so with his lines still unvoiced a player sees little of who he is.
- **files:** `experiments/bellweather-arcade/src/zip/zip-v4.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** The owner's decision on who he is in small things; one or two clips; eyes on the RTX
- **checked:** He has a steady verbal habit: he speaks to things as if they were people. src/worlds/first-words-play.ts: 'Thank you, tall thing.', 'You all right, page?', 'Sorry, {b}.', 'Hold tight, {b}.', 'Rude.' to a door, 'A door with taste.', 'They're holding hands.'. His want is spoken twice as a running answer ('I'll let you know.'). No page promises a signature gesture (the reader says so). In acting there is indeed none: the pat-down plays once (src/first-run.ts:668-670), and git grep finds no recurring gesture beyond the wave back to greeters (src/main.ts:914, 1323).

### Left alone, Zip breathes and glances at nothing, for as long as she waits.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md:47-50: "It's about Zip experiencing the world around it."; START-HERE section 1 sets the feel bar at "Zelda BotW/TotK".
- **found:** Standing still gives breath, weight shift and one stance (src/zip/zip-v4.ts ZIP_V4_LIFE, zip-v3.ts:92), blinks, and glances every 1.4 to 3.8 s in random directions (zip-v3.ts:95, src/kit/motion-layers.ts about 332-335). I found no idle timer and no longer idle behaviour. The only response to waiting is after the seal opens (first-run.ts:512-534).
- **what a player misses:** When she stops to think of a word, which this game asks for all the time, he does nothing of his own: no sitting, no fiddling with the scarf, no looking up at what she made, no wandering eye that lands on something.
- **files:** `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/src/zip/zip-v4.ts`, `experiments/bellweather-arcade/src/kit/motion-layers.ts`
- **needs:** Eyes on the RTX; a few idle clips beyond ZM1's hero idle
- **checked:** src/kit/motion-layers.ts:332-337 (random idle glances), src/zip/zip-v3.ts ZIP_V3_GAZE glanceEvery [1.4, 3.8], src/zip/zip-v4.ts:20 (breath and weight shift). git grep on HEAD for an idle timer or longer idle in src/zip, src/main.ts and src/city/play.ts finds none for him, while the townspeople do have repertoires (src/people/repertoire.ts). ZM1 item 4 swaps in one 8 s hero idle as his standing idle; it brings no behaviour that grows with waiting and no look at what she made.

### In play his eyes never find the wall of water, the great tree or anything flying past.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** START-HERE section 1: "Beauty, wonder and awe are the biggest aspect." docs/THE-STORY.md:47-50: "It's about Zip experiencing the world around it."
- **found:** His free glances are random angles and take no target from the world (src/zip/zip-v3.ts:95, src/kit/motion-layers.ts about 332-335). Directed looks exist for court people, greeters, the trap seam and scenes only. The look-at-the-view list is for townspeople. I found no reaction to the falling letters or to the view.
- **what a player misses:** The most astonishing place in the game does not astonish the newborn standing in it. A look up from him would also lead her eye there without any marker.
- **files:** `experiments/bellweather-arcade/src/kit/motion-layers.ts`, `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** Eyes on the RTX
- **checked:** src/kit/motion-layers.ts:332-337: free glances are random angles with no target. All callers of zipLook/__vlZipLook on HEAD: court close-ins (src/court-scene.ts:257-267), greeters (src/main.ts:914), the lender who hears him (src/first-run.ts:579), the shell's thin place (src/city/trap-place.ts:152) and directed scenes (Warden; the Gate, first-run.ts:298). None is a view or a flying thing. WL1 covers how the view looks, not Zip looking at it.

### Zip has no visible feeling while riding, or in the pool and word-arranging puzzles, or when he solves something.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minutes 12 to 15: "Looks inward at a quiet place by the water: the ring opens around him." docs/THE-WHOLE-GAME.md:463-465: "His inner change is acted".
- **found:** Riding carries him at seat height with the bark 'Hold on. Holding on.' and no pose or feeling call (src/city/play.ts:719-743). src/city/inward-place.ts and src/city/pieces-place.ts use barks for him and no expression, feeling or look call that I found. Solving the dark, the door or the gap gives a bark and a chime. The page being caught gives a bark and sparkle (play.ts:817-823). At the seal he has only the effort face (src/city/seal-place.ts:111-123).
- **what a player misses:** He does act at the shell (strains, flinches, turns his head) and when the seal gives way (wonder, delight in a near shot). He shows nothing while riding (carried in his standing pose), at the pool's locks, while arranging pieces, when Mira's page is caught, or when the dark way, the door and the gap are solved: those get only a line and a sound.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/city/seal-place.ts`
- **needs:** Eyes on the RTX; a riding pose or clip
- **checked:** Not true of the shell and the seal. src/city/trap-place.ts:129-139, 152: he pushes with an effort face and a Push clip, flinches when thrown back, and turns his head when the thin place answers. src/first-run.ts:512-534: winning the seal gives wonder and ring pulses, then a near shot of wonder and delight at his first word. True elsewhere: src/city/play.ts:719-743 and src/main.ts:1033-1048 (a ride only sets his place and yaw; moveAmount is 0, so he stands idle); no feel, express or look call in inward-place.ts or pieces-place.ts; solving the dark, door or gap is a bark and a chime (play.ts:1140).

### His voice is taken, yet his lines keep appearing exactly as his speech did.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md:110-118, on the Stream: "Losing it leaves Zip thinking and acting, but mute."
- **found:** The play uses the same call, bark('Zip', ...), before and after the loss (src/city/play.ts:90, 871; '...I'm still in here.' src/worlds/first-words-play.ts:161). A separate 'thought' style exists in src/guide.ts:181-189, but I did not find the play using it. In the ZN1 still the line sits in the same blue paint stroke in the mute state.
- **what a player misses:** His lines after the loss are meant as thoughts, and the voice directions already say so ('in his own head, not aloud'), so sound is in VZ1's hands. What is missing is the picture: they are lettered exactly like his speech, although a thought style already exists in the lettering kit, so until he speaks aloud at the seal nothing on screen shows that he was silent.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/guide.ts`, `experiments/bellweather-arcade/src/hud-world.ts`
- **needs:** Eyes on the RTX, ears; agree it with SB3 and VZ1
- **checked:** The distinction is decided and written, but only for the voice: src/worlds/first-words-voice.ts:155-219 directs his lines after the Warden as 'in his own head, not aloud' ('he thinks and cannot speak (the Stream), so these are thoughts'), and VZ1 will act them. Desmic, 21 Dec: he 'can still think out loud in his mind' (docs/DECISIONS-20261210.md), so the lines are not a contradiction. On screen there is no difference: src/city/play.ts:90 calls o.guide.bark('Zip', s, secs) before and after with no tone or thought flag, though src/kit/air-letters.ts:30, 55, 191 already has a thought style. SB3's brief covers where lines sit, not this.

### His remarks on makings are one fixed line per kind, so the second creature gets the same joke.

- **weight:** polish · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/RESPECT-THE-PLAYER.md, Ways of noticing, 7: "A joke's shape once." (That page says its list is not binding.)
- **found:** One bark per kind of thing (src/worlds/first-words-play.ts:133-145). Jokes for single things are already written, for example 'made-cat': 'A cat. It ignores me. Accurate.' (src/worlds/first-words-dream-words.ts:221-223). They are read only at src/dream/dream.ts:216, which the play path returns before reaching (dream.ts:193).
- **what a player misses:** By the second bird-like creature he repeats himself word for word, and the funnier lines written for a cat, a duck or a snowman are never heard in the level.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-dream-words.ts`
- **needs:** A voice for any new line
- **checked:** src/worlds/first-words-play.ts:133-145 has one string per 'creature-<kind>', said each time at src/city/play.ts:275 (the repeat guard at play.ts:90 works only while he is shut in). 'painted' is '' (:147). The single-thing jokes ('made-cat', 'made-duck', 'made-snowman') in src/worlds/first-words-dream-words.ts are read only at the end of send() in src/dream/dream.ts, after the return at :193 whenever the play is on. I found no note that retires them. The made thing's own word changes in the line; the joke does not.

### Some of his finished acting, and the mark for a regained ability, is never called in this run.

- **weight:** polish · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md:126-127: "slowly zips abilities will get unlocked as we move along in the game" and "It will be the part of gameplay itself."
- **found:** I found no caller of unlock('first-word') (src/worlds/zip-v3-feelings.ts:75-77), of the 'bow' and 'getup' reactions (src/zip/zip-v3.ts:109-111), or of the form() skins (src/zip/zip-body.ts). In play, the curiosity, doubt and sorrow patterns come only through the court close-ins.
- **what a player misses:** His colour does come back step by step as he regains words and opens ways, and the bow was left out on purpose. What is missing is a lasting mark: once his voice is home he looks exactly as he did before the Warden, and the built hook for a new mark (unlock 'first-word') is never called, so nothing on him shows what the level gave him.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/zip-v3-feelings.ts`, `experiments/bellweather-arcade/src/zip/zip-v3.ts`
- **needs:** Eyes on the RTX; check that ZM1's new body keeps the hook
- **checked:** True: git grep on HEAD finds no caller of unlock() (src/zip/zip-v3.ts:507), of form(), or of the 'getup' reaction; so 'first-word' (src/worlds/zip-v3-feelings.ts:75-77) never shows. The bow is not an oversight: src/first-run.ts:193 says it 'was tried here and taken out' for the joke. The body does show what is regained along the way: colour comes home per word met and way opened (src/worlds/zip-hero-look.ts:44-46, src/zip/zip-senses.ts:72). Uncalled code is not itself felt; the missing lasting mark is, set against THE-STORY.md section 3 ('slowly zips abilities will get unlocked').


## newcomer-understands-and-unsticks (14)

### No blind player has played this level, and the recorded whole runs contain no wrong answer.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/WORKFLOWS.md section 4 (20 Dec), on blind play-tests and suites: "These come back when the new first level is whole". docs/PLAY-FIRST.md first measure: "in the toy minute, with no help, how many of a new player's words land in each row of the table."
- **found:** tools/AI-PLAYTEST.md: the last blind run is 58 (14 Dec 2026, the old game); after it come only entries marked "scripted ... (unscored)". The one whole-level player I found, tools/wholerun.mjs, knows the answers. In quality/av5/c/whole-844/log.txt every pool and seal act is marked REMOTE ("the tap itself is not made on the screen", "the bead itself is not tapped"). TASK-AV5-NOTES.md Part C: "No lost exchange or wrong answer on either run".
- **what a player misses:** No fresh player has played the new level; blind play is postponed by plan until the level is whole. Whether a newcomer understands the shell, wheel, pool and seal is therefore unknown. The 22-23 Dec whole runs know the answers and drive the pool and seal by script calls. The one whole run with real taps and lost seal exchanges is from 20 Dec, before the shell and the wheel existed.
- **files:** `experiments/bellweather-arcade/tools/playserver.mjs`, `experiments/bellweather-arcade/tools/playtest/pass-questions.md`, `experiments/bellweather-arcade/tools/playtest/personas.json`, `experiments/bellweather-arcade/tools/AI-PLAYTEST.md`, `experiments/bellweather-arcade/tools/wholerun.mjs`
- **needs:** the owner's decision (he suspended blind tests until the level is whole); a wrong-answer and real-tap run by script needs only the RTX
- **checked:** The first half holds. The last blind run in tools/AI-PLAYTEST.md is 58 (line 2438, 14 Dec), and docs/WORKFLOWS.md:95 says blind play comes back when the new level is whole, so this is planned sequencing. The second half is too broad. TASK-PL4-NOTES.md (14:19 r2-run3) records a whole film-to-lab run made with keys and taps in which the seal was lost three times on purpose. The ledger's D1222-02 records exchanges lost in the supervisor's pool and seal run. The later runs (quality/rec/whole-1920-20261222/log.txt, Part C) use REMOTE pool and seal actions and make no wrong move.

### The breather after the seal is absent: no ride up the lake wall and no isle of his own.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minute 17-19: "**The lake wall.** No rules. Ride something she made up the wall of water." and minute 19 "**His isle** (proposed" ... "She writes a few things onto it; they stay." docs/PLAY-FIRST.md: "A spectacle with no rules about every ten minutes."
- **found:** src/first-run.ts:631 onSealOpen, then :694 toGate(): the seal leads to the voice, then straight to the held Gate and lab. The lake wall exists only as scenery (src/worlds/first-words-film.ts, lakeWall, "stays in the level"). In the recorded run 425 s is his first word aloud and 436 s the Gate.
- **what a player misses:** She gets her full voice back and has about ten seconds with it before the level takes control for good. She never plays with what she won.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/kit/lake-wall.ts`
- **needs:** eyes on the RTX; the owner's decision on the isle, which the plan still marks as proposed
- **checked:** docs/FIRST-LEVEL-BUILD.md:21-22 and :46 still list LW1 as 'not started' / 'To brief' and HM1 as 'to brief'. I found no brief for either among those listed in docs/briefs and no newer note dropping them. HEAD src/first-run.ts: the seal opening leads to regainSpeech, then toGate() when he passes z -55.2, or about 4 s after his first word (aloud.linger), or after 26 s of silence. The isle is only 'proposed' (docs/THE-WHOLE-GAME.md:491), so the ride is the firmer half. PL1's CR3a-03 only stops a ride there from breaking the Gate scene.

### I found nothing in the level that notices she is stuck.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, Keeping it fun: "Nobody is stuck for more than about twenty seconds: the ghosts and Mira's swallow point the way." docs/RESPECT-THE-PLAYER.md: "nothing (give them time); then the world (light, a sound, the wind, a creature, the lens giving room); only last a line, in character".
- **found:** src/city/play.ts:1173-1187 says each obstacle's line once (stopSaid) and has no timer after it; its main tick (1399-1442) has no idle check. A search of HEAD for stuck, idle, nudge and hintAfter in first-run.ts, dream.ts, play.ts, trap-place.ts, inward-place.ts, seal-place.ts, pieces-place.ts, piece-wheel.ts and seal-duel.ts found no such mechanism. The shell's breathing opening and motes run steadily; they do not grow (trap-place.ts:225-228). I did not read guide.ts; first-run.ts:615 clears its goal.
- **what a player misses:** Help answers what she tries (an early right word, a third failure), but between the shell and the seal nothing answers time passing or wandering. Apart from the page's small extra glow 6 s after the loss, a player who tries nothing, or only unrelated things, sees the same place at 2 minutes as at 10 seconds.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/trap-place.ts`, `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/city/seal-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX and ears; timing is best set from a blind run
- **checked:** Several things do react. HEAD src/city/play.ts tickSources: Mira's page glows brighter once 6 s have passed since the loss. src/first-run.ts listen/tickEarly with EARLY in src/worlds/first-words-run.ts:12-32 (TS3): a right word tried too early makes the shell answer, carries the page to him and makes the gardener speak, with three further lines. src/city/quiet-signs.ts: the mark comes on the third failure. first-words-run.ts aloud.stir: pulses at 6, 12.5 and 19 s of silence after the seal. All but the first and last need her to try something. guide.ts has only walking and looking hints (:644-648).

### Inside the closed shell, a wrong thing that is not heavy gets no answer at all.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.5: "A failure shows its reason." and "The player always sees why".
- **found:** src/city/trap-place.ts:233-241: a thing near the thin place either meets an answer or matches the refuse list (heavy), which thuds. Anything else falls through with no sound, movement, mark or line. The try-hop and marks used elsewhere cannot run there, because src/city/play.ts:1103 returns while he is shut in. This is separate from TS4, which is about right answers.
- **what a player misses:** She brings a kite, star or flower to the opening of the first real puzzle and nothing happens. She cannot tell a wrong idea from a wrong place or a broken game.
- **files:** `experiments/bellweather-arcade/src/city/trap-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`, `experiments/bellweather-arcade/src/city/quiet-signs.ts`
- **needs:** eyes on the RTX and ears
- **checked:** HEAD src/city/trap-place.ts, end of tick(): a thing near the thin place opens it (answers) or thuds (refuse, weight .7 only); anything else falls through. src/city/play.ts checkProblems returns at once on shutIn(), so signs.tries and flare cannot run there. src/city/pieces-place.ts also hushes his row lines while he is shut in. TS4's title covers the subject, but neither its brief's rows nor TASK-TS4-NOTES.md 'Done' includes a wrong made thing at the thin place. TS3's answer covers only right words spoken early.

### After the loss nothing says what she wants now, and the way on runs opposite to where Mira was seen to go.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1: "Follows Mira's pages through the city". docs/PLAY-FIRST.md: "the ghosts and Mira's swallow point the way."
- **found:** The Warden stands at z 17.5, south over the lake (src/worlds/first-words-run.ts:48), and Mira walks south to him (src/first-run.ts:222). Dark, door and gap are at z -4.8, -11.2 and -12.8 and the seal near -44, all north (src/worlds/first-words-play.ts:206-230). Zip's line on regaining control is "…I'm still in here." (161-174). The pointers are Mira's loose pages (play.ts:894-917) and the obstacles themselves.
- **what a player misses:** The way north is pointed to by light and by Mira's pages. What is missing is a link between those pages and Mira herself: she was last seen walking south into the Warden's light, and no picture, sound or line suggests that following the pages leads toward her or toward getting his voice back. Whether the pages alone carry this has not been tested on a new player.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** eyes on the RTX to see whether the pages carry it; the owner's decision if the Warden's exit changes
- **checked:** The geometry is right: the Warden is at z 17.5 (first-words-run.ts stage) and the way on runs to negative z (PLAY_PROBLEMS). But the direction is pointed at in the world. The thin place has a pool of light and wall light running to it (PIECE_TRAP pool/run), Mira's page lies there, and on opening he says 'Her page. All this time.' Her loose pages then mark each leg north (PLAY_PAGES). docs/THE-STORY.md:272-273 settles that 'Mira marks her way with pages'. South of the court is open lake.

### The played middle is thin: about 8 minutes in all for someone who knows the answers, and over a third of that is watched.

- **weight:** weakens it · **size:** large · **how sure:** certain · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, title: "The run of play (about twenty minutes)". Desmic: "The gameplay should be fun, or else we fail."
- **found:** quality/rec/whole-1920-20261222/log.txt: held for 63 s (film), 66 s (Warden), then about 48 s (Gate, lab, last picture) of about 485 s. quality/sup/whole-844-20261223/log.txt ends at 473.5 s on its own clock. The played middle after the loss is the shell, three obstacles, one pool and one duel. A newcomer will take longer; by how much is not measured.
- **what a player misses:** A player who knows the answers finishes in about 8 minutes, with about 5 of them played, against a planned twenty. The missing minutes are mostly the unbuilt breather and a short route: one shell, three obstacles, one pool and one duel. The ideas do repeat inside the pool and the seal, but nothing after the seal lets her use them together. A newcomer's time is unmeasured.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`
- **needs:** the owner's decision on length; a blind run to time a real newcomer
- **checked:** The times check out. quality/rec/whole-1920-20261222/log.txt: film 22.9-83.8, Warden 173.8-239.9, seal open 422.1, lab done 472.0. That leaves roughly 5 minutes of play, at an expert script's pace. 'Each new idea is used about once' is too strong: the pool has three locks and the seal three exchanges (first-words-inward.ts), borrowed words and pieces can be used at the shell, dark, door and gap, and each of those places has three to five answers (PLAY_PROBLEMS, PIECE_TRAP). The Warden's hold-off to 90 s was lengthened on 21 Dec for this reason.

### The pool can be walked past, and then the seal gives her no answer.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.11: "no trap is ever unfair"; Desmic there: "He purposefully gives an opening in that puzzle so that it can be solved".
- **found:** src/city/inward-place.ts:341-348 enable() opens the path to the pool, its rim, path2 and the seal's platform together. src/city/seal-place.ts:187 starts the duel only if api.ready(), which is ghostsOn, set when the pool is solved (src/city/play.ts:939). I found no other branch for arriving early. Traced in code, not seen in play.
- **what a player misses:** A player who hurries on reaches a sealed door that does nothing and says nothing, with no sign that the pool behind her was the key.
- **files:** `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/city/seal-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`
- **needs:** eyes on the RTX to confirm the walk past is open
- **checked:** HEAD src/city/inward-place.ts enable() adds path, rim, path2 and the seal's platform as walk regions in one go. seal-place.ts tick starts the duel only when api.ready() is true, and play.ts sets seal.ready = () => ghostsOn, which only onGhosts (pool solved) turns on. There is no other branch for the waiting state. The sleeper and lodge door beside the seal do still answer a touch, but the seal itself does not. It is not in PL1's or TS4's rows, and I did not find it in the ledger. Read in code only; not seen in play.

### The seal is read against a clock, gives no reason for a loss, and gets no easier.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, Keeping it fun: "Composing is never timed. Time holds while the player types." Desmic: "easy to play but hard to master … The progression should not be overwhelming."
- **found:** src/worlds/first-words-inward.ts:116 beat 4.2 s a word, slow .3. src/city/seal-place.ts:193-201: the beat runs on and slows only while a line she asked for is still arriving. A lost exchange gives a hum, a burst and his line about the taken word (:152-160). The third loss sends him back with losses and exchange both at 0 and the cracks undone (:154-164), at the same speed.
- **what a player misses:** The seal speaks a word every 4.2 s whether or not she has finished reading; it slows only while a line she asked for is arriving. Its coming word is shown, so a loss can be seen approaching, but the word that wins an exchange is held up large while the word that loses one is not. The third loss in the whole duel sends her back to the first exchange at the same speed, with no easing for a slow reader.
- **files:** `experiments/bellweather-arcade/src/city/seal-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`, `experiments/bellweather-arcade/src/kit/seal-duel.ts`
- **needs:** eyes on the RTX; the owner's decision on whether the seal may be timed
- **checked:** HEAD src/worlds/first-words-inward.ts SEAL beat 4.2, slow .3; seal-place.ts lose() resets losses, ex and cracks at the same beat, and losses are never reset on a win, so the three are counted across the whole duel. But the cause of a loss is shown beforehand: the seal's next word hangs over it and brightens as its beat comes (drawGhosts), and time slows while a line is on its way. A single lost exchange repeats only that exchange. TS4 and D1222-02/06 cover the third exchange running on, not the pace or the restart.

### The wheel of pieces, one of the main ways out of the shell, is never introduced.

- **weight:** weakens it · **size:** small · **how sure:** to check · **refuter:** stands
- **promised:** docs/RESPECT-THE-PLAYER.md, order of help: "then the world (light, a sound, the wind, a creature, the lens giving room); only last a line, in character".
- **found:** src/city/pieces-place.ts:13-18 and 192-198: it opens only by holding his chest ring or Space. The first piece gained plays a chime and sets gainedOnce, which I found no use of (:66). PIECE_LINES in src/worlds/first-words-pieces.ts has no line about it. The ring does brighten while a moment can be held. Other ways out exist: the gardener's borrowed bell, and running, clapping or ringing moments.
- **what a player misses:** She has pieces and does not know it. If she misses the gardener's word, the way out depends on a hold nobody has shown her.
- **files:** `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`, `experiments/bellweather-arcade/src/kit/piece-wheel.ts`
- **needs:** eyes on the RTX
- **checked:** HEAD src/city/pieces-place.ts: wheel.open(true) is called only from fireHold (a hold on the chest, or Space). gainedOnce is set and never used. guide.ts control hints cover only walking and looking (:648), and a search of index.html and title.ts for the hold, Space or wheel found nothing. A gathered piece flies to his chest and the ring brightens for a moment, which hints at the place but not at a hold. It is not the only way out: 'bell' said in the shell now makes the gardener lend the word (EARLY, TS3/TS4).

### Around the court, words rise into view after the loss but cannot be taken until Mira's page is read, and that page lies at the shell.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md, 20 Dec, Part 3: "The first word is back within twenty seconds: Mira's page is on the ground at his feet".
- **found:** src/city/play.ts:1039-1055 tickSources returns unless the page has been read, while tickWordsOn (1022-1029) still raises the words. src/city/trap-place.ts:181 lays the page at the shell's thin place. In the recorded run control returns at 219.8 s and the page is read only after the shell opens at 244 s.
- **what a player misses:** She walks to a sign or a person whose word is plainly showing, and nothing comes of it. What she learns is that signs do not work, just before they are meant to.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/trap-place.ts`
- **needs:** eyes on the RTX
- **checked:** HEAD src/city/play.ts tickSources: 'if (pageState !== 'read') return;' sits before the loop over sources, while tickWordsOn raises each word through signs.wake with no such check. trap.close() lays the page at the thin place. Several of the words (long, star, bright, bird) lie within the shell's 6.2 m radius. The page can be read while the shell is still shut, so the recorded run's late reading is the script's route and not a lock. A player who goes to a sign first still gets nothing.

### The pool does not show that its things can be touched, and a word that has nothing to do with the lock gets almost no reply.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md 2.5: "The player always sees why".
- **found:** src/city/inward-place.ts:305-321: things are touched by tap or E, with no prompt; a comment near :382 says "no ring of light at its feet: within his reach it stirs". In sayGhost (288-301) the right word at the wrong strength gets a hum and a line, but any other word only flies to the lock and makes a small grain sound.
- **what a player misses:** Each lock shows its word and each speaker's line hangs over it, but nothing says that a tap or E makes it speak, and the evidence that players read the stirring as an invitation is missing. A word other than the lock's own flies up and ends in a small sound without bouncing off, so a wrong word is answered more weakly than a right word said too faintly.
- **files:** `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`
- **needs:** eyes on the RTX to judge whether the stirring reads as an invitation
- **checked:** HEAD src/kit/inward-ring.ts:195-199: lockOfLight(word) draws the wanted word inside each lock, so the lock does say which word it wants. In inward-place.ts tickPres hangs the nearest speaker's line over it before it is heard, on a stem of light, and tapping that line touches it; sources also stir with a sound and a person looks round when he is in reach. True: there is no E or tap prompt, and in sayGhost a wrong word only flies to the lock with a grain sound, with no bounce.

### The gardener's clue, which carries the words for two obstacles, is said once and cannot be asked for again.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, Keeping it fun: "Nobody is stuck for more than about twenty seconds".
- **found:** src/worlds/first-words-play.ts:186-197: one line, "It went dark when he passed. And the old bell has stopped. It never stops.", lending dark and bell. In src/city/play.ts tickSources a voice source is marked done after one saying, and a borrowed word lasts four words (948-951). I did not look for a record of past lines in the pause menu.
- **what a player misses:** Going back to the gardener does nothing: her first line plays once. The words come back only if the player herself says a word of the right kind, so someone who missed the line and has no guess has no way to hear it again. Anyone who does try 'bell' gets it lent again, or given for good.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** a voice if a shorter second line is wanted
- **checked:** HEAD src/worlds/first-words-run.ts:24-31 EARLY.again adds three further gardener lines, each lending 'bell' again, when a ringing word he no longer has is said inside the shell (src/first-run.ts:543-586, TS3). At the dark or the door the same try makes the court's chime give 'bell' for good, a lighting word makes the star bud give 'star', and a flying word the bird. True: walking back to her gives nothing (S.done in play.ts tickSources), and borrowed words last four words said.

### In the free morning, catching the page early leaves a stretch with nothing wanted, and a player who says little waits a long time.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, Keeping it fun: "Nobody is stuck for more than about twenty seconds".
- **found:** src/worlds/first-words-run.ts:46 the Warden comes at 90 s of play at the earliest, 270 s at the latest. src/worlds/first-words-play.ts:108 the page comes loose after 60 s and four things made, or at 100 s alone. In the recorded run it is caught at 66 s and nothing new is asked until 90 s. The people's asks (first-words-run.ts:7-29) are the only other pull I found.
- **what a player misses:** The free time up to 90 s is intended. What remains is the player who makes little and does not catch the page, or catches it and then makes nothing: after the page comes loose at 100 s nothing further happens until the Warden arrives by himself at 270 s.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** a blind run with a quiet player
- **checked:** The early-catch half is the owner's decision: docs/FIRST-LEVEL-BUILD.md, 21 Dec ('the player needs longer with the power before it is taken') and first-words-run.ts come.earliest 90 with that date. Newer than PLAY-FIRST's twenty seconds. For the quiet player the page comes loose by itself at 100 s (PLAY_PAGE.loose.alone) and the pale figure appears at 50 s. The latest arrival is 270 s. The reader's 'people's asks' (first-words-run.ts:7-29) are EARLY, which runs only after the loss.

### When his voice comes back, nothing invites her to use it.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1 plans play with the regained voice after the seal: "Ride something she made up the wall of water."
- **found:** src/first-run.ts:512-521 regainSpeech gives a pulse on his ring and a look of wonder; it does not open the say line. src/worlds/first-words-run.ts:162-177 moves on by itself after 26 s of silence.
- **what a player misses:** There is a wordless invitation: a held hush, the camera closing in, and three pulses of the ring she taps to speak. But the say line stays shut, and after 26 s of silence the white takes her to the Gate. Whether a player reads the pulses as 'you can speak again' has not been tested.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`
- **needs:** eyes on the RTX and ears
- **checked:** HEAD src/first-run.ts regainSpeech and first-words-run.ts aloud: his ring pulses at once and again at 6, 12.5 and 19 s of silence (stir), each with a look of wonder; the world's sound and music are hushed; and once he stands still the lens closes on his face (drift). The code comment gives the purpose: 'his voice stirs in him again'. The reader noted only the first pulse. The say line is not opened, unlike at the start (api.start calls openLine). CR3a-05 (a wheel making not counting) is PL1's.


## how-his-mind-shows (10)

### At the pool's shortest way through, only one ghost ever shows, so nothing is ever seen to be likelier than anything else.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md section 3 row 1: 'the player has to make that word the brightest ghost by choosing what he hears first'; section 2.11 table, world 1: 'watch the ghosts of what would follow ... change the row until the wanted thing is the likely one'. docs/FIRST-LEVEL-BUILD.md section 1, minute 12 to 15: 'until the wanted word is the brightest ghost'.
- **found:** Data: src/worlds/first-words-inward.ts:84-91. I replayed the committed pool lines through the game's own engine. Shortest way: lily gives 'frog' alone; boat then reed gives 'home' alone; fisher then frog gives 'dawn' alone. Every other step gives no ghost. Two ghosts appear only on the row 'at', and only if the heron ('I fish at night, at night, at…') was heard: 480 of 720 orders of touching all six ever show two, in 600 of 4,320 touches. tools/probes/pl4-solve.mjs confirms the same single shortest way per lock, and that lock 1 opens in 720 of 720 orders of touching everything.
- **what a player misses:** At the pool, a player on a clean path only ever sees one ghost at a time, so its three locks play as 'find the line that ends in this word'. A choice between likelier and less likely words appears there only if she hears the heron. The first place everyone sees one word overtake another is the seal (exchange 3, 'open' passing 'shut'), on the seal's guesses and not on Zip's own. The pool, which is meant to teach the idea, does not show it on the straight way through.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`, `experiments/bellweather-arcade/tools/probes/pl4-solve.mjs`, `experiments/bellweather-arcade/src/city/inward-place.ts`
- **needs:** eyes on the RTX: the ring with two or three ghosts at 844x390, and the moment one overtakes another
- **checked:** I replayed the HEAD data through the HEAD engine. Shortest way at the pool: lily gives frog1, reed gives home1, frog gives dawn1, every other step gives nothing. Two ghosts show in 600 touches and 480 of 720 orders, as cited. But the seal, which every player must pass, does show rival likelihoods. Its face draws up to three guesses, sized by share (src/city/seal-place.ts:63, :204). In exchange 2, after the sleeper: 'forget 2, rest 1'. In exchange 3, one touch of the door leaves 'shut 2, open 2' (lost); two touches make 'open 4, shut 2', and the seal misfires. So one word overtaking another is built, and it is one way to win exchange 3. PLAY_TOWN_TEXT (src/worlds/first-words-play.ts:199), meant to feed the ghosts after the loss, is read by nothing in src.

### Before the pool the game deliberately hides which word is likelier: the ghosts are shown in alphabetical order, all the same size.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md 'How each idea looks and sounds', row 'What comes next': 'The likelier, the brighter.' docs/THE-WHOLE-GAME.md 2.4: 'The first idea of the path is therefore in the player's thumb from the first minute'. docs/FIRST-LEVEL-BUILD.md puts the pool after the open problems 'so the player has felt the ghosts before seeing how they work'.
- **found:** src/city/play.ts:1198-1200 (comment: 'before it, the ghost row shows its words in no order of likelihood, all alike'), :1213 sorts alphabetically while !ghostsOn, :1217 gives every ghost share .25, :1247 gives them one size. ghostsOn turns true only at the third lock (:928).
- **what a player misses:** In the morning the guesses do follow from the last word he said, but their order and strength are hidden on purpose until the pool gives the Ghosts power (PF3 brief). The player has met 'what could come next' but not 'which is likelier'. Undoing this means revisiting that decision, and it needs a less flat morning text: with today's counts, switching brightness on early would show almost no difference.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** the owner's or supervisor's decision: PF3 made this choice on purpose so that Ghosts arrives as a power; then eyes on the RTX
- **checked:** The code is as quoted: src/city/play.ts:1198-1200, :1213, :1217, :1247. It is a written decision, not an omission. docs/briefs/task-PF3.md (20 Dec) part 3: 'this is the moment it switches on, and before it the fan shows words without their order of likelihood', so that Ghosts arrives as a power. The four words are still the engine's top guesses and change with the last word said, so 'introduces the idea from nothing' is too strong. The morning text is also nearly flat (PLAY_ALL_TEXT, first-words-play.ts:272): after 'the' all eight followers count 1; after 'long' it is bridge 2, ribbon 1; after 'a' it is 2, 2, then 1s.

### The power the pool gives (his guesses, brightest first) has nothing to be used on, and it reverts to a fixed text once the seal opens.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md section 3 row 1, 'Use it': 'The whole of the first level; priming, for the rest of the game.' docs/PLAY-FIRST.md, 'See it, get it, use it', step 3: 'The world's open problems and the Warden's duel need the new power'. Desmic, same page: 'later it has to unlock some kind of power ... Otherwise the payoff would not be there.'
- **found:** All three open problems (dark, door, gap: src/worlds/first-words-play.ts:206-230) stand before the pool. After it come a bridge and the seal, which uses the pool's own ring, not the fan. When the seal opens, regain() sets phase to 'all' (src/city/play.ts:1390) and the fan then reads allEngine, the 13-sentence morning text (:1193, :1204), instead of the engine that read everything he heard in the level.
- **what a player misses:** The pool's idea is used once, straight away, at the seal, on the same ring. The power as an ability he carries (the fan's guesses brightest first, one tap to say one) meets no problem in the world after the pool: only a bridge and the seal follow. Once the seal opens, the fan goes back to the fixed morning text, so nothing she let him hear during the level shows in what he offers to say.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`
- **needs:** a design choice (one small problem after the pool, or his heard words carried into the walk after the seal); eyes on the RTX
- **checked:** The second half is right: regain() sets phase 'all' (src/city/play.ts:1390) and fanItems then reads allEngine, the fixed PLAY_ALL_TEXT (:1193, :1204). The first half is overstated. The seal is gated on the power (:939, seal.ready = ghostsOn), and docs/briefs/task-PF3.md part 4 names it as the use: 'Use it: the seal'. Exchange 2 is won by saying the ghost 'rest', and exchange 3 can be won by making 'open' likelier than 'shut'. Putting the open problems before the pool is a stated choice (docs/FIRST-LEVEL-BUILD.md section 1, 'Claude's own choices'). It remains true that no problem in the world after the pool uses the fan with ghosts on.

### The Warden's act shows as Zip losing his words; the difference between losing his speech and keeping his context is nowhere in the picture.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, 21 December, Desmic: 'What he loses is his ability to speak'; he 'would use words and other things in his context'. The page adds: 'he can no longer say things into being; what is in front of him ... is still his to use'. docs/THE-WHOLE-GAME.md 2.11: 'Speaking freely draws on the first. The Warden takes that, and leaves the second.'
- **found:** lose() wipes both sources at once: src/city/play.ts:865 'ribbon.length = 0; met.clear(); borrowed.clear();' under the comment 'every word goes'. His lines then count words: 'I have one word.' (src/worlds/first-words-play.ts:166), 'Mine now.' (:167), 'Made of a word I don't even have.' (:164). The one thing that does survive is unshown: pictures and moments gathered in the morning stay on the wheel (src/city/pieces-place.ts list() returns the words plus gather.pieces, and nothing clears them at the loss).
- **what a player misses:** The loss of speech is shown (voice gone, words falling as letters, voice returning at the seal), and pictures and moments he gathered do survive and can open the shell. What is missing is any sign at the loss that they survived. His words are wiped in the same instant and his lines talk about counting words ('I have one word', 'Mine now'), so it reads as 'he stole my words and I collect them again'. The kept half, what is in front of him, is found only by a player who happens to open the wheel.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** eyes on the RTX (what goes dark in him, what stays lit); a check that the lines still agree with the 21 December reading
- **checked:** src/city/play.ts:865 clears ribbon, met and borrowed, and the lines at first-words-play.ts:164-167 count words, as quoted. But the loss of speech is staged. zipVoice(true) mutes him at the loss (src/first-run.ts:209), a word tried aloud falls as letters, and his voice returns as an event when the seal opens (docs/STATE.md:106, WO1; FIRST_RUN.aloud). What he keeps is also playable: pictures and moments from the morning stay on the wheel, and the shell has answers built for them ('run' and 'lift' in PIECE_TRAP.answers, src/worlds/first-words-pieces.ts). I found nothing at the loss that points the player to those surviving pieces.

### Borrowing a heard word has almost no play in it: one person in the city lends words, two of them, and one of those also lies about to be owned.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, 20 December: 'Listening is a way to play.' docs/THE-WHOLE-GAME.md 2.3: 'Walk past a person talking and the words lift off their speech toward him'. docs/FIRST-LEVEL-BUILD.md, minutes 6 to 12: 'Borrows a word just heard.'
- **found:** PLAY_SOURCES has a single source of kind 'voice', the gardener, lending 'dark' and 'bell' (src/worlds/first-words-play.ts:190); 'bell' is then given for good by touching the chime (:191). Her three extra lines lend 'bell' again (src/worlds/first-words-run.ts:25-27). hear() is called only for such sources (src/city/play.ts:1053), so passers-by's talk gives nothing. No open problem needs a borrowed word that cannot also be met.
- **what a player misses:** In the city only the gardener lends words. Her borrowed 'bell' does matter once: shut in the shell, it is the one word for a sound he can get, and a sound opens the shell. After that, borrowing has no play until the pool. 'Bell' can be owned at the chime just outside, no open problem needs a borrowed word, and nothing the passers-by say can be caught, so 'listening is a way to play' rests on one person and one word.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** a few new lines and their voices; eyes on the RTX
- **checked:** PLAY_SOURCES has one 'voice' source, the gardener, lending 'dark' and 'bell' (src/worlds/first-words-play.ts:190), and hear() is called only for it (src/city/play.ts:1053). Her three later lines all lend 'bell' again (first-words-run.ts:25-27). But 'outside the pool it never decides anything' is wrong. The shell's centre is (.3, 2.6) and its radius 6.2 (PIECE_TRAP). The gardener at (4.6, 2.8) is inside it; the chime at (5.8, 6.2) is 6.6 m out, beyond the wall. So inside the shell the word 'bell' can only be borrowed, and a bell is one of the things that opens it.

### The seal can be beaten mostly by touching the two speakers, and it drops the pool's rule that only the likeliest word counts.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minute 15 to 17: 'the ghosts over it show what it is about to say; she arranges things so her answer comes, and its next word misfires'. docs/PLAY-FIRST.md: 'The world's open problems and the Warden's duel need the new power'.
- **found:** Exchange 1 has no answers and no override (src/worlds/first-words-inward.ts:120), so touching either speaker after its first word makes it stumble. Exchange 3 is won ('turned') by touching the door twice before it reaches 'stays', saying nothing. tools/probes/pf3-solve.mjs gives both results. Only exchange 2 needs a ghost said. When one is said, an answer counts whatever its brightness: say() tests only answers.includes(w) (src/kit/seal-duel.ts:51-56) and the duel branch returns before the rank test (src/city/inward-place.ts:292 against :295).
- **what a player misses:** Exchange 1 is won by any interruption, with no foresight. Exchange 3 does turn on the idea (the door must be heard twice so 'open' outweighs 'shut'), but a player can do that by poking the door repeatedly without reading why it worked. Only exchange 2 asks her to say a guess. A guess said at the seal also counts whatever its brightness, unlike at the pool, though in practice this rarely shows.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`, `experiments/bellweather-arcade/src/kit/seal-duel.ts`, `experiments/bellweather-arcade/src/city/inward-place.ts`
- **needs:** none beyond a watch at both sizes; coordinate with TS4, which is editing kit/seal-duel.ts now
- **checked:** Replayed on HEAD. Exchange 1: either speaker touched after the first word gives 'stumbled'. Exchange 2 has overrides, so touching alone loses ('forget') and 'rest' must be said. Exchange 3: one touch of the door loses ('shut 2, open 2'), two touches win ('open 4, shut 2'). That win comes from changing what is likeliest, which is what docs/FIRST-LEVEL-BUILD.md asks for ('its next word misfires'). The missing rank test is real: src/kit/seal-duel.ts say() tests only answers.includes(w), and inward-place.ts:292 returns before the rank check at :295. It seldom bites, because 'rest' is normally Zip's only guess after 'will'. TS4 is editing seal-duel.ts now, but its working diff does not change exchange 1 or the rank rule.

### On the wheel a borrowed word looks the same as his own and never runs out.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/PLAY-FIRST.md, 20 December table: 'Borrowed beads are another colour. When one slides off the end he can no longer say it'. docs/THE-WHOLE-GAME.md 2.9: 'Speaking and the wheel reach the same things'.
- **found:** The wheel is handed met and borrowed words as one list (src/city/play.ts:1356, 'words: () => [...met, ...borrowed.keys()]') and dresses every word in one gold (src/worlds/first-words-pieces.ts:41, kind 'word', '#ffc85a'). makeRow (src/city/play.ts:1339-1348) never calls spendAll, whose only call is in say() (:135).
- **what a player misses:** A player who uses the wheel never sees that 'bell' is somebody else's and can make it as often as she likes, so for her the borrowed word has no meaning. The same word used through the line ticks down and goes: two answers to one question.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/kit/piece-wheel.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`
- **needs:** eyes on the RTX
- **checked:** HEAD src/city/play.ts:1356 hands the wheel [...met, ...borrowed.keys()] as one list. src/city/pieces-place.ts:120 uses it as is, and PIECE_KINDS gives every word one colour, '#ffc85a' (src/worlds/first-words-pieces.ts:41). makeRow (:1339-1348) never calls spendAll, whose only call is in say(). The line's own beads do carry the borrowed colour and ticks (:1242), so the two ways of speaking disagree. It is not in docs/briefs/task-PL1.md or qa/found-20261222.md (CR3a-04 and CR3a-05 concern other wheel faults), and PL1's working diff does not touch it.

### In the city there is no ribbon to watch: a borrowed word's end is off screen, and nothing made hangs from a bead, snaps or crumbles.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md 'How each idea looks and sounds': 'Each made thing hangs from its bead by a thread of light. When a bead slides off the end, the thread snaps and the thing crumbles into paint.' Its 20 December table: 'When one slides off the end he can no longer say it, and what hung from it crumbles as any thing does.' (The same page leaves 'the ribbon as a limit that bites' to later places, but keeps the borrowed word's end in this level.)
- **found:** The thread, snap and crumble exist only in src/dream/limits.ts:104-153, switched on by '?limits=1' (:53). In the run, spendAll just deletes the word (src/city/play.ts:948-950) and the thing it made stays. The fan is drawn only while the say line is open (:1203) and sending closes the line (src/dream/dream.ts send(), 'line.close(!r.blocked)'), so the last tick goes while nothing is shown; a line follows if nobody is talking ('… gone. It was never mine.', first-words-play.ts:169). The rules also differ: in the court a word lasts 4 of his own spoken words and hearing does not move it (BORROW_LIFE, play.ts:951); at the pool it is 8 places and hearing does move it (first-words-inward.ts:73).
- **what a player misses:** While she is choosing words, a borrowed word shows as a lilac bead counting down, but its end is never seen: the line closes as the last tick goes, and only a line of speech, if nobody is talking, says it went. Its lifetime then follows a different rule at the pool (8 places, moved by hearing) from the court (4 of his own words). Threads snapping and things crumbling were deliberately left to later worlds and are not a gap here.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/dream/limits.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX, ears for the snap; a decision on how much of the crumble belongs in world 1
- **checked:** The thread, snap and crumble are only in src/dream/limits.ts behind ?limits=1. They were put off on purpose: docs/PLAY-FIRST.md, 20 Dec, 'The two ideas this level carries, and no more: ... the ribbon as a limit that bites ... wait for later places'. A borrowed word's countdown is on screen while the say line is open: a lilac bead with ticks, and the ticks about to be spent light up as she builds the sentence (src/city/play.ts:1236, :1242). The last tick is not seen: sending closes the line (src/dream/dream.ts:185) as spendAll deletes the word. The two rules differ as quoted: 4 of his own words in the court (BORROW_LIFE = 4), 8 places that hearing also moves at the pool.

### The lab never names what the player did: its monitor shows 'ZIP run 15' and 'WARDEN run 14' beside a ring with no guesses on it and usually no borrowed word.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md section 3, 'Naming': 'The lab's monitor shows the picture from the puzzle the player just solved, with its name beside it ("context window"), and Pim or Gus says the word in passing.' docs/PLAY-FIRST.md rule, step 6, 'Name'. docs/FIRST-LEVEL-BUILD.md, minutes 19 to 20: 'the ring with its bright and borrowed beads and two names beside it'.
- **found:** src/worlds/first-words-film.ts LAB_END.names = [['ZIP','run 15'],['WARDEN','run 14']]; drawn at src/lab-scene.ts:83-87. The two lines name nothing (src/worlds/first-words-run.ts:134). No ghost or odds are painted. words() (src/lab-scene.ts:42-46) takes the last 6 met words, and borrowed ones only from the court's map, which only the gardener fills; words heard at the pool and seal live on the pool's own row (src/city/inward-place.ts:208-209) and never reach the screen. With 6 words met, the ring is all gold. I found no dated decision to cut the naming: the FL1 brief says only 'two names beside it', and FL1 took them as the runs' names. RP1-26 proposed dropping the names at the end; GT1 changed only timing and lens.
- **what a player misses:** The last picture could make the player think 'that is what I was doing at the water'. Instead it is a neat ring of her words and two file names. The final step of toy, want, joke, tool, test, name is absent, and a curious player has no term to look up.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-film.ts`, `experiments/bellweather-arcade/src/lab-scene.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`
- **needs:** the owner's or supervisor's decision on whether world 1 gets its names on the monitor, and which; eyes on the RTX
- **checked:** src/worlds/first-words-film.ts:196 names = ZIP run 15, WARDEN run 14; src/lab-scene.ts paints only the hoop, the beads and those two names. words() (lab-scene.ts:42-46) uses the last six met words plus the court's borrowed map, which pool and seal hearings never enter. FIRST_RUN.end.lab has only the two lines about training. The naming step is still in docs/THE-WHOLE-GAME.md section 3 'Naming', and docs/DIRECTING.md:41 (20 Dec) allows it with 'may', so it is permitted and planned but not mandatory. docs/briefs/task-FL1.md:48 asks only for 'two names beside it'. I found no dated note that drops the naming and no running brief that covers it.

### Standing beside something does not change what Zip is likely to say, except to list a word he already holds.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.4: 'Priming is a skill. What he has just heard and what he stands beside change the ghosts. Wanting "ring", the player goes and stands by the bell.' docs/PLAY-FIRST.md first-twelve-minutes table: 'Surroundings change what is likely'.
- **found:** In fanItems (src/city/play.ts:1208-1211) nearby sources add their words at a flat .5. The sources are built only at the loss (setupSources() inside lose(), :870), so in the morning standing by the bell, kite or tree adds nothing; only his own makings do, and they always add the same 'bigger', 'many', 'ride'. After the loss the added word must already be his (allowed(), :1204).
- **what a player misses:** The most natural way to feel 'what is in front of him changes what he says', walking up to a thing and watching the guesses shift, does not exist. The player has no reason to place him before he speaks.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX
- **checked:** HEAD src/city/play.ts:1210 adds the words of sources within 5 m at a flat .5, filtered by allowed(), which after the loss needs canUse(w), a word he already has. setupSources() is called only inside lose(), so in the morning no place adds anything; line 1211 adds only 'bigger', 'many', 'ride' near his own makings. The promise is in docs/THE-WHOLE-GAME.md 2.4 ('Wanting "ring", the player goes and stands by the bell'). Standing and looking does gather a picture for the wheel (AG1), but that does not touch his guesses. No newer note or running brief covers it.


## feel-reward (11)

### The level's breather, riding the lake wall, does not exist in the run.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minutes 17 to 19: "The lake wall. No rules. Ride something she made up the wall of water." Desmic, docs/DECISIONS-20261210.md, 19 Dec entry on the wall of water: "So that people can do fun activities like surfing, next level kind of surfing on that."
- **found:** docs/FIRST-LEVEL-BUILD.md section 2 still lists LW1 as "To brief", and there is no task-LW1 file in docs/briefs. The surf code is created only as the `bank` of the old skiff flight to the Blossom isle (src/story.ts:1467). A default start hands over to the new run and returns before the old beats (src/story.ts:174, 2049-2054). When the seal opens, src/first-run.ts:694 goes straight to toGate(), a held cutscene.
- **what a player misses:** The one stretch meant as pure flow, with no rules and no words needed, is missing. The player sees a huge wall of water and can never touch it. The level goes from puzzle to duel to cutscene with no release.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/city/sky-surf.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/kit/lake-wall.ts`
- **needs:** eyes on the RTX for speed, camera and frame time; ears for the ride's music and wind
- **checked:** docs/FIRST-LEVEL-BUILD.md:21 and :46 (LW1 'not started', 'To brief'), with no task-LW1.md in docs/briefs at HEAD. docs/THE-STORY.md section 7 (19 Dec) still lists 'Breather | The sky lake | No rules'. buildSkySurf has one caller, the `bank` of the Blossom flight in src/story.ts (about 1467). story.ts start() calls run.start and returns before the old beats. The wall is in the level only as scenery (src/city/court-place.ts:16, kit/lake-wall.ts). first-run.ts tick goes from the seal opening to toGate(). Nothing newer in STATE or DECISIONS drops it, and WL1 only covers how it looks.

### All his powers come back at the seal and the level ends within seconds, with nowhere to use them.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1: after the seal come the lake wall (17 to 19) and his isle (19), before the Gate. The 21 December note there says the player "needs longer with the power before it is taken".
- **found:** regain() restores every word (src/city/play.ts:1390). toGate() then fires when he walks past z -55.2, or 9 s after the seal opens (src/worlds/first-words-run.ts:133; src/first-run.ts:694). It waits 26 s if he stays silent and at least 4 s after his first word (lines 164, 173). holdPlayer() then takes control through to the end (src/first-run.ts:276, 290). The town's reactions are off once `regained` is true (src/city/play.ts:93).
- **what a player misses:** The return of his speech is staged as one felt word, and that part works. After it the player has only seconds (about 4 s of linger once his face shot ends, or until he walks onto the way on) and no place, person or problem to spend the power on before the Gate cutscene takes control. This is the same hole as the missing lake wall and would be filled by it. It is not a breach of the 'longer with the power' note, which concerns the opening.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** eyes on the RTX; the lake wall is the natural place for it
- **checked:** src/city/play.ts:1390 regain(). src/first-run.ts:694 sends him to the Gate when z < -55.2, or after A.silent 26 s if he says nothing, or F.end.wait 9 s plus 4 s linger once he has spoken (src/worlds/first-words-run.ts:133, 162-173). holdPlayer() then holds him to the end. The town's voice is off at play.ts:93. The quoted 21 Dec note ('longer with the power before it is taken') is about the opening minutes and was answered there: FIRST_RUN.come.earliest is 90 s and PLAY_PAGE.loose.after is 60 s. The first word aloud is staged on purpose (WO1/CS2: hush, near shot, wonder then delight). PL1 (CR3a-03) only mends a ride made at that moment.

### Nothing in the run rewards doing something well, cleverly or differently, so there is nothing to master and little reason to replay.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/PLAY-FIRST.md, quoting Desmic: "easy to play but hard to master"; same page: "Loud ranks reward the fewest tokens, the most surprising answer and combinations." docs/THE-WHOLE-GAME.md 2.6: "The reward is a rank, a cheer and a word or two". docs/START-HERE.md section 3: "Progress is loud (DMC-style ranks, callouts)".
- **found:** solve() records `how` but treats every accepted answer the same: one line and one sound (src/city/play.ts:1139-1151). The seal has no grade (src/city/seal-place.ts:13-19). The rank and callout systems are fed by the old game's stations and flights (peal.observe at src/story.ts:1905; loud.station at 1912-1919; loud.landed at 826, 1160, 1460), which the run does not start.
- **what a player misses:** Each way of solving a problem has its own line, and the morning's court claps and laughs at makings. Nothing notices how clever, odd or economical an answer was: an absurd word gets the same reply as the obvious one with the same property. No one in the town sets a contest, and nothing hints that other ways exist. The mastery layer the pages promise (contests offered by the town) is absent.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/seal-place.ts`, `experiments/bellweather-arcade/src/court-scene.ts`, `experiments/bellweather-arcade/src/loud.ts`
- **needs:** the owner's decision on how loud ranks should be in the new story; voices for any new dares and cheers
- **checked:** src/worlds/first-words-play.ts PLAY_PROBLEMS: each way of solving has its own joke (dark 4, door 3, gap 5, plus the letter stones) and the page has nine catches with their own lines, so different approaches are answered differently. In the morning a sitter stands, claps and laughs at what he makes (src/court-scene.ts offer(), about 299-309). But solve() (play.ts:1139) reads only properties, so an absurd word and the plain one that share a property get the same line, and there is no grade, dare or comment on cleverness. loud and peal are fed only by story.ts beats the run skips. Ranks remain wanted as 'play the town offers' (docs/THE-STORY.md section 6; THE-WHOLE-GAME 2.6).

### Every ride and crossing runs by itself, so the player never steers anything.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minute 1: "Says more: bigger, many, ride it." docs/START-HERE.md section 1: "feel: Zelda BotW/TotK".
- **found:** startRide() moves him along a path that is a function of time only (src/city/play.ts:718-743): a fixed circle round the court. While `ridePos` is set, move() follows the seat and returns before reading any input (src/main.ts:830). crossGap() uses the same automatic ride (src/city/play.ts:1159-1172), and the stepping stones are an automatic hop (635-669).
- **what a player misses:** The player makes a dragon or a kite, climbs on, pushes the stick and nothing happens. The ride is a nine-second carousel. The best promise of the powerful minutes, to make a thing and fly it, turns into watching, and so does crossing the gap on something she made.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX for camera and feel, and touch steering at 844x390
- **checked:** src/city/play.ts:718-760: startRide's path is a function of k only (rideSecs 9, a loop round (1, 1.5)), and tickRide reads no input. crossGap (play.ts, about 1159-1172) reuses it with a 3.4 s path, 'span' included. tickHop moves him over the stones on a timer. src/main.ts:830 move(): `if(ridePos){followSeat();...return}` comes before any key or stick is read. The flightDrag banking in main.ts is read by the old skiff flight, not by play.ts. PL1 touches rides only for CR3a-03 (being flown back to the court), not steering.

### Zip can only walk and jog: he has no jump, sprint, climb, glide or swim.

- **weight:** weakens it · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md section 1: "indistinguishable from a top game (feel: Zelda BotW/TotK". Against it, docs/DECISIONS-20261210.md B3 (agent-recorded): "jump and glide on foot?): not now. Revisit after the world reskin."
- **found:** The keydown handler takes movement keys, Shift, E and Escape (src/main.ts:1354). Full stick is a jog, and Shift makes him slower, not faster (src/main.ts:830). Space is used only as a hold that opens the wheel (src/city/pieces-place.ts:257). A Sprint clip is loaded (src/main.ts:273) but the locomotion blends only idle, walk and jog.
- **what a player misses:** In the first minute a BotW player presses jump, holds sprint and runs at a wall or the water. Jump gives nothing on a tap, sprint slows him down and walls just stop him. His body is never fun by itself, and all play goes through words. Even a hop and a real run would change how the court feels.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/zip/zip-motion.ts`, `experiments/bellweather-arcade/src/people/clip-library.ts`, `experiments/bellweather-arcade/src/facade.ts`
- **needs:** the owner's decision (B3 deferred jump and glide until after the reskin); eyes on the RTX
- **checked:** src/main.ts:830 (stick or keys give jog, Shift gives .45 speed) and the keydown handler near :1354 (move keys, Shift, E, Escape). Sprint is only in the clip filter at main.ts:273. docs/DECISIONS-20261210.md:46 B3 defers jump and glide ('not now. Revisit after the world reskin'); it is an agent's answer that Desmic may overrule, it does not cover a faster run, and the reskin has since largely landed. No running brief covers it (CM2 is the lens, ZM1 the body and a landing clip). He is moved through the air only by automatic rides and the stone hop.

### Solving the dark, the door or the gap is answered with only one line and one sound.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md section 3: "Progress is loud". docs/START-HERE.md section 2, on docs/DIRECTING.md: the story "is told like a film, by camera, acting, sound and light".
- **found:** solve() (src/city/play.ts:1139-1151) marks the place solved, quiets other speakers, barks one line .8 s later and plays a latch, lift or cadence. It calls no lens move, no expression or reaction on Zip and no onlooker. By contrast, the first making gets a face and a shot (src/first-run.ts:635), and the first word after the seal gets aloud().
- **what a player misses:** The place itself answers a solution: the dark folds back, the latch lifts and the door swings, the thing carries him over, and some colour returns to his body. Zip's face and body do not react, no one in the court notices, and except on the letter stones the camera does not turn to show it. The 'I did that' beat is staged as a bark and a cue, far less than his first making or his first word aloud.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/zip/zip-v3.ts`
- **needs:** eyes on the RTX; ears for the three rewards
- **checked:** The world does answer. tickProblems clears the dark over about 2 s (uClear) and swings the door leaf open (doorOpen*1.7). solve() sends the made thing over or under the door to lift the latch, and crossGap lays the thing across and rides him over. The letter-stone crossing has its own side-on lens (frameCrossing, play.ts, about 655). Zip's body regains colour per solved problem (src/zip/zip-senses.ts, ZIP_GREY.way), and Mira's next page appears (PLAY_PAGES `after`). Missing in solve() (play.ts:1139-1151): any lens move, express()/react() on Zip, or onlooker.

### The arranging wheel is never needed after the shell, and nothing pays off a clever row.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md 2.11 table lists as missing "the row on the ring as the thing she works"; section 2.5: "Clever beats big." docs/FIRST-LEVEL-BUILD.md, minutes 6 to 12: "Puts two together."
- **found:** Every answer list for the dark, door and gap can be met by one thing's properties (src/worlds/first-words-play.ts:206-230). A made row only goes through the same checkProblems and checkPage as a spoken word (src/city/play.ts:1339-1348). The six pictures and four moments (src/worlds/first-words-pieces.ts:8-34) have no problem that asks for them.
- **what a player misses:** A row can make things a word cannot (a kite that runs, a tree that claps), and two of the shell's four answers are built for it. On the way after the shell no problem has an answer that favours a row, a picture or a captured moment, so the wheel drops out of the play just when the player has learned it, and it can be skipped for the whole level.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-pieces.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`
- **needs:** none for the logic; eyes on the RTX for how it reads
- **checked:** The THE-WHOLE-GAME 2.11 'missing: the row on the ring' line is the state of 21 Dec before AG1; the wheel is now built (src/city/pieces-place.ts, kit/piece-wheel.ts). Rows do pay off as toys: lent properties (play.ts readRow/makeRow, 1318-1348) and moments that make a thing run, rise, ring or clap, with their own lines (PIECE_LINES in src/worlds/first-words-pieces.ts). In the shell the 'run' and 'lift' answers favour rows (PIECE_TRAP.answers). But every answer in PLAY_PROBLEMS (dark, door, gap) can be met by a spoken or lent word, or a word plus 'many', 'long' or 'tiny'. No answer there needs a picture or a moment.

### From the gap to the Gate there is one narrow road with nothing optional on it.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md section 1: "Players discover how things work through choices and consequences" and the bar "feel: Zelda BotW/TotK".
- **found:** src/worlds/first-words-inward.ts:36-62: the walkable ground is a chain of circles 1.1 to 1.4 m in radius along x 2.5, one pool rim (5.6 m) and one platform (3.5 m). All of it runs straight north, with no side path in the data.
- **what a player misses:** The second half is a straight line of narrow bridges between two small round isles. Those isles hold a fisher, a sleeper, a heron, a frog and others to listen to, but every one is a piece of the pool or seal puzzle. There is no side path, view, find, joke or person that is there only for a curious player, and stepping off the line meets an invisible edge.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`, `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/city/court-place.ts`
- **needs:** eyes on the RTX; perhaps one or two models for a side find
- **checked:** src/worlds/first-words-inward.ts INWARD_WAY: path and path2 circles are 1.1-1.2 m, pool rim 5.6 m, seal platform r 3.5, `beyond` 1.1-1.4 m, all along x 2.5 with no branch. But the pool isle is a small ring to wander with six things to touch or hear, two of them people or beasts off the line (fisher at x 5.4, heron at 3.95), and the seal's isle has a sleeper at x 5.3 and a talking door. Each speaks a line, though all of them belong to the two puzzles.

### The powerful minutes have only one open want, Mira's page, and no dare or contest.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md 2.6: "Contests belong to the people of each place". docs/PLAY-FIRST.md: "Townsfolk give optional challenges for mastery".
- **found:** In phase 'all' the only goal in the data is PLAY_PAGE (src/worlds/first-words-play.ts:101-121). The three open problems come after the loss (206-230). The scene starts between 90 and 270 s (FIRST_RUN.come in src/worlds/first-words-run.ts, tested at src/first-run.ts:652).
- **what a player misses:** Once the page is caught, a player with unlimited power has nothing to aim it at except passers-by who smile. A biggest-kite dare or two people arguing over whose garden is stranger would give the power a use and make its loss hurt.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-play.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/court-scene.ts`
- **needs:** a voice for each new asker; eyes on the RTX
- **checked:** src/worlds/first-words-play.ts: PLAY_PAGE is the only want in phase 'all', PLAY_PROBLEMS are checked only in phase 'words', and PLAY_TOWN is passers' remarks. git grep on HEAD finds no dare in the court or play data; 'biggest' is only a synonym for the 'bigger' act. What softens it: court people laugh, take the thing or clap (court-scene.ts offer()), and pictures and moments can be gathered, but none of these asks for anything. Newer pages still promise it: docs/THE-STORY.md section 7 lists 'The biggest kite; dressing the festival' and 'two or three small optional encounters'; THE-WHOLE-GAME 2.6 has contests. The scene comes at 90 to 270 s, so there is room for one.

### Zip is funny mostly in lines, with only a few things he does.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md section 3: "Zip is funny (his answers to the Warden are jokes and things he does)". docs/THE-STORY.md section 3: "things he does, never speeches".
- **found:** The jokes are in PLAY_LINES (src/worlds/first-words-play.ts:132-175). His clip reactions are seven names (src/zip/zip-v3.ts:101-112). During play itself only 'startle' fires, once (src/city/play.ts:672-675), and 'flinch' at the shell (src/city/trap-place.ts:139). 'bow' and 'getup' have no literal caller in src. Eating is the other deed (src/city/play.ts:1281-1285).
- **what a player misses:** He has a handful of physical beats, most of which happen once: a jump of joy, a jump back, eating what he made, hopping the stones, being pushed back by the shell, patting himself down before the Warden. In ordinary play he has no bodily reaction to a failed bridge, the door that ignores him, a thing that follows him, a ride, or being left idle, so from the second making on the comedy is carried by his lines.
- **files:** `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/worlds/first-words-play.ts`
- **needs:** eyes on the RTX; some captured or generated clips
- **checked:** The reader undercounts the deeds. express('delight') also fires react('start'), the Happy Jump (src/zip/zip-v3.ts:489), at the first making and at the first word aloud. He jumps back at the first 'bigger' (play.ts:675), carries food and eats it in three bites (tickKinds), hops over letter stones, leans on and is thrown back by the shell (trap-place.ts:129-139), and searches himself for the joke in the Warden's scene (first-run.ts jokeT). Things are funny in themselves too: the confused creature with its '?', the door shaking, the span that sags. True: 'bow' and 'getup' have no caller; the bow was tried and taken out on purpose (first-run.ts:193).

### His bare isle, where what she writes stays, is not built, so nothing she makes lasts.

- **weight:** belongs to later worlds · **size:** large · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minute 19: "His isle (proposed ...) She writes a few things onto it; they stay." docs/THE-WHOLE-GAME.md 2.8: "they are there when the player comes back."
- **found:** docs/FIRST-LEVEL-BUILD.md marks it "HM1 (to brief ...)", and there is no task-HM1 file in docs/briefs. src/first-run.ts, src/city and src/dream make no save or localStorage call (git grep on HEAD), so made things are never kept.
- **what a player misses:** The player leaves with nothing of her own and finds nothing on returning. The game about making things from words forgets every one of them.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** the owner's decision: the page calls it a proposal
- **checked:** docs/FIRST-LEVEL-BUILD.md:22 (HM1, 'to brief') and no task-HM1.md in docs/briefs at HEAD. THE-WHOLE-GAME 2.8 keeps 'a taste only' of it in the first level, and no later note drops it. git grep on HEAD finds no localStorage use in src/first-run.ts, src/city, src/dream or src/story.ts, so nothing made survives. It is Claude's proposal, and that page's section 7 leaves to Desmic how much belongs in the first level; a player who never hears of the isle would miss it less than the lake wall.


## world-cast (16)

### After the Warden has emptied the court, everyone but two people goes straight back to their cheerful morning.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, minute 6: "Zip's patterns are nearly out. The court is quiet." src/first-run.ts:23, the run's own plan: "after: the court quiet, the sound back thinly". docs/DIRECTING.md point 7: "A quiet beat follows every spectacle."
- **found:** src/painted-life.ts:267-268 has the aftermath behaviour ("afterwards nobody strolls: people stand where they were, still watching the sky"), but only when root.userData.after is set. The only code that sets it is story.ts:367 afterAttack(), called from the old game's beats (story.ts:1320, 1432, 2062). first-run.ts touches only lf.alarm and lf.hush, and clears alarm at step 'after' (first-run.ts:227). So painted-life's else branch (the `wasAlarm` line) gives each person their morning idle back, strollers walk, and passers-by wave (PASS_WAVE). In court-scene.ts tick, every actor not in `pale` goes back to clipsAt(), the morning loop. first-run's state.after only holds F.follow.ids, ['glass','friendB'] (first-words-run.ts:58). In frames of the tested build b-794a8050caf1 a woman strolls past as control returns (quality/sup/whole-844-20261223/s-29) and groups stand gesturing at 300-315 s (quality/av5/c/whole-1920/talk.jpg, bell.jpg).
- **what a player misses:** The biggest thing that happens in the level leaves no mark on the town. Seconds after their voices were taken and Mira was led away, people stroll, wave and gesture as before (without murmuring). The player has nobody to feel the loss with, and the two pale ones hardly stand out.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/painted-life.ts`, `experiments/bellweather-arcade/src/court-scene.ts`, `experiments/bellweather-arcade/src/worlds/first-words-court-acting.ts`
- **needs:** eyes on the RTX; a few aftermath poses chosen from the clips already loaded (sitting down, holding someone, looking where he went)
- **checked:** HEAD src/painted-life.ts:268,293 (aftermath only if root.userData.after; else each idle is given back) and :295 (passing waves); git grep finds no setter in first-run.ts, whose 'after' step only clears lf.alarm (:227) and whose 'free' step ends crowd() (:233). court-scene.ts: any actor not in `pale` returns to clipsAt(). Frame quality/sup/whole-844-20261223/s-30: the rider flings his arms wide seconds after the loss. Not in the MF2 or TS4 briefs. What mark there is: the shell, thinner sound, the two pale ones, and the gardener's one line 'It went dark when he passed' (first-words-play.ts:190).

### The Gate, the character who asks the level's last question, is an empty arch with no face, eyes or mouth.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md, 'The Gate, Blossom Isle's talking door' (line 566 on): "Architecture with a face" with "two teal hard-light eyes that follow Zip, and a **letterbox mouth**". docs/THE-STORY.md section 7: "The Gate asks every arrival one thing: 'What are you after?'"
- **found:** src/first-run.ts:307-315 clearIsle(), whose comment says it removes "the relay, the face and the painted view in the arch... the arch itself and the isle stay". OA_GATE_LOOK (src/worlds/first-words-city.ts:839) also hides the old face board. Nothing replaces them. The question is a bark, o.bark('gate_ask','start') in ask(), first-run.ts. Frames: quality/sup/run23-844/s-69-gate-asked.png and quality/av5/c/whole-1920/gate.jpg and end.jpg show a bare stone arch with light strips.
- **what a player misses:** A voice asks Zip what he is after and nothing on screen is asking it. The closing exchange has one actor. Zip looks up at a blank keystone, so the last beat reads as a caption, not a meeting.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-city.ts`, `experiments/bellweather-arcade/src/city/way-dress.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`
- **needs:** a picture and a model (a face in low relief for the keystone, with moving brows, eyes and mouth slot), eyes on the RTX; its voice
- **checked:** HEAD src/first-run.ts clearIsle() and its comment ('the relay, the face and the painted view in the arch' go); first-words-city.ts:833-840 OA_GATE_LOOK hides the old face board; quality/av5/c/whole-1920/gate.jpg 474-478 s and quality/sup/run23-844/s-69 show a bare arch. docs/STATE.md:61 (GT1, 22 Dec) reworked the shots and notes the Gate's question has no voice; it adds no face. No newer note drops the face, and no running brief covers it.

### The old game's teaching boards still hang in the court, with lines written for a puzzle that no longer runs.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md 'Words in the air' (line 79): "There are no screens, devices, adverts or labels over people." Desmic, 12 Dec, in docs/START-HERE.md section 3: "text cards read as card you would see on a website and not in game". docs/STATE.md on SC2 (line 9): "the old game's beats no longer show on it".
- **found:** src/worlds/first-words-echo.ts:47-54 places a plaque over the bell frame, a chalk slate, a 'Spring Festival' poster and a 'Harbour log' board. Their text (from line 58) is the old skiff puzzle's word supply: "Skiff rise slowly.", "Kites rise to Blossom.", "All roads lead toward Bellweather." src/story.ts:407 builds them (buildEcho) on the city level too. clearIsle() clears such boards only at the Gate isle. In the tested build the dark navy, teal-edged plaque hangs in the middle of the view for the whole dark-way problem (quality/av5/c/whole-1920/bell.jpg 317-324 s, arch.jpg 324-328 s), and the festival poster stands by the east bed.
- **what a player misses:** The player walks under a screen-like panel of odd repeated sentences that mean nothing in this game. It covers the picture at one of the three open problems, looks like a web card, and points to a skiff and a festival the level does not have.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-echo.ts`, `experiments/bellweather-arcade/src/story.ts`, `experiments/bellweather-arcade/src/city/court-place.ts`
- **needs:** eyes on the RTX after they are gone (is the arch bare without them?)
- **checked:** HEAD src/main.ts:971 builds ECHO_SAYINGS on the city level (the reader's story.ts:407 is a different thing, the word motes, but the result is the same); first-words-echo.ts:47-68. Frames s-31, s-33, s-34 of quality/sup/whole-844-20261223 show the navy plaque ('All roads lead toward Bellweather...') over the dark way and the Harbour log board by the door. Task GI1 only made a sign brighten when read (main.ts:975-976). The ledger row TS2-D5 is about the sign's floating words, not the boards.

### No living creature is near the player: the court's swallows went with the old nest wall, and nothing replaced them.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md, the town court (line 604 on): "swifts and bees with homes in the walls" and "the great blossom tree (9 m, pink canopy, bees in it at dawn)". Item 13, Nest wall: "The town holds more kinds of life than the land below." docs/THE-STORY.md section 8: "the place is alive, and living land and water are always in view".
- **found:** src/worlds/first-words-court-garden.ts:37 comments out nestWall ("nests: 7, birds: 9"). src/kit/half-garden.ts:331-348 makes the 'garden-birds' only from that entry (W.birds). The new nest wall is a still model (first-words-city.ts:728, kind 'nestwall'), and the palette entry birds.names ['garden-birds'] (:658) now matches nothing. The only wild creatures left are painted-life.ts birds(): nine gulls of two triangles each, circling a centre at (-26, 34, -150). A search of src found no cat, dog, bee, butterfly or fish built by the city run except those the player speaks. The soundscape still plays birdsong.
- **what a player misses:** The player hears birds and sees none. Nothing lands, scatters as Zip runs up, sleeps in the sun or goes silent when the Warden comes. The garden is beautiful and empty of life, and the Warden has no small signs to take away.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-court-garden.ts`, `experiments/bellweather-arcade/src/kit/half-garden.ts`, `experiments/bellweather-arcade/src/city/court-place.ts`, `experiments/bellweather-arcade/src/painted-life.ts`
- **needs:** a model or two (a swift, one ground animal) and eyes on the RTX
- **checked:** HEAD src/worlds/first-words-court-garden.ts:35-37 (nestWall commented out, birds: 9); src/kit/half-garden.ts:330-336 makes 'garden-birds' only from it; painted-life.ts:27-46,177 has nine two-triangle gulls round (-26,34,-150). Grep of src/city, src/kit, court* and first-run.ts finds no other wild creature (sky-surf.ts's flying fish belongs to a flight that first-run.ts never calls). Only the pool's puzzle speakers, a letter-creature frog and the painted 'heron', come close to an animal, and they come after the court and the way.

### Nobody in the playable court makes anything by speaking, or uses anything; their hands are empty.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/THE-STORY.md section 6: "Everyone's word makes things there". docs/WORLD-BIBLE.md, 'Six townsfolk': "each seen doing the one thing they are after". Painting 40 (people and their pursuits).
- **found:** The city run's people play body clips only. src/worlds/first-words-court-acting.ts:353 says of the gardener's watering: "the hand holds no can: a can is not modelled". The 'stall' person faces the kite-maker's stall with nobody keeping it (same file, line 431). The one held prop in the acting data is the old man's glass flower (holds 'glass-lily'). The town's one showing of the rule, the baker's "Bread!" (FIRST_MAKE, story.ts:495-500), is called from the old wake beat (story.ts:1705), which the city run does not play. Otherwise only the opening film's woman at the rim makes something by saying it.
- **what a player misses:** No townsperson in the playable court says a thing into being: the only makers seen are the film's woman, Mira's wordless dome in the Warden's scene, and Zip. Apart from the old man's glass flower and whatever Zip gives them, the people mime their pursuits (watering with no can, drinking at a stall nobody keeps), so 'everyone's word makes things' is not seen in play.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-court-acting.ts`, `experiments/bellweather-arcade/src/painted-life.ts`, `experiments/bellweather-arcade/src/court-scene.ts`, `experiments/bellweather-arcade/src/kit/made-things.ts`
- **needs:** a few small prop models, eyes on the RTX; short voice lines if the makers are to be heard
- **checked:** HEAD src/worlds/first-words-court-acting.ts:131 (the old man holds a glass lily and tends a bed of five); src/court-scene.ts:21,39 (the nearest person takes and keeps a thing Zip makes); first-run.ts step 'dome' (Mira raises her dome herself). Confirmed: court-acting.ts REPERTOIRES.gardener 'the hand holds no can', the stall has no keeper, and FIRST_MAKE is only in story.ts's old beats.

### The way's doors and buildings are medieval: an oak door with brass straps and a small stone castle tower with a red tiled roof.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** Desmic, 18 Dec, docs/WORLD-BIBLE.md line 242: "Everything in that world has to show the abundance of material and technology and intelligence we have in the world. Also beauty." Section 3, item 2, Door: "An oval opening 2.3 m tall with two leaves of grown alloy... There is no handle and no lock". Desmic, 21 Dec (docs/STATE.md line 120): "does it makes sense in our 400..." year world.
- **found:** src/worlds/first-words-city.ts:870-872 OA_DOOR_LOOK: "oak planks in a cream stone frame with brass straps", with a ring pull and a latch bar, built by restyleDoor in src/city/way-dress.ts. src/city/inward-place.ts:86 lodge(): a round stone tower with a conical red tiled roof, a plank door and a bracket lamp, beside the seal. Frames from the tested build: quality/av5/c/whole-1920/arch.jpg 329-335 s (door) and rest.jpg 421-425 s and gate.jpg 464-466 s (lodge).
- **what a player misses:** Two of the places where the player stops longest, the door problem and the Warden's seal, are dressed as a fairy-tale village. Year 4000 disappears just where the player looks hardest.
- **files:** `experiments/bellweather-arcade/src/city/way-dress.ts`, `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-city.ts`, `experiments/bellweather-arcade/src/city/play.ts`
- **needs:** a picture and probably a model each. The play must keep its reading: the door has a latch that a bird lifts, and it can be burnt or forced.
- **checked:** HEAD src/worlds/first-words-city.ts OA_DOOR_LOOK ('oak planks in a cream stone frame with brass straps, a ring pull and a latch bar'); src/city/inward-place.ts:86 lodge(); seen in quality/av5/c/whole-1920/arch.jpg 329-335 s, rest.jpg 421-425 s, gate.jpg 464-465 s. The supervisor put Desmic's 4000-year test to the lamp posts and the runner (docs/STATE.md:120), not to the door or the later lodge (PS1, STATE:75). docs/DECISIONS-20261210.md:20 has him objecting to 'medieval mixed with future'. No running brief covers it.

### The quiet pool and the seal are peopled by stand-ins: a painted songbird on two sticks as the heron, a stiff hand-posed fisher and sleeper, a toy boat.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/DIRECTING.md point 3: "Every person the player can stand near in the first level has one authored performance of a few seconds that says what their words do not." docs/FIRST-LEVEL-BUILD.md section 1, minutes 12 to 15: "a quiet place by the water".
- **found:** src/city/inward-place.ts:36-84 madeOf(). The heron is mk.thing('bird') scaled to 1.1 m with two cylinder legs. The fisher and sleeper are two townspeople (seeds 4107, 5213) sat by fixed bone turns in sit(), with no clip, only breathing and a head turn. The rod and its line are bare cylinders. The lily pad is a disc, and the boat is the painted boat the player can also say. The tested build's sheet (quality/av5/c/whole-1920/pool.jpg, 376-382 s) shows a round blue bird as big as Zip's body where the line says a heron fishes. These are the only two people after the court.
- **what a player misses:** The puzzle asks the player to visit each of these and listen closely, so they fill the screen for about two minutes. They read as placeholders from the word toy: the 'heron' is not a heron, and the two people never do anything. The level's most inward place is its least alive.
- **files:** `experiments/bellweather-arcade/src/city/inward-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-inward.ts`, `experiments/bellweather-arcade/src/people/town-people.ts`
- **needs:** models (heron, boat, rod), seated and lying clips (the court already has seated ones), eyes on the RTX
- **checked:** HEAD src/city/inward-place.ts:41-80 (heron = mk.thing('bird') plus two cylinder legs; sit() fixed bone turns; rod and line are cylinders); first-words-inward.ts sources; quality/av5/c/whole-1920/pool.jpg 377-381 s shows a round blue bird larger than Zip in the frame. The fisher does turn to look at Zip (`look`), nothing more. PL4's 'Made things, not primitives' produced this state, and no running brief goes further. The sleeper is at the seal, not the pool.

### Nobody from the town is there when Zip's speech comes back, and nobody lives on the isle where the level ends.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/WORLD-BIBLE.md, Blossom Isle, 'Who lives there' (line 625 on): "Tenders who love the orchard and grow blossom by saying it (3-4 of them on ladders and terraces), and the Gate. Bees, and the birds of the falls." docs/THE-STORY.md section 7, Loss: Mira goes "so he leaves the town its voices".
- **found:** After the court the only people built are the fisher and the sleeper (inward-place.ts:71). regainSpeech at the seal plays on Zip alone (first-run.ts:631, onSealOpen). toGate() then whites out to the isle, where clearIsle() keeps only ground, trees, hedges and the arch, and OA_GATE_PLACE (first-words-city.ts:848) adds path, beds, lights and two banners. No person is placed on the isle. Frames: gate.jpg 473-478 s and end.jpg 501-504 s are empty of people.
- **what a player misses:** One townsperson, the sleeper, lies about 3 m from Zip when his speech returns and does not wake, turn or answer. No one else hears it, and the Gate isle, where the level ends, has no people at all. So his first word aloud and the arrival are met by nobody.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-city.ts`, `experiments/bellweather-arcade/src/people/town-people.ts`
- **needs:** a staging choice (orchard tenders at work, or the town heard answering across the water); existing models can play them; eyes on the RTX
- **checked:** HEAD src/worlds/first-words-inward.ts:127: the sleeper lies at [5.3,-43.8], about 3 m from the centre of the seal's platform [2.5,-44.3] where Zip speaks (rest.jpg 425-435 s shows the two side by side). first-run.ts:512,631 regainSpeech gives that person no part. Confirmed: clearIsle() and OA_GATE_PLACE put no person on the Gate isle (gate.jpg 473-478 s).

### The Warden is simply there after a cut and switched off after another; he is never seen arriving or leaving.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** Desmic, quoted in docs/THE-STORY.md section 4 (line 139): "the warden challenging Zips along its journey with dramatic entrance". The same page, line 298: "The 'dramatic entrance' belongs to his cases, which arrive as spectacle".
- **found:** src/first-run.ts, step 'come': "a cut: he is there, out over the lake". src/worlds/first-words-run.ts:99: "low, behind the crowd, looking up at him: he is there, still". Leaving: step 'after' calls W.show(0) and step 'free' sets W.root.visible = false, while the picture is on Zip. No step shows him crossing the water, going, or closing the way. Afterwards his body does not appear again; in src/city/seal-place.ts the seal is a pale disc with written lines. The dormant ring gate on its rock (first-words-court-garden.ts) is not used by him.
- **what a player misses:** His coming is prepared (a far pale figure in the morning) and staged as a cut to stillness on purpose. What is missing is his leaving: he fades out while the lens is on Zip's face, so the player never sees him go, or which way he and Mira went, though the rest of the level follows her. The far figure may also go unnoticed, since nothing points to it.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/warden-figure.ts`
- **needs:** eyes and ears on the RTX; the story page wants him himself quiet, so the entrance has to be in the world (water, light, sound) more than in him
- **checked:** HEAD src/first-run.ts:61,650 with first-words-run.ts:44: a pale still figure stands far over the lake from 50 s of play, as docs/FIRST-LEVEL-BUILD.md minutes 2-4 ask. The cut to 'he is there, still' is the intended staging, and docs/THE-STORY.md:298 keeps him quiet and gives the spectacle to his case. The scene has its spectacle: people frightened one by one (ARRIVAL), the hush, glyphs lifting, colour draining. Mira is seen going into his light (steps 'fall' and 'gone', :678-681), and the shell closes over the court. Confirmed: 'after' only calls W.show(0), so his going is never shown.

### The sky over the court is emptied of craft, kites and lift gardens all morning, and comes alive only after the Warden has won.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/WORLD-BIBLE.md, everyday things: item 8 (kites flown for joy), item 16 (the lift envelopes) and item 37 (small carrier craft). docs/DIRECTING.md point 6: "Under the Warden colour leaves".
- **found:** src/worlds/first-words-city.ts:658 OA_PALETTE.hide lists 'city-life:city-craft', 'city-kite-lines', 'garden-envelopes' and 'skiff', applied by court-place.ts when the court is dressed. Then src/first-run.ts:234 (step 'free') calls traffic(true), which sets visible = true on every object matching trafficNames (:243): the craft on their lanes, the city's kites and their lines, and the lift envelopes. That undoes the court's own hiding. The Gate frame of the tested build shows balloon-like envelopes over the arch (quality/sup/run23-844/s-69).
- **what a player misses:** The city's craft and kites, and the lift envelopes under the rail, are hidden as old toy-style things when the court is dressed. The end of the Warden's scene then switches them all back on (first-run.ts traffic(true)). So the morning's sky has only the wall's boats and riders, the flight school's sails and far gulls, while the older-style traffic returns just after the loss. The envelopes hang below the court, not overhead.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/court-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-city.ts`
- **needs:** eyes on the RTX before and after the scene; perhaps one craft or kite model at the agreed look for the morning
- **checked:** HEAD src/worlds/first-words-city.ts:658 hide list applied by court-place.ts:151; first-run.ts:234,243-244 traffic(true) sets those same names visible, undoing it. But every 'garden-envelopes' entry sits below the court (y -4.2 to -16, first-words-court-garden.ts envelopes), so they do not fill the sky overhead. The morning still has sail boats and riders on the wall of water and the flight school's red sails.

### Every person is an ordinary human in a coat; nothing shows that people and machines have become one.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md line 371: "skins carrying a faint pattern of living light. A few in any crowd are plainly not of human birth." 'Six townsfolk', number 6: "**The Made One**... Plainly not of human birth". Line 815: "some not of human birth (Desmic 19 Dec...)".
- **found:** src/people/town-people.ts COURT_CAST (:91), FOLK_CAST (:111) and CHILD_CAST (:82) draw on eleven grown models and one child, and none is a made person. The only light on the townspeople is a small sign at the collarbone (soul(), painted-life.ts), used mainly to go white under the Warden. The bible's Asker and Wind-player are not in the court either.
- **what a player misses:** The player cannot tell that this is a merged humanity in the year 4000. Zip looks like the only being of his kind, which contradicts the story and loses one of the world's strangest and loveliest sights.
- **files:** `experiments/bellweather-arcade/src/people/town-people.ts`, `experiments/bellweather-arcade/src/people/real-people.ts`, `experiments/bellweather-arcade/src/worlds/bellweather-folk.ts`
- **needs:** a picture and one or two models (at least one Made One); a skin-light pattern in the people's material; eyes on the RTX
- **checked:** HEAD src/people/real-people.ts:43 TownWho and town-people.ts COURT_CAST, FOLK_CAST, CHILD_CAST: only grown human models and one child; the only light on them is soul() at the collarbone. docs/WORLD-BIBLE.md:371, 592-595 and 815 still hold, and docs/DECISIONS-20261210.md:418 ('a mixture species where humans have joined with technology'). Desmic's 'is not different from them' excuses most of the crowd, but not the absence of anyone plainly made. No running brief covers it.

### The day never moves: the level has one fixed morning light and one weather from the first word to the Gate.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** docs/DIRECTING.md point 6: "The day's light is the arc of the level."
- **found:** src/worlds/first-words-moods.ts:65-70 changes mood only by place, for the old isles: garden and Blossom Isle 'morning', Loom 'afternoon', Chime 'dusk'. The city level's court, way, pool and seal (x about 2.5, z 0 to -60) and its Gate at Blossom hold 'morning'. A read of src/first-run.ts found only the Warden's drain and quiet, and no change of hour or weather.
- **what a player misses:** The end of the journey looks like its beginning. A fisher who says he fishes at dawn sits under the same sun as the first kite. Darkness, evening light and mist, which could carry the loss and the return, are never used.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-moods.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** eyes on the RTX at each stop; agreement with WL1, which holds the mist and water tone now
- **checked:** HEAD src/worlds/first-words-moods.ts FIRST_WORDS_MOOD_ANCHORS: garden and Blossom both 'morning', and main.ts:843 blends by those anchors only; no mood or hour call in first-run.ts, city/play.ts or court-place.ts. docs/DIRECTING.md:36 'The day's light is the arc of the level' is the newer direction. The Warden's drain and the shell are the only changes, and both pass. WL1's brief covers mist and water faults, not the hour.

### The town's own matter never answers when its people talk.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md 'Words in the air (the answering world)', line 79: "The town's own matter answers speech: words are drawn in mist breathed out by the gardens, on the backs of leaves, on water, in flocks of lit motes and in the grain of a bench".
- **found:** The air lights (src/city/way-dress.ts, airLights) only bob and turn. The townspeople's talk (painted-life.ts chat, greeters' say()) drives a speech strip and a voice, with no call into leaves, water, benches or lights. The play's glowing word signs belong to Zip's words (first-words-play.ts:187-196).
- **what a player misses:** The most original thing about this world is written down and not seen. Talk appears as a caption strip beside a person, as in any game.
- **files:** `experiments/bellweather-arcade/src/painted-life.ts`, `experiments/bellweather-arcade/src/city/way-dress.ts`, `experiments/bellweather-arcade/src/kit/half-garden.ts`
- **needs:** eyes on the RTX; must not be confused with the words the player can collect
- **checked:** HEAD src/court-kit.ts:53,133 did brighten the kit's lamps when people spoke (main.ts:972), but court-place.ts:183-191 hides every 'kit:lamp:' in the new court and puts airLights in their place, and way-dress.ts has no speaking input. painted-life.ts talk drives only a strip and a voice. So the one answer the town had was lost.

### The same faces stand two and three times in one court, and every child is the same child.

- **weight:** polish · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md 'Six townsfolk' describes six distinct people. The casting's own note in src/people/town-people.ts (above FOLK_CAST) speaks of "the younger six, two of them twice (far apart...)".
- **found:** Counting COURT_CAST and FOLK_CAST at HEAD: gardener three times (friendA, benchB, bed), twists three times (canopy, rail2, stroll3), and weaver, topknot, seagreen, braid and tails twice each. That is far past the note's two. They differ by a hue turn and about 5 per cent of height. The court's child, the outlook's child and the film's child are one model (CHILD_CAST :82).
- **what a player misses:** The court is small and the player crosses it for minutes, so the same head and coat cut in another colour is noticed, most of all in the wide shots of the Warden's scene.
- **files:** `experiments/bellweather-arcade/src/people/town-people.ts`
- **needs:** four to six more people models (at least two children and an older woman), then eyes on the RTX
- **checked:** HEAD src/people/town-people.ts:82-125, counts checked: gardener 3 (friendA, benchB, bed), twists 3 (canopy, rail2, stroll3), weaver, topknot, seagreen, braid and tails 2 each; CHILD_WHO is one model. The CASTING rules (apart 4 m, hue and height differ, at most 2 of a face per composed shot) soften it by design, so it is polish, as the reader weighed it.

### The people on the big halls beside the court are plain upright capsules that never turn.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** src/worlds/first-words-city.ts:723 on (OA_PLACE, second pass): two halls brought closer "so their galleries and the people on them read at 844x390". docs/START-HERE.md section 1, the bar: "beauty: Arcane".
- **found:** src/city/court-place.ts:371 buildGalleryPeople(): CapsuleGeometry(.22, 1.1, 2, 6), six on each of three lines on each of six halls, sliding at .7 m/s (OA_GALLERY_PEOPLE), none on Low. The far bridges use the same shape (src/city/city.ts:757), as do the people on the lake wall's boats (court-paint.ts:615).
- **what a player misses:** From the way and the seal, where a hall fills half the picture, its people are little pegs gliding along a line. The city looks like a model of a city.
- **files:** `experiments/bellweather-arcade/src/city/court-place.ts`, `experiments/bellweather-arcade/src/city/city.ts`, `experiments/bellweather-arcade/src/city/court-paint.ts`
- **needs:** a very light walking figure (or painted card) and eyes on the RTX
- **checked:** HEAD src/city/court-place.ts:368-392 buildGalleryPeople(): CapsuleGeometry(.22,1.1,2,6), placed with an identity rotation (qI) and slid along a line; returns early on Low. The halls fill about half the frame at the seal and the crossing (quality/av5/c/whole-1920/gate.jpg 464-470 s). Not in the ledger or a brief. Polish.

### The sky and skyline are one isle fifteen times and one hall six times.

- **weight:** polish · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/WORLD-BIBLE.md gives each isle its own landmark, people and cycle. docs/THE-STORY.md section 8: "living land and water are always in view".
- **found:** OA_PLACE (src/worlds/first-words-city.ts:723 on) lists 15 entries of kind 'isle', 6 of 'hall' and 4 of 'shell', each kind a single model turned and scaled; halls also vary in tint. The isle has only a far copy (public/props/place/place-isle-far.glb). The lake's garden isles are off (OA_LAKE_LIFE.isles is [], :679).
- **what a player misses:** The hanging isles are one model fifteen times and the winged halls one model six times, and no isle shows any life or a reason to go there. The skyline as a whole is not empty of landmarks: the lake wall and far shore, the ringed moon, the spires and the round terrace with falls are there. WL1 is working on the missing pink isles.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-city.ts`, `experiments/bellweather-arcade/src/city/court-place.ts`
- **needs:** two or three more isle models with a sign of life on each; WL1 is working on the missing pink isles, so wait for it
- **checked:** HEAD src/worlds/first-words-city.ts OA_PLACE: 15 'isle', 6 'hall', 4 'shell', each one model, as counted. But the distance holds other landmarks: the wall of water with the town on the far shore overhead, the ringed moon (first-words-moods.ts FIRST_WORDS_MOON), pale spires and a great round hanging terrace with falls (s-16 and s-34 of quality/sup/whole-844-20261223; pool.jpg 377-388 s).


## sound-voice-music (10)

### From the moment the player takes control until after the seal there is no music at all, because the new run has no mood in the sound data.

- **weight:** blocks a whole first level · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/DECISIONS-20261210.md:120 (Desmic): "great characters, good music to engage us". docs/OPENING-STORYBOARD.md board 8: "The music settles into the court's own." docs/WORLD-BIBLE.md section 7: "The score: felt piano, celesta, glass harmonica".
- **found:** src/story.ts:2049 sets beat = 'run' for the level. src/worlds/first-words-sound.ts:93-109 (FIRST_WORDS_BEAT_SOUND) has only the old game's beats (meet, attack, spark, isle...) and no 'run'. src/main.ts:1326 calls scape.setMood(... bs?.mood ?? null), so the mood is null, and src/kit/soundscape.ts:695 plays phrases only `if (mood ...)`. The piano phrases, town mood, tension mood and puzzle mood never play. Both recorded runs agree: one setMood event, args [null], at 0.05 s, and no theme request in the trace until the Gate (416.8 s at 844, 431.4 s at 1920). The first-run.ts music holds (lines 168, 223, 234, 516) turn down a music bus with nothing on it.
- **what a player misses:** About six minutes of play (morning of making, crowd, chase of the page, the way out, pool, seal) with only wind, water, birds and effects. The film ends on a sung chord and then the score simply stops. The fall from joy to loss is not scored, so the morning is less joyful and there is no music for the Warden to take away.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`, `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/worlds/first-words-themes.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** Ears (Astra or Desmic). A one-line mapping brings back sparse phrases; a real score for morning, after the loss, pool, seal and gate needs composing and a listener.
- **checked:** HEAD src/story.ts start(): `beat = 'run'`. src/worlds/first-words-sound.ts FIRST_WORDS_BEAT_SOUND has no 'run' key. src/main.ts:1326 passes `bs?.mood ?? null`. src/kit/soundscape.ts tick plays a phrase only `if (mood && ...)`. The only written-theme requests in the run's director are at phase 'gate' and at the last picture (first-words-sound.ts:192, 197). The Warden and Mira line cues fire inside the scene at music gain 0. No brief in hand mentions music, no ledger row covers it, and I found no newer note choosing an unscored morning. DIRECTING.md 5 says only 'Silence is used'.

### Outside the Warden's scene the town and the lab are almost entirely mute: about 45 lines beside Zip's have no clip, and no task in hand makes them.

- **weight:** blocks a whole first level · **size:** large · **how sure:** certain · **refuter:** partly
- **promised:** docs/DIRECTING.md, What it changes: "recorded voice are on the main line of work, ahead of systems". docs/OPENING-STORYBOARD.md board 1: "A small room: a fan, a chair. Two tired voices."
- **found:** Keys recomputed from HEAD for the level's own data files (play, pieces, inward, run, film, the scene's lines, street lines): about 12 voiced, 113 silent. Zip 1 voiced / 68 silent; Town 0/14; Gardener 0/6; the pool's and seal's speakers in first-words-inward.ts 0/9 (plus the seal's own three spoken lines, silent in the trace); Gus 0/3 and Pim 0/2 (film and last shot, src/worlds/first-words-film.ts:19-21, first-words-run.ts end.lab); Gate 0/1 ("What are you after?"); street passers-by about 4/10; Warden 3/0; Mira's scene lines 2/0. Each recorded run played 7 clips and logged 41 no-clip events. VZ1 covers Zip only. tools/voice-lines.mjs reads none of first-words-play, -inward, -pieces, -run or -film, so public/voice/lines.json (217 lines, mostly the old game) cannot list these lines to be acted. The silent lines are partly known as D1222-19; the film's lab lines and the tool's blind spot are not in that row.
- **what a player misses:** The silent lines of the town, gardener, pool, seal and Gate are already an open ledger row (D1222-19), but no running task will voice them. Not in that row: the lab's lines in the film and at the end are drawn as text only, with no code that would play a clip; and the voice list tool does not read this level's files, so none of these lines can be acted until LX1's proposed tool change goes in. The town does murmur without words in the morning. What is missing is any spoken line you can make out, most of all the seal's three lines in the Warden's voice, the Gate's question and the lab's opening exchange.
- **files:** `experiments/bellweather-arcade/tools/voice-lines.mjs`, `experiments/bellweather-arcade/public/voice/lines.json`, `experiments/bellweather-arcade/public/voice/manifest.json`, `experiments/bellweather-arcade/src/worlds/first-words-voice.ts`
- **needs:** Voices (generated and listened to). The casts for Town, the pool things and the seal are marked PROPOSAL in first-words-voice.ts:51-67 and wait for the owner's word.
- **checked:** TASK-LX1-NOTES.md section 1: 142 lines, 14 with a clip. The Town, Gardener, pool, seal, Gate, Gus and Pim lines are all marked 'no'. Most of this is already ledger row D1222-19 (qa/found-20261222.md:174, open: the town's barks, the pool and seal, the gardener, the bell woman, the Gate). VZ1 is Zip only. LX1 section 5 items 4 and 6: the lab lines are drawn as text and no code would play a clip, and tools/voice-lines.mjs does not list this level's lines. A proposed version is in _scratch_review/lx1/. The morning town is not mute: SN2 added a wordless murmur (soundscape.ts folk).

### The townspeople never get their voices back: after the Warden's scene the court's murmur is off for the rest of the level.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md section 4.3, world 1: "He takes the voices; Mira goes with him so the town keeps them." The scene's own code says the same: src/first-run.ts:219 "the voices go home, but for those who went with him by choice".
- **found:** src/worlds/first-words-sound.ts:205 sets s.folk(0) in every phase after the scene: 'after', 'gate' and 'end', including the last picture. Nothing raises it again. The quiet floor also stays at .55 falling to .3 (first-words-run.ts after:, first-run.ts:234 and 689) while birds stop above about .07 (soundscape.ts:686), so birds are gone too: the last bird is at 149 s of 448 at 844, and at 1920 none between 142 s and 445 s.
- **what a player misses:** The court's murmur is set to zero for every phase after the Warden's scene and never returns, though the scene shows the words going home and Mira gave herself so the town could keep them. The wind, water and birds do come back, at Zip's first word aloud after the seal (or his answer to the Gate). The people do not.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`
- **needs:** Ears, and a directing choice about when and how much of the murmur returns (the voices going home, or his first word aloud). The few seconds of silence after the loss should stay.
- **checked:** HEAD first-words-sound.ts: `else if (phase === 'after' || phase === 'gate' || phase === 'end') { folkK = 0; s.folk(0); }`, and nothing raises it later. Its own comment says 'nobody is heard until they have them back'. first-run.ts step 'fall' says 'the voices go home'. CR3c-10 records the permanent silence only as a processing cost. Against the reader: first-run.ts:529 sets quietTo = 0 and releases the music hold when Zip first speaks after the seal, so wind, water and birds do return with his voice, with a cadence and a chime.

### Zip's return at the Gate is scored by a theme that plays at zero volume when the player has not spoken first.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/WORLD-BIBLE.md section 7: "First Word" (Zip): four rising notes... played on celesta and viola". docs/DIRECTING.md 5: "Sound carries what is not said."
- **found:** src/worlds/first-words-sound.ts:192 asks for 'first-word' (warm, level .48, 1.3 s delay) as the gate phase begins. If the player has not yet spoken aloud, first-run.ts:516 has already set quietTo = .82 and music hold .15, and soundscape.ts:694 multiplies the music bus by gone(.72), which is 0 at quiet .82. The hold is released only as he answers (first-run.ts:529), about 11 s later, when the theme's roughly 5.5 s of notes are over. In both recorded runs the theme was accepted (416.8 s, 431.4 s), and at 844 ask.wav stays flat at about -57 to -62 dBFS until his line.
- **what a player misses:** If the player has said nothing aloud between the seal opening and the Gate, 'First Word' is requested as he arrives but plays at zero volume, because the place is still holding its breath, so the walk to the Gate is bare air. A player who spoke first hears it. The theme is also sung in the opening film, so it is not wholly unknown to the player.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** Ears: decide whether the arrival is scored or the theme comes after his answer, when the world's sound returns.
- **checked:** The muting is real: first-words-run.ts `aloud.hush: .82`; first-run.ts:516 sets quietTo = A.hush and music hold .15; soundscape.ts musicBus is multiplied by gone(.72), which is 0 at .82; the theme is asked for at first-words-sound.ts:192 with delay 1.3; the release comes only at first-run.ts:529. But a player who says anything aloud after the seal has already released the quiet and hears it. The hero's theme is also not confined to the last picture: film-sound.ts phrase() sings 'First Word, E G A C' in sky(), word() and air() during the opening film.

### The Warden's theme and Mira's theme are written but no player of the level can hear them.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/WORLD-BIBLE.md section 7, three themes: "Hush" (the Warden): one held glass-harmonica note, then a two-note lullaby"; "Follow my lights" (Mira)... it continues in the distance... after she is taken".
- **found:** Themes: src/worlds/first-words-themes.ts ('hush', 'follow-my-lights'). In the level they can only come from the line cues in first-words-sound.ts:59-64 (warden-words, mira-first). Those wait until the line's ducking ends (soundscape.ts tickThemes), and by then the scene has set quiet to 1 (first-run.ts:168, rate 1/5.5, done before his first line ends), which makes the music bus gain 0 (soundscape.ts:694). The other cues (warden-ship, mira-lights, beacon, fray) hang on old-game beats in story.ts or old lines. The mood quotes of themes never play either, since the mood is null.
- **what a player misses:** Mira has no musical trace in the level. Her theme is asked for only during the Warden's scene, when the music is at zero, and nothing recalls it when her page is found after she has gone. The Warden having no tune is in line with the newer direction (he is heard as things going quiet) and is not a gap in itself.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/seal-place.ts`, `experiments/bellweather-arcade/src/city/trap-place.ts`
- **needs:** Ears, and taste on restraint: a few notes at the far figure, at her page and as the seal opens may be enough.
- **checked:** The unheard part is right: 'hush' and 'follow-my-lights' are reachable only through the line cues (first-words-sound.ts `lines`), which fire inside the scene. first-run.ts:168 takes quiet to 1 over 5.5 s, so soundscape.ts gone(.72) = 0, and the moods that quote them are never set. But the promise for the Warden (WORLD-BIBLE section 7) is overruled by the newer DIRECTING.md 5 (20 Dec): 'The Warden is heard as things going quiet.' SN1 built that on purpose (header of the run director in first-words-sound.ts).

### Zip makes no sound with his own body: no footsteps, no scarf, no cloth, no breath.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** The bar in docs/START-HERE.md: "feel: Zelda BotW/TotK". docs/DIRECTING.md 4: "His body, his patterns of light, his scarf and his voice carry what is happening in him."
- **found:** git grep for footstep, footfall and onFoot over src on HEAD finds no walking sound (only src/kit/foot-glow.ts, which is light). Nothing in src/zip calls sfx. In src/main.ts the only action sound is sfx.bump() at line 131. The step-like sounds in the game are anonymous passers-by in the bed (soundscape.ts life) and one knock per stone in the scripted hop over the letters (src/city/play.ts:669). There is also no wading or splash sound for him.
- **what a player misses:** The hero glides silently over stone, grass and his own letter bridge for the whole level, and in the quiet after the loss, when his steps alone in the square would say most, there is nothing. This is the sound a player triggers most.
- **files:** `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/src/sfx.ts`, `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`
- **needs:** Ears for level and weight. Foot contacts come from his clips, so time it after ZM1's body lands.
- **checked:** git grep on HEAD src for footstep, footfall and onFoot finds only kit/foot-glow.ts (light). No sfx call exists in src/zip. main.ts's only action sound is sfx.bump() at line 131. soundscape.ts life() steps are anonymous passers-by. The nearest things are the knock per stone in the scripted hop (city/play.ts:668), wallPress and seamPress when he pushes the shell (trap-place.ts:134), and the film's one-off firstBreath in film-sound.ts. No brief in hand covers it: ZM1 is the body and its clips and names no sound. No ledger row covers it.

### The Warden's shell closes over the court in silence: its sound is asked for and thrown away.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md, the first-level table, The take: "Missing: the space visibly closing on him", then "the trap closing as a seen event".
- **found:** src/city/trap-place.ts:175 calls sfx.swell() as the shell closes, during the scene's 'after' step (first-run.ts:231). The router in src/worlds/first-words-sound.ts:230-234 returns null in the scene phase for everything but 'chime' and 'hum'. Both recorded runs log "swell > none", called by trap-place close, at 212.8 s and 216.0 s.
- **what a player misses:** The moment the shell closes has no sound of its own. The swell written for it is dropped by the scene's sound router, and falls in a pause that is otherwise kept silent on purpose. The wall and its thin place do sound afterwards when he pushes them or a bell rings. Only the closing itself goes unheard, and whether it should be is an open directing choice.
- **files:** `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`, `experiments/bellweather-arcade/src/city/trap-place.ts`
- **needs:** Ears and a directing choice: let the swell through, place it after the silence, or change the room's tone while he is inside.
- **checked:** True as code: trap-place.ts:175 calls sfx.swell?.() from the scene's 'after' step (first-run.ts:231), and the router in first-words-sound.ts returns null in phase 'scene' for all but chime and hum. But the quiet at that moment is deliberate (first-words-sound.ts, task AV5 W08: 'Let the pause survive the return of control'). The ear is also told later that he is enclosed: wallPress, wallBack, seamPress, seamBack and seamAnswer (trap-place.ts:134-152). No brief or ledger row covers the closing sound itself.

### The film's town never says its morning together and never rings its bells.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/OPENING-STORYBOARD.md board 4: "Then the bells: the whole town says its morning saying together", heard as "Then bells and many voices at once, warm."
- **found:** src/film/film-sound.ts:134 has bells() (four sung notes, not bells), and git grep finds no call to it on HEAD. Board 4 in src/film/cast.ts:208-224 plays three glass notes, a cheer of laughs and one held tone, then board 5's gathering chord starts at line 240. No line or clip of the morning saying exists; the storyboard's needs list still has "the town's sung saying".
- **what a player misses:** The Warden's offer is "Every morning you say yourselves again so that you will not hear that." A first-time player has never seen or heard the town say itself, so his longest line, and what he takes, refers to nothing they know.
- **files:** `experiments/bellweather-arcade/src/film/film-sound.ts`, `experiments/bellweather-arcade/src/film/cast.ts`, `experiments/bellweather-arcade/src/worlds/first-words-film.ts`
- **needs:** The owner's or supervisor's word on what the saying is; voices or a wordless many-voiced version; ears. HA1 is in the same film files now.
- **checked:** film-sound.ts:134 bells() is the only hit for 'bells' or 'morning say' in src/film, first-words-film.ts and opening-film.ts on HEAD, so it is never called. cast.ts board 4 plays word, held and laugh, then board 5's gather(). OPENING-STORYBOARD.md board 4 still has it and draft 4 did not cut it. THE-STORY.md:148 (newer) keeps the saying as a fact of the world, and the Warden's voiced line depends on it (first-words-story.ts:72, 'Every morning you say yourselves again'). HA1's brief covers only the hero's arrival.

### A made thing is heard once as it arrives and then goes silent, except for creatures that ring.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/THE-WHOLE-GAME.md:192: "bells ring when struck; living things act." docs/DECISIONS-20261210.md:120: "magical no limit, funny, fun, immersive".
- **found:** src/city/play.ts:449 plays sfx.made(material) on arrival. In the per-frame loop over things (about play.ts:1406-1413) the only sound is a ring for kind 'rings' or a ringing thing while the shell is shut. Making many plays one scatter and an air puff for any thing; no wing, flutter, call, water or creak follows it. Every ride starts with the same whoosh routed to air or lift and has no sound of its own while it lasts (play.ts:728).
- **what a player misses:** Things that fly, float, follow or belong to water are heard only as they arrive or are acted on: no wingbeat, flutter, call or trickle while they stay, a flock of twelve sounds only its one scatter, and a ride is silent after its first lift. Things that ring, and things made to run or clap from the wheel, do go on sounding.
- **files:** `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/sfx.ts`, `experiments/bellweather-arcade/src/worlds/first-words-sound.ts`
- **needs:** Ears, so that many things together stay pleasant.
- **checked:** Continuing or later sounds do exist. pieces-place.ts tickMovers: a thing set to run knocks at each step, one set to ring rings every 2.2 s, one set to clap knocks in pairs. play.ts:98-101: landings thud, squashes sound, and a gust plays air when light things are about. bigger, smaller, many and eating each have their own cue. But flying, floating, following and watery things have no sound while they live: the loop near play.ts:1412 handles only 'rings'. startRide plays one whoosh, routed to lift or air, and nothing during the ride.

### The people's own sounds are three synthesised stand-ins, and the places kept for recorded breath and laughter are still empty.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/DIRECTING.md 5: "Each person has a sound of their own (a hummed phrase, a breath, a working rhythm) that the world narrows to when the player is close."
- **found:** src/kit/soundscape.ts:328 personSound has three kinds, hum, breath and work, all made from oscillators and noise. The slot for recorded breath or laughter (soundscape.ts:632-651) plays shaped noise and triangle tones instead; the slots are listed in src/worlds/first-words-court-acting.ts and TASK-SN1-NOTES.md as "recorded breath or laugh; none exists yet". Only the court's authored actors have a sound; the street crowd, the fisher, the sleeper and the gardener have none of their own.
- **what a player misses:** The three intimate close shots of the morning are carried by hiss and beeps where a held breath and a late laugh should be, so the people read as staged rather than human up close.
- **files:** `experiments/bellweather-arcade/src/kit/soundscape.ts`, `experiments/bellweather-arcade/src/worlds/first-words-court-acting.ts`, `experiments/bellweather-arcade/public/voice`
- **needs:** Voices: about seven short recorded or generated non-word sounds, then ears.
- **checked:** soundscape.ts personSound() has hum, breath and work, all from oscillators and noise. slot() is commented 'a named place for a recorded breath or laugh (none yet)' and plays puffs and triangle pings (AV5's stand-in). TASK-SN1-NOTES.md:44-53 lists seven slots, 'none exists yet'. Only the court's authored actors call person() and slot() (court-scene.ts:284, 296). SN2's better made voices (kit/voices.ts) are used for the film's laughs and the murmur, not in these close shots. No brief in hand and no ledger row covers it.


## interface (12)

### There is no gamepad support at all: a controller can do nothing in the level.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/DECISIONS-20261210.md, 21 December, 'Voice alongside the controls': "they can play the whole game using their controllers, keyboard, or mouse, along with their voice". docs/THE-WHOLE-GAME.md section 2.4 says "Not built yet: controller support."
- **found:** A case-blind search for 'gamepad' over src, index.html and play-local.cmd at HEAD returns nothing. Walking reads only keys, held pad buttons and the touch stick (src/main.ts:830 move()). Every other action is a pointer or keydown listener (src/dream/dream.ts:127-152, src/city/pieces-place.ts:199-261, src/city/inward-place.ts:307-322).
- **what a player misses:** A player who picks up a controller cannot walk, look, open the wheel, pick a word, make, touch a speaker, skip or pause. The owner named controllers first when he described how the game is played, and the bar is a Zelda feel. The wheel already suits a stick: left stick walks, right stick looks or turns the wheel, a held button opens or captures, face buttons add, take out and make.
- **files:** `src/kit/ (a new gamepad reader)`, `src/kit/input-mode.ts`, `src/main.ts`, `src/city/pieces-place.ts`, `src/city/play.ts`, `src/city/inward-place.ts`, `src/kit/menu-tabs.ts`, `src/title.ts`
- **needs:** A real controller in a hand on the RTX for feel; the owner's word on whether it belongs to this first review
- **checked:** git grep -i gamepad on HEAD finds nothing in src, index.html or play-local.cmd, and no getGamepads. main.ts:830 move() reads only keys, held buttons and the touch stick. docs/DECISIONS-20261210.md:652 (21 Dec) says 'there is no game controller support yet', and THE-WHOLE-GAME.md 2.4 says 'Not built yet: controller support'. No brief of 23 Dec covers it and I found no newer note dropping it.

### On a phone, once the first line has closed, he can only be given words from a short tapped list or the microphone. Typing is switched off.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md section 2.4: "Voice and typing are for whoever wants them, on any device." docs/DECISIONS-20261210.md: "imagine minecraft but with words, magical no limit".
- **found:** A tap on his chest opens the line with noKeys (src/dream/dream.ts:149 openLine(true); :118 `noKeys: !!play && touch`), so src/kit/say-line.ts:152 never focuses the input and the phone's keyboard is not called. The words he can tap in the free-making phase are at most 4 guesses and 8 held words (src/city/play.ts fanItems(), slice(0,4) and slice(0,8)), drawn from what was said and an 11-word staple list (src/worlds/first-words-play.ts:277: kite, dragon, cloud, bridge, star, bird, boat, bell, big, long, many). The only call that asks for the keyboard is the run's automatic opening of the first line (src/first-run.ts, later(line, openLine)), which does not come from a tap. Whether a phone raises its keyboard for it was not tested. docs/PLAY-FIRST.md lists as a risk that typing sideways "covers the picture", so this was a choice (task PF2).
- **what a player misses:** The opening promise is that he can make anything said, and the line itself reads "say anything…". On a phone without the microphone, the free minutes shrink to combinations of about a dozen given words, so the most magical part of the level is much smaller there than on a PC. A small keyboard mark beside the microphone mark, used only by those who want it, would open it up.
- **files:** `src/dream/dream.ts`, `src/kit/say-line.ts`, `src/city/play.ts`
- **needs:** A look on a real phone (F15 or S24) with the keyboard up in landscape
- **checked:** Checked: dream.ts openLine(touch) sets noKeys to !!play && touch; the tap on his chest calls openLine(true); say-line.ts open() then skips input.focus(). play.ts:1212-1215 caps the list at 4 guesses and 8 held words. PLAY_STAPLES has 11 words. It was a deliberate choice (PF2; PLAY-FIRST.md:175 lists sideways typing covering the picture as a risk), but the later THE-WHOLE-GAME.md 2.4 says voice and typing are 'for whoever wants them, on any device'. One softening: the 4 guesses change after each word and near things he stands beside (play.ts:1207-1211), so the reachable set is somewhat wider than a dozen, though still closed. No brief covers it.

### On a PC, clicking his chest with the mouse opens a line that cannot be typed into.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md section 2.4: "Voice and typing are for whoever wants them, on any device." The line itself says "say anything…" (src/hud-world.ts:16).
- **found:** src/dream/dream.ts:145-149: onUp calls openLine(true) for every pointer, with no check of pointerType, so a mouse click is treated as touch and noKeys is set (:118). The input is never focused (src/kit/say-line.ts:152). Enter does not rescue it, because onKey returns while line.isOpen (:128). Escape goes to the pause card (src/main.ts:1354).
- **what a player misses:** A mouse player clicks him, sees "say anything…", types, and no letter appears; W, A, S and D walk him about instead. They must click him again to close the line, then press Enter, and nothing on screen mentions Enter.
- **files:** `src/dream/dream.ts`
- **needs:** none (a check in the running game)
- **checked:** src/dream/dream.ts onUp: 'else openLine(true)' has no pointerType check, so noKeys is true and say-line.ts open() never focuses the input. dream.ts onKey returns while line.isOpen, so Enter does nothing. main.ts:1354 takes WASD as walking and Escape as pause. The uncommitted PL1 and SB3 edits to dream.ts do not touch this. Not in the ledger: P09 is Enter during the first making. Read in code, not run.

### At the moment a keyboard player is given control, the walking keys type letters instead of walking.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md section 3: "The joystick is the primary way to move." src/kit/input-mode.ts names WASD as the desktop way.
- **found:** About 1.2 s after the start, or once the camera has settled after the film, the run opens the say line by itself (src/first-run.ts start(): later(line, () => play()?.openLine())). That focuses the hidden input (src/dream/dream.ts:487, :118; src/kit/say-line.ts:152). The input stops every key from reaching the game (say-line.ts keydown handler), and src/main.ts:1354 also returns when an input has focus. The ledger notes the effect only as a probe problem (qa/found-20261222.md:243: "letter keys are typed into it").
- **what a player misses:** One to three seconds after control is given, the say line opens by itself and takes the keyboard. A player who first presses W after that types a 'w' beside Zip instead of walking. Pressing the mouse on the world to look, Escape or Enter gives the keys back, but nothing says so. After a mouse press the line stays open and can no longer be typed into. A player already walking when it opens is not stopped.
- **files:** `src/kit/say-line.ts`, `src/first-run.ts`, `src/main.ts`
- **needs:** none (a check in the running game)
- **checked:** The auto-open and focus are real: first-run.ts start() later(line, openLine), dream.ts:487 openLine(false), the say-line.ts keydown handler stops propagation, main.ts:1354 returns on a focused input. But the line opens 1.2 s after control, or 2.85 s after the film (worlds/first-words-run.ts:40-42, arrive 2.6 + settled .25). A key already held keeps walking him, because keyup is let through and the key stays in the held set (say-line.ts comment). 'Only Escape or sending' is wrong: a mouse press on the world blurs the input, and say-line.ts notes that a blur by taps elsewhere keeps the line open.

### Nothing in the world shows a player that his chest can be held, that Enter speaks, or that Space opens the wheel.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/IN-WORLD-INTERFACE.md rule 5: "The first time each kind of act is offered, a ghost of a thumb shows it once; never again."
- **found:** The hold on the chest or Space is the only way to capture a moment or open the wheel (src/city/pieces-place.ts:187-197, :257). I found no line, hint or ghost for it: the opening lines are empty strings (src/worlds/first-words-dream-words.ts:205-206), and the one line that names his chest belongs to a goal the run clears (src/worlds/first-words-hud.ts goalThoughts; src/first-run.ts start() clearGoal). The thumb's ghost fires only for the old one-button action (src/hud-world.ts:243-244), and nothing in src/city or src/first-run.ts sets such an action. For a keyboard, E and the digits 1 to 4 at the pool (src/city/inward-place.ts:319-320) are not shown either. The ledger's CR3b-02 covers only the lost drawing call, which would bring back the stick's ghost and not this one.
- **what a player misses:** The arranging game (pictures, captured moments, the wheel) can be missed entirely by a player who only taps. The ring brightens when a moment can be held, but nothing shows that holding is the answer. A wordless showing would fit the no-explaining taste: the thumb's ghost pressing and staying down the first time the ring brightens.
- **files:** `src/hud-world.ts`, `src/city/pieces-place.ts`, `src/worlds/first-words-hud.ts`
- **needs:** Eyes on the RTX at both sizes; a fresh player to see whether they find it
- **checked:** first-words-dream-words.ts:205-206 are empty strings (task RP1). The only line naming his chest is first-words-hud.ts:53, a goal thought, and first-run.ts:615 clears the goal. hud-world.ts:242-244 fires the thumb's ghost only for the guide's brackets action, and I found nothing in src/city or first-run.ts that sets one. The only sign is the ring brightening (pieces-place.ts tick, wheel.glow), which the reader already allows for. The placeholder 'say anything…' invites speech only while the line is open. RP1 removed the explaining lines on purpose, but IN-WORLD-INTERFACE.md:67 still asks for the wordless ghost. No 23 Dec brief covers it.

### Voice works one tapped phrase at a time from a small mark, so it cannot be used alongside the hands.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/DECISIONS-20261210.md, 21 December: "for a player who can speak aloud, the whole game is played with the hands on the controls and the voice for words and powers, together."
- **found:** Listening starts only from a pointer tap on the microphone mark, on the open say line (src/dream/dream.ts:141, :147, startMic) or on the open wheel (src/city/pieces-place.ts:230, :238, :242). There is no key for it. Each listen is a single phrase (src/kit/say-line.ts listen(): rec.continuous = false). In the say line the heard words are only put in the line and still have to be sent by hand (dream.ts:159).
- **what a player misses:** To speak one thing the player opens the line, taps a small mark, talks, then sends. That is slower than typing and takes a hand off the controls each time. A hold-to-talk key, button or press on his chest that sends when let go would make speaking to him feel like playing.
- **files:** `src/kit/say-line.ts`, `src/dream/dream.ts`, `src/city/pieces-place.ts`
- **needs:** A real microphone and voice; the owner's view on listening without a tap, since Chrome sends the audio to its maker
- **checked:** startMic is called only from a pointer hit on the microphone mark (dream.ts onUp; pieces-place.ts tap()). say-line.ts listen() sets continuous=false. dream.ts startMic only calls line.setText, so the words must then be sent by Enter or a tap on his chest. On the wheel, heard words go straight into the row, but his chest must still be tapped to make. DECISIONS-20261210.md:652 (21 Dec) wants hands and voice together and is not overruled. VZ1 is about Zip's own voice, not the player's.

### The pause card's Play tab offers the old game's chapters and test labs.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md is the one telling. docs/START-HERE.md section 5: the old game "is frozen ... and is no longer kept working". docs/IN-WORLD-INTERFACE.md rule 1: "Nothing on screen that is not in the town or on the lab's screen."
- **found:** src/worlds/play-modes.ts:8-34 lists 'The outlook', 'The skiff', 'The flight', 'Blossom Isle, past the Gate', 'Loom Isle', 'Chime Isle', then 'Experiments' with 'Lab: the platforms B', 'The skiff, older version' and 'Free walk'. main.ts:1265 always builds it. A press reloads with beat=... while keeping level=city (src/kit/menu-tabs.ts MODE_KEYS, goTo), and any `beat` turns the new run off (src/story.ts:174 runMode). The Game tab also carries a Journal of the old game's misfires and ranks (src/loud.ts via story.ts:1968). UI1's brief covers type, spacing and controls, not what these pages offer.
- **what a player misses:** A reviewer who opens the pause card finds a developer's menu. One press drops them out of the floating city into the frozen old game, with a different story and its old cards. For the review it should list the new level's own places or not be there.
- **files:** `src/worlds/play-modes.ts`, `src/main.ts`, `src/kit/menu-tabs.ts`
- **needs:** The owner's word on whether chapter jumps stay in the review build
- **checked:** src/worlds/play-modes.ts lists the chapters and 'Experiments'; main.ts:1265 always builds the tab, and the Journal tab whenever the story has one; story.ts runMode is off when any 'beat' is set. The supervisor knows of it: STATE.md 22 Dec 18:42 ('the pause menu's Play tab opens the old game and its Journal shows the old goals (P06)'), still queued on 22 Dec 19:47, with LX1 and RP1-27 both advising to hide the tabs. No running brief carries it: UI1's rows omit P06, its uncommitted work restyles the Play tab and Journal rather than removing them, and the row is not in found-20261222.md. So it is known but unassigned.

### The painted interface and the new level exist only behind a long address; the plain page opens the old study.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/IN-WORLD-INTERFACE.md: "The switch becomes the default when a blind run with it on is no worse ... and Desmic has seen it". docs/START-HERE.md: "Desmic wants game previews to open directly without sign-in."
- **found:** The painted layer is built only when the address says hud=world (src/main.ts:1094), saying and making only with dream=1 (main.ts:1084), the city's play only with level=city (src/dream/dream.ts:484). I found no default set in src. play-local.cmd supplies about 17 settings. Without them the page's own markup shows: a tab title 'Bellweather — arcade study' (later 'conservatory study', main.ts:173), a 'Walk to overlook' button and four arrow buttons (index.html).
- **what a player misses:** The owner's launcher starts the new level, so he does not meet this. A bare address, or one that has lost a setting, opens the old study, with its 'Walk to overlook' button (the arrow buttons are hidden) and none of the level. This matters once a link is shared. In every case, the new level included, the page's title still reads 'Bellweather — conservatory study'.
- **files:** `index.html`, `src/main.ts`, `play-local.cmd`, `src/title-first.ts`
- **needs:** The owner's decision on when the new level becomes the default
- **checked:** Confirmed: main.ts:1094 needs hud=world, main.ts:1084 needs dream=1, dream.ts:484 needs level=city, and there is no default in src. TASK-AV5-NOTES.md:58 records it happening ('The literal out/ at 844 went to the old courtyard'). But play-local.cmd makes the city level the default start (task SC1, 20 Dec), which is how the owner plays. The four arrow buttons do not show: style.css:310 '#controls .pad{display:none}'. The page title is 'conservatory study' in the new level too (main.ts:173).

### With the keyboard alone, the wheel can only ever make a single piece, never a row.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md section 2.4: "The ring, drawn as the wheel, reaches everything the voice does, so nobody has to speak."
- **found:** src/city/pieces-place.ts:254: Enter or Space adds the front piece only when the row is empty; with one piece in the row the same key makes it. Q and R turn the wheel (:255). No key adds a second piece or takes one out; both need a pointer tap (:244-245).
- **what a player misses:** Arranging pieces in order is the point of the wheel, and a keyboard player without a hand on the mouse cannot do it. Typing a sentence still works for words, but pictures and captured moments exist only on the wheel, so those cannot be combined by keys. The same missing 'add' action is needed for a controller.
- **files:** `src/city/pieces-place.ts`
- **needs:** none
- **checked:** src/city/pieces-place.ts onKey: Enter or Space calls makeRow() if the row has anything, otherwise adds wheel.front. Q and R turn it. No other key acts on the row. Adding a second piece or taking one out happens only in tap(), or by the wheel's microphone (heardWords). A mouse click does it, so the effect is small: polish, as the reader weighed it.

### There is no setting for plain subtitles or larger lettering.

- **weight:** polish · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/IN-WORLD-INTERFACE.md rule 9: "A setting restores plain subtitles for anyone who needs them (the lab's console draws them)"; order of work P1-H4: "the plain-subtitles and larger-lettering settings".
- **found:** The settings built are graphics, frame rate, resolution, four volumes, look speed, invert look, reduced motion and the frame-rate readout (src/main.ts:1220-1262). A search for 'subtitle' and 'caption' in src finds no setting. Speech lettering has a fixed x-height of 10.4 px at 844x390 (src/worlds/first-words-hud.ts, treatment b), and the growth stops at 1.7 times (src/kit/air-letters.ts:190): 2.7% of the picture's height on the phone against 1.6% at 1080, and less on a taller window.
- **what a player misses:** All story speech is brush lettering that moves with the lens. A player with weak sight, a small phone or a big screen across a desk cannot make it larger or plainer. Relative to the picture, it is smaller on the PC than on the phone.
- **files:** `src/kit/air-letters.ts`, `src/worlds/first-words-hud.ts`, `src/kit/say-line.ts`, `src/main.ts`
- **needs:** Eyes at 844x390 and 1920x1080
- **checked:** main.ts:1215-1262 builds only graphics, frame rate, resolution, four volumes, look speed, invert and the frame-rate readout, besides reduced motion. first-words-hud.ts:37 sets xHeight 10.4. The scale is clamp(H/640, 1, 1.7), so relative size falls from about 2.7% of the height at 390 to 1.6% at 1080. IN-WORLD-INTERFACE.md:75, :110 and :184 still promise both settings. UI1's brief and notes do not include them. SB3 only enlarges the lab's lettering on large screens (TASK-SB3-NOTES.md:15).

### The camera cannot be turned or moved nearer from the keyboard, and a phone has no pinch to come nearer.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** The task's bar, docs/START-HERE.md: "feel: Zelda BotW/TotK". docs/IN-WORLD-INTERFACE.md puts looking and walking in the player's hands.
- **found:** The arrow keys duplicate WASD (src/main.ts:830, :1354) and no key changes yaw or pitch. Looking is a pointer drag (main.ts:1356-1357). Zoom is only the mouse wheel (main.ts, 'wheel' listener). The drag follows a single pointer id, and no two-finger gesture is read.
- **what a player misses:** There is no key for looking or zooming and no pinch on a phone, so a phone player can never choose to come closer to a face or a made thing. The camera does follow behind him by itself as he walks, and a trackpad's two-finger scroll should zoom, so on a laptop only looking about while standing still needs a press and drag.
- **files:** `src/main.ts`
- **needs:** Eyes and hands on a phone and a laptop trackpad
- **checked:** True: main.ts:830 and :1354 make the arrows walk, zoom is only the 'wheel' listener (main.ts:1359), and the drag follows one pointer id with no two-finger reading. But the view turns by itself behind his walking (main.ts:620, stepLazyFollow, steady on by default at :529), so a keyboard or trackpad player can walk without dragging. A trackpad's two-finger scroll sends wheel events, so it zooms. The run also has its own near shots of him and what he makes (first-run.ts near). CM2 does not cover the player's controls.

### On a PC with a built-in graphics chip, a plain web card about graphics cards can appear over the play.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/IN-WORLD-INTERFACE.md rule 1: "No rounded cards, no chips, no pills, no web-style buttons, no system font."
- **found:** src/main.ts:1288-1302 adds a .gpu-hint card after 12 s of slow play: "This laptop may have a faster graphics card." (src/kit/gpu-hint.ts:25), steps, a copy button and 'Got it'. It is styled with 14 px rounded corners and a system font (src/style.css:448). A second one, .gpu-toast, shows at the top after the card changes (main.ts:1495, style.css:452). Neither is hidden by hud=world. It shows once and only on integrated graphics.
- **what a player misses:** The owner's laptop has both chips, so opening the link in an ordinary browser window could put this card over the court in the first minute. It should wait for the pause card or be the lab's console speaking.
- **files:** `src/main.ts`, `src/kit/gpu-hint.ts`, `src/style.css`
- **needs:** none
- **checked:** main.ts:1288-1302 adds .gpu-hint once, after 12 s at a median slower than 30 fps, on an integrated chip only (gpu-hint.ts shouldHint). style.css:448 gives it 14 px corners and system-ui. .gpu-toast is at main.ts:1495 and style.css:452. No .hud-world rule in style.css:617-665 hides either. UI1's uncommitted edit only cleans the card's name in the text. It shows once per browser, and the owner's launcher forces the RTX, so polish is the right weight.


## entry-ending (15)

### Nothing of the first level is saved: a reload, a crash or a quality change sends the player back to the title and the film.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md section 1, 'The run of play (about twenty minutes)'; the game's own page for a refused 3D context says 'Your progress is saved.' (src/main.ts, renderer creation). No design page asks for a save in the new level, so this is judged by what a player would feel.
- **found:** The run writes no checkpoint. save.set is called only by old-game code (src/story.ts:180, 186, 382, 685, 842); src/first-run.ts and src/city/play.ts contain no 'checkpoint' or save call. The run always begins at run.start(rq.get('run')) (src/story.ts:2049-2053), and the only part-way starts are the test switches run=warden and run=gate. Pressing Low, Medium or High in Settings does location.replace, which reloads the page (src/main.ts:1226; note at 1239: 'Changing reloads the scene.'). 'Return to title' also reloads at once with no question (src/main.ts:1255).
- **what a player misses:** A player who stops at the pool, changes graphics quality, loses the tab, or presses 'Return to title' by mistake loses everything. They must wait out the load, skip or watch the film, play the morning again and sit through the Warden's scene again. On a phone, a browser dropping the tab does the same.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/story.ts`, `experiments/bellweather-arcade/src/save.ts`, `experiments/bellweather-arcade/src/worlds/first-words-progress.ts`, `experiments/bellweather-arcade/src/title-first.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** none beyond code for four or five resume points (after the scene, page read, gap crossed, pool solved, seal open); each resumed start needs one look on the RTX
- **checked:** git grep on HEAD for save.set / save.keep / checkpoint finds only the old duel, skiff, isle, loom and chime code (src/story.ts:180,184,186,382,685,842,1939) and nothing in src/first-run.ts, src/city or src/dream. The run starts only at run.start(rq.get('run')) (story.ts:2049-2054). The quality buttons call location.replace (src/main.ts:1226) and 'Return to title' calls goTo({}) with no question (main.ts:1256). The graphics-loss pages say 'Your progress is saved.' (main.ts:153 and 1372), which is untrue in this level. No running brief covers saving; FS1 (CR3c-02) only makes the Reload button pressable.

### There is no way for anyone but Desmic at his own PC to play the new first level: the hosted build can only open the old game.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md, 16 December: 'Desmic wants game previews to open directly without sign-in. Use public links by default when publishing them.' Section 1: he reviews on his laptop 'and phones (Galaxy F15, S24 Ultra)'.
- **found:** The hosted shell fixes its own address settings and has no level, city, dream or hud (tools/hosted/index.html, base and extra). Its filter for extra settings accepts only quality|stats|auto|adaptive|beat|title|mech|bench...|story|lab|look, so they cannot be added by hand. tools/build-hosted.py copies atelier, crafted-portal, materials, landmarks, characters, kits, props and voice, but not public/city (45 MB) or public/portal. The local server listens on 127.0.0.1 only (tools/serve-local.mjs, last line), so a phone on the same network cannot reach it either. Both hosted files were last changed on 27 November.
- **what a player misses:** The new level has not been published anywhere, so it cannot be opened on his phones or sent as a link. Holding the public demo back is Desmic's own choice of 22 December. When he wants it out, the old hosted shell and its packer cannot carry this level. The Wind Garden route (vite build plus a staging script that sets the options) already works for the crossing and would need a version for the city level. The level is also untried on a real phone in the pages read.
- **files:** `experiments/bellweather-arcade/tools/hosted/index.html`, `experiments/bellweather-arcade/tools/build-hosted.py`, `experiments/bellweather-arcade/tools/build-web.sh`, `experiments/bellweather-arcade/tools/serve-local.mjs`
- **needs:** the owner's decision on when to publish; then a real phone (load time, memory and frame rate of the city level on phones are not measured in what I read)
- **checked:** The hosted-shell facts hold: tools/hosted/index.html:17-23 (no level, city, dream or hud in the base or the filter), tools/build-hosted.py (does not copy public/city or public/portal), tools/serve-local.mjs (listens on 127.0.0.1). But docs/STATE.md, 22 Dec 07:50, has Desmic on rebuilding the public demo: 'no, let's continue here first'. docs/WIND-GARDEN.md, 'Refresh the public preview', also documents a second route: vite build plus tools/stage-crossing.mjs, which sets the launcher's options as defaults and is already public without sign-in, for the crossing only.

### The pause menu's Play tab is a developer's list that opens the frozen old game from inside the new level.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md section 5: 'The old game is frozen at the git tag `old-game-20261220` and is no longer kept working.'
- **found:** PLAY_MODES lists 'The outlook', 'The skiff', 'The flight', 'Blossom Isle', 'Loom Isle', 'Chime Isle', then 'Experiments': 'Lab: the lighthouse', 'Lab: the platforms A', 'The skiff, older version', 'Free walk' (src/worlds/play-modes.ts). It is built into every player's menu (src/main.ts:1265). Each entry reloads with beat= or lab= and keeps level=city (src/kit/menu-tabs.ts goTo clears only lab, beat, title, story, mech). A beat turns runMode off (src/story.ts:174), so the old story plays. UI1's brief covers how the card looks, not this list.
- **what a player misses:** One curious tap in the pause menu drops the player into an unmaintained older game with a different story, and their place in the new level is gone.
- **files:** `experiments/bellweather-arcade/src/worlds/play-modes.ts`, `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/kit/menu-tabs.ts`
- **needs:** none (keep it behind a test switch); UI1 is in the same files today
- **checked:** src/worlds/play-modes.ts lists the old chapters and the 'Experiments'. src/main.ts:1265 builds it into every player's menu with no switch. goTo clears only lab, beat, title, story and mech (src/kit/menu-tabs.ts MODE_KEYS), so level=city stays, and a beat turns runMode off (src/story.ts:174). UI1's brief and its notes so far restyle the tabs and leave the list alone. The file's own comment says the tab came from Desmic's request of 11 October ('tabs for jumping between experimental gameplays'), so hide it behind a switch or update it; do not delete it.

### The title's 'Continue' belongs to the old game: when it appears it is the lit first button and it opens an old chapter.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md section 5: the old game 'is no longer kept working'; docs/FIRST-LEVEL-BUILD.md section 1 describes the level as one run from the film to the Gate.
- **found:** src/title-first.ts open() reads save.loadVerified() and shows PLACE[saved.at]; the checkpoints are spark, skiff, land, gate-open, loom, loom-done, chime, chime-done (src/save.ts, src/worlds/first-words-progress.ts names: 'Wake the skiff', 'Loom Isle' and so on). Continue calls story.start(at) (src/main.ts:1496). Because a checkpoint is passed, story.ts:2049 skips the run and lines 2056-2090 start the old beats. Such a save is left by earlier play at the same address and by any Play-tab chapter that reaches a checkpoint; only Start clears it.
- **what a player misses:** When an old save exists, 'Continue: <old chapter>' is the lit first button. By the code it does not open a working old chapter: it places the player at an old checkpoint while the new run's tick cuts off the old game's prompts and actions, so he probably lands in a half-running state with nothing to do. This is worse than the reader said, but was read and not watched. It reaches only people whose browser holds an old save (earlier play at the same address, or a Play-tab chapter that hit a checkpoint); pressing Start clears it. A player of the new level alone never sees Continue, which is the 'nothing is saved' gap.
- **files:** `experiments/bellweather-arcade/src/title-first.ts`, `experiments/bellweather-arcade/src/save.ts`, `experiments/bellweather-arcade/src/game.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** none (a new storage key for the new level retires the old saves without deleting them)
- **checked:** src/title-first.ts open() and src/save.ts are as quoted; Continue calls story.start(at) (src/main.ts:1496). But with no beat in the address runMode is true and the run object is built (src/story.ts:174, 1946). story.start(at) sets an old beat, and then every frame story.tick stops at 'if (run) { run.tick(dt); action(null); g.prompt(\'absorb\', null); return; }' (story.ts:2142) while the run was never started.

### After the last picture nothing follows: no way to play again, no credits, no next thing, and the player is held there.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md section 7 ends the level at the Gate: "'What are you after?' Zip: 'I'll let you know.'" docs/DIRECTING.md: the story is told like a film. No page says what comes after the name.
- **found:** lastPicture() sets endT, walks him on, puts up the name at 4.2 s and does nothing more (src/first-run.ts:302-306; src/worlds/first-words-run.ts gate.last). Phase stays 'end', where the run is frozen (first-run.ts api.frozen). The host keeps the 'cutscene' class, so the pause mark is hidden until a touch brings it back for 2.5 s (src/main.ts:1347). lab-scene.ts finish() still says 'the supervisor decides what follows'.
- **what a player misses:** The name comes up and then the game simply stands there. The player cannot tell whether it is over, loading or stuck, and the only way out is to guess at Escape and find 'Return to title'. The level ends without a last beat that lets them go, replay, wander the city with their words back, or see who made it.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/worlds/first-words-run.ts`, `experiments/bellweather-arcade/src/title.ts`
- **needs:** the owner's decision on what follows (credits, back to the lab's title, or free play in the city); eyes on the RTX; music for a credit roll if there is one
- **checked:** src/first-run.ts:302-306: lastPicture() puts the name up and schedules nothing after it. Phase stays 'end', which api.frozen holds (first-run.ts:587), and 'cutscene' is added and never removed. src/lab-scene.ts:200 still reads 'the supervisor decides what follows'. No page or brief says what comes next. One small correction: Escape is not the only way out, since any touch or click brings the pause mark back for 2.5 s (src/main.ts:1347), but nothing tells the player so.

### The film skips on any key or touch with no sign that it will, so a first-time player can lose the whole opening by accident.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/IN-WORLD-INTERFACE.md:138: "The film's Skip is a mark of the lab's screen, under the pause mark."
- **found:** holdInput() swallows every input and calls skip() on any pointerdown or keydown once t > FILM.skipAfter, which is 2.5 s (src/opening-film.ts:58-62; src/worlds/first-words-film.ts:12). Nothing on screen says so and there is no second press to confirm. Escape, Alt or a volume key count as a key, so a player who tries to pause the film skips it instead. When the player pressed Start early, the film's clock is already past 2.5 s when it begins to play (play(): t = min(lab.t, HOLD.at)), so the first stray press skips at once.
- **what a player misses:** Zip's arrival, which HA1 is directing now, can vanish at one touch of the screen or one press of Escape, and there is no way back to it but Start again. A returning player who wants to skip is never told that they can.
- **files:** `experiments/bellweather-arcade/src/opening-film.ts`, `experiments/bellweather-arcade/src/worlds/first-words-film.ts`, `experiments/bellweather-arcade/src/film/lab-first.ts`
- **needs:** eyes on the RTX at both sizes; FS1 and HA1 are in these files
- **checked:** src/opening-film.ts:58-62 (any pointerdown or keydown after FILM.skipAfter calls skip()) and src/worlds/first-words-film.ts (skipAfter: 2.5). t starts at min(lab.t, HOLD.at) in play(), so after an early Start the wait is already used up. The only skip mark is the old game's .story-skip style (src/style.css:42-46, 642-646); neither opening-film.ts nor src/film draws one. FS1's uncommitted Escape change is in main.ts's own key handler, not in the film's, and the HA1 and FS1 briefs do not mention an accidental skip. docs/IN-WORLD-INTERFACE.md:138 was written on 14 December for the older game's film, so the case rests on what a player feels more than on that line.

### 'Back to safe ground' always sends the player to the start of the level, however far they have come.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** The button's own words in the pause card: 'Back to safe ground' (index.html, #restart).
- **found:** The handler uses story.safeSpot() (src/main.ts:1348), which knows only the old beats and returns null for beat 'run' (src/story.ts:2040-2046). It then falls back to `arrival`, the first point of the old court route at x 1, z 7 (src/facade.ts:19-24), and announces 'Returned to the conservatory entrance.' The pool is near z -30 and the seal near z -43 (tools/wholerun.mjs), about 40 to 50 m away.
- **what a player misses:** A player who gets wedged at the pool or the seal and presses the one button meant to help is put back at the court pool where the level began and must walk the whole way again. The spoken text names a place this game does not have.
- **files:** `experiments/bellweather-arcade/src/story.ts`, `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** none; a quick look that each spot is clear ground
- **checked:** src/main.ts:1348 uses story.safeSpot(), which returns null for beat 'run' (src/story.ts:2040-2046), and falls back to `arrival`, route point (1, 0, 7) in src/facade.ts. No row in qa/found-20261222.md and no running brief names it. One small correction: 'Returned to the conservatory entrance.' goes to the hidden screen-reader line (#announcer, class sr, in index.html), so most players never see or hear it.

### A bare address, or `npm run dev` without the long query, opens an older test scene and not the game.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md: 'Bellweather comes first', 'a web game'; previews 'open directly'.
- **found:** With no query, facadeStudy is false and the page builds src/world.ts, 'Garden arcade' (src/main.ts:18-20; index.html: 'Walk the garden path · drag to look', a 'Walk to overlook' button). title-first.ts asks for study=facade, finish=daylight and render=painted before it puts up a title, and storyOn needs paintedStudy (src/main.ts:919). About a dozen art settings plus level=city, city=1, hud=world and dream=1 live only in play-local.cmd and the tools. Leaving out hud=world drops the painted interface; leaving out dream=1 drops the say line that the play is built on (src/main.ts:1084, 1094; src/dream/dream.ts:484).
- **what a player misses:** The level's settings live in the launcher and the test tools, not in the game, so the bare address opens an old scene. Nobody meets this today, because the launcher gives the whole address. It becomes a real fault the day the level gets a public link, so it belongs with the publishing work and not with what the level is missing now. It is already noted as F13, with no task.
- **files:** `experiments/bellweather-arcade/index.html`, `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/play-local.cmd`
- **needs:** none (make the level's settings the default and keep the switches for tests); every tool that relies on the old default needs a check
- **checked:** The code is as quoted (src/main.ts:12-14, 919, 1084, 1094; src/title-first.ts wanted). It is already recorded as F13 in quality/av4/ODDITIES.md: 'Check the launcher before treating this as a player issue.' play-local.cmd, the only way in for a player today, passes the full query, and the level is not hosted. tools/stage-crossing.mjs already shows the remedy: a published page with the options set as defaults (docs/WIND-GARDEN.md).

### There is no game controller support.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** Desmic, 21 December (docs/DECISIONS-20261210.md): 'they can play the whole game using their controllers, keyboard, or mouse, along with their voice. It would make a lot of sense.' The same entry notes 'there is no game controller support yet.'
- **found:** No navigator.getGamepads call anywhere under src (git grep on HEAD). Movement comes from keys, the on-screen pad and the thumb stick (src/main.ts input(), src/kit/joystick.ts).
- **what a player misses:** A player who sits down with a pad, the natural way to judge a game against Zelda, finds that nothing moves: not the title, the walk, the camera or the wheel.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/city/pieces-place.ts`, `experiments/bellweather-arcade/src/kit/menu-tabs.ts`, `experiments/bellweather-arcade/src/title.ts`
- **needs:** a real controller in someone's hands; the owner's word on whether it belongs to the first level
- **checked:** No getGamepads under src on HEAD. docs/DECISIONS-20261210.md, 21 December, and docs/THE-WHOLE-GAME.md:99-101 ('Not built yet: controller support') both record it as wanted and unbuilt. No brief in docs/briefs of 22 or 23 December takes it up. The pages do not say it belongs to the first level.

### Pushes to main may already be rebuilding the public site from the new tree in old-game mode.

- **weight:** polish · **size:** small · **how sure:** to check · **refuter:** partly
- **promised:** docs/START-HERE.md section 9: 'Never push or publish unless Desmic asks.' docs/STATE.md, 23 Dec 04:14: 'Pushed (`main` and `dev`); from now each reviewed landing is pushed.'
- **found:** render.yaml says of the static site bellweather-first-words: 'Every push to main that touches the game rebuilds it.' docs/WIND-GARDEN.md says 'Auto-deploy from GitHub main is enabled' and that it served 9c3f8fc of 7 November when checked on 16 December. In this checkout origin/main is at 94b10de of 23 December, 640 commits later. That build uses tools/build-web.sh and the old-game shell described in the gap above. I did not open the site or Render.
- **what a player misses:** The risk is known and written down, and on the evidence so far it has not happened: a push of the new tree on 22 December produced no Render deploy. What remains is a loose end. render.yaml and the site's settings still say auto-deploy is on, pushes now follow every landing, and nobody has written down a look at the site since the 23 December pushes. If it does start building, it would publish the old-game shell on the new code, against his word of 22 December to leave the demo as it is. It is a check for the supervisor, not something missing from the level.
- **files:** `render.yaml`, `experiments/bellweather-arcade/tools/hosted/index.html`
- **needs:** someone to look at the site and at Render's last deploy; the owner's decision to hold auto-deploy or point it at the new level
- **checked:** docs/STATE.md, 22 Dec 03:25: main was pushed with Desmic told it would rebuild the public demo, and 'Render did not rebuild': ten minutes on there was no deploy and no event, though auto-deploy read on, and it still served 9c3f8fc. STATE 22 Dec 07:50: the demo stays on the 7 November build, 'do not trigger a deploy'. STATE 23 Dec 03:05: pushed again, 'no deploy was started'. STATE 23 Dec 04:14: Desmic asked for a push at each landing.

### On a second play only the opening film can be skipped; the Warden's scene, the Gate and the lab must be sat through.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** Implied by the film's own skip and by docs/START-HERE.md section 3 ('Never explain what the player just saw'); no page asks for it by name.
- **found:** The Warden's scene holds the player for about a minute (api.frozen while phase is 'scene', src/first-run.ts; tools/wholerun.mjs takes its last still at 58 s) and has no skip. The Gate's crossing and arrival are held too (gateHeld). The lab shot swallows every input for its 9.7 s, Escape included (src/lab-scene.ts hold(); LAB_END.done 9.7). The build keeps no 'seen before' mark: the browser-storage keys under src are settings, the old save, the journal and hints.
- **what a player misses:** Because nothing is saved, every return means watching the longest scene again in full. A player who came back to try the pool a different way will not do it twice.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/lab-scene.ts`
- **needs:** the owner's taste: skip only once it has been seen, or always
- **checked:** src/first-run.ts has no skip. api.frozen is 'phase === scene || end || gateHeld' (line 587), and holdPlayer() holds the Gate (line 276). src/lab-scene.ts:137-138 and 188 swallow every input, keydown included, until LAB_END.done 9.7 (src/worlds/first-words-film.ts:187). No seen-before key exists in browser storage under src. It is polish, and part of it goes away if resume points are built.

### The Journal tab is the old game's collection book.

- **weight:** polish · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/START-HERE.md section 5: the old game is frozen. docs/THE-WHOLE-GAME.md section 2.9 says what is gathered now: 'Zip would have this set of words and abilities' (docs/DECISIONS-20261210.md, 21 December).
- **found:** main.ts adds a Journal tab from story.journal (src/main.ts:1264-1265). It draws the old misfire cards ('?  ?  ?' with where to find them), each old stop's stars and best rank, and the old rare words (src/loud.ts, buildJournal; src/kit/journal.ts). I found no 'misfire' call in src/city/play.ts or src/dream, so nothing in the new level fills it.
- **what a player misses:** A player who opens the Journal sees an empty album of locked cards, stars and places from another game, none of which can be earned here. The words, pictures and captured moments they did gather are not on any page.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/loud.ts`
- **needs:** none to hide it; the owner's decision if a page of gathered words should take its place
- **checked:** src/main.ts:1264-1265 adds it whenever story.journal exists, which is always (src/story.ts:1968). Its content is misfire cards, stop ranks and the old rare words (src/loud.ts:149-254; story.ts:1936). Nothing in src/city, src/dream, src/first-run.ts or src/court-scene.ts feeds it. The stray sparks that carry the rare words are hidden in the run (story.ts:674); at most one could be picked up unseen, which is defect SN2-D5. UI1's notes show it only made the page readable.

### Credits is a one-line joke on the title; nobody whose work ships is named anywhere a player can see.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** The title offers 'Credits' as a menu entry (src/title.ts:61). docs/START-HERE.md section 3 on third-party assets: 'record the licence'.
- **found:** The button types '> made by Desmic and one very patient AI. No robots were harmed. A few were rebooted.' for 5 s (src/title.ts:155). The notices for the shipped motion library, water shaders, lip-sync tool and others are only text files under public/kits/LICENSES.
- **what a player misses:** There is no credits page and no roll at the end. The level finishes like a prototype and not like a film.
- **files:** `experiments/bellweather-arcade/src/title.ts`, `experiments/bellweather-arcade/src/first-run.ts`
- **needs:** the owner's list of names and wording; keep his joke as the first line
- **checked:** src/title.ts, act 'credits': one console line removed after 5 s. UI1's uncommitted change restyles the rows and does not change that text. The notices sit only in public/kits/LICENSES (Quaternius, Mixamo, Meshy, CMU mocap, Rhubarb, three.js shaders), and no code under src shows them. Polish.

### The browser window names the game 'Bellweather — conservatory study'.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** The game's name, 'Bellweather: The First Words' (docs/START-HERE.md section 1).
- **found:** src/main.ts:173 sets document.title to 'Bellweather — conservatory study' for the study the level runs on, and nothing later changes it (the only document.title in src). index.html starts it as 'Bellweather — arcade study'. play-local.cmd opens an --app window of 1280x800, whose title bar shows this name. The game asks for full screen only on touch devices (src/kit/orient.ts tryLandscape), and no setting offers it on a PC.
- **what a player misses:** The first words on the owner's window call it a study, and on a PC the picture sits in a small framed window unless the player knows F11.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/index.html`, `experiments/bellweather-arcade/play-local.cmd`, `experiments/bellweather-arcade/src/kit/orient.ts`
- **needs:** none
- **checked:** src/main.ts:173 is the only document.title in src; index.html's <title> is 'Bellweather — arcade study'. play-local.cmd opens --app at --window-size=1280,800. src/kit/orient.ts tryLandscape returns unless the pointer is coarse and is the only requestFullscreen caller. UI1's brief covers the title screen, and its uncommitted work leaves the window's name alone.

### The old game is still built and partly ticked behind the new level on every start.

- **weight:** polish · **size:** large · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md section 5: 'we were simultaneously maintaining an old version of a game' (Desmic, 20 December); the old game is frozen at its tag.
- **found:** buildStory() makes the skiff puzzle, the flight, Blossom isle, the far world and the warden's spire whatever the mode (src/story.ts:180-200 and after), and the city level also builds the old mooring duel. In the run, story.tick still steps the skiff, flight, engine, loom, lock, bard and knot rings, stray sparks and seams before it reaches 'if (run) { run.tick(dt); ... return; }' (src/story.ts:2142). voice.preloadAll() (src/main.ts:951) loads all 184 recorded clips, about 5.4 MB, and by LX1's count 14 of the level's own lines have one (docs/STATE.md, 22 Dec 18:42). Part of Blossom isle is needed: the Gate stands on it.
- **what a player misses:** The old game's puzzles, flight and far isles are still built, and some are still ticked, behind the new level, and most of the voice pack is old-game lines. This is real leftover code. Nothing shows a player feels it: the measured load costs lie elsewhere and its share is unmeasured. Treat it as an engineering clean-up to measure first, not as something missing from the level.
- **files:** `experiments/bellweather-arcade/src/story.ts`, `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/kit/voice.ts`
- **needs:** a before-and-after timing on the RTX with the card to itself, before deciding whether it is worth doing
- **checked:** The code is as described: src/story.ts:180-205 and 2139-2142, and src/main.ts:951. docs/STATE.md, 22 Dec 18:42, says 193 of the 217 lines in the published voice list belong to the old game only. Clips load as one packed clips.json (src/kit/voice.ts:58-62), about 5 MB. The load work so far (TASK-FZ1-NOTES.md, TASK-LD1-NOTES.md, rows FZ1-D2, D3 and D5) names the sky art, light probes and shader programs as the costs, and names nothing from the old game. No one has measured the level without it.


## tiers-devices (11)

### A phone has no way to open the first level.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md section 1: "He reviews on his laptop (RTX 3060 Laptop GPU 6 GB plus an Intel UHD) and phones (Galaxy F15, S24 Ultra)". Same page, 16 December note: "Desmic wants game previews to open directly without sign-in."
- **found:** The level needs level=city&city=1&hud=world&dream=1, which only the PC launcher adds (play-local.cmd:16). Its server listens on this machine only: tools/serve-local.mjs:22 `.listen(port, '127.0.0.1'`. The hosted shell's list of allowed address options (tools/hosted/index.html:23) has no level, city, hud or dream, so a hosted copy would open the old game. docs/WIND-GARDEN.md:7-21 says the public Render demo serves the 7 November build. Desmic said on 22 Dec to leave that demo alone for now (docs/STATE.md:86).
- **what a player misses:** The owner cannot hold the floating city in his hand, and nobody can find out how it runs on the F15 or S24. Every phone claim about this level is untested.
- **files:** `experiments/bellweather-arcade/tools/serve-local.mjs`, `experiments/bellweather-arcade/play-local.cmd`, `experiments/bellweather-arcade/tools/hosted/index.html`, `experiments/bellweather-arcade/tools/build-hosted.py`
- **needs:** The owner's decision on how: a home-network link from the PC, or a new unlisted preview. Then his phones. Republishing stays on his word.
- **checked:** Checked on HEAD. play-local.cmd is the only thing that sets level=city&city=1&hud=world&dream=1. tools/serve-local.mjs and tools/play-local.mjs both listen on 127.0.0.1, and vite dev/preview do too (package.json:7,10). The allow-list regex in tools/hosted/index.html has no level, city, hud or dream; docs/WIND-GARDEN.md says the same of dream, hud and city as of 16 Dec. The landed notes repeat 'not seen: a phone' (STATE.md:41, :51). Caveat on urgency, not on the fact: on 22 Dec 07:50 (STATE.md:86) he deferred rebuilding the public demo ('let's continue here first'), and WORKFLOWS.md:247 puts phones after the look is right. Neither note covers a private link for his own phones.

### The new level never saves, so any reload sends the player back to the opening film.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** The game's own words on a graphics loss, src/main.ts:1372: "Your progress is saved." The same line is in the no-context page, src/main.ts:153.
- **found:** In the city level story.start() without a beat hands over to the run and returns (src/story.ts, start(): `if (run && !b) { beat = 'run'; ... return; }`). save.set is called only from the old beats' checkpoints (src/story.ts:382, 685, 842), the old duel (180) and the Gate isle (186). src/first-run.ts, src/city/play.ts and src/dream/dream.ts contain no save call. The start handler also clears any save (src/main.ts:1496). CR3c-02 in the ledger covers only the reload button being unpressable during the film.
- **what a player misses:** A phone that drops the graphics, a tab the system closes, a call or a closed laptop costs the whole level. There is no Continue for the trap, the door, the pool or the Gate, and the message on screen is untrue.
- **files:** `experiments/bellweather-arcade/src/first-run.ts`, `experiments/bellweather-arcade/src/city/play.ts`, `experiments/bellweather-arcade/src/story.ts`, `experiments/bellweather-arcade/src/save.ts`, `experiments/bellweather-arcade/src/worlds/first-words-progress.ts`, `experiments/bellweather-arcade/src/title-first.ts`
- **needs:** none
- **checked:** src/story.ts:2049: with `run && !b` it plays the film and run, then returns. git grep of save.set on HEAD finds only story.ts:180, 186, 382, 685 and 842, all old beats. No save or storage call in src/first-run.ts, src/city or src/dream. FIRST_WORDS_PROGRESS has only old places (spark, skiff, land and so on). The menu's Play tab (src/worlds/play-modes.ts) jumps only to old beats, so it is no way back in. src/main.ts:1496 clears the save on Start, and both 'Your progress is saved' lines are there. No running brief covers it; CR3c-02 is only about the button that cannot be pressed. A context that comes back by itself resumes in place, so the cost falls on reloads and closed tabs.

### Low has no glow, no anti-aliasing and no film lens, so it is a different picture and not High drawn cheaper.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md section 3: "Medium and Low are High drawn cheaper (same colours, glow and kind of anti-aliasing), not a different look."
- **found:** src/quality.ts:54 sets Low to antialias: false and post: false. With no post stack (src/main.ts:138, 1139) its fxaa: true, finish: true and glowScale: 4 do nothing, because FXAA lives inside the finish pass (src/painted.ts:430). The lens pass that softens the background round a face and drains colour from the frame's edges is also inside that stack, and callers return when it is missing: src/main.ts:563 `const lens=post?.lens;if(!lens)return;` and src/court-scene.ts:288-289. The comment in src/kit/lens-focus.ts:9 says "every tier looks the same".
- **what a player misses:** On Low, lamps, lumen gold and the Warden's light do not bloom and every edge crawls. Close shots of faces lose their soft background. When the Warden comes, people and the town still grey, but the colour no longer closes in round Zip and Mira.
- **files:** `experiments/bellweather-arcade/src/quality.ts`, `experiments/bellweather-arcade/src/painted.ts`, `experiments/bellweather-arcade/src/kit/finish.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** Eyes on the RTX with the three tiers side by side, then a real phone for the cost.
- **checked:** src/quality.ts, low row: antialias false, post false. src/main.ts:1139 builds the post stack only when usePost is true. FXAA lives in FinishPass and the lens in the composer (src/painted.ts:428-431). main.ts:564 and :572 return without a lens. This contradicts START-HERE section 3. Two things soften it. Low is never chosen by Auto (quality.ts:103, :143), so only a player who picks it by hand sees it. Without post the lights keep a stronger additive glow of their own (main.ts `farGlow*(post?.65:1)`), so they are not wholly without glow.

### People, Zip, the Warden and the great props are the same full-size models and textures on every tier.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md section 3: "Best graphics on High, scaled down per tier." Desmic, docs/DECISIONS-20261210.md:323: "we can scale down for phones".
- **found:** src/people/real-people.ts:151 loads `/characters/${who}.glb` with no tier. The files: twelve townspeople with two 1024 maps each, Mira and the elder with two 2048 maps each, the Warden with three 2048 maps, zip-v4 with two 2048 and two 1024 maps (52,515 triangles). src/city/court-place.ts:291, 329 loads the near props (2048 colour plus 1024 normal, five kinds) on Medium as on High. Sum of image sizes as RGBA with mips: people, Zip and Warden about 330 MB, props about 133 MB, so about 460 MB. That is more than twice the city's 171 MiB on Medium. No compressed texture format is used (docs/CITY-TEXTURES.md: "No KTX2 assets or encoder were found"). The -low budget in tools/asset-budgets.json covers city models only.
- **what a player misses:** The townspeople, Mira, the elder and the Warden load the same full-size models and textures on every tier. Medium, the tier Auto gives a phone, also loads the near great props at High's size (Low already uses the small copies). Zip's lighter copies belong to ZM1. By file headers, the people and Warden come to about 280 MB uncompressed and the props to about 133 MB on Medium. No phone reading exists.
- **files:** `experiments/bellweather-arcade/src/people/real-people.ts`, `experiments/bellweather-arcade/src/city/court-place.ts`, `experiments/bellweather-arcade/src/warden-figure.ts`, `experiments/bellweather-arcade/src/zip/zip-v3.ts`, `experiments/bellweather-arcade/public/characters/`, `experiments/bellweather-arcade/public/props/place/`
- **needs:** Smaller copies of existing textures and meshes (no new art), then a phone to confirm. The sums are estimates from file headers, not GPU readings, and assume all are resident at once.
- **checked:** File headers confirm the sizes: 12 townspeople at 2x1024, Mira and the elder at 2x2048, the Warden at 3x2048, zip-v4 at 2x2048 and 2x1024 with 52,515 triangles. src/people/real-people.ts:151 has no tier. But src/city/court-place.ts:329 `if (useNear && !low)` gives Low only the far props (512 or 256 maps), so the props are not the same on every tier. Zip's new body is in ZM1's hands: brief item 5 asks for tiers, and zip-v5-mid.glb and zip-v5-low.glb already exist. WORKFLOWS.md:250-251 says Medium and Low are made from High with smaller textures and decimated copies.

### The crowd is the same size on every tier, with no lighter body for a far person.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** docs/START-HERE.md section 3: "Best graphics on High, scaled down per tier."
- **found:** No file under src/people, src/film, src/court-scene.ts or src/painted-life.ts reads the quality tier. The court places 8 actors (src/worlds/first-words-court-acting.ts:131-265), 5 morning people (426-435), 5 standing folk and 3 strollers (src/worlds/bellweather-folk.ts:17-30), plus Mira. The film adds a crowd of 14 and three named people (src/worlds/first-words-film.ts:51, src/film/cast.ts:54). Each townsperson is about 10,000 skinned triangles in one mesh, with 1024 maps. PEOPLE_LOD lowers only how often bones are set. The people field in src/quality.ts is true on all three tiers.
- **what a player misses:** A phone gets about 22 fully acted people in the court, over 200,000 skinned triangles, before the city is drawn. They should all stay in the picture, but far ones could be much cheaper.
- **files:** `experiments/bellweather-arcade/src/people/real-people.ts`, `experiments/bellweather-arcade/src/people/town-people.ts`, `experiments/bellweather-arcade/src/film/cast.ts`, `experiments/bellweather-arcade/src/painted-life.ts`
- **needs:** Reduced meshes made in Blender from the existing people, and eyes on the RTX for the switch between them.
- **checked:** git grep for quality(), gfx.tier and isPhoneLike on HEAD finds nothing under src/people, src/film, src/court-scene.ts or src/painted-life.ts. PEOPLE_LOD (src/people/real-people.ts:161, 337-343) lowers only how often bones are posed. File headers show about 9,700 to 10,100 triangles per townsperson (child 13,579, Mira 15,332). bellweather-folk.ts has 5 standing and 3 strolling, plus MORNING_LIFE. src/film/cast.ts:54 has a crowd of 14 and three named people. Drones, kites and bridge figures do have tiers; these people do not. The cost on a phone is unmeasured, so what a player would feel is likely, not shown.

### The first visit downloads about 57 MB on Medium and 80 MB on High, with no staged loading.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md section 1: "a AAA-quality browser game people play for its own sake", and phones among the review devices.
- **found:** Committed file sizes of what the city level asks for: people, Zip and Warden 12.7 MB, 13 motion files as plain JSON 9.9 MB, props 5.2, voice 5.1 (about 6.7 once packed as base64, src/kit/voice.ts:58-62), materials 4.7 (one PNG is 3.0), atelier 2.4, landmark 1.6, Warden's hall 1.1, city family meshes 4.9, generated city meshes 2.0, city textures 28.8 on High or 5.5 on Medium. All voice clips are asked for at start (src/main.ts:951 preloadAll) and eight clip files at once (src/painted-life.ts:68). Low saves only a further 7 MB or so. The local server sends no compression (tools/serve-local.mjs). No code reads connection speed or shows how much is left. Speed on the owner's PC was measured by LD1 from the local disk, which hides this.
- **what a player misses:** Once the level is hosted, a first visit would fetch roughly 45 to 50 MB on Medium and about 70 MB on High, with text files compressed. All voice clips and eight motion files are asked for at the start, whatever the film needs first, and nothing shows how much is left. The owner's review from local disk is not affected.
- **files:** `experiments/bellweather-arcade/src/people/clip-library.ts`, `experiments/bellweather-arcade/src/painted-life.ts`, `experiments/bellweather-arcade/src/kit/voice.ts`, `experiments/bellweather-arcade/tools/lib/voice-pack.mjs`, `experiments/bellweather-arcade/public/characters/`, `experiments/bellweather-arcade/public/materials/ivory-pigment-v1.png`
- **needs:** none for the work; a throttled load to check it. Does not affect the owner's own review from disk.
- **checked:** The raw sizes are about right. Three claims do not hold. (1) The motion JSON is 11.7 MB raw but 2.8 MB gzipped (measured), and a normal web host compresses JSON; only tools/serve-local.mjs does not. (2) There is some staging: src/title-first.ts puts the title up before the city is built and Start leads into the lab lines, near props load only when a piece wants them, and textures go up in slices during the wait (LD1, STATE.md:51). The 'black with a caret' case is a first visit without quality= in the address, or a wait outlasting the lab lines (SB1-D3), and FS1 has the wait at the start. (3) Nothing is hosted, so no player meets it today.

### Low removes whole parts of the paintings instead of thinning them.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** src/quality.ts:40-43, the comment on Desmic's 7 Nov words: "every tier draws the same world in the same look ... lower tiers only do less of it". His words there: "not some different game with entirely different textures".
- **found:** On Low the sailing boats, garden isles and their people on the wall of water are not built (src/city/court-place.ts:68), nor the people on the halls' galleries (369). The great red tree beside the start uses its far copy (1,600 triangles, one 512 texture) and has no leaf cards (329, 340); the stall and nest wall also use far copies up close. Kites, drones and bridge people are off (CITY_TIERS low: kites: false, drones: false, people: 0), as are the mooring lines of light (src/city/city.ts:745) and the 400 lanterns (CITY_LANTERNS from: 'medium').
- **what a player misses:** On Low, which only a player who picks it by hand gets, the great tree near the start is its 1,600-triangle far copy without leaf cards. The boats and garden isles on the lake, the kites, the drones, the bridge and gallery people and the town's lanterns are absent. The far-shore town, hanging isles, falling water and birds remain. The tree and the boats are the parts worth giving back.
- **files:** `experiments/bellweather-arcade/src/city/court-place.ts`, `experiments/bellweather-arcade/src/worlds/first-words-city.ts`, `experiments/bellweather-arcade/src/city/city.ts`
- **needs:** Eyes on the RTX, Low beside High in the first view and at dusk.
- **checked:** True: src/city/court-place.ts:68 (lake life null on Low), :329 and :340 (far copies, no leaf cards), :369 (no gallery people); CITY_TIERS low has kites, drones and bridge people off; CITY_LANTERNS is from medium; moorings are skipped (city.ts:745). Not true that the wall of water is empty: the painted far-shore town (buildShore), the instanced hanging isles, the falling sheets and spray, and the swallows are built on Low too, and the tree keeps its bells. WORKFLOWS.md:250-251 allows 'fewer things' on lower tiers. Auto never gives Low, so only a player who picks it sees this.

### Medium, which every phone gets, lacks High's contact shadows, brush strokes and light shafts.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md section 3: "Medium and Low are High drawn cheaper ... not a different look." The bar on the same page: "beauty: Arcane".
- **found:** src/quality.ts:58 sets Medium to ao: false, paint: false, shafts: false; High (59) has all three. The painted-stroke pass is built only when the contact-shadow pass exists (src/painted.ts, `if (ao && o.paint)`). A cheaper shaft pass at half resolution already exists for the lower tiers and works without the contact shadow (src/painted.ts liteShafts; shaftScale .5) but is switched off.
- **what a player misses:** Medium keeps High's colours, glow, grade and brush grain in the materials. It drops the full-screen stroke pass, the contact shadows and the sun shafts, so things may sit less firmly on the ground and low sun has no rays. This was a measured choice of November, not a broken promise. Whether the half-resolution shafts could return on Medium for the new level has not been tried.
- **files:** `experiments/bellweather-arcade/src/quality.ts`, `experiments/bellweather-arcade/src/painted.ts`, `experiments/bellweather-arcade/src/kit/finish.ts`
- **needs:** Eyes on the RTX, High beside Medium in the same views, and a phone for the cost. shafts=1 can be tried from the address today.
- **checked:** src/quality.ts confirms ao, paint and shafts are false on Medium and true on High. But the rule quoted defines sameness as 'same colours, glow and kind of anti-aliasing', and Medium has High's glow, tone curve, grade and an edge pass (quality.ts comment of 27 Nov, task M2). Shafts were left off after measuring on the Intel chip (STATE.md:1018, 2.3 ms). WORKFLOWS.md:250 says Medium is High scaled down. The painted look does not rest on that pass alone: strokes (brush grain in the materials) is true on every tier. Auto gives phones Medium, but the player can choose High.

### Auto quality rests on measurements of the September game and never offers Low.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** partly
- **promised:** src/quality.ts:92-94: "Measured 30 Sep: the Galaxy F15 (our low-end phone) holds ~89 fps on Medium, so Auto starts at Medium everywhere".
- **found:** The last F15 rows in tools/CHECKS.md:372-373 are builds v59 and v68 (3 and 4 October), long before the city, the real people and the wall of water. autoBenchmark returns only high or medium (src/quality.ts:143), so a phone that cannot hold Medium is never moved to or told about Low. It estimates High as three times a plain render of the Medium scene, a ratio from 7 November. It also draws that scene straight to the screen, while the game's programs were built for the post target (src/main.ts:1051 says programs differ by output), so the first visit may build many programs a second time.
- **what a player misses:** Auto gives every phone Medium on the strength of runs made in October, before the city and the real people existed, and it never picks Low by itself. A player on a weak phone finds Low only by opening Settings or running the frame-rate test there. Whether Medium holds on his phones in this level is unknown.
- **files:** `experiments/bellweather-arcade/src/quality.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** One run of the built-in frame-rate test on each of his phones, once a phone can open the level.
- **checked:** True: the last F15 rows in tools/CHECKS.md are v59 and v68; autoBenchmark returns only high or medium (quality.ts:143); phones always get Medium. Not true that nothing offers Low: Settings lists it, and 'Run frame-rate test' in the same panel (main.ts, gfx box) ends in a recommendation that can name the lower tier (src/kit/bench.ts recommend(), tiers low/medium/high passed at main.ts:1538). On Medium the resolution also falls to 0.8x first. The claim that the measurement builds programs a second time was read, not seen.

### A first-time player on a good laptop waits through the whole load twice.

- **weight:** weakens it · **size:** medium · **how sure:** likely · **refuter:** stands
- **promised:** src/quality.ts:88-90: "Auto: Medium unless this device has already been measured (autoBenchmark)". src/title-first.ts: "The title comes up before the city is built."
- **found:** On Auto the measurement runs after the city is built (src/main.ts:1482-1485). If it picks High, the page reloads and loads everything again. The early title is also withheld unless quality=low, medium or high is in the address (src/title-first.ts, the `wanted` test), so on Auto, or with only a stored choice, the title waits behind the load. The owner's launcher passes quality=high, so he never meets either.
- **what a player misses:** The best machines get the longest first impression: LD1's 13 to 15 seconds on the RTX, about twice, with no title to look at.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/quality.ts`, `experiments/bellweather-arcade/src/title-first.ts`
- **needs:** none; may touch FS1's files, so after it lands.
- **checked:** src/main.ts:1482-1485 runs autoBenchmark after the city is built, then location.replace with auto=high and an endless wait. src/title-first.ts `wanted` needs quality=low, medium or high in the address, and its own comment says 'a first visit on Auto measures the card and may open the page again'. FS1's brief lists CR3c-01 to 10 and none covers this. Two limits: it happens once per browser (the result is kept in storage), and 'about twice' was not measured, since the second load has cached files and shaders. The owner's launcher passes quality=high, so he does not meet it.

### After the graphics come back from a loss, the city's shadows and reflections are not redrawn.

- **weight:** polish · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** src/main.ts:1366-1367: "three rebuilds what it holds ... carry on at the same quality".
- **found:** The restore handler redraws only scene.environment (src/main.ts:1373-1376). Three other pictures live only on the card and are kept until the sun turns or Zip moves: the city's shadow map (src/city/city-shadow.ts, tick returns while its key is unchanged), the sky probe that lights the generated buildings (src/city/gen-probe.ts, same pattern), and the sun's shadow map (autoUpdate is false, src/main.ts:183; redrawn after 8 m or a sun turn, 908). None is invalidated on restore. Reading the shadow code, an empty map compares as fully shaded.
- **what a player misses:** A player whose phone or driver resets comes back to a town that is probably dark and flat, with dead brass and glass, until they walk into different light.
- **files:** `experiments/bellweather-arcade/src/main.ts`, `experiments/bellweather-arcade/src/city/city-shadow.ts`, `experiments/bellweather-arcade/src/city/gen-probe.ts`
- **needs:** One forced context loss on the RTX to see it.
- **checked:** src/main.ts webglcontextrestored redraws only scene.environment. src/city/city-shadow.ts tick returns while its sun-direction key is unchanged, and src/city/gen-probe.ts tick returns while the mood key is unchanged. The sun shadow map has autoUpdate false and is redrawn after 8 m or a sun turn (main.ts:907-908). three r186's restore keeps needsUpdate as it was (three.module.js:17167-17178), so it does not force a redraw. Not in the ledger or CR3c. It is a rare defect in built code more than missing content, it was read and not seen, and walking 8 m or a light change mends part of it. Polish is the right weight.


## documents (23)

### The first page and the workflow page still tell an agent to work in a cloud copy, with at most two workers and tarball ports.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/briefs/ENVIRONMENT.md:5-6: "Work now happens on Desmic's PC in E:\Projects\VibeLearn, not in a cloud copy." Desmic, 23 Dec (docs/briefs/SWARM-20261223.md:6-7): "there is no limit on number of subagents we can use".
- **found:** docs/START-HERE.md:102-103 "in the cloud copy at most two workers and one test run at once"; :220-227 workers "in their own git worktree and branch of the cloud copy"; :233-234 "Work happens in a cloud copy; changes move to the PC as a tarball". docs/WORKFLOWS.md:18-31 (table of places), :38-42 (one worker per worktree), section 5 at :125-144 (port by git archive), :300. WORKFLOWS says it was last checked on 14 December (:3). Neither page names SWARM-20261223.md.
- **what a player misses:** A new session following the required reading would rebuild a cloud copy, hold itself to two workers and port tarballs, none of which is how work is done. Words to stand: "Work happens in the one checkout on the PC. Many workers at once: each brief names the files it owns, every changed line is marked `(task ID)`, each worker builds into one fixed copy under `_scratch_review/<task>/`, two windows may look at once, memory is the ceiling. The shared rules are docs/briefs/SWARM-20261223.md." Move the cloud and tarball steps under a Historical heading.
- **files:** `docs/START-HERE.md`, `docs/WORKFLOWS.md`, `docs/briefs/ENVIRONMENT.md`
- **needs:** none
- **checked:** Checked on HEAD: START-HERE.md section 3 'Model use' (two workers in the cloud copy), section 8 (worktree and branch of the cloud copy), section 9 (tarball); WORKFLOWS.md sections 2, 3 and 5; 'Last checked: 14 December' at :3. Neither page names SWARM-20261223.md (git grep, no hit). ENVIRONMENT.md:5-6 and SWARM say otherwise, so today's workers are protected by their briefs and only a new session is misled. A page fault; no player feels it.

### The pages contradict each other on testing: some order the full flow test on every change, others say it is not run.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md:132-136, Desmic, 20 Dec: "we spend too much time on testing things. Rather than building it"; the flow test, check suite and benchmark "are not run" until the first level is whole. docs/WORKFLOWS.md:90-96 agrees.
- **found:** docs/START-HERE.md:226 "run the full flowcheck on the merged build". AGENTS.md:98 "Checks are fast now; run the whole flow test on every change"; :106-107 "One blind AI play-test per change"; :218 "Play the whole game after a large change". docs/briefs/TEMPLATE.md:20-22 makes `npm run -s check` 18 of 18 and the flow test at 0 failed a constraint of every new brief. docs/briefs/ENVIRONMENT.md:10 "One game window at a time" against :50 on the same page, "a look run shares the card with one other".
- **what a player misses:** Two places still order the stopped tests with nothing beside them to overrule it: the brief template's Constraints (docs/briefs/TEMPLATE.md:20-22) and START-HERE.md:226. The AGENTS.md and ENVIRONMENT.md lines are already overruled by newer blocks on the same pages and only want a mark.
- **files:** `docs/briefs/TEMPLATE.md`, `AGENTS.md`, `docs/START-HERE.md`, `docs/briefs/ENVIRONMENT.md`
- **needs:** none
- **checked:** Live contradictions: docs/briefs/TEMPLATE.md:20-22 and START-HERE.md:226. AGENTS.md:19-20 (the 20 December section at the top) already says 'No flow test, check suite, benchmark or blind play-test until the first level is whole', which overrules AGENTS.md:98 and :106 in the older section. ENVIRONMENT.md:10 is overruled by its own 22 December block at the foot and by SWARM-20261223.md ('Not run: the flow test, npm run check...').

### The look sheet for visual work still describes the old Zip with ears, a floating head and a face plate.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md:4: "No rabbit ears, face plate, bell torso or floating head. He is the Zip of sheets 43 to 49 (THE-STORY section 3)."
- **found:** docs/skills/bellweather-look.md has no note of the 19-20 December change. :35 lists "Zip: shell / graphite / face glass / eyes / scarf" with hex colours; :96 "ears on springs, lagging 80–120 ms; head gap widens 1 cm when startled"; :95 "Every crowd member has a job loop" (people are now grouped by pursuit, not trade); :150 sends the reader to reference frames in `/tmp/claude-0/ev/rtx/`, a cloud path from 10 December.
- **what a player misses:** This is the page a visual worker loads to get the look right, and it asks for the wrong hero. Words to stand: "Zip: one whole pearl body with a real face, patterns of light that change with each feeling, a ring of light in his chest, a scarf that answers wind and movement (THE-STORY section 3). He takes the scene's light; no fixed colour." Replace "job loop" with "a pursuit he or she is absorbed in", and point the reference frames at Painting 34 and the current stills in quality/.
- **files:** `docs/skills/bellweather-look.md`
- **needs:** none
- **checked:** docs/skills/bellweather-look.md:35 (face glass), :95 (job loop), :96 (ears on springs, head gap), :150 (/tmp/claude-0/ev/rtx/). A grep of the page for any 19-23 December note or a link to THE-STORY finds none; its newest note is 18 December.

### The world bible's body still contradicts its own banner about Zip, the Warden and the scarf.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/WORLD-BIBLE.md:4 (banner) "No rabbit ears, face plate, bell torso or floating head"; docs/THE-STORY.md:5 says the story page wins.
- **found:** docs/WORLD-BIBLE.md:30-31 "this page wins until Desmic overrules it". :447-448 "The rabbit-eared form below is his home form"; :461-462 "Ears. Rabbit ears, and they act"; :472 "(Mira gave it to him)" of the scarf, while in the film a child ties it (docs/FIRST-LEVEL-BUILD.md:13); :527 the Warden's "40–60 small round lens-eyes"; :531 "they are Zip's ears"; :769-773 repeat all of this in the decisions list. :21 even says Zip's and the Warden's designs are "unchanged".
- **what a player misses:** A reader who goes to the character section, not the top, gets the wrong hero and the wrong villain. Rewrite sections 447-486 and 525-532 from THE-STORY section 3 and sheets 43-49 and 53, strike decisions 9 and 10 with "replaced 19-20 Dec", and change :30-31 to "THE-STORY wins over this page". Also "a child ties his scarf" in place of Mira's gift.
- **files:** `docs/WORLD-BIBLE.md`
- **needs:** none
- **checked:** docs/WORLD-BIBLE.md:21 and :30-31, the 'Home form', 'Face', 'Ears' and 'scarf' entries at 447-472, the Warden's 'Head and mask' and 'Ears' at 525-532, and decisions 9 and 10 at 769-774 all read as quoted. The 20 December banner (lines 3-13) overrules them for anyone who reads from the top.

### STATE's "Now" block opens with the morning of 20 December, so the current facts come after about thirty older entries.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md:37 "the top of `docs/STATE.md` (newest first)", and the "Now" block is item 0 of the reading order.
- **found:** docs/STATE.md:1 "Now (20 December 2026)"; :3 "Read this paragraph first". The 23 December entries begin at line 31. Before them, line 26 (21 Dec) says "Nothing of the arranging game, the wheel or the trap closing is built yet", which later work made untrue (src/city/pieces-place.ts, src/city/trap-place.ts).
- **what a player misses:** A new agent reads three-day-old facts first and may rebuild what exists. Words to stand at the top: "Now (23 December 2026)", with ten lines or fewer: what the level is today, who is working on what, what waits for Desmic, how work lands. Everything older moves under "Earlier", newest first, with line 26's sentence marked "built since (22 Dec)".
- **files:** `docs/STATE.md`
- **needs:** none
- **checked:** docs/STATE.md:1 'Now (20 December 2026)', :3 'Read this paragraph first'; entries of 20-22 December run to line 30; the 23 December entries begin at :31. Line 26 ends 'Nothing of the arranging game, the wheel or the trap closing is built yet', while src/city/trap-place.ts and pieces-place.ts are committed.

### The reading order points to a historical page as the plan and never names the page that defines the first level.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md:5-7: Desmic reviews "only once we have a full experience in form of first level that is the floating city"; "this page is the definition of that."
- **found:** docs/START-HERE.md:37-38 "the plan in `docs/VISION-2.1.md`"; :10 lets VISION-2.1 or 2.0 win over it; CLAUDE.md ends its reading list with VISION-2.1. Yet START-HERE:48 calls the same page "Historical for world and story since 20 Dec". START-HERE's reading order lists neither FIRST-LEVEL-BUILD.md nor PLAY-FIRST.md.
- **what a player misses:** An agent asking "what is the plan" is sent to a superseded page. Words to stand: "The plan is docs/THE-WHOLE-GAME.md; what makes the first level whole is docs/FIRST-LEVEL-BUILD.md; the play is docs/PLAY-FIRST.md (20 December sections)." Drop the two VISION pages from START-HERE:10 and from CLAUDE.md, and list them as historical.
- **files:** `docs/START-HERE.md`, `CLAUDE.md`
- **needs:** none
- **checked:** START-HERE.md:37-38 gives the plan as VISION-2.1; :48 calls the same page historical. git grep finds no FIRST-LEVEL-BUILD or PLAY-FIRST in START-HERE.md, WORKFLOWS.md or CLAUDE.md (AGENTS.md:43 names PLAY-FIRST; STATE.md:149 names FIRST-LEVEL-BUILD, deep in the file). Softener: START-HERE's item 0 does list THE-STORY, DIRECTING and THE-WHOLE-GAME.

### The definition of the whole first level still has the status of the morning of 20 December.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/FIRST-LEVEL-BUILD.md:1: "The first level, whole: what the player gets, and what is left to build".
- **found:** Its "Built by" and "State" columns are stale. :13 "FL1 (not started)", :21 "LW1 (not started)", :23 "SC2 (not started)", :41-43 SC1, PF2 and ZC3 "Running", :44 PF3 "starts when PF2 is merged", :51 people "waits for Desmic's generator choice". docs/STATE.md records SC1, PF2, SC2, FL1 rounds, the Meshy townspeople and more as landed on 20-21 December. The minutes 17-19 lake wall ride (:21) and minute 19 isle (:22) are still listed as part of the level; I found no lake wall ride in src/first-run.ts and did not check the isle.
- **what a player misses:** Nobody can tell from this page what is left before Desmic's review, which is its only job. Replace the two status columns with today's truth: built (with the file), being mended (task), or not built. State plainly whether the lake wall ride and his bare isle are still in the first level.
- **files:** `docs/FIRST-LEVEL-BUILD.md`
- **needs:** none for the status; the supervisor or the owner should settle whether the lake wall ride and the isle stay in level one
- **checked:** docs/FIRST-LEVEL-BUILD.md section 1 'Built by' column (FL1, LW1, SC2 'not started'; PF2, SC1 'running') and the section 2 table are as quoted, though STATE.md records SC1, PF2, PF3, SC2, FL1 and the Meshy people as landed. The page's one newer note (21 December) changes the reading of the trap, not the status. The lake wall is built as scenery (src/kit/lake-wall.ts, src/city/court-place.ts); I found no brief for LW1 or HM1 and no isle or wall ride in src/first-run.ts, so whether minutes 17-19 and the isle stay in level one is truly unsettled.

### The whole-game page still lists as missing the parts of the trap that have since been built.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/THE-WHOLE-GAME.md:365 "The first level, read this way, with what is already built."
- **found:** docs/THE-WHOLE-GAME.md:369 "Missing: the space visibly closing on him"; :370 "Missing: pieces that are not words; the row on the ring"; :372 "Missing: his speech coming back as it opens"; :374-375 "Three things are new". Committed code has them: src/city/trap-place.ts (the shell), src/city/pieces-place.ts (things as pieces), src/worlds/first-words-run.ts:155-162 (what is said once speech returns). :477 "being built now (briefs SC1 and PF2)".
- **what a player misses:** A planner would brief these again. Words to stand in the last column: "Built (22 Dec): the shell closes; pieces from things; the row on the ring; his speech returns at the seal. Being mended: TS4, PL1." And :477 "World 1 runs from film to lab; it is being finished now."
- **files:** `docs/THE-WHOLE-GAME.md`
- **needs:** none
- **checked:** docs/THE-WHOLE-GAME.md section 2.11 table (about :369-375) and section 'The first release is world 1, whole. It is being built now (briefs SC1 and PF2)'. Committed code has the shell (src/city/trap-place.ts:10-14), the pieces (src/city/pieces-place.ts) and the speech returning at the seal (src/worlds/first-words-run.ts, 'aloud', task WO1).

### The project map, first link in the readme, describes the old three-isle game and the wrong launcher.

- **weight:** weakens it · **size:** medium · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md opens "Start with the project map (PROJECT-MAP.md)".
- **found:** docs/PROJECT-MAP.md:41 says `play-local.cmd` is the "Standard local story, title and lab through the three stops" and :42 that the city is opt-in through `play-dream.cmd`; play-local.cmd:14-16 makes the city level the default. :17 cites STORY-V14-SCRIPT and VISION-2.1 as explaining the mechanics. :23 has the demo building to Zip asking "Do I tell them?". :25-31 lists Blossom, Loom and Chime, "Follow Mira's last lantern toward the Spire". :3 calls STORY-UNDERCURRENT "the current motivation".
- **what a player misses:** The first page a newcomer opens describes a frozen game. Words to stand at :41: "`play-local.cmd`: the first level, film to lab; `play-local.cmd old` opens the frozen court". Replace the journey table with the run in FIRST-LEVEL-BUILD section 1, cite THE-STORY for why, and give the present ending ("He's still learning..." / "Don't tell him.").
- **files:** `docs/PROJECT-MAP.md`
- **needs:** none
- **checked:** docs/PROJECT-MAP.md 'What you can play' table: play-local.cmd is 'Standard local story, title and lab through the three stops'; play-local.cmd:14-16 makes level=city the default. The journey table is Blossom, Loom, Chime, and :23 ends on 'Do I tell them?'. Softener: a 19 December note on the page says THE-STORY replaces the story paragraph, and Zip is described correctly (no ears, locks, chest ring).

### The readme says you are Zip; the owner has made the player a person beside him.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md:181, Desmic, 21 Dec: "the player becomes a supporting character in their own right. A human side to Zip's"; the page adds "The player is not Zip".
- **found:** docs/START-HERE.md:26 "You are Zip, a new mind dropped into a floating city of the year 4000". AGENTS.md:192-193 still asks for "direct protagonist control (Zip)" with no newer note beside it.
- **what a player misses:** Every new writer or designer starts from the wrong relationship, which changes how prompts, lines and the ending address the player. Words to stand: "You are the human beside Zip, a new mind in a floating city of the year 4000 where spoken words come true. Your words reach him; you move with him; he learns people from you."
- **files:** `docs/START-HERE.md`, `AGENTS.md`
- **needs:** none
- **checked:** START-HERE.md:26 'You are Zip'; AGENTS.md:192-193 'Use direct protagonist control (Zip)'. THE-STORY.md section 6, Desmic, 21 December: 'the player becomes a supporting character in their own right', and 'The player is not Zip'; the same words are in DECISIONS-20261210.md, 21 December. The player still moves Zip, so the fix is to the relationship, not the controls.

### The pages forbid pushing, while the owner has asked for a push at every landing.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/STATE.md:32, Desmic, 23 Dec: "push at each landing".
- **found:** docs/START-HERE.md:239-240 "Never push or publish unless Desmic asks"; docs/WORKFLOWS.md:20 "Nothing is pushed unless he asks", :144 "Say in the report that nothing is pushed", :262, :295. Only STATE carries the new word.
- **what a player misses:** The next session would stop pushing or ask him again. Words to stand: "The supervisor pushes each reviewed landing to `main` and `dev` (Desmic, 23 Dec). Workers never commit or push. Publishing (the hosted demo, the artifact) still waits for his word."
- **files:** `docs/START-HERE.md`, `docs/WORKFLOWS.md`
- **needs:** none
- **checked:** START-HERE.md section 9 'Never push or publish unless Desmic asks'; WORKFLOWS.md:20 and section 5 step 8. STATE.md:32 (23 December) quotes 'push at each landing' and says 'from now each reviewed landing is pushed'. START-HERE:8-10 lets a newer STATE note win, but asks that the page then be fixed.

### The public web build is still wired to open the old game, and its page and blueprint do not say so.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** partly
- **promised:** docs/START-HERE.md:14-15: "Desmic wants game previews to open directly without sign-in. Use public links by default". render.yaml describes the site as "the Bellweather demo ('The First Words')" and says "Every push to main that touches the game rebuilds it."
- **found:** experiments/bellweather-arcade/tools/hosted/index.html:17 sets a fixed address with `character=courier` and `setting=city` but no `level=city`, `city=1` or `hud=world`; :23 filters the hash to a list that lacks level, city, hud, dream and film, so they cannot be added either. The first level starts only with `level=city` (src/film/lab-first.ts:12, src/dream/dream.ts:484). The daily log for 22 December says Render did not rebuild on push.
- **what a player misses:** The hosted page cannot open the first level at all (fixed address without level=city, and a filter that drops the switch). That matters only when the owner decides to publish, or if Render's auto-deploy, which reads as on, starts working now that every landing is pushed to main. Mend tools/hosted/index.html before any publish; the demo itself stays as it is by his word.
- **files:** `experiments/bellweather-arcade/tools/hosted/index.html`, `render.yaml`
- **needs:** the owner's decision before anything is deployed; a look at the hosted build on the RTX
- **checked:** The wiring is as described: tools/hosted/index.html base string has no level, city or hud, and its hash filter drops them. But the owner has parked the public site: STATE.md:86, 22 December, on rebuilding the demo, 'no, let's continue here first', and STATE records that it stays on the 7 November build. STATE.md:94 and the daily log already record that Render did not rebuild on push.

### The pause card's Play tab offers a player the chapters of the frozen old game.

- **weight:** weakens it · **size:** small · **how sure:** likely · **refuter:** stands
- **promised:** docs/START-HERE.md:133-135: the old game "is frozen at the git tag `old-game-20261220` and is no longer kept working".
- **found:** src/worlds/play-modes.ts:8-31 lists "The outlook", "The skiff", "The flight", "Blossom Isle", "Loom Isle", "Chime Isle" and "Lab: the platforms A/B". src/main.ts:1265 puts this list, and a Journal tab when the story has one, in the pause menu with no test for `level=city`. The UI1 brief covers the card's look and its pages, not these contents.
- **what a player misses:** One tap in the pause card drops the player into a different, unmaintained game with a courier and other rules. On the first level, show no Play tab, or only places of this level; keep the old list behind a developer switch. Hand to UI1 since the card is theirs.
- **files:** `experiments/bellweather-arcade/src/worlds/play-modes.ts`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** eyes on the RTX
- **checked:** src/worlds/play-modes.ts:8-31 and src/main.ts:1265 pass the whole list with no test for the city level. It really switches games: goTo (src/kit/menu-tabs.ts) keeps level=city and adds beat=..., and src/story.ts:174 turns the new run off whenever `beat` is set, so the old story's beats play. UI1's brief, its notes and its uncommitted edits to menu-tabs.ts and main.ts restyle the tabs and leave PLAY_MODES as it is; no row in qa/found-20261222.md. A player would feel this one.

### The readme's map of the code leaves out every file that runs the first level.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md section 4, "Where things are".
- **found:** docs/START-HERE.md:116-128 names `src/story.ts` as "the beats: opening, attack, stops, flights, ending" and guide.ts. It does not name src/first-run.ts, src/worlds/first-words-run.ts, src/city/play.ts, src/city/{trap,pieces,inward,seal,court}-place.ts, src/film/, src/court-scene.ts, src/dream/ or qa/. The test addresses at :157-162 (`beat=meet|attack|spark|skiff|isle...`) are the old story's.
- **what a player misses:** A new agent opens the frozen story file and edits the wrong game. Add a "the first level" block with those files and one line each, move story.ts and the isles under "the old game", and give the first level's own start switches in place of the `beat=` list.
- **files:** `docs/START-HERE.md`
- **needs:** none
- **checked:** START-HERE.md section 4 names story.ts and guide.ts and none of first-run.ts, worlds/first-words-run.ts, city/, film/, court-scene.ts, dream/ or qa/; section 5's test addresses are the old `beat=` list, which turns the new run off (src/story.ts:174).

### AGENTS.md keeps four older sections headed "Latest" or "read this first", with overruled rules under them.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** AGENTS.md:5 "Latest — 20 December 2026"; docs/START-HERE.md:96: which old AI jokes survive "is open for Desmic since 20 Dec".
- **found:** AGENTS.md:70 "Latest — 26 November 2026 (read first...)"; :110 "Latest — 30 October 2026"; :135 "Current direction — 3 October 2026 (read this first)". Under them: :154 the progression "hang the lantern, the Warden's attack, catch the spark"; :160 "Humour stays: Zip's jokes (simulation, NPCs, the Mario line) were asked for. Keep them."
- **what a player misses:** Three older AGENTS.md sections (26 November, 30 October, 3 October) are still headed 'Latest' or 'read this first', and the Vision 2.0 heading also asks to be read first. Under them the old progression and the order to keep the AI jokes stand unmarked, though the jokes have been open for Desmic since 20 December.
- **files:** `AGENTS.md`
- **needs:** none
- **checked:** AGENTS.md:70 'Latest — 26 November 2026 (read first...)', :110 'Latest — 30 October 2026', :135 'Current direction — 3 October 2026 (read this first)', and the lantern progression and 'Keep them' on the jokes stand as quoted. That is three such sections, as the reader's own gap text says; a fourth heading, :68 Vision 2.0 of 27 November, says 'read docs/VISION-2.0.md first'. START-HERE says newest section first.

### The story page still describes the old run of the level and says nothing is built.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md:5: this is the page that wins.
- **found:** docs/THE-STORY.md:7 "Nothing in the game is changed by this page yet", while docs/START-HERE.md:28 says the level's words agree since 22 December. :207 "The beats and minutes of Play first are unchanged"; the table then has "The moorings, Hush, the seal" (:215) and "The sky lake" (:216), though docs/PLAY-FIRST.md:91 replaced those twelve minutes on 20 December. :219-222 sends the reader to the superseded first-level proposal for street encounters.
- **what a player misses:** The winning page gives the losing order of beats. Words to stand at :7: "The level's words follow this page since 22 December." At :207: "The run is docs/FIRST-LEVEL-BUILD.md section 1", with the table's rows renamed to it: the first word, the loss, the gap, the dark way, the door, the pool, the seal, the Gate, the lab.
- **files:** `docs/THE-STORY.md`
- **needs:** none
- **checked:** THE-STORY.md line 7 'Nothing in the game is changed by this page yet'; section 7 'The beats and minutes of Play first are unchanged' with rows 'The moorings, Hush, the seal' and 'The sky lake'. PLAY-FIRST.md:91 (20 December) says its new section 'replaces "The first twelve minutes" above for the first level'. START-HERE:28 says the words agree since 22 December.

### The root README, the public face on GitHub, still calls PlayCanvas the active engine and three.js legacy.

- **weight:** weakens it · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/START-HERE.md:23-24: the game is "a three.js + TypeScript web game in `experiments/bellweather-arcade`"; and landscape only since 14 December.
- **found:** README.md opens with a correct one-paragraph 3 October note, but line 8 is still "Authoritative checkpoint — 19 September 2026 ... PlayCanvas-only active path", line 48 "PlayCanvas Engine is the active backend. Three.js ... legacy/migration only", line 104 "portrait use, roughly 360–430 CSS px". main has been pushed to GitHub again since 22 December. experiments/bellweather-arcade/README.md calls it a game "that teaches how language models work" and gives a flow test "to end of Stop 2" as the quick command.
- **what a player misses:** The root README points to the right game in its first paragraph and calls the rest historical, but nearly the whole page is that dead material, with unmarked present-tense claims (PlayCanvas active, portrait first). It never names Bellweather's title or how to play it, and the game folder's own README still gives the old pitch and the old flow test.
- **files:** `README.md`, `experiments/bellweather-arcade/README.md`
- **needs:** none
- **checked:** README.md opens with '3 October 2026 — start here. The current game is experiments/bellweather-arcade (three.js)... The checkpoints below (PlayCanvas, Relay Rescue, critic candidates) are historical.' The later 'PlayCanvas Engine is the active backend' (:48) and the portrait target (:104) sit under that notice, but their own headings ('Current product state', 'Phone-first quality target') carry no mark. The game README's 'teaches how language models work' and 'end of Stop 2' are as quoted.

### Two pages still forbid lanterns, a rule the owner has thrown out.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/DECISIONS-20261210.md:640, Desmic, 21 Dec: "no rule for lamps, there are no rules here only creative freedom and good judgment is required".
- **found:** docs/WORLD-BIBLE.md:10 "Lanterns: none."; docs/THE-STORY.md:274 "nothing in the town is a lantern"; docs/WORKFLOWS.md:84 lists lanterns among things to discard. The daily log for 23 December records lanterns lit as lamps in the level.
- **what a player misses:** A worker would remove lamps the level has, or refuse to make one. Words to stand in all three: "Mira's trail is her pages, not lanterns. Otherwise there is no rule about lamps: use judgement about what belongs in the year 4000 (Desmic, 21 Dec)."
- **files:** `docs/WORLD-BIBLE.md`, `docs/THE-STORY.md`, `docs/WORKFLOWS.md`
- **needs:** none
- **checked:** WORLD-BIBLE.md:10 'Lanterns: none.' and THE-STORY.md section 10 'nothing in the town is a lantern' (Claude's note of 20 December) against DECISIONS-20261210.md:640, 21 December: 'no rule for lamps... So: there is no rule against lamps or lanterns'. LN1 has since made lanterns that are lamps. WORKFLOWS.md:84 is weaker evidence: it lists the old game's parts to discard.

### The story page contradicts itself on whether the Warden's test and his case are one encounter.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/THE-STORY.md:195: "The Warden's test and the Warden's case are two things in one visit [14]" (rewritten 20 December, after Desmic's "there are two different things").
- **found:** docs/THE-STORY.md:257, the numbered list he overrules from: "14. Test and case are one encounter." docs/PLAY-FIRST.md:5 repeats "the Warden's test and the Warden's case are one encounter".
- **what a player misses:** Whoever writes the next Warden scene can cite either. Words to stand at :257: "14. The test (play) and the case (film) are two things in one visit; the duel comes first and proves nothing about the case." The same sentence in PLAY-FIRST.md:5.
- **files:** `docs/THE-STORY.md`, `docs/PLAY-FIRST.md`
- **needs:** none
- **checked:** THE-STORY.md section 6 'two things in one visit [14] (rewritten 20 December...)' against section 10 '14. Test and case are one encounter'; PLAY-FIRST.md:5 'are one encounter'. The dated rewrite makes clear which wins; the list was simply not updated.

### Three pages about the first level say it is unbuilt or still tells the old story.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md:28: "he is not a courier; the level's words agree since 22 Dec".
- **found:** docs/FLOATING-CITY.md:5 "The built level still tells the older story (a courier on his round, a village of trades, a letter to deliver)", and docs/PROJECT-MAP.md:3 links that page as current. docs/OPENING-STORYBOARD.md:3-4 "nothing is built", though the opening film runs in the level (docs/STATE.md, FL1 and FL2 landed). docs/PLAY-FIRST.md:3 "Nothing here is built yet; the first build is task PF1".
- **what a player misses:** A reader thinks the story change and the film are still to do. Words to stand: FLOATING-CITY "Historical: describes the level before 20 December"; OPENING-STORYBOARD "Built as the opening film (FL1, FL2, HA1); this page is the intent"; PLAY-FIRST "The 20 December sections are built (PF2, PF3, WO1, WH1); the first twelve minutes table is replaced".
- **files:** `docs/FLOATING-CITY.md`, `docs/OPENING-STORYBOARD.md`, `docs/PLAY-FIRST.md`
- **needs:** none
- **checked:** FLOATING-CITY.md:5 (19 December note: a courier on his round), OPENING-STORYBOARD.md:3-4 'nothing is built', PLAY-FIRST.md:3 'Nothing here is built yet'. STATE.md records PF2, PF3 and FL1 landed; src/film/ and src/city/play.ts are committed.

### The page on respecting the player is called a rule by the readme and still proposes a line the story forbids.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** partly
- **promised:** docs/RESPECT-THE-PLAYER.md:14 "Read this first: nothing here is a rule"; Desmic: "no amount of rule should hinder our creative freedom". docs/THE-STORY.md:105: Zip "has no berth".
- **found:** docs/START-HERE.md:29 calls the page "the rule for every line", and its own line 3 says "Owner of the rule". docs/RESPECT-THE-PLAYER.md:122 proposes, for the arrival line, "You're the fifteenth. We aired the berth." He has no berth, and nobody in the town knows of the lab's count. The table does not say which proposals were used; experiments/bellweather-arcade/TASK-RP1-NOTES.md does.
- **what a player misses:** START-HERE.md:29 calls the page 'the rule for every line' and its line 3 says 'Owner of the rule', while the page and Desmic say nothing in it is a rule. The page also does not say which of its proposals were used; TASK-RP1-NOTES.md does. The proposed line about the fifteenth and the berth does not break the story.
- **files:** `docs/START-HERE.md`, `docs/RESPECT-THE-PLAYER.md`
- **needs:** none
- **checked:** START-HERE.md:29 'is the rule for every line' against RESPECT-THE-PLAYER.md:14 'nothing here is a rule' is true. The berth half is wrong: the level has a mooring post at the outlook with plates 'FOR ARRIVAL 15' and 'FOR ARRIVAL 14 · NEVER FLOWN' (src/worlds/first-words-story.ts:213-219), RP1-25 kept it for the story, and THE-STORY.md:105 itself says the town readies a skiff for each arrival. So the town does count arrivals. The proposal was not used either: the built line is still 'Welcome, arrival! The garden hums louder when you pass.', kept on purpose (TASK-RP1-NOTES.md:34).

### The pages say the painted interface is behind a switch and the old one is the default.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/START-HERE.md:80-85, Desmic, 12 Dec: "all things should feel as part of the game where you never leave immersion".
- **found:** docs/IN-WORLD-INTERFACE.md:7-8 "built in it behind the switch `?hud=world`; the old interface is still the default"; docs/START-HERE.md:84-85 and :188-190 tell the reader to add `&hud=world` to the address. play-local.cmd:16 already sets it. In the code it is still opt-in (src/main.ts:1108), so a page opened without the switch gets the old interface.
- **what a player misses:** A reader thinks the owner sees the old cards, and a probe built from the page alone may test the wrong interface. Words to stand: "The first level always runs with hud=world; play-local.cmd sets it." Better still, make it the default in code whenever `level=city`.
- **files:** `docs/IN-WORLD-INTERFACE.md`, `docs/START-HERE.md`, `experiments/bellweather-arcade/src/main.ts`
- **needs:** none
- **checked:** IN-WORLD-INTERFACE.md:7-9 'behind the switch ?hud=world; the old interface is still the default'; START-HERE.md sections 3 and 6 say the same; play-local.cmd:16 sets hud=world. In code it is opt-in at src/main.ts:1094 (not :1108): paintedParams.get('hud')==='world'. True as a code default; the owner's launcher always shows the painted one, so he does not feel it.

### The readme says deleting is not permitted on the PC, though the owner has allowed it when asked.

- **weight:** polish · **size:** small · **how sure:** certain · **refuter:** stands
- **promised:** docs/STATE.md:36, 23 Dec, Desmic: "yes to both" (delete the old worker build copies).
- **found:** docs/START-HERE.md:236 "Deleting is not permitted on the PC." Old build copies were removed on 23 December after his word.
- **what a player misses:** An agent leaves gigabytes of copies on a drive the owner has complained is full, instead of asking. Words to stand: "Delete only with Desmic's word, naming what and how much; never through a folder that links to node_modules or public. Keep one build copy per task."
- **files:** `docs/START-HERE.md`
- **needs:** none
- **checked:** START-HERE.md section 9 'Deleting is not permitted on the PC'; STATE.md:36, 23 December, 'yes to both' (delete the old worker build copies), and :35 records 304 copies removed. His leave was for that one job, so the proposed wording 'only with his word' is right and a general leave would not be.


## Refuted (16)

- [story] The player is nowhere made the human side of Zip.: **not a gap a player would feel**. docs/THE-STORY.md section 6 says 'Nobody says so in the game', and DECISIONS (21 Dec, 'Who the player is') adds the player is 'never told this ... they are his human side by what they do', so its absence as a shown thing is the direction. The claim that no step has him wait for the word is also wrong: after the seal the place holds its breath up to 26 s for the player to speak, his ring pulses with wonder at 6, 12.5 and 19 s, and the lens drifts to his face (first-words-run.ts:171-177, aloud.silent, stir, drift; first-run.ts regainSpeech). A play form of the idea is proposed and waiting for Desmic (docs/ideas/LETTERS-ARE-HERS-20261222.md; STATE 23 Dec 02:51).
- [story] His isle, the first taste of writing things that stay, is not in the level.: **not a gap a player would feel**. FIRST-LEVEL-BUILD.md row 19 marks it '(proposed)', and THE-WHOLE-GAME.md section 6 item 7 leaves open for Desmic 'whether this is the shape he meant, and how much of it belongs in the first level'. THE-STORY section 7, which lists the first level's beats, has no isle. Nothing in the film or the run promises or shows a place of his own, so a player would not miss it. It is an undecided addition, as the reader's own weight ('belongs to later worlds') says.
- [interface] The hint for a phone held upright is an old white speech card from Zip.: **not a gap a player would feel**. title.ts:81-89 and style.css:481-483 are as quoted, but the card shows once ever, only on a touch screen held upright, and goes on a tap or as soon as the phone is turned. style.css:497 hides it on a landscape phone. DECISIONS-20261210.md:261-263: 'Portrait is out of scope ... no "turn your phone" screen'. AGENTS.md:49: nothing is built, fixed or tested for an upright phone. The first tap on the title also asks for fullscreen and the landscape lock (orient.ts). At most it is a leftover to delete, in src/title.ts, which is UI1's file.
- [world-cast] The wild land below the city, with its forest, river and herds, is not there.: **not a gap a player would feel**. docs/THE-STORY.md section 8 [17] and the 20 Dec note at the top of docs/WORLD-BIBLE.md make it 'wild land further round the curve', seen through cloud breaks: backdrop, not a beat of the first level. docs/FIRST-LEVEL-BUILD.md section 1 never asks for it. Living land is in view already: the far shore's green fields on the wall overhead, and wooded ridges (HEAD first-words-court-garden.ts ridges; the green slope in pool.jpg). The reader also puts it in later worlds.
- [feel-reward] The only duel is the quiet word puzzle; the 'say anything' duel he found more fun is absent.: **superseded by a newer note**. The verdict quoted from docs/DUEL-OF-WORDS.md is of 12 Dec and says the final design is a mixture, with 'make him say it' needing a tutorial before it; the pool is that tutorial. docs/FIRST-LEVEL-BUILD.md section 1 (20 Dec) sets the seal as three exchanges of ghosts and misfire. Desmic on 21 Dec (docs/DECISIONS-20261210.md, 'The Warden's trap'): 'What he loses is his ability to speak', and he gets out using words in his context. THE-WHOLE-GAME 2.11 therefore makes the seal the last door of that trap ('she arranges the row so her answer comes and his misfires'), with his speech returning only as it opens. A free 'say anything' fight there would contradict that. The seal as first duel is still Claude's choice for Desmic to overrule, and 2.7's 'anything she can say' duel remains a design for the Warden's tests.
- [tiers-devices] Resolution and nearby detail still drop by themselves, on High too.: **not a gap a player would feel**. The mechanism is as described, but the rule's source is 'No automatic quality step-downs that hurt the demo (2 Nov)' (docs/audit-20261127/R-feedback.md:75), and R-perf.md:9 treats 'adaptive resolution with tier floors and no look step-downs' as compatible with it. Desmic then decided the floor and ceiling himself on 4 Oct (tools/CHECKS.md, 'Decision (Desmic, 4 Oct): sharpness': 0.8 to 1.5). High cannot go below 1.25x, or below the screen's own density on a 1x screen, and the Resolution slider sets the ceiling. The detail budget is read only by src/island.ts:525 and src/kit/world.ts:50, the later isle and not the floating city.
- [tiers-devices] On Low, Zip loses the fine cells and shifting film of colour that make him a body of millions.: **already in hand**. The code is as quoted (src/kit/cell-skin.ts BODY low branches; zip-hero-look.ts motesLow 900). But docs/briefs/task-ZM1.md item 5 orders it for the new body: 'Medium and Low are the same figure drawn cheaper, never a different look', and item 3 has that task remake the skin over sculpted plates. Its lighter copies (zip-v5-mid.glb, zip-v5-low.glb) are already on disk. Low is also never chosen by Auto.
- [entry-ending] The whole-level run never goes through the title, so the way a real player starts is not covered by it.: **not a gap a player would feel**. True of the tool (tools/probes/lib/player.mjs LEVEL has title: 0), but it concerns test coverage, not the level. The title and Start are looked at by other probes: tools/probes/sb1-start.mjs, sb1-title.mjs and fz1-load.mjs, plus UI1's ui1-look.mjs and FS1's fs1-start.mjs running today (TASK-UI1-NOTES.md, TASK-FS1-NOTES.md). What is left uncovered is Return to title and a second visit, which a reviewer can note for the next run.
- [documents] The voice list used to make clips still directs Zip as a courier robot and holds the old game's lines.: **already in hand**. True of the file, but VZ1 found it: TASK-VZ1-NOTES.md, first bullet: 'public/voice/lines.json is out of date (21 Dec): Zip is still "a small, brave courier robot" there and the first level's lines are not in it. The eight lines are taken word for word from the source.' The brief gives VZ1 Zip's cast entry, public/voice/ and all his lines in part 2. Only a reminder is left: regenerate the list with tools/voice-lines.mjs before part 2.
- [documents] Small facts disagree between the process pages: the number of checks and the warning before a window opens.: **not a gap a player would feel**. The facts are true (CHECKS.md:91 and :113 say 17, tools/check-all.mjs lists 18; WORKFLOWS.md:148 against the 14 December list of dropped rules), but the gate is not run at all until the level is whole, so the count misleads nobody now, and nothing in the level depends on either. Tidy it when the gate returns.
- [documents] The title's lab chat still jokes that the robot asks whether it is in a simulation, a question left open for the owner.: **already in hand**. TASK-RP1-NOTES.md, 'Open for Desmic, not cut', names these very lines, and START-HERE.md:96 records the question as his. The claim that these are the first words a player may read is wrong: src/title.ts:108 fixes the order as chats 0 and 1 first ('Is the training run going?', 'I sent Zip two notes'), the simulation chat can only come third or later after a shuffle, and 'look at us' only plays after a glitch.
- [how-his-mind-shows] The pool shows eight words as what is in front of him, yet only the last one ever changes the guess.: **not a gap a player would feel**. The facts are right: createNgram(2) (src/city/play.ts:923), and ghostsOf reads only the ribbon's last word (src/kit/inward-rules.ts:24). It is a declared simplification of world 1 (header of src/worlds/first-words-inward.ts: 'what is in front of him (the last word on his ribbon)'). Weighing earlier words is world 6's idea, 'What a word looks at' (docs/THE-WHOLE-GAME.md 2.11, row 6). The other seven places do matter in play: they decide whether a borrowed word can still be said ('home' falls off if anything is heard between). A player would not notice it as missing. The small true remainder is that the lab never admits the simplification, as section 3 says it should; that belongs with the gap about the lab naming nothing.
- [newcomer-understands-and-unsticks] At the dark, the door and the gap, the reason for a failure appears only on the third miss in a row, as an icon without words.: **superseded by a newer note**. docs/STATE.md:49 (23 Dec 00:03, GI1 'the world's signs and marks trust the player'): 'a wrong thing is seen to try ... and the pink mark comes only at the third failure in a row', reviewed and kept by the supervisor. It follows docs/RESPECT-THE-PLAYER.md (22 Dec), which puts time first, then the world, then a line, and is newer than THE-WHOLE-GAME 2.5 (20 Dec). From the first miss the thing hops or flies to look and he hums (src/city/quiet-signs.ts, play.ts checkProblems); at the door it also knocks and shakes.
- [newcomer-understands-and-unsticks] The pages that point the way vanish for good after one pass.: **not a gap a player would feel**. HEAD src/city/play.ts tickWayPages does remove a page 2.2 s after he comes within 1.4 m. But PLAY_PAGES (src/worlds/first-words-play.ts) lays a new one as each step is done (read, dark, door, two at the gap, two at the pool, seal). Each stands within a few metres of the obstacle it leads to (page z -1.9, dark front z -3.4; page -8.4, door -10.8), and past the gap the way is a single line of bridges and isles. When a page flies off, the obstacle or the bridge is what lies ahead. By geometry only; not viewed.
- [newcomer-understands-and-unsticks] Whether a word is his or borrowed is told mainly by lilac against gold.: **already built**. HEAD src/kit/bead-look.ts:5-11 and makeBead: his own word glows from inside with a lit pearl; a borrowed one is a dark pearl with a lit rim and dots counting the uses left, so shape and count differ as well as tint. play.ts tickFan sets exactly those states for the fan's word beads. The say line marks a borrowed word 'fresh' (api.marks), and he says it aloud: 'Mine now.', 'Somebody else's. I'll bring it back.', '... gone. It was never mine.' (PLAY_LINES). Only the ghost words and flying letters rely on tint alone.
- [zip-as-companion] Zip does not respond to being touched or looked at closely; a tap on his ring only opens the say line.: **not a gap a player would feel**. The facts hold: src/dream/dream.ts:133-151 is the only touch on him (a hold on the ring opens the wheel, src/city/pieces-place.ts), and src/main.ts:1023-1030 skips Zip, so a tap on him sends him walking to the spot behind. But no page promises it (the reader says so), and his body is already the main control: a tap or hold on his chest opens the line or the wheel, so he does answer a touch, and a second reaction there would compete with it. The player would sooner miss the acted notice described in the first gap. It is an idea, not an absence.
