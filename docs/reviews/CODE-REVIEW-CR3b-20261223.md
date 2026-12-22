# Code review CR3b, 23 December 2026: Zip, and what is drawn on the picture

Model: Claude Opus 5.6 (claude-opus-5-6)

**Nothing was watched.** No build, no type-check, no game window. This is reading, plus one small calculation outside the repo
(for CR3b-01). Every "what a player would see" below is worked out from the code.

Commits: `git diff d8fe79e..1a7e0b3`. Line numbers are those of `1a7e0b3`, not of today's working tree, which other workers are
changing. Paths are under `experiments/bellweather-arcade/`. "Certain" means followed through the code from cause to effect;
"likely" means the code allows it but a step depends on something not checked; "to check" means a suspicion.

## Faults, worst first

| id | file and line | what goes wrong, and when | how sure | smallest mend |
|---|---|---|---|---|
| CR3b-01 | `src/kit/lens-glide.ts:52` (way chosen at `:47-49`) | **The lens can whip nearly a full circle round Zip when the player drags the view while a shot is handing back.** The way round (`turn`) is fixed on the first frame. If a drag then takes the end past the start to the other side by more than .5 rad (29°), the formula switches to the long way round in one frame. A drag does not stop the glide. Calculated with the file's formula: start .2 rad one way, then a .9 rad drag the other way (about 225 px at .004 rad/px) in .35 s. A .7 s glide jumps 115° in one frame and ends having turned 320°; a 1 s glide jumps 50° in one frame. With a .3 rad drag nothing jumps. It reaches talks, leans and shots handing back (`handOver`, `src/main.ts`) and the glides in `src/city/play.ts`. New with CM1: before, the short way was worked out afresh each frame. | certain for the arithmetic; how often players drag at that moment is not known | Keep last frame's angle and take the `short ± 2π` nearest to it, so the angle never jumps. Or keep the long way only when the first frame chose it. |
| CR3b-02 | `src/hud-world.ts:452` | **With `hud=world` nobody is shown the stick or the action button any more.** SB1 (`bd927b2`) put a `//` comment in the middle of the line, so `drawGhost(); blank = !any;` after it is commented out. `drawGhost` (`:434`) is the only caller of `drawStickGhost` (`:421`), the thumb that teaches walking. The page's own hint is hidden with `hud=world` (`style.css:635`), so nothing replaces it. The offer is still written to `localStorage` (`bellweather.hud.ghost`) as if it had been seen. `play-local.cmd` uses `hud=world`. | certain that the call never runs; whether the first level reaches the stick hint by another way was not followed | Move the comment to the end of the line. Change the storage key's name, or people who have played since will not get the ghost. |
| CR3b-03 | `src/zip/zip-body.ts:163` with `src/kit/cell-skin.ts:161` | **With reduced motion on, a making leaves a gold glow on Zip that does not go.** `skin.update(reduced ? 0 : dt)` also stops the clock that ages the waves. A wave started by a making, or by a ripple, then stays at the ring at full strength until reduced motion is turned off. Later makings refill the same three places. The setting is on by default where the device asks for reduced motion. | certain | Age the waves with the real `dt`, and pass 0 only to the flock's own movement. Or start no wave when reduced. |
| CR3b-04 | `src/zip/zip-senses.ts:72` with `src/city/play.ts:169` | **After 28 things, Zip stops answering his own makings.** He notices one by the count of live things going up between two looks (.1 s apart). At `PLAY_LIMITS.maxThings` (28) each new thing removes the oldest in the same call, so the count never rises: no gesture, wave or flakes. The same happens to a single making if another thing goes in that tenth of a second. If enough things are removed, he answers again until the limit is reached. `makingTold()` and `making()` exist to tell him outright (`zip-v3.ts:506`), and nothing calls them. | certain | In `play.ts`'s `made()`, call `__vlZipV3.making(at, big)`, and `makingTold()` once. Or compare the newest thing's `id` instead of the count. |
| CR3b-05 | `src/main.ts:603-604` against `:705-708` | **A thin solid post crossing behind Zip can throw the lens in and out in single frames.** `wayRoom` (CM1) lets the lens stay out past a thin thing with clear air on both sides. The older "last word" guard then finds the same post on the line from his head to the lens. It first tries the lens straight behind him, and if that is blocked too brings it in short of the post at once, with no easing. Before CM1 the distance was already easing in by then. CM1's notes agree in part: with the thin rule alone the lens "still snapped 34 deg", and what cured the arch was making its piers dither. | likely: the contradiction is certain; whether a thin thing that is still solid to the lens stands on his walk is to check | Have the guard skip a hit that `wayRoom` has just passed as thin (keep a flag for the frame), unless the lens is inside it. |
| CR3b-06 | `src/hud-world.ts:350`, numbers at `:256` | **On a slow phone a quick swipe can count as a film cut.** A cut is 1.0 m or .28 rad between two *drawn frames*, whatever the time between them. At 30 frames a second, or after a stall, a fast swipe can pass that. Lines already read then end, and the others jump to new places. | likely; the lens's easing softens it, and no swipe was measured | Scale the two limits by the frame's time, or have the camera say when it cuts. |
| CR3b-07 | `src/zip/zip-body.ts:117`, `:119` | **For the hero's arrival (HA1): an `await` on `gather` or `scatter` can hang for ever.** Starting one while the other runs overwrites `forming`, and the first promise is never settled. Nothing calls either at this commit, so no player meets it today. | certain | Before setting `forming`, call the old one's `done()`. |
| CR3b-08 | `src/zip/zip-body.ts:98` against `src/main.ts:1128` | **Also for the arrival: a gather or scatter turns Zip's cast shadow on, where the painted look had turned it off.** The painted look does that because its shadow map is drawn only when something asks. After `gather` his body and head cast again and stay so, so the next redraw can leave his shadow on the ground where he then stood. Not reached today, as above. | certain that the flag is changed; the mark on the ground is likely | Remember each mesh's `castShadow` when the gather starts, and only ever put that value back. |
| CR3b-09 | `src/first-run.ts:579`, cleared at `:563` | **A person can go on staring at one fixed point.** If a second person answers an early word within 5.5 s of the first, `heardBy` is overwritten and the first person's `directed` look is not taken off by the timer. | certain in the code; rare in play | Before assigning, `delete heardBy.root.userData.directed` if there is one. |
| CR3b-10 | `src/zip/zip-v3.ts:249`, `:480`; `src/main.ts:486` | **Zip's ring stops pulsing and dimming after the lens has once come close.** The near fade swaps his materials for clones, while the ring's colour is still written each frame to the original. The other materials share their uniforms with their clones, so only the ring is affected, including its dimming when he loses his voice. **Older than this diff.** | likely: traced by reading | Write the colour to the material the ring mesh holds now. |

## Questions (not shown to be faults)

1. **Reading a person's clothes** (`src/zip/zip-senses.ts:14`, `clothColours`): the first time he nears each person, a texture is
   drawn to a 96×96 canvas and read back. Is that a hitch on the phones? A failed read is tried again every frame while he is near.
2. **The list of things** (`src/zip/zip-senses.ts:72`): reading `__vlPlay.things` builds the whole list ten times a second to get
   its length. This is the same kind of cost as CR2-03, but smaller. The mend for CR3b-04 can remove it.
3. **People and the Warden** are looked for by a walk through the scene only every 7 s once people exist (`zip-senses.ts:56`).
   Anyone added later can go unnoticed by his skin for up to 7 s. Does the level add anyone late?

## Looked at and found sound

- Clones of Zip's materials keep their shader hooks (`keepOnClone`, `zip-v3.ts:172`).
- The order in which the lens's hand-over, the close-in and the field of view are put back; the zoom sums of a close shot.
- Losing and regaining the voice: the grey follows within a tenth of a second.
- The scarf strip after a teleport and on a long frame.
- The lettering canvas is still cleared, in spite of CR3b-02.
- People directed by the first run are let go when the player is freed, apart from CR3b-09.
- `gather` hides the eyes and ring only. That is enough: the committed `zip-v4.glb` names no separate brows, mouth or crown.
- Late faders in `src/occluders.ts` are taken in only during loading.

Already reported, so not repeated: CR2-07 (the glide without `hud=world`) and SM1-D6 (people vanishing near the lens).

## Read, and not read

**Read:** the diff for `src/zip/`, `src/kit/cell-skin.ts`, `cell-motes.ts`, `cloth-strip.ts`, `living-patterns.ts` and
`lens-glide.ts`, `src/worlds/zip-*.ts`, `src/hud-world.ts`, `src/guide.ts`, `src/occluders.ts`, `src/canopy.ts`, `src/people/`, and
the camera and `tickSayings` in `src/main.ts`. Where a trace led there: parts of `src/city/play.ts`, `src/first-run.ts`,
`src/court-scene.ts`, `src/kit/close-in.ts` and `src/kit/air-letters.ts`. Also the notes of CM1, ZN1 and SB1.

**Not read:** the rest of the diff, the sound code, the Blender scripts and the probes. The shaders were read for logic only, not
compiled, so nothing here speaks for how they look or what they cost. Today's uncommitted work (ZM1's new body among it) was not
reviewed; at the time of writing, the working tree's `hud-world.ts` still had CR3b-02.
