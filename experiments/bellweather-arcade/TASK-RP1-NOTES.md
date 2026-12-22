# Task RP1: the level's lines and things respect the player

22 December 2026. Worker model: Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-RP1.md`. Nothing committed.

## State

Texts, directions, guards, docs: done, marked `(task RP1)`. `npx tsc --noEmit` clean; build b1 (`_scratch_review/rp1/game-b1`).
Look runs: see the last section. The tree before my edits: `_scratch_review/rp1/src-before`, `docs-before`.

## How the lines were chosen

First pass: the page's drafts, near enough as a table. Desmic then said "no amount of rule should hinder our creative
freedom, this is very imp". I read every changed line again by ear and undid what had only been made shorter. Fourteen
old lines came back word for word (first table); 21 are my own (second table). Changed in the end: 44 as drafted, 21 mine,
2 on the title, 5 cut.

Back as they were, because they were alive:

| Line | Why it stays |
|---|---|
| Stepping stones. Made of a word I don't even have. | the best line in the crossing |
| "{w}." Mira wrote that. I have one word. | having one word, after losing them all, is the scene |
| A {w}! It floats. I made it float. | a new mind's pride in a first making |
| A {w}. It lies down across things. Good {w}. | he talks to a plank like a dog |
| Stuck. Sticky. Saved. | the sound of it |
| It went and got it. Good… whatever you are. | the joke needs its first half |
| It fell right in. Like it was meant to. | the same |
| Letters again. Good for standing on, not much else. | rueful and dry, in his lowest hour |
| Light! The dark folds back. | an image worth hearing |
| They know the way through. I just follow the flapping. | modest and funny |
| Long enough. Just. | deadpan |
| Many wings make light work. Hold on! | he is having the time of his life |
| Again! Do it again! (town) | one happy voice among the dry ones |
| Welcome, arrival! The garden hums louder when you pass. | the world is allowed to be lovely to him |

(The first twelve are Zip's; the last two are the town's. The town's "That is not how those work." came in beside them.)

Mine, where neither the old line nor the draft was best:

| Old | Draft on the page | Now | Why |
|---|---|---|---|
| …It won't come out. I'm still in here. | cut | …I'm still in here. | his mouth shows the first half; the second is the most human thing he says in the level |
| Oh. That's… my words. All of them. | Oh. …So that's where they went. | Oh. That's… everything I have. | the few words he has left hang round him: wonder, then how few. The Warden took the others, they are not in here |
| Mira's page! The wind's got it! It's too high to grab. | Her page! | Mira's page! The wind's got it! | what anyone would shout, running; and we need her name |
| The arch went dark when he passed. Even the old bell beyond it went quiet. | The old bell's stopped. It never stops. | It went dark when he passed. And the old bell has stopped. It never stops. | keeps the dread of "he"; "dark" and "bell" must stand in it, he borrows them from this line and the next-word engine reads it |
| Open. Mira's page was right there, all along. | Her page. | Her page. All this time. | the ache of it |
| Oh. I can put them together. | Oh. | Oh. They fit. | a child with two pieces |
| Under the door it goes. Click. Tiny is a superpower. | Click. Good small thing. | Under it goes. Click. Good small thing. | the three beats of the picture |
| Mira's waiting for you, by the outlook. | Mira's up at the outlook. Fighting a page. | Mira was up all night over one line. | gossip about a friend, a thread to the page, still true after she is taken |
| Not enough letters. A longer word would reach. | It ends where the word ends. | Some of a bridge. | funnier, and he sounds fair to it |
| Too far to jump. Much too far. | That is a lot of sky. | That goes all the way down. | sets up "I looked down."; the town already says "That is a lot of thing." |
| The page hit it and dropped. Physics! | Sorry, page. | You all right, page? | he cares about paper; "Sorry, {b}." is already said to things |
| A {t} that rings. Of course it does. | …Nobody's answering. | A {t} that rings. Nobody's in. | the quicker joke |
| It ran right at it. The thin place gave. | …Again. | Didn't even knock. | shocked at its manners; nothing is happening "again" |
| Wave! He is waving! | He waved at me. Did you see? At me. | Is there a queue? | he does not wave while riding |
| No listening, then. Typing works. | one line for both cases | No listening, then. | said to a player who said no; "No ears for that here." is for a machine without a microphone |
| Hard to miss with something that size. | not on the page | Subtle. | funnier |
| A {w}! It likes me. It is following me. | not on the page | A {w}! It likes me. …Still likes me. | the second look over his shoulder |
| A {t}, raised. Up it goes. | not on the page | A {t}, raised. Yes, {t}? | it is a raised hand |
| I finished it first. | not on the page | You were saying? | cheek |
| "{w}"… it took that one. | not on the page | "{w}"… Hey. | smaller and sadder |
| "{w}". Got it back. | not on the page | "{w}". Come here. | tender |
| Listening. | not on the page | cut | the rings of light round the microphone are prettier alone |

Taken from the page as drafted, because they are better than what stood there: "They're holding hands.", "Rude.", "…Hello?",
"Doors never look up.", "It's had worse.", "Like a held breath.", "Don't let go. Don't let go." and the rest (44 with
Gus's end line, "No ears for that here." and the four voiced passers-by lines). Cut as drafted (4): the two "Say anything…" lines,
"…It closed. Round all of us." (the shell closing is better in silence), "It's open.". The title's two are LX1's
wording. Everything else in the level stays; the pool's and the seal's sentences and the court's 22 sayings are puzzle text.

## Cuts: what plays them

- First open of the say line: `src/dream/dream.ts` (LN1's) barked it, hid the "say anything…" hint and held the word fan 3.6 s
  for it. Two one-line guards; with no text the hint and the fan come at once. Same guard on `L.mic`.
- The shell's "closed", the seal's "won": all go through `bark` in `src/city/play.ts`, which already returns on an
  empty text. No guard needed.

## To record again

Met in the level, now silent (4): 51b384ce "Never asked anyone a single question.", e3138931 "It only says one thing…",
0fed780d "See the tower on the horizon?…", 9e33fd12 "It hears everybody, she said…".

Kept sounding by data alone: "I'll let you know." (4d128a3b). Its clip's key holds Zip's cast style, so the new style gives it the
key cc2e7fc2; `public/voice/manifest.json` has that key pointing at the same file (0.88 s). Its own direction never spoke of
a courier. Checked in the build's packed clips. Regenerate `lines.json` before `voice.mjs --encode`, or the entry could be dropped.

Only the frozen old game says these, silenced by the new cast styles: Zip 60319fd8, cc2f2687, fd7ead06, 78a40a16, 47acc826,
890ef3c8, ea5d42fe, df92bc76, 1fa13d0f, 856a3f5a, dc0434c2, fac72c7c, 097757e6; Gus 8d3db83e, 5baca20b, f2ff6029, cdd5bf16,
6e74f4bf, 5f762b0e, d35b75b3, 2dc96f93, e6f386dc. (Counted by listing the build's lines against the manifest: 163 clips had a
line before, 27 of those keys are gone now: these 22, the 4 above and 4d128a3b.)

## Brought up to date with the story

- Data: `first-words-voice.ts` Zip's style (a small, newly made mind), Gus's (a researcher at a small lab), the town's (dry, busy), every
  changed line's direction, four new directions, two comments; `bellweather-lines.ts` (listening tower, arrival); `first-words-run.ts`
  (Gus at the end); comments in `first-words-lab.ts`, `first-words-looks.ts`, `first-words-story.ts`.
- Code string: `src/title.ts` 31-32.
- Live docs: `START-HERE.md`, `THE-WHOLE-GAME.md` (Gus's line), `PROJECT-MAP.md` (two passages), `YEAR-4000.md` (two researchers).
- Already agree: WORKFLOWS, WORLD-BIBLE, IN-WORLD-INTERFACE, briefs' ENVIRONMENT and TEMPLATE. `AGENTS.md` ~57 speaks of a rabbit-eared
  courier inside a dated section its line 23 already calls history: left.
- Comments in others' code still say it (not edited): `city/belfry.ts:121`, `sky-surf.ts:225,239`, `word-duel.ts:79`, `story.ts:945`,
  `lab-scene.ts:8`, `mira-light.ts:7`. Names of files and parameters (`character=courier`, `zip-courier.ts`) stay.

Open for Desmic, not cut: the title's old AI jokes ("The robot keeps asking if it's in a simulation.", "Did the robot just… look
at us?", the menu flicker, the AGI and new-model-name jokes).
A leftover in LN1's code: `src/city/play.ts:279` `${word}? I made a ${r.thing}.` is a caption; propose `${word}? …Near enough.`

## Things, signs and marks

Order of help: nothing, then the world, then a line.

| Id | What | Tells | Already told by | Lost without it | Proposal |
|---|---|---|---|---|---|
| RP1-01 | "say anything…" in the open line, until the first line is sent | type here, any words | the caret and the ring | a first-time player's one invitation | keep; it is his (the say line) |
| RP1-02 | chest ring as the send button on touch (the cut line taught it) | tap to send | nothing else on touch but the keyboard's own key | touch players may not find send | the ring fills with light and breathes once words stand in the line; test with a touch player |
| RP1-03 | microphone mark and its rings | it hears | the rings | nothing | keep, no words |
| RP1-04 | the fan of words round him, with "bigger / many / ride" near a made thing | what could be said next | the thing itself | the discovery that a second word changes a thing | keep the fan; hold the three back until one has been said or the thing has stood some time |
| RP1-05 | the walking hint: a ghost thumb on the stick; on a desktop the painted keys | how to walk | the joystick | on a desktop, little | let it wait: only after some seconds without a step |
| RP1-06 | reaction shots on the first makings | look, it came true | the thing and its sound | scale of the wonder | keep; first of a kind only |
| RP1-07 | Mira's page at his feet: halo, brighter after 6 s | pick this up | paper on bare stone, his glance | a player who walked off | replace the timer: a corner lifts in the wind, then the wind slides it nearer |
| RP1-08 | Mira's pages on the way, lifting and going ahead when neared | the way on | the arch, the door, the water in sight | direction after the gap | keep: a trail in the world, no text. Vary one: a page caught on something |
| RP1-09 | miss marks flared over a thing 3.6 s with a hum (few, short, dark, silent, wingless, heavy, big, sink, cold) | why it failed | the thing's own failure | the cause, for some | the mark explains what the thing could act: act each on the thing (short: it reaches and stops; heavy: the ground gives). The mark only after a third miss |
| RP1-10 | his line at the dark, the door, the gap, again every 14 s | blocked | the place | nothing | say it once a visit; after that a look or a hand on the door |
| RP1-11 | the door's shake and thud when force fails | force fails here | itself | the answer to the try | keep: the model for the others |
| RP1-12 | sparks on every catch, meeting and touch | something happened | the thing's motion and sound | little | one burst for the page; the rest a glint |
| RP1-13 | chime and "Mine now." for every word met | the word is his | the word flies to him | nothing after the first | line once; the chime stays |
| RP1-14 | glowing word over each thing in the court, a copy drifting off every 3.6 s | this word can be read here | the thing | which things carry words | let the glow wake as he nears; stop the copies once one word is met |
| RP1-15 | beads that tick and cost lights | what is left | the beads | the limit | keep; no number |
| RP1-16 | the thin place: hem, glow, motes, a pool of light on the paving, light running along the strands | it is here | the bell's answer, the page behind | the place to try, in a closed ring | too many at once: begin with the page's light behind it, add the running light after a wait, drop the paving pool |
| RP1-17 | the bells striking every 10 s while shut in | sound matters here | itself | the clue | keep: help from the world. Farther apart, irregular |
| RP1-18 | the glint, the small light to his chest, the captured flash when a piece is gathered | he took it in | the glint | that a look gathers | keep the glint and the light; the flash only the first time |
| RP1-19 | the wheel: kinds, names under pictures, the ghost with its row's words | what goes with what | the pictures | reading an unclear picture | names only on the piece held; ghost shape without its words |
| RP1-20 | rings of light at the feet of a word source in reach at the pool | close enough | the source turning to him | reach on touch | the source leans or stops moving instead |
| RP1-21 | hanging half-sentences with stems, locks showing the words they want | what the pool asks | nothing else | the puzzle | puzzle text: keep |
| RP1-22 | ghost words sized by how likely they are | which comes next | the size | the lesson felt, not told | keep: the best sign in the level |
| RP1-23 | the camera leaving him for the letter bridge | see how far it goes | the bridge | the measure of it | keep once; later bridges from his shoulder |
| RP1-24 | words the seal took circling it | they can be won back | the loss itself | the stake | keep |
| RP1-25 | berth plates | someone was here before him | nothing else | the story | keep |
| RP1-26 | the title monitor's line and the names at the lab's end | who speaks | the voices | who Pim and Gus are | keep on the title; drop the names at the end |
| RP1-27 | pause menu's Play and Journal tabs (open the old game) | goals and entries of the old story | nothing | nothing | hide on the new level until they have pages of its own |
| RP1-28 | loud progress: ranks and callouts | well done | the act | his direction | stays; in this level paint it on the thing done, never on ordinary acts |
| RP1-29 | the bell sign's three sentences lettered again, large, in the air above the sign (seen at 844x390, at the dark arch) | what the sign says | the sign itself, a metre below | reading it on a phone from afar | the clearest repeat in the level: light the sign's own words as he nears, and let the lens lean in on a phone |
| RP1-30 | a passer-by's line painted against Zip's own ("That bell plays one tune." touching "Light! The dark folds back.") | two people talking | | | passers-by hold their tongue for a few seconds when Zip has just opened something |

## Seen (build b1, look runs, RTX, High, muted; no timing reported)

- 844x390 (`quality/rp1/844`, `844-way`): the first open (hint, no bubble), makings and the town, the page loose and caught, the loss,
  letters, the gap with a short and a long word, the shell closing (silent) and opening by the bell, the page read, the gardener,
  the dark, the door, the pool opening, the seal taking two words. 1920x1080 (`quality/rp1/1920`): all but the gap, the shell and the seal.
- A sampler ten times a second over all ten scenes: no empty bubble, no line outside the screen.
- Reached by shortcuts: F8 for the loss, `pf3=` for the gap, pool and seal, his words given back by a call behind the shell.
- At the loss (F8) he stands small in a wide shot: no open mouth is to be seen. A reason more to keep "…I'm still in here."; the face is MR1's.
- Not seen: the title and the lab's end (their text only compiled), chatA's two lines, the outlook's passers-by, a refused microphone, the other
  answers (flock, lift, run, push at the shell; echo, guide, burn in the dark; sing, slip, force at the door; flock, kite at the gap),
  second-word lines of the pieces, and the pool's and seal's lines beyond the opening and "Hey."
- Probe: `tools/probes/rp1-lines.mjs`.
- `docs/FIRST-LEVEL-BUILD.md` quotes Gus's new line too. `docs/PHONE-SESSION-SHOT-LIST.md` row B3 still gives Mira "Say anything. If I know it, I
  make it." to act: left, it is a gesture for the camera.
