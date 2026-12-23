# SB3: review for landing (24 December 2026)

**Verdict: land, with notes.** Nothing found by reading blocks it. Land it together with QM2's `src/dream/dream.ts`: without that, the new keyboard mark on a phone is drawn and a tap on it does nothing. Three faults for the next round and one nit are below.

## What was read

The notes, the brief, INDEX.txt, both status searches, and whole diffs of the fourteen files whose added lines name SB3, plus `dream.ts` and `piece-wheel.ts`. The new `src/kit/hand.ts` and the two new probes. In the working copy: `play-guesses.ts` and `dream.ts` whole, and the parts of `hud-world.ts`, `say-line.ts`, `inward-ring.ts` and `play-problems.ts` that matter. The seven sheets `quality/sb3/r2-*.jpg`. Nothing was run.

## Files

Stage whole (every changed hunk is SB3's; lines with no mark are plainly the same change):

- `src/kit/hand.ts`: new, SB3's. `air-letters.ts` and `say-line.ts` import it, so it must be in the same commit.
- `src/kit/say-line.ts`: the marks HN1, MI1, PH1 there are fault ids inside SB3's own lines.
- `src/kit/bead-look.ts`, `src/kit/inward-ring.ts`, `src/city/quiet-signs.ts`.
- `src/kit/marks.ts`: two comments only, no change in what runs.
- `tools/probes/sb3-more.mjs`, `tools/probes/sb3-phone.mjs`: new.

Stage by mark:

- `src/hud-world.ts`: all hunks are SB3's except the last, `@@ -616,9 +687,9 @@`, which is UI1's (two comments). No hunk is mixed. The unmarked lines are the bodies of SB3's functions (`tendFan`, `fanWords`, `madeNow`, `dimWords`, `sayGround.rects`), so staging only lines with a mark would break the file: stage whole hunks.
- `src/kit/air-letters.ts`: `@@ -138`, `-148`, `-165` are UI1's; `@@ -1`, `-188`, `-427`, `-454`, `-486`, `-556`, `-577` are SB3's. No hunk is mixed.
- `src/city/inward-place.ts`: SB3 has `@@ -3,7 +3,7 @@`, one line of `@@ -213,11 +214,12 @@`, and `@@ -383,7 +386,7 @@`. The hunk at -213 is MIXED: the `flyGlyph` line is SB3's, the `if (api.sealed ...)` line in `touch` is WL1's (from TS4). `@@ -74`, `-173` and `-362` are WL1's.
- `tools/probes/lib/player.mjs`: SB3 has one line, alone in `@@ -184,6 +244,7 @@`. The `VL_LOOK_FIRST` lines are the supervisor's, in `@@ -44,7 +48,23 @@`. `@@ -122` holds a supervisor line and a WL1 line. SB3's hunk is clear of all of them.

Not SB3's now, though the index names it:

- `src/city/play-guesses.ts` (`@@ -133`): QM1's line, made from SB3's decision.
- `src/city/play-problems.ts` (`@@ -311`), `src/city/play-rides.ts` (`@@ -40`): QM1's lines naming SB3 faults.
- `src/city/play.ts`: QM1's lines (`@@ -588`) naming SB3-R2.
- `src/run/warden.ts`: QM2's and MF2's rewrites of lines with old SB3 comments.

## Depends on

- **QM2**, `src/dream/dream.ts` lines 138 to 151 (`onKeys`, `takeKeys`): needed for the mark to work, not to compile. QM2's side is written with optional calls and works without SB3.
- Not needed to compile: MI1. `hud-world.ts` reads `window.__vlMira` only if it is there. The other way round, `src/city/mira-welcome.ts` line 7 imports SB3's `sayGround`, so MI1 waits for SB3.
- `lettersOfLight` with `stroke`, `inputMode` and `viewAt` are not on any other task's added lines.

## The two questions asked

**Can the swap case lose a player's sentence? Yes.** `src/city/play-guesses.ts` lines 132 and 134.
1. The player has typed "a red kite over the". A tap on a bead of the last sentence replaces that text with the last sentence (line 132). The typed words are gone.
2. The player picks a bead, then types more. A tap on any lit word then sends the OLD sentence with one word changed (line 134). The line's present text is never looked at.

**Does the code agree with "a ghost word never sends by itself"?** Only when no bead is picked. Line 134 runs before the row is looked at, so with a bead picked a tap on a ghost word sends at once. The comment on line 136 says "never", which is not true for that case. The lines are QM1's file and the case was kept on purpose; the loss of typed words was probably not.

## Defects

1. **Fix next round. `src/hud-world.ts` line 561 (`dimWords` at 393).** A word glowing on a thing can stay unseen. `dimWords` runs only when some speech is on screen or has just gone. State: the say line is open over a glowing word, the last spoken line finishes drying (that last pass marks the word as covered), and the player then shuts the empty line without speaking. The early return at 561 skips `dimWords` from then on, so the word stays out until somebody speaks again. From the same cause, a say line opened in silence does not dim the words under it. Calling `dimWords()` in the early return as well would mend both.
2. **Fix next round. `src/kit/say-line.ts` line 111.** On a phone the keyboard may not come back. The mark is hidden while a finger has asked for it and the hidden field has the focus. On Android, putting the keyboard away with the back key normally leaves the focus in the field. With "a red ki" on the line there is then no mark, and a tap on his chest sends the half sentence. From what is known of the browser; needs a real phone.
3. **Fix next round. `src/city/play-guesses.ts` lines 132 and 134 (QM1's file).** The swap case above.
4. **Nit. `src/kit/say-line.ts` lines 67 to 71.** Line opened by a finger, real keyboard beside the screen, D held to walk: the first press is written, the held-key rule at line 62 never sees it, and the repeats write "ddddd".

## Standing points

- Targets at 844x390: the notes admit none under 44 px. By reading, the microphone's and the keyboard's marks each have a radius of at least 22 px; where they meet, the nearer wins. With the brush face at about 25 px that leaves each roughly 53 to 55 px wide. The face's true size was not measured. A lit word takes a tap within 36 px of its middle.
- The keyboard mark is on the line only while it is open on a touch screen, so it is not a permanent button.
- No new spoken lines, no reworded lines, no new facts about the world. The new kit code names none of the game's people or places.
- No key, token or address seen. No diff shows a whole file changed by line endings.

## The sheets

`r2-scene-844`, `r2-scene-1920`: lines stand clear of faces. `r2-made-844`, `r2-made-1920`: Hindi and Russian words are lettered with weight; some lines still lie on the very large made word. `r2-gap-844`, `r2-shell-844`: lines readable. `r2-keys-1920`: the say line lies across "bridge" and "cloud", and the lit words still have grey boxes; it was taken before the last change, so it shows the fault and not the mend.

## Not verified

- The last piece was never seen running, by the notes' own word: the keyboard mark, the held W A S D rule, the ink-edged lit words, and how the words make room for Mira's page. Its queued check was withdrawn at 00:08.
- Whether a real phone's keyboard comes up, whether the line stands above it, whether its send key sends.
- Types and build (nothing was started).
- Whether `TASK-SB3-NOTES.md` and the sheets are already known to git: the status list does not cover them.

## Second reader

Read only, nothing run. Read: every SB3 diff, `hud-world.ts`, `say-line.ts`, `hand.ts`, `play-guesses.ts`, `quiet-signs.ts`, `piece-wheel.ts`, `input-mode.ts` whole, the relevant part of `dream.ts`, both new probes, the notes, two sheets (`r2-keys-1920`, `r2-made-844`).

1. **Holds.** `src/hud-world.ts` line 561 (a glowing word stays out). `u.under` is written only in `dimWords()` (line 395), the early return skips it, and `byLens` (`quiet-signs.ts` line 54) keeps the word out for as long as `under` is true. Nothing else clears it until something is drawn again.
2. **Holds, and is wider than written.** `src/kit/say-line.ts` line 111 (the keyboard mark does not come back). `asked && holds()` stays true if the phone leaves the focus in the field. See Missed 1: the first typed letter hides the mark by a second road too. Browser behaviour, not tried on a phone.
3. **Holds.** `src/city/play-guesses.ts` lines 132 and 134. Line 132 overwrites the typed text. Line 134 sends the old sentence with one word changed, without reading the line, and it runs before the row is looked at, so a ghost word sends too. So yes, a player's sentence can be lost, and the code agrees with "a ghost word never sends by itself" only when no bead is picked. Both lines are already committed; SB3's landing neither adds nor worsens them.
4. **Holds (nit).** `src/kit/say-line.ts` lines 69 to 71. The first press is taken by `again`, never by the rule at line 62, and the repeats are written. Until QM2's `dream.ts` lands, a line opened by a mouse click is opened the same way, so it happens on a desktop as well.

## Staging risks

- `src/hud-world.ts`: `stage.py` splits with no context lines (`-U0`) and leaves out hunks with no mark. One SB3 hunk is then unmarked: the `const G = window as unknown as ...` line in `ground()` (working copy line 323). Leaving it out still compiles by reading (an unused type field stays), but the file would not match SB3's. Name it by hand. The last hunk (two comments, UI1-R17) is UI1's.
- `src/kit/air-letters.ts`: `paintRow` hunks at old lines 138, 148 and 165 are UI1's. The rest are SB3's and marked.
- `src/city/inward-place.ts`: with `-U0` the "mixed" hunk splits cleanly (the `flyGlyph` line is SB3's, the `api.sealed` line WL1's). `inked`, `viewAt` and `preV` are not on any added line of another task.
- `tools/probes/lib/player.mjs`: one SB3 line (working copy line 247), its own hunk, far from the supervisor's `VL_LOOK_FIRST` lines. Stage by mark, never whole.
- `src/kit/say-line.ts`: whole. HN1, MI1 and PH1 there are fault ids. Needs `src/kit/hand.ts` (new) in the same commit.
- `src/kit/bead-look.ts`: whole. Its new import `lettersOfLight` with `stroke` is not on an added line of TS4's `piece-wheel.ts` diff, so TS4 is not needed.
- `src/kit/inward-ring.ts`, `src/kit/marks.ts` (comments only), `src/city/quiet-signs.ts`: whole, no foreign line.
- `sb3-more.mjs`, `sb3-phone.mjs`: new, SB3's. `sb1-watch.mjs`, which the first imports, is not in the status list, so it is committed.
- No diff is a whole-file line-ending change. No secret seen.
- Depends on QM2's `src/dream/dream.ts` (`onKeys`, `takeKeys`) for the mark to do anything. Not needed to compile.

## Missed

1. **Fix next round.** `src/kit/say-line.ts` lines 111 and 119, with `src/kit/input-mode.ts` line 14. Any `keydown` that is not Escape sets the mode to 'desktop'. A phone's own keyboard also sends `keydown` (Android Chrome sends one for each letter, as 'Unidentified'). So after the first typed letter `inputMode.touch` is false: the line is no longer held above the keyboard (`floor` goes back to the full height) and can glide down behind it, and the keyboard mark is not drawn until a finger touches the picture again. The notes say the line stands above the keyboard; by reading, that is true only until the first letter. From known browser behaviour; needs a real phone.
2. **Fix next round.** `src/city/play-guesses.ts` lines 124 to 137, with `src/dream/dream.ts` line 147. Both listen for `pointerdown` on the window, and `stopPropagation` does not stop a second listener on the same object. A tap on the new keyboard mark that is within 36 px of a lit word's bead takes the keys AND puts that word on the line. The microphone's mark had the same fault before.
3. **Nit.** `src/kit/say-line.ts` lines 62 to 63. The held-key rule waits 260 ms, and a repeat of the key cancels it. On a PC whose key repeat starts sooner (the shortest Windows setting is about 250 ms) a held D may still write "dddd".

Targets under 44 px at 844x390: the notes admit none. By reading, the two marks have a radius of at least 22 px each and split the space where they meet. Not measured.

Not verified: types, build, a real phone, and the last piece running (the keyboard mark, the held key rule, the ink-edged words beside Mira's page). `r2-keys-1920.jpg` shows the old grey boxes and the line across "bridge" and "cloud", so it is no proof of the mend. The status list does not cover `TASK-SB3-NOTES.md` or `quality/sb3`: check that they go in.

## Final verdict

Land with notes, together with QM2's `dream.ts`; nothing found blocks it, and typing on a phone must not be called working until a real phone has shown it.
