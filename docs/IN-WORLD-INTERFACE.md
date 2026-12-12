# The in-world interface: living in the game

12 December 2026. Owner: Desmic. Status: direction agreed by his words below; the forms in the table are proposals
until he has seen them as real frames (task P1-H1 makes those frames first).

## Why

Desmic, 12 Dec: "what bothers me the most is HUD and text or info on screen, it is way too intrusive, also not
appealing, all things should feel as part of the game where you never leave immersion, also text cards read as card
you would see on a website and not in game, rework on that, make it so that we are living in game."

The blind testers say the same from the other side: "there's a LOT of text everywhere, signs and speech bubbles and
floating words all on top of each other" (run 50); "Lots of text popping up and disappearing, people talking over
each other" (run 51). On one frame of the skiff beat there are six things asking to be read: the objective, a speech
card, the place label, a sign's text, the floating words and a button.

Controls stay as they are in kind: the joystick is the primary way to move, and the phone held sideways (844x390) is
the default and is designed first (Desmic, 12 Dec).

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

- **P1-H1, the always-on layer in the first five minutes** (court and skiff): speech, Zip's thought and the goal,
  place names, things that offer themselves, the joystick's fade, letterforms. First as two or three treatments of
  the same two moments for Desmic to choose from, behind a switch; then the chosen one through the first five
  minutes; then a blind run.
- **P1-H2, the stations**: the engine in his chest, then the relay, the Loom, the Chime.
- **P1-H3, counts, stars, the journal and the lab's console.**
- Each stage keeps the old interface behind a switch until its blind run is no worse.

## What this must not break

- The lesson checks: every decision the player makes is still her own act and is still recorded.
- Reading speed: a line stays long enough to be read; the measure from P1-Y's first-minute list is the baseline.
- Phones: lettering in the air is drawn by the page over the canvas or in the canvas, whichever holds the frame
  time; a measure decides, not taste.
- Accessibility: the plain-subtitles setting, a larger-lettering setting, and nothing that depends on colour alone.

Sources: Rockstar's developer notes on GTA 6's HUD as reported by TechRadar Gaming and Creative Bloq; GTA 6 preview
write-ups of the fading HUD and its three minimap modes; Game Developer's pieces on diegetic interfaces and on
Firewatch; Giant Bomb's essay on why Dead Space's interface is rarely copied. Read 12 December 2026.
