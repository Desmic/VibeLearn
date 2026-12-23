# The morning's clock

23 December 2026. Decided by the supervisor (Claude) for CT1, JN1, MI1, PL1, WK1, SP1 and the packages after them.
**It is timing data and can be changed. Nothing in it is Desmic's rule, and nothing in it tells a writer what to write.**
It came from a study by ten agents (the code as it stood, the documents, the packages' asks; three designs worked
apart; two judges; one decision; a refuter): `_scratch_review/sup/morning-clock.json`. Every time on this page is a sum
from one scripted run of Mira's scene and CT1's hand-written mornings. **Nobody has played it.**

**One rule on this page is Desmic's (23 December, about 14:35), and it wins over the rest: nobody loses Mira by sitting
still.** His words: "We cannot proceed without the player's input." "Without clear input, how can they lose Mira?" An
idle player gets a world that reacts, and it is funny: "some NPCs coming into the picture and saying stuff, and Zip
reacting to its own idle nature". So the Warden comes only in the middle of something the player himself is making
under her last line. The two ways he came to a player who did nothing (she started the word herself; 5:30 whatever was
happening) are struck out below. The whole of it: `docs/DECISIONS-20261210.md`, the entries of 23 December.

"The morning" is the play from the film's hand-over until the Warden comes. Paths are under
`experiments/bellweather-arcade`.

## Why it had to be settled

- CT1 found there was almost no room for the town: Mira set out seconds after the first making, and once her page was
  caught the first letter past 90 s brought the Warden, so answering somebody was what ended the morning.
- The study found three faults in the code as it stood. Anything made between the catch and 90 s that still stood brought
  the Warden on the first frame past 90 s with nobody typing (`thingsAt` in `src/first-run.ts`). A player who did nothing
  got a page nobody could catch at 1:40 and then nothing until 4:30. Mira's scene, in MI1's copy, could wait for ever in
  two places (the chase; patience that stopped while any letters stood on the line).
- Four clocks ran apart (`playT` in the run, `freeT` in the play, Mira's own, the town chooser's `now`). There is one now.

## The order

1. **His own time.** The power is the player's and the town answers what is made. Nothing made here can bring the
   Warden or loosen Mira's page.
2. **Mira.** She leaves the rail when the play lets her in. The Warden is held for the whole of her part, the chase of
   her page included.
3. **The Warden comes on her last unfinished line,** in the middle of the player's next making.

For most players that is about three minutes of play. It is never before about 1:45. Nothing ends the morning but the
player: her last line waits for him as long as he likes (Desmic, 23 Dec).

## The numbers

In `src/worlds/first-words-run.ts`, in place of `come` (after SP1: `first-words-run-morning.ts`):

```ts
/** the morning's clock: s of play (playT) from the film's hand-over. His own time, then Mira, then the Warden */
morning: {
  /** Mira leaves the rail: the player says her name; or after `lull` s in which nothing stirred, once he stands
   *  still, never before `lullFrom` s; or from `after` s, `breath` s after the last making; or at `latest` s whatever
   *  is happening. Until the town's wants are wired (CT1): after 50, latest 75 */
  mira: { lull: 30, lullFrom: 45, after: 84, breath: 3, latest: 110 },
  /** in the middle of something: so long after a row of pieces, an ask or an answer */
  amid: 12,
  /** letters left untouched so long are not somebody typing */
  stale: 8,
  /** her page in the wind: the nearest thing has it `idle` s after the last try, or after `most` s */
  chase: { idle: 20, most: 45 },
  /** her last line waits: `rest` s after the page is given; until the player has had `own` s with the power and
   *  `acts` makings or acts of his own while she did not have the floor; and while a want is live (answered at least
   *  once, or asked less than `want` s ago) */
  own: 45, acts: 4, rest: 20, want: 30,
},
/** he comes on her last line, and only in the middle of the player's own making: at the `typed`th letter of a new
 *  sentence, or `half` s into a thing's growing. From `free` s only her own scene keeps that line back. Nothing brings
 *  him to a player who does nothing (Desmic, 23 Dec): `silence`, `near`, `into` and `last` are gone */
come: { typed: 3, half: .3, free: 240 },
```

## The rules in words

**What "stirred" means.** A making, an act (bigger, many, smaller, ride), a letter changing on the line, any use of the
wheel, a picture gathered, a townsperson's turn, an ask. Mira's own makings are never the player's: they do not count
toward anything here and are not handed to the town's chooser.

**Mira leaves the rail** at the first of these: the player says her name; `lull` s with nothing stirring while he
stands still, and `playT` past `lullFrom`; `playT` past `after` and `breath` s since the last making; `playT` past
`latest`. The lull and the breath wait while the first making's shot is on, letters are changing, the wheel is open, or
a row, an ask or an answer was less than `amid` s ago. Nothing holds her past `latest`.

**Her part,** as MI1 wrote it: her line hangs beside him, the word game, the wind takes her page, the chase, the page
read, the quiet, the page given. What the clock adds:

- Before her line hangs she waits up to 4 s for a townsperson's last line to finish, and no new spoken reply starts
  once she is within about 3 m of him.
- Letters count as typing only if the text changed within `stale` s. The wheel must be shut for her line to hang.
- The page is hers to keep from the start of the run until the wind takes it, so the play's own release (60 or 100 s)
  cannot loose it first.
- The chase ends: `chase.idle` s after the player's last try (a making, or a letter changing), or after `chase.most` s
  in all, the nearest thing that fits a catch rule takes the page, reach ignored; if none fits, the nearest thing
  standing; if nothing stands, it comes down into her hands.
- The player can turn her down: more than 5.5 m from her for 10 s and she stops following. The word game then goes
  straight to the wind; after the catch she comes to him once, and if he is still away she skips the reading and the quiet.
- While she has the floor the town asks nothing new and answers with gestures only. A reply that can be heard only
  once, or in which somebody keeps a gift, is not spent then: it waits.
- "Has the floor" is from her line hanging to the wind, and from the catch to the page given. The chase is the player's.

**Her last line hangs** when the page has been given, `rest` s have passed since, the player has had `own` s and
`acts` makings or acts of his own outside her floor, no want is live, the wheel is shut and no row, ask or answer was
less than `amid` s ago. A player who has made nothing at all passes at once, with no rest either. From `come.free` s none of these holds it.
When it first hangs, any want still open is let go.

**The Warden comes** once her last line is fully written, at the first of these:

- (a) the `typed`th letter on a line that has been empty at some moment since. Letters already standing do not call him.
- (b) `half` s into the growing of a making begun since: one from the wheel, or one whose line was empty at some moment
  since. A word that arrives whole (a tap on the fan, the microphone) goes this way: the thing stops half grown.
  The sentence the player was already in when her line finished lands whole.
- Nothing else (Desmic, 23 Dec). A player who does nothing is never brought the Warden: her line hangs and waits, however
  long. What the town, Mira and Zip do in that time is the idle morning's (task IM1, its own data), and none of it takes
  a step of the story for the player. Composing is never timed.

**The first word.** If the player has done nothing of his own yet when her last line hangs, (a) and (b) do not call the
Warden: the word lands whole, her line comes down, and it hangs again when `own` and `acts` are met. "Done" is the
first accepted line, act or making that is his.

**The cut.** `come()` first tells Mira's scene to let go, handing it the letters on the line. Her line, with his half
word on its end in his colour, turns white and stays for the scene's first 1.4 s, then goes at the cut. A thing still
growing freezes white where it stands for the same 1.4 s; only then are things settled aside. The half word is carried
through to the drain. It is always the player's own.

**If Mira cannot come** (her model is not ready at `mira.latest`): that is latched, and she does not come this
morning. The play looses the page by its own clock, the same chase limits apply (they live in the clock, not in her
scene), and "the page is given" means it was caught. Since 23 Dec nothing brings the Warden without the player's own
making under her last line, so a morning without her cannot end: the run keeps asking for her model and she comes when
it is ready; a model that cannot be loaded at all is a failed load and is shown as one.

**One order of voices,** set by the run: Zip's own line, Mira, the town's reply to what was just made, anything
unasked. A remark of Zip's that falls while Mira has the floor is dropped, not saved up.

## Four players, as sums

| | His own time | Mira sets out | Her last line | The Warden |
|---|---|---|---|---|
| Says a lot (CT1's talker) | two wants met and a gift kept by 1:37 | about 1:49 | about 3:25 | about 3:30, three letters into a word |
| Six plain things | one want asked, perhaps answered | about 1:24, in a pause | about 3:10 to 3:30 | a few seconds later |
| Does nothing | the baker from 0:09, the child from 0:26 | about 0:56 (30 s after the child's ask), 1:24 at the latest | about 2:45 to 3:00 | never: her line waits, and the town and Zip fill the time (the idle morning, IM1) |
| Never stops typing | about 1:50 of it | 1:50 | about 3:25 to 3:40 | the next thing begun stops half grown |

The shortest morning there can be belongs to somebody who makes a thing and calls her name in the first five seconds:
about 1:45 to 1:55.

## Who does what

- **MI1** owns the clock: a new file with no scene in it, `src/run/morning-clock.ts`, that takes plain facts each frame
  and answers whether Mira may go, whether her last line may hang, whether the page is to be brought, and whether he
  comes and why. It is run as a table with the four players above before it is wired (`tools/probes/`). MI1 also makes
  the changes to her scene listed under "Her part", "The first word" and "The cut", and keeps the wiring in its build
  copy current. In Mira's data `made`, `after` and `alone` go: the run says when.
- **SP1** changes nothing a player meets and so does not wire this. After the split, `src/run/morning.ts` (the moved
  code, MI1's) calls the clock; `thingsAt` goes; `pageMayLoose` is Mira's keeping of the page; `wardenMayCome` is asked
  only below `last`.
- **The play** needs: an act that gives the loose page to the nearest thing and plays the catch, with a path for when
  nothing stands; `caught()` able to run without a catcher; `settle()` leaving a thing that is still growing white in
  place until the scene's first cut; the time of the last row (`rowAt`); a mark on Mira's own makings. After the split
  the page's part is MI1's (`play-page.ts`) and the settling is AF1's (`play-loss.ts`). Until then MI1 carries them in
  its copy.
- **CT1** gives the clock when a want was asked, when it was last answered and whether one is live, uses the chooser's
  own hush, does not spend once-only or gift replies under hush, and lets an ask nobody answers go after about 40 s of
  time in which the town could speak. Its numbers decide when wants open; the clock only keeps Mira and the Warden off them.
- **JN1** reports the time of a row. A pair is one more making. A joined row given as the answer to Mira's line stays as
  the player made it (her "smaller" and "many" are skipped).
- **WK1** changes nothing: a new word is a making like any other.
- **LW1** is not in the morning. The ride stays after the seal and before the Gate.
- **IM1** (the idle morning, briefed 23 Dec after Desmic's word) owns what the town, Mira and Zip do while the player
  does nothing. It reads the clock's facts and never takes a step of the story.

Order of landing: the clock and its table; the play's pieces; Mira's scene and the run's wiring with `after` 50 and
`latest` 75; then CT1's town, and the numbers go to 84 and 110.

## Not settled, and what to change first

- After the first blind play change these first, one at a time: `after` (84) if the first stretch runs dry; `lull` (30)
  if quiet players feel hurried; `own` (45) and `acts` (4) if the loss comes too soon after Mira; `typed` (3) is a guess.
- The 36 s or so of page returned, read, quiet and given is the longest stretch with little for a maker to do, just
  before the climax. It should be cut against footage, not by the clock.
- The far pale figure appears at 50 s and now stands there for about two minutes. Showing him first as the wind takes
  the page may be better; nobody has checked whether any view faces him then.
- The cut has not been seen: whether the lens has her line or the half-grown thing in view during those 1.4 s, and how a
  thing frozen .3 s into its growth looks. On a phone the tapped word is the usual case, so that picture comes first.
- The page taken by the nearest thing may look like the game playing for the player. The path where nothing stands and
  it comes down into her hands is new and undesigned.
- Whether Mira's own small things catch the page unaided.
- Somebody who has put the phone down is treated like somebody watching. Only the pause card and a hidden tab stop the clock.
- Nearly everyone meets the Warden at about three minutes. What a player does changes the order and content of the
  morning more than its length, and a second playing will know the moment.
- How her opening of the say line behaves with a phone keyboard at 844x390, where it could cover her face.
- `tools/wholerun.mjs`, `tools/probes/fx1-wholerun23.mjs` and `tools/probes/mi1-logic.mjs` expect the old times.
