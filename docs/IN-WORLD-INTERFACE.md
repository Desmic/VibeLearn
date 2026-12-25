# The in-world interface: living in the game

**20 December 2026.** The direction (everything on screen is part of the world) stands. The satchel bar and "Mira's lights" belong to the old game (frozen at tag `old-game-20261220`); the new first level's interface is Zip's own ring, ribbon and lettering ([Play first](PLAY-FIRST.md), 20 December sections). **25 December:** the notes read at the Gate, the relay, the Loom, the Chime and the stops' stars are the old game's too. What Zip has and spends is seen on his own body. "Matter is held up by being said" is dropped: things are said into being, and stay.

12 December 2026, brought up to date 14 December. Owner: Desmic. Status: direction agreed by his words below. He chose
the stroke-of-paint treatment (B) from real frames on 12 December ("best is say=b&zip=sculpt"). `play-local.cmd`
starts the first level with it on (`hud=world` in the address; checked 23 December). The game still reads the switch
from the address: without `hud=world`, as with `play-local.cmd old`, the old interface shows. "Where it stands" below says
what was built by 14 December, what two blind testers made of it and what was next.

**19 December 2026.** Zip is not a courier: the satchel at his hip and anything else of a delivery round on this page go when the level is re-told ([the story as it stands](THE-STORY.md)). His thoughts written in the air are his own (only he and the player see them), so they do not break the town's manners about writing into the common air.

## Why

Desmic, 12 Dec: "what bothers me the most is HUD and text or info on screen, it is way too intrusive, also not
appealing, all things should feel as part of the game where you never leave immersion, also text cards read as card
you would see on a website and not in game, rework on that, make it so that we are living in game."

The blind testers say the same from the other side: "there's a LOT of text everywhere, signs and speech bubbles and
floating words all on top of each other" (run 50); "Lots of text popping up and disappearing, people talking over
each other" (run 51). On one frame of the skiff beat there are six things asking to be read: the objective, a speech
card, the place label, a sign's text, the floating words and a button.

The joystick remains the primary way to move. **Landscape only** (Desmic, 13 and 14 Dec). Use 844×390 as the phone
reference. Check wider and narrower landscape screens as well as desktop. Portrait support is out of scope.

## What other games do (looked up 12 Dec 2026)

- GTA 6's default HUD clears the screen when its information is not needed and returns it briefly on a button tap;
  it changes with what the player is doing (a street race gets its own timer and placement), and it can be switched
  off entirely. Rockstar's UI lead: "The game is what matters most, and the UI is there to serve that experience".
  Its systems (messages, banking, navigation) live on the characters' phones, inside the world.
- The games praised for immersion put information on things that exist in the story: Dead Space's health on the
  suit's spine, Firewatch's paper map and compass, Metro's watch and lighter. The known limit: when the thing that
  carries the information is off screen, something else has to carry it, so pure in-world interfaces usually keep a
  small fallback.
- The 2026 habit across big releases is an interface that hides itself and appears on context.

## What our world gives us that those games do not

In Bellweather matter is held up by being said. Words are already objects: they float, they are caught, they leave
letter trails on the ground, they light lamps. So text does not have to sit on a card over the world. Text can be the
world. That is the idea this interface is built on, and it is also what Desmic means by a game "dreamed out using
words".

There are two honest places for information:
1. **The town**: lettering in the air, light, sound, objects, people, Zip's own body.
2. **The lab's screen**: Pim and Gus are watching a training run on a monitor. Anything that truly cannot be in the
   town (pause, settings, the journal, a system fault) belongs to their console, drawn as their console, and never
   looks like the town.

Nothing is allowed that belongs to neither.

## Rules

1. **Nothing on screen that is not in the town or on the lab's screen.** No rounded cards, no chips, no pills, no
   web-style buttons, no system font.
2. **Speech is lettering in the air beside the speaker**, in the speaker's own colour of light, drawn with the
   world's brush and letterforms, sized to stay readable on a phone, and gone when it has been read. One speaker at a
   time. A speaker who is off screen is heard and their words drift in from that side.
3. **One thing to read at a time, and at most one thing asking to be touched.** Order when two want the screen:
   someone speaking, then what Zip is trying to do, then the world's own labels.
4. **The goal is not a banner.** Where to go is shown by the world (Mira's lights, a kite, a lamp's reach, the letter
   trails, the boards' light). What to do is Zip's own short thought, written small in the air by him, on arrival at
   a new goal and whenever the player stands still or asks (a tap on Zip). It is not on screen otherwise.
5. **Things that can be acted on say so themselves**: a word in reach brightens and rings, a board's lamp leans
   toward Zip, a person turns to him. The player touches the thing, not a button that floats over it. The first time
   each kind of act is offered, a ghost of a thumb shows it once; never again.
6. **Counts and states live on the things they count**: notes read are lamps on the Gate's arch, words carried are
   charms on Zip's scarf, stars are bells that ring and stay on the stop's post.
7. **Stations are devices in the town.** The engine is in Zip's chest and opens there; the relay is a mast with a
   real dial; the Loom is a loom. Their controls are parts of those objects, not panels beside them.
8. **Controls fade.** The joystick appears where the left thumb lands and is not drawn when no thumb is down, after
   the first minute. Pause is a small mark at the corner that belongs to the lab's screen.
9. **Readable always wins over pretty.** Lettering in the air has a minimum height in pixels, a contrast backing made
   of paint or light (never a box), and holds still while it is being read. A setting restores plain subtitles for
   anyone who needs them (the lab's console draws them).
10. **Funny and alive.** The interface may act: a word that is tapped too early ducks; Zip's thought shrugs when the
    player ignores it; Gus heckles the pause screen.

## From what is there now to what it becomes

| Now (its class in the page) | Becomes |
|---|---|
| Speech cards with a name tag (`.speech`, `.story-card`, `.narration`) | Lettering in the air beside the speaker, in their colour; no name tag (the words come from them) |
| Zip's thought line (`.thought`) | Small lettering he writes in the air by his head; also carries the goal |
| The objective banner and its counters (`.goal-line`, `.star-goals`) | Gone as a banner. Zip's thought on arrival and on standing still; counts on the things counted |
| Place name (`.world-label`, place chip) | The place's own sign or arch, shown once by the camera on arrival |
| "Catch", "Open your engine" buttons, the TAP prompt (`.context-act`, `.tap-prompt`, `.target-brackets`) | The thing itself brightens and rings when in reach; touch it. A thumb ghost the first time only |
| "Turn toward the goal" and the edge arrow (`.beacon-edge`) | A tap on Zip: he looks toward the goal and the camera follows his look. At the screen's edge, a drift of the world's own light, not an arrow |
| Misfire callouts, toasts (`.toast`, the Peal's callouts) | The misfire's name written across the sky by the sentence that ran away, with its bell; it joins the journal on the lab's screen |
| Star card at the end of a beat (`.star-list`, `.star-title`) | Bells ring on the stop's post, one per star, each with its reason spoken or lettered beside it |
| The engine's tray and buttons (`.engine-tray`, `.engine-words`, `.engine-buttons`, `.sentence-strip`) | Zip's chest opens: slots are beads on a thread, Cast is the bell's clapper |
| Relay, Loom, Chime consoles (`.relay-console`, `.loom-console`, `.chime-*`) | The mast's dial, the loom's shuttle and rail, the spire's bars, each handled on the object |
| The satchel bar (`.satchel-bar`) | The notes show on the satchel at his hip and on the Gate's arch |
| Sign close-ups (`.sign-inset`, `.sign-chip`) | The camera goes to the sign; the sign is read in place |
| Lab cut-ins (`.sim-log`, the operators' lines) | Stay: they are the lab's screen. Drawn as a monitor picture in a corner, never as a town card |
| Joystick (`.stick-*`), control hints (`.control-hint`) | Joystick fades when no thumb is down; hints become the thumb ghost |
| Pause, menu, settings, journal (`.menu-*`, `.journal-*`, `.setting-*`) | The lab's console, as the title already is |

## Order of work

- **P1-H1 (done 12 Dec): three treatments of two moments**, behind a switch, for Desmic to choose from. He chose B.
- **P1-H2 (done 13 Dec): B through the first five minutes** (court, the Warden's scene, the skiff, arriving on the
  isle): speech, thoughts and the goal, choices, the one action, sign close-ups, the beat's stars, the skiff's count.
- **P1-H2b (14 Dec, done in part): what the two blind runs asked for.** Done: painted lines hold long enough to be
  read; a lost player gets the goal back; the film's Skip. Left: a line keeps off every face, not only its
  speaker's; the loud callouts, the "shield" tag and the satchel bar leave the old interface; in paint, a way-finder
  a new player can find (runs 57 and 58).
- **P1-H3: the stations.** The engine in his chest, then the relay, the Loom, the Chime.
- **P1-H4: the journal, the menus and the lab's console**; the plain-subtitles and larger-lettering settings.
- Each stage keeps the old interface behind a switch until its blind run is no worse.

## Where it stands (14 December 2026)

On the PC at 8be9c5e: the Astra agent's BW-01 and worker P1-H2b. See [the review and remaining
checks](reviews/BELLWEATHER_ASTRA_HIGH_2026-12-13.md). The measurements two paragraphs down predate both.

Built, with `?hud=world` (task P1-H2; rules of the treatment live in `src/kit/air-letters.ts`, the game's own sizes
and tables in `src/worlds/first-words-hud.ts`):

- **Speech and thoughts** are a stroke of paint in the speaker's colour with brush lettering on it (Caveat Brush).
  A line holds its place until a speaker moves far, a button appears under it or a face crosses it. One speaker is
  lettered at a time. Thoughts keep out of the middle third of the view.
- **Choices** are painted strokes under the line. The real buttons lie unseen over them, so a choice is the same act
  and the same record as before.
- **The one action** ("Cast", "Finish the sentence") is painted where its button stands. A word on offer still
  offers itself with nothing painted.
- **Toasts** became Zip's thought, or were cut where the thing shows it already.
- **A sign's close-up text** is lettered at the sign. **The beat's stars** are bells lettered by Zip. **Two lamps by
  the skiff** count its words.
- **The goal arrow's button is gone:** a tap on Zip turns him toward the way and shows the motes.
- **The walking hint** is a ghost thumb on the stick.
- **Reading time (P1-H2b, 14 Dec):** a line's last word is inked within 1.2 s; the line stays until its voice has
  ended and it has been fully drawn for 0.8 s plus 0.30 s a word (14 s at most). The next speaker, thought, callout
  or cut-in waits for that; an action never waits. Sizes in `HUD_READING`, `src/worlds/first-words-hud.ts`.
- **A lost player gets the goal back:** 10 s without 1.5 m of headway toward the goal repaints Zip's goal thought
  and lights the way's motes. Goal thoughts name an act and a thing ("catch that spark: it's my voice").
- **The film's Skip** is a mark of the lab's screen, under the pause mark.

Measured at 844x390, the old interface -> paint: things to read at once 2-4 -> 1 in all six moments looked at;
screen covered 5.9-14.6% -> 3.2-13.0%; in the first minute, time with more than one thing to read 20.0 s -> 5.0 s.
Software renderer only.

Still the old interface with the switch on: the engine tray and Zip's ring (with the sign close-ups inside it), the
relay, Loom and Chime consoles, the journal, the menus, the loud callouts ("NEW MISFIRE!", ranks), the small
"shield" tag in the attack, the satchel bar on the isle. The optional star goals are not shown.

What two blind testers made of it (runs 55 and 56, `tools/AI-PLAYTEST.md`):

- Neither mentioned cards, clutter or a button they could not find. One called the lines "speech bubbles", the
  other "ribbons".
- Both said the lines go too fast: "I only caught half a line before it moved on"; "the dialogue ribbons go by fast
  and I missed a few lines". This breaks the reading-speed rule below and is the first thing to fix.
- The play server saw no goal on screen in either run: the goal is only Zip's passing thought. Run 55's tester,
  after Mira was taken: "I did not know what get your voice back meant in practice".
- Scores 6 and 7, against 7s with the old interface. Run 55 was ended by a fault that had nothing to do with the
  interface (Zip pinned past a railing, since fixed), so the two runs do not yet say whether paint is no worse.

After P1-H2b, the same build played with paint and without (runs 57 and 58, one each, same persona):

- Paint 6, old interface 7. The paint tester said nothing about lines going too fast and retold the sentence beat
  in order; the old-interface tester said "there is a lot of text popping up at once".
- The paint tester got lost after Mira is taken and quit. The old-interface tester: "The Turn toward the goal
  button saved me". In paint that button is a tap on Zip, and nothing tells a new player so.
- The goal thought came back twice for the lost tester, then stayed away for the last eight steps while a stray
  spark's thoughts were painted. Not looked into yet.
- Measured by the worker (title to the first landing, 844x390): lines gone before their reading time 41 of 48 ->
  5 of 40 with voices, 44 of 51 -> 11 of 48 without.
- Seen in frames, not fixed: a painted line can cover a word on offer ("bloom", at 740x360 and 932x430).

Known faults: a line avoids only its speaker's face (at the skiff a townsperson's line crosses two bystanders); a
line can jump once just after it arrives; one letter top at a stroke's edge measured contrast 1.76; painted choices
carry no number hints for keyboard players. Not seen on a real GPU or a phone.

The switch becomes the default when a blind run with it on is no worse than one with it off, Desmic has seen it on
his PC and phone, and the stations no longer drop the player back into cards.

## What this must not break

- The lesson checks: every decision the player makes is still her own act and is still recorded.
- Reading speed: a line stays long enough to be read; the measure from P1-Y's first-minute list is the baseline.
- Phones: lettering in the air is drawn by the page over the canvas or in the canvas, whichever holds the frame
  time; a measure decides, not taste.
- Accessibility: the plain-subtitles setting, a larger-lettering setting, and nothing that depends on colour alone.

Sources: Rockstar's developer notes on GTA 6's HUD as reported by TechRadar Gaming and Creative Bloq; GTA 6 preview
write-ups of the fading HUD and its three minimap modes; Game Developer's pieces on diegetic interfaces and on
Firewatch; Giant Bomb's essay on why Dead Space's interface is rarely copied. Read 12 December 2026.
