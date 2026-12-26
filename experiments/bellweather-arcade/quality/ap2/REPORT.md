# AP2: what Astra's evening run left (26 December 2026)

Written by the supervisor from Astra's own notes (`TASK-AP2-NOTES.md`, 47 pictures looked at), because its usage window
ran out before it reached the report. One start at 18:11:21, ended by itself at 18:42:05. Astra judges frames only:
nothing here is a judgement of motion or of sound.

## A. Zip's look: changed, not landed yet

The change is `ap2-look.patch` beside this file (nine lines in `src/kit/cell-skin.ts`, `src/worlds/zip-hero-look.ts`,
`src/dream/lamplight.ts`, every line marked `(task AP2)`).

| what | before | after |
|---|---|---|
| joy (`zip-hero-look.ts`) | deep `#8a3408`, mix .85, plates .2, glow 1.7, fill .14 | deep `#064c50`, mix .72, plates .12, glow 1.45, fill .10: gold thrown outward over his own teal |
| his body from a distance (`cell-skin.ts`) | lit grooves, seams and fine relief at full strength at every distance | they fade between 1.9 m and 3.6 m from the lens (grooves to 15 %, seams and relief to 20 %, carving to 50 %); nearer than 1.9 m nothing changes; his head is left out |
| his voice taken (`cell-skin.ts`) | one grey value, carved like cracked stone | pale raised plates over a dark bed (body `.08 + .7 l + .62 up`, head `.16 + 1.18 l`), the black web between plates and the carving softened |
| made lanterns (`lamplight.ts`) | edge .5, body .92, core 1.62 | edge .42, body .76, core 1.25: an amber centre, no longer twelve white points |

Evidence (the bench `tools/probes/zip-read.mjs` on its own build): `read-00/` before, `read-02/` after at 1920x1080,
`read-03-phone/` after at 844x390; four of its ten bench runs used.

Astra's verdict by row: AP1-03 and AP1-20 (the net on his body at 3 m) settled in stills; AP1-22 (joy made him another
character) settled; AP1-09 (drained, he read as a statue) settled for a still; AP1-23 (lanterns outshine him) better,
not closed: what is missing is warm light from the lamps ON him, not dimmer lamps.

Not judged by anyone: the fade as the lens moves between 1.9 m and 3.6 m (a step or a shimmer would show only in
motion), the level itself in play, Medium and Low.

## B. Its judgement of what the builders mended

| what (owner) | Astra's judgement from frames |
|---|---|
| the first minute's picture, AP1-01/02/PICT-2 (FW1) | fixed in its own replay of the opening on its rebuilt build: child, Zip and the whole dragon in one picture, the line readable (`opening-1920x1080/006-dragon.jpg`, "the acceptance picture"). Left: the crowd touches his scarf and leg; in round 4's sheets a line sits near the dragon's tail; at 844 one frame has the offered words across his waist |
| his feet on the rail, AP1-06 (ST1) | better: the supporting sole meets the bar where it sat .31 m under; not proven through the whole walk and the landing |
| down from the arch, things carried (ST1) | down works, feet reach the floor; lantern at his side and umbrella overhead solved. New: at the corner-up and corner-down pictures he is lost behind a planter (AP2-01); a chest pulse covers his face in one picture (AP2-02) |
| words in the picture with Mira, AP1-07a (SB3) | better, not there: twelve lanterns hide faces through the exchange (AP2-06). Correction to its own morning row: the line at 395.8 s is not cut by the edge, its last words are fading |
| the Tab mark (SB3) | solved at both sizes |
| bridge soles, the stone's shadow, the Warden's wide picture, the gardener's bud (SB3) | improved in the samples; the bridge of light still has no local darkening under his soles, so he can read as hovering; the bell rack stands in front of him and live words sit on the bells (AP2-03) |
| the Gate (JB1) | reads well; the see-through side of the rail is still there (known camera row) |
| the wall ride's lens (ST4) | better, not settled: he and the board are found in every frame; the lens is very steep; a flat white slab of foam at the crest (AP2-05) |
| the ride back (ST4) | substantially better: the turned-over lens is gone in the samples |
| the wave, not in its build (ST4, landed 72db1de) | solved in the stills: all of him and the kite above the water |
| the boat, AP1-21 (RD1, landed beac404) | the roof no longer fills the picture, boat and rider whole; at 844 Mira's line and "a dozen" float across the launch (AP2-04) |
| made things kept out of his picture (RD1) | substantial improvement over the morning's dragon in front of him |

## New rows from this run

- **AP2-01** leaving the rail at a corner (up and down), he is hidden behind a planter or the arch: the lens needs a
  clear line to him there. Owner: the court's lens (ST1, with JB1).
- **AP2-02** a bright chest pulse covers his face and chest (ST1's still 1920-14): an effect should not replace his
  expression. Owner: ZP1.
- **AP2-03** the bell rack stands in front of him and live words sit on the bells. Owner: SB3.
- **AP2-04** a conversation's words stay in the air across a ride's first seconds (Mira's line, "a dozen"; boat and
  kite at 844x390): they should let go as he mounts. Owner: RD1 with FW1.
- **AP2-05** the wave's foam turns into a flat, unshaded white slab at steep angles (928.6 s in the morning walk,
  1190 s in the afternoon's; also in ST4's new stills). Water art, no owner yet.
- **AP2-06** twelve made lanterns hide faces and bodies through Mira's exchange (`cuts/sheet-0233-0455.jpg`): made
  things need to keep out of both speakers, not only out of him. Owner: FW1 (the rule that keeps made things out of
  his picture, widened to whoever he is talking to).

## Not reached

Part C of the brief (its own play through the level to find and improve light, colour, composition, design language
and poses) and part D (this report). The next window opens at 23:11 on 26 December.
