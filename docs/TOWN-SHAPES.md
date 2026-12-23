# The town's six shapes

23 December 2026, task TN1. For anyone who makes a thing that stands in Bellweather. A sensibility for makers, not a
fence: if a thing is lovelier another way, make it that way and say so here.

![Painting 34 beside the six shapes](../experiments/bellweather-arcade/quality/tn1/town-shapes.jpg)

Each pair is a crop of [Painting 34](FLIGHT-SCHOOL-AND-THE-THIEF.md#34--the-flight-school) (left), which Desmic agreed to on
18 December, and a simple built model (right). The figure is 1.7 m tall. The models show the shape; their light is
Blender's, not the game's. Nothing on this sheet stands in the game yet.

## One hand

**Take a sheet, fold it once, let one side curl, and let one end run out to a point.** That is every roof, wall, leg
and lip in the painting. Up close it is a crease with light on one side and shade on the other. From far off it is a
sail.

What makes it this town and nobody else's:

- **The points go with the wind.** They rise and run out toward the water, each at its own angle. Beside the
  court's lake that is to the right.
- **Things lean.** A leg stands on a broad foot and leans into its work. The crease climbs across it, from one corner of
  the foot to the other shoulder, so no side is a plain slab.
- **No two folds alike.** Steps, posts and spans are uneven. This is what keeps folded stone apart from the Warden.
- **An opening is what the fold leaves open.** It is where the sheet lifts, so its two sides differ.
- **Smooth along the fold, sharp only at it.** Few creases, long and sure. Many small facets look like a cut gem or
  an unfinished model.
- **Pale stone stands, red shelters, gold is lit.** Cream on the side to the sun, violet-blue in the shade, coral where the
  ground throws light back up. A thin pale line runs along the worn edge.

## The two older guides, settled

The world page (10 December) says the town speaks in curves. The painting's page (17 December) says a triangle with
one curling side. The painting is what was agreed, so the fold is the base. The curves are not thrown away; they
go where they belong.

| | Stays | Goes |
|---|---|---|
| The one form | The curl, as **one side** of a fold | Curves all round: bowls, tubes, domes, soft mushroom roofs |
| Uprights | A foot broader than what it carries | The bell's flare turned round and equal on every side |
| Long edges | An end worth looking at: it lifts, thins and comes to a point | A band that curls at both ends alike |
| Openings | Taller than they are wide where people walk through, and generous | Round arches in a row, ovals as a habit |
| The Warden | Circle, square, straight line, equal steps are his | nothing changes |

**Where a curve is still at home:** in what moves or rings. Bells, cloth, water, smoke, kites on the wind, paths of light,
hair, plants, spoken words. A round hole is right where something round lives in it: an eye, a bell, a swift's
nest. Curves beside folds make both look better, so give a folded roof a bell or a creeper.

## The six

**Gateway.** Two folded sheets lean together. Each is a wall that turns into a roof in one fold: pale while it stands, red from
the turn on. The taller one goes over the other, the way through is the wide opening between them, and the bells hang in the
front fold, so you hear the gate before you are through it. *The painting has no gateway standing alone. This is a reading of the
workshop's open front and the red halls.*

**Wall end.** A wall never just stops. Its last length folds, turns back over itself and lifts out over the drop,
which makes a ledge for planting and a perch for a bird.

**Roof.** Long and low, wider than the house is tall. An ordinary house has two sails of unequal length, each pushed sideways
from the one below, and the longest reaches far past the rest to its point. Three sails are only for the three halls. The lit rooms show in the
gap between them.

**Rail.** The hand's edge is one flat fold that leaves its last post, lifts and comes to a point. The posts are leaning
blades at uneven steps, thin enough to see the water between them. The deck under it ends in a fold as well.

**Planter.** A folded boat for earth: one lip low where people sit or reach, the other run out to a point. The planting
is loose and crimson and comes over the edge, so the stone never reads as a trough.

**Lamp.** A leaning blade that bends over and holds out a folded paper wing with the light inside the fold. *The painting has no
lamp. This is a reading of the lit wings that hang in the workshop.*

**In flat black** (the row at the foot of the sheet) you should still know the town by three things: a lean, a broad foot and one long point.
If a shape needs its colour to belong, its fold is too timid.

## Each place in its own way

One hand does not mean one repeated part. Some ways to vary it, all open:

| Place | Its way of folding |
|---|---|
| The court | Red over pale: two sheets, one over the other. The most open and the most welcoming |
| The flight school | Three and more sails, long points, glass between. The boldest line in the sky |
| The terraces and houses | Pale shells, lower and closer, one fold over a warm window |
| The quiet islands | Wider, slower folds, some never finished, with plants grown into the crease |
| The Gate's isle | Folds that open like pages, since the Gate reads |
| The workshop | The same roof in dark timber and patched cloth, everything mended |

## Smaller things

Asked for by the maker of the quiet islands (24 December). Words only: nothing has been drawn for these yet.

- **A worn place** is shallow and wide, where a hand or a sitter really goes. The crease softens there, the stone goes a shade paler and
  warmer, and the pale edge line broadens and fades out instead of stopping.
- **An end never finished** is a thick, blunt cut that shows the sheet's thickness, uneven, in the shade colour, with a few long
  strokes across it. It has no point yet.
- **Planting along a crease** is a drift: thickest where earth would gather, thinning to single leaves at both ends.
- **Where the Warden has touched a fold** the section is the same but ironed: the curl gone flat, the lean stood upright, the steps
  made equal, the colour drained. One should still see whose fold it was.

## For makers

- `experiments/bellweather-arcade/authoring/props/town/town_lib.py` has the two parts all six are built from: `sail` (three lines: an edge,
  the crease, the other edge) and `limb` (the fold standing up). `build_shapes.py` has the six in about a hundred lines.
- Paint is smooth and painted, as Desmic asked ("Painted and smooth like arcane."): broad strokes that lie along the
  fold. No dots or hatching. Pale stone is never chalk: peach where the sun falls, lilac and blue in the shade, facet by facet, with a
  few clear patches of coral. The painting is still bolder than the models on the sheet. Aim for the painting.
- A quick test before you texture: the silhouette at 64 pixels tall, in black, beside the row on the sheet.
