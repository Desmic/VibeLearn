# A reader over three landings of the evening (9d88adb, 78a54e1, 95dcd25), 26 December 2026

One reader each (Opus 5.6), by reading the files as each commit leaves them; nothing was run. A second reader went over
every finding. The brief: only what stops the level or what a player would notice. Workflow `wf_88035180-679`.

## `9d88adb` (ST4): after the seal the Gate comes when he walks on; the way back; "many kites"

**No findings.**

Not findings: Nothing worth listing.

Checked and fine:

Read by code only, from commit 9d88adb; nothing was run.

1. Seal to Gate. With a word waiting over the water, walking past z -55.2 calls drop() and the state becomes 'over'. wallHolds is then false, and first-run.ts calls toGate in the same tick, because sealOpenAt is still set (both in play and on Continue at 'seal'). A "ride" already asked for is answered before that line, so the drop does not steal it. The other ways in also reach the Gate or the ride: state 'back' returns to 'armed', then goes out again or drops; an open say line or a ride under way only delays it; saying nothing still drops from 'armed'. The new line is guarded by !again, so after the credits it never fires.

2. The kite after the credits. The rail stops him at 5.1 m, inside the 5.7 m limit. The new rule needs him slow and pushing at the kite for .3 s, by stick or keys alike. E, "ride" and a touch on the ring take separate paths and still work. Walking home does not meet the rule.

3. Back to safe ground. A finished game reached by Continue keeps `at` = 'end', so he gets the nearest of the four 'end' grounds. In the first sitting placeOf already gives 'end'. A new game starts with `at` null (or the place it was continued from), so an old save does not leak in. Scenes still answer 'stay'. From the ride, the stone isle or a waiting kite, wallLeave runs first and the wall is ready again.

4. `anew`. Thing.t is never reset, so the age cannot go negative. Both ways of "many" set it. After one of the many goes out, the rest are older than the 'waits' state, so they do not go out one after another. After the credits, "many" said in the court is not sent out when he later walks to the edge. "many" said to the single one already lent out is refused, as before.

5. `keeps` on the wall's picture uses the same path in main.ts as the other held pictures.

## `78a54e1` (SB3): at the gap's edge a drag turns the view at once; the landing isle takes his shadow

**3 findings, all confirmed by the second reader.**

### gap-edge-1: On a phone, the thumb resting on the stick blocks the look drag: the old fault G-LENS-1 is still there with two thumbs

- Kind: a player would notice. Second reader: confirmed.
- What the player does: Touch, any size. Walks to the gap with the left thumb on the stick, eases it back to the middle without lifting it, and stands there. The edge's picture comes. He then drags with the right thumb to look round.
- What the player meets: The picture does not move with his drag. His next step swings the view to where the drag had gone. This is exactly what the commit set out to mend.
- Proof, by reading: One finger only is remembered: `held ??= {...}` keeps the first one down, the stick's thumb (heard on `window` in the capture phase, before the joystick's own `stopPropagation`). `pull` asks `held?.id === e.pointerId`, so the look finger's moves never count. The stick thumb does not free the picture either: eased to the middle it is back near its press point (kit/joystick.ts moves its base only past R = 56 px), so its `hypot(...) > 8` is false. Meanwhile main.ts's canvas `pointerdown` sets `dragging` and its `pointermove` runs `yaw-=(e.clientX-dragging.x)*.004*lookK` under the held picture. `__vlLooked` does not help: it is set only in the `look:` handed to `hands.game`, not by a finger's drag. mira-welcome.ts does the same job with a map of fingers: `downs.set(e.pointerId, ...)`.
- The line: `const press = (e: PointerEvent) => { held ??= { id: e.pointerId, x: e.clientX, y: e.clientY }; }` (experiments/bellweather-arcade/src/city/gap-edge.ts)
- Smallest mend (a proposal until it is run): Keep a Map of fingers by pointerId, as mira-welcome.ts does, and in `press` leave out a finger that starts on the stick: `if ((e.target as Element | null)?.closest?.('.stick-zone')) return;`. This also mends gap-edge-2.
- The second reader: Followed in the landed code. `press` runs on window in the capture phase, before the stick zone's stopPropagation. So the stick's thumb takes the single `held` slot, and `held ??=` ignores the look finger. The canvas pointerdown still sets `dragging`, and main.ts turns `yaw` under the held picture. `__vlLooked` is not set by an ordinary finger drag, only by hands.game's look. It is narrower than stated: the resting thumb must be within 8 px of where it first pressed. If the thumb had pushed past 56 px, the stick's base has moved, its middle is no longer the press point, and the thumb's own next small move frees the picture (that is gap-edge-2). A short push eased back to the middle without lifting is still ordinary two-thumb play. Read from code only, not seen running.
- The second reader on the mend: No Map is needed. In `press`, leave out the stick's finger: `if ((e.target as Element | null)?.closest?.('.stick-zone')) return;` before `held ??= ...`. The look finger then takes the one slot. This one line mends gap-edge-1 and gap-edge-2.

### gap-edge-2: On a phone, a thumb still pushing the stick at the edge counts as a look drag: the picture starts to come and is taken away

- Kind: a player would notice. Second reader: confirmed.
- What the player does: Touch, any size. Pushes the stick toward the far side and keeps the thumb there after the ground's edge has stopped him: a push short of the rim, or a full push kept on after the leap off the edge has set him down again.
- What the player meets: After about half a second the lens begins to rise over his shoulder, then sinks back at the thumb's next small movement. When he lets go and stands there, the view of the drop and the far side does not come at all until he walks again. Before this commit it came and stayed.
- Proof, by reading: Pushing at the edge he does not move, so `stood = sp < .12 ? stood + dt : ...` passes `E.lens.still` (.45), `on` is true and `k` leaves 0. The stick's thumb is `held` from its press point, and to walk at all it must be over .15 * 56 = 8.4 px from there (kit/joystick.ts `dead = .15`, `R = 56`). So the `> 8` test is already met, and the first `pointermove` once k > 0 sets `freed = true`. Then `on = open && !freed && ...` is false and k runs back. Only `if (sp > E.lens.walk) freed = false` (.5 m/s) clears it; lifting the thumb does not. The leap off the edge (kit/leap-ask.ts) needs a push of .9 or more, and it is not asked again while the thumb stays out (`by !== 'stick'`), so he does come to stand there still pushing.
- The line: `if (k > 0 && held?.id === e.pointerId && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) freed = true;` (experiments/bellweather-arcade/src/city/gap-edge.ts)
- Smallest mend (a proposal until it is run): The same as gap-edge-1: a finger that starts in `.stick-zone` is never a look drag.
- The second reader: `stood` and `on` depend only on his speed, not on the push, so a thumb still pushing him against the ground's end starts the picture after .45 s. To push at all, the thumb must be over 8.4 px from the stick's centre, so a direct push already passes the `> 8` test against its press point. The first pointermove with k > 0 sets `freed`. `freed` clears only when he goes faster than .5 m/s, so lifting the thumb does not bring the picture back. A push under .9 asks for no leap. A full push leaps once and is not asked again while the thumb stays out (`by !== 'stick'`), so he can stand there still pushing. Before this commit nothing took the picture away in this state, so the commit brought it in. Read from code only, not seen running.
- The second reader on the mend: The same one line as gap-edge-1: `press` returns early for a finger that starts in `.stick-zone`. No Map is needed.

### gap-edge-3: Turning the word wheel at the gap takes the edge's picture away while he is choosing his word

- Kind: a player would notice. Second reader: confirmed.
- What the player does: Mouse or touch, both sizes. Stands at the gap with the edge's picture up, holds on Zip's chest to open the wheel of his words, and drags round it to find a word.
- What the player meets: As he turns the wheel, the camera leaves the view over the drop and goes back to the ordinary view behind him. It stays there after he has made his word, until he walks.
- Proof, by reading: The wheel can open here: pieces-place.ts `allowed = () => !o.busy()`, and play-rows.ts's `busy` names only hushed, riding, hop, the pool, the film and a scene. The edge's own `busy` does not name the wheel either, so the picture is up behind it. The wheel's drag is a press and a move (`if (wheel.isOpen) { e.stopPropagation(); ... down = {...} }`, then `wheel.turn(d)`). Both listeners are on `window` in the capture phase, and `stopPropagation` does not keep an event from other listeners on the same target, so `pull` hears it and sets `freed = true`. That drag turns no view, so there is nothing to free. play.ts says of the edge's picture: 'also while he types and once his word lies there: the drop, the answer and the far side are one picture until he moves'. The sister code in mira-welcome.ts leaves this case out: `... > 8 && !wheelBusy()) d.drag = true`.
- The line: `const pull = (e: PointerEvent) => { if (k > 0 && held?.id === e.pointerId && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) freed = true; };` (experiments/bellweather-arcade/src/city/gap-edge.ts)
- Smallest mend (a proposal until it is run): In `pull`, add `&& !(window as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy`, as mira-welcome.ts does.
- The second reader: The wheel can open at the gap: `allowed` is `!o.busy()`, and that busy does not name the edge's picture. By the lens numbers, his chest is inside the edge's picture, so it can be held there. The F key opens the wheel too. With the wheel open, pieces-place's onDown and onMove call only stopPropagation, which does not stop other capture listeners on window, so `press` and `pull` both hear the drag. Over 8 px sets `freed`, and the lens goes back over .7 s behind the open wheel. It stays away until he walks. The same stopPropagation keeps the press from the canvas, so main.ts turns no view and there is nothing to free. The edge's own `busy` does not name the wheel either. Read from code only, not seen running.
- The second reader on the mend: The proposed mend is right and small enough: in `pull`, add `&& !(window as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy`. `gate.busy` is true from the moment the hold fires until the wheel shuts, so it covers the whole drag. It is separate from the stick-zone line, and both are needed.

Not findings: The sun's place after "Back to safe ground" (SUN-1) is in the builder's notes as mended but not landed; I did not trace whether the landing isle's new shadow makes it show more.

Checked and fine:

By reading only; the game was not run. Nothing found that stops the level: `freed` only decides whether the edge's picture shows; walking, leaping, the word line and the crossing do not read it. It clears as soon as he moves faster than .5 m/s, so walking on, the crossing and "Back to safe ground" all reset it. Mouse drag on the canvas: one pointer, captured by the canvas, so its release is heard; the view goes back to the camera the drag is turning. Turn keys and a pad's stick reach it through `__vlLooked`. Typing on the line does not touch it. The listeners are removed in `dispose`. City: `receiveShadow = !!own` is set only on isles matched to INWARD_WAY.isles, each a draw of its own; the other isles are given false, which is the default.

## `95dcd25` (ST1): the court's drawn tops are his floor; the morning waits while he is on the rail; the two sitters

**No findings.**

Not findings: Not findings: (1) a letter block lying under his feet, or the low dais under the tree, also counts as aloft, so the Warden waits there with nothing on screen saying why, until he takes a few steps; (2) pushing from the long seat straight at the planter for .2 s carries him over it, as the rails already do.

Checked and fine:

Read from commit 95dcd25 only; nothing was run.

(a) The wait on `aloft`:
- **It ends.** In morning-clock.ts the call is stored (`owed ??= ...`). It fires at `if (owed) { if (t - upAt >= C.land) comes = owed; else out.held = 'aloft'; }`, and nothing clears `owed` while he is up. So any return to the paving for .5 s brings the Warden, even if the line is long since sent and empty. In that case `release('')` still whitens her line, and warden.ts `come` only asks that the phase is 'play'. Rides already went through this same path (`f.riding`).
- **Leap height does not stay stale.** On foot on the paving, leap-place `begin` resets the stand each frame through `leap.ground(...)`, and `end` ticks the pose. After a ride, a hold or a teleport, `release()` and the next walk frame bring it back to .13.
- **Made things do not leave it stale.** `feetY` goes back to null on stepping off, falling, leaping, or when the thing vanishes (ride-place.ts `walk`). The climber leaves 'up' and 'over' for 'fall' and then 'foot' when its body has gone. A bridge resets too.
- **Every kind of perch can be left by hand:** rail, bed, dais, planter, seat, letter, made thing, high stone. By walking off, or by `offRail` where something blocks him on a rail, the seat or the planter. Past the court's edge he is brought back.
- **Things made while up** land whole. `armed` is false while he is up, as it already was on a ride. The first-word (virgin) and carried-sentence rules are unchanged.
- **Continue from a save made while aloft:** `comeBack` teleports him to the saved safe ground. The clock is rebuilt with `hung` when her line was up, she writes it again, and the next word calls the Warden. Only the remembered call is lost.
- **Nothing else relied on the old cut.** The scene's 'come' step still closes the line, settles the half-made thing and places him. He is always on the ground when it runs.

(b) The tops:
- Steps between neighbouring tops are all within the .24 step: .965 to 1.135, 1.135 to 1.285, .965 to 1.2.
- The planter (1.2) is within the 1.2 m leap from .13. The seat and planter ranges match the drawn outline and the solids in facade.ts.
- The new low tops may lower the computed height of the long west rail's own solid, but the rail's own low entry still holds him at .965.
- The changed `ok` in the walk only lets him on to what is one step up.

(c) The sitters: `SitAnswer` has its `seatedHips` entry and is used the same way at benchA. The standing hip height is read once from the body, with a fallback.

(d) The stalls: `stallBoxes()` gives the same boxes `gather` used before. In Mira's lens a box that holds the point looked at is skipped, so she can still be framed beside a stall.

With the builders since 20:05 on 26 December: the three gap-edge findings with SB3 (to be seen by touch at 844x390), the two notes on the court with ST1.
