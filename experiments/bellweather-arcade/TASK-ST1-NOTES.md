# ST1: the arrival and the court (25 December 2026)

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-ST1.md`. Started about 14:00.
Build copy: `_scratch_review/st1/game-a` (`bash tools/probes/st1-build.sh`; `plain` leaves out what waits). One window that takes orders: `tools/probes/st1-open.mjs`.
What waits for the join (files held by JB1) lies ready in `_scratch_review/st1/try/`, same paths as `src/`; each was copied from the checkout on 25 Dec 14:20 and changed by `p4.py`, `p6.py`, `p7.py`, `p10.py` to `p12.py`, `p17.py` to `p20.py`, `p24.py` (city/play-making.ts: the lantern's stroke rests); `remerge.sh` lays them all over whatever stands in the checkout, `fr1-wire-try.py` in `_scratch_review/st1/`: run them again on a fresh copy if the checkout's file has moved.

## Saved in the checkout
- 14:10 The light plan is one file a stretch: `first-words-light-plan.ts` (morning), `-light-loss.ts` (ST2), `-light-pool.ts` (ST3), `-light-ride.ts` (ST4). Same 54 lines as before.
- 14:20 The man of the glass flowers kneels on both turns, back long; the gardener kneels, no stoop from the hips, no watering without a can (`first-words-court-acting.ts`).
- 14:20 `kit/made-things.ts`: turned and bent shapes, parts that move, a thing's plain parts in one mesh. `first-words-said-looks.ts` (new): lantern, umbrella, chair, duck, goose, sheep; which words stand (chair, bed, hat, pencil ...). `kit/company.ts` (new): a lantern comes along, an umbrella leans over whoever stands by it.
- 14:24 `city/court-bed.ts`, `first-words-court-bed.ts` (new, called from `court-garden.ts`): the round bed planted, with a solid, its flowers opening as things are said; the long seat's leaves; two loose kites (the crook is behind `?crook=1`); a worn 14 in the paving.
- 14:26 The lines of the brief's table; "Again! Do it again!" cut.

- 14:28 `city/water-steps.ts` (new): a round of light under each foot on the channel; one stroller walks along it on the water (`bellweather-folk.ts`).
- 14:29 `city/talk.ts`: "hello cat" greets the cat that stands there.
- None of this has been seen running yet; the look queue has been full since 14:21.

- **14:38 first look, 1920x1080, RTX** (`_scratch_review/st1/out2`): bed, leaves, kites, 14, light on the water, chair, duck, sheep, goose, umbrella stand as meant. Wrong: lantern read as a pumpkin; the old man still folded over; the first view's lens cut to 3.3 m of 6.6 by the rule that brings it in past people; Mira's picture full of his things with the baker at her shoulder.
- 14:43 mended, not seen yet: lantern a tall smooth skin with three hoops; his back lifted against the captured kneel; first view exempt from that rule (overlay), yaw -.2; shaded floor gives back more (lift .13 to .28); Zip's fill in the court .03 to .12; the high stair pale coral (`HIGH_FORM.look`).
- 14:45 `city/mira-welcome.ts`: his things glide out of her picture (`apart`), she never stands in the channel, nobody right behind her outline (`placeBy`).

- 15:11 first stills sent (`quality/st1/`): first view, round bed, on the water, lantern, glass man, Mira.
- 15:19 the checkout alone seen at 844x390 (build b-7c64dbb16258): bed, stroller, kneel, stair, wide arch right; the two slivers at the gate gone.
- 15:20 found: Mira wrote her line from the rail, 17 m off, when no way was found at the first try, and the scene then took the player to have left her. She looks for a way again until she is there (`comeBy`).
- 15:22 a child follows the stroller on the water (`waterkid`: bellweather-folk.ts, town-people.ts; `painted-life.ts`: one with no lines does not greet).

## Waiting for the join
`city/play.ts` (calls company.ts), `city/play-guesses.ts` (five words, low beside him), `main.ts` and `first-run.ts` (the first view's wider lens), `city/court-place.ts` (FR1's far shore), `story.ts` (in the first level: no arrival post, and Zip never thinks "Are those… NPCs?").

When laying them over: compare the checkout's file with `_scratch_review/st1/base/` (what each was copied from: the checkout as it stood at 14:05, four of the six already past commit f900fb9) first; steps 6 and 7 change all six. Never copy a `try/` file over a file that moved: run the `p*.py` lines on the new one.

## Lines that lost their clip
"I sang it another. It was very polite about it." (was b07ba69e.mp3, "Same tune every hour. Safe, I suppose."). Voices are recorded later in one pass.

## Leads, unchecked (docs/frontier/2026-12-25-digest-of-19-to-25-dec.md)
A ground or water that remembers where he stepped (a small texture stamped under the feet, fading); a guide mark that reads from any angle. Only if they make the picture better.

## Does it belong
- **Lantern:** kept for company: a word somebody said, in a skin of colour, that comes along with whoever said it.
- **Umbrella:** kept for the drumming of rain on it. **Chair:** a shell that leans back with whoever sits in it.
- **The bed's flowers:** open when somebody nearby says a thing into being, so the bed is the court's diary of a morning.
- **Loose kites:** nobody's; they like the corner where the wind turns. **The 14:** somebody set it where the one before was to arrive; nobody explains it.

## New lines (from the brief's table, for Desmic's review)
"That bell plays one tune." / "I sang it another. It was very polite about it." / "We'd worked out what it's all for. Then she laughed, and we lost it." / "I finished it. It's perfect. I've been sitting in front of it for a week." / "Eleven years we've argued where that bench should face. Don't you dare settle it."

## Settled by the supervisor, 25 Dec 14:32 (record: last 25 December entry of docs/DECISIONS-20261210.md)
1. The man of the glass flowers keeps his white hair, on a straight, strong, able body: a kneel or crouch he chose, never a stoop. The rider stays. Nobody in the town is frail. No credits.
2. Thistle is not used; no new townspeople. Work with the people who exist.
3. Mira comes, reads and gives her page; her last line then waits as long as it takes, and the Warden never comes without the player's own word. Kept as joined.
4. Zip's old AI jokes (simulation, NPCs, "Is this Mario?") stay out of his lines in the first level. The two researchers on the title screen keep theirs.
5. The accent change to listening (`src/kit/say-line.ts`) is the supervisor's, after join step 6.

## Asked for
(none yet). `city/talk.ts` is mine for what the court needs (supervisor, 14:38).

## Left for later
The brief's own list. After the loss a lantern stays where it is put (the dark is met with it): coming along through the dark would be lovely, and is ST2's to say.

## 15:30 to 15:50, after the hold ended
- 15:30 the seven waiting files landed (`land.py`: compared with my base copy in the same step; no conflicts). `try/` is now `try-landed-1530`.
- 15:31 the red path runs under his first place and over the stones; his fill .12 to .18, rim .42 to .52; `garden-ridges` put away (data kept in a comment). The people were not moved: the loss is placed on them.
- 15:43 the checkout alone seen at 1920x1080 (b-06158c82d43e): first view, child on the water, lantern, Mira from the rail to the chase.
- 15:40 the tree's bells old bronze (vertex colours), not seen yet.
- 15:48 the story audit's nine places mended. Lines changed: "Unsaid. Light again."; "That is {n} things. The oldest turns back to light." (neither had a clip); the rest are directions and comments.
- 15:49 walkers wait at the far end while Mira has the floor (`herFloor`, mira-welcome.ts and painted-life.ts), not seen yet.
- The little umbrella on Mira's arm in her close picture is hers ("Mine."), not a fault.
- The pale curl on the lantern is the shared maker's mark at rest (kit/made-look.ts), left as it is.

### Clips that fell silent
- "I sang it another. It was very polite about it."
- "Its maker let the Old Bridge go. It's fraying." (now "The Old Bridge stops halfway. Best seat in town.")

### For Desmic's review (lines I wrote)
- "The Old Bridge stops halfway. Best seat in town."; "Unsaid. Light again."; "That is {n} things. The oldest turns back to light."

## 15:51 to 16:24
- 15:51 the high stair: the tip curls like a wave's crest, the steps are shells (tops unchanged for highGround), coral shade, a round bronze bell. Seen at 844 (16:10); nobody has climbed it since.
- 15:55 the loose orange and navy cloth under the tree was the old "Bakery wing": hidden by OA_PALETTE.hide, shown again every frame by story.ts. Gone at 844.
- 16:00 the bark near black with burning edges (GREAT_TREE.wood). Seen at 844.
- 16:10 the checkout alone seen at 844x390 (build of 16:00): first view to Mira's reading, twelve lanterns, stair, bells.
- 16:13 a tiny umbrella shelters nobody, one umbrella to a person (city/play.ts, kit/company.ts); 16:15 a flock of lanterns spreads wider and higher (company.ts, said-looks). Not seen yet.
- 16:22 the man of the glass flowers starts on his feet, looks at the water, and stands about 8 s between two flowers (perf 11 s to 17 s; `from` in kit/acting.ts). Not seen yet.
- Told main at 16:14 that the 844 stills were saved before the command had written them; put right at 16:17.
- The recording: `in12/a.mjs`, 1920x1080, `film=1`, VL_VIDEO to `_scratch_review/st1/video`.

## 16:38 to 17:03
- 16:35 ST2's five asks in the checkout (`p36.py`): SAID_BRIDGE; OA_COURT_BODY.notch and the hedge's `clear` (court-paint.ts); four voice keys ('Light! The dark folds back.' dropped); the mark down the crease; the two canopy posts and their collision taken out in the first level (facade.ts, OA_PALETTE.hide).
- 16:35 Mira's last line: 2.6 s after it is written her lens lets go (`stay()` in mira-welcome.ts).
- 16:53 to 16:58 the first recording, 1920x1080, from the film's last 3 s to the Warden: `quality/st1/film-to-warden-1920-first.webm` (92 MB, not for git).
- 17:00 mended from it: the film's crowd leaves at 2.5 m/s (was 1.5), away from the first view's own place; the two loose kites out over the rim; an umbrella keeps out of the line from the lens to him.
- Queued: `in13` (1920x1080, film=1): the hand-over, his face with the sun off (whose is the split?), twelve lanterns, twelve tiny umbrellas, the way out.

## 17:03 to 18:00
- The round bed moved to (-3.25, 1.35) (JB1: it stopped a player holding W, and stood in the Warden's lens); seen at 1920x1080 and 844x390. Its collision is three circles now, not two boxes.
- The film's people (V1-01): they looked for one straight way out and stopped at the first wall. `kit/till-unseen.ts` finds a way round, and else to where they stand small and off the middle. Seen at 844x390; numbers changed since.
- Strollers keep to the far end of their walk while the film plays (`painted-life.ts`).
- The chase has a lens of its own; her shots keep 1.5 m from Zip (he thins from 1.45 m). Seen at 844x390.
- `engine-holo.ts`: the old game's projector cone is hidden until opened (V3-43). The stream begins under the pool's rim (V2-39). The cloud is one heap (V3-40). Not seen.
- `st1-open.mjs`: with `film=1` the film waits at 20 to 28 s until the page is ready (HA1's way), so a recording holds the scarf.
- Next: the reed bed (-7.25, 2.95) and the oval fern bed with its bench (-4.6, 9.05) are registered as boxes though round: a push straight at them stops him.

## 18:00 to 19:02
- Seen at 1920x1080 (b-07eccef7ea14): the first view after the film, the chase, the reading, the last line, the Warden; the wedge gone; the stream's end. Recording: `quality/st1/film-to-warden-1920-second.webm` and three 960x540 mp4s (cut list: `_scratch_review/st1/cut.sh`). No sound in them.
- Seen at 1920x1080 (b-59b53a0754f4): the cloud as one heap, the bridge.
- In the checkout, not seen: her close shot (`mira-welcome.ts`), the floor's wet places weaker and the one by the stream out (`first-words-ground.ts`), far people as figures (`city/city.ts`, V6-19), the long seat's stone and cloths (`city/court-bed.ts`, `first-words-court-bed.ts`, V3-53), the bridge's rails warmer (`first-words-dream-bridge.ts`).
- Next: a bridge said near the stream lies along it. Written and taken out again (about 18:55: `_scratch_review/st1/p54.py`, `acrossStream` in `city/play.ts`): the supervisor wants the general question first, where a said thing lands relative to what is there.
- Next: V2-04, flat teal strips outside the south-west parapet: owner not found yet (probe `in17/a0.mjs`, STRIPS).

## 19:02 to 19:40
- Seen at 1920x1080 (b-1b48cdcf36e9): Mira's page as one sheet in the wind (`city/mira-sheet.ts`, V2-28), her close shot, the bridge's warm rails, the far people as figures (close only), the teal stain gone, the long seat (the kit's old bench stuck through it).
- In the checkout, not seen: all five wet discs of the floor out; the kit's bench out (`first-words-court-kit.ts`); the Old Bridge's stub in warm white light (V2-04: it was `kit:light_bridge`, teal); the morning's baker and child given something to do (`story.ts` placeFolk, `REPERTOIRES.baker/kid`, V2-34: nobody had ever called `idle` for them).
- Next: `mira-welcome.ts` draws its own copy of the page she reads; it should take the drawing from `mira-sheet.ts`.
- Next: V1-45, the kite is a painted model in red, before a red tree: another place or another paint.

## 19:40 to 19:50
- Seen at 844x390 (b-1cb004fcc81f): the long seat without the kit's bench, the floor without its wet discs, the Old Bridge's stub in warm light. The baker's hands were measured moving, the poses not looked at.
- Not seen: those at 1920x1080 in this last form; the far people from the pool (two misses).
- Jury file: 26 of 74 rows open. The waits (V1-49, V3-05, V3-06) are the morning clock's design and are left.
- Next, in order: V1-45 (the red kite before the red tree), V2-36 (made things' plain facets beside painted people), V2-45 (the beds' leaf cards close up), V3-21 and V3-36 (people large or pressed together by the lens), V2-06 (the arch's half-thinned leg), the bridge across the stream (p54.py), the reed bed and the fern bed as circles.
- No clips recorded; the lines that fell silent and the new lines are listed in the final report.

## 26 December, 02:50 to 03:50: five rows of the morning (model: claude-opus-5-6)
- Seen on the RTX, muted, build b-80d084529bbc, at 844x390 and 1920x1080 (Mira's whole minute at 844x390 was seen on b-c90d0bcd9405, the same but for the arch's stone thinning). Stills: `quality/st1/rows-1226/`, sheet `quality/st1/rows-1226-sheet.jpg`, two strips at four frames a second.
- AG1226-01: a flowering parapet across the way-door's opening, for a person to lean on and look out (`city/door-rail.ts`, new; `WAY_DOOR.rail`). Somebody who loves the view trained the arch's own branches across. It draws back when the loss shuts the door. The arch's stone thins on the line to him.
- AG1226-02: a catch that begins out of the picture takes the chase shot until the page is by him (`mira-welcome.ts`, `play.ts` `page.catching`).
- GW1225-06, W1226-JB1-13: the chase lens keeps its direction once the page is held; the first view's 6.6 m no longer comes back after her shots (`main.ts` firstView).
- GW1225-11: no idle act while Mira has the floor (`zip-notices.ts`). That the idle sit was the low move is an inference: not reproduced on the old build.
- `play-making.ts` tag lines: done, to land. `kit/payoff.ts`: no difference in content.
- Asked for: nothing. New lines of dialogue or story facts: none, except who trained the branches (nobody says it).

## 26 December, 03:55 on: three rows of the review (`qa/reviews/review-ST1-rows-1.md`)
- C1 (`main.ts`): the first view is worked before the leap's distance is laid on the zoom; only his own zoom drops it; a tilt is his, and the lens comes in to the walk's distance in a second.
- C2, C4 (`mira-welcome.ts`): the look at the catch waits for him to stand with no drag on the picture, and lets go as he walks.
- C2, found on the running game (build b-2292385f4bdd): let go half way round, his view became the way the shot was going, and W ran him at the lens for two seconds. A shot marked `asDrawn` (Mira's) now leaves him the picture as last drawn (`kit/lens-glide.ts` `drawn`, `main.ts` 673).
- A1 (`leap-place.ts`, `way-door.ts` `railed`): the parapet is a wall on foot only; in the air its own .54 m counts. Whoever comes down over it is carried back into the court by the wind (the leap's own `bring`), never set down behind it.

**Seen on the running game (RTX, muted, look runs: no timing numbers), 04:10 to 04:58, 26 December.** Stills and sheets: `quality/st1/rows-1226-b/`.

- **C1.** The first look-round showed the mend still weak: a slow drag (two pixels a frame) stayed under the .01 test and was put back each frame, and a level turn stopped part-way between the two distances. Now any drag that tilts counts, and a turn past .25 rad or a tilt starts one blend that runs to its end in a second. Final build b-7d6b781e91e6: slanted drag at both sizes, the walk's zoom goes 6.6 to 5.12 in about a second, the tilt he gave stays, and it holds through the first word and the walk. Through Mira's part and after it: seen on the build before (b-c69b1d6bd9b6, same slant path), both sizes, 5.12 throughout. Tilt alone (1920) and level turn (844): kept. A level turn under .25 rad leaves the first view's distance, on purpose.
- **C2, C4.** Build b-610737f7c178. W during the turn lets go at once, no cut, and he goes the way the picture looks, both sizes; standing still the look still comes and holds until the page is caught, both sizes.
- **A1.** Same build. Standing hop (both sizes) and running leap (844): over the hedge, then the wind carries him back into the court; never set down behind it. At 1920 the running leap drifted into the arch's side and stopped there, so that one is seen at 844 only.
- Open, not mended: a drag made while the saying's own shot holds the picture is dropped when the shot lets go (1920, run 35: a turn of .11 rad went back).
- Not checked: thumb and touch; the door shutting while he is over the parapet; sound; C2 and A1 were not run again on the last build (of my lines only `firstViewTick` in `src/main.ts` changed after them; the build also took in what other builders had in src by then).

## 26 December, 05:38 on: four rows of `qa/reviews/review-two-landings-1.md` (model: claude-opus-5-6)

- CAM-1 (`src/main.ts`, `cameraUpdateInner`): a shot stores the zoom without the leap's `lens.out`; on release the leap's present `out` is added, and `cameraUpdate` takes it off.
- CAM-2 (`src/main.ts` hands' `look`, `src/city/mira-welcome.ts` tickLens): the turn keys and a pad's stick leave a time stamp (`__vlLooked`); under 100 ms old it counts as a drag. The zoom keys are left as they are.
- MORN-1, MORN-2 (`src/city/leap-place.ts` tick): the catch also takes him when he stands on the strip behind the hedge; within .45 m of the middle he goes to the court, else along the back of the stone to the railing's end (x .9 or 4.1, z -11.86).
- W1226-RD1-01 (`src/city/mira-welcome.ts` `stood`, `src/main.ts` `__vlPushed`): one count of how long he has stood by his own choice. A ride or a set-down (speed over 6 m/s) starts it at -1.4 s, a walking key or the stick held at 0; her welcome opens his line at .6 s. After a step of his own the wait is the usual one again.

## 26 December, 07:36 on: the view that stayed narrow (W1226-JB1-15) (task ST1)
Model: claude-opus-5-6.
- Not from 567a217. The parts: closeInBlend's "put back only if nobody touched it" (430cf79, 22 Dec 22:24) and the ride's lens laid over it (9d600eb, 24 Dec 03:21); together since 24 Dec. The film's 48 is as old as the film (67e1df3, 20 Dec).
- Mend, after the readers' map (qa/reviews/review-lens-owner-map-1.md): `src/kit/own-lens.ts` (new) holds two numbers, the game's own (56) and the one a directed shot asks for. `shotFov(cam, deg | null, mine?)` tells the second; nothing reads either from the camera. `ownLens.settle(shot on?)` in main.ts cameraUpdate, after handOver.back(), puts the right one on the camera before anything is laid on.
- `src/main.ts`: applyLens and resize set the owner only; closeInBlend and followZoom reckon from the owner; `__vlDebug.ownLens`, `.handOver` for probes. `src/opening-film.ts`: hands over ownFov. `src/first-run.ts` setLens tells the owner (lens0 gone). `src/city/wall-ride.ts`: base read live from the owner, the ease begins from the field on screen, its field told to the owner and let go when moored or left. `src/lab-scene.ts`: keeps and gives back nothing. `src/court-scene.ts`: half of the owner's value instead of 28.
- `src/city/ride-place.ts` lens(): RD1 has taken the line (no memory of a base), and lets a fade run on while the play's clock is held.

### Proof of the lens mend so far (09:50; RTX, look runs, muted; every drawn frame logged; new b-9109c8170ed9, old b-f73cd01abe34)
- Script: `_scratch_review/st1/lens-proof.mjs`. "Forced" = the script starts the court's own close shot (k, place, aim) by him on the frame the ride lets him go; the rest is the game's code.
- Old: 844 forced 51 -> 38.0, then 46.6 on foot for good, least 35.2; 1920 without any close shot 52.5 on foot after a ride. Film's end 48 at both sizes. Resize in "stung" 24 -> 56 (844). Recentre in a close shot 8.26 m against 6.61 (844).
- New: 844 (run 45) and 1920 (runs 49, 50, 50 forced): rest at 46.087, never lower, back at 56; recentre 5.12 both ways; Warden's scene begun in a close shot: 56 at once; film's end 56; 0 frames against the pass rules.
- The resize in "stung" at 1920 came after the cut in run 50 (dome): seen at 844 only.
- RD1's hold.json (Warden's scene at 46.1): its build b-c8a7863333a5 is of 08:08, with my FIRST own-lens (07:58, mark() and the guess). The present one is of 08:17. Same case on the present files: runs 57 (1920) and 58 (844), queued.
- Stills old beside new: `quality/st1/lens-owner/`.
- Next: wall ride and lab (run 52), 57, 58, five rows (53 to 56), then after the landing W1226-ST1-01, W1226-ST4-02, W1226-ST4-04.

### 26 December, 12:35: the lens landed (502b437), the five rows and four more seen (all times from `date`; RTX, look runs, muted; every still looked at on the sheets)
Lens, after the first proof: a shot let go no longer writes to the camera (own-lens.ts; one wide frame). Wall ride whole and left by the menu, lab, off a ride into the Warden's scene: own lens or 56 each (runs 57, 58). Mooring at both stones: 56 (61, 63).
| row | seen | how |
|---|---|---|
| MORN-1, MORN-2 | 844 (53), 1920 (54) | on to the railing by Space, leaps and walks along it both ways past the arch: always at the railing's own depth (z -11.86), over the arch or set back at its end. The script turned him along the rail and closed his line |
| CAM-1 | 1920 (55), 844 earlier | hops on the spot until her lens came (.47 m of the leap's own distance still on): zoom 6.6 kept, 5.12 once he walked |
| CAM-2 | 1920 (55), 844 earlier | Q in "face", R in "page": her lens lets go, the view turns with the key |
| W1226-RD1-01 | 844 (56) | not opened in 1.2 s after the menu, nor with W held; opened .74 s after his last push |
| W1226-ST1-01 | 844 (61), 1920 (63) | a drag in the shot after "lighthouse": yaw -.2 -> .68, still .68 (pitch .26) after it |
| W1226-ST4-04 | 844 (61), 1920 (63) | boat, both stones: it swings round the edge and lies at the right; Zip and the stone in front of him are clear, the boat fills the right foot of the picture |
| W1226-ST4-02 | 844 (61), 1920 (63) | on both stones: leap, glide, and over the edge the wind sets him back |
| SHOTS-1 | 1920 (62) | "glass" is out of the low picture. The lens before the cut was another shot's 42, not a townsperson's close shot; no picture of the old build |
- ST4-02 is a second leap ground (the stone's top and round) in leap-place.ts. Run 61 found my own fault: after the ride a leap in the court counted from the stone and carried him back there; `down(at, spot)` in kit/leap.ts, seen right in 63 (1920 only).
- Not seen: Gate to lab to credits in one go; RD1-01 at 1920; ST4-04 with other things than a boat; a leap from a made thing on a stone; the thumb's flick or a pad on a stone.
- Stills: `quality/st1/rows-1226/` (cam-, morn-, rd1-, shots-, st1-, st4- names), `quality/st1/lens-owner/`. Build of all this: b-aaa765f31e06. Next: nothing of mine open.

### 26 December: the ten rows of review-court-camera-stones-landing-1, and three from Astra's walk (RTX, look runs, muted; model claude-opus-5-6)
| row | mend | seen |
|---|---|---|
| LEAP-1 | over the water he is still that stone's (leap-place.ts ground()) | nine glides past the old line at 1920 (64) and 844 (70): each came back and he walked on |
| LEAP-2 | within 1 m of his walk the wind takes him before his feet reach the rim; farther out it lifts him the more the lower he is (`lift` on bring, kit/leap.ts) | 1920 (64), 844 (70). Left: about .1 m, once .15, for a moment (was up to .51) |
| LOOK-1 | the ring's picture and the opened way are marked `keeps` (first-run.ts leanV, run/return.ts openV, main.ts after preShot) | pool, seal, opened way at 844 (70) and 1920 (71) |
| LOOK-2 | the kept turn is at most 1 rad (main.ts) | Q for 2.6 s: 1 rad, both sizes (70, 71) |
| STONE-1 | letting the leap go folds the wings, petals and streaks (leap-place.ts release()) | both sizes (64, 65, 70) |
| LEAP-3 | release() ends only a pose of the leap's own; and wall-ride.ts line 504 holds the riding pose (`hold: true`): the speed still in him ended it on the next frame | he crouches after boarding from the air, both sizes (64, 70). Boarding at a walk: same cause by reading, not tried |
| LEAP-4 | the railing's low top is open at the doorway (first-words-leap.ts) | 1920 (71): three leaps, none stood on air |
| WELCOME-1 | in the air is not standing (mira-welcome.ts) | 844 (72), 1920 (73): five seconds of hops beside her, the line opened only with him on his feet |
| WELCOME-2 | when his line opens he has 6 s at least (mira-welcome.ts) | 844 (72): opened 15.0 s into her wait, she took it 8.9 s (by the clock on the wall) later, his empty line closed. At 1920 (73) my walk ran past the end of her wait: not seen |
| LOOK-3 | the look begins at .12 of the pad's scaled stick (hands.ts) | 1920 (71): a pretend pad resting at .2: no creep, her pictures come; at .6 it turns |
| AP1-06 | the kit rail's drawn top 1.285, eased on to the bar's line (LEAP_BAR), arch guard 1.2 | 844 (72): north rail both sides of the arch. 1920 (73): the same and the east rail at z -4.2: stand 1.285, z -11.86 or x 8.86, soles on the bar. Walked into the arch: set back at x .9. The east rail was not reached at 844 (z -7 is behind a bed) nor at z -10 (he stands on the bed there) |
| AP1-07a | her line is brought in from the sides too (sidesInPicture) | 844 (72): held whole at the right edge (to 95 to 97 % of the width), then gone in about a quarter second, cut while it goes. 1920 (73): whole at both edges |
- wall-way.ts needs no change. In others' files, one marked line each: first-run.ts 76, run/return.ts, hands.ts, wall-ride.ts 504.
- Seen on the way (71): hopping on the spot beside Mira by HOLDING Space about a second at a time opened his wheel of pieces once, and it then held back her line for good. Not traced.

### The umbrella on the stone (JB1's walk, 1183 to 1199 s), traced, not changed
It is not held because it was never meant to be: it is a `shelter` (src/kit/company.ts, first-words-said-looks.ts SAID_WAYS.umbrella: lift .78, beside .42, reach 2.3). It hangs by itself and leans over whoever is within 2.3 m of where it was made; beyond that it goes back there and hangs on.
- Shaft across him: `beside` is laid toward its own place, wherever the lens is, so when that is before or behind him in the picture the shaft crosses him. The rule that keeps it off the line from the eye stops at .85 of the way, so it never acts so near him. Smallest mend: hang it to the picture's left or right of him (rx, rz are at hand in tick), on the side its own place is.
- Stays in the air when he walks off: the `else` branch goes home at the same height. Either it comes with him who made it, or it comes down, closed, when nobody is under it. That is a choice of design, for the supervisor.
- FOOT-1: in the stills of him on the bar no smudge on the air was seen; nothing changed.
- Set back at x .9 by the arch he cannot step down toward the court (S, both sizes): the arch's stone side is there. He has to walk back along the bar first. Whether it was so before today was not tried.
- Build of all this: b-07986d72ca93; type check clean. Stills: quality/st1/rows-1226b/. Next: nothing of mine open but the umbrella's choice.

### 26 December, afternoon: down from the rail, the company in the picture, Space beside Mira, the weak span (model claude-opus-5-6)
- **Down from the rail** (leap-place.ts `offRail`). What held him: a push toward the court at x .9 or 4.1 meets the arch's own solid (x .94 to 1.76, z -11.33 to -10.5, and its mirror), and only straight ways were tried. The wind that turns him back at the arch sets him down at just those two spots. Older than today: the set-down spots and that solid are the same in HEAD before AP1-06. Now he goes along the top to the nearest spot from which the push takes him down (up to 1.3 m); where there is none (.2 s) he hops to the nearest free ground that way, over what stands there if he must. Along the rail an obstacle only stops him.
- Pushed out of a rail's side in a fall he is put toward ground first, not toward the sky (kit/leap.ts `along`).
- Sweep on the logic slot, 76 spots on all four rails, S held: 13 held, then 3 (one only the probe's lens looking outward, one walking on along the north rail, one at x 8 on the south curb, mended after it).
- **A short tap at the bar** (kit/leap.ts `short`, `ahead`): a quick tap is not cut short while a low thing within 1 m ahead is higher than the hop would be (+.2); a tap is cut after .07 s at the earliest. A thumb's flick was never short (it has no short one).
- **Company** (kit/company.ts): one rule for lantern and umbrella: left or right of him in the picture, at most .3 rad behind the lens's turn, there at once at a cut or when he is set elsewhere, never nearer his middle than about .5 m (umbrella .42). An umbrella `follows` him in the phase 'all' (play.ts tickCompany), up with him in a leap; after the loss it hangs where it is, as the lanterns do. A second umbrella hangs where it was made, over whoever comes.
- **Space beside Mira**: while her shot has the lens he may not leap, and the leap's key then went on to his wheel (three presses read: trusted, may false, wheel opened). Now the hand's own Space is never the wheel's while the leap has the key (pieces-place.ts); F is. And an open wheel nobody has touched for 8 s (TM.stale) shuts and her line opens (mira-welcome.ts): seen, 10.4 s by the wall clock on a slow chip.
- **The weak span (BACK-3)**: `own` and `begin` took a floor laid under him only above the court's height; now also below it. rd1-weak.mjs held and tapped (tools/probes/st1-weak-tapped.mjs) on the logic slot: gave at .52 and .53, back on the bank, the leap's log empty (before: land, fall, land, fall).
- Seen on the RTX: 1920x1080 (run 83, b-e6b5fc26dfa3, before the last tuning of the tap and of being set elsewhere) and 844x390 (run 84, b-691778de6fe6, the last build): down from both ends of the arch, the north-west corner, two pockets shut in by beds, the south curb; a .06 s tap on to the north bar and the east bar at both sizes, the low west rail at 844 (at 1920 it did not reach: mended after). Lantern and umbrella with the picture cut three times, Q, runs, and a fling of the view on the rail: least distance from his middle .29 m for the lantern (.13 once at 1920), .31 for the umbrella; the lantern is one frame late at a cut. Weak span tapped at 1920: gave at .53, leap's log empty (run 87).
- By stick (logic slot): down from both ends of the arch. Quick flick by thumb: up at three of four rails; at the first (north, x -.8) it did not take, twice; the height was full (1.32), not traced.
- East rail near z 1.7 cannot be stood on: a post of .36 m stands there (8.6, 1.65).
- Type check: my files clean; the two errors on 26 Dec 16:35 are in play-rides.ts line 100 (RD1, being written). Stills: quality/st1/rows-1226c/. Next: nothing of mine open.

## 26 Dec, 16:55 on: the "where else" rows (qa/reviews/review-generalize-1.md, "### ST1")
- **Before, seen on the logic slot (run 89, build b-691778de6fe6):** three letters typed on the east rail brought the Warden at once and he was cut from the rail to the stage (G-WAYBACK-2 is real). On the wooden rail he stood at .975 all along, on the bed at .63, on the dais at .43; a leap at the long seat ended on the paving before it, twice.
- **Written, type check clean, not seen yet (17:00):**
  - G-WAYBACK-2: `run/morning.ts` tells the clock `aloft` (Mira's own test, or his hold on a made thing, or his feet over .3 on one); `run/warden.ts` step 'come' lets go before it moves him.
  - G-OLDNUMBERS-1, G-CONTACT-7: `worlds/first-words-leap.ts`: the east rail is 1.135 from z -3.5 to 6.4 and .965 from there; `LEAP_BAR.wood` and one line in `city/leap-place.ts` ease him on to x 8.95.
  - G-OLDNUMBERS-8, G-CONTACT-4: `OA_BED_SOIL` (.065) beside `OA_BEDS`, read by the soil, the leap and `tools/leap-table.mjs`.
  - G-OLDNUMBERS-6: two more low tops, seat .82 and planter 1.2. They meet at z 5.43 on purpose (the leap takes the lowest top that covers more than a twentieth of a solid).
  - G-OLDNUMBERS-2: `court-scene.ts` reads each sitter's standing hips at rest; the .74 is gone.
  - G-LENS-4: `stallBoxes()` in `run/first-ask.ts` (FW1's lines, moved, not changed), used by Mira's lens too.
- **RAIL2-1 (17:28, seen on the RTX at 1920, run 95, b-da9c3f4f5dfa; the coordinator lands that one line):** Mira's mother umbrella (5.7 m) opens and is then left where her scene puts it; 6 m and more from him, she comes back and reads, it drifts off in the quiet. His own umbrella (2.1 m) still goes with him, .42 m off. Before: a fault of af38b3d (it was the first shelter that `follows`). Added after the look, NOT seen: the same for a giant lantern, and `along` (a thing that already goes with him and is made bigger goes on).
- **Run 91 (logic, b-da9c3f4f5dfa):** the Warden waits: "goo" typed on the east rail, five looks over 6 s "held: aloft", he stepped down and the Warden came .6 s later. Heights now: wood 1.135 at x 8.95, south of it .965, kit 1.285, bed .695, dais .495. Rays down on the drawn meshes: wood 1.135, parapet .965, seat .793 (lip .841), planter 1.215 (rim 1.17). A leap at the seat still ends before it (z 7.08): being looked into (run 93).
- Written after it, not seen: a step up (.24 at most) that begins half a body ahead no longer stops him on a rail (`ok` in leap-place.ts); by the code he could go down from the kit's bar to the wooden one but not back.
- **Run 99 (RTX 1920, b-e2e5858aaff5):** all seven tops stood on; west rail northward now goes .97, 1.2, .97 without stopping. The seat leaps that ended on the paving had round beds or flowers in the way (`oa-beds`, a post of .36 m at -6.8, 6.4 and its row): only the free ends take him up. From x -8.2, z 7.4 he lands on the seat (.82) and stays (run 97). East rail southward stops at z -4.24 on the kit's bar (its end post; old, not touched).
- **Sitters, same run:** the height read from the body put benchB's hips right over the seat and their feet under the paving: gardener's legs are the town's longest (1.08 m standing hips at size 1.05) and SitAnswer is a tall stool's clip. Mended in the data: size .95, SitAnswer moved to benchA (shorter body). Not seen yet (run 96).
- **Run 97 (logic):** the giant lantern of Mira's game is 1.4 m (an ordinary one .6), so the first bound (1.5) never caught it: it still hung .9 m from him. Bound now 1. Not seen yet (run 93).
- **Run 96 (logic, b-6028535f7a72):** the sitters, seen from the side in eight clips: both sit on the bench (hips .57 to .63 over a seat at .51), benchB's first clip has the feet on the paving; in ChairSit and SitLeanBack B's ankles are about 10 cm low, under the skirt. Before: off -.107 at a guessed height, hips about .3 over the seat in SitAnswer.
- **The south rail (ZP1's spot, x 3, z 9.4): real, and old.** Walking at it and Space: he goes over it, not on to it. A leap carries him 1.4 to 2.6 m; the curb is .28 m deep and .32 high, so he comes down past z 10.1 in the open air and is brought back: to the court side after a held Space, on to the curb after a tap (it had counted as his last ground). Same at x -1. Same kind as the north rail near x -.8 (a narrow top is easily overflown). Not touched. A mend would be the leap's own: a push let go, or a narrow top under his way down, brakes him over it.
- **Run 94 (logic, b-6028535f7a72), G-LENS-4:** beside the stall (x -1.25, z -3.2) her lens was on in about 145 looks; the stall stood across in one, for under a second while the lens swung to her page. Her face, the page and the chase are clear. No before-run was made. Left: at the start she stands behind the canopy's leg while "I'm Mira" is said (the leg is not in `walls`).
- **Run 101 (RTX 844x390) and 102 (RTX 1920x1080), b-1044a9ed32e5 (with 90d63c3 in it):** close pictures of his feet on the wooden bar, the kit's bar, the west parapet, the planter's soil and the seat: on each he stands on what is drawn. The sitters at 844: seated on the bench. The small shadow under him on a bar (G-CONTACT-6) no longer hangs out past it. Stills: quality/st1/where-else/.
