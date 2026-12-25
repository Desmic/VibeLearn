# Review of the title's world-glitch (task TG1), 26 December 2026, about 00:40

Unlanded change in the working checkout: `src/last-look.ts` (new), the lines marked (task TG1) in `src/title.ts`, `src/save.ts`, `src/main.ts` and `src/style.css`. Three readers (the picture; the title; the paths and the cost), and a second reader who tried to refute each finding by tracing the code. Nobody built or ran anything: these are readings. Run `wf_921dcfbc-0bc`. The supervisor had looked at the builder's stills at 844x390 and 1920x1080 before it (`quality/tg1/`).

Five findings, all confirmed by their second readers. Four are mended before landing; one is parked.

## R1 (picture; a player might notice; second reader: confirmed)

`src/main.ts:1590`

**Fault.** The gold button marks for things his hand can touch (a hoop with the letter E, a pad button, or a finger's ring) can be in the kept picture, so the title's tears can show a piece of the interface.

**Trace.** main.ts:1590 `signs` collects only objects named 'hand-mark' and 'sign-F'. A third painted hand sign has another name: kit/inward-ring.ts:251-258 `touchMark` names its group 'touch-mark' and toggles that group's own `visible`. It is built by city/ride-place.ts:88 `handTouchMark` and used in two places. (1) ride-place.ts:217-228 shows it beside any made thing that can be ridden, once it is at rest and he is near. (2) city/inward-place.ts:327-330 shows it at the head of the nearest speaker's line by the pool. Both draw in the scene on the WebGL canvas. In play, last-look.ts:48 waits only on the listed signs, so it does not wait for this one. On leaving, last-look.ts:35 hides only the listed ones. Likely case: he makes a dragon in the morning, stands beside it with the E up, and closes or switches the tab. keeping.ts `leave`/`close` calls look(true), then levelSave.set, `told` and leave(), which draws and keeps a frame with the E in it. The pool is the same while he stands near a speaker.

**Second reader.** I tried to refute this and could not.

1. The mark is not in the list. main.ts:1590 `signs` matches only 'hand-mark' (kit/hand-marks.ts:85) and 'sign-F' (city/pieces-place.ts:295). kit/inward-ring.ts:251-252 names its group 'touch-mark'. The wrapper from handTouchMark (city/ride-place.ts:88-91) has no name. Nothing renames either one.

2. The mark is drawn into the game's own canvas. It is made of meshes with depthTest off, under o.root (ride-place.ts:217) and under the inward root (inward-place.ts:327). It is not page HTML, so reading the canvas includes it.

3. A player can reach it.
- By a mount: tickOffer (ride-place.ts:218-231) shows it when a made thing with carries >= .5 is at rest within about 2.8 m. It needs phase 'all' and the default rides setting (play-rides.ts:90, 97). It is ticked at play.ts:810.
- At the pool: tickMark (inward-place.ts:328-331) shows it at the nearest speaker's line, ticked from inward-place.ts:462.

4. Neither path to a kept picture stops it.
- In play: keeping.ts:167 calls levelSave.set, save.ts:15 calls told, and last-look.ts sets `wanted`. lookAfterFrame then waits only on the listed signs, so it takes the frame with the mark in it.
- On leaving: keeping.ts:171-173 (`leave`/`close`) calls look(true). That skips the unchanged-save check and calls told, then leave(at). leave() hides only the listed signs and calls render(), which does not tick the marks, so the mark stays in the picture.
- `may()` checks only the title, film, lab and lost context.

5. It breaks the change's own stated intent. The last-look.ts header says 'the painted signs for his hands are left out too'.

The weight is small. The mark is about 8.5% of the view height by a mount, smaller at the pool, and shows only if a tear crosses it or in the short full-glass view after a strong glitch. The speakers' lines and his ring of words also stay in the picture, but they are part of the world, not button prompts.

**Smallest mend.** In main.ts:1590 add `||o.name==='touch-mark'` to the name test. This is safe: touchMark's tick sets that same group's `visible` to false once it has faded (inward-ring.ts:259), so the wait in play ends when he steps away. The leave path then hides and restores it like the others. If he stays beside a mount, the picture in play is only delayed, and the one taken on leaving still covers it.

**Supervisor.** Mend now: add the name to the list (sent to TG1).

## R2 (title; a player might notice; second reader: confirmed)

`src/title.ts:186`

**Fault.** After pressing Continue, about one time in ten, bright bands of the city flash across the black room for a blink after the monitor has already gone out: the SB1-D5 kind of sight, on the way back into play.

**Trace.** The Start path clears the running timers (title.ts, `timers.forEach(clearTimeout); timers.length = 0`). The Continue path (`act === 'continue'`, line 186 on) does not, so glitchLoop's next weak glitch, and the 15 s `watch`, stay armed. `leaving` is set at 1300 ms and stop() runs at 2100 ms. glitch() checks only `active`, `early` and `holdTill`, not `starting` or `leaving`, so one falling in those 0.8 s runs. With 5.5 to 12 s between weak glitches that is roughly 9% of Continues (my arithmetic, not measured). Before TG1 the tears were only inside the monitor, which `ui1-off` (style.css 847-848) shrinks to nothing in 0.42 s, so nothing was seen. Now through() draws `room`, a child of the root. style.css 845-846 turns the root black and hides only .title-rain and .title-desk; no rule hides .title-world. Once the monitor has shrunk, its getBoundingClientRect is a point at mid-screen while clientHeight is still full, so the bands start at mid-screen and run downward, matching nothing. They last 160-340 ms (520 ms for the strong one).

**Second reader.** I tried to find something that stops it and found nothing. The Continue branch (title.ts 186-189) never clears `timers`; the Start branch does (184). So glitchLoop (164, re-armed every 5.5-12 s, with a 35% second glitch 140 ms later) and watch (168) stay armed until stop() at 2100 ms. glitch() (148) returns only on !active, early() or holdTill, never on `starting` or `leaving`. A player pressing Continue on a built city takes this path; if early() is true, line 174 leaves at once and the fault cannot occur. With a kept picture, look.picture is set, so through(slits) (144) draws `room` at full root width and unhides it. `room` is a child of the root (137). `.leaving` keeps the root at opacity 1 on black (style.css 845), hides only the rain and desk (846) and shrinks only the monitor (847-848, fill both). No rule touches .title-world. After 0.42 s the monitor's rect is a point at mid-screen while clientHeight is unchanged, so the bands fall from mid-screen downward across the black for 160-340 ms (520 ms if it is watch's strong glitch). A weak glitch that starts just before 1300 ms also runs over the edge into the black. The odds of 0.8 s against a mean gap of 8.75 s, about 9%, are right as arithmetic; not measured. Reduced motion has no glitch, so it is unaffected.

**Smallest mend.** Beside style.css 846: `.title-screen:not(.over-world).leaving .title-world{display:none}`. It is better than a `leaving` test in glitch(), because it also cuts a glitch already running when the monitor goes out. The strong glitches at 0 and 600 ms end by about 1120 ms and are untouched.

**Supervisor.** Mend now: the one rule (sent to TG1).

## R3 (title; small; second reader: confirmed)

`src/style.css:836`

**Fault.** The one line that explains the eyes, '> zip.v15: …is someone watching me?', is washed over by the world picture for most of the time it stands.

**Trace.** watch() calls glitch(true), then writes the line into .title-console and clears it after 2200 ms. From 520 ms, through(null) draws the picture over the whole glass and adds `stays` for 1500 ms. `.title-world.in-glass` is z-index 1 inside the monitor; .title-console has no position or z-index, so it lies under it. tg1-sink holds the picture at .6 opacity, .45 at 0.6 s, and 0 only at 2.02 s. The `watched` rule (style.css 842) dims only the menu, name and sub, so before TG1 this line was at full strength from 520 ms on. Now it keeps about 40-55% of its contrast for the first 0.6 s of the hold, worse over a pale morning picture. In the builder's `strong1-after` stills the status line in the same place is legible but washed. Those stills do not show the console line itself.

**Second reader.** watch() (title.ts 168) fires glitch(true), writes the console line and clears it at 2200 ms. `starting` is false, so `watched` is set (161). At 520 ms line 162 calls through(null), which fills the whole glass, and adds `stays` for 1500 ms. style.css 836 gives .in-glass z-index 1, and 837-838 run it at .6, then .45 at 0.6 s, then 0 at 1.5 s. .title-console has no position or z-index in any rule I found (109, 468, 559, 579, 580), so it paints under the glass canvas. Line 842 does not dim it, so before TG1 it stood at full strength here. The picture therefore lies over the line from 520 to 2020 ms of its 2200 ms. The text keeps 40% of its contrast at the start and 55% at 0.6 s, then recovers over the last 0.9 s. So it is washed, not hidden, and worst over a pale picture. It needs a picture (kept or opening) and motion on, which is the normal case. 'Most of the time it stands' is a little strong: it is clearly washed for about the first second of the hold. Small, but it is the line that explains the eyes. How legible it is by eye would need a still of that moment.

**Smallest mend.** `.title-screen.watched .title-console{position:relative;z-index:2}`. The eyes and the tears come later in the monitor at the same z-index, so they still paint above it; the scan lines (z-index 3) stay on top.

**Supervisor.** Mend now: the one rule (sent to TG1). The hold itself stays for Desmic to judge.

## R4 (title; small; second reader: confirmed)

`src/title.ts:198`

**Fault.** A player who presses 'Start a new training run' and leaves during the film or the first untouched seconds finds the title still offering 'Continue: The quiet court', but its glitch now shows the opening court, not where they left it.

**Trace.** begin() calls forgetLook(), which removes LEVEL_KEYS.look at the press. onStart does not clear the level's save: main.ts 1595 calls save.clear() only when !levelRun(). keeping.ts 164 refuses to write a morning with nothing made and under 20 s of play while an older save exists. On reload savedGame() therefore still returns the old place, while lastLook() finds the save but no picture and falls to live(), the 'opening' picture. The brief asked for 'Start again' to clear the picture, and the builder's notes say the save stays (SV1-R1), so the picture and the save part company here.

**Second reader.** The path is real. begin() (title.ts 198) calls forgetLook(), which removes LEVEL_KEYS.look (last-look.ts 53). onStart (main.ts 1595) calls save.clear() only when !levelRun(), and a search of src finds no caller of levelSave.clear(), so the old save survives the press. During the film placeOf() returns null (keeping.ts 118) and look() writes nothing (161), even on pagehide. An untouched morning under 20 s is refused while an older save exists (164). With no levelSave.set, levelSaved.told is not called and no new picture is taken. On reload savedGame() (save.ts 34) still offers 'Continue: <old place>', while lastLook() finds the save but no picture and falls to live(), the 'opening' picture. The effect is mild: a clean picture of the city, the same one a new player sees, but not where Continue leads. It heals at the next save written. The builder did what the brief asked ('Start again' clears the picture) and noted that the save stays, so the mismatch comes from the brief meeting SV1's rule, not from a slip in the code.

**Smallest mend.** Drop forgetLook() from begin(), so the picture lives exactly as long as the save it belongs to. `place` is '' on a fresh page, so the new run's first save asks for a new picture (last-look.ts 41) and keep() overwrites the old one, or removes it if storage refuses. levelSave.clear() still removes it with the save. This changes the brief's wording and its check (c), so it is the supervisor's call; leaving it as it is would also be acceptable.

**Supervisor.** Mend now, and the brief's check (c) changes: the picture lives as long as the save it belongs to; Start no longer clears it (sent to TG1).

## R4 (the same, found twice): the paths reader's own trace of R4 (second reader: confirmed)

title.ts:198 begin() calls forgetLook(), which removes the picture at the press (last-look.ts:53). The save is not removed: main.ts:1595 clears only the old story's save (`if(!levelRun())save.clear()`), and TASK-TG1-NOTES.md says the save stays (SV1-R1). No new save or picture is written in the film (keeping.ts:115-121 placeOf gives null, and last-look's may() is false under vl-film), nor in a morning with nothing made and playT under 20 s when a save exists (keeping.ts:164). On return savedGame() offers the old place. lastLook() (last-look.ts:60-63) finds a save but no picture, so it falls to live(), the city from the film's 'rise' shot. The same begin() also runs on the old game's lab title (levelRun() false), where Start deletes the first level's picture although its save is untouched.

**Second reader.** The path is real, and I found nothing that prevents it.
- Start: every Start route goes through begin() (title.ts 'early', over-world and lab branches). It calls forgetLook(), which removes LEVEL_KEYS.look (last-look.ts:53).
- The save stays: main.ts:1595 clears only the old story's save, and only when !levelRun(). Nothing calls levelSave.clear() on Start.
- Film: story.ts:2056-2061 plays the film first and calls run.start only from film.onDone. Until then the run phase is 'off' and keepLevel has not been made (it is made in first-run.ts:346 via resume.ts:56), so nothing can write a save or a picture.
- Early morning: keepFrom(null) gives at=null. keeping.ts:164 returns false while no thing is made, playT < 20 and a save exists. This also holds on pagehide, because the check comes before the `leaving` test. So told() is never called.
- Next visit: savedGame() (save.ts:34) still offers the old place. lastLook() (last-look.ts:60-62) finds the save but no picture, so live() shows the city from the film's 'rise' shot.
Result: 'Continue: Past the water' stands beside a glitch of the opening court. A mistaken Start press is the likeliest way in, and SV1-R1 already lists that press as open.
Weight: small to noticeable. No progress is lost, and a new picture comes with the next save.
Note: the brief asks for this clearing ('"Start again" and a cleared save clear the picture', check c). The builder followed it, so the mend departs from the brief and the supervisor should agree to it.
The old-game half is true in code: begin() tests `lab`, not levelRun(). It needs an address without level=city or with play=old/beat, and play-local.cmd always sets level=city, so it does not matter to a player.

## R5 (paths; small; second reader: confirmed)

`src/run/keeping.ts:161`

**Fault.** A player who has finished the level, presses Continue, plays on in the court or goes to the Gate again and leaves, finds the title still glitching to the picture from the day they finished, not to where they just left.

**Trace.** After a finished game keepLevel starts with from 'end' (run/resume.ts:56), so `at` is 'end'. labDone is false in the new page, so placeOf gives at most 'seal' (keeping.ts:117-120). keeping.ts:161 returns before levelSave.set because rank('seal') < rank('end'), on every look including look(true) from pagehide and visibilitychange. levelSaved.told is called only from levelSave.set (save.ts:15), so neither the 20 s refresh nor leave() in last-look.ts:38-42 runs. This lasts until the lab scene is played through again in that sitting. The picture still agrees with the save, which is not moved either, so this is only a stale picture.

**Second reader.** The path is real, but it is narrower than 'finished, then plays on'.
- Same sitting as the finish: no fault. labDone stays true after goHome (gate.ts:104, 128, 131), so placeOf returns 'end' (keeping.ts:117), saves go on and so do the pictures.
- Later sitting: Continue runs resume.ts:56 with from 'end' because back.finished is set, so `at` is 'end'. labDone is false on the new page. comeBack puts him at the seal's ground (AFTER_END='seal'), and placeOf gives at most 'seal' (keeping.ts:120).
- keeping.ts:161 then returns false because rank('seal') < rank('end'). This is before levelSave.set, for the timer, pagehide, visibilitychange and now() alike.
- told() is called only from levelSave.set (save.ts:15), so last-look.ts:38-42 takes no picture until the lab scene has played again in that sitting.
The title therefore keeps the picture from the finishing sitting.
Weight: small. The save does not move either: Continue still reads 'The way on' and returns him to the same ground at the seal. The picture is a real view from his own finished game and does not contradict the row. It only misses 'where the player left it' for a finished player's later visits.

**Smallest mend.** None needed for this landing. Park it with the open decision on what follows the end (GT2 free play). If wanted now, the smallest is one line in keeping.ts look(), before the rank return: when `leaving && p && at === 'end'`, call levelSaved.told?.('end') (import levelSaved). It refreshes the picture as he leaves and does not touch the save. last-look's may() still keeps the lab and film out.

**Supervisor.** Parked with what follows the end; no row for TG1.

## What the readers settled with no finding

### picture

Read: last-look.ts whole; the TG1 diffs in save.ts, main.ts, title.ts and style.css; the brief and the notes; kit/save.ts; run/keeping.ts (the save writer); run/resume.ts; hand-signs.ts; kit/hand-marks.ts; the relevant parts of pieces-place, ride-place, inward-place, gate, lab-scene, opening-film, lab-first and title-first; main.ts render, tick, camera and pause; two of the builder's sheets (1920 morning and 1920 nothing saved). Nothing was run.

Settled by tracing, no fault found:
- Reading the canvas: the renderer is created without preserveDrawingBuffer (main.ts:155-158), but all three paths call drawImage in the same task as render(), so the drawn frame is there. The later packing works from the 2D copy.
- When it is taken: `may` is false under the title, 'title-first', the film's black and the lab ('vl-film', 'vl-lab', __vlFilm.playing). The run's white and black veils are page elements, not canvas (first-run.ts:81), so they cannot blank it. Speech and the say line are page canvases by default. During the film and the Warden's scene placeOf returns null, so nothing is written and the earlier picture stays with the earlier save. At the Gate the save still says 'seal' while a picture taken on leaving shows the Gate's isle: that is truly where he left.
- The extra render() calls: they advance the frame count, fades and resolution governor by one frame only. lookAfterFrame cannot recurse, because `wanted` or `opening` is cleared first. After 'from' clears camOverride the title's shot eases the camera back, behind an opaque title. No other caller in src holds camOverride at that moment; only debug hooks set it.
- Signs: hand signs go after 14 s at most, and sign-F goes when he moves or opens the wheel. The breathing ring after Mira's last line can stay up as long as he does nothing, so a pending picture can wait that long, but the leave path still takes one. A picture still pending as that ring fades could be taken in the first instants of the Warden's scene; it would show the same court, so I did not count it. Hidden signs are restored in `finally`, also on the early return.
- Leaving: keeping.ts writes on visibilitychange (hidden) and on pagehide; `told` fires inside that write. The 1.5 s guard stops a double picture. Coming back to the tab loses nothing. In the first second after Continue nothing is written and the old picture stays.
- Return to title and a quality change write while paused; the reload's pagehide then takes the picture.
- Storage: broken JSON, a missing picture, or a save whose place this build does not know all fall back to the opening view.

Not settled by reading:
- The cost of taking one in play (canvas copy, JPEG read-back, a synchronous localStorage write of up to about 240 KB, one scene walk). It happens at most once per new place or per 20 s, often just after he makes something. The builder did not measure it either.
- If storage refuses only the picture, forgetLook() also clears `place`, so the 20 s limit no longer holds and a new try follows every changed save (2 s apart at least). I left it out as a player who hardly exists.
- The word wheel is drawn in the scene, so leaving with it open puts it in the picture. The game treats it as part of the world, so whether that is wrong is a matter of taste.
- How a phone's browser behaves when asked for a frame as the page hides.

### title

Read: the full TG1 diff (title.ts, save.ts, main.ts, style.css), last-look.ts, the brief and the notes, title.ts from the start through buildTitle, title-first.ts, save.ts, the title rules in style.css, the SB1-D5 row, main.ts 1590 and 1595, part of run/keeping.ts and film/lab-first.ts, and two of the six still sheets (844 quiet court, 1920 morning). Nothing was run.

Settled, no finding:
- Glitch pattern: unchanged. The tear count, a, h, slip, clip-path, the 520 and 160-340 ms lengths, loop timing, `watched` and sfx.glitch() are the same expressions in the same order. New to the eye are the world behind the tears instead of flat #03230f, bands across the room, and the 1.5 s hold behind the eyes. `hold` and `holdTill` act only through the debug hook.
- SB1-D5: the fault was bands of the live finished city, with the page's pause mark, seen through a mask on the whole title. The mask stays off (style.css 832). The picture comes from the WebGL canvas, so page elements cannot be in it. Only T1 brings back something like it.
- Register: the slits use the monitor's padding box (clientTop, clientHeight), the same box the tears' inset:0 and clip-path percentages use, so heights match. The slip moves only the cloned text, not the picture. through() measures before the `glitch` class adds translateX(3px) skewX(-1deg), so the glass picture is up to about 10 px sideways of the room's at 1920x1080. The dark frame lies between them and I could not see it in the stills.
- Sharpness and cost: the picture is at most 960 px wide, so canvases in CSS pixels lose nothing at devicePixelRatio 1.5 or 2; at 1920 wide the picture is stretched twice and is soft. A glitch reallocates about 8 MB of canvas at 1920x1080 every 5.5-12 s; I did not measure it and expect it to be negligible.
- Hands: both canvases have pointer-events none and take no focus, so no click, key or focus is lost. The room canvas (z 0) lies over the rain, desk and chat and under the monitor (z 1). The glass canvas (z 1) lies over the menu, under the tears and eyes (z 2) and the scan (z 3). In a tear the cloned text is on top, so rows stay readable. During the hold the menu was already at .1 opacity before TG1.
- States: reduced motion and `early` never reach through(). With no picture yet, through() returns, the canvases stay hidden and the tears keep their old green. The non-lab title creates no look and appends no canvas. The Start path clears its timers. A resize during a glitch stretches the picture until the glitch ends, at most 0.5 s, or 1.5 s in the hold.
- begin(): all three onStart calls go through it, Continue never does, and I found no other new-run path from the title.

Not settled by reading: how it looks moving, T1 seen on screen (its frequency is arithmetic from the timers), and how readable the console line in T2 is over a real pale picture.

### paths

READ: last-look.ts, save.ts, kit/save.ts, title.ts (all but its last drawing helpers), title-first.ts and run/keeping.ts from line 85; the TG1 diffs of main.ts and style.css; main.ts render, tick, step, cameraUpdate, pause, loading order and title wiring; run/resume.ts; run/gate.ts 60-140; parts of first-run.ts, opening-film.ts, lab-scene.ts, hud-world.ts, kit/hand-marks.ts and the film data; the brief, the notes, the probe, and two of the six still sheets (844 nothing saved, 1920 quiet court). Nothing was run.

PATHS THAT HOLD
- First visit: the title shows the live court from the film's first sight of it. That is seconds ahead of the film, as the brief's item 3 asks.
- Start or Continue pressed before the city is built: no glitch, and no opening picture is taken.
- Continue left within about a second: nothing is written, so the old picture stays with the old save.
- 'Return to title' and a reload in play: both pass through pagehide, which draws one frame and keeps it. The import-time capture listener runs before keeping.ts's own.
- Leaving in the Warden's scene, the film or the lab: no new picture, or one no later than the saved place. I found no case of a kept picture showing a place the player has not reached.
- A quality change goes straight back into play with no title.
- title=0&run=... starts write no save without keep=1, so they do not touch the picture.
- Old game: lastLook() returns nothing, so its tears look as before. The one side effect is in P1.
- A save with no picture (every player who saved before this change) shows the opening court beside Continue until they next play and leave. That is the designed fallback.

OPENING FRAME: main.ts waits for the city and court (25 s at most), builds shaders, draws, and only then does the title become `behind`; the picture comes 40 frames later. The forced frame leaves the lens at the rise point, and the title shot eases back behind an opaque title. The film sets its own lens each frame, so I found no harm to its first shot. The painted interface is on a separate page canvas, so it is not in the picture.
NOT SETTLED BY READING: whether frame 40 on a slow device lacks late arrivals (the program gate holds back things added after the first picture; past 25 s the game opens with what it has). The builder's 'nothing saved' stills do not settle it either: tg1-look.mjs drew from the rise points with A.frame before the title took its picture, so the place was already warm. A plain first visit without that step would settle it.

COST
Exact from the code:
- Every frame: two false checks, or one behind() call if an opening picture was asked for and never taken.
- levelSave.set has one play caller (keeping.ts:167), at most every 2 s and only when something changed; loadVerified can also call it when it corrects a save.
- A picture is taken at each new place (ten in all), otherwise at most every 20 s, plus one on leaving.
- Each ask walks the whole scene once for the hand signs, and again on each save while a picture waits for a sign to go.
Estimates only, nobody has measured them:
- In play: one canvas copy on the frame, encoding mostly off it, then one localStorage write of up to about 240 KB as text. Probably a few ms on the laptop and perhaps a dropped frame on a phone.
- Leaving: one full render, a GPU readback and one to three synchronous JPEG encodes inside pagehide or visibilitychange. Perhaps 100-300 ms on a phone, repeated each time the app is put in the background after the save has changed or been rewritten. The save itself is written before the picture, so it is not at risk.

MEMORY: after the title goes, window.__vlTitle and the title object still hold the picture (about 2 MB at 960x540) and the two detached canvases (about 8 MB plus the glass at 1920x1080, under 2 MB at 844x390). That is too small for a finding; closing the picture and setting the canvases to width 0 in stop() would free it. The two import-time listeners only set a flag, in every game.

PROJECT RULES: nothing of this is in src/kit. Line endings are kept: title.ts 301/301 CRLF, save.ts 43/43 CRLF, main.ts 0/1677, style.css 0/850. Changed lines in main.ts, save.ts and title.ts carry the mark. In style.css only the comment heading the block (line 834) carries it; the four rule lines under it do not.

## Not settled by reading

- What taking a picture costs on the frame it happens (asked of the builder as a rough figure; a timed figure waits for the game alone on the card).
- The glitch in motion and its sound; a phone; Medium and Low.
