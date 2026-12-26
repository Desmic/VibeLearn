# Readers over the landed first minute (1a10b31)

26 December 2026, written by the supervisor at 12:30. Three readers (Opus) went over commit `1a10b31` as landed, each from one angle: can a player be stuck (STUCK), saves, Continue and later starts (STARTS), and what the rest of the level now meets (REST). A second reader then tried to refute each finding from the landed code (workflow `read-first-minute-landing`, run `wf_781a99b3-f8f`). 8 findings: 8 confirmed, 0 refuted, 0 cannot tell. All by reading: nothing here was seen on the running game. The ids here are this reading's own; the earlier reading of an earlier build is `review-FW1-first-minute-1.md`.

| id | severity | what a player meets | second reader |
|---|---|---|---|
| STARTS-1 | would notice | A player who reloads, loses the tab or changes the graphics quality during the first minute never gets the new first minute: Continue gives the old opening. | confirmed |
| STUCK-1 | would notice | If he stands 10 m or more from the child, looks back at them and says his first word, the camera swings off him and shows neither the child, nor the thing, nor Zip. | confirmed |
| STUCK-2 | would notice | With a pad the right stick does nothing while the child's picture is on, which lasts as long as his line waits. | confirmed |
| REST-1 | might notice | On a phone, a player who let the asking pass without saying anything finds no microphone on Zip's line afterwards, and it stays away until the first spoken or typed word is sent. | confirmed |
| REST-2 | might notice | After the asking, the sign for walking (WASD, or the pad's stick) goes out whenever anybody in the court speaks, and after two such cuts it never comes again. | confirmed |
| STARTS-2 | might notice | After Continue the child asks for the dragon again, although he has already made one, had it judged, and it is standing there. | confirmed |
| STUCK-3 | might notice | When the scene lets the child go far from the court's middle, they run home in a straight line through whatever stands between. | confirmed |
| REST-3 | unlikely to notice | If the asking ends while his empty line is still open, the row of words is drawn in two styles: "dragon", "star" and "bridge" on brushed strokes, "kite" and "cloud" as pearls. | confirmed |

## STARTS-1: A player who reloads, loses the tab or changes the graphics quality during the first minute never gets the new first minute: Continue gives the old opening.

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** First visit, no save on the device yet. The save is written from the first second of play: the 'not worth the save' rule only holds when an older save exists. From then on, any of these does it while the child runs, waves, asks or waits: a change of quality in Settings (the page opens again straight into Continue), a reload, or a phone dropping the tab and the player pressing Continue. It is the same when nothing at all has been said or made. A returning player with an older save meets it from 20 s of play on.

**What the player meets.** He stands at the start with the old opening. No child beside him, no run and wave, no near picture. His line opens by itself with the usual offered words, not the three. The child, from the ordinary place in the court, may later say the request in passing (the town's own turn 'ask-dragon', from 26 s), with no picture of it and no judging picture. The minute that explains the game is gone for good on that save, though he had done nothing in it. The level still goes on: Mira comes by her clock. The likeliest case is a first-time player on a slow device who lowers the quality in the first minute.

**Proof (first reader).** src/first-run.ts:323 `let line = F.start.line; const asks = !from && asksHere();` and :328 `if (!asks) later(line, () => { if (phase === 'play') play()?.openLine(); });`
src/story.ts:2045 `resumeLevel() { if (!run) return; beat = 'run'; run.start('back'); }`: `from` is 'back', so `asks` is false whatever the save holds.
src/run/keeping.ts:164 `if (p === 'morning' && !at && !k.morning!.things.length && k.morning!.playT < 20 && (levelSave.load() || fromLater(V))) return false;`: with no older save the last bracket is false, so an untouched morning is written at once.
src/main.ts:1319 `if(!title?.active&&story?.keepNow())straightBack.ask();` and :1596 `else if(story&&straightBack.asked){straightBack.done();story.resumeLevel()}`: a change of quality goes straight into Continue.
src/run/keeping.ts factsOf() keeps stage, last, given, page, playT, own, his, done, leaves and things: nothing of the asking.
By reading only; not seen on the running game. 'Never on Continue' is the builder's stated rule and is right for a morning in which something has been done. The fault is only that an untouched morning counts as one to come back to.

**Where.** `src/first-run.ts` line 323

**Smallest mend (first reader).** A morning in which nothing has been said, made or gathered begins from its start again, without the film. The saved ground for the morning is the start's own place, so he stands where he stood.

first-run.ts:14, add comingBack to the import:
`import { comingBack, whatStands, type Standing } from './run/keeping';`

First line inside `start(from?: string | null) {` (line 317):
`if (from === 'back' && asksHere()) { const m = comingBack()?.morning; if (m && m.mira === 'rail' && !m.done && !m.things.length) from = null; }   // nothing was done in it yet: the child asks him again`

The rest follows from `from` being null: the asking is built with `film: false` (it begins at 1.5 s, as with film=0), Mira is built, and `keepFrom(null)` runs. ask=0 and every Continue with something done stay as they are. One side effect: a second change of quality within 20 s of that start goes to the title instead of straight back, because keeping.ts:164 then sees the older save.

**Second reader.** Read in 1a10b31; by reading only, not seen running. The cause holds. keeping.ts looks every second, and its 'untouched morning' rule needs an older save (`levelSave.load() || fromLater(V)`). On a first visit the morning is therefore written about 1 s after hand-over, with nothing made. main.ts:1319 (a quality change) calls keepNow() then straightBack.ask(), and line 1596 goes to story.resumeLevel(), which is run.start('back'). Title Continue goes the same way. In first-run.ts:323 `asks = !from && asksHere()` is then false, so buildFirstAsk is never called and the old timed openLine runs. The save keeps nothing about the asking. The builder's notes do say 'never on Continue', but that rule is for a morning already under way. Here a first-time player who lowers the quality in the first minute loses the whole designed opening. The level can still be finished.

The mend works. `from` is a plain parameter, and everything after it follows from null: the start lens, openWelcome once, keepFrom(null) with no takeMorning, and film:false because __vlFilm.handed is absent on a reopened page. The clock's `done` counts every making, act and accepted line, so things eaten or given away also count as something done. The stated side effect (a second quality change within 20 s goes to the title) is right and harmless.

One small tightening: miraBack() also returns 'rail' for all of Mira's scene up to the chase. A player who has done nothing but already has her with him would be put back before she came. Adding `!m.leaves` keeps today's behaviour for that case.

**Mend after the second reading.** first-run.ts:14 `import { comingBack, whatStands, type Standing } from './run/keeping';` and, as the first line inside `start(from?: string | null) {`: `if (from === 'back' && asksHere()) { const m = comingBack()?.morning; if (m && m.mira === 'rail' && !m.leaves && !m.done && !m.things.length) from = null; }   // nothing was done in it yet, and Mira has not set out: the child asks him again`

## STUCK-1: If he stands 10 m or more from the child, looks back at them and says his first word, the camera swings off him and shows neither the child, nor the thing, nor Zip.

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** Stage 'line' (the child has asked, or he walked on with the line open). The player walks about 10 m or more from where the child waits, turns the view back toward the child, stands still and sends a word. The thing is then made between him and the child, so the child counts as already on the right side and does not run to him, however far away they are. A similar case: the child runs from more than about 21 m. The answer is let through after 8 s while they are still on the way, and the second framing (line 171) is taken round the far child.

**What the player meets.** When the making's own shot ends, the lens leaves Zip and goes to a point about 6 m from the child. From about 10 to 12 m apart it then looks sideways between the child and the thing. It holds there until the child has answered and 4.2 s more, with the verdict heard from outside the picture. It is the first answer in the game. A step or a drag gives the view back, so it does not lock him.

**Proof (first reader).** Landed src/run/first-ask.ts.
Line 130 (goAndSee): `off = Math.atan2(Math.sin(kids - to), Math.cos(kids - to)); if (Math.abs(off) < A.see.within && far() > 1.2) return;` has no upper limit on the distance, so no `dest` is set.
Line 170: `if (judges && !p?.makingShot && S > .1) { judges = false; if (still > .3 && looked > 1) frame('judge'); }`.
Line 102: frame('judge') calls seeBoth with the child's own place when there is no `dest`.
Line 85: every lens place is taken round the child, at most 6.2 m off: `const x = k.x + Math.sin(i * Math.PI / 16) * far`.
Line 98: `wide = Math.tan((r - l) / 2 / .94) / ...` turns negative once child and thing stand more than about 170 degrees apart seen from the lens. The place between the two then looks cheap instead of impossible, and line 99 aims at the middle, `yaw: a + (l + r) / 2`, about 90 degrees off both.
I ran the arithmetic of hold() and seeBoth() alone, outside the game, on open floor with nobody else about. At 16:9, 4 to 8 m apart holds child and thing. At 12, 15, 20 and 25 m the lens stands 6.2 m from the child at 36 degrees with child, thing and Zip all outside the picture (at 10 m in one of two cases). At 844x390 it starts at 12 m. Not seen in the running game.

**Where.** `src/run/first-ask.ts` line 130

**Smallest mend (first reader).** Line 130, so that a child who stands far off runs to him as they already do when the thing is on his other side:
`if (Math.abs(off) < A.see.within && far() > 1.2 && far() < 6) return;`
For a child still on the way after 8 s, or with no way to him, take no new picture round them. In line 171 add `far() < 8 &&` before `o.town.answeredBy === A.who`, and in line 170 change the condition to `if (still > .3 && looked > 1 && (dest || far() < 8)) frame('judge');`.

**Second reader.** The landed code does this. Line 130 of first-ask.ts returns for any far() > 1.2 m when the child and the thing lie within .85 rad of each other as seen from him, so no dest is set. Line 170 then frames round the child's real place. Line 85 only tries lens places up to 6.2 m from the child. In line 98, tan((r-l)/2/.94) turns negative once the needed angle passes about 169 degrees, so an impossible lens place gets a small deg and wins on cost. I re-ran hold() and seeBoth() myself on open floor, with the thing 2.6 m ahead of him. From 5 to 8 m the child and the thing are both in the picture. At 12, 15 and 20 m the child, the thing and Zip are all outside it, at 16:9 and at 844x390. At 10 m it fails in both 16:9 cases and in one of the two at 844x390. The child still answers from there: the dragon want has `sees: 30`, and the wait flag from `ask.holds` stops new turns. If no answer comes, the picture still stands until the 8 s limit. It can be reached: walking off during 'asks' or 'looks' moves the stage to 'line' with no upper distance, and nothing in 'line' brings the child to him. It is uncommon, because he must also look back toward the child. A step or a drag frees the view. The mend holds. Beyond 6 m the child runs to him by the existing path code (about 4 s from 12 m at 2.7 m/s), the answer already waits for that run, and frame('judge') uses dest while they are going. After 8 s line 170 drops the shot, and the far() < 8 guard in line 171 stops a new one round a distant child. No designed feature is lost. Judged from code and arithmetic, not seen running.

## STUCK-2: With a pad the right stick does nothing while the child's picture is on, which lasts as long as his line waits.

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** A pad player pushes the right stick from the moment the lens goes in over Zip's shoulder ('asks', 'looks') and all through 'line', until he takes a step. It happens again in the verdict's picture. On keys, Q and R do nothing in the verdict's picture, where the line is shut.

**What the player meets.** He tries to look round and the picture does not move. In stage 'line' the shot has no time limit, so the view stays fixed for as long as he stands. A mouse drag or a finger's drag frees it at once; the stick does not. Walking frees it.

**Proof (first reader).** Landed src/run/first-ask.ts line 51: `/** a walking key, a finger that pulls, the turn keys, a pad's stick */`, and line 52: `const busy = () => keys.size > 0 || [...downs.values()].some(d => d.drag) || performance.now() - (W.__vlLooked ?? -1e9) < 100;`.
Line 178 lets the shot go only on `still === 0 || looked === 0`.
In commit 1a10b31 nothing sets `__vlLooked`: `git grep __vlLooked 1a10b31` finds only those reads and two notes.
The landed src/main.ts line 1025 is `look:(right,up)=>{if(paused||ridePos)return;lastDragT=elapsed;yaw-=right*lookK;...`, with no time stamp. src/hands.ts lines 211 to 216 call that `look` for the pad in 'walk' and 'line'.
The setter exists only in the working tree's main.ts (task ST1, CAM-2), which has not landed.

**Where.** `src/main.ts` line 1025

**Smallest mend (first reader).** Land ST1's waiting change to that line:
`look:(right,up)=>{if(paused||ridePos)return;lastDragT=elapsed;(window as any).__vlLooked=performance.now();yaw-=right*lookK;` (the rest of the line as it is).

**Second reader.** In 1a10b31 the only source use of __vlLooked is the read in first-ask.ts (lines 35 and 52). main.ts, hands.ts, first-run.ts, play.ts and mira-welcome.ts never set it. hands.ts calls g.look for the pad's right stick in 'walk', 'line' and 'ring', and for Q and R when the line is shut. The landed main.ts look only changes yaw and pitch. While ask.lens gives a shot, cameraUpdate draws the shot and returns, so the picture does not move. The 'you' shot has no time limit in 'line'; only a step or a pointer drag clears it (line 178). The mend is right: the stamp makes busy() true, looked becomes 0 and the shot is let go. g.look is called only when there is real stick or turn-key input, so nothing sets it by accident, and nothing else in the landed code reads it. The working tree's main.ts already carries this setter at line 1025, so landing that change closes the finding.

## REST-1: On a phone, a player who let the asking pass without saying anything finds no microphone on Zip's line afterwards, and it stays away until the first spoken or typed word is sent.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** Touch screen, morning played from its start. The asking goes to 'over' (Mira gets the floor, or 60 s pass) before anything was said or made. From then on every opening of his line has no microphone mark, including under Mira's last line. If the player then makes things only with the wheel, it lasts much longer. madeAt is never set once the stage is 'over', and a wheel making raises `rows` and `made` but not `said`. Wheel makings are enough to let the Warden come, and after the loss `said` is not counted until his words are back at the seal. So the mark can be missing through the trap, the pool and the first word aloud after the seal. Not after Continue, because the page object is absent there.

**What the player meets.** His line opens with the keyboard mark only. A finger has no hold-to-talk key ('talk' has no touch sign, because the mark on the line is the way in), so a player who wants to speak cannot. Before the landing every line had the mark.

**Proof (first reader).** All from 1a10b31.

src/dream/dream.ts:126: `line.open(..., { mic: !!recogniserClass() && !((window as unknown as { __vlFirstAsk?: { first: boolean } | null }).__vlFirstAsk?.first) /* (task FW1) not on the first line of all: the browser's own question came down over the scene. Tab held still listens */, noKeys: !!play && touch });`

src/run/first-ask.ts:186: `get first() { return madeAt < 0 && !(o.play()?.his?.said); }`. It does not look at `over`.

src/run/first-ask.ts:151: `if (p?.his && p.his.made > 0 && madeAt < 0 && stage !== 'over') { madeAt = t; ...`. So madeAt stays -1 for anything made after the scene.

src/city/play-making.ts, sayLine: `if ($.phase === 'all' && !hers) { nSaid++; ...`. This is the only place `said` grows; makeRow in play-rows.ts raises only nRows (and nMade through the making).

src/worlds/first-words-hand-signs.ts: `/** (a finger has the microphone's own mark on the line) */ talk: { ..., touch: null, ...`.

The parent commit had `mic: !!recogniserClass()`. play-guesses.ts firstLine() already uses `!!A?.first && !A.over`; dream.ts does not.

**Where.** `src/dream/dream.ts` line 126

**Smallest mend (first reader).** In src/dream/dream.ts:126 withhold the mark only while the scene runs. Replace
`!((window as unknown as { __vlFirstAsk?: { first: boolean } | null }).__vlFirstAsk?.first)`
with
`!((A => !!A?.first && !A.over)((window as unknown as { __vlFirstAsk?: { first: boolean; over: boolean } | null }).__vlFirstAsk))`
The first line of the asking stays without the mark, as designed.

**Second reader.** All of this was read in 1a10b31. dream.ts:126 withholds the mark whenever `__vlFirstAsk.first` is true. `first` (first-ask.ts:186) is `madeAt < 0 && !said` and does not look at `over`. madeAt is only set while stage !== 'over' (first-ask.ts:151). `said` grows only in play-making.ts:85, in phase 'all' and when the line is his; makeRow raises nRows and calls onSaid but not nSaid. The page object stays on window after ask.end(), so `first` stays true into later phases. The scene can end with nothing said or made: Mira's floor, or 60 s in 'waits'. The builder's hands-off run did exactly that. A finger has no other way to hold and talk: HAND_FEEL.thumbTalk is false and the 'talk' sign has touch: null. After the first line that reaches the play's own say() the mark returns. A word given to Mira while she listens may not count, because her mySay can swallow it before say0. The earlier review says the mark is 'back from the second' line, which is false on this path. The mend works: the asking's own lines stay without the mark as designed, and from 'over' on the behaviour is what it was before the landing. A line that opened during the asking and stays open into Mira's scene still has no mark until it is reopened, because micOn is fixed at open. That is acceptable.

## REST-2: After the asking, the sign for walking (WASD, or the pad's stick) goes out whenever anybody in the court speaks, and after two such cuts it never comes again.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** Keyboard or pad, for a player who has not walked 1.6 m yet, for example one who stood still and let the child come to him. The first showing is in the 'waits' stage and is cut when the child's request starts, which counts as one. Once the asking is over the sign may come once more, about 60 s after that cut. Any bark at that moment (a townsperson, or Zip's own remark) makes `walks` false and takes it down. If it had stood for more than .3 s, that was its second and last showing.

**What the player meets.** The walking keys appear for a moment, vanish as somebody says a line, and never return. Before the landing, and with ask=0, speech did not touch this sign and each showing stood its 14 s.

**Proof (first reader).** All from 1a10b31.

src/run/first-ask.ts:187: `get walks() { return !o.town.talking && (stage === 'waits' || stage === 'comes' || stage === 'over'); },`

src/city/town-life.ts: `get talking() { return lines.length > 0 || clock < spokeAt || !!W.__vlGuide?.barking; }`. guide.ts:372 has `get barking() { return barks.some(b => b.t > 0); }`, so it is anybody's bark.

src/hand-signs.ts:110 (early): `if (!A?.on) return true; switch (id) { case 'move': return A.beckoned && A.walks && !W.__vlMira?.floor && !W.__vlMira?.hush;`. `on` is always true once the scene has been built.

src/hand-signs.ts:120: `if (now && next !== now) { if (TM.most[now] && !done.has(now) && shownFor > .3) tiredTill.set(now, gone(now)); /* (task SB3, R6: one cut short is a showing too) */`

src/hand-signs.ts:82: `return n >= m ? Infinity : clock + TM.awayLong;`, with `most: { move: 2, look: 2 }` and `awayLong: 60`.

**Where.** `src/run/first-ask.ts` line 187

**Smallest mend (first reader).** In src/run/first-ask.ts:187 let speech hold the sign back only while the scene runs:
`get walks() { return stage === 'over' || !o.town.talking && (stage === 'waits' || stage === 'comes'); },`
Mira's floor and hush still hold it back in hand-signs.ts, as now.

**Second reader.** `walks` (first-ask.ts:187) needs !town.talking in every stage, 'over' included. `talking` includes guide.barking, which is any bark by anybody. `on` is always true, so early('move') keeps using it for the rest of the morning. When it turns false, `next` is no longer 'move' and hand-signs.ts:120 cuts the sign at once. If it was shown for more than .3 s, that counts through gone(). With most.move = 2 the second cut gives Infinity. The first showing is regularly spent when the request starts (stage 'asks'), so one bark during the second showing ends it for good. Speech also deletes `since`, so the 2.2 s wait starts again each time. Before the landing wants('move') had no speech condition. It is limited to keys or pad players who have walked under 1.6 m by then. The mend works: `stage === 'over' || !o.town.talking && (stage === 'waits' || stage === 'comes')` keeps the quiet during the asking. Mira's floor and hush are still tested separately in early(), so her scene stays clear.

## STARTS-2: After Continue the child asks for the dragon again, although he has already made one, had it judged, and it is standing there.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** He makes the dragon in the asking and hears the child's answer. Then he leaves or changes the quality, and continues later in the same morning, before Mira's scene or during it. The saved time of play is normally past 26 s, so the town's own turn is due as soon as nobody else has the floor and he is within 7 m of the child. The start is about 4 m from the child's place.

**What the player meets.** His dragon is put back where it stood, and the child says 'Can you do a dragon? Not a nice one.' once more, as if nothing had happened. This includes the player whose 'scary dragon' had already earned '…Put him back.'

**Proof (first reader).** src/worlds/first-words-town.ts:239 `{ id: 'ask-dragon', who: 'child', near: 7, opens: 'dragon', from: 26, made: 2, ... say: [say('child', 'Can you do a dragon? Not a nice one.', 'businesslike', .8)] },`
src/kit/who-answers.ts due(): `if (now < (t.from ?? 0) && count < (t.made ?? Infinity)) continue;` and `if (t.opens && (open || settled.has(t.opens) || ...)) continue;`. In one sitting `ask()` marks the turn spent (`turned.set(t.id, now)`). Neither `turned` nor `settled` is saved (KeptMorning in src/run/keeping.ts has no field for them), so a page opened again starts with both empty.
src/run/resume.ts:44 puts the things back through `hersMakes`, and src/city/play-making.ts:248 `if (hers) { ...; return; }` returns before `onMade`, so the town never hears of the dragon that stands there.
src/run/resume.ts takeMorning(): `$.playT = m.playT`, so the 26 s have already gone by.
The loss of the town's memory is older than this commit. What is new is that every player is asked in the first minute, so everyone who continues in the morning can meet the repeat. By reading only.

**Where.** `src/first-run.ts` line 351

**Smallest mend (first reader).** Straight after `$.keepFrom(from);` (first-run.ts:351):
`if (from === 'back' && phase === 'play' && (play()?.things as { word: string }[] | undefined)?.some(x => x.word === 'dragon')) town?.wants('dragon');   // it was asked for before he left: open again without the words`

`wants` is the entry FW1 already added (src/city/town-life.ts:311). It opens the want in silence and spends the asking turn, so the line is not said again, and a 'scary dragon' made after Continue still earns '…Put him back.' The want is let go by itself after the usual 40 s.

**Second reader.** Read in 1a10b31; by reading only. After Continue the town is built new, so `turned` and `settled` in who-answers.ts are empty, and KeptMorning has no field for them. takeMorning() restores playT, so ask-dragon's `from: 26` has already passed. Things are put back through hersMakes, and play-making.ts returns on `if (hers)` before onMade, so the town never hears of the standing dragon. due() can then choose 'ask-dragon' (near 7; the child's home places are about 3 to 4 m from the start), and the same line is spoken with his dragon standing there. It is not certain on every Continue: he must stay within 7 m, and another turn or Mira's floor may come first. It is likely in an ordinary morning. The missing memory is older than this commit, but the first minute now makes the case common. It is minor: one repeated line, and nothing is blocked.

The mend works. putBackThings runs synchronously inside keepFrom, so play().things already holds the dragon on the next line, and `town` has been built. wants() calls who.ask(id, now, false), which marks the turn as spent. ask-dragon has no `every`, so it never comes again in that sitting. The want opens without words, so a later dragon is still answered. It closes after 40 s without an answer, or when Mira's last line hangs. It is recorded at the town's time 0, so the morning clock's 'amid' and 'want' holds do not delay Mira. Small costs: no other want is asked for about 40 s plus the 14 s gap, and a dragon already settled as 'scary' can be answered once more. It does not cover a dragon that was asked for but answered with something else (a star, a bridge); there the repeated request still makes sense.

## STUCK-3: When the scene lets the child go far from the court's middle, they run home in a straight line through whatever stands between.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** The player walked off before the request and stood still, so the child came to him by a found way round things (after 16 s), or ran to him to see what he made. Then the scene ends: Mira takes the floor, 60 s pass with nothing asked, or the want lapses.

**What the player meets.** The child, who came round the beds and benches, turns and runs straight through them, and through anyone standing there, to a point near the old woman. Nothing stops; it is a wrong picture for a second or two.

**Proof (first reader).** Landed src/run/first-ask.ts line 134: `o.town.free(A.who, early ? [...FIRST_ASK_HOME] : FIRST_ASK_HOME, D.home); to('over');`, where FIRST_ASK_HOME is `[[1.0, 3.6], [1.3, 4.58]]`, written as 'the way back ... from the stopping place'.
The way out does look for a path: line 125, `const p = findPath((a, b) => o.walkable(a, b), from, [x, q]);`.
src/city/town-life.ts line 306 (`free`) passes the points on unchanged and empties the trail (`n.sent = true; n.trail = [];`).
Lines 186 and 187 there move the body straight from point to point with no test of the ground: `r.position.x = q.from.x + (q.to.x - q.from.x) * e`.
Read from code; not seen running.

**Where.** `src/run/first-ask.ts` line 134

**Smallest mend (first reader).** In finish(), find the way to the first home point as the way out does:
`const k = where(), w = k && !early ? findPath((a, b) => o.walkable(a, b), [k.x, k.z], FIRST_ASK_HOME[0]) : null; o.town.free(A.who, [...((w ?? []) as V2[]), ...FIRST_ASK_HOME], D.home); to('over');`
in place of the present `o.town.free(...)` and `to('over')`.

**Second reader.** The cause holds. finish() gives town.free only the two fixed points of FIRST_ASK_HOME, whatever the child's place. free() passes them on and live() moves the body straight from point to point with no ground test. The ways out (comeToHim, goAndSee) do use findPath, so a child who came round something can go home through it. It needs the player to have led the child well away from the stopping place, so it is a small fault. The proposed mend is wrong and would make things worse. findPath ends its list at the target itself (`if (legClear(from, to)) return [to];` and `cells.push(to)`), so the way would hold [1.0, 3.6] twice running. In town-life.ts live(), a leg of zero length never finishes: goT only advances when `far > .02`, and stage 'go' waits for `q.goT >= 1`. The child would jog on the spot at [1.0, 3.6] for the rest of the morning and never get home. This would happen in nearly every game, not only the rare one. The last found point has to be dropped.

**Mend after the second reading.** In first-ask.ts line 134, drop the path's last point, because FIRST_ASK_HOME[0] follows it:
`function finish() { if (stage === 'over') return; const early = stage === 'beside', k = where(), w = k && !early ? findPath((a, b) => o.walkable(a, b), [k.x, k.z], FIRST_ASK_HOME[0]) : null; shot = null; o.town.free(A.who, [...((w ?? []).slice(0, -1) as V2[]), ...FIRST_ASK_HOME], D.home); to('over'); }`
With a clear line this gives exactly today's way; with something between, it adds only the corner points.

## REST-3: If the asking ends while his empty line is still open, the row of words is drawn in two styles: "dragon", "star" and "bridge" on brushed strokes, "kite" and "cloud" as pearls.

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** The player touches nothing. The line opened by itself, Mira gets the floor and the scene goes to 'over', and the line is still open and empty. It lasts until the player writes on the line, it closes, or her page is read.

**What the player meets.** The usual five words come out around Zip as a mixed set: three without a pearl, two with one.

**Proof (first reader).** All from 1a10b31.

src/city/play-guesses.ts, fanItems: `if (firstLine()) { ... PLAY_FIRST.map((w, i) => ({ key: 'w:' + w, ...`. Afterwards the ordinary row uses the same keys: `words.forEach((w, i) => out.push({ key: 'w:' + w, word: w, row: 'word', ...`.

PLAY_FIRST is `['dragon', 'star', 'bridge']`. PLAY_STAPLES begins `['kite', 'dragon', 'cloud', 'bridge', 'star', ...` and five are shown.

src/city/play-guesses.ts:133 removes a word only when its key is gone: `for (const [k, m] of fanGlyphs) if (!keep.has(k)) { m.removeFromParent(); ...`.

The look is chosen only when the word is first built: `if (!m && it.row === 'word' && !firstLine()) { const b = makeBead(...` against `if (!m && (it.row === 'ghost' || firstLine())) { const w = lettersOfLight(...` with `m.userData.ofLight = true`. So the three strokes are kept and only the two new words become beads.

**Where.** `src/city/play-guesses.ts` line 133

**Smallest mend (first reader).** In src/city/play-guesses.ts:133 let the first line's three go when it is over, so they are built again as beads. Change the condition
`if (!keep.has(k)) {`
to
`if (!keep.has(k) || (k.startsWith('w:') && m.userData.ofLight && !firstLine())) {`
A bead's own root never carries `ofLight` (only its label child does), so ordinary beads are not touched.

**Second reader.** The line opened by the scene stays open and empty when Mira takes the floor. finish() does not close it, and her shutEmpty runs only at the end of listen(). The earlier review's closing note also says the line stays open through her scene. At that tick firstLine() turns false because of `over`, and fanItems returns the ordinary row with the same 'w:' keys. PLAY_STAPLES gives kite, dragon, cloud, bridge, star. Line 133 removes only keys that are gone, so the three lettersOfLight meshes stay, while 'kite' and 'cloud' are built by makeBead. The row is not hidden in her 'gap' stage: sayGround.hush is only her `reads`, and tendFan puts out only words that meet her box. So the mixed row can be seen until something is written, the line closes or her page is read. It is cosmetic. The mend works: the first-line mesh carries userData.ofLight on itself, while a bead's root is a Group and only its label child carries it. The loop already disposes geometry and material for ofLight meshes, and the item loop builds the bead in the same tick. While firstLine() is true nothing is removed, so the brushed strokes of the asking are kept.

## Read and found sound

All of this is by reading commit 1a10b31; nothing was run. Read: src/save.ts, run/keeping.ts, run/resume.ts, run/morning.ts, run/morning-clock.ts, run/first-ask.ts and its data, first-run.ts, hand-signs.ts, title-first.ts, last-look.ts, city/play-return.ts, kit/who-answers.ts, and the parts of story.ts, main.ts, dream.ts, hud-world.ts, play-guesses.ts, town-life.ts, play.ts, play-making.ts and film/cast.ts that touch the asking.

**What the save holds during the asking**
- At every stage it holds an ordinary morning: the things made, the time of play, the counts, and Mira still at the rail. Nothing of the asking is written, and nothing is written during the film or the title.
- Continue therefore never brings back a half-played asking, a staged child, or the three words. Those hang on `window.__vlFirstAsk`, which exists only when the scene is built. On Continue the usual row of words is offered.

**Mira always comes after Continue**
- `buildMorning` uses the asked numbers on Continue too, but the only new hold (`own: 40` after the first making) needs `firstAt`, which is never set on a resumed morning (`!from`). So `his` is true and nothing blocks her.
- The only difference is `latest` at 150 s instead of 110 s. The 30 s lull and the 84 s breath are the same as before. A morning saved after 150 s with Mira at the rail sends her at once.

**`asksHere` and `askOn` agree wherever they are asked**
- The callers are buildMorning, `start`, the hand signs and dream.ts, plus direct reads of `ask` in play.ts and town-people.ts. All read the address, some at build and some at run time, and nothing a player does changes the relevant keys (`run`, `pf2`, `pf3`, `ag1`, `beat`, `bench`, `ask`) without a new page. The one rewrite in place (`auto=measure`, main.ts:1577) touches only `auto`.
- The frame-rate test sets `bench` together with `story=0`, so no level is played on that address, and the launcher text drops `bench` again. play-local.cmd sets none of the keys.

**A second start in the same sitting**
- I found no way back to the title, and no new game or Continue, inside one page. The title is built once per load and quality changes open the page again. So no old `__vlFirstAsk`, listener or `__vlFilm.handed` can leak into another run.
- 'Start' over an existing save builds the asking. The older save stays until 20 s of play or the first thing made, as before.

**ask=0**
- It gives the old timed opening, MORNING's own numbers, the old child's colours, the film's child walking off, no shade behind the hint, full drifting letters, and the old rules for signs, chest ring, painted thumb and microphone mark, because `__vlFirstAsk` is absent.
- What stays with ask=0 are general mends (the line's other words kept for 'scary dragon', the wider reach for the dragon want, one townsperson's tint), not parts of the asking.

**The title's picture and the dark on Continue**
- The picture is taken from the game's canvas when the save is written and waits until no hand sign is visible. A save made in the asking triggers it like any other. If there is none, the title uses the film's first view of the court.
- The dark on Continue (`lab.lifted`) needs only that a save exists.

**Test and probe starts**
- `run=`, `pf2=`, `pf3=`, `ag1=`, `beat=` and `bench=` build no asking and use the old numbers. I found no fault there that a player's path shares.

Reading only; nothing was run. I read the landed diff of src, first-ask.ts, who-answers.ts, hand-signs.ts and morning.ts whole, and the parts of the other changed files that bear on this angle.

What I found sound once the asking is over, and on starts where it was never built:

- **Say line:** `sayGround.under` is set again every frame from `firstLine()`, which includes `!A.over`, so it returns to null. With it null, `wideW` and `highH` equal the old sizes, so the places, the clamping and the cost are as before. The brush of shade shows only behind the "say anything" hint, which is gone after the first line sent. The swallowed empty Enter lasts .9 s and only while `first` is true. The game opens the line by itself once per scene. On Continue and later starts the old timer still opens it.
- **Offered words:** after the scene the usual row, sizes and beads return, except for the mix in REST-3.
- **Signs:** "say" is allowed by `over`, and nothing from the asking blocks it at Mira's last line or later. The chest ring is held back only while `waits` is true (stage 'line'). The pad's X, Enter and a tap on the chest all count as having opened the line. "send", "take", "jump", "glide" and "talk" are open once the scene is over. `lookLater` delays the sign for turning the view by design. The phase 'off' test applies only before the play starts; the run's phases do not go back to 'off'.
- **`judging`:** it is bounded by `now`. The page object is left behind when the phase leaves 'play', but `judging` and `tells` cannot freeze true. `madeAt` is only set before Mira has the floor, and the Warden needs her whole scene after that. A first making after the scene keeps the 5.8 s shot. Rides are offered again.
- **Strollers' "keep out":** cleared at 'judged', 'over' and `end()`, and only if it is still the asking's own circle, so run/early.ts keeps its own cue later.
- **Townspeople:** `staged` is nulled by `free()` and `stop()`. `answerWhen` is true once judged or over, and null after `stop()`. `holds` ends at 60 s or shortly after the verdict. Later makings go through the same chooser as before; the only general change is that an open dragon wish sees 30 m, which is deliberate. The child therefore does not answer everything, and others still answer.
- **Lines:** the request can be said once, because its turn is marked spent and has no `every`. "Don't turn round." can be said once, because the wish is settled by either path and `whole()` refuses a settled wish or one heard recently. All town lines go through one queue that waits for any bark, so two are not said at once. `turnNow` has no caller and no line depends on it.
- **"scary dragon":** `saidWords` is now set before the talk makes the thing, and is still overwritten later in the ordinary path. A thing's words are fixed at its first telling, so older things do not change.
- **Morning clock:** the later "latest" time and the 40 s of his own only delay Mira; every branch still ends. A resumed morning never sets `firstAt`. The Warden's rules are unchanged.
- **Dream air:** letters go back to 1 and the gust to 0 in `end()`, and both are at those values where the scene was never built. A negative time step is clamped.
- **Lens and light:** `setLens(null)` is called once when the asking's lens goes. The brightened colours are restored on the way out and in `end()`.

Everything here is by reading commit 1a10b31. The only thing run was the lens arithmetic for STUCK-1, copied into a small script outside the repo. I read all of first-ask.ts and its data, town-life.ts, morning-clock.ts, morning.ts, say-line.ts and hand-signs.ts. I read the parts that touch the asking in who-answers.ts, dream.ts, hands.ts, play-making.ts, talk.ts, play-guesses.ts, first-run.ts, main.ts and nav.ts.

I found no way for the level to stop.

**Stages**
- 'beside' goes on without the child 4 s after their time to run.
- 'runs' ends when the way is walked, and 'waves' after 2.8 s.
- 'waits' and 'comes' end at the request, or at 60 s of play. A player who keeps walking, or whom no way reaches, falls there.
- 'asks' and 'looks' run on short clocks, and typing or a step moves them on.
- 'line' has no clock of its own. It ends with something made or with Mira's floor.
- 'made' ends 4.2 s after the answer, or 14 s after the making without one.
- 'judged' ends when the want is let go (40 s idle, or him well away) or when Mira has the floor.

**Mira always comes**
- Doing nothing: her lull counts from the request, and an empty open line does not stir it.
- Typing, walking or a busy town: her latest moment, 150 s, ignores all of that. If his first making was less than 40 s before, she comes 40 s after it.
- Her floor ends the asking from any stage, and its shot goes with it.

**First words that make nothing**
- Gibberish is made as a creature and judged.
- "undo", "many", "bigger" or a greeting leaves the stage at 'line' with the line shut, and the opening sign comes after about 2 s.
- A line of spaces, a blocked word, Escape, and opening and shutting the line repeatedly all end the same way.
- An Enter pressed just as the line opens by itself is dropped and the line stays open.

**Walking away and distance**
- Past 30 m the town finds no answer from the child, but the attempt is still dated, so 'made' goes on and the scene ends without a verdict.
- A child still running holds the answer back for 8 s at most.

**A second thing before the first verdict**
- The town answers the later thing and the stages go on. The first thing's object stays readable after "undo", so nothing breaks.

**Pause, hidden tab, clocks**
- The scene's stages, its waits and Mira's clock all run on the play's time, which stands still in both.
- Only the .9 s empty-Enter rule and the .1 s look stamp use the real clock, and neither can hold a stage.
- Held keys and fingers are cleared on blur.

**Lens and control**
- The shot never freezes him. A step, a drag, a ride, Mira or the end of the play phase drops it and gives the field of view back. The pad's look is the exception (STUCK-2).
- Turning the window during the shoulder picture keeps the old framing until he moves.
- A leap (Space) is refused while one of the scene's pictures is on and works again after a step. I did not count that as a fault.

**Signs**
- The opening sign shows when the line is shut in 'line', after the first answer, and after the scene is over. It goes once he has opened the line himself; the pad's X counts.
- The walking sign needs the wave first and goes after he has walked.

**Film skipped half way**
- It counts as handed over and uses the same start times.

**Touch and microphone**
- The line opens without the phone's keyboard. The words can be tapped and the keyboard's mark is there.
- A held Tab or RB that hears nothing shuts only a line it opened itself.

## 26 December 12:31: where these went (supervisor)

STUCK-2 is mended by ST1's line in `src/main.ts` (CAM-2: a look by the stick or the keys stamps the time), landing with this note; seen by ST1 with Q and R in Mira's pictures, not with a pad in the child's picture. The other seven are with FW1 for its third round.
