# Task AV10: pictures from a game, judged and directed

You are an art director and a game director on a Game of the Year jury. In this folder are 27 stills from a 3D game
that runs in a browser. Everything you may use is in this folder. Open nothing outside it.

**The bar.** A game people cannot tell from a top game: the feel of Zelda: Breath of the Wild, the beauty of Arcane,
players of 18 and over. Judge against that bar, never against "good for a browser game".

**What is ours to change.** The camera (where it stands, its lens, what it looks at), light, colour, where figures and
things stand, their size and pose, timing, and what is in the frame. In this game everything on screen is drawn in the
world as paint and light: spoken words are painted in the air beside who says them. So do NOT propose panels, name
tags, labels, buttons, outlines round characters, captions, tutorial boxes, arrows, maps or meters. If a picture has a
need, name the need and meet it with the means above.

Be frugal: look at each still once, write as you go, one pass. These are stills: say nothing about motion or sound.
Write your whole answer into `report.md` in this folder, in plain markdown, citing file names.

## The files

Names ending `-19` or holding `-19-` are 1920x1080 (a desktop). Names with `-84` are 844x390 (a phone held sideways).
The main figure, the one the player moves, is the pale, patterned one with the orange scarf.

| Files | What the moment is |
|---|---|
| `ask-19-a`, `ask-19-b`, `ask-84-a`, `ask-84-b` | The first minute. A child asks the main figure for something (a). Then the player's line waits for words, with three words on offer under it (b). |
| `verdict-19-a`, `verdict-19-b`, `verdict-84-a`, `verdict-84-b` | The player said "dragon" and a dragon was made. The child who asked now answers what was made with one line. |
| `scary-19-a`, `scary-19-b`, `scary-84-a`, `scary-84-b` | The same moment after the player said "scary dragon" instead. |
| `after-19` | A few seconds later: a sign shows the key that opens the line again. |
| `touch-84-a`, `touch-84-b` | A phone, a little later: the line is open again and the game's usual words on offer are up. In (b) the player has typed. |
| `stone-19-a`, `stone-19-b`, `stone-84-a` | Late in the game: he has stepped off a boat onto a small stone in still water. |
| `stoneleap-19` | He leaps on that stone. |
| `tall-19` | A scene: the tall hooded one has come. |
| `rail-19` | He stands on a railing at the edge of the town. |
| `far-19-a`, `far-19-b` | The main figure seen from further off: on foot (a), riding something he made (b). |
| `ring-19`, `ring-84` | A contest of words at a ring: words on offer stand in the air near the ring. |
| `bridge-a`, `bridge-b` | He has said "bridge" at a gap and a bridge lies over it (960x540). |

## 1. Defects, still by still

For every still: what is wrong in it against the bar. One line each: the file, where in the frame, what it is, and how
bad (1 = a player sees it at once, 2 = a player would notice, 3 = polish). Things to look for: figures or words that
overlap or hide each other, words that cannot be read, a main figure or the subject of the moment that does not read
at once, shapes cut by the frame's edge in an ugly way, something that looks broken (through a wall, floating, a hard
edge in water or sky, a wrong shadow, flat or muddy light, a face that looks wrong), clutter, and anything that looks
cheap. If a still has nothing wrong, say so in one line. Do not pad.

## 2. Direct these pictures

For each of these, say what the picture should be instead, so exactly that somebody who cannot see could build it:
where the lens stands relative to the figures (in front, behind a shoulder, low, high; near or far), how large each
subject stands as a share of the frame's height, where each sits in the frame (by thirds), who faces the lens, what
must not overlap what, what to do with the people behind, and anything about light or colour that the moment needs.
Give it once for 1920x1080 and say what changes at 844x390.

- **A. The child's answer** (`verdict-*`, `scary-*`). The moment is for two things: the player sees what his word
  made, and sees the child's face as the child judges it. We think the dragon is too small at 1920x1080 and that in
  `scary-19` the child stands half behind the main figure. The dragon can be flown anywhere, the child and the main
  figure can stand a step differently, the lens can go anywhere.
- **B. Words on offer on a phone** (`touch-84-a`, `touch-84-b`, and for comparison `ask-84-b`). The line where the
  player's words appear must stay free to tap and to read. Where should the words on offer stand at this size
  relative to the main figure and the line, how many of them, how large (share of the frame's height)?
- **C. On the stone** (`stone-*`). What should this picture be? The boat he came on is the large shape low on the
  right.
- **D. The main figure from further off** (`far-19-a`, and any other still where he is small). Does he read at once?
  What about him helps or hurts at this size (silhouette, value against the ground, the fine pattern on his body, the
  scarf)? What would make him read from this far without changing how he looks close up?
- **E. Words at the ring** (`ring-19`, `ring-84`). Can each word be read, is it clear which are on offer and which
  matter most, does anything lie on a face or a figure?

## 2b. The design language

The people who build this game work from code and numbers and cannot see it. Write them the visual language you find
in these stills, so that new work matches the best of what is here:

- What is this game's look made of? Name it in terms a builder can hold to: shapes and silhouettes, how edges and
  lines are drawn, the palette (give the main colours as hex values with the job each one does), how light and shadow
  are used, how the painted words in the air are lettered and coloured, how much detail sits on a figure against how
  much on the ground and sky.
- Which three stills show that language at its best, and what exactly makes them work?
- Where is it broken or inconsistent (a thing that looks as if it came from another game, a colour outside the
  palette, lettering in two styles, a surface too plain or too busy beside its neighbours)? File, place in the frame.
- Then a short guide: eight to ten statements a builder can check a new picture against, each with a number where a
  number is possible (share of the frame's height, hex colour, contrast between a figure and what is behind it,
  how many words on screen at once).

## 3. The ten changes that would do most

Across everything you saw: the ten changes that would bring these pictures closest to the bar, most valuable first.
Each concrete and buildable with the means named at the top, with the stills that show the need.

## 4. What you could not judge

Say plainly what stills cannot tell you here, and anything you were unsure of.
