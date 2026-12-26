# Readers over the seal's picture after four measured rows (SB3)

26 December 2026, written by the supervisor at 07:21. Three readers (Opus) went over SB3's change of 26 December (the tide, the words while he chooses, the shared painter's way of letting a line go, the opening light), each from one angle: the shared painter and every caller of it (PAINT), the tide through a whole round (TIDE), the words while he chooses, at the seal and at the pool (WORDS). A second reader then tried to refute each finding from the code (workflow `read-sb3-seal-picture`, run `wf_3675e06b-cee`). 6 findings; verdicts in the table. All by reading: nothing here was seen on the running game. The change is landed as it stood; these rows go back to the builder.

| id | severity | what a player meets | second reader |
|---|---|---|---|
| TIDE-1 | would notice | **The high tide's new thin sheet appears in a single frame, about 1.6 m long, and at the end of the round goes out in a single frame** | confirmed |
| PAINT-1 | might notice | **Each line leaves an empty bar of paint on screen for about half a second after its words have gone** | confirmed |
| WORDS-1 | might notice | **After two lost tries at the seal, the biggest word on offer is "shut", which he cannot say; the winning "open" is the small second one** | confirmed |
| WORDS-2 | might notice | **From the second try on, the speakers' lines and the touch mark stay stepped back through the seal's whole sentence, though touching the door is what he needs** | confirmed |
| WORDS-3 | unlikely to notice | **The seal's own word is written small and thin at the start of a retry, when he has nothing on offer** | confirmed |
| WORDS-4 | unlikely to notice | **The ring brightens in one frame just as it closes, when the seal gives way or sets him back** | confirmed |

## TIDE-1: The high tide's new thin sheet appears in a single frame, about 1.6 m long, and at the end of the round goes out in a single frame

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** Every normal round. (a) He beats the first (low) tide with anything but a ride, so the next is the high one (TIDE.next only names 'ride' -> pull; anything else is high). The low water has drawn home to 0, and on the next frame the high tide's gather begins. (b) He loses to the high tide: it draws home to about .56 m, and on the next frame the high tide gathers again. (c) He beats the high tide as the last one: a strip about .56 m deep stays at the seal's foot for the 4.4 s of the closing line, then goes out in one frame when the round ends.

**What the player meets.** At the start of the gather, a foam-edged sheet of water nearly 6 m wide and about 1.2 to 1.6 m deep is suddenly lying on the paving before the seal. It does not run out, and the wave then rises slowly out of it. After a loss it jumps outward by about a metre. His eye is already on the seal, because it has just written its line there. At the end of the round the last strip of foam blinks out. Before this change the sheet was not drawn for the high tide at all, and the wave grew from height 0, so nothing popped.

**Proof (first reader).** seal-contest.ts, tick(): for 'high', `F = part === 'gather' ? 1.45 : ...` is constant through the gather, and `lead = Math.min(PLACE.out + .2, F + (part === 'gather' ? .15 + .55 * e : .75)) * (part === 'home' ? 1 - .25 * k : 1)`. At gather k=0, e=0, so lead = 1.60. At home k=1, F=0, so lead = .75*.75 = .5625. `W.a.value = a` is 1 throughout with no fade, and `sheet.visible = id !== 'pull' && lead > .03`. The low tide's home ends at F = lead = 0 (sheet hidden). settle() calls go('gather') and the next tick sets {id: shape, part: 'gather', k~0}, so the sheet goes 0 -> 1.60 (after low) or .56 -> 1.60 (after high) between two frames. For (c): settle() calls go('last') without changing the tide, so `at` stays {high, home, k: 1} while tide.tick runs each frame until clock >= endAt (4.4 s), then tide.set(null) sets sheet.visible = false at once. HEAD had `sheet.visible = id === 'low' && F > .03` (line 93), so the jump is new. The builder's notes do not mention the start of the gather.

**Where.** `src/city/seal-contest.ts` line 104

**Smallest mend (first reader).** In the `lead` expression only (leave F and api.front alone): let the gather run out from the seal, e.g. (F + .15 + .55 * e) * ease(Math.min(1, k * 4)), and let home reach nothing, i.e. replace (1 - .25 * k) with a factor that is 1 at k=0 and 0 at k=1, such as (1 - k * k). Both ends then meet at 0 for low -> high, high -> high and the closing line.

**Second reader.** I found no guard, fade or reset that prevents it.

(a) Low to high. The last 'home' tick (line 326) has k=1 and calls settle(). settle() sets shape to high through nextTide() (anything but 'ride' gives 'high') and calls go('gather') with t=0. That frame still draws low/home with F=0, so the sheet is hidden. On the next frame line 314 sets {high, gather, k about .003}. F is then the constant 1.45 and lead is 1.45 + .15 = 1.60. W.a is 1 and sheet.visible is true, so the sheet goes from 0 to 1.6 m in one frame. The breaker mesh is hidden until H > .05, so nothing covers it.

(b) High to high after a loss. Home at k=1 gives (0 + .75) * .75 = .5625, and the next frame gives 1.60.

(c) Last band beaten with the high tide. go('last') leaves the tide at {high, home, k:1}. Line 313 keeps ticking it for 4.4 s, so a strip about .5 m deep stays drawn. Then tide.set(null) sets sheet.visible = false in one frame. This case does not arise if the last tide was the pull.

HEAD line 93 had sheet.visible = id === 'low' && F > .03, so the high tide's sheet and both jumps are new with SB3.

One correction to the finding: it is not true that nothing popped before. The wave's dark floor shadow (shade 1.5, shadeK 1 at gather k=0) already appeared in one frame at the same place. It is a soft dark patch. The new part is the bright foam-edged water over it. How strongly the pop reads is for the running game to show, but the one-frame jump is certain from the code.

**Mend after the second reading.** The proposed mend is right in kind: change only `lead`, and leave F and api.front alone. Its gather ramp is a little slow, though. With k*4 the breaker (z about 1.4, drawn from k of about .1) would stand ahead of the sheet on dry stone for a moment, because lead is only about .57 there. Use k*8, which runs out in about .6 s of the 5 s gather and has lead at about 1.45 by k=.1:

const lead = id === 'high' ? Math.min(PLACE.out + .2, F + (part === 'gather' ? .15 + .55 * e : .75)) * (part === 'gather' ? ease(Math.min(1, k * 8)) : part === 'home' ? 1 - k * k : 1) : F;

The home factor 1 - k*k is good. It starts at 4.1, which matches the end of the run, stays close to F on the way back, and reaches 0 at k=1. That mends (b) and (c) as well. The wet stone is unaffected, because soak keeps its maximum and only starts drying once lead is under .3.

## PAINT-1: Each line leaves an empty bar of paint on screen for about half a second after its words have gone

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** Whenever a painted line ends by drying: a townsperson's greeting after it has been read, one of Zip's thoughts, one of Mira's spoken lines with nobody speaking next. It does not happen when the same speaker's next spoken line follows, at a cut, or for the action mark, because those lines are deleted at once.

**What the player meets.** The words are gone 0.38 s after the line starts to leave, but about three quarters of each stroke is still there with nothing written on it. It is still about half its length at 0.5 s and is gone at about 0.9 s. On a line of two or three rows that is two or three blank coloured bars beside the speaker's head. Before the change, the words and the paint under them left together, so an empty stroke was never seen. This is worked out from the numbers in the code, not from watching it. The builder looked only at the seal, so it should be watched once on a two-row town line before being called wrong. It may be acceptable as the intended look.

**Proof (first reader).** HUD_SAY.b has out: 1.0 (src/worlds/first-words-hud.ts line 37), so `gone` is in seconds. In drawPaint, word alpha is `1 - smooth(gone / .38)`, which is 0 at 0.38 s. The paint edge is `back = 1 - Math.max(0, gone - .25) / .75 * 1.4`: 0.76 at 0.38 s, 0.53 at 0.5 s, and it reaches -0.2 (not drawn) at 0.89 s. The old word alpha was tied to the same edge as the paint: `smooth(clamp01((1 - gone * 1.4 - uq) / .25 + .4))`.

**Where.** `src/kit/air-letters.ts` line 469

**Smallest mend (first reader).** Keep the words fading together, but let the paint thin with them. Multiply the stroke's globalAlpha while leaving by something like `1 - .7 * smooth(gone / .5)`, or start the drying at about 0.1 instead of 0.25. The total leaving time does not need to change.

**Second reader.** The empty paint happens in the code as described. Whether it looks wrong or like paint drying is a matter of taste that only a look can settle.

How it is reached: HUD_SAY.b has out: 1.0, so `gone` is in seconds. When a line's owner stops sending it, sync() sets leaving = true and tl = 0, and place() holds the line where it is. drawPaint is then called every frame until tl > out + .6.

The words (air-letters.ts line 491): alpha is 1 - smooth(gone/.38), which is about .11 at 0.30 s and 0 at 0.38 s. The words are effectively gone at 0.3 s.

The paint (line 468): back is 1 until 0.25 s, .76 at 0.38 s, .53 at 0.5 s, and passes -.2 at about 0.89 s. Line 474's gradient keeps everything left of about back - .15 at full strength. Line 479 draws it with globalAlpha = L.dim, which has no leaving term. L.alpha does fade (line 582), but it is only reported in `drawn` and never applied to the paint. `back` does not depend on the row, so every row shows its blank bar at the same time.

Nothing prevents it on an ordinary line. The exceptions are a same-speaker voiced follow-up (deleted in sync), a pinned touch mark (deleted in sync), dismiss(), and a cut after the line has been read (line 311 sets tl to out, so nothing is drawn).

Before SB3 the word alpha used the same moving edge as the paint, so a wholly blank stroke did not occur.

Weight: this is the order the builder intended (comment on line 490, and TASK-SB3-NOTES line 181: 'its words now go together, then the paint dries back'). It is brief, clears itself and hides nothing, so it is a polish matter and not a blocker. What to look for on the running game: a two-row or three-row town greeting or Mira line ending with no next line, from 0.3 to 0.8 s after it starts to leave.

**Mend after the second reading.** One place is enough: line 479. While a line is leaving, `back` is at most 1, so the whole-stroke shortcut on line 470 (back >= 1.2) is never taken. Make line 479 `g.globalAlpha = L.dim * (L.leaving ? 1 - smooth(gone / .55) : 1)`. The paint is then at about 23% when the words reach 0 (0.38 s), about 2% at 0.5 s and gone by 0.55 s, and the words still leave together, so the cut-off look of AS1226-01 does not return. The finding's other suggestion, starting the drying at 0.1 s, is too weak alone: about 56% of the bar would still stand blank at 0.38 s. Its first suggestion (1 - .7 * smooth(gone/.5)) works but leaves a faint blank bar at 30% until the drying edge has passed.

## WORDS-1: After two lost tries at the seal, the biggest word on offer is "shut", which he cannot say; the winning "open" is the small second one

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** At the seal, let it finish "the way stays shut" twice (or be set back and come again). On the next try touch the keeper's door while it says "the" or "way". When it says "stays", his words come up.

**What the player meets.** "shut" stands level with the newest word, largest of all (.094 of the view's height), unlit and not sayable. "open", the only word that wins, hangs below it at .062, two thirds of that size and no larger than the newest word. A tap, 2 or typing still says "open", so it can be won. The largest word being unsayable is older than this change, but the change widened the gap (the first went from .082 to .094, the others stayed at .062) and moved "open" further down (step .108 to .122). It is the reverse of what the change set out to do, and it meets the player who is already struggling.

**Proof (first reader).** inward-ring.ts:185 gives the leading size by rank alone: `const f = gh.rank === 0 ? first0 : L.other`; `usable` is not asked. inward-place.ts:462 lifts tied words to rank 0 only when `!api.forceOpen`, so never at the seal. seal-contest.ts cuts the duel to its last exchange (`SEAL.exchanges.splice(0, SEAL.exchanges.length - 1)`), whose only answer is "open". I ran the game's own ngram.ts, seal-duel.ts and inward-rules.ts with the pool probe's starting text. Door heard after the "the" or "way" beat, his words after "stays": one loss before, `open2 shut1?`; two losses, `shut2? open2`; three, `shut3? open2` (? = cannot be said). A tie goes to the pair read first, which is "stays shut".

**Where.** `src/kit/inward-ring.ts` line 185

**Smallest mend (first reader).** While `lead` is on, give the leading size (and its larger pearl) to the first usable word instead of rank 0, falling back to rank 0 when none is usable. Leave order and key numbers alone. Only the pool's rules depend on rank, so nothing else moves.

**Second reader.** I ran the game's own ngram.ts, seal-duel.ts and inward-rules.ts with SEAL's last exchange, a ribbon of 8 and the pool's lines read. Two losses, then the door touched after "the" or "way", gives `shut2? open2` after "stays". Three losses give `shut3? open2`. One loss gives `open2 shut1?`, which is fine. The cause: each "stays shut" is read into his engine too (seal-duel.ts `pair` reads both). The door's seven words push "shut" off the 8-word ribbon, and it is not a met word, so it is unusable. inward-place.ts:462 lifts ties only when `!api.forceOpen`. inward-ring.ts:185 sizes by `gh.rank === 0` without asking `usable`, so "shut" is drawn at .094 and "open" at .062, below it. "open" can still be tapped, typed or said with key 2, so this is a wrong emphasis and not a block. The wrong order is older than SB3; SB3 widened the gap.

**Mend after the second reading.** The proposed mend is right. A smaller one in a single place: on inward-place.ts:462, while `api.forceOpen`, pass rank 0 to the first usable ghost and at least 1 to the others (leave the ranks alone if none is usable). In the ring, `rank` is only used for sizes (starting size, `f`, pearl scale). List order and key numbers come from the index `i`, so tap, digits and typing do not change.

## WORDS-2: From the second try on, the speakers' lines and the touch mark stay stepped back through the seal's whole sentence, though touching the door is what he needs

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** Lose one try at the seal without having touched the door (say nothing, or say "boat" or "long"). Watch the next try from its first word to its last.

**What the player meets.** From the seal's first word to its last (three beats of 4.2 s, about 12.6 s) the hanging line within reach is drawn at 38% of its strength and its E mark or finger ring is gone. The words offered instead ("long", "stays", "shut") do not win. The way to win is to touch the door and hear "stays open", and the invitation to do that is what faded. It is full again between tries and during the seal's first beat, and E or a tap still works throughout. On a first try it dims only while "the" is the newest word.

**Proof (first reader).** inward-place.ts:461 sets `aside` to 1 whenever any of his words is usable and the newest is not old. Line 322 multiplies the line by `(1 - .62 * aside)`; line 330 needs `aside < .5` for the mark. Running the real rules with nothing touched, second try: after "the" he can say `long`; after "way", `stays`; after "stays", `shut` (still on his ribbon from the first try). So a word is usable on every beat and `aside` never falls until the try ends. First try: `long` after "the", then none after "way" and none after "stays".

**Where.** `src/city/inward-place.ts` line 461

**Smallest mend (first reader).** Do not step back a speaker he has not yet heard in this duel: leave `aside` out of the line's opacity and the mark's test for a source whose `turn` has not moved since the duel began. Or keep the dimming of the line but let the mark show.

**Second reader.** The same run with nothing touched. On the second try after "the" he can say boat and way, after "way" stays, after "stays" shut. All are usable because the first try's words are still on the 8-word ribbon. The newest word is not old once the seal has spoken, so `aside` (inward-place.ts:461) goes to 1 at the seal's first word and holds until the try ends. Line 322 then draws the hanging line at 38%, and line 330 (`aside < .5`) removes the mark. None of those words wins: seal-duel.ts `overrides` carries it on to "shut", and only "open", heard from the door, answers it. On a first try it dims only while "the" is newest. E, a tap on the line and a tap on the door do not read `aside`, so touching still works. This is the change's intended step-back applied where the speaker is the only way forward. How far the 38% line can still be read needs a look in play.

**Mend after the second reading.** The proposed test (a source whose `turn` has not moved since the duel began) misses a later try. A door heard in an earlier try has fallen off the ribbon and must be touched again, but its `turn` has moved, so it would still be dimmed. Use the existing `stands(ws)` instead: apply `aside` to a source's line and mark only when that line's words already stand on his ribbon (at least 4 in a row). After the door is heard it steps back while he chooses "open". Otherwise it stays lit with its mark.

## WORDS-3: The seal's own word is written small and thin at the start of a retry, when he has nothing on offer

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** Lose a try at the seal without touching the door, then watch its face while its first word "the" comes up for the next try.

**What the player meets.** "the" comes up a fifth smaller and about a third fainter for its whole 4.2 s, though no word of his is on the ring for it to give way to. It rights itself; nothing stays dim.

**Proof (first reader).** seal-place.ts:76 takes `his` from `o.inward.ghosts.some(x => x.usable)`. Those words are worked out every frame, also after `settle()` has put the row away (inward-place.ts:455). The ring offers nothing then (line 462 tests `!rb[rb.length - 1]?.old`), and `aside` on line 461 has the same test, but `lean` does not. In the run the ribbon ends on "shut" after a loss and `the` is usable after it.

**Where.** `src/city/seal-place.ts` line 76

**Smallest mend (first reader).** Expose one value from inward-place.ts for "he has a word on offer" (the condition on line 461) and use it for both `aside` and `lean`.

**Second reader.** It happens, but not on the first retry. `lean` (seal-place.ts:76) asks only `ghosts.some(usable)`, without the `!old` test that the ring (line 462) and `aside` (line 461) both have. After one loss the ribbon ends on "shut", but nothing has yet been read after "shut" (the run shows an empty list), so "the" is drawn in full. The pair "shut the" is read only when the seal says "the" on that retry (`o.zip.read(c + ' ' + w)` in `beat`). From the third try on, or on coming back after being set back, `the` is usable during the first beat. The seal's "the" is then drawn at 80% size and 68% strength for 4.2 s with nothing of his on offer. It rights itself. Very slight.

**Mend after the second reading.** As proposed: expose one "he has a word on offer" value from inward-place.ts (the condition on line 461) and use it for both `aside` and `lean`.

## WORDS-4: The ring brightens in one frame just as it closes, when the seal gives way or sets him back

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** The moment the seal gives way after "open" (its breath before it opens), and the moment a third loss sets him back.

**What the player meets.** The hairline of the ring jumps to about 2.2 times its brightness, the ribbon to 2 times and the gold lights at its foot to 2.5 times in one frame, then all fade out in under half a second. It is a small blink round him as the picture should go quiet.

**Proof (first reader).** `win()` and `lose()` in seal-place.ts set `o.inward.forceOpen = false`. In the same tick inward-place.ts:461 sets `ring.lead = api.forceOpen` (false), with no easing, and passes `open` false. The ring is still fully open then (`k` falls by 2.2 a second). In inward-ring.ts lines 170 and 173 the factors `lead ? .45 : 1`, `lead ? .5 : 1` and `lead ? .4 : 1` switch at once. Read in the code, not seen in play.

**Where.** `src/city/inward-place.ts` line 461

**Smallest mend (first reader).** Let `lead` go false only once the ring has closed: `ring.lead = api.forceOpen || (ring.lead && ring.openness > 0)`. The pool is too far off to open the ring in that half second.

**Second reader.** `giveWay`/`win` and `lose` run from `later`, whose timers fire at the top of inward-place's tick (line 448), before line 461 sets `ring.lead = api.forceOpen` in the same tick. `forceOpen` stays true through the whole "won" wait, so the ring is fully open (k = 1) at that moment. Then `want` is false, `open` goes false, and k falls by 2.2 a second (about .45 s). In inward-ring.ts the factors .45, .5 and .4 on the hairline, ribbon and known-word lights are plain ternaries on `lead`, so they jump at once to 2.2, 2 and 2.5 times. The old beads take .58 whatever `lead` is, so they do not jump. After a third loss he is moved back in the same moment, which will largely hide it. Whether anyone sees it at the win needs a frame-by-frame look at the ring in the first 0.2 s after the seal starts to give way.

**Mend after the second reading.** The proposed line is correct and is the smallest: `ring.lead = api.forceOpen || (ring.lead && ring.openness > 0)`.

## Read and found sound

I read the whole air-letters.ts diff and file, and followed its callers. This was by reading only; nothing was run.

**Callers.** createAirLetters is used only in src/hud-world.ts, for the game's one layer and for the warm-up at load. That layer draws speech, Zip's thoughts, the goal thought, toasts, town greetings, the action mark, labels and the bells. paintRow is also used there for the menu tabs and sliders, and the change does not touch it. say-line.ts (his typed line) has its own drawing. Labels and bells use drawLabel, which is also unchanged.

**How long a line stays.**
- The paint is fully gone at 0.89 s, against 0.86 s before.
- The line's record is still dropped at out + 0.6 s.
- `alpha`, `leaving` and `drawn` are unchanged. So everything that waits on a line or keeps clear of it (main.ts lineUp, play.ts, play-guesses.ts, the ring's `speaking` boxes, the word dimming) behaves as before.
- The words now go sooner overall. The left end used to stay readable until about 0.78 s; now all of it is gone by 0.38 s. Only the right end lasts longer than it did.

**A line replaced by the same speaker's next.** A spoken line is deleted at once in sync(), so there is no overlap. Zip's thoughts are the exception and do dry while the next arrives. The two are readable together for less time than before, and the new one is placed clear of the drying one.

**The Warden taking his words.** This does not go through the painter. It is done in the world by play-loss.ts, and at the seal by takeWord in seal-place.ts, using their own meshes. No look or count depends on the drying.

**Mira's last line that hangs.** It is written by mira-welcome.ts through its own `air.write`, not this painter, and hud-world.ts says so where it reads her box. It is unaffected.

**The seal's own words.** hud-world.ts skips any line the seal writes on its own face, so those are not dried here.

**Goal line and prompts.** A finished goal is dismissed at once. The action mark is always pinned, so it is deleted at once and never fades.

**Lines cut short.** On a camera cut, read or drying lines are dismissed. A line whose read speaker has left the picture is also dismissed. Neither passes through the new fade.

**Taps.** The lettering canvas has pointer-events: none, and the real buttons sit apart from it. A fading line cannot catch or block a tap, and choice buttons follow the same boxes as before.

**Title and credits.** They have no createAirLetters call.

**One small thing, not a finding.** The far tip of the stroke drops to about 35% in the first frame of leaving, as it did before, and now holds there for 0.25 s. It lies mostly in the padding past the last letter.

Read from source only; nothing was run.

- Rules: api.front is still F (film for the pull). Every test in the round (waits, stop, first, meet, the offer page, his look) reads tide.front, wet() or onStone(), and none reads `lead`. PLACE.out is unchanged. He is not caught earlier and no made thing is struck sooner. set(null) now zeroes api.front, but the page is hidden when away or done, and the first gather tick sets front again before the run reads it.
- Wet stone: `damp` is held at 1 only while a low or high sheet is out, then falls to 0 over 14 s. The tide ticks while he is away, during the closing line and after the round is done, so it dries and root.visible goes off. `soak` resets when dry. A saved game or later start past the seal goes through skip() with damp 0, so nothing is left wet. set(null) clears the shade, film, wet, crumbs, sheet and wave.
- Foam round his legs: `him` is o.zip() refreshed every tick, and the sheet's flag is recomputed every tick. It goes off when he is .5 m or more up (a boat, a thing, a leap) or off the sheet.
- Quieter water behind him: projected with the drawing camera and the current render viewport just before the draw, zero when he is behind the lens, when no one is given, or when the high wave has no height. The low roll never gets it.
- The pull: sheet and breaker are both hidden, and lead is 0. The stone's damp layer is weighted by (1 - wet), so the pull's own dark stone and lines draw as before. No uniform is left unset, and every height division in the breaker has a floor (max(.3, hh), max(.35, ...)). The new crest height stays above 0 along its length.
- First use: the same materials as before, only longer shaders. The game's start-up compileAsync(scene, camera) goes through hidden objects too, so I found no new compile when the tide first comes.
- Quality tiers: nothing in the new tide look is switched by tier.
- Draw order: stone 2, sheet 3, wave 3 (nearer, so after the sheet), drops 4. This holds with the sheet raised to .085.

I read the whole of the diff's parts for the ring, the seal and the pool, and the working inward-ring.ts, inward-place.ts, seal-place.ts, seal-contest.ts, seal-duel.ts, inward-rules.ts and ngram.ts. I ran the word rules in a scratch script (no game, no browser) and looked at the builder's two "choosing" sheets at 844 and 1920.

- The pool: `lead` is false there and every new size, count, dimming and gap hangs on it, so the pool's ring keeps its old sizes, spacing and lettering. `aside` is 0 there too.
- Can the word to pick lose its letters? No. The "at most three", "none twice" and dimming rules touch only words already on the ribbon. Words on offer are a separate set, always lettered, and the newest ribbon word always keeps its letters while it is live.
- Picking: tap, number key and typed word go through the same list as before. The tap box follows the drawn word with the same 30 px slack, and the key number is still its place in the list. The stick never picked words.
- "stays" twice: only his own offered word can be picked. The seal's ink and the ribbon's words take no tap, and his offers hold each word once, so the wrong one cannot be chosen.
- Coming forward again: `aside`, `lean` and `lead` are worked out afresh every frame. After a pick, a loss, a win or a set-back they return to normal. A saved game that is already past the seal sets `forceOpen` false. I found nothing that stays dim for good. The tide's round runs before the duel, so the tide striking him never meets this state.
- The opening light at .36: that glow is used only while the seal opens. The shut seal, its pale air and the Gate do not use it, and a saved open seal is hidden.
- 844x390: with the lens behind him the leading word, the newest and the three kept words stand inside the picture, to his right and over him, clear of the stick. The fourth word on offer (only after "the") now falls just under the foot of the picture; it already hung half off it before, and it is never a word that wins. The first word over the woman on the seat is the builder's own open row, so I have not listed it.

## 26 December, 09:20: all six mended and played (supervisor's note)

SB3 mended the six rows and played whole rounds on the RTX at High, muted, at 1920x1080 and 844x390, every word typed (build `b-e747a32a9c63`): low tide then the pull (boat, then lily), and low tide then high (kite, frog lost, boat), then the argument with two tries lost, the door touched, "open" said and the seal opened. The supervisor looked at `quality/sb3/round-choosing-1920.jpg` and `round-high-tide-runs-in-844.jpg`.

- TIDE-1: only `lead` is ramped; at 844 the sheet runs out from under the seal in about half a second and draws home with the water.
- WORDS-1: after two lost tries, with the door touched, "open" is the big word and "shut" is small; the leading word also takes the first place in the fan (it sat over the woman's head).
- WORDS-2: each hanging line steps back on its own; the door keeps its line and its E mark until he touches it.
- PAINT-1: the stroke fades with its words (`air-letters.ts`, every painted line in the game).
- WORDS-3: one value, `api.offers`, drives both the lines stepping back and the seal's `lean`.
- WORDS-4: the ring keeps its sizes until it has closed.

Not seen, or open: a two-row line leaving in the town (the four town lines caught each took one row; the two-row pair is from the seal, same painter); once, on an earlier build, the boat lost to the high tide after a lost frog and held in three later rounds with the same words (cause not found, that run's contest log not kept); at 844 his small second word still touches the face of the woman on the seat. The pull was looked at for the first time: no fault seen.

