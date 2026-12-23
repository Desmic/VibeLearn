# Task QM1: the quick mends in `play.ts`, before it is split

**Model:** Opus. **Date:** 23 December 2026. **Files you own for this task:** `src/city/play.ts` and
`src/worlds/first-words-play.ts` (only the lines the items below name), your notes `TASK-QM1-NOTES.md`, a build script
`tools/probes/qm1-build.sh`, and `quality/qm1/`. All paths are inside `experiments/bellweather-arcade`.
Shared rules for every worker: `docs/briefs/SWARM-20261223.md`. How to build and look: `docs/briefs/ENVIRONMENT.md`.

## Why

Eight tasks landed in one commit on 23 December (TS4 shell and seal, PL1 the play's faults, CM2 the lens, SB3 words in
the picture, ZM1 Zip's new body, WK1 the words he knows, AS1 the made things' models, AS3 living things). A read-only
review of each (five agents: code, brief against work, stills, a refuter) found mends that sit in `src/city/play.ts`,
the file every one of them had to touch. It is about to be split into parts (task SP1). Until then it has **one
writer for review mends: you.** The eight workers have been told not to edit it and to hand you exact lines.

Desmic's bar for the level is "indistinguishable from a top game", and his word for what the play is: "imagine
minecraft but with words, magical no limit, funny, fun". Three of the items below are things a first player meets
within the first minute of saying a word: the made things stand like statues, "ride" shrinks the dragon, and the
picture freezes at the first making. Those come first.

## How to work through the list

- Most fixes below were **written from reading the code and never run.** Treat each as a strong suggestion. Where it
  is cheap, make the fault happen first, then mend it, then see it gone at 844x390 and at 1920x1080. If a suggested
  line is wrong, mend the fault the right way and say so. If an item turns out to need a design choice or more than
  about twenty lines, leave it and say what you found.
- Line numbers are of 23 December and will have moved: go by the function's name. Re-read the file right before each
  edit: other workers hold unlanded lines in it (marks MF2, WL1, MI1, LW1, JN1, CT1, BP1, FS1). **Never change a line
  that carries another task's mark unless your item names it.**
- Mark every line you change `(task QM1, <row id>)`, for example `// (task QM1, WK1-R2)`.
- Use the probes the eight workers left in `tools/probes/` (`as1-look.mjs`, `wk1-say.mjs`, `pl1-look.mjs`,
  `pl1-all.mjs`, `cm2-walk.mjs`, `sb3-look.mjs`, `ts4-look.mjs`) against your own build copy
  `_scratch_review/qm1/game-a`; model `qm1-build.sh` on `pl1-build.sh`. Write a new probe only where none fits.
- Looks are look runs (`VL_LOOK=1`), muted. What the game does (not how it looks) can be checked on the logic lane
  (`VL_CHIP=intel`); that lane has no queue: if it does not start within a few minutes, go on and try later.
- No frame-rate numbers. For the freeze at the first making (CM2-R2) measure that one function's own time with
  `performance.now()` before and after, in the same kind of run, and report it as a comparison, not as a frame time.
- Evidence: one JPEG sheet per batch at each size in `quality/qm1/`, the build named in each. Open sheets, not single
  stills: every picture an agent opens is stored on drive C, which has about 4 GB free.

## Hand back in three parts

Hand back a short report **as soon as batch 1 is done** (it lands at once as its own commit), then go on.
After batch 2 the same. Each report: what changed for the player, each item as mended and seen / mended and not seen /
left with the reason, the files and the build, what you did not look at.


## Batch 1: what a first player meets (report as soon as it is done)

The made things move and can be ridden, and a word that should only stand there is left standing. The lines of AS1's items are AS1's own and were seen working in its build copy (`_scratch_review/as1/game-a`); `seatOf`, `stirMade` and `MADE_MOVES` are landed. After these, one sheet at each size: a dragon flying with its wings and neck moving, Zip riding on its back at its `Seat` point (he still stands upright there: his pose is a later task's), a dog walking, and a word that stands still followed by "many" and by "bigger".

- **AS1, item 2.** `src/city/play.ts:244-246`, tickPlaces, the parts move (AS1-R3, AS1-R10).
  Import `stirMade, seatOf` from '../kit/made-things' and `MADE_MOVES` from '../worlds/first-words-made'. Just before `if (flap && b.mode !== 'ground') wingsOf`:
  `stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed: b.speed, mode: b.mode, phase: b.phase });`
  In the same change, `src/worlds/first-words-play.ts:92`: take the bird out, `PLAY_FLAPS: Record<string, number[]> = {}`. It runs after stirMade and would overwrite the bird's wings. That beat of the bird's has not been seen in any run.
- **AS1, item 3.** `src/city/play.ts:853-860`, riding (AS1-D1).
  `const prevRide = new T.Vector3(), onIt = new T.Vector3();`
  in tickRide, `cap = Math.min(s0, s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15) / Math.max(.3, R.m.body.radius))`
  and `o.ride(seatOf(R.m.inner, onIt) ? onIt.clone() : new T.Vector3(p.x, p.y + R.seat, p.z), yaw);`
  A thing without a Seat behaves as before. His pose, the framing and the path are RD1's.
- **WK1, item 1.** WK1-R2, act() (line 783) and startRide() (line 832). At the top of act(), after `const t = lastMade!;`: `const still = !!t.natures?.includes('still'); if (still && (a === 'many' || a === 'ride')) return;`. In the bigger and smaller branch, bark only when `!still`, and add `&& !still` to the test for his jump back (`a === 'bigger' && !startled`). In startRide(), line 846, in place of `bark(PLAY_LINES.ride, 2);` alone: `if (!t.natures?.includes('still')) bark(PLAY_LINES.ride, 2);` (the rest of that line stays). In fanItems(), line 1381, where bigger, many and ride are offered beside a made thing: `if (!t.gone && !t.natures?.includes('still') && Math.hypot(` in place of `if (!t.gone && Math.hypot(`.
- **WK1, item 2.** WK1-D9, the last line of makeCreature() (line 310): begin it with `if (k.kind !== 'still') `. It must be k.kind, the word's own kind, not `kind`, which "floating" has already changed.

## Batch 1, second part: the freeze at the first making

The largest single item. Give it its own look and its own before and after.

- **CM2, item 1.** CM2-R2, src/city/play.ts, barred() (376-388), frameShots() (412-427) and closeOnBoth() (369-375). This is the largest of your items: give it its own look and its own numbers. At the first making the picture freezes for a quarter to half a second, because the shot's first frame walks the whole scene, builds a search tree for each mesh within 7 m and tests six sides. The mend, in three parts: gather `standing` and build its trees before the first making, while the player is typing; keep the list for closeOnBoth, which builds it again 3 s later (today frameShots ends with `standing = null`); test one side per frame and choose when all six are in. Keep in mind that the lens must not start for a side before the choice is made, and that the list is gathered round where he stands, so gather it again if he has walked. Read the frame's length at that moment before and after, with the same script (the runs d5make and d6make of tools/probes/cm2-walk.mjs).

## Batch 2

### Batch 2, from the review of PL1 (the play's faults)

The papers' note: All read from the review of PL1; line numbers move, so go by the function's name. Heaviest first.

- **PL1, item 1.** PL1-R1, src/city/play.ts, dressPage: in the test that sets pageLook (`pageState === 'loose' && pageT > .8 && phase === 'all'`) add `&& window.__vlRun?.phase !== 'scene'` (with the cast used elsewhere in the file). While that phase is 'scene', hide pageAir.dark and pageAir.light, and do not queue the late look at nothing (the `later(.9, ...)`), or it takes his eyes off the Warden.
- **PL1, item 2.** PL1-R4, src/city/play.ts, gather() (called by placeWord): while the door is not solved and he is within its reach, weigh the word's place from a point about 2 m back toward the lens (z minus 2 along fx, fz) instead of from him, so the row lands on the court floor. Not tried by anyone: look at a still at both sizes. If the row still cannot be read, findPlace in src/city/word-place.ts, which only tries places from 1.3 m ahead of him, has to allow rows beside him.
- **PL1, item 3.** PL1-R5, src/city/play.ts, town(): both tests `pageState === 'loose'` become `!!catcher`.
- **PL1, item 4.** PL1-R9, src/city/play.ts, tickPage: `drop = .26 * pageS` becomes about `.16 * pageS`, so the page's top edge meets the bird's feet. The number is a suggestion: look at one still.
- **PL1, item 5.** PL1-D3, src/worlds/first-words-play.ts, PLAY_SOURCES, the row with id 'lily': reach 1.6 becomes 2.1. Then walk up to it once and see "leaf" come.
- **PL1, item 6.** PL1-R2, src/city/play.ts, shining(): the first test becomes `if (t.gone || t.members.some(m => m.body.frozen) || !t.members.some(...)) continue;`.
- **PL1, item 7.** PL1-R3, src/city/play.ts, caught(): add `root.getObjectByName('Mira’s festival letter')?.scale.setScalar(1);` (the name has a curly apostrophe), so the page is not drawn too large for one frame.
- **PL1, item 8.** PL1-R6, src/city/play.ts, dressPage: while the page is brought (`catcher?.at !== undefined && catcher.k - catcher.at > CATCH.hold`) let the wanted size be 1, so pageS eases down as it nears his side. Optional: keep about 1.2 if the page gets lost at 844x390.
- **PL1, item 9.** PL1-D4, src/city/play.ts, tickPage, a catcher that stands still: in both lines that hold the page at `hp.y + C.m.body.height * .9`, use `hp.y + Math.max(C.m.body.height * .9, sizeAt(C.m).hi + .25 * pageS)`. Suggested, not tried: look at one still with a tower.
- **PL1, item 10.** PL1-R10, src/city/play.ts, tickLow (CM2's function). As the door opened at 844x390 a large bell frame, probably the older bell that follows him, stood between the lens and him and covered the doorway. In the test that sets `off`, `d < (h?.off ? 1.8 : 1.4) + r * .6` becomes `(atDoor || d < (h?.off ? 1.8 : 1.4) + r * .6)`, with, before the loops, `const atDoor = problems.some(P => P.p.id === 'door' && Math.hypot(z.x - P.p.at[0], z.z - P.p.at[2]) < P.p.reach);`. The other tests stay: only a thing nearer the lens than he is, and in the line to him, draws in. Suggested, not tried: open the door with a bell at 844x390 with an older bell behind him, and look at one still. If the frame stays, see whether the `r > 2` test leaves it out.

### Batch 2, from the review of WK1 (the words he knows)

The papers' note: All in experiments/bellweather-arcade/src/city/play.ts. Line numbers are of 23 Dec and may have moved. "Still" is the kind of a word that should only stand there; the thing carries it in t.natures.

- **WK1, item 3.** WK1-R3, first line of checkPage() (line 883): `if (t.natures?.includes('still')) return false;`.
- **WK1, item 4.** WK1-R4, town() (line 95), first thing inside speak(): `if (townT === Infinity) return;`.
- **WK1, item 5.** WK1-R5, say() (line 145). A joined name whose last word is painted lost its picture. In place of `const head = heads[heads.length - 1] ?? null;`:
  `const named = heads[heads.length - 1] ?? null, tail = named?.includes(' ') && !isThing(named) && kinds.kindOf(named).kind !== 'still' ? named.split(' ').pop()! : '';`
  `const head = PAINTED_TAILS.has(tail) && isThing(tail) ? tail : named;`
  with `const PAINTED_TAILS = new Set(['moon', 'hat', 'ball', 'tree', 'house', 'bridge']);` beside isThing. Keep the short list: a rule for every painted last word would make a dog of "hot dog". This code is written from reading, not run. Say full moon, top hat, beach ball and Christmas tree once.
- **WK1, item 6.** WK1-R24, tickKinds() (line 1455): `if (clock > hisLine) bark(line, 2.4);` in place of `bark(line, 2.4);`. The line about the eaten food cut his line for the next word off after a tenth of a second.
- **WK1, item 7.** WK1-R7, dropLetters() (line 699): `chars = (text.normalize('NFC').match(/\p{L}\p{M}*/gu) ?? []).slice(0, 16)` in place of the A to Z strip. Then say one Hindi and one Russian word after the loss and see whether the blocks can draw the letters.

### Batch 2, from the review of SB3 (words in the picture)

- **SB3, item 1.** SB3-R2, src/city/play.ts, lettersInSight() (about line 723). People may cross a fallen word after 5 s while it is still full size, because freshWord() sets newest = null at PLAY_STONES.view and the hold reads the same variable. Keep one of its own: `let sight: typeof newest = null;` declared beside `newest`, set together with it in land() (about 714) and stones() (about 752). In lettersInSight() use `sight` in place of `newest`, and set it to null when every block has (b.k ?? 1) <= PLAY_STONES.settle.to, or when clock - sight.at > PLAY_STONES.view + 3. Leave freshWord() as it is.
- **SB3, item 4.** SB3-R14, src/city/play.ts, flare() (about line 1470). The pink mark is lost against the orange awning: markSprite(mark, '#fff6ea', .62) in place of HOLO.warn. Its plum edge is already in the drawing. Small.

## Batch 3

### Batch 3, from the review of CM2 (the lens)

The papers' note: From the review of CM2. Line numbers are today's; go by the function's name. Nobody has run these mends.

- **CM2, item 2.** CM2-R14, src/city/play.ts, frameShots, the line marked "the least way round him": the turn counts `/ Math.PI * 1.5`. Weigh it more, so that a clear side within about 90 degrees wins, and lower MAKING.rate (125). The review gives no numbers. A suggestion, not tried: 3 in place of 1.5, and a rate of 100; at 100 a half circle would take over 3 s and run into the answer at MAKING.answer, so lower the rate only once the shorter side is really chosen.
- **CM2, item 3.** CM2-D3, the red kite that is grey and see-through. The main mend is QM2's (AS1-R1, the recolour line in src/dream/dream.ts): not yours. Besides, in the same line of frameShots as item 2, add a small cost for a side whose lens looks toward the sun, as commitNear in src/first-run.ts already does (`N.light`). Then one still of "a red kite" as the first making at both sizes.
- **CM2, item 4.** CM2-R6 (the rest of D1222-05), src/city/play.ts, intoNear (513-519). It returns unless there is exactly one thing and it flies or floats. Give a thing that stands, and more than one, a clear place on the ground in the open side of the picture, a little beyond him; they go to their own places when the shot is over, as the kite does. Look at "a house" and "two kites" as the first word aloud.
- **CM2, item 5.** CM2-R18, src/city/play.ts, clearOf (521). As the near shot ends the kite eases home and is seen edge-on for half a second at 1920x1080. Put it at its resting place, turned to the lens, on the frame of the cut. From reading, not tried: after `settleAt(q.m, q.home)` add `if (q.m.place) q.m.holder.position.copy(q.m.place); q.m.face = undefined;`, since tickPlaces then turns it straight to the lens.

Still to come from the CM2 worker as exact lines (it writes them in `_scratch_review/cm2/for-QM1.txt`): tickLow for a made thing right by the lens (WL1-R14, PL1-R10), closeOnBoth coming nearer (CM2-R15), the lens on the gardener as she speaks (TS4-R14), the flower's shot (AS1-R21), and perhaps the path from film to play (CM2-R11).

### Batch 3, from the review of AS1 (the made things)

The papers' note: Line numbers are today's checkout. The lines in 1 to 3 are AS1's and were seen in its build copy, except where it says otherwise. The rest are proposals from reading the code; nobody has run them.

- **AS1, item 4.** `src/city/play.ts:1152`, the bird by its word after the loss lies on the paving with its wings held open (AS1-R2). Hang it in the air under its word and beat its wings: in its `anim` keep the turn and replace the `b.body.position.y` line with `b.body.position.y = 1.1 + Math.abs(Math.sin(t * 2.1)) * .03; stirMade(b.body, MADE_MOVES.bird, { t, speed: 0, mode: 'hover', phase: 0 });`. Then one still after the loss, at (3.4, -2.4).
- **AS1, item 5.** `src/city/play.ts:94-95`, a bystander's remark is painted over the new thing (AS1-R15). `townAt` is the made thing's own place plus 1.6 m. Use the nearest shown person of `folkAll` who stands clear of the thing (say 2.5 m or more from it) and is in the picture, about 2.1 m above their ground; keep the thing's place only when there is nobody.
- **AS1, item 6.** `src/worlds/first-words-play.ts:126` and `src/city/play.ts:549` (AS1-R20). Move 'Oh, it has eyes.' and 'Does it bite?' from PLAY_TOWN.made into a list of their own, `alive`, and draw on it only for a letter creature (`!t.painted`) or for dragon, dog, cat, bird and fish. If CT1's answers have replaced these remarks by then, leave it.
- **AS1, item 7.** `src/city/play.ts`, the `many` loop in act (AS1-R25). The copies hang in one band. After `const p = placeFor(A, sizeAt(mm), t.props);` and before settleAt: `if (airy(t.props)) { const up = (i % 3) * 1.1; if (outOf(A.lens, { ...p, y: p.y + up }, sizeAt(mm)) <= 0) p.y += up; }`
- **AS1, item 9.** `src/city/play.ts`, makePainted (AS1-R5). Made things cast no shadow. Set castShadow on the solid meshes of what stands still on the ground (tree, house). The shadow map is redrawn only when something asks (`src/main.ts:183`); if play.ts has no way to ask, leave this for SV1 and say so.

A tenth may come from CM2: the flower's shot (AS1-R21) is in play.ts, but its cause is not found yet.

## Not yours

`src/dream/dream.ts`, `src/first-run.ts`, `src/painted-life.ts` and `src/worlds/first-words-run.ts` are QM2's. The recolouring of a painted model ("a red kite") is there. Everything else in the game belongs to the worker whose mark is on it. No git, no subagents, nothing deleted, no outside services, no `npm install`; `bash tools/probes/room.sh 4` in front of every type check and build; never rebuild your copy while one of your probes runs on it (`build.sh` empties `out/` first); send every program's output to a file and read the file; never search a whole drive.
