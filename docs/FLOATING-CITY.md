# Bellweather · The floating city

18 December 2026 · Local gameplay build **b-f322282596ad** · In development

**Historical: describes the level before 20 December 2026** (marked 23 December). What replaced it: the run of the first level is in [the first level, whole](FIRST-LEVEL-BUILD.md), section 1, and what has landed is in [STATE](STATE.md).

**19 December 2026.** This page describes the level as it was built then. That level still told the older story (a courier on his round, a village of trades, a letter to deliver). [The story as it stands](THE-STORY.md) and the revised [world bible](WORLD-BIBLE.md) are what it was to be brought into line with; the list of what disagrees is in the [consistency audit](CONSISTENCY-AUDIT-20261219.md), part 4.

The first level runs from Zip waking in Bellweather to safe arrival at Blossom Isle. This is the working boundary for the first review. The game continues on the island. The player should want to follow Mira before they know what a speech engine is.

## First full play on the RTX · 18 December

A developer pass by Claude with real key presses in installed Chrome (RTX 3060 Laptop, ANGLE D3D11, High, 1280×715), from the title to the Blossom gate, about 15 minutes. Frames: `_scratch_review/claude-20261218-rtx/`. No sound was heard, the surf was ridden hands-off, touch was not tried. This is not a blind test.

**Held up.** The level can be finished without help. Frame time stayed at 7–14 ms (median per 600 frames) in the court, at the seal, in flight and on Blossom. The letter was caught by running into it. The moon misfire, the bargain, the spark, the skiff sentence, the three bells and the flight all played in order. At the seal “a big umbrella”, “a spider web” and “a swarm of fireflies” each freed a bell; “a mime waving his arms” was refused with a usable hint. The lake rising beside the skiff is the strongest picture in the level (`37-4.jpg`).

**Found.**

1. Three interfaces in one level. Speech and prompts are paint in the world; the skiff sentence opens the old console (panel, chips, Cast button, log cards, lab pop-up, “NEW MISFIRE!” callouts: `19-b`, `09-b`, `09w-6`); the seal has a third style (`33w-4`).
2. Painting 34 is present only as the red roofs across the water and the lake. People, court and ground are the older art (`04-a`, `13-a`).
3. In the portal shot Mira's face shows on the back of her head (`11w-5`).
4. Camera: a planter rim fills the bottom of several shots (`03-c`, `11w-5`, `13-a`); a post stands in front of the lens after the tap that turns Zip to the spark (`15-a`); during the flight the camera sat against a wall while Zip spoke of the tower on the horizon (`37w-2`).
5. Skiff sentence: “Skiff rise toward to Blossom” was heard and answered “Blossom”, then nothing happened and the same hint repeated (`28-c`). A line of speech sits hidden under the console (`23-c`).
6. The sign's text is drawn twice, once floating over itself (`03-a`).
7. After his voice is taken Zip still says “My voice! Catch the spark in the bell garden.” in a speech stroke (`13w-5`).
8. One frame of about 1.5 s was recorded while turning to the garden after the bargain. A screenshot was being taken at that moment, so the cause is not established.

## The Warden’s strike and the garden · 18 December

The earlier test gave every passing line one second. Using the recording manifest and the game’s playback rates exposed two issues.

- “Hush” began about 0.24 seconds before the preceding clip ended. The guide stops the speaker’s previous clip on a new line. The shot now holds for the full line before releasing the bolt. “Hush” stays on the strike.
- A different arrival time brought Zip close enough to graze the left bell post between floor samples. The city now checks the whole segment against circular obstacles and walls, including Zip’s radius. The route planner also checks the last remaining candidate before accepting a shortcut. A test replays the failing approach and independently samples the detour every millimetre. Ground boundaries and the fill between obstacles still use sampling.

All six simulated routes reached Blossom with recorded timings and all six reached it again with voices off. The Warden’s four scheduled clips lasted 5.85, 6.49, 4.78 and 1.02 seconds. Their scheduled intervals no longer overlap. Types, production build, Mira staging, shader source, story and blind briefing checks passed. Listen for the end of “Talking, I don’t” and check the timing of the bolt during live play. The timing test omits audio decoding, mixing and the guide’s caption queue.

## Following Mira’s lights · 18 December

After Zip calls out, the swallow waits at a tight corner until Zip can make the next turn. The spark can hop only along a clear path. Its landing ring and the compass now indicate the destination from takeoff. One light identifies the spark, with the tall column absent during the jump. Reduced motion lowers the arc and holds the halo steady. The pursuit starts when the response to Zip’s call ends.

The old simulation moved Zip directly to the spark. Replacing that jump with walking exposed a grazed post at the bell frame. The route planner sampled every 20 cm and missed an obstruction between samples. It now checks short legs every 5 cm and longer legs every 10 cm. All six simulations walked 16.17–16.21 m on this stretch, followed the landing cue, caught the spark after one hop and continued to Blossom. The collision fixture uses the real walkability code with selected garden obstacles. It omits the crowd and detailed building models. A short-turn test also passes with both motion settings. Types, production bundle, Mira checks, shader source, story and blind interview checks passed.

This is a local build. Direct play on this revision, an uninterrupted recording with the final mix and a [fresh player interview](WORKFLOWS.md#7-blind-play-test) are still open. The public release below is older.

## Mira’s letter takes flight · 17 December

The letter across the square now has two sunlit paper panels that bend along a central crease, three small red marks on each side and a silk tail that follows the edge. The seal still remembers how the player caught the letter. In Mira’s hand the paper folds as the swallow opens, both following the same timing. The swallow keeps its beak aimed toward Zip even when Mira turns her wrist. The wing joints follow the crease from shoulder to tail during the farewell, the signal at the seal and the skiff escort. Reduced motion holds the creases at a fixed angle.

The handoff check moved the palm through a two-second sequence at 20, 60 and 120 simulation steps per second, with both motion settings. The bird stayed on the hand until launch. Its right wing stayed joined at both ends, the letter closed and the bird took over the shot. The production build, strict types, Mira checks, story validation, shader source checks and six routes to Blossom passed. In installed Chrome on the RTX, check letter contrast under the arch, the seal at distance, the wing silhouette against Mira’s hand and the timing of the three notes. Keep telemetry blocked. No deployment.

The [city texture audit](CITY-TEXTURES.md) records the Intel TSNC decision and the estimated memory cost of the existing maps. The level still uses its original texture formats.

## A flight lesson across the city · 17 December

In the local city level the [three red wings from painting 34](FLIGHT-SCHOOL-AND-THE-THIEF.md) now rise to the right of the skiff. A pupil banks around the sun trees and back to the gallery. The roof catches daylight, while silhouettes practise against the warm panes. A smaller wing growing from the bakery wall gives shade in the garden. When the Warden strikes, the lesson stops, the windows dim and the shade draws in. By the time Zip reaches the skiff the neighbourhood is working again. Reduced motion keeps the bakery wing still, retains its colour change and omits the flying pupil.

The school is currently a distant landmark. There is no landing there, extra objective or change to the controls. The grove, gallery, student, roof folds and the bakery shade are meshes in the scene. The older court, towers and residents still need a visual pass alongside them.

### Verification for b-eaa66d32aebc

The production build, strict type check, shader source checks, story validation, Mira checks and six simulated routes through Blossom landing passed. The pupil’s centre came within 2.52 m of the school at its closest sampled point over 380 steps, leaving room for the open wings. All 40,128 triangles of the lake cleared the school bounds expanded by 2 m at the sampled crossing. The bakery wing stays over 2.5 m above the world origin at both ends of its fold. The tests observe the power loss and recovery on the actual story beats.

Three representative 16∶9 camera projections put the static school shell to the right of centre inside the frame. An isolated geometry study helped correct the roof placement and overlapping window highlights. Foreground obstructions, actual shadows, material appearance, performance and sound remain open for installed Chrome on the RTX with [telemetry blocked](#chrome-and-telemetry-audit). Check the sightline through the garden trees, whether the pupil competes with Mira’s letter, the moving shade’s shadow, and the outline behind the skiff at different aspect ratios. No public deployment.

## Surfing the sky lake · 17 December

Desmic wants light to feel physically convincing within the painted world. The [flight school painting](FLIGHT-SCHOOL-AND-THE-THIEF.md) suggested a way to reveal the lake. A little courier leaves a wake high above Zip on a surface that could have been sky. The first local gameplay pass used Bellweather’s original geometry around this stretch.

The lake rises on the right during the opening petal rings on the first skiff crossing. Steer right with D, the right arrow, stick or drag. Once high on the face, cut left to launch. Another climb can set up another jump. The skiff keeps flying toward Blossom. The route also works hands off. Missing a practice ring on this stretch no longer interrupts play with a correction. The later wind choices, landing and story checkpoints remain in place.

The surface grows about 44 metres above the flight lane. The player can bank up the lower four metres of it. The upper face carries the other courier. The skiff follows the curved bed, leaves the face under gravity relative to the lane and makes contact again when it reaches the moving bank. The artwork adds small ripples on top of the collision surface. The rise of the lake is fictional. This is a moving surf section on the skiff, not a separate free-roaming ocean.

Water takes its sun direction, colour, strength and sky tint from the scene. The angle to the viewer changes the reflection. Facets split the sun into streaks, and the hull darkens the water under it. The high wake, the player’s wake and the spray follow movement. The reflection approximates the sky. There is no live city reflection or fluid simulation on this bank. Reduced motion freezes surface ripples, holds the high courier in place, reduces bank roll and removes spray.

### Following the other courier · b-c82959ae2d80

The other courier now sweeps down from the high water as the skiff approaches and climbs again before the two paths cross. The timing follows distance so a player who speeds up still sees the demonstration. The folded sail and fins echo the shape of the [flight school](FLIGHT-SCHOOL-AND-THE-THIEF.md). A hard cutback sends seven flying fish up in staggered arcs alongside the player. Reduced motion uses low glides, a stationary reference rider and a gentler lean. The player can stay on the original flying line and skip the activity.

The wake now remembers the last contacts with the water. Foam trails the previous curve while the skiff is in the air. Zip leans into the bank. The old update order applied the seat one frame late. The new ride callback updates the rider on the same tick, then clears the lean on dismount.

All six automated routes reached the verified landing. Three surf runs at 20, 30 and 60 simulation steps per second saw the shoal, a wake after takeoff and the other rider during the surf cue. The three straight routes produced no jumps or shoal. The camera test eases its position and target like the flight camera and checks sample rays against the lake mesh. A separate full-right pass measured 7.22 m between rider origins at closest approach, up from 1.63 m in the intermediate build. A local test of the compiled seat callback recorded no position discrepancy over 846 updates on the kite route. The bundle, type check, shader source checks and story validation passed.

This evidence is from simulation. The camera test cannot establish pixel visibility against the full rendered city. In a telemetry-safe Chrome run, check the crossing courier against the sun, the colour and duration of the wake, the fish against the petal rings, the sound mix, the skiff’s contact with the crest and frame pacing. The [telemetry decision](#chrome-and-telemetry-audit) still applies.

### Verification for b-75c0e65c6fd1

The production bundle, strict type check, story validation, Mira checks and all six city simulations passed. Three driven routes at 20, 30 and 60 simulation steps per second made two or three jumps apiece. Peak ascent above the first sampled airborne position ranged from 0.79 to 0.94 m across these runs. The other three stayed clear without steering. The sampled rays between the flight camera and the seat did not cross the lake mesh. These checks exercise geometry and uniforms. They do not compile the GLSL on the GPU, measure frame rate or confirm the final picture.

Keep the [telemetry decision](#chrome-and-telemetry-audit) in effect. On the next eligible local Chrome run check shader compilation, launch stutter, glint stability, the near edge at full bank, the sound under music, skiff and scarf readability, and the practice-ring approach. See whether someone spots the high wake before the prompt.

## Story update · 17 December

[The undercurrent](STORY-UNDERCURRENT.md) describes v14, v15 and the pursuit across worlds. The following changes are in the local city build.

- Pim sends two notes. Gus hears three. Other lab jokes include **evilmaxxing**, **tokenmaxing** and rage prompting. At the seal the second consecutive miss buys time for the context-window joke. Every freed bell stays free.
- The hand that caught the letter picks up the Warden’s falling pair in violet. Zip adds a gold reply. Each of the six ways of catching the letter has its own pitch. Reduced motion keeps only the slower gold tint. The player can keep moving throughout.
- At the moorings players can cast immediately. **Listen** slows the attack and offers a clue from the square. **Remember** offers an editable idea when the field is empty. Each freed bell unfolds into wings. Blossom’s greeting stands on its own.
- In [Hush](DUEL-OF-WORDS.md#hush-at-the-moorings) either courier’s line can be interrupted by casting. A visual message takes Mira’s swallow into flight. Three simulations used light and three used sound. Camera projection checks for the swallow at the seal and on takeoff passed at 844×390, 16:9 and 4:3. These checks cannot establish occlusion, UI overlap or contrast in live play.
- The production build, type check, story validation, farewell checks and all six simulated city routes passed. Checks cover 21 remembered ideas, 38 phrase cases, the falling pair, six reply pitches, steady wrist and hand poses and reduced motion. The audit verified 184 of 210 campaign lines, leaving 26 recordings pending. The typed menu chatter is separate. Check the visibility of the hand and the mix under speech in live Chrome when telemetry can stay blocked.

The review below records the prior builds and the telemetry issue that remains open.

## What happens

- **A letter gets loose.** The baker speaks a loaf into being. Follow the ribbon, use the flower bed or make something. Music can call the letter back from across the court. A nearby wing, kite or canopy can catch it. The wax takes the colour of the rescue and Mira responds to the choice. Improvised routes converge on the lantern without recording words the player never cast.
- **Two friends plan a journey.** The bloom route includes the kite at the overlook. Hang the lantern, help Mira with her sentence and watch the skiff nearly set off for the moon. Blossom corrects it. The accident and her reaction give the player a reason to remember the destination.
- **The bargain.** Shield the court. Push back, reach for Mira or let her go. As she opens her hand the letter folds into the swallow. Call to her. The shape returns to guide Zip after the Warden takes his voice. [Mira’s departure](MIRA-OPENING.md) records the earlier staging and the alternate gesture.
- **The skiff.** Recover the spark. Listen for the words of the town. A partial sentence leaves the craft hanging, then sends it the wrong way. The festival inscription, Mira’s hat and the name of the island matter here.
- **The Warden’s seal.** Boarding draws an eye with paper wings over the mooring. Three bells tether the craft. Reflected and refracted light both save the writing but change the order of the next threats. A net admits the wind. A rooted structure can hold. A silent drum fails in the hush. The letters of a cast wrap around its shape. The Warden’s story continues.
- **The crossing.** The last note dissolves the eye and starts the existing flight. Choose wind gates and reach Blossom. The three notes heard on catching the letter ring out on arrival. The next checkpoint belongs to the island.

## How the encounter works

[Desmic’s verdict on the two prototypes](DUEL-OF-WORDS.md) puts creative counters first. The puzzle of making the opponent say something belongs further into the campaign. This first version accepts typing, optional browser speech and touch through Recall. Recall offers festival words. Typed phrases use the same rules. The browser may use a remote speech service if the player chooses Voice. No hosted model, paid image calls or keys were added.

The local English reader can misread negation, novel metaphors and unfamiliar objects. It renders a small family of approximations. The reader is replaceable independently of the rules. Collect reasonable descriptions the game misreads as test cases. The prototype vocabulary is a current implementation limitation.

An attack takes twelve seconds at normal speed. Speaking, writing or choosing a memory gives four times as long. Hold time is available immediately and engages after two misses. These timings are adjustable playtest choices. A miss preserves freed bells. The save keeps the delivery, freed bells and previous answer shape with the skiff checkpoint. Raw utterances are absent from that checkpoint.

## Art direction and evidence

[The flight school and the thief](FLIGHT-SCHOOL-AND-THE-THIEF.md) is the latest art study. Compare the close shot with the walking view to see how the courier, canopy, flight surfaces and architecture share a shape.

See [the canopy and the curved sky](A-LAKE-IN-THE-SKY.md) for the 17 December explorations of a city in 4000. Keep the [earlier outlook](../experiments/bellweather-arcade/authoring/concepts/out/23-city-outlook-chatgpt-20261214.jpg) and arrival paintings for comparison. The new paintings are design studies. The local build still uses the earlier geometry.

The [Joan Pous channel](https://www.youtube.com/@joan_pous) inspired the [world bible](WORLD-BIBLE.md) and [P1-T stall study](briefs/task-P1T.md). The 10 December entries in [STATE](STATE.md) record Paintcaster v7.0, a Blender session, projection tools in commit 9e439ff and painted views in ddaf612. The stall views matched the source silhouette at roughly 0.93–0.94 intersection over union before the noted realignment. The test preserved relighting but left strips and a warm bias in the stone. That evidence covers one prop.

This pass uses original geometry and fixed surface coordinates for fabric seams, enamel strokes, gilded rims and postmarks. The paper folds have distinct lit and shadow planes. The eye blinks and recoils. Rays, spirals and closing circles distinguish threats without colour. These were authored directly in Three.js. Compare a walking turn past the stall and an orbit of the skiff with the paintings. Inspect seams, baked shadows, edge colour and material detail under dawn and storm lighting before extending projection across buildings.

## Running and checking the work

[play-dream.cmd](../experiments/bellweather-arcade/play-dream.cmd) selects the high-quality local route including level=city. It rebuilds from source, serves on loopback and requests the high performance GPU. Use Chrome on this PC. The historical Edge fallback is unverified. The default launcher, the separate Crossing study and the published releases are distinct. No public deployment changed.

[Automated checks](../experiments/bellweather-arcade/tools/CHECKS.md) include the commands. The production bundle and strict type check succeeded. The module tests passed the chase route continuously and the flower and music routes through a recreated scene and verified checkpoint. They cover the moon error, trade, lost voice, wrong skiff sentences, two missed counters, slow time, Recall, both threat orders, flight and verified landing. The music test simulates speech permission failure, cancellation and a successful transcript. Mira’s gesture and the portal path passed at 20, 60 and 120 simulation steps per second with and without reaching.

The tests stub browser input, asset loading, audio and the guide. They move Zip to interaction points and allow flight to follow the default line. The music test enters at the creation callback. Camera checks project bell edges at four aspect ratios.

**Before the first review**, play a fresh run via the normal title, find the letter without prior knowledge, try an unexpected creation, listen for overlapping lines and test both farewell shots. Check touch and keyboard with the menu and on-screen keyboard, voice refusal and real recognition, flight steering, resumed saves, RTX frame pacing and texture quality. Inspect the view across the water and the skiff camera cut.

## Development review

The first Chrome frame and title checks below belong to b-1acdf573c3a4. The revised gameplay bundle b-928b63d9d7d6 and strict TypeScript checks succeeded. The recording inventory was refreshed after this build. There is no release candidate yet.

| Area | Evidence and change | Still to judge |
| --- | --- | --- |
| Encounter composition | In the captured frame, glare cut across the Warden’s gaze. The new crown carries the rays. The beam starts on the rim. Centreline samples cleared the pupil at four aspect ratios. The wings have faceted surfaces and a shaded porcelain rim. | Inspect the revised shot against the moving skyline. |
| Interface | The spell field uses a tapered paint stroke. Typing can resume after clicking a time control. Recall, slow typing, automatic hold and simulated voice cancellation passed. | Check fingertip targets, focus return, virtual keyboard overlap and contrast. |
| Creative counters | 26 phrase checks include glass, shadow, anchored objects, negation and objects around the bell. A blanket around a bell no longer counts as a sound. | The English reader can still misinterpret player ideas. |
| Progression | Chase, bloom and music reached the landing save. The music path also rebuilt the scene during flight without binding the bells again. Story, ladder, language and Peal checks reported zero failures. | Confirm discovery and flight steering without test hooks. The wider check batch was interrupted at rulecheck. |
| Acting and sound | The simulation observed the three pitches and offsets at the letter, fold and arrival, and the pitches in order across three releases. All 184 bundled clips matched their source bytes. | 26 lines across the campaign lack clips, including the two letter calls and six route reactions. Keep Mira and Zip’s established voices. Listen for overlapping lines and the silence after the theft. |
| Speed | Chrome identified the RTX. The build warns about large JavaScript chunks. | Measure loading, frame pacing and input latency on the target GPU. No frame rate is available from this pass. |

## Chrome and telemetry audit

**18 December 2026.** Distinguish Chrome access, GPU identity, the build being played and how far the run got.

- A separate private preview attempt used the earlier `b-35df2485f166` city assets. Automatic review stopped the packaging helper after a local staging snapshot over the telemetry concern. The site reported zero saved versions. Remote sync was unverified. Neither public release changed. The endpoint alone cannot establish a sender or payload. Keep telemetry blocked.
- Installed Chrome with the documented high-performance flags loaded local build b-3837a315fee5 through offline request fulfilment. The WebGL renderer and the title screen confirmed the NVIDIA GeForce RTX 3060 Laptop GPU, ANGLE Direct3D 11. No post-Start capture was saved.
- Automatic approval review stopped the automated test and a separate loopback preview server when it flagged Visual Studio telemetry. The latter did not launch a browser. This does not identify the sender. No exception was granted. The source changes for the garden came later.
- The Chrome extension connected after Desmic enabled access. Direct computer use on the [public release](https://bellweather-first-words.onrender.com/) showed build b-0e95c40b49fc. Start, Skip, keyboard walking and the pause menu worked. The counter showed Intel UHD, Auto Medium at 80% resolution and a 1 fps sample. Window visibility and throttling were uncontrolled. This is unsuitable as an RTX benchmark. The counter was restored to off. Details in [AI-PLAYTEST.md](../experiments/bellweather-arcade/tools/AI-PLAYTEST.md).

17 December 2026 · Desmic confirmed that only installed Google Chrome is currently set up for RTX testing on this laptop. The [existing procedure](START-HERE.md#6-looking-at-the-game-on-real-gpus-desmics-laptop) and [workflows](WORKFLOWS.md) already document the browser and launch flags. Commit 856ed8f documents the RTX checks, 5e73f70 records launcher work and f3cce33 adds installed Chrome to the city view tool.

On build b-1acdf573c3a4 the card was at 0% load with 87 MiB used before the first capture. A fresh Chrome profile loaded the game from local files through Playwright request fulfilment with the page offline. The renderer identified the NVIDIA GeForce RTX 3060 Laptop GPU via ANGLE Direct3D 11. The Warden encounter rendered at 1280 × 720. Its opening attack covered the pupil and the controls looked detached from the painted city. The longer test passed the three initial title assertions. It stopped before the player route. This provides no frame rate measurement.

**What the evidence says about telemetry.** A scan of 657 current files included project notes, game source, test tools, launcher files, package files, workflows and the compiled JavaScript. The only Visual Studio telemetry matches were the recent incident notes in this document and MIRA-OPENING.md. A separate search of the committed tree at ef213b7 and a matching change search through available Git history for code, scripts, JSON and Markdown found no Visual Studio telemetry endpoint or Application Insights setup by a previous agent. The automated development design discusses hypothetical feedback metrics. The local gpu-watch script writes counters to local files. Neither is evidence of a Visual Studio export.

Application Insights is present in the host's bundled PowerShell installation outside this project. That fact does not identify the sender. Automatic approval review blocked an attempted connection to a Visual Studio telemetry endpoint even with opt-out settings. There is no evidence here that the blocked request transmitted any data. Repository history cannot rule out configuration outside the checkout.

**Desmic’s instruction is to keep that telemetry blocked.** Do not grant an exception. Resume full live verification only with a test environment that prevents this connection. The page’s offline switch alone did not resolve it. A later batch of local checks encountered that block without launching a browser. Keep the most recent full browser result distinct from simulations, a still frame and a successful title load.
