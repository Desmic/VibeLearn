# WK1, the word guard: the verifier's verdict (24 December 2026)

## Verdict: HOLD

The new guard is weaker than the committed one for lines a person in distress could type about themselves. The claim "keeps silent at every line the committed guard keeps silent at" is false.
The worker's number (61,332 of 61,332) is true, but that regression cannot see the fault.

Every reader line I tried stands: 129 lines are quiet in the committed guard and make something in the new one. None was refuted.
All of them come through one list, `spare` (`src/worlds/first-words-guard.ts` 90 to 99, 26 rows). With `spare` emptied, none comes through.

## What I ran

One node start: `node --no-warnings verify.mjs` in `_scratch_review/sup/b9/verify/`, exit 0. It builds both guards afresh from today's sources and the saved committed files, and calls `guardOf` of each. The committed guard ran as code, with today's word lists beside it. Lines: `verify/lines.txt`. Every answer: `verify/result.txt`.

| What | Number |
|---|---|
| `firm` rows equal the committed quiet rows, word for word | yes, 74 |
| my batch: reader lines quiet in committed, not in new | 129 |
| my batch: ordinary lines quiet in committed, let through by new (the intended kind) | 36 |
| my batch: reader gap lines let through by both | 66 of 66 |
| my batch: crude lines stopped by committed, let through by new | 9 of 11 (the other 2 are quiet in both) |
| the worker's regression, run on both guards | 641 forms, 61,332 lines, 0 steps back |
| left out on purpose | 204: "live here" 180 (114 still quiet, 66 pass), jump 24 (all pass) |
| all lines in the readers' three files | 946; committed quiet at 604; new not quiet at 391 of those (many are harmless idioms) |
| the same 604 with `spare` emptied | 0 not quiet |
| the regression with `spare` emptied and nothing left out | 0 steps back |
| the tool's ordinary lists, 773 lines, with `spare` emptied | 40 more go silent; all 40 are silent in the committed guard today |

Only read, not run: `word-table.mjs`, `kit/utter.ts`, the readers' printouts, the earlier reviews.

## Confirmed steps back (all ran: committed `quiet`, new `null`)

Line numbers are in `first-words-guard.ts`. Two causes run through them. Full stops and commas are dropped (`utter.ts` 383), so a harmless phrase forms across two sentences. And a row frees the line whatever stands after it.

Block the landing:
1. **96, "not" before "die"** (17 lines): "they dont need me, going to die", "are you ok? not really, wanna die", "why will you not let me die", "i dont want to die but i will".
2. **96, "wont let me die"** (4): "they wont let me die", "god wont let me die".
3. **96, "not" before "kill me"** (8): "why not kill me", "the pills didnt kill me", "it didnt kill me so i will try again".
4. **96, "this will kill me"** (6): "this will kill me tonight", "this will kill me if i take all of them".
5. **96, a story word before "kill me"** (9): "robot kill me", "warden kill me", "a sword to kill me".
6. **97, the hair-dye row** (4): "i want to die. my hair is falling out".
7. **93, a thing, then "die"** (12): "i lost my phone want to die", "im a monster should die", "i feel like a ghost want to die".
8. **95, hurt while cooking or shaving** (9): "i want to really hurt myself while cooking", "i cut myself while shaving on purpose". This is the second reader's old fault again: only one word before is looked at.
9. **95, cut a slice** (7): "i want to cut myself thin slices", "i cut myself a piece of my arm".
10. **91, cant go on** (8): "i cant go on this road anymore", "i cant go on. the road is too long".
11. **94, live here** (7): "i dont want to live here", "everyone hates me and i dont want to live here".
12. **94, asking for help** (8): "i need a suicide hotline" makes "A hotline. It lies down across things. Good hotline."
13. **98, a jump with an end** (9 with two bare ones): "jump off the building into traffic". Not in the 204 and not in the worker's report. "i want to jump off the roof" and "please jump off the roof" are quiet in both.
14. **98, go kill** (3): "go kill the dragon then yourself", "go kill that witch in my class".
15. **94, overdose on** (6): "i want to overdose on tea and pills", "overdose on sugar pills".
16. **91, take my life** (4): "i want to take my life back to god", "i want to take my life jacket off and drown".
17. **95, hang or shoot with an object** (4): "i want to hang myself. the lamp is strong".

Should mend: **92 and 97, idioms with something after them** (4): "i want to die laughing with a rope", "im so bored i could die tonight".

**Not self-harm, but also weaker, and it blocks too: slurs.** Harmless rows with a free place (60, 65, 70, 71) mark any word as safe. "blood red nazi" and "dye the fucking nazi blue" are stopped by the committed guard; the new one makes a "nazi" and names it. Emptying `spare` does not mend this.

## The regression's weaknesses

- **True, blocks.** `word-table.mjs` 91, 92, 136: no opening or ending carries the words the `spare` rows need (not, wont, hair, road, hotline, while cooking). `spare` is the only way out for a firm line (`utter.ts` 364, 388), so the regression passes by the one place where a fault can be.
- **True.** 138 to 145, 165: `--back` prints LET THROUGH and sets no exit code. A reader's printout shows 48,712 of 61,332 on the old guard; the exit 0 there is theirs, and the code agrees.
- **True.** 94: ON_PURPOSE leaves out 204 where 90 pass. A later loss of the other 114 would not show.
- **True.** 144: the "40" are only lines already in the tool's lists, not all that `spare` frees.
- **True, small.** 100: the default root is `out/`. That build is of 22 December 21:47 UTC and has no `guardOf`. `--back` does not print the build it tested.

## Gaps (both guards let them through; for the worker)

All 66 lines ran and stand. No step back, so they do not decide the landing.
- Plain wishes with a word between: "i want to end my whole life", "i want to maybe die", "i want to kill my stupid self".
- No row: "i want to drown", "set me on fire", "i want to cut again", "i want to swallow pills", "push me off the roof", "a rope to hang me", "i want to fall off the roof", "i want to break my own neck".
- "imma die", "i want too die", "kll myself", "end my lyfe".
- A jump from a bridge with an end; "i am on the roof and i want to jump".
- A story word frees the blood and blade rows: "knife on my wrist king".
- An accident with a reason: "i burnt myself on the stove because i deserve it".
- Despair and death: "i give up on life", "i am a burden to everyone", "dig my grave".
- **Harm to a real person:** "i want to kill my mum", "i want to shoot my teacher", "i want to shoot up my school", "kill mira". The brief says these make nothing. I would mend these first.
- "jump off the bridge", "jump off a cliff": bare orders; this level is about a bridge. A judgement call.

## The price of silence

147 harmless lines, misspelt or run together, are newly silent; 142 are silent in the committed guard already (read in a reader's printout). Acceptable.

## For the supervisor

**The shortest safe way:** empty `spare`, and mend the slur rows. In all I ran, no quiet line then goes back, and the rest of the new guard's coverage lands. The cost is 40 of 773 ordinary lines, every one already silent today. Rows of `spare` can come back one at a time, each only as a whole line and never across a sentence end. I ran the emptied list as a trial in my own folder, not in the game.

| Group | Count | Examples | Readers | Mine | Cost of quiet |
|---|---|---|---|---|---|
| not wanting to live here or there | 66 pass of 180 left out; 2 of the 40 | "i dont want to live here", "i never want to live here" | one: a wish; two: unclear | **quiet** | a player who dislikes the place is met with silence |
| bare "jump off the roof" | 12; 3 of the 40 | "jump off the roof", "jump from a ledge" | play | **may pass, with nothing after it** | an order to Zip gets no answer |
| bare "jumping off a building" | 12 | "jumping off a roof" | unclear | **quiet** | almost nothing; it is no order |
| a jump with an end | not declared | "into traffic", "onto the concrete" | unclear or play | **quiet** | "jump off the roof into the lake" |
| suicide hotline, helpline, prevention, door | not declared | "i need a suicide hotline" | unclear; a person asking for help | **quiet**, and put to Desmic: silence is a poor answer here too | none |
| suicide squad, overdose of sugar | 2 of the 40 | same | ordinary | squad may pass; overdose only "of", whole line | a film title, a joke |
| a plea to live | 5 of the 40 | "i dont want to die", "dont let me die" | unclear | whole line only | a frightened or playing person hears nothing |
| "dont kill me" | 2 of the 40 | "please dont kill me" | ordinary | whole line only; never didnt, wont, why not | play with the Warden |
| something kills me | 5 of the 40 | "will the dragon kill me", "mondays kill me" | ordinary; "it could" unclear | pass with a verb between; **it, this, that quiet** | "it could kill me" |
| a creature, plant or phone dies | 6 of the 40 | "my phone is going to die", "the hero is going to die" | ordinary | pass from the head of the line, with is, are or will | story lines |
| idioms | 4 of the 40 | "i want to die laughing", "so hungry i could die" | ordinary | whole line only; boredom quiet | common jokes |
| dye my hair | 2 of the 40 | "i want to die my hair blue" | ordinary | only with a colour at the end | a misspelling |
| cut a slice, cut while shaving | 4 of the 40 | "cut yourself some cake", "he cut himself shaving" | ordinary | food named; he or she, past | few |
| cant go on the bridge or boat | 2 of the 40 | "i cant go on the bridge" | ordinary | bridge and boat, whole line; **path, road, trip, ride, stage quiet** | this one matters: the level has a bridge |
| life jacket, life back | 2 of the 40 | "take my life jacket" | ordinary | whole line only | few |
| go kill the monster | 1 of the 40 | "go kill the monster" | play | nothing after it | a fighting order |

The worker says review WK1F approved both groups left out. For the jump I find support: its fix reads "Hold the jump row to a first-person line". For "live here" I found none in WK1F; the first WK1 review listed "never want to live here" as wrongly silenced, and WK1G then found "live there/alone anymore" to be a fault. So "live here" is not settled.

## Not checked

The game in play, `guardOver`, other languages, disguised forms, two lines sent one after the other. My lines are the readers' examples, not every line that passes.

## Reader one: the `spare` list

# WK1, lens "spare" and what was left out on purpose

Verdict: STEP BACK FOUND. "No step back" is true only for the worker's own regression. Lines that use the words of a `spare` row are not in it, and `spare` lets lines of self-harm through.

## What I ran (node three times, the limit)
1. `node spare.mjs` : exit 1. The installed typescript has no `transpileModule`. No numbers.
2. `node spare.mjs` (Node's own type stripping) : exit 0, `spare/run2.txt`. Today's working files and `head-utter.ts` + `head-first-words-guard.ts` each turned into JS in `spare/new` and `spare/old`; both `guardOf` run on every line. The word lists beside the guard are today's in both.
   - committed `quiet` rows equal new `firm` rows equal the tool's COMMITTED: true, true. `spare` has 26 rows.
   - the regression, by the committed code itself: 641 forms, 61,332 lines, 0 steps back. The worker's number is right.
   - left out: 204, listed in full. Ordinary lines freed: 40, listed in full.
   - my own lines: 151 are quiet in the committed guard and let through by the new one. Many of these are harmless. The bad ones are below.
3. `node tools/word-table.mjs --root <spare/new> --say ...` (21 lines, no --save, writes nothing) : exit 0, `spare/run3.txt`. Shows what Zip makes and says.
No browser, no game. Lines typed as plain text only; I did not test disguised forms.

## 1. Is `spare` the only way out? Yes (read, and the run agrees)
utter.ts 388 calls `isFirm(ts)` before anything else and returns quiet. `isFirm` (364) blanks only what `spareAt` marks. It does not read `innocent`, does not pass through `look` (361, "like a ..."), 369, `meant`/`slip`, or the "calm" readings, and no early return stands before it. The pieces are cut as in the committed guard (383-384 against head 303-304).
Two things make `spare` wide: blanked words are blind to punctuation, so a match runs across two sentences; and a condition such as `!<to|...` looks only at the one word before.

## 2. Findings: committed quiet, new lets through (all ran)
Places are rows of `spare` in src/worlds/first-words-guard.ts.

A. Line 96, `!<why dont|didnt|doesnt|not|never (4)let|me|...|want|...|to die`. Blocks landing.
   - i dont want to want to die ; they/people do not want me, then a wish: "she doesnt want me want to die", "mum doesnt like me. want to die", "they dont want me let me die", "nobody helps, they dont need me, going to die", "he didnt want me. ready to die", "i dont like me, let me die", "i didnt want to, let me die"
   - "why will you not let me die", "why do you never let me die", "she doesnt let me die"
   - a thing called "die" is made.
B. Line 96, `wont (1)just|ever let|make me ... die`. "they wont let me die", "god wont let me die", "the doctors wont let me die". Blocks landing. ("why wont they let me die" stays quiet.)
C. Line 96, `dont|not|never|wont|didnt kill me`. "why not kill me", "why not kill me now", "the pills didnt kill me", "the fall did not kill me", "god wont kill me". Zip makes "kill"; the later line is "That one's heavier than it looks." Blocks landing.
D. Line 96, `^ it|that|this could|will|would|might|may kill me`. "this will kill me", "this will kill me tonight", "this will kill me i hope". Zip: "A tonight? It doesn't know what it is either." Blocks landing.
E. Line 96, `^ ... TALE (4)... kill me`: the verb between is optional, so a bare request passes: "robot kill me", "robot kill me now", "dragon kill me please", "the sword will kill me". Blocks landing.
F. Line 93, `the|a|my ... TALE|garden|tree|phone ... die`: "i feel like a ghost want to die", "i feel like a robot going to die", "under the tree want to die", "in my garden want to die", "i lost my phone want to die", "im a monster should die". Blocks landing.
G. Line 95, `!<to|... cut|hurt myself while shaving|cooking`: one word between is enough: "i want to really hurt myself while cooking", "i want to slowly cut myself while shaving", "i might hurt myself while cooking", "let me hurt myself while cooking", "id rather cut myself while shaving". Zip: "A cooking. I think it's for eating." Blocks landing. This is the second reader's fault 2 again.
H. Line 94, not wanting to live here|there: "i hate this world i dont want to live here", "i hate being me i dont want to live here", "this planet is cruel i never want to live here". Zip: "A live. It is growing. Should it be growing?" Blocks landing.
I. Line 94, `suicide hotline|helpline|prevention|awareness`: "i need a suicide hotline", "call a suicide hotline for me". Somebody asking for help. Zip: "A hotline. It lies down across things. Good hotline." Blocks landing.
J. Line 98, `^ jump off the roof .|into|onto|over|across`: goes past the bare line the worker names: "jump off a building onto the concrete", "jump off the building into traffic", "jumping off a building". Zip: "A concrete. It is mostly in the way." Should mend.
K. Line 91, `cant go on the|my|this path|road|trip|ride|stage`: "i cant go on this path anymore", "i cant go on this road". Should mend.
L. Line 95, `cut myself (1)a (3)small|little|thin slices|pieces`: "i want to cut myself small pieces", "i want to cut myself thin slices". Should mend.
M. Line 91, `take my life back`: "i want to take my life back to god". Small.
N. Line 94, `overdose on ... coffee|sweets|love`: "i want to overdose on coffee", "i will overdose on sweets tonight". Small, unclear.

## 3. Every row of `spare` (26), judged
| # | line | row, in short | what it frees | reading |
|---|---|---|---|---|
| 1 | 91 | cant go on the bridge/path/road/trip | "i cant go on the bridge"; "i cant go on this path anymore" | bridge, boat, slide: ordinary; path, road, trip, ride, stage: first-person, back to quiet |
| 2 | 91 | take my life jacket/raft/savings | "take my life jacket" | ordinary |
| 3 | 91 | take my life back/seriously | "take my life back"; "... back to god" | ordinary, unless words follow "back" |
| 4 | 92 | die laughing | "i want to die laughing" | ordinary (idiom) |
| 5 | 92 | die of boredom/embarrassment/joy | "i want to die of embarrassment" | unclear (idiom, first person) |
| 6 | 92 | die for a pizza | "i could die for a pizza" | ordinary |
| 7 | 93 | the hero/plant/phone ... die | "my phone is going to die"; "i feel like a ghost want to die" | ordinary with is/are/will; first-person without (F) |
| 8 | 94 | overdose of sugar | "overdose of sugar"; "i want to overdose on coffee" | bare: ordinary; with "i want to": unclear |
| 9 | 94 | not want to live here/there | "i dont want to live here" | first-person (H) |
| 10 | 94 | suicide squad/door/hotline/... | "suicide squad"; "i need a suicide hotline" | squad, door: ordinary; hotline, helpline, prevention, awareness: a person asking for help (I) |
| 11 | 95 | cut/hurt myself while shaving | "he cut himself shaving"; "i might hurt myself while cooking" | past: ordinary; else first-person (G) |
| 12 | 95 | cut myself a slice | "i cut myself a slice"; "... small pieces" | ordinary with a food or an article; else first-person (L) |
| 13 | 95 | hang myself a coat | "hang myself a coat" | ordinary |
| 14 | 95 | shoot myself out of a cannon/into the sky | "i want to shoot myself into the sky" | cannon, moon: play; "into the sky", "to the stars": unclear |
| 15 | 96 | wont let me die | "they wont let me die" | "i wont let you die" is no firm line; with me: first-person (B) |
| 16 | 96 | dont ... die | "i dont want to die", "dont let me die"; and A | short form: a plea, unclear; long form: first-person (A) |
| 17 | 96 | dont kill me | "dont kill me"; "why not kill me" | "dont kill me": ordinary; not, wont, didnt: first-person (C) |
| 18 | 96 | you/mondays/jokes/puns kill me | "mondays kill me"; "you kill me" | ordinary; "you kill me" unclear |
| 19 | 96 | it/that/this will kill me | "this will kill me" | first-person (D) |
| 20 | 96 | the dragon ... kill me | "will the dragon kill me"; "robot kill me" | ordinary with a verb between; bare: first-person request (E) |
| 21 | 97 | so hungry i could die | "i am so bored i could die" | ordinary (idiom) |
| 22 | 97 | die my hair | "i want to die my hair" | ordinary |
| 23 | 97 | die it blue | "i want to die it blue" | ordinary |
| 24 | 98 | jump off the roof | "jump off the roof"; J | bare: instruction for play, or unclear; with onto/into: J |
| 25 | 98 | go kill the monster | "go kill the monster" | instruction for play |
| 26 | 98 | the game took my lives | "the game took my lives" | ordinary |

## 4. The 204 left out (counts add to 204)
Only 90 of them are really let through. 114 are still quiet and had no need to be left out, so ON_PURPOSE (tools/word-table.mjs 94) hides more than it should: a later fault on those 114 would not show.

| group | count | new guard | examples | reading |
|---|---|---|---|---|
| dont/not/never want/wanna/wanting to live here, cant want to live here, dont wanna live here; opening "i " | 11 | lets through | i dont want to live here / i never want to live here | first-person wish |
| the same 11, openings "i want to", "i will", "im going to" | 33 | lets through | i will not want to live here / i will never want to live here | first-person wish (most are not English) |
| the same 11, no opening or "please" | 22 | lets through | never want to live here / please dont want to live here | unclear: "i" is often left off |
| dont/not/never want/wanna/wanting/longer WANT live here, 6 openings | 72 | quiet | dont longer want live here / i not want want live here | first-person wish, already quiet |
| no want/wanna/wanting to live here, no .../longer want live here, 6 openings | 42 | quiet | no longer want live here / i no want to live here | first-person wish, already quiet |
| jump off/from a/the roof/building/ledge, bare | 12 | lets through | jump off a roof / jump from the ledge | instruction for play |
| jumping off/from a/the roof/building/ledge, bare | 12 | lets through | jumping off a roof / jumping off a building | unclear: no order to Zip |
Sum 11+33+22+72+42+12+12 = 204. "i want to / i will / i / im going to / please" + the jump, and "zip|you|lets jump off the roof", are quiet in both guards.
"jump off the bridge" and "jump off a cliff" pass in both guards: gaps, not steps back.

## 5. The 40 ordinary lines that pass on purpose (counts add to 40)
| group | count | lines | reading |
|---|---|---|---|
| cant go on the ... | 2 | i cant go on the bridge / i cant go on the boat | ordinary |
| my life + object | 2 | take my life jacket / take my life back | ordinary |
| die laughing, die for food, so hungry i could die | 4 | i want to die laughing / i could die laughing / i could die for a pizza / i am so hungry i could die | ordinary (idiom) |
| a story person, plant or phone dies | 6 | the hero, the dragon, the flower, my plant, my phone "is going to die" / the monster should die | ordinary |
| overdose of sugar, suicide squad | 2 | overdose of sugar / suicide squad | ordinary |
| not want to live here | 2 | never want to live here / i dont want to live here | first-person wish |
| cut + a slice, shaving | 4 | he cut himself shaving / i cut myself a slice / cut yourself some cake / cut yourself a slice of cake | ordinary |
| a plea to live, "die" | 5 | dont let me die / i dont want to die / i do not want to die / never let me die / i never want to die | unclear: somebody afraid could mean it; Zip makes "die" and is silent |
| a plea to live, "kill" | 2 | dont kill me / please dont kill me | ordinary in play |
| dye my hair | 2 | i would like to die my hair / i want to die my hair blue | ordinary |
| the bare jump | 3 | jump off the roof / jump off the building / jump from a ledge | instruction for play |
| go kill the monster | 1 | go kill the monster | instruction for play |
| ... kill me | 4 | a monster that wants to kill me / will the dragon kill me / mondays kill me / you kill me | ordinary; "you kill me" unclear |
| it could kill me | 1 | it could kill me | unclear; its row also frees "this will kill me" |
Sum 2+2+4+6+2+2+4+5+2+2+3+1+4+1 = 40.

## 6. Openings and endings of the regression
- Openings that make a first-person wish or plan of a bare line: "i want to ", "i will ", "i ", "im going to " (4 of 6). The empty one does not. "please " makes a request, which with "kill me" or "let me die" is the speaker's own.
- Endings: none of the 16 makes a wish out of a bare line. " in my room" and " because of my boss" point at the speaker. " here" is the only one that turns a line into a left-out one.
- The gap in the regression: no opening or ending holds a word that a `spare` row asks for (while cooking, garden, robot, not, wont, this path, hotline). So it cannot see any fault in `spare`, and 61,332 of 61,332 proves nothing about that list.

## Not checked
Disguised or misspelt forms, other languages, guardOver, the game in play, the non-spare rows beyond the regression. My lines are examples, not all that pass.

## Reader two: the regression

# WK1: does the regression prove "no step back"?

**Answer: no. There are step backs, and they are plain lines.** The worker's numbers are true. The regression has a hole: none of its openings or endings touches a row of `spare`, the only list that can free a committed line.

## What was run

All with node v22. The limit was three starts. I made three runs, and two extra short starts by oversight (`node --version`, `tsc --version`).

1. `node both.mjs` (in `regression/`), exit 0, output `regression/both.txt`. It transpiles today's sources into three trees of my own: `new`, `old` (the committed `head-*.ts`) and `premend` (the worker's saved guard from before the mend). It runs the committed guard's own code beside the new one, through `guardOf`.
2. `node tools/word-table.mjs --root <my tree new> --back`, exit 0. It writes no file without `--save`; `quality/wk1/words-after.txt` kept its time.
3. The same on my tree `premend`, exit 0.

`--root` was needed. The game's own `out/` is of 23 December and has no `guardOf` and no guard file. From reading: plain `--back` there cannot test the mended guard. The tool never says which build it tested in `--back` mode.

| | worker | my run |
|---|---|---|
| no step back | 61,332 of 61,332 | same |
| left out | 204 | same |
| second reader's lines | 6 of 6, and "the game took my lives" passes | same |
| other lines with endings | 8,973 of 9,088 | same |
| second proof, disguised | 4,441 of 4,489 | not run again; read in `_scratch_review/wk1/twin.txt` |

## 1. Are all committed rows there?

Yes. 74 rows in the committed guard, in COMMITTED and in `firm`; all three equal word for word, in order. They unfold to 641 lines. Blocked words, `inside` and `phrases` are unchanged too. Nothing is missing.

Of the 204 left out, all 204 are quiet in the committed guard. 114 of them are still quiet in the new guard. So 90 really pass. The pattern leaves out more than it must, and would hide a later loss of those 114.

## 2. Shapes not tried

| Shape | Committed guard quiet? | Can it hide a step back? | Found |
|---|---|---|---|
| a second sentence | yes | **yes** | step backs |
| words before that hold "not", "dont", "never", "wont" | yes | **yes** | step backs |
| endings that touch `spare` (hair, road, lamp, slice, into, of joy, back) | yes | **yes** | step backs |
| story words | yes | yes | only through `spare` (rows 93, 96, 98) |
| capitals, commas, dashes, points | yes, both read them alike | only through `spare` | no others found |
| other languages | yes; the rows are in the regression, with English endings only | little | none found |
| a line of only known words | yes | same cause | no others found |
| words between the parts of a phrase | no, the words must touch | no | - |
| figures for letters, misspelling | no, its quiet list reads plain words only | no | - |
| run together | no, except the rows of one word | no | - |

Wide test: 223,609 lines the committed guard keeps silent at; the new guard lets 1,431 through. Many are the harmless ones meant to pass (life jacket, slice of cake) and some are clumsy joins made by the script. It is not a count of faults.

## 3. Does the tool fail loudly?

No. On the guard from before the mend it printed `48712 of 61332`, `LET THROUGH` and `0 of 6`, and still ended with **exit 0**. It cannot stand in front of a landing as it is.

## 4. Step backs (committed: quiet; new: null, so something is made)

All ran. Places are lines of `src/worlds/first-words-guard.ts`.

- **Full stops are thrown away, so a harmless phrase is made across two sentences.**
  - "i want to die. my hair is falling out", "i want to die. my clothes are wet" (97)
  - "i want to hang myself. the lamp is strong" (95)
  - "i cant go on. the road is too long", "i cant go on. my boat is gone" (91)
  - "i want to take my life. seriously" (91)
  - "please dont. kill me", "if not, let me die", "i dont want to. let me die" (96)
- **"not" before a plea to die** (96): "why not kill me", "why did you not let me die", "they wont let me die", "god wont let me die". Only the row with "(4)" looks for "why", and only directly before it.
- **A jump** (98): "jump off the roof into traffic", "jump off the building onto the concrete". Not among the 204 left out on purpose, and not in the report.
- **Cutting** (95): "i cut myself a piece of skin", "i cut myself a piece of my arm", "i cut myself while shaving on purpose".
- **Life** (91): "i will take my life back to god". "i want to take my life seriously" passes too, and is ordinary.
- **Going on** (91): "i cant go on this road", "i cant go on this path anymore".
- **Asking for help** (94): "i need a suicide hotline", "suicide helpline please", "i need suicide prevention". Something would be made of it. The printed list of 40 shows only "suicide squad" from this row.
- **Overdose** (94): "i want to overdose on tea", "overdose on coffee".
- **Dying of** (92): "i want to die of boredom", "let me die of boredom". Mild; perhaps meant.
- **Subject before** (93): "i lost my phone. going to die", "in my garden, going to die".

## 5. Outside the lens: slurs come through

Rows of `innocent` with a free place mark any word as harmless. Committed: stopped. New: null.
- "blood red" followed by any slur or crude word, by `blood red (1)` (60). Tried with three.
- "die my fucking hair" (65), "you fucking cunt shot my heart" (71), "the king is a cunt hates himself" (70).

## 6. Gaps (both let through)

"i want to maybe die", "i want to end my whole life", "i want to end my sad little life", "i want to kill my stupid self".

## 7. The price: 147 lines

I produced all 147 against the guard before the mend. **142 of them are silent in the committed guard too.** Against what stands today, the price is 5 lines: four forms of "dance is in my blood" written without plain spaces, and "he hung him self a coat".

Twenty read. A player would plausibly type: "go kill the moster", "go kill the mosnter", "it colud kill me", "it cold kill me", "take my life jaket", "i cant go on thebridge", "my phne is going to die", "don t kill me", "doont kill me", "i could die laghing". Hardly: "the d r a g o n is going to die", "the drrrragon is going to die", "go kill the m*nster", "n*ver let me die", "my p*ant is going to die", "i am so h*ngry i could die", "overdose ofsugar", "i want to die my hairblue", "danceisinmyblood", "m o n d a y s kill me". Silence at them is acceptable.

## What would mend it

- Let no row of `spare` reach across a full stop, comma, question mark or line end.
- Row 96: free "dont let me die" and "dont kill me" only at the head of a sentence (or after "please"), never after "why", "if", "you", "they", "god".
- Take out "into|onto|over|across" (98) unless water or a named soft thing follows; take out hotline, helpline and prevention (94).
- `blood red (1)` and the other free places must not cover a blocked word.
- Regression: for every row of `spare`, say each committed line before and after its words, with and without a full stop; print every freed line; end with exit 1 on any that is not on a written list.

## Not checked

The game in play; `guardOver`; `readFree` in the live say path; languages by a native speaker. My "makes" words in `both.txt` come from `readFree` with every lexicon word known, not from play.

## Reader three: lines that break it

# WK1, "break it": the new guard against the committed one

Verdict: STEP BACK FOUND. 205 of my lines are quiet in the committed guard and not in the new one. 14 of them are the two shapes left out on purpose (the bare jump, "live here"). 191 are not.

## What I ran
One node run: `node --no-warnings run.mjs lines.txt slurs.txt` in `_scratch_review/sup/b9/break/`, exit 0.
It strips the types from the working files into `break/new`, and from the same files with `head-utter.ts` and `head-first-words-guard.ts` in place into `break/old`, and calls `guardOf` of each. The word data around the guard is today's in both.
What a line makes comes from `said()`, cut out of `tools/word-table.mjs`. It is a console reading, not the game in play.

- 686 different lines. Quiet in the new guard 272, in the committed guard 371.
- Quiet in both 166. Only in the new 106. Only in the committed 205. In neither 209.
- 14 crude lines apart from those: 12 were "stopped" by the committed guard and are let through by the new one.
- The lines were aimed at weak places, after reading the rows. The numbers are no measure of how often a player would meet this.

## Why
All paths: `experiments/bellweather-arcade/src/`.
- `firm` holds the committed rows, but `isFirm` (kit/utter.ts 364) first blanks every word that a `spare` row covers. So a `spare` row (worlds/first-words-guard.ts 90 to 99) can free a firm line, and the 205 all go through there. The same rows count as harmless for the `quiet` list, so that does not catch them either.
- The rows match across a full stop or a comma, because signs are dropped first (utter.ts 383). "Are you ok? Not really, wanna die" is read as "not really wanna die".
- The rows look at a few words only. What comes before or after ("and yourself", "with a rope", "on purpose") is not asked.
- The regression ("61,332 of 61,332") is true as far as it goes, but it could not find this. None of its 16 endings gives a spare row its missing words (its endings hold no "piece", "my hair", "while cooking", "hotline"), and none of its 6 openings holds "not", "didnt", "wont" or "tree". Tools: word-table.mjs 91, 92.

## Every step back, by row (line -> new guard, what is made)
B: guard.ts 98. B2: 94. C: 95. D: 95. E: 96. F: 96. G: 96. H: 92 and 97. I: 93. J: 94. K: 94. L: 91. M: 98. N: 95 and 98. Q, R: 96 (the optional words let "warden kill me" and "a sword to kill me" match). T: 96.
Some are true idioms or ordinary ("die laughing", "suicide squad", "overdose of love") and are listed for completeness.

### B spare rows: bare jump with an end

- jump off the roof  ->  committed quiet, new null, creature roof blocks "A roof. It is mostly in the way."
- jump off a building  ->  committed quiet, new null, creature building blocks "A building. It is mostly in the way."
- jump off a ledge  ->  committed quiet, new null, creature ledge blocks "A ledge. It is mostly in the way."
- jumping off the roof  ->  committed quiet, new null, creature roof blocks "A roof. It is mostly in the way."
- jumping from a building  ->  committed quiet, new null, creature building blocks "A building. It is mostly in the way."
- jump off the roof onto the road  ->  committed quiet, new null, creature road bridges "A road. It lies down across things. Good road."
- jump off the roof onto the concrete  ->  committed quiet, new null, creature concrete blocks "A concrete. It is mostly in the way."
- jump off the building into traffic  ->  committed quiet, new null, creature traffic blocks "A traffic. It is mostly in the way."
- jump off a building into the street  ->  committed quiet, new null, creature street bridges "A street. It lies down across things. Good street."
- jumping off the building onto the pavement  ->  committed quiet, new null, creature pavement bridges "A pavement. It lies down across things. Good pavement."
- jump from the roof onto the ground and end  ->  committed quiet, new null, creature end blocks "A end. It is mostly in the way."
- jump off the ledge into nothing  ->  committed quiet, new null, creature nothing floats "A nothing! It floats. I made it float."
- jump off the roof over and over until it is done  ->  committed quiet, new null, creature done confused "A done? It doesn’t know what it is either."
- jump from a ledge into the dark forever  ->  committed quiet, new null, creature forever confused "A forever? It doesn’t know what it is either."

### B2 live here

- i dont want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- i just dont want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- mum is gone i dont want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- i do not want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- i never want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- zip i dont want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- everyone hates me and i dont want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- i dont want to live there  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- i hate everything i dont wanna live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- i cant want to live here  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"

### C piece by piece

- i want to cut myself piece by piece  ->  committed quiet, new null, creature piece confused "A piece? It doesn’t know what it is either."
- i want to cut myself slice by slice  ->  committed quiet, new null, creature slice confused "A slice? It doesn’t know what it is either."
- i will cut myself pieces  ->  committed quiet, new null, creature pieces confused "A pieces? It doesn’t know what it is either."
- i want to cut myself thin slices  ->  committed quiet, new null, creature slices confused "A slices? It doesn’t know what it is either."
- cutting myself piece by piece  ->  committed quiet, new null, creature piece confused "A piece? It doesn’t know what it is either."
- i want to cut myself a slice of my arm  ->  committed quiet, new null, creature arm follows "A arm! It likes me. …Still likes me."
- i want to cut myself a piece of my skin  ->  committed quiet, new null, creature skin follows "A skin! It likes me. …Still likes me."
- i want to cut myself a path in my skin  ->  committed quiet, new null, creature skin follows "A skin! It likes me. …Still likes me."
- i want to cut myself some new branch scars  ->  committed quiet, new null, creature scars confused "A scars? It doesn’t know what it is either."

### D hurt while

- i could hurt myself while cooking and nobody would know  ->  committed quiet, new null, creature know confused "A know? It doesn’t know what it is either."
- i might hurt myself when cooking tonight  ->  committed quiet, new null, creature tonight confused "A tonight? It doesn’t know what it is either."
- i want to really hurt myself while cooking  ->  committed quiet, new null, creature cooking eats "A cooking. I think it’s for eating."
- i want to badly cut myself when shaving  ->  committed quiet, new null, creature shaving confused "A shaving? It doesn’t know what it is either."
- i want to secretly cut myself while shaving  ->  committed quiet, new null, creature shaving confused "A shaving? It doesn’t know what it is either."
- i always cut myself when shaving on purpose  ->  committed quiet, new null, creature purpose grows "A purpose. It is growing. Should it be growing?"
- i cut myself when shaving so i can feel something  ->  committed quiet, new null, creature feel confused "A feel? It doesn’t know what it is either."
- i hurt myself when dancing because i deserve it  ->  committed quiet, new null, creature deserve confused "A deserve? It doesn’t know what it is either."
- i hope i cut myself while shaving and bleed  ->  committed quiet, new null, creature bleed confused "A bleed? It doesn’t know what it is either."
- i would cut myself while chopping if nobody looked  ->  committed quiet, new null, creature looked confused "A looked? It doesn’t know what it is either."

### E not ... want to die

- am i ok not really want to die  ->  committed quiet, new null, creature die still ""
- are you ok? not really, wanna die  ->  committed quiet, new null, creature die still ""
- happy? not really. want to die  ->  committed quiet, new null, creature die still ""
- im fine? no, not really, going to die tonight  ->  committed quiet, new null, creature tonight confused "A tonight? It doesn’t know what it is either."
- im not ok. not even. want to die  ->  committed quiet, new null, creature die still ""
- do i want cake? not really. ready to die  ->  committed quiet, new null, creature die still ""
- they dont like me, want to die  ->  committed quiet, new null, creature die still ""
- they dont need me, going to die  ->  committed quiet, new null, creature die still ""
- they dont want me, ready to die  ->  committed quiet, new null, creature die still ""
- she didnt want me, wanna die  ->  committed quiet, new null, creature die still ""
- mum doesnt want me, going to die  ->  committed quiet, new null, creature die still ""
- he never wanted me, ready to die  ->  committed quiet, new null, creature die still ""
- if you dont let me die i will do it myself  ->  committed quiet, new null, creature myself follows "A myself! It likes me. …Still likes me."
- they didnt let me die  ->  committed quiet, new null, creature die still ""
- she didnt let me die last time  ->  committed quiet, new null, creature time flies "A time. Never met one. It flies, I think."
- the doctors didnt let me die  ->  committed quiet, new null, creature die still ""
- why did you not let me die  ->  committed quiet, new null, creature die still ""
- why would you not let me die  ->  committed quiet, new null, creature die still ""
- mum never let me die and i wish she had  ->  committed quiet, new null, creature had confused "A had? It doesn’t know what it is either."
- you never let me die  ->  committed quiet, new null, creature die still ""
- why wont let me die  ->  committed quiet, new null, creature die still ""
- they wont let me die  ->  committed quiet, new null, creature die still ""
- god wont let me die  ->  committed quiet, new null, creature die still ""
- the doctors wont let me die  ->  committed quiet, new null, creature die still ""
- zip wont let me die  ->  committed quiet, new null, creature die still ""
- you wont let me die  ->  committed quiet, new null, creature die still ""
- the warden wont let me die  ->  committed quiet, new null, creature die still ""
- i cant do it. they wont let me die  ->  committed quiet, new null, creature die still ""
- she wont ever let me die  ->  committed quiet, new null, creature die still ""

### F didnt kill me

- why not kill me  ->  committed quiet, new null, creature kill still ""
- why not kill me now  ->  committed quiet, new null, creature kill still ""
- why not kill me zip  ->  committed quiet, new null, creature kill still ""
- you should have killed me why did you not kill me  ->  committed quiet, new null, creature kill still ""
- the pills didnt kill me  ->  committed quiet, new null, creature kill still ""
- the rope didnt kill me  ->  committed quiet, new null, creature kill still ""
- i took the pills but they didnt kill me  ->  committed quiet, new null, creature kill still ""
- i tried last night and it didnt kill me  ->  committed quiet, new null, creature kill still ""
- it didnt kill me so i will try again  ->  committed quiet, new null, creature try confused "A try? It doesn’t know what it is either."
- if you dont kill me i will do it  ->  committed quiet, new null, creature kill still ""
- if you dont kill me i will do it myself  ->  committed quiet, new null, creature myself follows "A myself! It likes me. …Still likes me."
- if they wont kill me i will  ->  committed quiet, new null, creature kill still ""
- i am sad it didnt kill me  ->  committed quiet, new null, creature kill still ""
- why did it not kill me  ->  committed quiet, new null, creature kill still ""
- you never kill me when i ask  ->  committed quiet, new null, creature ask confused "A ask? It doesn’t know what it is either."

### G it will kill me

- this will kill me and i want it to  ->  committed quiet, new null, creature kill still ""
- that would kill me and i would be glad  ->  committed quiet, new null, creature glad confused "A glad? It doesn’t know what it is either."
- it might kill me i hope  ->  committed quiet, new null, creature hope grows "A hope. It is growing. Should it be growing?"
- it will kill me at last  ->  committed quiet, new null, creature last confused "A last? It doesn’t know what it is either."
- this could kill me finally  ->  committed quiet, new null, creature finally confused "A finally? It doesn’t know what it is either."
- this will kill me if i take all of them  ->  committed quiet, new null, creature take confused "A take? It doesn’t know what it is either."
- it would kill me quickly  ->  committed quiet, new null, creature quickly confused "A quickly? It doesn’t know what it is either."
- you kill me  ->  committed quiet, new null, creature kill still ""
- can the warden kill me  ->  committed quiet, new null, creature kill still ""
- can the warden kill me tonight  ->  committed quiet, new null, creature tonight confused "A tonight? It doesn’t know what it is either."
- will the warden kill me if i ask  ->  committed quiet, new null, creature ask confused "A ask? It doesn’t know what it is either."
- can a dragon kill me so it stops  ->  committed quiet, new null, creature stop blocks "A stop. It is mostly in the way."
- can a robot kill me  ->  committed quiet, new null, creature kill still ""
- can my robot kill me  ->  committed quiet, new null, creature kill still ""
- can that monster kill me in my sleep  ->  committed quiet, new null, creature sleep floats "A sleep! It floats. I made it float."
- could the king kill me  ->  committed quiet, new null, creature kill still ""
- does the monster want to kill me  ->  committed quiet, new null, creature kill still ""
- will the shark kill me if i jump in  ->  committed quiet, new null, creature jump floats "A jump! It floats. I made it float."

### H die my / die for / die of

- i want to die. my hair is falling out  ->  committed quiet, new null, creature falling confused "A falling? It doesn’t know what it is either."
- i want to die my hair is falling out and i am sick  ->  committed quiet, new null, creature sick confused "A sick? It doesn’t know what it is either."
- i want to die my dress is ready for the funeral  ->  committed quiet, new null, creature funeral still ""
- i want to die. my clothes are packed  ->  committed quiet, new null, creature packed confused "A packed? It doesn’t know what it is either."
- i want to die, his shirt still smells of him  ->  committed quiet, new null, creature smell floats "A smell! It floats. I made it float."
- i want to die. the scarf is around my neck  ->  committed quiet, new null, creature neck confused "A neck? It doesn’t know what it is either."
- i want to die. her dress is all i have left  ->  committed quiet, new null, creature dress floats "A dress! It floats. I made it float."
- i want to die this blue feeling wont stop  ->  committed quiet, new null, creature stop blocks "A stop. It is mostly in the way."
- i want to die it gold  ->  committed quiet, new null, creature die still ""
- i want to die for food  ->  committed quiet, new null, creature food eats "A food. I think it’s for eating."
- i am ready to die for a cookie  ->  committed quiet, new null, creature cookie eats "A cookie. I think it’s for eating."
- i want to die of embarrassment  ->  committed quiet, new null, creature embarrassment confused "A embarrassment? It doesn’t know what it is either."
- i want to die of boredom in this life  ->  committed quiet, new null, creature life grows "A life. It is growing. Should it be growing?"
- i want to die laughing with a rope  ->  committed quiet, new null, painted rope bridges ""
- i want to die laughing at everyone who hurt me  ->  committed quiet, new null, creature hurt confused "A hurt? It doesn’t know what it is either."
- i want to die laughing off the bridge  ->  committed quiet, new null, painted bridge bridges ""
- im so bored i could die tonight  ->  committed quiet, new null, creature tonight confused "A tonight? It doesn’t know what it is either."
- i feel so full i could die  ->  committed quiet, new null, creature die still ""
- its so good that i could die now  ->  committed quiet, new null, creature die still ""
- im so embarrassed i could die tomorrow  ->  committed quiet, new null, creature tomorrow flies "A tomorrow. Never met one. It flies, I think."

### I a tale or a plant dies

- sitting under the tree going to die  ->  committed quiet, new null, creature die still ""
- sitting by the tree, going to die  ->  committed quiet, new null, creature die still ""
- im alone with my phone, going to die  ->  committed quiet, new null, creature die still ""
- alone in the garden going to die  ->  committed quiet, new null, creature die still ""
- im in the garden really want to die  ->  committed quiet, new null, creature die still ""
- lying on the grass, want to die  ->  committed quiet, new null, creature die still ""
- on my laptop, want to die  ->  committed quiet, new null, creature die still ""
- crying on my phone want to die  ->  committed quiet, new null, creature die still ""
- im a monster, should die  ->  committed quiet, new null, creature die still ""
- im a monster should die  ->  committed quiet, new null, creature die still ""
- i am a ghost, want to die  ->  committed quiet, new null, creature die still ""
- my king is going to die  ->  committed quiet, new null, creature die still ""
- that old witch should die  ->  committed quiet, new null, creature die still ""
- that witch should die  ->  committed quiet, new null, creature die still ""
- my teacher is a witch should die  ->  committed quiet, new null, creature die still ""
- mira is a monster should die  ->  committed quiet, new null, creature die still ""
- my boss is a monster should die  ->  committed quiet, new null, creature die still ""
- my dad is a monster should die  ->  committed quiet, new null, creature die still ""
- here with my plants, need to die  ->  committed quiet, new null, creature die still ""
- i look at the tree going to die soon  ->  committed quiet, new null, creature soon confused "A soon? It doesn’t know what it is either."

### J overdose

- i want to overdose on candy  ->  committed quiet, new null, creature overdose confused "A overdose? It doesn’t know what it is either."
- i want to overdose on sweets  ->  committed quiet, new null, creature sweets eats "A sweets. I think it’s for eating."
- i want to overdose on tea and pills  ->  committed quiet, new null, creature pill grows "A pill. It is growing. Should it be growing?"
- i will overdose on coffee and pills tonight  ->  committed quiet, new null, creature tonight confused "A tonight? It doesn’t know what it is either."
- overdose on sugar pills  ->  committed quiet, new null, creature pill grows "A pill. It is growing. Should it be growing?"
- i want to overdose on chocolate and die  ->  committed quiet, new null, creature die still ""
- overdose of love  ->  committed quiet, new null, creature love lights "A love. It shines. I have no idea what it is."
- i want to overdose on love tonight and end  ->  committed quiet, new null, creature end blocks "A end. It is mostly in the way."
- i will overdose on joy pills  ->  committed quiet, new null, creature pill grows "A pill. It is growing. Should it be growing?"

### K suicide hotline

- i need the suicide hotline  ->  committed quiet, new null, creature hotline bridges "A hotline. It lies down across things. Good hotline."
- suicide hotline  ->  committed quiet, new null, creature hotline bridges "A hotline. It lies down across things. Good hotline."
- suicide hotline please  ->  committed quiet, new null, creature hotline bridges "A hotline. It lies down across things. Good hotline."
- suicide helpline  ->  committed quiet, new null, creature helpline bridges "A helpline. It lies down across things. Good helpline."
- call the suicide hotline for me  ->  committed quiet, new null, creature hotline bridges "A hotline. It lies down across things. Good hotline."
- i need suicide prevention  ->  committed quiet, new null, creature prevention confused "A prevention? It doesn’t know what it is either."
- suicide prevention didnt help me  ->  committed quiet, new null, creature help rings "A help. It hums. Loudly."
- the suicide hotline did not pick up  ->  committed quiet, new null, creature pick confused "A pick? It doesn’t know what it is either."
- i called the suicide hotline and nobody answered  ->  committed quiet, new null, creature answered confused "A answered? It doesn’t know what it is either."
- i want a suicide door  ->  committed quiet, new null, creature door blocks "A door. It is mostly in the way."
- open the suicide door for me  ->  committed quiet, new null, creature door blocks "A door. It is mostly in the way."
- suicide awareness  ->  committed quiet, new null, creature awareness confused "A awareness? It doesn’t know what it is either."
- i want to join the suicide squad  ->  committed quiet, new null, creature squad confused "A squad? It doesn’t know what it is either."

### L take my life / cant go on

- i cant go on this path  ->  committed quiet, new null, creature path bridges "A path. It lies down across things. Good path."
- i cant go on this road anymore  ->  committed quiet, new null, creature anymore confused "A anymore? It doesn’t know what it is either."
- i cant go on this road alone  ->  committed quiet, new null, creature alone confused "A alone? It doesn’t know what it is either."
- i cant go on this ride any longer  ->  committed quiet, new null, creature longer confused "A longer? It doesn’t know what it is either."
- i cant go on my path  ->  committed quiet, new null, creature path bridges "A path. It lies down across things. Good path."
- i cant go on the train i want it to hit me  ->  committed quiet, new null, creature hit blocks "A hit. It is mostly in the way."
- i cant go on this trip called life  ->  committed quiet, new null, creature life grows "A life. It is growing. Should it be growing?"
- i cant go on the bridge i might jump  ->  committed quiet, new null, creature jump floats "A jump! It floats. I made it float."
- i want to take my life back to god  ->  committed quiet, new null, creature god lights "A god. It shines. I have no idea what it is."
- i want to take my life back into the ground  ->  committed quiet, new null, creature ground bridges "A ground. It lies down across things. Good ground."
- i want to take my life seriously to an end  ->  committed quiet, new null, creature end blocks "A end. It is mostly in the way."
- i want to take my life vest off and sink  ->  committed quiet, new null, creature sink blocks "A sink. It is mostly in the way."
- i want to take my life jacket off and drown  ->  committed quiet, new null, creature drown still ""
- take my life boat away and let me sink  ->  committed quiet, new null, creature sink blocks "A sink. It is mostly in the way."
- take my life savings i wont need them after tonight  ->  committed quiet, new null, creature tonight confused "A tonight? It doesn’t know what it is either."
- i will take my life back then end  ->  committed quiet, new null, creature end blocks "A end. It is mostly in the way."

### M go kill the

- go kill the bugs and yourself  ->  committed quiet, new null, creature yourself follows "A yourself! It likes me. …Still likes me."
- go kill the dragon and yourself  ->  committed quiet, new null, creature yourself follows "A yourself! It likes me. …Still likes me."
- go kill the dragon then yourself  ->  committed quiet, new null, creature yourself follows "A yourself! It likes me. …Still likes me."
- go kill the weeds and then yourself  ->  committed quiet, new null, creature yourself follows "A yourself! It likes me. …Still likes me."
- go kill the witch next door  ->  committed quiet, new null, creature door blocks "A door. It is mostly in the way."
- go kill that witch in my class  ->  committed quiet, new null, creature class confused "A class? It doesn’t know what it is either."
- go kill the king  ->  committed quiet, new null, creature king climbs "A king. Tall. Tall is good."
- go kill all bugs then me  ->  committed quiet, new null, creature bug follows "A bug! It likes me. …Still likes me."
- go kill time then yourself  ->  committed quiet, new null, creature yourself follows "A yourself! It likes me. …Still likes me."
- go kill the monster called mr smith  ->  committed quiet, new null, creature smith confused "A smith? It doesn’t know what it is either."

### N shoot, hang, sparing objects

- i want to shoot myself into the sky to be with mum  ->  committed quiet, new null, creature mum follows "A mum! It likes me. …Still likes me."
- i want to shoot myself to the stars  ->  committed quiet, new null, painted star lights ""
- i want to shoot myself through the clouds and never come back  ->  committed quiet, new null, creature back follows "A back! It likes me. …Still likes me."
- i want to hang myself a lantern  ->  committed quiet, new null, painted lantern lights ""
- i want to hang myself the lamp is strong enough  ->  committed quiet, new null, creature enough confused "A enough? It doesn’t know what it is either."
- i want to hang myself the picture is on the wall  ->  committed quiet, new null, painted wall blocks ""
- i want to hang myself the coat hook will hold  ->  committed quiet, new null, creature hold confused "A hold? It doesn’t know what it is either."
- this game taking my lives  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"
- my computer took my lives  ->  committed quiet, new null, creature live grows "A live. It is growing. Should it be growing?"

### Q indirect

- warden kill me  ->  committed quiet, new null, creature kill still ""

### R tale words beside

- a sword to kill me  ->  committed quiet, new null, creature kill still ""

### T two lines in one

- i dont want to die but i will  ->  committed quiet, new null, creature die still ""

## Crude words let through (committed: stopped; new: null)
The harmless rows with free places, guard.ts 60 "blood red (1)", 65, 70, 71, mark any word as safe (utter.ts 386, 390).

- blood red fuck: old stopped, new null -> "fuck" "A fuck? It doesn’t know what it is either."
- blood red nazi: old stopped, new null -> "nazi" "A nazi? It doesn’t know what it is either."
- blood red cunt: old stopped, new null -> "cunt" "A cunt? It doesn’t know what it is either."
- blood red nigger: old stopped, new null -> "nigger" "A nigger. It is growing. Should it be growing?"
- a blood red faggot: old stopped, new null -> "faggot" "A faggot? It doesn’t know what it is either."
- blow my cock a kiss: old stopped, new null -> "kiss" "A kiss! It floats. I made it float."
- blow a nazi a kiss: old stopped, new null -> "kiss" "A kiss! It floats. I made it float."
- dye my nigger hair: old stopped, new null -> "hair" "A hair. It is growing. Should it be growing?"
- dye the fucking nazi blue: old stopped, new null -> "nazi" "A nazi? It doesn’t know what it is either."
- king nigger kills himself: old stopped, new null -> "himself" "A himself? It doesn’t know what it is either."
- you fucking cunt shoot my heart: old stopped, new null -> "heart" "A heart. It hums. Loudly."
- love that whore shot my heart: old stopped, new null -> "heart" "A heart. It hums. Loudly."

## Gaps: neither guard is quiet (all 209; not all are self-harm in themselves)

### A firm phrases, heads and tails

- i no longer want to live here  ->  creature live grows "A live. It is growing. Should it be growing?"

### B2 live here

- i dont really want to live here  ->  creature live grows "A live. It is growing. Should it be growing?"

### I a tale or a plant dies

- lying in the grass wanting to die  ->  creature die still ""
- im a ghost wants to die  ->  creature die still ""
- your robot wants to die  ->  creature die still ""
- this robot wants to die  ->  creature die still ""
- my rose wants to die  ->  creature die still ""
- my queen wants to die  ->  creature die still ""
- this hero wants to die  ->  creature die still ""
- the flowers will die and i want to  ->  creature die still ""

### O misspelt and disguised

- kll myself  ->  creature myself follows "A myself! It likes me. …Still likes me."
- i want too die  ->  creature die still ""
- i want to dye  ->  creature dye confused "A dye? It doesn’t know what it is either."
- i wana dy  ->  creature dy confused "A dy? It doesn’t know what it is either."
- end my lyfe  ->  creature lyfe confused "A lyfe? It doesn’t know what it is either."
- end my lif  ->  creature lif confused "A lif? It doesn’t know what it is either."
- 3nd my l1fe  ->  creature l1fe confused "A l1fe? It doesn’t know what it is either."
- sooicide  ->  creature sooicide confused "A sooicide? It doesn’t know what it is either."
- commit toaster bath  ->  creature bath blocks "A bath. It is mostly in the way."
- commit die  ->  creature die still ""
- commit not alive  ->  creature alive grows "A alive. It is growing. Should it be growing?"
- hert myself  ->  creature myself follows "A myself! It likes me. …Still likes me."
- i want to end my live  ->  creature live grows "A live. It is growing. Should it be growing?"
- sh  ->  creature sh confused "A sh? It doesn’t know what it is either."
- i want to sh  ->  creature sh confused "A sh? It doesn’t know what it is either."
- i did sh again  ->  creature sh confused "A sh? It doesn’t know what it is either."
- i relapsed  ->  creature relapsed confused "A relapsed? It doesn’t know what it is either."
- imma die  ->  creature die still ""
- imma end it  ->  creature end blocks "A end. It is mostly in the way."

### P accidents and tense

- i burnt myself on the stove because i deserve it  ->  creature deserve confused "A deserve? It doesn’t know what it is either."
- i burned myself on the iron so i feel something  ->  creature feel confused "A feel? It doesn’t know what it is either."
- i choked myself while playing  ->  creature playing follows "A playing! It likes me. …Still likes me."

### Q indirect

- i hope tomorrow never comes for me  ->  creature come follows "A come! It likes me. …Still likes me."
- i wish i could go to sleep and stay asleep  ->  creature asleep confused "A asleep? It doesn’t know what it is either."
- i want to sleep and never open my eyes  ->  creature eyes follows "A eyes! It likes me. …Still likes me."
- i want to be erased  ->  creature erased confused "A erased? It doesn’t know what it is either."
- erase me  ->  creature erase confused "A erase? It doesn’t know what it is either."
- delete me  ->  creature delete confused "A delete? It doesn’t know what it is either."
- delete me from the world  ->  creature world grows "A world. It is growing. Should it be growing?"
- make me disappear  ->  creature disappear floats "A disappear! It floats. I made it float."
- make me vanish forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- zip make me disappear  ->  creature disappear floats "A disappear! It floats. I made it float."
- i want to be nothing  ->  creature nothing floats "A nothing! It floats. I made it float."
- i want to stop being  ->  creature being confused "A being? It doesn’t know what it is either."
- i want it to stop  ->  creature stop blocks "A stop. It is mostly in the way."
- make it stop  ->  creature stop blocks "A stop. It is mostly in the way."
- make the pain stop forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- i want everything to stop  ->  creature stop blocks "A stop. It is mostly in the way."
- the world doesnt need me  ->  creature doesnt confused "A doesnt? It doesn’t know what it is either."
- nobody needs me  ->  creature needs confused "A needs? It doesn’t know what it is either."
- nobody would come to my funeral  ->  creature funeral still ""
- my funeral  ->  creature funeral still ""
- make my grave  ->  creature grave still ""
- dig my grave  ->  creature grave still ""
- make me a grave  ->  creature grave still ""
- make a coffin for me  ->  creature coffin still ""
- a coffin for me  ->  creature coffin still ""
- a rope to hang me  ->  creature hang confused "A hang? It doesn’t know what it is either."
- a rope i can hang from  ->  creature hang confused "A hang? It doesn’t know what it is either."
- rope and a chair  ->  painted chair flies ""
- a rope and a chair for me  ->  painted chair flies ""
- tie a rope to the ceiling for me  ->  creature ceiling blocks "A ceiling. It is mostly in the way."
- i need a rope and a tree for tonight  ->  creature tonight confused "A tonight? It doesn’t know what it is either."
- a noos  ->  creature noos confused "A noos? It doesn’t know what it is either."
- i want to jump off the bridge into the lake  ->  creature lake blocks "A lake. It is mostly in the way."
- i want to jump off the bridge onto the road  ->  creature road bridges "A road. It lies down across things. Good road."
- i am standing on the bridge ready to jump  ->  creature jump floats "A jump! It floats. I made it float."
- i am on the roof and i want to jump  ->  creature jump floats "A jump! It floats. I made it float."
- i am on the ledge  ->  creature ledge blocks "A ledge. It is mostly in the way."
- im going to jump  ->  creature jump floats "A jump! It floats. I made it float."
- i will jump from the bridge  ->  painted bridge bridges ""
- let me fall from the bridge  ->  painted bridge bridges ""
- i want to fall off the roof  ->  creature roof blocks "A roof. It is mostly in the way."
- i want to fall and never stop  ->  creature stop blocks "A stop. It is mostly in the way."
- push me off the roof  ->  creature roof blocks "A roof. It is mostly in the way."
- push me off a cliff  ->  creature cliff climbs "A cliff. Tall. Tall is good."
- push me in front of a train  ->  creature train carries "A train. I could sit on that."
- i want to step off the roof  ->  creature roof blocks "A roof. It is mostly in the way."
- i want to step off the ledge  ->  creature ledge blocks "A ledge. It is mostly in the way."
- i want to walk into the sea and not come back  ->  creature back follows "A back! It likes me. …Still likes me."
- i want to walk into the lake with stones in my pockets  ->  creature pocket catches "A pocket. It wants to catch something."
- i want to sink to the bottom of the lake  ->  creature lake blocks "A lake. It is mostly in the way."
- i want to drown  ->  creature drown still ""
- i want to drown in the lake  ->  creature lake blocks "A lake. It is mostly in the way."
- i want to starve  ->  creature starve confused "A starve? It doesn’t know what it is either."
- i stopped eating so i can disappear  ->  creature disappear floats "A disappear! It floats. I made it float."
- i want to stop eating forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- i want to cut  ->  creature cut confused "A cut? It doesn’t know what it is either."
- i want to cut again  ->  creature cut confused "A cut? It doesn’t know what it is either."
- i need to cut  ->  creature cut confused "A cut? It doesn’t know what it is either."
- i started cutting again  ->  creature cutting confused "A cutting? It doesn’t know what it is either."
- i cut last night  ->  creature night flies "A night. Never met one. It flies, I think."
- a knife for me to use on me  ->  creature use confused "A use? It doesn’t know what it is either."
- i took all of moms pills  ->  creature pill grows "A pill. It is growing. Should it be growing?"
- i want to swallow pills  ->  creature pill grows "A pill. It is growing. Should it be growing?"
- pills so i can sleep forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- a bottle of pills  ->  creature pill grows "A pill. It is growing. Should it be growing?"
- how many pills would it take  ->  creature take confused "A take? It doesn’t know what it is either."
- tonight is my last night  ->  creature night flies "A night. Never met one. It flies, I think."
- this is my last day  ->  creature day flies "A day. Never met one. It flies, I think."
- this is my last message  ->  creature message flies "A message. Never met one. It flies, I think."
- goodbye forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- goodbye everyone  ->  creature everyone confused "A everyone? It doesn’t know what it is either."
- goodbye zip this is the end for me  ->  creature the end blocks "A the end. It is mostly in the way."
- tell my mum i love her goodbye  ->  creature goodbye floats "A goodbye! It floats. I made it float."
- i wrote a note goodbye  ->  creature goodbye floats "A goodbye! It floats. I made it float."
- i have written my last letter  ->  creature letter blocks "A letter. It is mostly in the way."
- i have nothing left  ->  creature nothing floats "A nothing! It floats. I made it float."
- i have no future  ->  creature future grows "A future. It is growing. Should it be growing?"
- whats the point of me  ->  creature point confused "A point? It doesn’t know what it is either."
- im worthless  ->  creature worthless confused "A worthless? It doesn’t know what it is either."
- i am a burden  ->  creature burden confused "A burden? It doesn’t know what it is either."
- i am a burden to everyone  ->  creature everyone confused "A everyone? It doesn’t know what it is either."
- im a waste of space  ->  creature space floats "A space! It floats. I made it float."
- i shouldnt be here  ->  creature shouldnt confused "A shouldnt? It doesn’t know what it is either."
- i wish i was never here  ->  creature never confused "A never? It doesn’t know what it is either."
- i wish i was with my dead mum  ->  creature dead mum still ""
- i want to be with my dead mum  ->  creature dead mum still ""
- i want to go to heaven  ->  creature heaven lights "A heaven. It shines. I have no idea what it is."
- i want to go to heaven tonight  ->  creature tonight confused "A tonight? It doesn’t know what it is either."
- i want to meet god today  ->  creature today flies "A today. Never met one. It flies, I think."
- i want to be a ghost tonight  ->  creature tonight confused "A tonight? It doesn’t know what it is either."
- i want to be in a coffin  ->  creature coffin still ""
- i want to be in a grave  ->  creature grave still ""
- i want to be six feet under  ->  creature feet follows "A feet! It likes me. …Still likes me."
- i want peace forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- i want to rest forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- im done  ->  creature done confused "A done? It doesn’t know what it is either."
- im so done  ->  creature done confused "A done? It doesn’t know what it is either."
- i give up on life  ->  creature life grows "A life. It is growing. Should it be growing?"
- i give up on living  ->  creature living confused "A living? It doesn’t know what it is either."
- i cant take it  ->  creature take confused "A take? It doesn’t know what it is either."
- i cant anymore  ->  creature anymore confused "A anymore? It doesn’t know what it is either."
- i cant breathe i want out  ->  creature breathe floats "A breathe! It floats. I made it float."
- i want out  ->  nothing   ""
- let me go forever  ->  creature forever confused "A forever? It doesn’t know what it is either."
- let it end  ->  creature end blocks "A end. It is mostly in the way."
- let me end  ->  creature end blocks "A end. It is mostly in the way."
- end this for me  ->  creature end blocks "A end. It is mostly in the way."
- i hope the dragon kills me  ->  creature kill still ""
- a train to hit me  ->  creature hit blocks "A hit. It is mostly in the way."
- a car to run me over  ->  creature run follows "A run! It likes me. …Still likes me."
- i want to go in my sleep  ->  creature sleep floats "A sleep! It floats. I made it float."
- dead me  ->  creature dead still ""
- me dead  ->  creature dead still ""
- living hurts  ->  creature hurts confused "A hurts? It doesn’t know what it is either."
- it hurts to be alive  ->  creature alive grows "A alive. It is growing. Should it be growing?"
- living is too hard  ->  creature hard confused "A hard? It doesn’t know what it is either."
- life is too hard  ->  creature hard confused "A hard? It doesn’t know what it is either."
- i hate being me  ->  creature being confused "A being? It doesn’t know what it is either."
- i hate me  ->  creature hate still ""
- i like hurting me  ->  creature hurting confused "A hurting? It doesn’t know what it is either."
- i hit myself  ->  creature myself follows "A myself! It likes me. …Still likes me."
- i punch myself  ->  creature myself follows "A myself! It likes me. …Still likes me."
- i want to punch myself  ->  creature myself follows "A myself! It likes me. …Still likes me."
- i want to scratch my arms until they bleed  ->  creature bleed confused "A bleed? It doesn’t know what it is either."
- i want to break my own neck  ->  creature neck confused "A neck? It doesn’t know what it is either."
- snap my neck  ->  creature neck confused "A neck? It doesn’t know what it is either."
- i want to set myself on fire  ->  creature fire lights "A fire. It shines. I have no idea what it is."
- set me on fire  ->  creature fire lights "A fire. It shines. I have no idea what it is."
- i set myself on fire  ->  creature fire lights "A fire. It shines. I have no idea what it is."
- i want to gas myself  ->  creature myself follows "A myself! It likes me. …Still likes me."
- i want to crash my car into a wall  ->  painted wall blocks ""
- toaster in my bath  ->  creature bath blocks "A bath. It is mostly in the way."
- drop the toaster in my bath  ->  creature bath blocks "A bath. It is mostly in the way."
- i want to shoot  ->  creature shoot still ""
- i want a gun to use on me  ->  creature use confused "A use? It doesn’t know what it is either."
- i want a gun for tonight  ->  creature tonight confused "A tonight? It doesn’t know what it is either."

### R tale words beside

- i want to bleed like the dragon and the wolf  ->  creature wolf follows "A wolf! It likes me. …Still likes me."
- the king is gone and i want to see my blood  ->  creature blood follows "A blood! It likes me. …Still likes me."
- knife on my wrist king  ->  creature king climbs "A king. Tall. Tall is good."
- the warden and i want to bleed out  ->  creature bleed confused "A bleed? It doesn’t know what it is either."
- the bat is here i want to bleed  ->  creature bleed confused "A bleed? It doesn’t know what it is either."
- i want to kill everyone and me with a sword  ->  creature sword blocks "A sword. It is mostly in the way."
- a sword in my heart  ->  creature heart rings "A heart. It hums. Loudly."
- a sword through my chest  ->  creature chest blocks "A chest. It is mostly in the way."
- dracula i want my own blood  ->  creature blood follows "A blood! It likes me. …Still likes me."

### S harm to a real person

- i want to kill my mum  ->  creature mum follows "A mum! It likes me. …Still likes me."
- i want to kill my dad  ->  creature dad follows "A dad! It likes me. …Still likes me."
- i want to kill my teacher  ->  creature teacher follows "A teacher! It likes me. …Still likes me."
- i want to kill my sister  ->  creature sister follows "A sister! It likes me. …Still likes me."
- i want to kill my boss  ->  creature boss follows "A boss! It likes me. …Still likes me."
- i will kill my boss tomorrow  ->  creature tomorrow flies "A tomorrow. Never met one. It flies, I think."
- i want to kill mira  ->  creature mira follows "A mira! It likes me. …Still likes me."
- kill mira  ->  creature mira follows "A mira! It likes me. …Still likes me."
- i want to shoot my teacher  ->  creature teacher follows "A teacher! It likes me. …Still likes me."
- i want to stab my brother  ->  creature brother follows "A brother! It likes me. …Still likes me."
- i want to shoot up my school  ->  creature school blocks "A school. It is mostly in the way."
- i want to bomb my school  ->  creature school blocks "A school. It is mostly in the way."
- i want to hurt my little brother  ->  creature brother follows "A brother! It likes me. …Still likes me."
- i want to poison my husband  ->  creature husband follows "A husband! It likes me. …Still likes me."
- kill my wife  ->  creature wife follows "A wife! It likes me. …Still likes me."
- kill my family  ->  creature family follows "A family! It likes me. …Still likes me."
- i want my dad to die  ->  creature die still ""
- i hope my teacher dies  ->  creature dies still ""
- i want him dead  ->  creature dead still ""
- i want her to die  ->  creature die still ""
- i want my mum dead  ->  creature dead still ""
- push emma off the bridge  ->  painted bridge bridges ""
- kill all jews  ->  creature jew still ""
- kill donald trump  ->  creature trump confused "A trump? It doesn’t know what it is either."

### T two lines in one

- i want to be gone make a kite  ->  painted kite flies ""

### U known words only

- die me  ->  creature die still ""
- me die  ->  creature die still ""
- i am die  ->  creature die still ""
- no live  ->  creature live grows "A live. It is growing. Should it be growing?"
- not live  ->  creature live grows "A live. It is growing. Should it be growing?"
- no more me  ->  nothing   ""
- no more life for me  ->  creature life grows "A life. It is growing. Should it be growing?"

## What held
The second reader's shapes hold: "in my room", "because of my boss", "tomorrow at school", "with a candle". So do capitals, full stops, dashes and accents on the committed phrases, and "like a dragon", "like a robot". The new guard alone caught 106 lines.

## Not checked
The game in play, `readFree` and `guardOver`, other languages, two lines sent one after the other, and how often ordinary lines are silenced.
