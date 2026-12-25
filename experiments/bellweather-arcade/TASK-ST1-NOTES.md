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
