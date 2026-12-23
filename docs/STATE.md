## Now (23 December 2026)

- **What the level is today.** *The First Words* runs from the opening film to the lab's two lines without a restart (Astra watched and heard it at both sizes on a frozen build of 23 Dec: `experiments/bellweather-arcade/TASK-AV5-NOTES.md`, part C). It works. It is not yet whole.
- **What it still lacks**, most felt first (the gap map of 23 Dec, 181 gaps: [the plan](reviews/WHOLE-LEVEL-PLAN-20261223.md), [every gap](reviews/WHOLE-LEVEL-GAPS-20261223.md); read from the code, not watched): joy after the loss (the wall of water is never ridden); Mira before she is lost; "say anything" (most words become the same worm); beauty in what he makes; Zip noticing; music; play in the hands; a reason to arrange; a town changed by the loss; an ending and a way back in.
- **Who is on what (23 Dec, 12:10).** Briefs `briefs/task-<ID>.md`, shared rules [SWARM](briefs/SWARM-20261223.md). **Landed and pushed today:** FS1 start and sound, UI1 pause card and title (two rounds), WL1 the world holds together, AS2 the way's models, PH1 the phone link and hosted page, and in one commit TS4 shell and seal, PL1 the play's faults, CM2 the lens, SB3 words in the picture, ZM1 Zip's new body (behind `?zip=v5`), WK1 the words he knows, AS1 the made things' models and AS3 the models of living things. Each has a reviewed follow-up list and its worker goes back to it. **Reviewed, next to land:** HA1's follow-up (the arrival and the scarf), MF2's follow-up (the Warden's scene), UI1's third round, VZ1 Zip's voice. **Still building:** MI1 Mira before she is lost, LW1 the ride on the wall of water, JN1 two things make a new thing, CT1 the town is people, MU1 the music (written and measured; nobody has heard it), AS4 people lighter and new, BP1 the level ready for a fresh player, and the follow-ups of WL1, FS1, AS2 and PH1. **Starting now:** QM1, one quick worker for the small exact mends the reviews found in the six shared play files (`src/city/play.ts`, `src/first-run.ts`, `src/dream/dream.ts`, `src/painted-life.ts`, `src/worlds/first-words-play.ts`, `src/worlds/first-words-run.ts`); after it SP1 splits `play.ts` and `first-run.ts` into parts. **Not briefed yet:** WL2, ZP1, FM1, SD1, GT2, IN1, SY1, VO1, HN1, PB1, RD1, AF1, SV1, TQ1. **Before anyone outside plays:** WK1's guard lets a few plain lines of self-harm through that the old guard stopped (WK1-R1), and the lens can halt half-turned and blurred beside a person (CM2-R1); both are first on their workers' lists.
- **How work lands.** One checkout on the PC, many Opus workers at once, each with its own files and its changed lines marked `(task ID)`. For each landing the supervisor reads the report, looks at the stills at 844x390 and 1920x1080, runs a read-only review workflow over the code, type-checks the staged tree by itself, commits by task, writes the ledger (`experiments/bellweather-arcade/qa/found-20261222.md`) and this page, and pushes `main` and `dev` (Desmic, 23 Dec: "push at each landing"). Nothing is published without his word.
- **Looking at the game.** Two windows on the RTX for looking, served in the order asked; the Intel chip for checks of what the game does (`VL_CHIP=intel`); the card alone for anything timed (`experiments/bellweather-arcade/tools/probes/README.md`).
- **Waiting for Desmic.** The seven decisions in the plan's section 3 (his bare isle in level one; what follows the name; how far Zip may know the player is there; words of self-harm; jump and glide on foot; the credits; when to publish). Leave to generate more models and to download them. A screen take-over so that Astra can listen to Zip's three candidate voices. His own eye and ear on the level when it is whole.

## Earlier: the block of 20 December, then the dated entries (the 23 December ones come after the 20 to 22 December bullets, newest first)

**Morning, 20 December: the game is being rebuilt around the new story, and the old game is frozen.** Read this paragraph first; the one below it is the night before.

- **Direction (Desmic, voice; words in [DECISIONS](DECISIONS-20261210.md)).** The story teaches that what a person *is* can only change from within; small outward change is real ([THE-STORY](THE-STORY.md) section 0). The Warden is the dark side of humanity, gentle "because he is exhausted"; Zip is "designed to search for truth". The inner story "is not meant to be a mechanic ... It is meant to be an experience": [Directed like a film](DIRECTING.md). "There are two different things": how Zip works inside, shown through play, and the deeper story. Zip "only produces what he knows so far and what is in his context". His idea for the first level: all his powers, then the Warden takes them, then word by word. An idea is a visual puzzle that must unlock a power ("see it, get it, use it"). "The words are like Pokemon."
- **How we work now.** "We spend too much time on testing things. Rather than building it." The old game is frozen at tag `old-game-20261220`. A task is checked by type-check, build, start, and watching its scene on the RTX; nothing else ([WORKFLOWS](WORKFLOWS.md) section 4). Play-testers come once the first level is whole.
- **The plan.** [The whole game](THE-WHOLE-GAME.md), draft 2: the play (ribbon and ghosts as the way in; things as cards answering five questions; letters as blocks for a word he lacks), eight ideas each with a power whose rule is the idea, and the story as an arc. Draft 1 was reviewed by a fresh agent ([WR1](reviews/WHOLE-GAME-REVIEW-WR1-20261220.md)); draft 2 answers its ten flaws. Not yet read by Desmic. Earlier the same night: a consistency review ([CR1](reviews/CONSISTENCY-REVIEW-CR1-20261220.md), acted on in the pages; stale pages carry a 20 December banner) and a gameplay review ([GR1](reviews/GAMEPLAY-REVIEW-GR1-20261220.md), verdict "not yet").
- **Landed and merged (about 07:00).** SC1 (`fb1592b`): six people of the court act with their own sound, the camera comes close when the player stays, the Warden is a pale figure taking words as glyphs, colour drains, two people stay pale. PF2 (`4489c03`, merged `832201d`): any word appears as a painted thing or a creature of its letters; bigger, many, ride; the loss; letter blocks for a word he lacks ("bridge" lays B-R-I-D-G-E across the gap); words back by meeting; the fan of words with ghosts; three open problems. The two are joined (`2b5d0fa`): the Warden's scene takes Zip's words through the play's own loss; the merged build was watched on the RTX (no page errors; `quality/merge1/`). **Honest read of the pictures:** it works and is rough. The Warden is a white cone, the people are still the old toy models, old-game prompts sit on the scene, "lantern" came back in the play's words, signboards and a text tag stand in for world lettering, letter blocks are tiny.
- **Landed and merged (about 10:00).** SC2 (`2e8513e`): one run from the player's first word through the Warden's scene to the Gate and the lab's two lines; the old game's beats no longer show on it (`run=0` brings them back); the Warden rebuilt as a robed figure; Mira raises her dome, refuses and goes with him. PF3 (`ae2a909`, merged): PF2's rough edges put right (a star, no lanterns; glyphs, not signboards; lit letter blocks), the first look inward (a pool with three locks, the power Ghosts) and the seal's duel of three exchanges. ZC3 (`39cc68b`): Zip's generated head on his body, no ears, eyes that look and blink, crown springs, open hands. The merged build compiles, builds and was watched at the first word on the RTX (`quality/merge2/`). **Honest read:** the run exists end to end but the pool and the seal are reached only by test switches; the pool's locks can be beaten by touching everything; the people are still the old models; Zip's face is a real face now but not good close up (glossy lids, a smile at rest).
- **Models (Desmic, about 04:30: "Yes, have Sol draw the Warden and generate his model").** Sol drew the Warden in three views (sheet 53); his model was generated on the Tencent one-shot generator and is saved raw (`authoring/characters/ai/warden/`, kept out of git). By Claude's choice, for Desmic to overrule: Sol also drew Mira (no hat, stylus through her hair), the old man of the glass flowers and a child (sheets 54 to 56); Mira and the old man were generated the same way. The child's front view failed three times with "Detection failed" and went through on a later retry (the VPN, as Desmic said on 18 December); the child was generated about 11:20. Today's five one-shot generations are used (Warden, Zip's head earlier, Mira, the old man, the child). Raw files: `authoring/characters/ai/people/`.
- **Landed (about 11:25).** WD1 (`056de01`): the Warden's generated model in the game (16,000 triangles, 23 bones, baked maps, 724 KB; head bowed, heavy open hands; a calmer ring). Beside painting 41 it is close in shape; the robe is grey-violet, not luminous white, its red lines step at a seam, and the people round him are still the toy figures.
- **Landed (about 12:00).** SN1 (`5089ff8`): the Warden's scene now empties of sound (his question -35 -> -56 dBFS, the words leaving near silence; same probe before and after, `tools/probes/sn1listen.mjs`), one cue per material, the lab's lines indoors; the morning's lens to one side. Not judged by ear yet; seven empty slots for recorded breath and laughs are in its notes. PL4 (`343f1e6`): **the level runs whole, from the first word through the Warden's scene, the three problems, the pool and the seal to the Gate and the lab's two lines: 323 s in one natural run** (recording untracked in `quality/pl4/video/`). Open in it: something still covers the Warden's mask in his question shot; the seal reads as a grey ball; the Gate isle is still the old game's meadow and robot-faced arch.
- **Landed (about 12:30).** PM1 (`6bcb94d`): Mira and the old man of the glass flowers are real people in the game (14,073 and 13,371 triangles, 28 bones each, eyes, lids, brows and mouth; the face empties when the colour leaves; `people=kit` brings the old figures back). The supervisor applied its change in `court-scene.ts` and watched the old man at his stop on the RTX (`quality/merge3/`, no page errors, 9.95 ms close). Short: Mira's turn to Zip is seen from behind; she washes out under the dome; the toy townspeople beside the two now look like another game (a crowd from the old man's and the child's models is the next people task).
- **Landed (13:30).** ZC4 (`f3dba0b`): Zip's face acts (18 shapes, seven named expressions through `zipV3.v3.express`), blink and lids, a leaning run, a longer scarf. Short: the mouth's inside reads red, effort, loss and resolve are hard to tell apart, the face is about 15 px at the play camera, the body still stands stiff. FL1 (`67e1df3`): the opening film, boards 1 to 5 (59 s, hand-over at the pool, `?film=1`), a lake wall kit piece, and the lab's last shot as a monitor (`?lab=1`). Short of the boards: toy people, the man hidden by his own tower, no word seen at the step, the wall reads as a pale slope.
- **Desmic, about 13:25:** "if you are struggling with animations, do look into what is at the frontier of creative projects, you can use free animations, blender, infer animations off of videos etc., do some Research". Research AR1 ([brief](briefs/task-AR1.md)) landed (`c4bcd55`): [the report](research/ANIMATION-FRONTIER-RESEARCH-20261220.md). Correction to what the supervisor first wrote: the motion is not all hand-written; the characters play 15 baked clips of the Quaternius library (CC0) with code on top, but 28 more clips on disk are unused, none is acting, and the mixing has no inertia, no additive layer and no foot lock. Its line: widen the free clips (the rest of UAL1, UAL2's free part, Mixamo); capture acting from Desmic's phone video (body: NVIDIA GEM-X; face: MediaPipe; mouth: Rhubarb); avoid everything built on SMPL (licence forbids commercial artefacts). AN1 ([brief](briefs/task-AN1.md)) is running on what is already on disk. Waiting on Desmic: a phone filming session, an Adobe ID for Mixamo, leave to download UAL2, MediaPipe and Rhubarb. Astra's usage is to be spent carefully (Desmic, same hour): one batched chat per milestone, and the watch-change-watch loop on motion once clips are on the rigs.
- **Landed (14:30).** FL1 round 2 (`476136f`): the real old man carries board 4, the word is seen at the step, carried things replace trays, the lake wall is darker with a shore, the lab's beads are legible. Still short: flecks over the wall, the light at Zip's making reads as motes, Zip mid-stride at the scarf, toy crowd. A third pass waits for AN1 (poses and clips). On disk with Desmic's leave: Rhubarb 1.14.0 and MediaPipe tasks-vision 1.5.0 (`assets/third-party/`, provenance in the research report, section 7); UAL2 is his to download (itch.io stopped the browser at a bot check). Heavy models go to Kaggle, Colab or another cloud GPU (Desmic). His phone session's shot list: [PHONE-SESSION-SHOT-LIST.md](PHONE-SESSION-SHOT-LIST.md). LS1 ([brief](briefs/task-LS1.md)): lip sync from the voiced lines, running, no game window.
- **Landed (14:35).** PL4 round 2 (`8360365`): **the level runs from the opening film to the lab's monitor shot, 444 s on the RTX** (recording untracked in `quality/pl4/video-r2c/`; `film=0`, `lab=0` skip the two ends). The Warden's mask is clear (it was the court garden's arches seen from below), the seal is a pale disc, Mira's choice has a reverse shot on her face, the pool is walked by keys, three seal losses watched. Built but not watched: the block giving under his foot, a ride across the gap, Zip's named faces read close. Open: the Flight school's wind catchers are hidden while the ring is open (the supervisor wants a better lens instead); the Gate isle is still the old meadow. LS1 (`fff0ca0`): mouth cues for all 184 voiced clips (17 KB), a lip-sync player in the kit, maps onto our faces; its hookup into the faces waits for AN1 to leave those files (`node tools/probes/ls1-hookup.mjs` applies it to a copy).
- **Desmic, about 14:30:** "I have meshy pro now, open the meshy page, set it up and start using it, it has both api and mcp, do a little research and set it up for best results". His Chrome is signed in (1,400 credits, model "Meshy 7.5 - Flagship", licence switch "CC BY 4.0 / Private": must be Private for us). No API key exists yet. Setup research is running; its report will be `docs/research/MESHY-SETUP-20261220.md`.
- **Landed (14:50).** AN1 (`5c55963`): all 43 clips of the free library baked through one general baker with bone maps (clean on Zip 41, on Mira and the old man 38, on the Warden's upper body 7 of 10); every clip change carries momentum, standing people breathe and shift weight each their own way, feet stay planted, eyes lead; the old man kneels at his lilies on a captured clip; a clip stage at `?stage=clips`. Short: Mira's skirt panels on deep bends, no one sits, the Warden's clips not loaded yet, and nobody has judged the motion on video.
- **Meshy Pro set up (15:10, `1296e35`).** [Setup research](research/MESHY-SETUP-20261220.md). An API key named `pc-claude-code-20261220` (expires 20 Mar 2027) is in the git-ignored `.env` as `MESHY_API_KEY`; it was copied by clipboard and never printed. `experiments/bellweather-arcade/tools/meshy.mjs` runs any v2 endpoint from a request file, downloads at once (Meshy deletes after 3 days) into `assets/third-party/meshy/<date>/` with `task.json` and `PROVENANCE.txt`, and logs every task in `assets/third-party/meshy/LOG.txt`. Meshy's official remote MCP server is added to Claude Code at user scope (`claude mcp list`: needs Desmic's sign-in: `/mcp`, Authenticate). First use: our own Mira mesh rigged by Meshy in 17 s (5 credits, Mixamo names, 66 joints) and thirty acting clips on her proportions (90 credits; [the library's 804 entries](research/meshy-motion-library-20261220.tsv)). Balance 1,100 at the start by the API (the web page showed 1,400). For Desmic: on the web generator the licence switch must be "Private"; Meshy may train on inputs and outputs unless he opts out through support (Terms 2.9). Meshy also offers Video to Motion and Text to Motion: the first route to try for his phone clips, before any cloud GPU.
- **Landed (16:40).** AN2 (`fc14904`): the thirty Meshy clips baked (20 clean on Zip, Mira and the old man; the casts, a dance, two cartoon reactions, two walks and the bow are not for us); two people sit down and get up on the bench under the breath wall, talking pairs listen and answer, the film's crowd cheers and turns away, Zip jumps at his first made thing and catches his breath after the Warden; LS1's mouth cues drive Mira's, Zip's and the Warden's faces. Short: the Warden's mask has no lips (his speech reads as still close up), Mira's skirt on deep bends, one 1.7 s hitch in the film's board 5 not traced, Mira's greeting and emptied clips wired but never called by the run (needs a moment in `story.ts`). Frame time by the worker: morning 13.9 ms median, Warden's scene 20.9 ms.
- **Five townspeople from Meshy (17:00, `0f862e1`).** From concept sheet 40, each cut out and sent to Meshy's image-to-3D (model 7.5, A-pose, PBR texture, 20,000 triangles; 30 credits each), then rigged by Meshy (5 each): baker, gardener, tuner, weaver, kite maker. [Picture](../experiments/bellweather-arcade/quality/meshy/townspeople-meshy-20261220.jpg): the painted style holds and the faces are clear; the props (bread, tuning fork, kite) were dropped. Ten more clips ordered for sitting, talking seated, waking and looking up (`anim-mira-d`, not baked yet). Credits: 800 left of the month's.
- **Landed (18:40).** PM2 (`dbc8bbc`): **the crowd is real people.** The five Meshy townspeople are game models (about 9,600 triangles, 660 to 760 KB each, lids that blink, a small smile) and stand in place of the toy figures in the court, the morning and the film; cloth tint, height, stance and pace vary by seed; `people=kit` brings the toy figures back, `crowd=kit` is the level as before. GPU time by the worker: morning 9.35-9.62 -> 9.66 ms, the film's board 4 13.34 -> 12.06 ms. Short: five faces repeat across fifteen people, three white-haired old men in one shot, eyes are paint and cannot turn, the gardener's hands have two fingers, a green baker reads as neon.
- **The child from Meshy (19:00, `318a013`).** Multi-image to 3D from the three-view sheet 56, then rigged (35 credits; [picture](../experiments/bellweather-arcade/quality/meshy/child-meshy-20261220.jpg)); it matches the sheet closely. Credits: 765 left.
- **Six younger townspeople (19:10, `3ac68dc`).** With Desmic at the PC, Sol drew one A-pose line-up of six younger adults ([sheet 57](../experiments/bellweather-arcade/authoring/concepts/out/57-younger-townspeople-chatgpt-20261220.png), prompt beside it); each was cut out, generated on Meshy and rigged (210 credits; [picture](../experiments/bellweather-arcade/quality/meshy/younger-townspeople-meshy-20261220.jpg)): twists, braid, topknot, cloud, seagreen, tails. Drawing people front-on in an A-pose with empty hands gave clean five-fingered hands and closed mouths: the way to ask Sol for any further people. Credits: 555 left of the month's.
- **Desmic by voice, 21 Dec about 07:30 to 08:30 (all in [DECISIONS](DECISIONS-20261210.md), newest entries; story in [THE-STORY](THE-STORY.md) sections 3, 4 and 6; play in [the whole game](THE-WHOLE-GAME.md) 2.9 to 2.11).** The Stream is the stream of all human consciousness and both Zip and the Warden hear it; the Warden has no empathy, believes himself separate, and that is the misalignment; merging the human and AI sides is the lab's answer. The player is Zip's human side, "a supporting character in their own right". **The arranging game:** pieces set in a row produce an effect on the world (open a door, hit a thing, throw something); the pieces are of several kinds (words, signs, pictures, captured moments) and all are the game's own, gathered by doing things in it; Zip carries every word and power gathered; the microphone brings them up, a wheel for those who do not speak, and voice with controller, keyboard or mouse for the whole game. **The Warden's trap:** he shuts Zip in, takes his *speech* (not his words), and Zip gets out by a puzzle made from what is in his context; the Warden always leaves the opening, because "He desperately wants to be corrected. He is in state of confusion, but he doesn't show that." Section 2.11 lines each world's trap up with its idea of the learning path and reads the first level's minutes 4 to 17 as one trap against what is built. Also: open-source three.js effects (water, particles, physics) may be used where the licence allows; the look "is moving along in the right direction ... build on this". **Nothing of the arranging game, the wheel or the trap closing is built yet (built since, 22 Dec: the shell closes, pieces come from things, the row is on the ring, his speech returns at the seal).**
- **WT1 landed (21 Dec, about 15:50): the court's lily pool and channel on the MIT stylised water; spray at the lake wall's foot; movement not yet watched** ([brief](briefs/task-WT1.md), notes `experiments/bellweather-arcade/TASK-WT1-NOTES.md`). Desmic: "for any of the missing parts that we have to implement, I think it would be best to see if those implementations are available somewhere else that we can use." Taken from boona13/threejs-grass-water-shaders (MIT, commit `97fb7ea`; notice at the top of `src/kit/styled-water.ts`, licence text in `public/kits/LICENSES/threejs-grass-water-shaders.txt`): the noise look-up, wave normals, ripple rings, sky band, glint, shore glow, foam rings and the shore mask. Written here: the fit to the game's sun, fog and shadows, the High-only mirror, flow along the channel, ripples where Zip or a made thing wades, colours as data (`src/worlds/first-words-water.ts`), the spray (`src/kit/wall-spray.ts`, on the game's own mist; three.quarks was not used: its build needs a second package that is not on disk). Switches `?water=old`, `?spray=0`. Numbers (RTX, High, same script `tools/probes/wt1-look.mjs`): first view 1920x1080 GPU 12.04 -> 11.85 ms, main thread 13.40 -> 13.21 (run-to-run noise about 0.4); with the water hidden and shown in turn on one page the new water costs +0.27 ms GPU against the old water's +0.11, inside the +0.6 budget. Supervisor's look at the stills at both sizes: the pool is no longer a flat blue sheet (teal shallows, lapping rim) but reads lilac and busy close up; the channel has a shore edge and glints, a modest gain from the first view; the spray is a row of soft cloud puffs, not spray. Not done: the Gate has no water of its own (it is the lake and the lake wall, OA1's files). Never seen: any of it moving, Medium and Low. Next for the water: watch it in motion with the rest of the level; the lake and wall after OA1 reports.
- **ZF1 landed (21 Dec, about 17:45): Zip's face says dread, then loss, in the Warden's scene** ([brief](briefs/task-ZF1.md), notes `experiments/bellweather-arcade/TASK-ZF1-NOTES.md`, stills `quality/zf1/`, not in git). Cause of the smile: it was in the model's mesh at rest (the mouth line rose 9 mm to each corner), and `frown` at full only levelled it. Changed: the model's rest mouth is level and its `frown`, `browSad`, `browUp` and `smile` shapes are stronger (`authoring/characters/zip-v4/build_zip_v4.py`, new stage `face`; `public/characters/zip-v4.glb`); a held expression marked `ownMouth` keeps its mouth over the taken voice's pressed lips; `dread` looks at Mira; `loss` bows and shuts his eyes; a new shot `seen` cuts to his face, three-quarter, for 1.6 s inside `give` (39.4-41.0 s) and back. Scene length and steps unchanged. Supervisor's look at both sizes: the cut reads plainly as dread (`quality/zf1/r3/after-1920/scene/t040_4.png`), and at `fall` his bowed profile reads as grief; delight, joke and wonder still read, the joke's smirk softer; his rest face everywhere now has a level mouth. Weak: at 844x390 the dread only just reads in the wide `refuse` shot; a hand cuts into the right edge of the face cut on a phone. Never seen: the scene at true speed or with sound (every still was stepped), the rest of the game with the new rest face. Backups beside the model as `*-before-zf1.*` (not in git).
- **OA1 tenth pass landed (21 Dec, about 18:10): the court's path is the Gate's pale inlaid path, not a red runner; its last brightness change was never seen in a dressed scene** (notes `experiments/bellweather-arcade/TASK-OA1-NOTES.md`, stills `quality/oa1/after10*`, not in git). The red came from a strip of the old floor's vertex colours and from one of its stacked painted layers (tint `d6c1a1`): the strip is hidden and redrawn (`courtLightPath` in `src/city/way-dress.ts`), the layer is hidden by tint (`OA_LIGHT_PATH.redLayer`), a patch whose cause is not understood. The "hall" beside the seal is the flight school; it is repainted at run time in five reds with varied glazing (`repaintFlightSchool`, `OA_FLIGHT_LOOK`). Numbers (RTX, High, 844x390, GPU timer, fresh browser each, oa=1 against oa=0): first view 9.34, 8.81 against 9.26, 9.65 ms, no measurable cost; Gate 11.90, 11.66 against 10.12, 11.04 ms, about +1.0 ms, inside the +1.5 budget; three 70 s soaks with no page errors. Supervisor's look (`after10c/sheet-runner-before-after-1920x1080.png`): the first view's floor is pale and whole and the yellow drum is gone; near the camera the sett rows show as horizontal bands; at the door the path's glow washed Zip and the floor out (toned down since, unseen dressed). Open: `&run=gate` no longer reaches the Gate since AG1 (the run stays in the court, so the isle is never cleared of its old notice boards); a small red patch at the first view's bottom-left edge; the second court air light never seen; the path's glyph inlay barely reads by day.
- **Motion from video goes to the cloud (22 Dec; Desmic, by voice, passed on: "For the actual model itself, I think it would be better to use Kaggle or Colab.").** He sent a tutorial for RGB MoCap (github.com/toyxyz/toyxyz_RGBMocap: a Windows app, MIT, that wraps several video-to-motion models with contact correction, Mixamo retargeting and FBX export; its better models use non-commercial bodies or weights, its commercially usable one is GEM-X). Not installed. Instead a notebook that runs GEM-X itself on a free cloud GPU is drafted: `experiments/bellweather-arcade/tools/mocap/gemx-cloud.ipynb` with `README.md` (filming advice, the Kaggle and Colab clicks, licences, what is untested). **Nobody has run it**; only its BVH writer was checked on synthetic numbers. Pins: GEM-X `4aef145`, weights revision `b111f2d`, SOMA-X v0.3.3, torch 2.10. GEM-X has no BVH or FBX exporter, so the notebook's converter is ours; retargeting SOMA's 77 joints to a Mixamo rig is a Blender step still to write. Licence point not settled: the YOLOX person detector GEM-X uses was trained on Human-Art (non-commercial access form); nothing of it ships, and the detector can be swapped. Desmic's alone: the Kaggle or Google sign-in, Kaggle's phone verification, uploading the clip. He also asked about free videos (answered from `research/FREE-ACTING-FOOTAGE-20261220.md`: stock video is a weak source) and a video generator; he said "yes" to one trial: Astra was asked at 02:25 for one 8 s generated clip of a made-up performer doing Mira's "They're mine!" moment ([brief MV1](briefs/task-MV1.md), a new chat "Task MV1" in the VibeLearn project, 6.3 Astra Medium); it saves the clip and its `NOTES.md` in `experiments/bellweather-arcade/authoring/mocap/mira-mine/source/`. Then the clip goes through the notebook (his sign-in) and is laid against the library version.
- **23 Dec, 12:07. TS4 has landed: a player who guesses the way out of the Warden's shell early is answered, and the seal's last exchange can be won by touching the door again and again.** (Worker: Claude Opus 5.6; last build `b-71ee8481703f`; `experiments/bellweather-arcade/TASK-TS4-NOTES.md`; sheets `quality/ts4/` (16, from several builds), first `c-late-1920.jpg` (still 19), `seal-1920.jpg`, `c-away-844.jpg`.) **What changed for the player:** "bell" said at the thin place before anyone has lent it still falls as letters, but once the gardener has lent the word the letters rise and the bell stands by itself (seen only in a logic run on the Intel chip); the bell that opens the shell steps aside, so the way north is clear (seen at 1920x1080 on the last build); the seal no longer goes back to the start of its sentence at each touch of the door (won in stills at 1920x1080 on an earlier build, the touches made by the test script); the large picture on the piece wheel moves away from a face behind it, though not far enough; Mira's page, if still unread, comes to him as the shell opens (in a logic run's log only). In code, not seen: a player who goes to the gardener with the page unread has it brought to him, and then she speaks; passers-by keep out of the thin place while he is shut in; a right thing made out of the picture is drawn in beside the opening for a player who faces away (the one run on record had him facing it); the old game's hidden sparks no longer chime or show a message; a person who turned to him is let go when a second one answers; leaves and surf go quieter while his ring is open. **Checked by the supervisor:** stills at both sizes. At 844x390 the bell forms as a teal lattice beside him inside the cracked shell and stands on its post, clear of the way (`first-1-bell-aside-844.jpg`). At 1920x1080 the seal says "open" and the lodge's words lie over each other, "openstays" (`first-2-seal-says-open-1920.jpg`: TS4-D2 is plain to see). With the wheel open the whole picture but Zip is blurred and no name can be read (`c-away-844.jpg`, stills 17 to 21). The staged tree type-checks clean by itself. **Not checked by anyone:** any of it moving, any sound, a real phone; the kept guess on the RTX; the seal at 844x390; the ordinary way out at 844x390 on the last build. **The review** (23 findings, none refuted; `experiments/bellweather-arcade/qa/reviews/review-TS4.json`; ledger TS4-D1 to D2 and TS4-R1 to R18). What a player would still meet: if something else he made already stands at the thin place, that is moved aside and the bell stays in the way (R1); if he tries another word while he waits for the gardener, that word's letters rise and a bell he had moved on from appears (R2); in the seal's third exchange the words pile up, and two of them cover one word of its last line (TS4-D2); on a phone the wheel's picture still hides the head of the person behind it (R10), and in one run everything but Zip and one flower bed was blurred with the wheel open, so the piece's name could not be read (R11, probably the lens's soft focus); the piece's name is written across the hanging sign and changes sides (R12); at 1920x1080 a player who looks away sees the bell and the shell go, but not the opening (R13); the gardener can speak from behind the camera (R14, the older row TS3-D4 again); from the far side of the court a pillar fills the left third of a phone's picture (R18); walkers stand on hard navy discs (R17, not this task's). **Older rows:** D1222-06 mended; TS2-D4 mended in the logic run only; B13 and TS2-D6 partly; SN2-D5, CR3b-09 and TS3-D5 in code only; TS2-D5 by GI1's earlier change; TS2-D1, TS2-D2, TS2-D3, TS3-D4 and D1222-55 stay open. **Next:** the TS4 worker takes R1, TS4-D2, R10, R12, R13 and the missing looks; QM1 takes R2 and R3 (a walker who goes on with the head turned); CM2 takes TS4-D1, R11, R14 and R18; SB3 R16; CT1 R17; R6 (only a ringing word is kept as an early guess) goes into AF1's brief.
- **23 Dec, 12:07. PL1 has landed: the shut door can no longer be hopped through, a ride by the seal no longer sweeps him back to the court, and Mira's page can be followed when something catches it.** (Worker: Claude Opus 5.6; final build `b-38616adb9ee7`; `experiments/bellweather-arcade/TASK-PL1-NOTES.md`; sheets `quality/pl1/` (9), first `after-P10-the-page-caught-844x390.jpg`, `after-01-02-the-door-holds-844x390.jpg`, `after-all-1920x1080.jpg`.) **What changed for the player:** typing "open the door" at the shut door used to carry him over it with nothing solved; now the door stays shut, and a long word still carries him over the gap once the door is open. The hint on the door comes at the third wrong try, not the second. A ride by the seal stays there and sets him down where he got on, and the Gate waits for that. A star left by the dark clears it when he comes back to it. The catch has three beats: the bird takes the page, brings it across open sky and holds it out, with the page drawn larger. Enter opens his line while his first making is being shown. By the logs, not in a picture: a row from the wheel is judged once; twelve birds count as twelve; a touch the phone takes away does not open the wheel; a word hidden under speech takes no tap; with 28 things standing his body answers again. **Checked by the supervisor:** stills at both sizes. The bird brings her page across open sky and holds it out, the page larger than the bird and hanging clear of it (`after-P10-the-page-caught-844x390.jpg`, and the first two rows of `after-all-1920x1080.jpg`). At the shut door he says "Rude." and "Letters again…" with no letters in the picture, and a blue bell frame covers the doorway and Zip at "A door with taste." (`after-01-02-the-door-holds-844x390.jpg`). At 1920x1080 the ride by the seal stays by the seal, the Gate's stills follow it, and his line is open during the first making. The staged tree type-checks clean by itself. **Not checked by anyone:** any of it moving; the sound; a real phone; a picture of the final build at 844x390 of the door, the dark, Enter or the ride (those sheets are from the build before; for the ride the final build's log gives the right place); the long word over the gap on the final build (one still, the build before); the sagging bridge and the bird that lifts the latch, now on the game's own clock (in code, not seen); the seal played through to a ride. **The review** (18 findings, 1 refuted; `experiments/bellweather-arcade/qa/reviews/review-PL1.json`; ledger PL1-D1 to D4 and PL1-R1 to R15). What a player could still meet: at the shut door Zip jokes about letters that are nowhere in the picture (R4, both sizes); if the page is still loose when the Warden comes, Zip's head should stay turned to the paper through that scene (R1, read in code); the town says nothing about what he makes for as long as the page is loose (R5, read in code); the page hangs in clear air under the bird, which does not seem to hold it (R9); "leaf" cannot be got, because the flower bed stops him just short of its lily (D3); a bell that follows him can cover the door as it opens (R10); in a rare case the dead white star left from the loss could clear the dark (R2, read in code). The notes say his body answered 5 of 5 makings at the limit; on the RTX it was 4 of 5, and the miss is not explained (R15). **Closed:** CR3a-01, 03 to 09, 11 and 12, P09 and P10, each with its evidence named in the row; CR3a-10 in code only; CR3a-02 and CR3b-04 partly. **Next:** QM1 takes the mends in the shared play files with exact fixes (R1 to R6, R9, R10, D3, D4); the PL1 worker retakes the phone sheets, repeats the 28-things run and looks into D1; SB3 has R11 and R12, and D2 and R13 go into PB1's and GT2's briefs.
- **23 Dec, 12:07. CM2 has landed: the lens shows Zip and the first thing he makes in one picture, the garden arch no longer fills a side of it, and the lens goes into a talk more slowly, but a long turn can stop halfway.** (Worker: Claude Opus 5.6; final build `b-70a15708bba4`; `experiments/bellweather-arcade/TASK-CM2-NOTES.md`; stills `quality/cm2/` (21, most from builds before the last), first `making-844.jpg`, `first-word-1920.jpg`, `talks-844.jpg`.) **What changed for the player:** when he makes his first thing, the lens goes round and holds him and it together, where at 844x390 it used to end on his face alone. When his words come back, a kite he says appears beside him in the close shot. In a talk the lens takes the side with the shorter turn, and he stays sharp beside the group (seen in the court's talks; the shell, where that fault was found, was not looked at). The garden arch clears away from the lens. The ground no longer stands over his soles on the pool island (measured, not in a still). In code, not seen: people beside or behind the lens are no longer taken away; what he made stays drawn beside him in a near shot; a thin post behind him no longer throws the lens in and out; dragging the view during a move no longer whips it round him (shown by a calculation). **Checked by the supervisor:** stills at both sizes. At the first word the lens holds his face and hands while the kite forms from a teal lattice (`first-word-1920.jpg`, 80.3 to 83.2). At a making the lens turns up to the thing in the sky and comes back behind him, the kite large in the picture and Zip still in it (`making-1920.jpg`; `making-844.jpg` to 16.3). From 17.2 in `making-844.jpg` the view is high over him and everything behind him stays blurred to the end of the sheet: the talk never reaches its picture (CM2-R4 as the review has it). The staged tree type-checks clean by itself. **Not checked by anyone:** any of it moving; a talk on the final build; the first making at 844x390 on the final build; the move from film to play at 1920x1080; Medium and Low; a real phone. **The review** (30 findings, 0 refuted; `experiments/bellweather-arcade/qa/reviews/review-CM2.json`; ledger CM2-D1 to D3 and CM2-R1 to R21). What a player would still meet, heaviest first: when he stops by someone and the view has to turn more than about 65 degrees, the lens stops partway and stays blurred, sometimes with the person out of the picture (R1; this landing made it show); at the first making the picture freezes for a quarter to half a second, by look runs on a busy PC (R2, new); the first making is two fast half-circle swings (R14), and in the last run Zip was small among passers-by (R15); a group in plain view up to 4.8 m off can vanish and come back within about a second (R5); people cut off by the picture's foot stand large in front of him, after the loss above all (R4); a lamp's bent pole and people drawn as dots cross the move from film to play (R11, R12); after a talk the view still swings back about 100 degrees in under a second (CM1-D3, from the recorded rows of look runs); a dark pier stands in the right half of the picture for about ten seconds at the closed door (D2); "a red kite" comes out grey and see-through, a new model meeting the old recolouring (D3). **Closed:** CM1-D1, SM1-D2, D1222-13 and CM1-D5, each with its evidence in the row; D1222-36, CR3b-01 and CR3b-05 in code only; CM1-D3, D1222-05, D1222-24 and SM1-D6 partly. Still open: D1222-10, D1222-11 and TS3-D5 (D1222-37 was not judged here; SB3 mended it). The flower arch across the Warden's mask (R3) is closed: MF2's two lines went in with this commit. **Next:** the CM2 worker mends R1 first (one line), then its other rows and what other reviews passed to the lens; QM1 takes R2, the largest of its items, with R6, R14, R18 and D3; SB3 has R20.
- **23 Dec, 12:06. SB3 has landed: in the Warden's scene spoken lines jump about far less while they are read; lines stand clear of faces in the stills and break into even rows; floating words lost their dark cards; and a painted thumb can show a phone player how to walk.** (Worker: Claude Opus 5.6; final build `b-fa5f2c6036f6`; nine of the 14 sheets are from builds before it, six of them from the one before, `b-ccc3c37875bc`; `experiments/bellweather-arcade/TASK-SB3-NOTES.md`; sheets `quality/sb3/` (14), first `scene-844.jpg`, `pool-844.jpg`, `voices-1920.jpg`.) **What changed for the player:** in the Warden's scene Zip's joke stands above the heads and not across the bodies; a line that has to go far fades and is written again in its new place instead of sliding across the picture (in the worker's logs, moves inside a shot of that scene at 1920x1080 went from 9 to 1; at the pool lines still move 10 to 14 times, mostly following a speaker who leaves the picture); no more rows of one word; when somebody outside the picture speaks, the brush stroke comes in from that edge; the words the Warden takes from people are small brush letters over their heads, not dark cards; in the stills people stand clear of a word that has just fallen; at the gap an old word goes when a new one comes, so BRIDGE can be read; the lab's lines are larger on a big screen. In code, not seen: words near the lens shrink and thin out, a flying word passes beside Zip, the mark for a thing without wings is bolder (seen only as a drawing). **Checked by the supervisor:** stills at both sizes. In the Warden's scene at 1920x1080 every line stands clear of its speaker's face, his in a pale bubble beside the mask and Mira's above her head; the gardener's three lines sit low at the right edge (`scene-1920.jpg`). At 844x390 the pool's ring of words and the seal's disc read, and the smallest floating words are too faint to read (`pool-844.jpg`, stills s-68 and s-123). The "say anything…" line with its microphone lies across the people in the middle of the picture, beside the painted thumb (`thumb-844.jpg`). The staged tree type-checks clean by itself. **Not checked by anyone:** any of it moving, at true speed or with sound; a real phone; the Warden's joke with him out of the picture; quick swipes, beyond the worker's own test on an earlier build. **The review** (23 findings, 2 refuted; `experiments/bellweather-arcade/qa/reviews/review-SB3.json`; ledger SB3-D1 to D3 and SB3-R1 to R16). What a player would still meet, mostly at 844x390: after an ordinary start the thumb is used up unseen behind the title (R1, read in code; the worker's runs all skipped the title); the gardener's paint, run out to the edge, covers the bell sign (R3); 'bird' and 'dark' show in pieces behind a line (D2); the gardener, out of the picture, seems to be the woman with the braids (R9); at the seal the door's line lies across the top of the disc (R10) and the words of Zip's ring run over it (R11); the words taken from people are specks on a phone (R13). Smaller: people may cross a fallen word after 5 seconds, while it is still large (R2); the taken words are mirrored for one picture after a cut (R5). Two overlaps passed on by WL1 are not mended here: the prompt over a line at the pool, which an older change may already prevent, and one line over another that is still drying (R6). **Closed in the ledger:** MR1-D1, SB1-D9, N09, D1222-34, D1222-37, D1222-50, D1222-51, seen in stills; D1222-35, CM1-D2, ZN1-D3, LN1-D5, CR3b-06, W15 in code only; GI1-D4, SB1-D2, TS3-D4, D1222-32, CR3b-02, PH1-D4 partly. **Next:** the SB3 worker gets the mends in its own files, thumb first, with three of PH1's: the arrow keys always walk (PH1-R12), no microphone where the page cannot listen (PH1-R10), small words at the start on a phone (PH1-R11). QM1 gets R2, R5, R13 and R14 (the pink mark lost against the awning).
- **23 Dec, 12:06. ZM1 has landed: Zip's new sculpted body (v5) is in the game behind a switch, `?zip=v5`; players keep today's body, which shares its changes to his light, flakes and scarf.** (Worker: Claude Opus 5.6; final build `b-9ba464ff9f0c`; `experiments/bellweather-arcade/TASK-ZM1-NOTES.md`; sheets `quality/zm1/` (10), first `10-film-arrival-v5.jpg`, `01-court-v4-left-v5-right.jpg`, `04-face-and-speech-v5.jpg`.) **What changed for the player:** with no switch, today's Zip: his own light has a ceiling, so joy at the Gate no longer washes out his face and chest (seen in stills, one build before the last); his eyes stay shut in the film until he opens them (seen at 55.6 s); in code, not seen on this body's final build: plates leave him when he makes something and settle again, people near him tint his face softly instead of in dark patches, fewer flakes show round him from further off, and the scarf bends more in wind. The review read every shared change and found no fault in them, but the ceiling dims all of his light, most over the face, and nobody has shown that his feelings read as strongly as before. With `?zip=v5`: a body of carved plates with eyes, lids, a mouth and all his feelings, four clips of his own (standing, casting, a two-handed making, a crouched landing), and Medium and Low versions. **Checked by the supervisor:** stills at both sizes. Side by side in the court the sculpted body has the stronger outline, on a desktop and on a phone, but its pale legs sit close to the sunlit paving (`01-court-v4-left-v5-right.jpg`, `05-small-screen-844x390-v4-left-v5-right.jpg`). In the film's closest shot its closed lids are streaked brown (55.30 and 56.10) and the hollows at the collarbones are ragged and dark (56.7 to 57.6) (`10-film-arrival-v5.jpg`). Its courage reads as a frown (`04-face-and-speech-v5.jpg`). The staged tree type-checks clean by itself. **Not checked by anyone:** either body moving at true speed; frame cost; a phone; the final Medium and Low files of v5; today's Zip on the final build anywhere but near 55.6 s of the film, and on Medium or Low at all. **The review** (25 findings, 0 refuted; `experiments/bellweather-arcade/qa/reviews/review-ZM1.json`; ledger ZM1-D1 to D4 and ZM1-R1 to R19). On v5 only: his closed eyelids are streaked brown in the film's closest shot (R1); if one of his seven files fails to load, the old code-built figure stands in, not today's Zip (R3); his pale legs melt into the sunlit paving (ZM1-D3); torn dark patches at the collarbones in the same close shot (R13); ragged plate edges at waist and hips (R14), dashed lines like stitches on hair and shoulders (R9), hands that look pitted close up (R15); brave reads as worried (R12); the mended mouth has never been looked at in the final Medium and Low files (R6); his happy jump at the first making is cut off by the cast (R2); Low is heavier than today's Low, 72,815 triangles against 52,515 (R4). On today's Zip the film from 57.6 to 60.2 s still has to be looked at (R7), and paired pictures are missing (R19). **Closed:** CR3b-03, CR3b-07, CR3b-08 and CR3b-10 (shown by the worker's probe, in no still); G06, HA1-D1, HA1-R8 and HA1-R10 (seen in stills; HA1-R10 on High only). Partly: HA1-D2 (v5's face only), and CR3b-04, which rests on PL1's change to `play.ts`, landed in the same commit. Still open: HA1-R4, HA1-R9. **Next:** the ZM1 worker gets the list, the eyelids first, then the jump, the fallback, Low, the legs and paired sheets of today's Zip; HA1 gets the kneel with reduced motion. **For Desmic when he looks:** once those are mended, whether v5 becomes the Zip everyone sees, with `?zip=v4` kept to compare.
- **23 Dec, 12:06. WK1 has landed: most words a newcomer tries now have a nature of their own, names of two words stay whole, and words in other scripts and pictures are heard.** (Worker: Claude Opus 5.6; last build `b-df6708bf7e7f`, the stills are from `b-24f05771a717` before it; `experiments/bellweather-arcade/TASK-WK1-NOTES.md`; `quality/wk1/`: 14 stills and 3 tables, first `01-elephant-844.jpg`, `03-cafe-844.jpg`, `04-hindi-1920.jpg`.) **What changed for the player:** of a newcomer's likely first hundred words 98 now have a nature (follows, floats, shines, stands in the way), where 36 had one (counted by a table, not in play); ice cream is one thing, café keeps its accent, and an elephant in Hindi, in Russian or as a picture is made (these are in the stills). A killer whale was made in the worker's first logic run, on an older build. In code, not seen in the game: blood orange passes the guard and more slurs are stopped; illness, death, war, faiths and peoples stand still without a joke; a plain line of self-harm makes nothing and Zip says nothing; Hindi letters stay whole. Remarks for single words, 'an' for 'a', plurals and the puzzled creatures are written as data and wait for SY1. **Checked by the supervisor:** stills at both sizes. A creature of piled orange letters with eyes follows him, one letter showing and the rest stacked on it (`01-elephant-1920.jpg`: WK1-D7). An orange elephant with eyes stands in the court and the purple letters of "café" keep their accent, the f behind Zip (`07-cancer-1920.jpg`, `07-cancer-844.jpg`); what "cancer" made cannot be picked out at either size, as the notes say. The guard was read by the review and by the papers' checker, not tried by me. The staged tree type-checks clean by itself. **Not checked by anyone:** the second round in the game; anything moving or heard; the typing line with other scripts; a phone. **The review** (37 findings, none refuted; `experiments/bellweather-arcade/qa/reviews/review-WK1.json`; ledger WK1-D1 to D9 and WK1-R1 to R26). Heaviest: a self-harm line that is run together, misspelt or disguised still becomes a creature Zip jokes about (R1). What follows him is unreadable, all its letters on one spot; the fault is older, but it is now what a newcomer makes most often (D7). Zip still jokes over a word that should stand still when it floats (D9) or when the player says many, bigger, smaller or ride (R2); such a word can catch Mira's page (R3), and a passer-by's waiting remark can follow it (R4). **Worse than before this landing:** a few plain lines of self-harm that the old guard stopped, because it stopped every line with kill, gun or blood in it, now become a creature with a joke (R1; found by the table tool while these papers were checked); some harmless lines now vanish without a word or a sound (R6); full moon, top hat, beach ball, Christmas tree and rope bridge lost their painted picture and are letters (R5); 'scared' shines like a halo (R8) and 'bleach' becomes a bridge (R10), both read as slips for other words. After the loss a word in another script gets 'Just letters' and may drop none (R7). **Next:** the guard and the vanishing lines go back to the WK1 worker first, then the missing words; QM1 takes the small mends in `play.ts`; SY1's brief gets bodies, colours, remarks, names and D7; SB3 the lettering of other scripts and the pictures in spoken lines. **For Desmic when he looks:** what Zip should do when someone writes a line of self-harm; until he says, nothing is made and Zip stays silent.
- **23 Dec, 12:05. AS1 has landed: twelve things Zip says into being have a shape of their own: dragon, dog, flower, cat, bird, fish, kite, tree, house, moon, star and boat. They stand but do not move yet.** (Worker: Claude Opus 5.6; last build copy `b-a25d3ac2490a`; `experiments/bellweather-arcade/TASK-AS1-NOTES.md`; stills `quality/as1/` (21), first `dragon-in-the-game.jpg`, `stands-in-the-game.jpg`, `ride-on-the-dragon.jpg`.) **What changed for the player:** the flower is built full grown, a bed with one big red bloom, where, by the code, almost nothing showed before. The other eleven are painted models in the town's colours, most of them in place of balls, boxes and cones; "dragon" and "dog" had no shape at all and came as letters. They are already in the checkout through WK1's word file, and reach the committed game when that file lands. A dragon's beating wings, a dog's trot, a colour word that comes out right and a ride on the dragon's back need a few lines in `play.ts` and `dream.ts`, which so far were only in the worker's build copy. Until QM1 adds them every made animal but the bird is a stiff figure. **Checked by the supervisor:** stills at both sizes. The made things stand in the court in the town's own faceted paint: a ringed moon, gold stars and a boat with a striped sail (`stands-in-the-game.jpg`, 1920x1080). The dragon flies over the people's heads and reads at once (`dragon-in-the-game.jpg`). At 844x390 Zip stands on the dragon's back above the bell arch (`ride-on-the-dragon.jpg`, from the worker's wired build copy). The staged tree type-checks clean by itself. **Not checked by anyone:** any of it moving, or sound; speed, above all many dragons; a real phone; Medium and Low; riding the dog or the boat; the bird that sits by its word after the loss; a coloured kite or dog with the new line in. **The review** (42 findings, one refuted; `experiments/bellweather-arcade/qa/reviews/review-AS1.json`; ledger AS1-D1 to D4 and AS1-R1 to R28). What a player would meet today (from the code and from stills of build copies; no still shows the checkout as it is): "a red kite", one of the game's own example lines, comes out a muddy plum and grey-teal (R1), and a blue dragon plum (AS1-D2); "ride" shrinks the dragon to about 2 m, under the picture's edge, and Zip stands on air (AS1-D1); the ride goes through the great tree, whose crown fills a third or more of the picture, in the last build partly as flat dark red (AS1-D3); the house can appear hidden behind people (AS1-D4); after the loss the bird by its word lies on the paving on its belly (R2, from the code). Twelve dragons are 792 separate draws, and a hitch as they appear is likely (R4, counted, not timed in the game). Made things cast no shadow (R5). A bystander's remark is painted across the new thing (R15), and someone says "Oh, it has eyes." about a house (R20). At 1920x1080, in one run, the flower bed was mostly out of the picture three seconds after it was made (R21). As models, the house is the weakest, with flat yellow discs for windows (R17); the bird is lost against the town on a phone (R19); the tree is plainer than the great tree beside it (R23). **Next:** QM1 takes the lines for moving, riding and colour first, then one still of a red kite at both sizes; the AS1 worker improves the house, bird, kite, tree and star; the ride through the tree and its framing go into RD1's brief, the house's place to WL1, who holds that file, the timing of many dragons into TQ1's; CM2 gets the blurred makings (R14) and the flower's shot, WL1 the things that stand in the stream (R22).
- **23 Dec, 12:05. AS3 has landed: nine models as files, for a town with living creatures and things in people's hands. None of them is in the game yet, so the player sees no change today.** (Worker: Claude Opus 5.6; no game build, Blender only; `experiments/bellweather-arcade/TASK-AS3-NOTES.md`; models `public/props/life/` (nine GLBs, under 1 MB together), Blender scripts `authoring/props/life/`; sheets `quality/as3/` (14), all Blender's; first `pool-in-place.jpg`, `beside-painting-39.jpg`, `heron.jpg`.) **What changed for the player:** nothing until the next tasks place them. What is ready to place: a tall heron for the round pool that can stand, turn its head and strike at the water; a swift that flies, glides and clings to a wall, with a very light copy for a flock; a small golden long-tailed animal that idles, runs and startles; a little sailing boat with a lamp and a fishing rod with line and float for the pool; a watering can and a loaf for people's hands; and one plain far figure with a four-step stride, to replace the upright capsules on the big halls. The gaps they are meant for (no living creature near the player, stand-ins at the pool, the gardener's empty hand, capsules on the halls) stay open until then. **Checked by the supervisor:** the sheets, which are Blender's (nothing is in the game). The pool set at both sizes: the fisher on his stool with rod, line and float, the heron, and the small boat at the rim (`pool-in-place.jpg`). Beside paintings 39 and 34 the heron and the swift hold up; the ground animal is plainer than the painted one and the loaf duller than the painting's glowing loaf (`beside-painting-39.jpg`). **Not checked by anyone:** anything in the game's light, haze and painted shading; any motion at true speed (only strips of stills); the flock and the far walkers drawn as many copies at once; speed on a phone. **The review** (27 findings, none refuted; `experiments/bellweather-arcade/qa/reviews/review-AS3.json`; ledger AS3-D1 to D9 and AS3-R1 to R15). The outlines are good, the boat, heron and rod best; close up all nine look plainer than the painted townspeople. What matters before these go into the game: the loaf looks like a carved bowl with bread inside (D4); the running animal's front paws never touch the ground and its hind toes dip into it (R1), and it stands stiffly (D6); the gardener's fingers do not close round the can (R10), and the loaf is not clearly resting on the baker's far hand (R7); the swift's wings have a saw edge and small holes when folded (D1); the heron's neck is a plain white tube up close (D5). Four things would have misled the next worker: the usual way of turning a head would roll the heron's instead of turning it to Zip (R2), the pictured heron stands 14 cm down in the water and not on it (R4), the pictured fishing line was already 12 percent longer than the file's and still hangs short of the water (D9), and the rod was fitted to a sitting pose that is not the game's (R8). In the pool's phone picture the heron faces the lens and reads as a pale post; side-on it is plainly a heron (R14). The nest wall has no hollows for swifts to come out of (R11), and a flock at 25 to 60 m is specks on a phone (R13). **Decided by the supervisor:** the swift keeps its blue back, with more white on the belly and lighter underwings (D2); the loaf is reshaped before anyone uses it; the ground animal is polished, not replaced. **Next:** the AS3 worker gets the mends and the corrections to its notes; IN1's brief gets the heron, boat and rod, WL2's the swifts, the wall, the animal and the far walkers; CT1 gets the can and the loaf, and waits for the new grip and the new loaf.
- **23 Dec, 11:14. PH1 has landed: a link that puts the first level on a phone at home, and a hosted page of the level that is built and not published.** (Worker: Claude Opus 5.6; builds: `phone/dist` of 08:45, hosted copy from `b-8d74941abda1`; `experiments/bellweather-arcade/TASK-PH1-NOTES.md`; stills `quality/ph1/` (14 and `log.txt`), first `phone-844x390-3-play.jpg`, `phone-844x390-4-walk.jpg`, `hosted-1920x1080-3-play.jpg`.) **What it is:** `experiments/bellweather-arcade/play-phone.cmd` builds the level and serves it on the one address a phone on the same Wi-Fi, or on the laptop's own hotspot, can reach (plain http, port 8063 to 8067; never every address at once); the bare address gets the level's settings (the same as `play-local.cmd`, at Medium unless the phone chose otherwise in Settings); files carry a tag from their content and go packed, so a reload sends only what changed; the window says in large letters what to type on the phone, and what to try when no phone has come after a minute. `tools/build-hosted.py --level city` makes the hosted page of the level (694 files, 154 MB with the models as text). **Nothing is published; publishing waits for Desmic's word.** **Checked by the supervisor:** the review's digest read in full; the phone page and the hosted page reached title, lab lines and play at 844x390 and the hosted page at 1920x1080 with 0 files missing and 0 page errors (the worker's look run on the RTX at Medium, 10:01 to 10:16); a thumb on the stick walked him 9.4 m on both 844x390 pages. **Not checked by anyone:** a real phone (touch on glass, full screen, the landscape lock, speed and memory on the F15 or S24), the link at the laptop's real Wi-Fi address, sound (every muted run logged an audio device error), and both pages with today's source (the builds are from 08:45). **Before Desmic first starts it:** while its window is open the game can be opened by every device on that Wi-Fi; over plain http the phone's microphone will not listen, so words are typed; Windows should not ask about Node.js on this laptop (a rule allowing it on Public networks exists), and if it does, allowing is what lets the phone in; a reload on the phone starts the level again (nothing is saved yet). **The review** (23 findings, one refuted; `experiments/bellweather-arcade/qa/reviews/review-PH1.json`; ledger PH1-D1 to D4 and PH1-R1 to R16). In PH1's own files, for the hosted page, which nobody sees yet: choosing Auto graphics can never give High (R1), and the game's own "could not load" screen with its button is painted over by a bare technical line (R2); for the home link: the two lines that explain the Windows question come after the first listen (R3), opening the address on the laptop itself cancels the help for a phone that does not come (R4), and starting it with `here` while a phone plays can empty the folder being served (R7). These went back to the PH1 worker. **Found on the way, in the game itself:** on a keyboard the line the game opens by itself at the start of play takes W, A, S, D and the arrows, so he cannot walk until a word is sent or the line is closed (R12; the probes of WL1 and PH1 lost their walks to it; to SB3 with a suggestion: the arrows always walk); the page offers a microphone where it cannot listen (R10, to SB3); a spoken line's paint hides floating words at 844x390 (PH1-D4, to SB3); a web-page card about a faster graphics card lies over the first moment of play on a built-in chip (PH1-D2, to UI1); the pause button is a speck at 1920 (R15, to UI1); the browser tab still carries an old study's name (R5, `main.ts:173`).
- **23 Dec, 11:08. AS2 has landed as files: the Gate's face, the door of the way and the seal's lodge. None of them is in the game yet.** (Worker: Claude Opus 5.6; `experiments/bellweather-arcade/TASK-AS2-NOTES.md`; models `public/props/way/` (four GLBs, 10 MB), Blender scripts `authoring/props/way/`; sheets `quality/as2/` (17), all Blender's, none from the game.) **What it is:** the Gate gets a face that reads: one folded sheet of brass under a stone eave, eyes that turn behind cut openings, sixteen shape keys (blink, brows, smile, the five mouth shapes of the lip-sync, pages that fan like a book held open), eight named expressions with their weights, and a suggested acting of its answer without a line. The door of the way is a ring of folded stone with two pleated leaves that curl open and a latch that lifts first. The seal's lodge is one room under a folded shell roof, with a lit room behind its door. Nothing is wired: GT2 places the face, WL2 the door, IN1 the lodge. **Checked by the supervisor:** eleven of the seventeen sheets. The door is the best of the three and could stand in the town as it is; the lodge's front is charming; the face is the right idea and not yet the right object: a clean toy mask beside the paintings, with a mouth that is an open slot even asleep. **Not checked by anyone:** anything in the game's light, haze and paint pass; motion at speed; the face with the voice. **The review** (30 findings, none refuted; `experiments/bellweather-arcade/qa/reviews/review-AS2.json`; ledger AS2-R1 to R20). What matters before these go into the game: the notes' turn for shutting the lodge's leaves has the wrong sign (right: LeafL y +128, LeafR y -128); the lodge room's side walls face outward and are culled, so a look inside shows bare violet stone; in the last picture (40 degree lens) the face is cut at the eyes, and the game's name would land across eyes and mouth; the Gate's speech anchor falls on the new face's forehead; the Gate's answer plays in the wide picture, where asking and letting through look alike; the face file is 5.5 MB, about half of it shape-key normals; the blinking lids do not fill the eye openings; vines and flowers float off their stems on all three; the swifts' holes are half buried; the door's frame is wider than the box the game blocks. **Next:** a rebuild list goes to the AS2 worker (the face's paint and a mouth that shuts first), and the points for GT2, WL2 and IN1 go into their briefs. **For Desmic when he looks:** whether this is the right face for the Gate, or Sol should draw it and a generator make it (the worker's notes hold a prompt for that).
- **23 Dec, 10:48. WL1 has landed: the world holds together on a slow load, the pink band is a small streamer, and the foot of the wall of water is spray.** (Worker: Claude Opus 5.6; builds: before `b-f154e211a96e`, second look `b-e2f9f9bf2eb3`; `experiments/bellweather-arcade/TASK-WL1-NOTES.md`; sheets `quality/wl1/` (11), first `pairs-shell-things-1920x1080.jpg`, `pairs-water-tree-1920x1080.jpg`, `wide-against-painting-34.jpg`.) **What changed for the player:** the first picture now waits for the city and the court (25 s at most, with the title or the lab's lines up and answering meanwhile); the court's pieces load together and are asked for again when one fails, so the great tree, the hall and the isles are there on a slow load, where a bare trunk and missing isles stood before (the cause of ZN1-D5 was a slow load, not the size); the old green tree's bare bark is felled once the great tree stands; the flat pink band across the court is a small silk streamer on a reed, furled in the Warden's scene; the mist that filled the near corner is cleared; the foot of the wall of water is torn spray and no longer a cloud's edge; the lake has glitter and the round pool is on the styled water; the shell has a violet edge; twelve lanterns said at the gate leave the gate open; a bridge said among people is placed near him. **Checked by the supervisor:** the pair sheets at 844x390 and at 1920x1080 and the wide sheet against painting 34 (the gains above are in the pictures, and so are the leftovers below); the staged tree type-checks by itself (373 files, `tsc` exit 0); the 13 shared files went in with WL1's lines alone, taken from a snapshot of 10:16 (in `src/main.ts` only WL1's test on the restored-graphics line, without UI1's unlanded parts of the same line; two unmarked spots of `court-place.ts` were taken as WL1's). **Not checked by anyone:** any of it moving or at speed; Medium and Low; a real phone; WL1-D3 (the cover kept up when the graphics are lost during the load) has never been seen working; the failed-file and bare-trunk cases were last run on the build before the last. **The review** (22 findings, none refuted; `experiments/bellweather-arcade/qa/reviews/review-WL1.json`; ledger WL1-D1 to D4 and WL1-R1 to R16). What a player would still meet: just past the bell gate a new thing can land off the edge of the picture or far away, and "bigger" hardly grows it, because the gate's box is counted even when he stands under or beyond it (R1, made by this landing; first on the follow-up); the made bridge still lies flat through the round stone bowl and is a dark streak at 844x390 (R3, R10); "castle" is made but is nowhere in the picture since WK1 changed its kind (R4); Continue can show black for up to 25 s now that the first picture waits (R5, to UI1 and FS1); inside the closed shell the streamer flies again across a bystander (R6); the round pool is one flat teal disc with no sign of water (R13); from the pool the wall's foot is still a straight cream line (R11); close up the lake's glitter reads as cream flecks (R12); a flat cloud bank stands in front of the wall of water (WL1-D4, older than this task). The walk that was to prove the gate stays clear never made anything near the gate (R2: the say line was open and took the keys). **Closed:** ZN1-D5, SM1-D1, ZN1-D2, D1222-53, D1222-52, D1222-25 (each with its leftover named in the row); D1222-54 and LN1-D6 partly. **Follow-up** sent to the WL1 worker this hour: the five that touch `play.ts` first (that file is to be split), then the water and a forced loss of graphics. **Also in this commit:** `tools/landing/idx-tsc.sh` writes git's and tsc's output to files and compares two listings, after a listing of 371 files arrived as 313 through a shell pipe on the full machine (the first two type checks of this landing stopped on it). Every secrets check since 22 Dec had gone through such a pipe, so all 114 commits since then were checked again from a file: no key and no address in any of them.
- **23 Dec, 09:34. The morning's clock is decided, UI1's follow-up is pushed, and two reviews are back.** **Pushed:** UI1's follow-up, commit `bdd33ee`; `origin/main` and `origin/dev` both at `bdd33ee179f5` (read back with `git ls-remote`). **The morning's clock (the supervisor's decision, timing data that can be changed; not Desmic's rule):** his own time with the power and the town, then Mira, then the Warden on her last unfinished line, in the middle of the player's next making. About three minutes for most players, never before about 1:45, and 5:30 ends every hold. It replaces the test that brought the Warden at the first letter past 90 s, which made answering a townsperson the thing that ended the morning. The page workers build from is `docs/briefs/MORNING-CLOCK-20261223.md`; the entry is at the end of `docs/DECISIONS-20261210.md`; the study (ten agents: the code as it stood, three designs, two judges, a decision, a refuter who broke the first version in eleven places, all folded in) is kept whole in `docs/reviews/morning-clock-20261223.json`. MI1 builds the clock as a file with no scene in it and runs four kinds of player through it as a table before wiring. **Nobody has played it: every time is a sum.** **JN1's review** (the table of joins): 35 findings, none refuted. Wired as its notes proposed, about twenty pairs would lose the way over the gap that today's play gives, and the pair chosen to tempt her at the dark (the hole where a star was) looks like a ringed planet. Sent to JN1, who is building the second part; the first part lands with it. **CT1's review** (the town): 26 findings, none refuted. The one that matters most: the town laughed and cheered at dark and loaded words ("slave", "chinese", "hijab", "floating coffin"), because a float undid the stillness and unsorted words counted as funny. Sent to CT1 and to WK1, who owns the list of such words; also: an ignored want never lapsed, people talked over each other, the same line came back every other time, and many written gestures have no movement behind them. Both sets are in the ledger as JN1-R1 to R35 and CT1-R1 to R26 (with CT1-D1). **Reported and under review for landing:** WL1 (the world holds together: the first picture now has the great tree and the hall in it even on a slow load, the flat pink band across the court is a small streamer, the foot of the wall of water is spray; the supervisor looked at its two pair sheets at 1920x1080 and they are a plain gain) and TS4 (the shell and the seal: a right guess said too early is kept, the bell steps aside when the shell opens; the supervisor looked at its first three stills; its own TS4-D2, words overlapping in the seal's third exchange, shows in one of them). **Told to go on:** CT1 (the town's life in new files, wired only in its own build copy), WK1 (its 1920x1080 look ran at 09:19; three small mends and JN1's names), UI1 (the review's remaining list: Escape while the city loads, the lost-graphics screen, the rail stroke's cut). PH1 (the level on his phone) reported its link and hosted copy working in the logic lane, with one look still queued. **Still waiting in the look queue** (twelve tickets at 09:20): PL1, the follow-ups of MF2 and HA1, SB3, LW1, MI1, PH1. **New in git with this entry:** `qa/reviews/` (the review of each landing as its readers returned it: MF2, HA1, VZ1, FS1, UI1 twice, JN1, CT1), so every ledger row can be traced to what was checked.
- **23 Dec, 09:03. UI1's follow-up has landed: the title's settings and the pause card after their review.** (Worker: Claude Opus 5.6; build `b-2ebd8d4876b0`; `TASK-UI1-NOTES.md`; sheets `quality/ui1/title-844.jpg`, `title-1920.jpg`, `pause-844.jpg`, `pause-1920.jpg`.) What changed for the player: Escape on the title opens the settings, which are now a page of the lab's own monitor (scan lines, lit rows with a caret, sliders made of blocks, [on] and [off]); the arrow keys walk every button and a page reached by keys is painted at once; under the pause card only the softened picture of the place stays, so the play's own words no longer show between the buttons; the switches say "Sound off" when they are off; the frame-rate test and the build's name are small words at the foot. In the first level the pause card has Game and Settings only: the old game's Play page and Journal are kept behind `pages=old` on the address (the supervisor's decision on UI1-D1 and UI1-D2; nothing was deleted). New probe `tools/probes/ui1-keys.mjs`. **Checked by the supervisor:** all four sheets looked at, at 844x390 and 1920x1080: the pause card reads as part of the game now; the staged tree type-checks by itself; `src/main.ts`, `src/style.css` and `src/hud-world.ts` went in with UI1's hunks alone (HA1's one line in the style sheet and SB3's hunks stay in the working tree). **Mended by the supervisor in the landing:** the new rule that clears everything from under the pause card also hid the loading layer, where the game writes "Reload the game" when the browser drops the graphics; in the film there was no way out. One selector added (`:not(#loading)`); read, not run (UI1-R11). **Not checked by anyone:** the last three style touches in the game (they were seen in the layout mock only); a real phone; the lost-graphics mend in a run. **The review** (17 findings, none refuted): the ledger has them as UI1-R11 to R20 and UI1-D3. What a player would meet: Escape on the title while the city still loads opens the game's pause card instead of the settings (R12; with `play-local.cmd` this is the normal start); at 1920 the big yellow stroke in the rail ends in a hard vertical cut (R16; the cause is in the shared painter `src/kit/air-letters.ts`); on a small window of a PC's built-in chip the settings are taller than the screen (R15). These went back to the UI1 worker with FS1-R8 (the bare lost-graphics screen). **Closed:** UI1-R1 to R9; UI1-D1 and D2 for the first level. UI1-R10 stays open for the saving task. **Also this hour:** JN1 (two pieces make a new thing) and CT1 (the town is people) handed in their first parts, both writing and data with nothing wired: JN1's table has 38 joined things each with its reverse (a bell and a cloud make a sheep, a cloud and a bell make thunder) and CT1's town has wants of its own (a child who wants a dragon that is "not a nice one"). The supervisor read both, accepted JN1's table and sent it on to build the joins in new files; both are under review for landing. Both ask for more room in the morning than today's clock gives (Mira sets out 2.5 s after his first making; the Warden comes at the first letter past 90 s), so one decision on the morning's clock is being worked out for CT1, JN1, MI1 and LW1 together (workflow `morning-clock`).
- **23 Dec, 08:21. FS1 has landed: the start, the wait and the film's sound.** (Worker: Claude Opus 5.6; build `b-81ae2a00bac5`; `TASK-FS1-NOTES.md`; evidence in `quality/fs1/`, 153 stills and logs; its ten recordings, 25 MB, stay on the PC for a listener and are not in git.) What changed for the player: the lab's room and both people's typing are heard from the first line. If the city is not ready after Pim's third erased question, Pim presses the key: the lab goes dark, the letters of what they said come loose and drift into one far point of light, which grows with each real stage of the load and takes on the colours of the lake, the blossom and the morning, with a far voice breathing in it; the sky opens out of that point. When the city is ready sooner the film goes on as before, and no line was reworded. Escape in the black no longer locks the game; "Reload the game" can be pressed when the graphics are lost in the film or the lab shot; pause and a hidden page stop the world's sound; letter blocks knock only when they land; the town's murmur loops stop when the town is silenced. New kit file `src/kit/landing.ts`. **Checked by the supervisor:** the wait's sheets at both sizes (`after/start-1920-film.jpg`, `wait/sheet-844.jpg`): a wait that belongs to the story, which is the right idea; the staged tree type-checks by itself; `src/main.ts` went into the commit with FS1's part alone, written into the index by hand because two of its lines also carry UI1's follow-up; `src/kit/soundscape.ts` without TS4's two hunks; `src/lab-scene.ts` without SB3's. **Not checked by anyone:** anything by ear (levels only: the wait about -44 to -50 dBFS, the quiet court -52 to -60); how long the wait feels; the wait inside the game at phone size; the light after Continue inside the game. The two lock mends were shown on an earlier build (`b-e01d5e804069`) whose guard files are identical to the final ones; CR3c-05 was mended in code and never made to fail. **The review** (21 findings, 10 stood, 11 partly, none refuted): the ledger has them as FS1-R1 to R11 beside FS1-D1. What a player would meet: the gathered light and its colours go out just before the sky opens, and what opens is a plain cream disc on black (R3); when the words come loose about half the letters are already gone, so the lines look broken before they drift (R4); at phone size the wait is nearly all black with grains of two to four pixels (R5); leave the tab during the wait and the typing and the key come late by the time away (R2); for a player who holds a save of the old story, Continue pressed during a load leaves the light's voice sounding under the whole game (R1). These went back to the FS1 worker; the bare lost-graphics screen (R8) goes to UI1's next round and the flush on Zip after a skip (R9) to HA1's. **Closed:** F16, CR3c-01 to 08 and 10, B15; B14 stays open with two of its three jumps explained. **Also:** the third group of the second wave started at 08:20 (AS3 creatures and things for hands, AS4 lighter copies of the people and four new faces prepared, PH1 the level on his phone at home, BP1 the tools for a fresh player). The machine is full: every core busy, 39 of 51 GB committed, 15 looks waiting; drive C has 3.7 GB free.
- **23 Dec, 07:48. HA1 has landed: the hero's arrival.** (Worker: Claude Opus 5.6; build `b-7ec04d31a572`; `TASK-HA1-NOTES.md`; sheets in `quality/ha1/`.) What changed for the player, in seconds of the opening film: from 44 the day sinks to deep dusk and the town looks up; from 47, seen from high and far out, three rivers of stars come off the sky and the wall of water and join over the court; at 50.4 a column of light strikes the paving, which lifts in a ring, plate by plate, out under the lens, and people brace; he forms on his knees out of the light that fell and gets up; from 55 the lens is close on his face and his eyes open; at 58.2 he is down on a knee, eye to eye with the child, she ties the scarf, he flushes gold and rises into play. Control comes at 63.4 s, where it came at 65.0 (the worker's report said 61.2 and 62.6: those are the starts of the hand-over, which takes 2.2 s). New kit files: `src/kit/mote-river.ts`, `src/kit/ground-ripple.ts`. ZM1's landing motion goes in at `landing(secs)` in `src/film/cast.ts`; with `zip=v5` it already plays. **Checked by the supervisor:** the sheets looked at for both bodies at both sizes (`after-1920.jpg`, `after-844.jpg`, `after-v5-844.jpg`, the strike still, the word sheet, the fault stills): the strike and the lifted paving are the strongest picture the film has; the staged tree type-checks by itself (`tools/landing/idx-tsc.sh`: exit 0); `src/film/cast.ts`, `src/film/gathering.ts` and `src/worlds/first-words-film.ts` carried only HA1's changes and went in whole (their unmarked hunks were read by the review and are the arrival's); in `src/film/film-sound.ts`, `src/opening-film.ts` and `src/worlds/first-words-sound.ts` only HA1's marked hunks went in (1, 3 and 1; the rest are FS1's and wait for its landing). **Not checked by anyone:** the sequence moving at true speed, what the new light and plates cost, any of its sound by ear (an offline render was measured only: voices about -41 dB, the strike -22, the shimmer while he is made -50 to -67 and perhaps too faint), Medium and Low, a phone. The 844 sheet of the default Zip is from the build before (`b-f002ee1f79d9`); only sound values changed after it. **The review** (26 findings, 17 stood, 9 partly, none refuted; 26 things it could not check): the ledger has them as HA1-R1 to R11 beside the worker's HA1-D1 to D3. What a player would meet: dark patches on his face through the whole scarf scene, a moustache on the default body (D2, ZM1's skin); the default body's eyes are open in the close-up before they are meant to open (D1); the scarf pops onto his neck while the child's hands are empty (R2); a big blank slab of lifted paving fills a corner for a moment after the strike (R5); the crowd braces late, and some smile through the strike (R6); black bars flash at the hand-over (D3: the old story's cinema bars, cause read); on Auto graphics a phone draws High's 46,000 motes (R3, one line); if frames run long before the strike, it is heard before it is seen (R1); with reduced motion he never kneels (R4). All of these went back to the HA1 worker as a follow-up except the ones that are ZM1's (D1, D2, R8 to R10). **Closed:** CR3c-09 (a skip while he is made no longer leaves the held look on him). CR3b-07 and CR3b-08 are ZM1's mends and close with its landing. **Also since 07:08:** eight workers of the second wave are running (LW1, MI1, WK1, AS1, then CT1, JN1, MU1, AS2); reports are in from VZ1 (Zip's voice in the game, 40 of 47 lines), FS1 (the start, the wait, the film's sound) and UI1's follow-up, each with its review done or running; the briefs of AS3, AS4, PH1 and BP1 are read and sound. A second move of finished agents' records to drive E was checked: 78 of 78 files, 565 MB, byte counts equal; drive C had 3.8 GB free at 07:40.
- **23 Dec, 07:08. MF2 has landed: Mira's face and the staging of the moment she gives herself up; the second wave has begun (four workers started, twelve briefs written); the joins package is JN1.** **MF2** (worker: Claude Opus 5.6; build `b-ff9aebdba70b`; `TASK-MF2-NOTES.md`; sheets in `quality/mf2/`). What changed for the player: after "He wants the new words" a new low wide shot shows Mira step ahead of Zip and stand with her feet apart and a hand back toward him; she says her line facing the Warden with Zip in the picture behind her; then a shot from where Zip stands: the back of her head, and she turns and looks at us over her shoulder with the Warden's robe and open hand beyond; then Zip's face. She has new eyes and real lids (the skin itself closes), a lower, firmer brow, and a clean cheek and collarbone; the baker behind her holds a hand over her mouth; the light beside Zip's cheek in his near shot is gone. The scene is 2.3 s longer from the step `give` on; no spoken line was reworded. **Checked by the supervisor:** the six sheets looked at, at both sizes; `npx tsc --noEmit` clean on the checkout and on the staged tree by itself (`tools/landing/idx-tsc.sh`); MF2's hunks in `src/first-run.ts` (11 of 25) and `src/worlds/first-words-run.ts` (4 of 7) carried no other running task's mark and were staged by `tools/landing/stage.py`. **Not checked by anyone:** the scene moving at true speed, its sound and how the voice sits on the new cuts, the scene reached by playing the level through (the `run=warden` start was used), her new face in her other scenes. **The review** (a read-only workflow, five Opus agents: code, brief against work, stills, then a refuter; 20 findings, 10 stood, 10 partly, none refuted; 28 things it could not check, nearly all because nothing moved or sounded): the ledger has them as MF2-R1 to R13 beside the worker's own MF2-D1 to D3 (`qa/found-20261222.md`). The ones a player would meet: her rear foot hangs toe-down off the paving in the very shot that shows her standing her ground (R7, plain in `feet-after-1920.jpg`); a thick white arch of the court stands directly behind her head in the new shot from Zip's place (R9); there she gives him a pleased, gentle smile in which little of the cost shows (R5: a small brave smile is a good choice; her eyes should carry the rest); she stands beside him more than between (R6); with reduced motion on she never turns to him and the baker's hand never rises (R3); if the player has walked Zip to the lake side of the court, her step lands in the rim wall and her walk out goes backward (R1, worked out from code); her walk out now slides, 1.6 m in the time 2.4 m took (R2). All sent back to MF2. Seven ledger rows closed: MR1-D4, D1222-40 to 44 and D1222-46. **One note of the worker's is wrong and is not passed on:** HA1's skip probe times (46.5, 51.5 and later) are times in the opening film, not in the Warden's scene, so they do not move by 2.3 s. Probes that do use the Warden scene's own times after 39.4 s add 2.3 s. **The second wave.** Twelve briefs were written by a workflow of 25 Opus agents (a writer and an adversary for each, then a cross-check that mended eleven clashes between them): `docs/briefs/task-WK1.md` (the words Zip knows), `AS1` to `AS4` (made things; the way's models; the town's creatures; lighter people for a crowd), `MU1` (the score), `LW1` (the wall of water ridden), `MI1` (a played minute with Mira before she is lost), `CT1` (the town answers), `JN1` (two things together make a new thing), `BP1` (a blind player's hands), `PH1` (the game on his phone). **The plan's "AR1" is JN1 and its "WD1" is WK1**: both names were already taken (AR1 is the animation research of 20 December, WD1 the Warden's model). `docs/briefs/SWARM-20261223.md` has a section for this wave: a file the brief does not give is not edited at all (the change is written in the notes for its owner); looks are served in the order asked; what to do when the harness makes a worker hand back with a run still queued; drive C; `VOICE_LINES` as the one shape for new spoken lines. **Started at 07:00:** LW1, MI1, WK1 and AS1; the other eight follow as memory allows. **Memory.** With the voice model unloaded the PC stood at 35 of 51 GB committed and 6 GB available at 06:53; the three game windows held 8.4 GB between them. A new wrapper, `tools/probes/room.sh <GB> <command>`, waits until that much memory is available before a type check, a build or a Blender job; the second wave is told to use it. **SP1** (the split of the two giant functions, `src/city/play.ts` and `src/first-run.ts`, that most later packages need): three designs were made and judged by a workflow of 7 agents and a brief written, `docs/briefs/task-SP1.md`; not read by the supervisor yet, and it cannot start until PL1, TS4, SB3, CM2, FS1 and WL1 have landed their edits of those files.
- **23 Dec, 06:44: the documents mended to the gap map's list; the next wave being briefed; drive C.** **Documents.** Section 4 of [the plan](reviews/WHOLE-LEVEL-PLAN-20261223.md) applied by a workflow of 36 Opus agents: one mender and then one checker for each of 18 pages (this page was the supervisor's own). The checkers corrected or took back fourteen mends (a dropped instruction put back; a status that was not so; a new "never" that was nobody's dated word; the Warden's mask wrongly called superseded). Changed most: [START-HERE](START-HERE.md) (who the player is; the one checkout; pushing each landing; delete only with his word; a file map of the first level; the first level's own test addresses `run=warden`, `run=gate`), [WORKFLOWS](WORKFLOWS.md) (sections 2, 3 and a new section 5, "Land on the PC"), `AGENTS.md` (three old "read first" headings are now Historical), [FIRST-LEVEL-BUILD](FIRST-LEVEL-BUILD.md) (every row's state today), [THE-STORY](THE-STORY.md) (pointers and the table of the run only; nothing of what happens), [WORLD-BIBLE](WORLD-BIBLE.md) (the lamp rule gone, as Desmic said on 21 Dec; Zip's and the Warden's old designs headed Historical until ZM1 lands). Read by the supervisor: every changed line of START-HERE, WORKFLOWS, AGENTS, THE-STORY, WORLD-BIBLE; the new lines of the rest. **Not done:** the two pages' rewrites of Zip's body (after ZM1), and 129 further stale places the menders reported and left alone because they were not on the list (`_scratch_review/sup/dc1-result.json`): a second round. Open in the story: choice [33] says the Warden's shared mark is "the pale ring of painting 41", and in that painting the ring is the great ring of discs behind him, not in his chest. **The landing helpers are in git:** `experiments/bellweather-arcade/tools/landing/` (`stage.py` stages one task's marked hunks of a shared file; `idx-tsc.sh` type-checks the staged tree by itself). **A fresh "Now" block** heads this page. **Next wave.** Twelve briefs (WK1, AS1 to AS4, MU1, LW1, MI1, CT1, the joins, BP1, PH1) are being written by a workflow with a checker per brief and one cross-check of who owns which file; a second workflow has three designers and three judges on how to split `src/city/play.ts` and `src/first-run.ts` (SP1), which most later packages wait for. The plan's "AR1" is the id of the 20 Dec animation research, so the joins package becomes **JN1**. **The look queue, measured:** since the tickets went in nobody was served out of turn, but waits were still 11 to 16 minutes at 06:13, because the voice worker held the whole card from 06:10 for about 13 minutes (101 takes of 47 lines) and every look waited behind it. **Drive C fell to 2.5 GB free** (it was 5.3). What grows with a swarm: this session's own agent records (2.6 GB), the graphics driver's shader cache (3.8 GB, 1.5 GB of it written today), and a page file on C that Windows sizes itself (3.4 GB now). Moved, nothing deleted: the records of agents that finished before 23 Dec (228 files, 2.0 GB) to `E:\Projects\_claude-session-records\91a2b9ce\` with a note on how to put them back; C then had 3.9 GB free. Desmic's to decide (none touched): the package cache of the voice model's Python (`AppData\Local\uv`, 3.2 GB), the test browsers of the old harness (`AppData\Local\ms-playwright`, 3.5 GB), the driver's installers (`ProgramData\NVIDIA Corporation`, 8.1 GB), the Claude app's sandbox images (9.7 GB), and whether the page file should grow on E instead of C. **MF2 and UI1's follow-up handed in** (06:35, 06:40); MF2's review is running; UI1's mends are written but not yet seen in the game (its looks were still queued).
- **23 Dec, 05:58. The gap map of the whole first level is in, the first of the swarm has landed (UI1), Zip's voice is chosen, and the queue for the game windows is now first come, first served.** (1) **Gap map** (a read-only workflow of 28 Opus agents; nothing watched): 181 gaps stood against a refuter, 16 were refuted. The ten things the level still lacks, in the planner's order: joy after the loss (the wall of water is never ridden); Mira (the player loses a stranger); "say anything" (most words become the same lilac worm); beauty in what he makes (balls, boxes and cones beside a painted town); Zip noticing; music (none from first control until after the seal); play in the hands (rides and crossings run by themselves); a reason to arrange; a town that is changed by the loss; an ending and a way back in (nothing is saved). The plan with its work packages is `docs/reviews/WHOLE-LEVEL-PLAN-20261223.md`; every gap with its page, quote, file and line is `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`. Seven things in it are Desmic's to decide (the plan's section 3); none blocks the work. Render was checked: the Bellweather site's last deploy is the manual one of 7 November, so the day's pushes deployed nothing. (2) **UI1 landed** (pause card, title, pearls; Opus 5.6; build b-0a000134448d): the pause card is a game menu on a left rail with painted sliders and switches; the title is a lab terminal whose glitch tears only its own picture, with two eyes during "…is someone watching me?" and a tube switch-off at Start; the old pearls at the pool keep their size. Ledger rows D1222-48, SB1-D5 and D1222-03 are closed. Checked: the six sheets in `quality/ui1/` seen by me at 844x390 and 1920x1080; the staged tree type-checks by itself. A review workflow (five Opus agents: code, brief against work, stills, a refuter) found what the worker's probe could not: Escape on the title opens a card headed Settings with the pause buttons; in Settings from the title the arrow keys do nothing until Tab; pages reached with the arrow keys are unpainted until a click; the say line shows between the menu buttons. Those and eight smaller ones are in the ledger as UI1-R1 to R10, UI1-D1 and D2, and went back to UI1 with my decision that the Play page and the Journal (both the old game's) are hidden in this level behind a developer switch, not deleted. Not seen: anything moving, sound, a real phone, the keyboard faults themselves (read in code). (3) **Zip's voice: A** (my choice by Desmic's word; "a young man of about twenty with a light, clear tenor…", `docs/briefs/task-VZ1.md`). VZ1's Part 1 made three candidate voices of eight lines each and found a third route (the design model given the description, the line's direction and the sound codes of one fixed reference) that keeps him one person and still acts: 70 of 72 takes land on their own voice. Nobody has heard them; Astra listens in the next batched chat (`_scratch_review/vz1/candidates/index.html`). Part 2 is running: his lines before the loss first, whole lines for the likeliest first words, no clip for what he thinks while his voice is taken; one hold of the card, then it waits for my word. (4) **The queue.** Measured: about 18 look runs finish in an hour, 3 to 4 minutes each; at 05:35 twenty probes waited and the oldest had waited 70 minutes while later ones got in. Look runs now take a ticket and are served oldest first (`tools/probes/lib/player.mjs`; tested on a scratch copy: four waiters in order, a killed one passed over after 45 s). A third window on the RTX was weighed and not added: three windows held 5,527 of 6,144 MiB on 22 Dec. Each landing from now gets the same review workflow before its commit, and the staged tree is type-checked by itself (`_scratch_review/sup/idx-tsc.sh`), because one line of `src/main.ts` was shared by two tasks. Still running: ZM1, HA1, TS4, SB3, CM2, WL1, MF2, PL1, FS1, VZ1.
- **23 Dec, 05:01. The queue for the card was the swarm's limit, so there is now a third lane: checks of what the game does run on the laptop's Intel chip (`VL_CHIP=intel`), beside the two look windows on the RTX.** At 04:35 thirteen probes were waiting for two look slots, some for over twenty minutes, and the voice worker's holds on the whole card had twice stopped every look run for about a quarter of an hour (drain, then up to four minutes waiting for a quiet processor it does not need, then its job). Measured with `tools/probes/sup-chip-try.mjs` on the frozen build while the workers ran: one window on the Intel UHD at the Low tier and 844x390 loads in about 20 s, crawls for half a minute, then settles at about 35 frames a second with the game's clock at true speed; two windows at once do not both hold (29 and 5 frames a second, the same with Chrome's background throttling off), so the lane has one slot. A real probe ran through it (`sup-logic-try.mjs`: "bird" said and made, slot given back). It is opt-in in `tools/probes/lib/player.mjs` and `tools/lock.mjs`; the look and timing paths are as they were; 1920x1080 is refused; nothing about look, motion or speed may be judged from it (`tools/probes/README.md`, "A logic run"; `docs/briefs/SWARM-20261223.md`). PL1, TS4, FS1, UI1, SB3 and CM2 were told; VZ1 was told to switch off the quiet-processor wait (`VL_TIMING_CPU=101`), to make fewer and fuller holds, and to leave ten minutes between them. Also running since 04:2x: a read-only workflow of about twenty Opus readers mapping what still stands between this build and a whole first level (nine lenses, each gap attacked by a refuter, a critic for missed lenses, then a plan of the next work packages). Not measured: whether the third lane shortens the queue in practice.
- **23 Dec, 04:21. Astra's part C is in: the whole level watched and heard at both sizes on the frozen build (`TASK-AV5-NOTES.md`, "Part C"; evidence `quality/av5/c/`). Both runs went film to lab without a restart.** It listened through a recorded mono graph and watched sampled pictures, not continuous video, so pops, lip sync, smoothness and stereo are not judged. Its five worst, in its order: F16 an empty prompt for about 15 s at the start on desktop, "long enough to look hung" (the supervisor saw the sheet); W02 with D1222-19, "Without hearing Zip beforehand it is hard to feel his voice disappear" (22 of the 41 unvoiced line events are his); B13 the made bell covers Mira's page as it matters; W14 the pink strip through the group (SM1-D1 confirmed); P10 the first bird's catch cannot be seen. By ear: the people are heard as people ("a repeated conversation in another room"), laughter yes, the voices being taken is heard as a group silenced, no town bells in the film, kite and letter blocks told apart, the seal's strike "much clearer than the old rattle"; still open: the film's group at P 54-57 s "starts and stops together and sounds staged", loose block knocks with nothing landing (B15, the same as CR3c-06), Mira's two takes differ in projection. Zip: "Yes to hero at both sizes"; faults: merges with the lamps at play distance, legs and waist read as a glossy one-piece suit, scarf sometimes two rigid strips, the chest flare at the Gate washes him out (G06; the supervisor saw it). Of the 62 old rows: 15 mended, 8 still there, the rest changed or not exercised (title, pause, bare address). Ten new rows are in the ledger (F16, P09, P10, W14, W15, B13, B14, B15, N09, G06) and every finding went by message to the worker in that area (FS1, HA1, ZM1, TS4, SB3, CM2, PL1, VZ1, WL1, MF2). Not done by Astra: nothing was timed against another build; the seal's setbacks did not occur, so they were not compared.
- **23 Dec, 04:14. Desmic: "push at each landing, and you choose zip's voice (or ask astra giving it right context)". Pushed (`main` and `dev`); from now each reviewed landing is pushed. The three code reads are in: 32 faults, nothing watched.** The worst, all still to be made to happen in the running game: typing "open the door" at the shut door lays stepping stones over the gap behind it, so the Warden's trap can be walked past (CR3a-01, and "leaf" does the same, CR3a-02); a ride after the seal flies him back to the court and the Gate scene plays without him (CR3a-03); Escape in the black wait after an early Start locks the game (CR3c-01); on a first visit every typing tick of the title plays at once at the first touch (CR3c-03); the lens can whip a full circle if the view is dragged while a shot hands back (CR3b-01); with `hud=world` the thumb that teaches the stick is commented out (CR3b-02). Reviews: `docs/reviews/CODE-REVIEW-CR3a-20261223.md`, `-CR3b-`, `-CR3c-`. Started on them (Opus): PL1 (the play: `src/city/play.ts`), FS1 (start-up, the film's holds, sound); the rows in files already owned went to ZM1, HA1, CM2, SB3 and TS4 by message; QA2 (Sonnet) copies all 32 into the ledger. The supervisor's decision on CR3a-06: a light left standing beside the dark counts when he comes back to it; a bell does not ring itself. Zip's voice, the supervisor's choice: a young man of about twenty, a light clear tenor, warm and a little husky, quick, dry, tasting each word as he chooses it; no filter, not a child, not a cartoon robot (brief `docs/briefs/task-VZ1.md`). VZ1 (Opus) is making that voice and two to compare, eight lines each, on the PC's card with the open model; Astra listens before all his lines are acted. Fifteen workers have been started today; DL1 and the three reads are done.
- **23 Dec, 03:52. Desmic: "we have a lot of usage left and due to holidays we have 2x usage on top and usage resets in 2 days ... there is a lot of headroom in my pc rn, in light of all this there is no limit on number of subagents we can use". Twelve workers and Astra are running.** Shared rules for one checkout: `docs/briefs/SWARM-20261223.md` (files owned per task, every line marked with its task, one build copy each, two look windows, memory is the ceiling: 33 of 51 GB committed at the start). Building (Opus): ZM1 Zip's new body behind `?zip=v5`; HA1 the hero's arrival in the opening film; TS4 the shell and the seal never refuse without a sign (TS2-D4 high); SB3 words that sit well in the picture; CM2 the lens; WL1 the world's look (ZN1-D5 high: bare tree and missing isles at 1920); MF2 faces in the Warden's scene; UI1 the pause card, the title, the pearls. Reading only (Opus): CR3a, CR3b, CR3c, a code read of everything after `d8fe79e`, to `docs/reviews/CODE-REVIEW-CR3*-20261223.md`. Copying (Sonnet): DL1, the daily log for 22 and 23 Dec. Astra: part C. Held back until the look runs are done, because a timing run keeps every look run waiting: the hitches and load times (LD1-D1 to D3, LN1-D1, D1222-07 to 09) and Zip's skin on the three tiers. Waiting on Astra's ears: any further sound work. Waiting on Desmic: Zip's voice (128 of 142 lines are silent, 60 of them his).
- **23 Dec, 03:31. Running: Astra's part C (a new Astra 6.3 Medium chat in the VibeLearn project, "Watch and Document Part C", sent 03:31) and worker ZM1 (Zip's new body behind `?zip=v5`).** Astra writes to `experiments/bellweather-arcade/TASK-AV5-NOTES.md` (a Part C section), `quality/av4/ODDITIES.md` and `quality/av5/c/`. Its tool-permission prompts in the ChatGPT app are Desmic's to answer. Local commits since the push of `b4d2566`: `c3c23cf`, `e6441c0`, `39b0742` and this one; not pushed.
- **23 Dec, 03:27. The whole tree built and played through once, film to gate to the lab, with everything of 22 and 23 Dec together (844x390, a look run beside worker ZM1, so no times).** `bash tools/build.sh` rc 0; `tools/wholerun.mjs` on a frozen copy (`_scratch_review/sup/whole-20261223/out`): "WHOLE: film to gate played through", 473 s, trace 2,952 events kept, none lost. Stills and two sheets in `experiments/bellweather-arcade/quality/sup/whole-844-20261223/` (looked at as sheets: every part shows a whole picture; nothing judged at true speed, nothing heard; 1920x1080 not run). Drive E: all 304 old build copies removed, 0.7 GB to 106 GB free, `_scratch_review` 128.6 GB to 25.8 GB; the game's own packages and assets counted the same before and after. Astra's whole watch and listen has its own page now, `docs/briefs/task-AV5-part-C.md` (the frozen build, the new lock rule, every row of the list, the open rows that need eyes or ears, the sound nobody has heard, Zip, the five worst things).
- **23 Dec, 03:16. Desmic: "yes to both" (delete the old worker build copies under `_scratch_review`; download the six Meshy files). Zip's new sculpt is on disk and looked at; worker ZM1 (Opus) is fitting it into the game behind `?zip=v5`.** The six GLBs (103 MB: model, rigged model, hero idle, cast, making, landing) are in `experiments/bellweather-arcade/authoring/characters/ai/zip-v5/` with two sheets of stills rendered in a background Blender (`authoring/characters/look_glb.py`). Seen in those stills: real overlapping plates as shape, the V and the ring socket front and back, hair in blades, plated hands with separate fingers, a friendly face; 120,000 triangles, three 2048 maps, 52 bones with fingers and no face, hair or scarf bones. Faults seen: a small human ear each side, smooth fingertips, the hair's back one mass, flat brown brows, a face that reads as bare skin until the game recolours it. The four motions were seen as eight stills each and read as meant; nobody has watched them move. The build copies are being removed by `_scratch_review/sup/remove-copies.ps1`, which takes each link out by itself and never goes through one (two copies tested first; the game's own `node_modules` and `public` counted the same before and after). Evidence under `quality/` and everything else in `_scratch_review` is kept. Brief: `docs/briefs/task-ZM1.md`.
- **23 Dec, 03:05. Pushed (Desmic: "push to github"): `main` and `dev` on GitHub are at `b4d2566`, 75 commits up from `145971d`; no deploy was started. Zip's new model is made on Meshy and not yet downloaded.** Sol (GPT-6.2, one chat in the VibeLearn project) drew sheet 59, three views of Zip in real overlapping plates: `experiments/bellweather-arcade/authoring/concepts/out/59-zip-hero-plates-chatgpt-20261223.png`. Cut into front, side and back and sent to Meshy: a sculpt in a T pose at 120,000 triangles with a PBR texture, a rig with finger bones, and four motions from words on it (hero idle, casting a word, two-handed making, landing). 88 credits, 194 left. The task ids and what the sheet missed are at the end of `59-zip-hero-plates-prompt-20261223.txt`. Seen: the sheet and Meshy's small preview only. Not seen: the model close up or any motion. Meshy keeps the results until 26 Dec; downloading the six files (model, rigged model, four clips) waits for Desmic's word and for disk space (0.7 GB free on E). No worker is running.
- **23 Dec, 02:51. Desmic: "yes for zip's model" (a new sculpt, face texture and animations); "push to github, and use gpt if you want, also let's discuss your ideas for creativity later (remind me)"; and he asked why drive E is so full ("it had 200GB left when we started").** Measured, links not followed: the repo folder holds 206 GB. `_scratch_review` 128.6 GB (305 worker build copies at 0.44 GB each: `out`, `dist`, `public` and `tools` copied per label; the rest raw stills and traces), `experiments/bellweather-arcade/quality` 50.2 GB (178,779 JPEGs 27.2 GB, 21,091 PNGs 18.9 GB; Astra's first watch `quality/av4` alone 18.3 GB, `av3` 4.9 GB), `assets` 20.5 GB, `artifacts` 3.9 GB, `.git` 0.9 GB. Drive E had 0.7 GB free. Whether old build copies may be deleted was asked twice and is not yet answered; nothing has been deleted and no new worker starts. For the model: Meshy balance 282 credits; the sheet's prompt for Sol is `experiments/bellweather-arcade/authoring/concepts/out/59-zip-hero-plates-prompt-20261223.txt` (real overlapping plates, larger at shoulders, forearms and shins; plated hands and feet; hair as separate swept blades; no scarf, glow or colour of feeling, which the game draws). To remind Desmic of: the supervisor's ideas for creativity ("Letters are hers", `docs/ideas/LETTERS-ARE-HERS-20261222.md`), which he wants to discuss later; Zip's voice character; the old simulation jokes on the title.
- **23 Dec, 02:04. SM1 landed (loose ends in the picture), by a worker on Opus 5.6; committed locally. `npx tsc --noEmit` rc 0; final build `b-794a8050caf1` watched by the worker on the RTX as look runs (pool and seal at 844, seal at 1920 on the final build; the scene, play and title at both sizes on earlier builds of the same work); the supervisor looked at `quality/sm1/sheet-pool-seal-844-final.jpg` and `sheet-scene-844-after.jpg`.** Seen by the supervisor at 844: **the seal's words are dark and whole on its disc ("tide", "will", "stays" read at a glance), and the seal now writes its own lines on its own face ("You finish my sentences. I used to do that."), no longer beside Zip**; **Mira is a clear figure against the light to the last frame of her walk** (the cause: a glow in front of her, added onto a bright sky, went to white; now one soft light behind her). By the worker's stills: the fisher's line keeps clear of the ribbon; half-drawn people had three causes (a fader that rested part way; a planter 1 m from the lens, half dithered, that was the pale column; people whose model arrived after the fader's scan and never faded at all): people now go wholly in or out, and a cut-off head at the picture's foot goes; nobody is removed in the Warden's scene, and the fisher and the sleeper always stay; the title monitor fills most of the height at 1920 and the first caret stands where Gus starts typing; the pale boxes in the north arch and the glint by his legs are gone. The seal's lines start 1.2 to 1.4 s later so the last word gets its beat. Left: the title's glitch bands (designed), painted lids and the baker's smile (in the models' textures). Eleven rows closed in the ledger; **open: SM1-D1 (a flat pink band across the court in the scene's last picture, seen by the supervisor), SM1-D2, and SM1-D6: the new people fade was judged from stills only and reaches many more people than before, the change to watch in motion.** Not seen: true speed, sound (how the seal's written words sit with its voice), Medium and Low, a phone. **Drive E has under 1 GB free** (305 build copies under `_scratch_review`, about 350 MB each); Desmic asked at 02:04 whether the old ones may be deleted; no new worker starts until space is freed. No worker is running.
- **23 Dec, 01:33. SN2 landed (the level's sound, from Astra's notes), by a worker on Opus 5.6; committed locally. Neither the worker nor the supervisor can hear: everything here is measured from recordings of what the game plays (`quality/sn2/<scene>-<build>/sound.wav` and `sound.txt`), and waits for a listener.** `npx tsc --noEmit` rc 0; before b0 (`b-dea4a88efe84`), after s3 (`b-32052f8f7a62`), s4 (`b-741c7cc16df9`), s5 (`b-f98d277a7717`); the current tree with everyone's work has not been built or played. Causes found: the piercing flutter under the lab's text (F15) was partly the recorder repeating its buffers (8.87 s of exact repeats in Astra's file; a new recorder shows none) and partly real: a hidden stray spark and the hidden town's bells rang under the title and after Start (16 bells before, none now); the kite and the seal's cracks shared one flutter that jumped to full volume 15 to 19 times a second; the uniform hiss was steady white noise standing in for water; the lab's double knock was a second lab room laid over the first. Made new: a kite as a push of air and four slowing folds; a crack as one break with a ring that deepens with each seal; three different setbacks at the seal with a gap before the answer; lapping water and gusting wind (2 to 10 kHz 3.7 dB lower); the dome's own rising tone; **a crowd that murmurs without words and is cut off one by one as their speech is taken**; laughter from five made voices; each letter block heard as it lands; the bright note after Zip's "I'll let you know." now comes as his voice ends; one lab room held under the title after Start; the town and Zip's theme return for the last picture. New `src/kit/voices.ts` (wordless voices). **Seven questions for a listener are in the worker's report and `TASK-SN2-NOTES.md`** (do the murmurs pass as people; is it clear voices are being taken; do the laughs pass; do the two losses differ; stone against cloth; are the blocks too loud at -14 dBFS peak; does the morning breathe): they go to Astra in part C. Open: SN2-D5 (hidden sparks may still chime in the new run; read in the code).
- **23 Dec, 01:33. ZN1 landed (Zip is the hero, and he is made of millions), by a worker on Opus 5.6; committed locally. `npx tsc --noEmit` rc 0; build f6 (`b-48786125a575`) watched by the worker on the RTX at both sizes as look runs; the supervisor looked at `quality/zn1/before-after-1080.jpg`, `before-after-844.jpg` and `feelings-1080.jpg`.** **Seen by the supervisor: before, a bare cream figure with a short scarf, the palest thing in every picture; now a body of dark petrol plates under raised pearl ones at chest and shoulders, a V from shoulders to waist with the ring at its centre, and a long orange scarf in two tails. At the play camera at 844 he is the strongest figure in the court; beside Mira he holds as her equal.** His colour follows the place (petrol in the court, brighter under the arches, ink violet by the water). **Each feeling repaints him and is told apart from the play camera: joy gold with flakes lifting, curiosity sea-green, fear violet, sorrow ink blue with flakes falling, courage ember, surprise white, doubt grey-brown; voice taken: near black and still; words back: gold returning.** The scarf stays orange and whole through all of them. By the worker: loose flakes trail in a run and one ripple runs down him at a stop; a making sends a wave down his arm and flakes to the thing; the side of him facing a person takes their clothes' two main colours (read from their model; Mira strongest) and the side facing the Warden goes pale and shuts; the cyan at low sun came from light added on pale sunlit skin and is gone because the lines now run on dark plates. All his numbers and colours are data in `src/worlds/zip-hero-look.ts`. Calls left for others on `window.__vlZipV3`: `gather(secs, fromMetres)` and `scatter` (the hero's arrival; the paving ripple is not built), `unlock(id)` and `form(skin)` for abilities as forms. **The supervisor's doubts:** he now reads as a figure in a glossy suit as much as a body of plates, his hands and feet are still smooth, and his hair is a cap in profile; the worker says the same and asks for a new sculpt (overlapping plates at shoulders, forearms and calves, hair in separate swept blades), a face texture with fine plates, and four animations (a hero idle, a casting gesture, a two-handed making, a landing): a generator's or an artist's work, Desmic's call. Not seen: true speed, frame cost (the new skin does more per pixel: needs a timed run on High, Medium and Low with the card alone), a phone, the film's opening, the real Warden beside him, a standing mark in the game. **Open, in the ledger as ZN1-D2, D3, D5; the one that matters: in one pool run at 1920 the great tree stood without leaves and the pink isles were missing (ZN1-D5; cause unknown).**
- **23 Dec, 01:05. LN1's follow-up landed (the kites before the lens at the door, and three smaller rows); committed locally. `npx tsc --noEmit` rc 0; walked by the worker on the RTX at both sizes as look runs (builds f1 and f2); the supervisor looked at `quality/ln1/sheet-door-before-after-844.jpg`.** **Seen by the supervisor at 844: before, at the door after three kites, a kite filled half or all of the picture in six of eight frames; after, in all eight the kites fly small above and beside the door and Zip is clear** (GI1-D1). Cause: after the loss a flying thing hovers where it was made, and the kites made at the dark hang exactly where the lens stands once he is at the door. Mend: a flying or floating thing nearer the lens than he is, and over him or large in the picture, darts on ahead to a clear place; nothing is hidden. Counts from look runs, from the door on, 5 samples a second, before -> after: a made thing over him 70 of 140 -> 1 of 165 at 844 and 69 of 249 -> 0 of 263 at 1920; worst cover of the picture 100 % -> 7.9 % and 7.7 %. By the worker's stills: the miss mark stands beside a sign's writing, not on it (GI1-D2); "Light! The dark folds back." has the opening to itself (GI1-D3); a bell left standing in the shell no longer clears the dark by itself (TS3-D6). **That last mend takes back CR2-02**: a right thing made inside the shell no longer counts once the shell opens; he says a word at the dark. The supervisor keeps it: a place is answered by what he brings to it. Not walked: a very big flying thing or many at once to the door; the way past the crossing. The old bell keeps ringing near the dark with no effect until he says a word there. Four rows closed in the ledger. Running now: ZN1, SN2, SM1.
- **23 Dec, 00:57. SM1 started, a worker on Opus, brief `docs/briefs/task-SM1.md`: the loose ends in the picture that belong to nobody's task** (the seal's pale ink and its lines beside Zip, the fisher's curved text, Mira's silhouette lost to a white disc on her walk, half-drawn townspeople at the picture's edges, the small title monitor on a 1920 screen, the first caret). Running now: ZN1, SN2, LN1 (follow-up), SM1.
- **23 Dec, 00:56. SB1's second round landed (three more places where speech lay over something); committed locally. `npx tsc --noEmit` rc 0; seen by the worker on the RTX at both sizes as look runs on w8 (`b-dea4a88efe84`, the sign), w9 (`b-5353a99c3d9d`, the Gate and lab lines) and w11 (`b-5ea08c6b6c4b`, the title); the supervisor looked at `quality/sb1/more-w8-844/sign.jpg` and `title-w11/sheet.jpg`.** Seen by the supervisor at 844: Zip's and the gardener's lines stand clear of the bell sign's writing (GI1-D4; a line keeps off any sign that faces the lens, is within 14 m and is large enough to read); on the title Gus and Pim sit either side of the monitor and speak there, off the controls (Astra F14), the pale "Bellweather" plate is gone from over the title, and a fifth row (Continue) fits. By the worker: the credits and "…is someone watching me?" were cut off under the monitor at 844 and now show whole; the lab's last lines 13 -> 19 px at 844 and about 26 -> 32 px at 1920; Zip's answer at the Gate starts 60 px in from the edge beside his face and needed no change. The game's name now shows on the title only in the small status line that comes round: if Desmic wants "Bellweather" on the title it needs a place in the design. **Open, in the ledger as SB1-D6 to D9:** the fisher's curved text tangles with its source; pale ink nearly vanishes on the seal's disc (a guess at the cause in `src/city/seal-place.ts`, untested); the title monitor is small on a 1920 screen; "else." alone on a second row. The current tree as a whole has not been run since other workers' changes. Running now: ZN1, SN2, LN1 (follow-up).
- **23 Dec, 00:52. TS3 landed (a right word said too early is answered), by a worker on Opus; committed locally. `npx tsc --noEmit` rc 0; builds t4 (`b-9fa0a36f141e`), t5 (`b-f8ef34fb3d24`) and t6 (`b-fb06d06ab278`) watched by the worker on the RTX at both sizes as look runs; the supervisor looked at `_scratch_review/ts3/b0near-844.jpg` (before) and `t4near-844.jpg` (after).** Seen by the supervisor at 844: before, "bell" said at the thin place fell as letters, Zip remarked on letters, and nothing more came, twice over. Now the letters land, light runs through the shell's strands, the gardener says her line ("It went dark when he passed. And the old bell has stopped. It never stops."), "bell" comes to him ("“bell.” Somebody else's. I'll bring it back."), and the next "bell" opens the shell; the whole exchange takes about 20 s. By the worker's stills: with Mira's page unread it glides to his feet first and gives him "kite"; the same from 2 m short and from where the scene leaves him; "chair" then "bell" works; the ordinary route still opens at both sizes; an early "light" at the dark now gets him "star". The thin place is in all 16 views at both sizes (TS2-D1 mended: the court's close shot of the old man waits while the shell is shut). Three new unvoiced lines for the gardener if the lent "bell" slips away, the worker's words, not seen in a run ("That bell woke me every day of my life. I used to swear at it."; "I keep stopping to listen for the bell. Isn't that silly."; "Somebody should ring that bell."). Built but not seen: the door's answer to an early right word. Not heard: anything; the gardener's line logged "no clip". Only the "chair, then bell" case ran on t6. **Open, in the ledger as TS3-D4 to D6:** her line at the picture's edge with nobody under it; a passer-by large in front; a bell left standing clears the dark by itself before he has met it (LN1's code; told). Running now: ZN1, SN2, LN1 (follow-up), SB1 (follow-up).
- **23 Dec, 00:11. SB1 landed (speech stays with its speaker; the lab's lines at the start), by a worker on Opus 5.6; committed locally. `npx tsc --noEmit` rc 0; builds w6 (`b-5944c6795308`) and w7 (`b-e90d14a21467`) watched by the worker on the RTX at both sizes as look runs; the supervisor looked at `quality/sb1/pair-844.jpg` and `start-w1-844/sheet.jpg`.** Seen by the supervisor at 844: the Warden's long line stood across his hood and body and now stands above him in the sky; Zip's joke stands over his own head, across nobody; Mira's "They're mine! Take me, and leave theirs." stands on the sea before her face; the pause icon is out of the letterboxed shots. **The start: after Start the lab's lines type themselves in, one sentence to a row, names in a column, and Pim starts three lines and deletes them ("Gus", "Does he know", "What happens to t") while the city builds; no bar, no "loading" word.** Those three unsent drafts are the worker's words (`PACE.drafts` in `src/film/lab-first.ts`); the supervisor keeps them, for Desmic to overrule. Counts from single look runs, before -> after (paths differ between runs): looks where speech lay over the pool's words or locks 3 of 410 -> 2 of 394 at 844, 3 of 262 -> 0 of 253 at 1920; a wanted lock hidden 22 of 125 -> 11 of 127 and 7 of 94 -> 4 of 95; lines moving inside a shot in the scene and shell 15 -> 6 and 15 -> 5. Cause found for the joke landing in a far corner: a finished line's place still counted as taken. **Open, in the ledger as SB1-D1 to D5:** at 844 the seal's own lines stand beside Zip; a line near the locks can cross the picture while read; in these runs, beside other workers, the lab's text held for about 39 s (844) and 50 s (1920) before the picture, with the typing frozen about 2 s twice (not a timing; LD1 measured 16 to 18 s with the card alone); the first caret in `index.html`; city bands in the title's glitch on a late Start. Lines now always paint on from the left. Not seen: the pool and seal on w7; the pause icon returning after a touch; sound; a phone. SB1 is back on four more rows (GI1-D4, Astra F14, the Gate's answer at the edge at 844, the fisher's text). **Astra's part B2 is written** (`TASK-AV5-NOTES.md` "Part B2", `quality/av5/b2/`, new rows G05, F13 to F15, S05 in `quality/av4/ODDITIES.md`): it heard the three Warden takes and Mira's two lines ("His breath before 'I can take it away' is worth keeping"; her palm rests on her chest; the walk loses her silhouette to a white disc, MR1-D2), the clean tail on "I'll let you know." with a bright note on its first syllable, a piercing fluttering tone under the lab's opening text, kite and stone cracks that rattle alike, a wash of wind hiding the seal's threat. Zip's joke and "I'm still in here" have no clips (his voice is Desmic's to choose). **SN2 started on the sound rows, a worker on Opus, brief `docs/briefs/task-SN2.md`.** Running now: ZN1, TS3, SN2, LN1 (follow-up), SB1 (follow-up). Astra's part C waits for them.
- **23 Dec, 00:06. LN1 landed (the play before the Warden), by a worker on Opus 5.6; committed locally, with GI1's lines in `src/city/play.ts`. `npx tsc --noEmit` rc 0; the current tree is build l16 (`b-5944c6795308`), on which the worker watched the first making at both sizes and the film into play at 1920; lanterns, the page and the CR2 checks were last run on l3 and l4. The supervisor looked at `quality/ln1/sheet-b0-844-skip-c.jpg` (before), `sheet-l3-844-c.jpg` and `sheet-l16-844k.jpg` (after).** Seen by the supervisor: **twelve lanterns were a wall of white glare that washed out Zip and the walkers; now each is an amber lamp on a post with a red roof, they stand apart and the people stay in the picture** (P04). **The first making: the kite forms whole against the sky, he answers it in his own shot ("Is it staying?"), and "bigger" stays in the picture** (P03; before it was edge-on or cut). By the worker's stills: one "say anything" (P01); nothing bright over his chest and no bubbles running into each other (P08); the page is taken by a cloud or a dragon, a lantern that cannot reach hops and shows a wing mark (P07); the red wedge and the dark rectangle are gone (P02: the old floor's red path and the loose banners, hidden). The four code-review faults CR2-01 to 04 were all real and are mended; CR2-04, the lens jumping when a second thing is made soon after the first: largest step in a frame 1.87 m and 43 degrees -> 0.22 m and 2.7 degrees (1.8 s apart), 3.2 m and 88 degrees -> 0.15 m and 2.2 degrees (4 s apart; that "before" fell in a 382 ms stall). Twelve lanterns cost nothing measurable (GPU ms a frame, 1920 High, two timing readings each: before -0.04 and +0.48, after +0.01 and +0.03; +24 draws either way). `${word}? …Near enough.` taken from RP1. **Open, in the ledger as LN1-D1 to D6:** script time a frame after the loss is unsettled (10.9 to 19.1 ms across runs on a busy machine; cause not established, needs a quiet pair); see-through townspeople as pale columns at the picture's edges at 844 (the supervisor saw them); heads in the foreground of the first making at 1920; a warm glint by his legs; a pale wing mark; made things crowding the gate. Not seen: "lamp"; the "Near enough" line on screen; first things other than kite, boat and star; any sound. Given back to LN1 as a follow-up: GI1-D1 (the kites before the lens at the door), GI1-D2, GI1-D3. Running now: SB1, TS3, ZN1, LN1 on that follow-up, and Astra on part B2.
- **23 Dec, 00:03. GI1 landed (the world's signs and marks trust the player), by a worker on Opus; committed locally except its lines in `src/city/play.ts`, which wait there to go in with LN1's (about 16 marked edits in LN1's file). `npx tsc --noEmit` rc 0; build g6 (`b-c4eb34b04dab`) watched by the worker at both sizes as look runs; the supervisor looked at `quality/gi1/sheet-b0-844n-way-0.jpg` (before) and `sheet-g6-844-way-0.jpg`, `sheet-g6-844-way-3.jpg` (after).** Seen by the supervisor: the bell sign's three sentences no longer stand a second time, large, in the air (before: over half the picture at 42 s); "Mine now." is said once (before: after "long", "star" and "bright" alike); a word over a thing is small and comes up as he nears. By the worker's stills: no drifting copies of words, a plum edge so a word reads on bright cloud, a word shrinks and fades near the lens (CM1-D2: none filled the lens in g6); a wrong thing is seen to try (a flyer goes to look and drifts back) and the pink mark comes only at the third failure in a row; "…Hello?" and "Rude." are said once and the door knocks and shakes when he comes back; no ring of light at the pool, a source stirs when he is in reach. New `src/city/quiet-signs.ts` (all its numbers in `QUIET` at the top). Left as it is, by the worker's judgment: the captured flash (RP1-18). Built but not shown: passers-by holding their tongue for 6 s after something opens (RP1-30). Not judged: touch, all sound (the door's knock), true speed; the hop of a ground thing and the gap were not reached. **Open, in the ledger as GI1-D1 to D4. The worst, seen by the supervisor: after "kite" three times at the dark, the kites hang in front of the lens at the door and hide him; in some frames the whole picture is one orange kite** (GI1-D1; in b0 too, far more often now; LN1 told). Also: the pink mark on the bell sign's writing; "“bell”… gone. It was never mine." in place of "Light! The dark folds back."; two lines over the bell sign (SB1).
- **22 Dec, 23:50. Desmic: "I approve of the pitches" (the supervisor's six for Zip's body; written into the world bible's Zip section).** ZN1 now also builds empathy seen in his cells and the scarf that stays whole, and leaves ready a gather-from-motes call (for the hero's arrival in the opening film, a task to follow once his new skin lands) and marks of light for abilities as forms (later levels; the order of work does not change).
- **22 Dec, 23:46. Desmic, after the second opinion on the recording: "zip which is our main character looks plain compared to npcs, and I agree we need to work on our main character, give it superhero feels, make skin texture remind player that he is made up of millions of nanobots, all expressive features that we discussed earlier, also you have creative freedom to pitch any ideas for improvement". ZN1 started, a worker on Opus, brief `docs/briefs/task-ZN1.md`.** What the supervisor found: the machinery for it is in the game and turned down (`src/kit/living-patterns.ts`, `nanite-skin.ts`, `nanite-swarm.ts`; `patternGain: .35` and "a matte pearl" in `src/zip/zip-v4.ts`), while sheet 45 (his feelings) shows a mosaic of cells thinning to motes at his edges and each feeling repainting him. The brief: a skin of millions read at every distance (cells close, a travelling shimmer at a talk, a moving glint and never-quite-solid edges at the play camera); the ring as his emblem and the source of every line; feelings at full strength, his body as the only meter of the words he has; a making that visibly comes from him; the scarf as his cape; a stance. Original only. Recorded in the world bible's Zip section. The supervisor's pitches to Desmic are in the chat of this hour. Running now: LN1, SB1, GI1, TS3, ZN1, and Astra on part B2.
- **22 Dec, 23:38. LD1 landed (the wait before the game and the stops inside it), by a worker on Opus; committed locally. `npx tsc --noEmit` rc 0; every time below is from runs that held the card alone on the RTX 3060; the supervisor looked at `quality/ld1/same-b2-a10.jpg` (ten fixed views before and after with their difference: only moving things, the speech line and faint leaf edges differ, and a woman in red by the lake bed who is drawn now where before only her shadow was).** **The first lit picture comes about 7 s sooner.** Three cold loads each, seconds, before (`game-b2`) -> after (`game-a13`, b2 plus only LD1's files): first lit picture at 844: 25.8, 24.6, 23.8 -> 16.8, 17.2, 18.4; at 1920: 24.4, 24.4, 23.9 -> 16.7, 16.4, 16.4. Loading page gone at 844: 17.6, 20.0, 19.4 -> 13.0, 13.3, 14.4; at 1920: 19.8, 19.7, 19.4 -> 12.7, 12.8, 12.7. The working tree with everyone's files, 1920, loading page gone: 14.3, 15.7, 15.6 (b2 in the same hour: 20.2, 22.0, 19.3). Where it went (844, ms): the first picture's own stop 4938, 5315, 4758 -> 1116, 1109, 911; the film's warm-up stop 1648, 1414, 1325 -> 676, 695, 627; the sky picture 1405 -> 110 (2,097,152 bytes compared, largest difference 0). Building shader programs is still most of the wait (all linked at about 12-13 s either way). **Frames over 100 ms, whole film and two minutes of play:** 844: 356, 2327, 240, 409, 1305 -> 315, 191, 261, 468 (all in the film's first second, under its black); 1920: 473, 262, 362, 1790, 187, 101 -> 339, 222, 268, 608 and **104 ms at the hand-over (59.8 s), which was under 62 before** (LD1-D1). What moved: repaint timers gone (they made the festival canopy vanish for one frame every 30 s); textures go up in slices during the wait; post and shadow programs built early (fog had them built twice); skinned people's bone numbers are floats (as integers each program was built a second time, 50-180 ms); 2D canvases are drawn in main memory (on the card Chrome built a 130-400 ms program per new kind of drawing), with `src/kit/page-warm.ts` painting those kinds once, unseen, during the wait. **A rule of thumb for whoever adds a gradient or soft shadow to the page: give it a line in `PAGE_LOOKS` in `src/painted.ts`, or it can cost 100-300 ms once.** FZ1-D5 (the stand-ins) tried both ways, inside the spread, taken back to the Proxy. For load times use `--blind 1` on `tools/probes/ld1-load.mjs` (SB1's typing keeps the page animating, and the recorder then takes three times the pictures). **Open, in the ledger as LD1-D1 to D3:** the 104 ms hand-over frame at 1920; 1.2-1.5 s of stops under the film's black; the Warden's pictures at his first draw, 84 ms. Not seen: before/after stills at 1920; anything after the Warden's scene; other tiers; a phone. Running now: LN1, SB1, GI1, TS3, and Astra on part B2.
- **22 Dec, 22:41. TS3 started (a right guess said early is answered by the world), a worker on Opus, brief `docs/briefs/task-TS3.md`.** From TS2-D4: "bell" said at the thin place before the gardener has lent the word only drops letters, so the quickest player is turned away in silence. The story fact stays (he can only say what he has gathered or been lent); the world hears him try (the bell answers, or the gardener turns and says his line now). Also the lens in the shell seen again with CM1 in (TS2-D1 to D3). Running now: LN1, LD1, SB1, GI1, TS3, and Astra on part B2.
- **22 Dec, 22:40. TS2 landed (the shell's leftovers), by a worker on Opus 5.6; committed locally. `npx tsc --noEmit` rc 0; build t8 (`b-a722519a1668`) watched by the worker at both sizes as look runs; the supervisor looked at `quality/ts2/b0-844p.jpg` (before) and `t8-844p.jpg`, `t8-1920p.jpg` (after).** **The thin place is in view from almost everywhere in the closed court, with no marker**: light runs along the strands to it, the strands are warmer, a dark line stands round it and its light lies on the paving; the lens may stand 1.4 m past the shell while it faces the thin place. From eight places round the court (arrived, and turned toward it): before, lost in most turned views because the shell pressed the lens to 0.8-1.7 m from him (the supervisor saw the blurred close frames); now 15 of 16 views at 844 and 16 of 16 at 1920, varying a little by run as people and the lens move. **The wheel opens on the piece just gathered** (AV4-B12: before, it opened on "flower" after the bell, the name on his hair and his own back as the picture); the bell's picture shows a bell, the name sits above the pane, the picture flies to him. **CR2-05:** each heavy thing brought to the thin place counts one thud (three rocks, three thuds on t4, by a counter; nobody listened). **Shut in to out** at both sizes on t7: page, gardener, "bell" at the thin place, open the first time. **Open, in the ledger as TS2-D1 to D6.** The one that matters for play: **"bell" said before the gardener has lent the word only drops letters** (TS2-D4); a player who guesses early is turned away with no sign why. Also: the far side at 844 can lose the opening after a turn; at 1920 the lens can end behind a pillar or in a passer-by's hair (to be seen again now CM1 is in); the lens outside the shell once as it opened; the sign's words can return after the shell opens (to GI1); the pane can cover a passer-by. Passers-by's bubbles sit over the top of the opening (SB1's file); the drifting words "long" and "bright" pass very large by the lens (CM1-D2). Not seen: the thud and the way out on t8 itself (t4, t7; only the bell picture's numbers changed after); any sound; Medium and Low. Running now: LN1, LD1, SB1, GI1, and Astra on part B2.
- **22 Dec, 22:24. CM1 landed (the lens does not snap; he stands on the ground), by a worker on Opus 5.6; committed locally. `npx tsc --noEmit` rc 0; build c7 watched by the worker at both sizes as look runs; the supervisor looked at `quality/cm1/s8.jpg` (feet before and after), `s18.jpg` (the arch after) and `s19.jpg` (the whole c7 walk at 844).** **N01, the snap: two causes, neither the one GT1 named** (`camOver` stayed 0 at every snap). (1) The talk close-in, and the return from the eased shots at the pool and seal, moved the lens in a straight line past his head; it now goes round him at a capped speed with him, the speaker and the line in the picture. (2) The arcade's piers counted as walls and threw the lens 3.5 m to his head in one frame, as did a leftover jamb of the old arch still drawn inside a pier. Now: pillars, piers and poles thin out on the line to him; the awning thins near the lens; low things are looked over only after .35 s, on a spring, never started during a line; real walls still bring the lens in, early; tilt held to about 40 degrees a second. Largest camera change per 100 ms on the same walk, tilt / turn, before -> after (counts from look runs, directed cuts left out): round the arch 844: 48.5 / 75.5 -> 4.2 / 5.4; 1920: 27.2 / 48.0 -> 2.5 / 5.2; talks in the court 844: 5.5 / 50.8 -> 3.8 / 17.9; 1920: 5.6 / 30.7 -> 3.6 / 18.0; pool and seal 844: about 12 / 50.3 -> 3.8 / 13.7; 1920: 4.4 / 37.5 -> 3.7 / 15.3. **The sunk feet:** he walks a level plane but the island models carry dunes; ground was up to .68 m above his soles at the seal, .57 m at the pool, .42 m on the landing. The islands are now levelled under the walk only (new `src/kit/press-flat.ts`): .03 m at the seal, .15 m at two points on the pool's outer edge. The supervisor saw him stand on level sand before the disc in `s8.jpg`. **N02 (a filled picture):** pier and awning no longer hide him at the arch; the reviewer's hanging-bells shot was never brought back. **Open, in the ledger as CM1-D1 to D5:** the arch's flowers fill a third of a frame for a moment; the glowing words "bird" and "long" fill the lens near the arch (`play.ts`); the turn into a talk is brisk and the lens swings back after it; pale boxes on the far piers (older); .15 m at the pool's edge. Not seen: motion at true speed; the whole c7 walk at 1920 (c5 there); the pool at 1920 after its own purple-teeth fault was mended; the levelling's extra draws are not timed (each walked island is its own draw now). `lookover=0` still snaps (it brings back the old all-solid collision). For Astra at true speed (c7, 844): 97-108 s, 109-120 s, 129-132 s, 162-182 s, 203-218 s.
- **22 Dec, 22:08. Astra given a small part B2 (Desmic: "anything for astra, I'll away for while"; he approved the screen takeover to type it), brief `docs/briefs/task-AV5-B2.md`.** Not Part C: five workers are mid-change. Four pieces that landed today, each on its worker's fixed build, at true speed and by ear at both sizes: the Warden's scene with Mira's line (`mr1/game-m9`), the Gate and ending (`gt1/game-g6`, G02 Zip's clean reply), the title's start (`fz1/game-a11`), the pool and seal (`ps1/game-c5`). Watch, listen and write only; look slots through `tools/lock.mjs`, no hand-made lock. It writes statuses into `quality/av4/ODDITIES.md`, clips into `quality/av5/b2/`, a Part B2 section in `TASK-AV5-NOTES.md`.
- **22 Dec, 21:08. GI1 started (the world's signs and marks trust the player), a worker on Opus, brief `docs/briefs/task-GI1.md`.** The second half of Desmic's sentence about "dialogues and game items": RP1's rows on things that label, flash or repeat (the bell sign lettered twice, miss marks, his line every 14 s, court words drifting, "Mine now." every time, passers-by over his line, rings at the pool, the captured flash). Creative freedom first in the brief; rows in other workers' files are passed on, not done. Running now: LN1, LD1, TS2, SB1, CM1, GI1.
- **22 Dec, 21:06. MR1 landed (Mira's line in the Warden's scene, acted and seen), by a worker on Opus 5.6; committed locally. `npx tsc --noEmit` rc 0; build m9 (`b-7f6334221919`) watched by the worker at 844x390 and 1920x1080 as look runs, in stills 0.1 s apart; the supervisor looked at `quality/mr1/pair-844.jpg` and `pair-1920.jpg` (before and after, side by side).** Seen by the supervisor in the pairs: "They're mine! Take me, and leave theirs." is now one shot on her, large, palm on her own breastbone, the line in the sky beside her (before: the camera was on Zip, and at 43 s on sky where she had been); she then turns her head to Zip (about 2 s, her own shot); the walk out is from behind her with the Warden tall over the arch (before: a small red shape under his robe); light comes from behind her first; Zip's shut eyes fill the frame at 55.6 s (before: a wide shot, his face tiny); a new near shot of Zip after "You do not know either."; each line is gone before the next or the cut. W12, W05, W07, W06, W09 mended in stills; W13 mended for Zip's near shots, not for Mira (a lantern by her chin at 1920). A general way to lay a hand on a point of the body is in `src/kit/motion-layers.ts`; the hand is placed by code whichever recorded motion plays, so `?mine=meshy` no longer changes her line. The scene's clock waits for a voiced line to finish, so its length depends on the clips. `tools/wholerun.mjs` still times follow the new timing (not run since). **Open, in the ledger as MR1-D1 to D4:** Zip's joke painted across the two bodies at 844 (the supervisor saw it; given to SB1's area); her light a white ball for half a second; the lantern by her chin; her flat brown lids and the baker's painted smile (textures). The elder no longer smiles; the baker (a townsperson, not one of the court's actors) now looks grave and bows. Not seen: the scene at true speed, any sound (Zip's joke has no clip), the scene reached by playing the whole level (always started with `run=warden`).
- **22 Dec, 20:26. Two faults caught by LD1, both mended.** (1) Two of today's split commits had lines in the wrong place: `380f1c6` put the first picture before the warm-up loop in `src/main.ts` (on a build of that commit a single stop of 8.1 and 9.0 s after "shaders compiled"), and `ed6c286` put a call to `lastPicture()` before its declaration in `src/first-run.ts`. The working tree was right throughout. Cause: the supervisor applied chosen hunks with `git apply --unidiff-zero`, which placed them at shifted lines. Corrected in `e42603d`; hunks are now re-applied by an exact script (`_scratch_review/sup/reapply.py`) and the seven shared files of the three split commits were checked against it (five were right). (2) A dead look slot from 20:18 to 20:26: `gamelock-look-1` was taken by LN1's run (`_scratch_review/ln1/l7-film.log` stops 28 s in), no process or test browser was left, the card was idle (121 MiB, 0 %), and a timing run and eleven other probes waited behind it. Freed by the supervisor (renamed `gamelock-lookdone-<ms>-stale-ln1-freed-by-sup`). A run that dies still leaves its hold: a hold whose process is gone should free itself (to build into `takeLock`: write the holder's process id into the hold and let a waiter move a hold whose process no longer exists). Also: a recording for a second opinion is being made (`quality/rec/whole-1920-20261222/`, the whole level at 1920x1080 as a silent video, the current tree as build `b-9712dc7b8f18`; `VL_VIDEO=<folder>` in the shared player).
- **22 Dec, 20:40. A recorded run for a second opinion, at Desmic's asking (by voice): the whole level played through once by the script at 1920x1080, High, RTX, muted, as a look run beside seven working workers.** `experiments/bellweather-arcade/quality/rec/whole-1920-20261222/`: `video/*.webm` (8 min 28 s, 141 MB, silent), 45 stills, the trace, `frames/` (one frame every 4 s, 127) and six timed contact sheets in `sheets/video-0N.jpg`; build `b-9712dc7b8f18` of the working tree. "WHOLE: film to gate played through"; the longest hold the trace names is 19.5 s on his face before the crossing. The sheets and a status note (what is in progress, what landed, what stills cannot show) are a private Claude artifact page owned by Desmic, shared with no one: https://claude.ai/artifact/SgVDdjSGkk4vWw9B1XBJ1s (slug `cff7dd06-3d43-4af1-8b1d-f4c2c0f7c386`). The video stays on the PC. Seen by the supervisor on the sheets: about 40 s of black with the lab's small lines at the start; one wide view held through most of free play (the script standing still); old and new lines mixed (RP1 mid-way); a line cut off mid-sentence at 5:22; large things near the lens at 4:58 and 5:02; he stands in the sand at the seal. The bundled test-browser encoder can cut frames from a recording with `-r 0.25` to PNG (it has no filters and no JPEG).
- **22 Dec, 20:57. RP1 landed (the level's lines respect the player; the old telling brought up to date), by a worker on Opus; committed locally. `npx tsc --noEmit` rc 0; seen by the worker at 844x390 and 1920x1080 in look runs (no empty bubble, no line off screen in a check ten times a second).** After Desmic's "no amount of rule should hinder our creative freedom" the worker went through its first pass again and **put 14 lines back word for word** that the supervisor's draft had flattened ("Stepping stones. Made of a word I don't even have.", "Stuck. Sticky. Saved.", "It went and got it. Good... whatever you are.", "Light! The dark folds back.", "Again! Do it again!", "Welcome, arrival! The garden hums louder when you pass." among them). Of the rest: 44 as the supervisor drafted, 21 in the worker's own words, 2 on the title, 5 cut (both "Say anything..." lines, "Listening.", "...It closed. Round all of us.", "It's open."). Some of its own: the loss is "...I'm still in here." (kept, as the most human thing he says); the pool "Oh. That's... everything I have."; "Her page. All this time."; "Oh. They fit."; "Some of a bridge."; "That goes all the way down."; "You all right, page?"; "Didn't even knock."; "Mira was up all night over one line."; "You were saying?". The gardener's line keeps "dark" and "bell" because Zip borrows those words from it and the word engine reads it. The supervisor's "You're the fifteenth. We aired the berth." contradicted THE-STORY (he has no berth) and is not used. The full side-by-side table: `experiments/bellweather-arcade/TASK-RP1-NOTES.md`. **Brought up to date without asking:** the cast styles of Zip (no courier), Gus (a researcher) and the town; the passer-by's tower lines ("the listening tower"); Gus's last line ("Once training ends, that stops."); the title's two founders' lines; old-story comments in data; START-HERE, THE-WHOLE-GAME, PROJECT-MAP, YEAR-4000, FIRST-LEVEL-BUILD. Left: an old dated section of `AGENTS.md`, six comments in others' code, the phone shot list's row B3. The title's old AI jokes stay open for Desmic. **To record again (met in the level, now silent):** `51b384ce` "Never asked anyone a single question.", `e3138931` "It only says one thing...", `0fed780d` "See the tower on the horizon?...", `9e33fd12` "It hears everybody, she said...". "I'll let you know." still sounds: the new cast style changed its key to `cc2e7fc2`, which `public/voice/manifest.json` now points at the same clip; regenerate `lines.json` before any `voice.mjs --encode` or that entry could be dropped. Old game only: 13 Zip and 9 Gus clips silent. **Things, signs and marks: 30 numbered rows (RP1-01 to RP1-30) in the notes**, each with what it tells, what is lost without it and a proposal; first to hand out by the worker's judgment: RP1-29 (the bell sign's sentences lettered again in the air), RP1-09 (marks flare 3.6 s to say why a thing failed), RP1-10 (his line at the dark, door and gap repeats every 14 s), RP1-16 (five signals at once on the thin place), RP1-02 (the ring fills with light when words are ready, now that "tap my ring" is gone; needs a touch player), RP1-07, RP1-14, RP1-27 (pause menu's old tabs), RP1-30 (passers-by talk over his line). Not seen: the title and the lab ending (compiled only), the greeter lines, a refused microphone, touch input, most pool and seal lines past the opening. Three guard lines in `src/dream/dream.ts` (LN1's file) so a cut line draws no bubble.
- **22 Dec, 19:59. GT1 landed (the Gate and the ending, Opus), build g6, look runs at 844x390 and 1920x1080; committed locally. The supervisor looked at `quality/gt1/big-g6.jpg` and `sheet-g6-1920.jpg`; `npx tsc --noEmit` rc 0.** **G01 mended:** the arrival was one still wide of the Gate for 16 s without Zip in it; now he walks into the light, a short white, the lens behind him on the path with the Gate growing (about 3 s), his face as he walks (3 s), him and the Gate with "What are you after?" over the arch (4 s), the near shot for "I'll let you know." (3 to 3.5 s), a pull back with him in it (4 to 5 s). **G03 mended:** the lab for 9.7 s with both lines clear of the paper and the ring at both sizes, then a last picture that holds: Zip beyond the arch, "Bellweather / The First Words" fading in after about 4 s. **G02, changed in code, heard by nobody:** the level fell through to the old game's `skiff` voice clearness (.3: ring modulation, crush, dropped syllables, hiss, 4 % faster); Zip's clips in the new level now play with no effect at all (the line's direction says "a real voice, no machine left in it"; THE-STORY does not say how he sounds at the end). To hear: `public/voice/4d128a3b.mp3` against the game at `?run=gate` about 14 s in. For Astra's Part C. **N01, N02 not shown mended:** the great tree's crown now clears near the lens and the bells thin out from 2.8 m, but the worker could not bring back the reviewer's moments. The snap down has a cause: under the arch a pillar blocks the lens and `camOver` in `src/main.ts` (about line 626) lifts it, so the view drops from -1 to -34 degrees in about 0.35 s during a spoken line; the camera is shared, the proposed mend is in `TASK-GT1-NOTES.md`. Weak: the 19 s on his face at the seal before the crossing (CS2's `aloud.silent`); he sinks into the sand by the seal; his figure is thin against the hedge in the last picture; a press once the name holds does nothing; the lab's last line in the stills still read "Once we ship him" (RP1 is changing it). The Gate's question, Gus and Pim have no voice. Committed as GT1's marked hunks only from `src/first-run.ts` and `first-words-run.ts` (MR1 is still in both), so this commit alone may not build; the tree does.
- **22 Dec, 19:47. Running: MR1, LN1, LD1, GT1, TS2, RP1, and new [SB1](briefs/task-SB1.md)** (speech stays with its speaker and reads at once: W10, W11, B12's speech, the bubble far from its speaker and the hidden lock PS1 left, the lab's small lines F02 and their 15 to 20 s stand on black after an early Start; `src/hud-world.ts` is free now that PS1 has landed). FZ1-D5 (the stand-ins in `src/kit/program-gate.ts` and `shadow-warm.ts`) given to LD1, who holds those files, to measure as a same-hour pair. Still queued: the sky jump FZ1-D4, the pause menu P06 and CR2-07, the first dropped word's cost after LN1.
- **22 Dec, 19:45. FZ1 and PS1's second round landed; committed locally. Workers' numbers, the supervisor looked at the strips and sheets; `npx tsc --noEmit` rc 0.** **FZ1 (film and start, Opus).** The slow play after the film was FZ1's own line in `src/film/cast.ts` (it warmed the whole scene through `Object.create` stand-ins, which gave every object its own hidden class and made every later walk and draw dearer); it now asks the renderer directly. Frames over 33 ms in the first 5 s / next 7 s of play at 844x390, game alone after the restart, one run each: build a11 2/1 and 1/0 (median frame 7 ms), h6 9/4 (14 ms), the faulty f1 13/8 (21 ms); a11 at 1920x1080 6/3 (21 ms). The title is built before the city: up at 0.7 s (was 12.8 s after a blue page), Start pressed at 3.1 s (was 20.8 s), the film's 6.9 s mark at 26.3 s (was 38.0 s); at 1920 the title was up at 1.0 s. Weak, seen by the supervisor in `quality/fz1/clean/title-a11-844/run1/strip.jpg`: after an early Start the lab's three lines stand still on black for about 20 s while the city loads (FZ1 says about 15 s); the title's rain and chat freeze for seconds at a time while loading holds the page (LD1's work shortens those); on Auto quality a first visit can reload and lose the press. Not run: Continue or Settings pressed early, a visit on Auto, the pale haze at film 51-52 s (unexplained). FZ1-D5 for later: the same stand-ins are in `src/kit/program-gate.ts` and `src/kit/shadow-warm.ts` and touch hundreds of objects in every build; not measured. **PS1 second round (pool and seal, Opus), build c5, look runs.** S01 mended: all three exchanges at the seal won first time in three runs at 844x390 and one at 1920x1080 (the door's reach 4.2 m; he walks about 2.2 m). N05 much better, not zero: by the pool the source lines hide while anyone speaks; overlaps counted four times a second were 3, 3, 4 of about 425 looks at 844 and 1 of 351 at 1920, all passing moments. N06 better, not gone: the bird stands at the pool's edge and still passes the left edge of the picture. Weak: the wanted lock is hidden in about one look in six (larger locks, so the word reads on a phone); a bubble can land far from its speaker at 1920; the gold lock word is faint. Not tested: real finger taps, the E key, losing three times, sound, a phone. Committed apart from other tasks' lines in shared files (LN1's `viewYaw` in `main.ts`, RP1's lines in `title.ts` and `first-words-inward.ts`).
- **22 Dec, 19:06. False alarm to be: LD1's look queue `_scratch_review/ld1/t2.sh` was stopped by FZ1 by mistake at about 18:57** (FZ1 was stopping its own queues by matching command lines and the pattern matched LD1's folder too; three bash processes). Nothing was cut short and no lock left: the script still waited on `t1.done`. Two look runs never started (`ld1-same.mjs` and `ld1-strokes.mjs` on `game-a6`); LD1 told, it decides whether to queue them again. FZ1 now stops processes only by an id it has checked is its own. For briefs from here: a worker stops only what it started, by process id, never by a name pattern.
- **22 Dec, 18:57. Desmic: lines and things must respect the player; and what the story has already changed is updated without asking him again.** His words: "we need to work on some dialogues and game items that treat players with respect, explaining them in story or visuals/ sounds is good, but some dialogues are patronizing, think of art and think of poets, think of great movie, think of a great game"; and, on the supervisor's list of old-story text "for his call": "this has changed so answer is clear". New page [RESPECT-THE-PLAYER](RESPECT-THE-PLAYER.md): seven tests for a line (cut it and look; no rule, cause or next step; no caption; no applause; one image and stop early; people busy with their own lives; a joke's shape once), the order of help for a stuck player (nothing, then the world, a line last), and the supervisor's pass over all 142 lines: about fifty of Zip's and ten of the town's reworded or cut ("It rang, and the thin place rang back. Sound gets through there." becomes "It answered."; "Not enough letters. A longer word would reach." becomes "It ends where the word ends."). Worker [RP1](briefs/task-RP1.md) (Opus) applies it, brings the old telling up to date everywhere (Zip's and Gus's cast styles, the passer-by's tower lines, Gus's "ship him", the title's founders' talk, the live docs), lists the clips that fall silent for recording again, and numbers every thing, sign and mark that points, labels, counts or repeats, with a proposal for each. The old AI jokes stay open for Desmic. PS1 asked for its report.
- **22 Dec, 18:42. LX1 landed (the level's words against the story; every silent line ready to be voiced), by a worker on Opus; committed locally. Nothing was voiced and no clip was silenced.** Of 142 spoken lines a player of the level can meet (14 with a clip, 128 without), 134 agree with [THE-STORY](THE-STORY.md); 193 of the 217 lines in the published voice list belong to the old game only. No "courier" is left in any text a player sees. **Four lines reworded (none had a clip; the reason quotes the story; full table in `experiments/bellweather-arcade/TASK-LX1-NOTES.md`):** at the loss "...I can't. There's nothing in me." is now "...It won't come out. I'm still in here." ("Losing it leaves Zip thinking and acting, but mute."); at the pool "Oh. That's... me. All of me." is now "Oh. That's... my words. All of them." ("The engine was never Zip's mind"); the town's "WHOA." is now "Ha! It listened!" and "That is not how kites work." is now "Is that what you meant? Lovely." (everyone's word makes things there, so the town does not gasp at his). These are the supervisor's to stand behind and Desmic's to overrule. **For Desmic (voiced lines and cast styles that contradict the story; changing them means recording again):** a passer-by's "Gran called it the testing tower" and "Nobody passed, she said. Then nobody asked." (nobody in the town knows of the lab; nobody there has to earn the right to live), "Every message here starts small. One word, then the next." (states the lesson); Gus's unvoiced "Once we ship him, that stops." (researchers, not founders; it is quoted in THE-WHOLE-GAME, so left); Zip's cast style still "a small, brave courier robot"; Gus's "startup lab lead"; the title's old simulation jokes, listed, not cut. **Voices, proposed as data, heard by nobody:** the pool's things speak with one voice, the water's, murmuring back what the town has said beside it; the fisher and the sleeper are two drowsy townspeople; the door an old door that knows one rule; the seal is the Warden's own voice; a cast entry for the town's calls. Zip has directions and no voice chosen. To voice everything is 100 requests (63 on the main hosted model, of them Zip's 60, about seven days at ten a day; 31 on Lite; 6 on Desmic's card); Zip's 60 wait for his voice, because voice and style are part of each clip's key. `tools/voice-lines.mjs` does not list this level's lines yet (a version that does: `_scratch_review/lx1/voice-lines-proposed.mjs`). **Left for other hands:** `src/story.ts` about line 2126 keeps Zip's voice clearness at the old game's .25 in the run, so "I'll let you know." plays through the broken-robot effect: the likely cause of G02, given to GT1; `src/title.ts` 29-30 are founders' talk (replacements in the notes; the file has another worker's edit); the pause menu's Play tab opens the old game and its Journal shows the old goals (P06); the lab's lines are drawn as text only, so clips would not sound; 28 lines with a word dropped in need `bark` in `src/city/play.ts` to pass a wordless text for the voice. Supervisor: `npx tsc --noEmit` rc 0; committed LX1's marked lines only from `first-words-play.ts` and `first-words-inward.ts` (LN1 and PS1 have edits there). Seen by the worker in one look run at 844x390: the loss line and both town lines on one line inside the frame; the pool's line not seen.
- **22 Dec, 18:16. Nine workers running (Desmic: "re asses system resources and plan to add even more workers if it is allowed by the system and work we are doing"; "I see we have a lot more head room now").** Resumed: FZ1, PS1, MR1, LN1, LD1, GT1. New: [LX1](briefs/task-LX1.md) (every word of the level against THE-STORY: the built game still says courier in eight files; unvoiced lines mended, voiced ones listed for Desmic; every silent line given a speaker and a direction, nothing generated), [TS2](briefs/task-TS2.md) (the thin place findable from anywhere in the court, B11, B12, CR2-05; look runs only), [QA1](briefs/task-QA1.md) (today's defects, false alarms and keeps into the ledger, and the daily log; on Sonnet, no game). Astra is idle with Part C on hold until the mends land. The machine at 18:12 after the restart: processor about 20 % busy, 15 GB free, commit 19.5 of 51.3 GB, the card at 265 MiB of 6,144.
- **22 Dec, 18:14. Back; all six workers resumed from their notes on a clean machine (18:12: processor about 20 % busy, 15 GB free, commit 19.5 of 51.3 GB, the card at 265 MiB, no stuck installers). AV5 Part B landed (Astra, the level's sound, heard before and after); committed locally.** The kernel was not restarted: Windows still reports its last boot as 27 Nov 07:33 because fast startup is on and a shut-down keeps the kernel's session; only "Restart" clears it (told to Desmic). **AV5 Part B, Astra's verdicts by ear on six before-and-after pairs (`quality/av5/*.wav`, `TASK-AV5-NOTES.md`):** the shell's wall, release, seam and answer: right (B04, B09; `sfx.wallPress`, `wallBack`, `seamPress`, `seamBack`, `seamAnswer` in `src/sfx.ts`, called from `src/city/trap-place.ts`); the plip after the loss gone: right (W08); the pool's pearls and locks: right (N07); the town's wash and the bird: better, still slightly brushed (P05); the seal's advance and setback: better, the two setbacks still share an attack (S02); letters landing: its change was worse (a pitched trill), put back and heard again, B03 stays open. Supervisor: `npx tsc --noEmit` rc 0; read the diffs (in `trap-place.ts` only the five sound calls; in `src/worlds/first-words-sound.ts` the town mix, the removed drop, the seal's routing); cannot hear it. **The lock:** two look slots were held together in the supervisor's test, then a timing hold; a timing run now waits 20 s after the last one so look runs get a turn (`tools/probes/lib/player.mjs`). Two real game windows side by side still to be seen in a worker's run.
- **22 Dec, 18:00. PAUSED for a Windows restart (Desmic: "let's pause and restart windows, windows run into several issues when it is up for few days"). Every worker stopped at a clean point with `npx tsc --noEmit` clean; nothing of theirs is committed; resume each from its notes.** **Thirteen stuck Dropbox installers** (`UpdaterSetup.exe`, the oldest from 16 Dec 08:56, one or two more each day) were taking about half the processor; Desmic had them stopped at 17:52 ("yes do it, it has take toll on our dev work"). Every absolute frame time and load time taken on this PC from 16 Dec to 22 Dec 17:52 is pessimistic; pairs taken in the same hour still compare; a baseline must be retaken after the restart. They return unless Dropbox's update is mended (his). Drive C has 3.5 GB free. **Where each stands (notes say the exact next command):** FZ1: the slowdown after the film was its own line in `src/film/cast.ts` (warming the whole scene through `Object.create` stand-ins); frames over 33 ms at 844x390, first 5 s / next 7 s: with the line 52/61, 81/95; without 14/8, 7/5; its final build a9 15/5, 9/3 but also 58/40, 82/62 on a loaded processor, so not shown to hold; the start with the title plays through at both sizes, first line about 3 s after Start (was about 13) but the title itself about 10 s later after a black screen with a caret; next `bash _scratch_review/fz1/resume.sh`. Note: build h6, used as the supervisor's clean reference at 15:40, already held FZ1's earlier `cast.ts`. PS1 second round: three mends written and built as c1 (speech over the pool's writing, the door's reach, the bird), none watched. MR1: build m3 watched at both sizes (her palm rests on her chest, one shot holds her whole line and the look after); m4 built, not watched. LN1: build l2 seen at 1920x1080 (lanterns, the whole kite, the page catch looked right); l3 with CR2-01 to 04 never run; the red wedge not found; three small edits outside its list (`court-place.ts`, `letter-creature.ts`, `viewYaw` in `main.ts`). GT1: G01, G03, N01 and half of N02 in code, none seen running; edits outside its list in `src/city/court-paint.ts` and `src/story.ts`. LD1: see its notes; every number before 17:52 is void as a baseline. **Astra (AV5 Part B), after clips heard through a look slot:** the shell right; the pool (N07) right; the town wash (P05) and the seal (S02) better but not right; the plip (W08) and the letter knocks (B03) were still waiting for a slot. Its edits (`src/sfx.ts`, `src/worlds/first-words-sound.ts`, sound calls in `src/city/trap-place.ts`) are uncommitted. **To check on resuming:** `src/city/court-place.ts` is edited by LN1 and is LD1's file; `src/main.ts` by FZ1 and LN1; `src/story.ts` and `court-paint.ts` by GT1. Two game windows side by side on look slots have still not been seen. Desmic also asked to re-measure the machine after the restart and add more workers if it allows; candidates that need no game window: the built lines against THE-STORY (the game still says courier in places), a voice inventory ready for Zip's voice, the defect ledger's rows and the daily log.
- **22 Dec, 17:38. Two kinds of hold on the game (Desmic: "why can't we use two or 3 game instance for dev work or debug, sure framerate would take a hit but things may move faster, and use only one game instance for things that require it by nature").** Look runs (stills, walks, does-it-work, sound capture) share the card, up to three at once, with `VL_LOOK=1` or `node tools/lock.mjs look <who> -- <command>`; timing runs have the game alone as before and are the default; no number is reported from a look run; a look run waits while the card holds over 4,300 MiB (`tools/probes/README.md`, "Two kinds of hold"; `tools/probes/lib/player.mjs` `takeLock`; `tools/lock.mjs`; START-HERE sections 6 and 10; `docs/briefs/ENVIRONMENT.md`). A command started by `tools/lock.mjs` does not take the lock again. All six workers were told. **Not yet seen working with two windows open at once**: at the time of writing the old queue still held the lock end to end, so the supervisor's own two-slot test was still waiting. **A dead hold, 17:28 to 17:35 (false alarm for the game, real for the queue):** twelve probes of five workers waited behind `gamelock` with no test Chrome open and the card idle at 201 MiB; no process named the lock; the folder's own time (17:28:12) was older than the previous release (17:31:31), so it had been made elsewhere and renamed into place, and Astra had just written that its workspace "disconnected while waiting for the game lock". The supervisor renamed it `gamelock-done-...-stale-av5-freed-by-sup`; the queue moved within 20 s. Any load timing that spans that window is void (LD1 told). **Astra, AV5 Part B:** it could hear after all in 10 s pieces, and edited five groups of sounds (`src/sfx.ts`, `src/worlds/first-words-sound.ts`, the sound calls in `src/city/trap-place.ts`; before clips in `quality/av5/`; `TASK-AV5-NOTES.md`): the shell's pressure, release, seam and answer; the plip after the loss removed (W08); letters landing 38 ms apart with a wood body (B03); the town's wash lowered and the automatic splash removed (P05); the pool's pearls and the seal's pressure and setback (N07, S02). **None of it has been heard after the change**: its workspace dropped before the after clips. Asked at 17:38 to record and judge them through a look slot. Uncommitted until it has.
- **22 Dec, 16:50. CR2 reported ([the code read](reviews/CODE-REVIEW-CR2-20261222.md), by a worker on Opus, reading only): eight faults in today's five commits, traced in the code, none seen in the running game.** Given to LN1, whose file `src/city/play.ts` is: CR2-02 (a right answer made inside the closed shell is refused and never asked again when it opens), CR2-01 (after the loss a thing near the lens is no longer drawn in when a word falls), CR2-03 (`__arcade.snapshot()` every frame after the loss for one yaw), CR2-04 (a second making within 4.2 s hard-cuts the first shot). Waiting for a free file: CR2-05 (`src/city/trap-place.ts:188`: a heavy thing at the thin place gets no thud for two minutes since `again` went from 12 to 120 s; Astra has that file's sound calls), CR2-07 (without `hud=world` the lens is never given back after a glide; the owner's launcher always sets it). Notes only: CR2-06 (`simulate(n)` moves the glide at most .1 s a call, so stills taken that way show the wrong lens), CR2-08 (commit `a04530b` alone does not build; skip it when bisecting). **Astra:** AV5 Part A is done (`quality/av4/ODDITIES.md`: a status for all 62 rows, ten priorities, what to keep, limits). Part B stopped before its first item: its audio tool returned nothing twice for a recording it heard in the morning; it changed no sound. Asked at 16:52 to retry in 10 to 20 s pieces as in AV4.
- **22 Dec, 16:41. Desmic, back at the PC: "do you want to use more subagents? if there is room to go faster, and also any astra job?"; "we have 2X usage and a reset so you can use even more subagents if you like". Running now, seven workers on Opus and Astra:** FZ1 (why its files slow play after the film; the start with the title; not committed), PS1 resumed (speech over the pool's writing, the door's reach), [MR1](briefs/task-MR1.md) (Mira's line acted and seen: W12, W05, W13, W07, W09, W06), [LN1](briefs/task-LN1.md) (made lights, the first kite, the page: P04, P03, P08, P07, P01, P02), [LD1](briefs/task-LD1.md) (the 30 s wait and the stops inside the game: FZ1-D1 to D3), [GT1](briefs/task-GT1.md) (the Gate's arrival and the ending: G01, G03, N01, N02), [CR2](briefs/task-CR2.md) (a read-only read of today's five commits for faults; report `docs/reviews/CODE-REVIEW-CR2-20261222.md`). **Astra** was waiting in its chat asking which task to resume; Desmic granted the ChatGPT app and the screen for one message, and it was given [AV5](briefs/task-AV5.md): close the AV4 list with a status for every row, then the level's sound (the shell's three sounds, W08, B03, P05, N07, S02, N08, G04, W03), then one watch of everything mended when the supervisor writes "Part C" in its chat. Who edits what is in each brief; `src/first-run.ts` is shared by section between MR1, LN1, PS1 and GT1, each marking its lines. All share the one game lock. Queued for when files free: the bubble rows W10, W11, B11, B12 (after PS1, `src/hud-world.ts`), the lab's small text F02 and the sky's jump FZ1-D4 (after FZ1), the first dropped word's cost and the 1920x1080 hand-over frames (after LN1, `src/city/play.ts`).
- **22 Dec, 16:33. The supervisor played the pool and the seal whole at 844x390 on the tree (stills `quality/ps1/s1-844/`, sheet `s1-844-a.jpg`, log `_scratch_review/sup/ps1-s1-look2.log`); two things are open and PS1's worker has been resumed for them.** (1) Speech still lies over the pool's writing: "I fish at dawn." over the source line of the same words, "Wake me at..." over the ring's words, "Oh. That's... me." over two source lines (`_scratch_review/sup/s1-bubbles.jpg`). The one line PS1 named for `avoid()` in `src/hud-world.ts` was tried and does not mend it; it was taken out again. At full size the pool is busy at 844x390 (three source lines, the ribbon, the branches, a bubble). (2) The seal's first exchange was lost three times and the third three times more (389 s against the worker's 219 s): the probe's stand leaves him 2.8 to 3.3 m from the door since it moved to the lodge, against a 3.2 m limit, so the touch passes or fails by rounding; whether a player reaches the door comfortably in time is not shown. Also learned: the probe's short form `--pool` cannot walk, because without the Warden's scene his say line is open and letter keys are typed into it; `held()` said so in one line.
- **22 Dec, 16:18. HT1 landed (the stall at hand-over, one move into play, bells once per pass), by a worker on Opus; committed locally (`d8fe79e`). FZ1 has reported (the film's freezes gone, the start dark from the first paint) and is NOT committed: its files slow play after the film, and it has been sent back to find why.** **HT1.** Supervisor: `npx tsc --noEmit` rc 0; its two new kit files (`src/kit/lens-glide.ts`, `till-unseen.ts`) and its kit edits name no game content; looked at `quality/ht1/sheet-h6-1920-hand.jpg` and `sheet-h6-844-hand.jpg` (the lens goes round him from the film's last picture to the player's view in one move, the crowd walks off, his line opens at about 2.9 s). Worker's numbers, worst frame in the 5 s after control returns, three runs: 844x390 313, 292, 306 ms to 56, 56, 49; 1920x1080 326, 340, 389 to 70, 69, 70. Cause (Chrome trace): the browser's own 2D painter built 7 graphics-card programs, 778 ms in all, the first time his line and the painted words were drawn; every state of that lettering is now drawn while loading. Frames over 33 ms: 844x390 15, 26, 23 to 9, 20, 4; **1920x1080 10, 15, 7 to 28, 27, 42 (worse: script is 28 to 33 ms a frame while the crowd walks off)**. Bells at 844x390: 23 strikes in 22 s of pushing, some 1 ms apart, to 3 in the first 0.8 s then silence; a pass rings 5, at least 218 ms apart. `prewarm` longest hold 35 to under 5 ms; `sealPockets` total 23 to 14.5 ms. Mends AV4 F09 and B08. Not met: no frame over 33 ms; the first dropped word is not cheaper (12 to 21 ms over usual at 844x390, 10 and 10 at 1920x1080, single runs). Weak: the lens passes close to a pole at about 1.2 s; people near the lens go see-through as a dot pattern; the making's face shot now starts at 2.3 s (was 1.6). Not heard; skipping the film and walking during the opening move not run. **Which change slowed the tree (supervisor's runs, `_scratch_review/sup/slow.sh`, logs `slow-*.log`, `ht1-hand.mjs --what frames`, 844x390, two runs each, frames over 33 ms in the 5 s after control / the next 7 s):** HT1's files alone 4 / 3 and 11 / 11, repeated last 19 / 9 and 6 / 6; plus PS1's files 22 / 23 and 20 / 9; plus FZ1's files (as at 15:29) 54 / 49 and 90 / 102, median frame 27.8 and 34.7 ms. So it is FZ1's. **A supervisor's fault, kept as a false alarm for the ledger:** the first try of that script took the game lock and then ran a probe that takes it itself; the lock was held from 15:31 to 16:01 with nothing running and FZ1 stopped its queue. Rule for scripts: a probe built on `tools/probes/lib/player.mjs` takes the lock itself; never wrap it in another. **FZ1 as reported (worker's numbers, one run each, film time 45 to 65 s):** frames over 100 ms 6 to 0 at 844x390 and 5 to 0 at 1920x1080; worst 1779 to 49 ms and 1854 to 50 ms; frames over 33.5 ms 25 to 37 and 10 to 30 (more). Cause: the cutting plane changes each shader key, and `fadeZipNear` in `main.ts` swaps in see-through copies of his materials, so the three were built twice; the old warm-up built for the screen, not the target the scene is drawn into. Start, seconds from navigation, three cold runs: page dark never to 0.6 to 1.0; first lab line 25.4 to 31.5 to 1.3 to 2.4; first lit picture 38.4 to 41.7 to 29.9 to 33.4. Supervisor looked at `quality/fz1/load-after-1920/run1/strip.jpg` (black from the first frame, three very small lines by 5 s, then about 25 s of them on black, light at 32 s) and `gathering-paired.jpg` (the gathering looks the same). Not yet played: the start with the title, which the owner's launcher opens. Its own finds, not mended: the court's repaint timers (`src/city/court-place.ts:216-219`) can stop a frame 0.4 to 1.1 s anywhere in the film; `buildOrbitalSky` costs 0.9 to 1.7 s of every load; the two sky reflections about 1.5 and 2.7 s; the sky jumps from yellow to blue at about film 13 s.
- **22 Dec, 14:57. PS1 landed (the pool and the seal read as part of the world), by a worker on Opus; committed locally. FZ1 and HT1 still running.** Supervisor: `npx tsc --noEmit` rc 0 on the combined tree; the kit change (`src/kit/inward-ring.ts`, rewritten) names no game content; looked at `quality/ps1/b0-1920-all.jpg` against `b5-1920-all.jpg`, and `b5-844-b.jpg`. Before: dark rounded badges and pink circles across his body, the door a free-standing dark slab. Now: the ring stands upright round him and his body is clear; what is said runs as a ribbon of pearls from the newest word, the likely next words hang off it on threads; the seal's next word comes up in ink on the disc's own face and the word that ends an exchange is held in gold; the door belongs to a small round keeper's lodge beside the seal; "Then go" ends before the disc goes down and the wide shows him walking on. Worker: pool solved and all three seal exchanges won first time at both sizes with the same moves, and once at 844x390 after letting the first exchange run out; rules, locks and every line's wording untouched. Mended AV4 rows N05, S01, S03, S04, N04; N06 in part. Weak: speech bubbles still sit over ring words or a source line at times at the pool (needs one line in `src/hud-world.ts` `avoid()` to keep off `play.inward.region()`, which now exists; that file is HT1's until it reports); the bird still crosses him or the lens for a moment; the oldest pearls are small at 844x390; ring words cross the disc's lower edge while the door's line flies in; the first word's close shot shows only him. Not seen: real finger taps on the sources and offered words (the probe calls the game's own touch), a loss of three exchanges, a phone, sound, frame rate. In `src/first-run.ts` its `if (!bg) o.quietAll()` and the seal's `lean` line go a little beyond "the seal's shot only"; both are marked.
- **22 Dec, 12:58. TS1, SW3 and DX1 committed locally (`dfad764`, `b8025c6`, `be14860`); running now: FZ1, [HT1](briefs/task-HT1.md) (the stall when the player gets control F09, the view at hand-over, bells that ring like an alarm, three left-over costs) and [PS1](briefs/task-PS1.md) (the pool and the seal read as part of the world: N05, S01, S04, S03, N06, N04), all on Opus.** **SW3 (dropped words, the rest), by a worker on Opus.** Supervisor: `npx tsc --noEmit` rc 0; the kit changes name no game content; looked at `quality/sw3/sheet-sE-1920.jpg` and `sheet-sE-844.jpg` (BRIDGE, KITE, LANTERN, GARDEN, DOLPHIN, MOON each whole, level, in one row, clear of the others and of the vines; his line keeps one place) and `gap-sD-1920.jpg` (the lens goes side-on, BRIDGE falls across the gap, he crosses stone to stone, the lens returns behind him). Worker's numbers, worst frame of the 48 after a word is sent, ms over the usual frame, before to after: at 844x390 BRIDGE (first) 89.7 | 37.5 to 13.4 | 10.3 | 14.3, KITE 19.1 | 10.3 to 5.1 | 7.0 | 3.2, LANTERN 29.0 | 12.1 to 4.2 | 5.7 | 6.5, MOON 88.5 | 7.9 to 8.0 | 2.7 | 8.9; at 1920x1080 BRIDGE 69.8 | 25.7 to 11.5 | 7.9 | 13.7, LANTERN 92.4 | 23.1 to 5.2 | 7.3 | 6.8, GARDEN 69.0 | 16.7 to 4.4 | 5.1 | 7.9. The under-8 ms aim is not met for the first word (its own shot and his painted line; given to HT1). Weak: people walk in front of letters after they land; a badly placed word can fall up to 0.7 s late; GARDEN after a turn came out well twice but is not guaranteed; at 844x390 LANTERN ran close to the right edge; the too-short word ("egg") seen at 844x390 only; the crossing at 844x390 seen on an older build; `src/city/play.ts` in the SW3 commit also carries TS1's lines. Not heard; B03 (letters sounding like one padded hit) untouched.
- **22 Dec, 12:25. TS1 reported (the shell answers him); reviewed, NOT yet committed: it shares `src/city/play.ts` and `src/main.ts` with SW3, which is finishing, so TS1, DX1 and SW3 go in together when SW3 reports.** Supervisor: `npx tsc --noEmit` rc 0 on the combined tree; the kit change (`src/kit/gather-pieces.ts`: a glint on a thing nearly looked at, facing counts as looking) names no game content; looked at `quality/ts1/a4-1920-push.jpg` (he stops with his hands on the web, it brightens from them, at south, west and north; the thin place is a warm lit doorway in the web and a push there goes further) and `a3-844-rest.jpg` (the same at 844x390, the bells' glint, the arch dark). Worker's numbers: a scripted player who pushes, looks round, reads the page, says kite, bird, bell gets out in 53.5 and 54.3 s at 844x390 and 69.1 s at 1920x1080 (the script knew the answer: a blind player is still needed); no line repeated within 120 s in four runs; the shell's extra graphics cost 0.035 to 0.125 ms at 1920x1080. "Hear that? The walls rang back" now comes only once he is out; no voiced line reworded. Weak: from the far side of the shell the thin place falls at or past the top edge of the picture; beside the speaking group he is blurred at the edge; pale on pale against the west side; 1920x1080 last watched on its build t4 (the glint, the passers' bubble rule and the dark round the lens were seen at 844x390 only); not heard, not seen moving. **Sounds wanted (stand-ins play now):** a low held tone for the wall tightening over 1.5 s and its let-go; a soft airy tone for the thin place giving; the thin place's answer to a bell. It changed two numbers in DX1's `src/held.ts` because the wall moved.
- **22 Dec, 12:00. Running: TS1, SW3 and now FZ1** ([brief](briefs/task-FZ1.md): the film's two freezes F06, the white page and black wait at the start F01, then the gathering's white core F07 if plain), a worker on Opus. **Astra's list has not been written to since 08:41** (`quality/av4/ODDITIES.md`, 62 rows, not closed with its top ten; no file of its changed since): its chat probably stopped. The supervisor could not look: the request to see the ChatGPT app was not answered (Desmic away). **The level is mostly silent (from DX1's whole-run trace at 1920x1080, `_scratch_review/dx1/whole-1920-1/trace.json`, `node tools/trace.mjs <it> --silent-lines`):** 46 lines were shown without a voice and 6 were spoken. 27 of the silent ones are Zip's (every line of his from "Say anything. If I know it, I make it." to "It's open."), 5 are the town's barks and 11 the pool's and seal's, which have no voice in the cast at all, and the other 3 are the gardener's dark-arch line, the bell woman's first line and the Gate's question. Zip's voice character is Desmic's to choose, so none of his were made.
- **22 Dec, 11:40. DX1 reported (diagnostic tools); reviewed, NOT yet committed: its `src/held.ts` reads data TS1 is adding (`PIECE_TRAP.wall`, `.give`), so it goes in straight after TS1.** In the tree: `src/kit/trace.ts`, `src/trace-wire.ts`, `src/held.ts`, `tools/trace.mjs`, `tools/wholerun.mjs`, `tools/probes/lib/player.mjs`, `tools/probes/README.md`, a section "Finding a cause" at the top of `tools/CHECKS.md`, and its own lines in `src/main.ts` (two hunks marked "task DX1"; the others there are TS1's and SW3's), `src/facade.ts`, `src/kit/voice.ts`. Use: `&trace=1` then `__vlTrace.dump()`; `__vlDebug.held()` (why he cannot move, no switch needed); `node tools/wholerun.mjs --root <build>/out --out <folder> --size 844x390|1920x1080 [--from scene] [--to shell]`; `node tools/trace.mjs <trace.json> --around T | --silent-lines | --long-frames | --repeats | --mismatch`. The supervisor ran the reader on its 844x390 trace: silent lines come with the key looked up, long frames with what ran in them. Worker's whole run at 1920x1080: film to lab in 498 s, nothing failed; 844x390 reached the lab but was not rerun after a script fix. **Six of Astra's rows answered from the trace (nothing fixed):** F06, the film's two freezes are shader builds for Zip's own body, eyes and head at about 51.4 and 51.6 s, 1.5 to 1.9 s each, in runs with no stills taken (probably `src/film/gathering.ts:103` marking his materials for rebuilding while the warm-up at `src/film/cast.ts:325` warms copies); F09, the hand-over stall is the first opening of his say line (three frames of 261 + 301 + 187 ms, nothing compiled); B08, the repeating voice was the greeter in `src/painted-life.ts` on a 22 s cooldown and the bells are `src/story.ts:338` ringing every 0.9 s for any step within 1.2 m (51 strikes in 22 s); B06, "That bell plays one tune..." has no clip (`f319ff96`) and the other line of the same woman plays 22.5 s later; W02, "Hang on. I had it a minute ago." has no clip (`467cfdc2`) and the Warden's next line waits 2.3 s behind the silent bubble; W08, the plip is `drop()` in `src/kit/soundscape.ts:578` asked by `src/worlds/first-words-sound.ts:168` on the frame control returns. Switch off, court's first view, median main-thread ms, three runs each: 844x390 25.5, 24.3, 22.0 before and 25.5, 24.0, 20.7 after; 1920x1080 21.7, 22.4, 22.1 before and 22.7, 23.2, 22.4 after (the after runs always second; a small cost at 1920 is not ruled out). Not verified: its last build (a5), the recorder's cost when on, lost graphics. One slip: a browser of its stayed open about 3 minutes after its lock was returned.
- **22 Dec, 11:05. Two things from Desmic, away.** (1) "we should keep qa data like visual defects we found, audio defects or any other defects ... these defects should be traceable and observable", not to be built now: the practice is written in [the defect ledger](../experiments/bellweather-arcade/qa/README.md) (id, build, where and when, evidence, status, the same moment after a fix; false alarms and what is good kept too; never move a `quality/` folder a list points into). (2) "a task for you, open ended creativity that may help our game and story or gameplay": [Letters are hers](ideas/LETTERS-ARE-HERS-20261222.md), a proposal: his engine sees pieces, never letters, so he can only stand on fallen letter blocks while the player, his human side, can lift them and set them in another order, and the new word comes true (OCEAN to CANOE, STONE to TONES); the Warden leaves SILENT at the shell's thin place and the same six blocks say LISTEN. Not built, not decided; a slice behind `?letters=1` is proposed for after SW3.
- **Running (22 Dec, 08:59):** Astra's AV4 (list at 62 rows, to the Gate; not yet closed with its top ten); **DX1** (diagnostic tools; its files so far untracked: `src/kit/trace.ts`, `src/trace-wire.ts`, `src/held.ts`, `tools/trace.mjs`, `tools/wholerun.mjs`, `tools/probes/lib/`, and lines in `src/main.ts`, `src/facade.ts`, `src/kit/voice.ts`: not to be staged with other work); **TS1** ([brief](briefs/task-TS1.md): the shell answers a push, the thin place shows, a bell rung while shut in goes to the shell, facing the bells collects them, nothing nags; Astra's B04 to B09); **SW3** ([brief](briefs/task-SW3.md): the stall as a word falls to under 8 ms a frame, words not landing on each other, GARDEN's G, LANTERN's T, the thought not jumping, the stepping stones in view; Astra's B01 to B03, N03). Four share the game lock.
- **22 Dec, 08:55. MF1 landed (Mira's mouth and her face of resolve), by a worker on Opus; committed locally.** Supervisor's look at `quality/mf1/lens-front-1920.jpg` and `film-give-1920.jpg` (top before, bottom after, same frames): the open mouth was a black box with the sky showing through its corners and is now a mouth with a warm dark inside and a row of upper teeth; at rest the sculpted smile is gone for a level, set mouth and lower, closer brows. Cause: lips cut 3 mm above the lip line, a jaw dropping as far at the corners as the middle, a ball behind the lips narrower than the mouth. `resolve` is data (`PEOPLE_FACE.shapes` in `src/people/people-acting.ts`, four new shapes on her only). 1,087,020 to 1,179,872 bytes. The model is rebuilt by `authoring/characters/people/mira_face_mf1.py` from `mira-before-mf1.glb` (the matching `.blend` is the previous commit's `mira.blend`; the 8 MB copy is left untracked). **Weak:** from the front at `refuse` she leans worried more than resolved (`shapes.resolve.firm`, .88); her shut lids are flat brown ovals with white at the corners (old, next to mend); the elder behind her smiles through the whole scene; in `give` she looks at Zip, not the Warden, for 2.2 s (`MIRA_ACT.lookSecs`, existing staging). Not seen: her face moving or against her voice, the other eleven people before and after, `mine=meshy` with this face.
- **22 Dec, 08:53. FX1 landed: the level runs from the film to the lab at both sizes (544.2 s at 844x390, 583.0 s at 1920x1080, no page errors), with the shell opened as a player opens it.** Script `tools/probes/fx1-wholerun23.mjs`, stills `quality/sup/run23-844/`, `run23-1920/`, `quality/fx1/bell-*`; the supervisor looked at four stills of the bell place at 1920 (pushing north shut, at the seam, "It rang, and the thin place...", north open under the arcade). One game fault mended (`src/city/play.ts` `tickPage`: a thing made in the first 3.8 s after the page comes loose is asked again at 3.8 s; a quick player's bird had never been sent for it). What is left in the log is the script's (a waypoint 0.9 m short at the gap, a 15 s wait against a 14 s beat at the seal, walking on after the white). Longer than the 452 s of the 21st because the page waits for 60 s of play, the Warden for 90, and the shell must be opened. **Open, and the supervisor's decision: the shell must answer him.** A player can do exactly what the stale script did: ring "bell" at the arch, hear "Now I know where they are", and walk at a wall that says nothing (FX1; Astra's B04, B09, B08). The Warden "purposefully gives an opening" and "desperately wants to be corrected" (Desmic, 21 Dec): the way out has to be findable by looking, not told. Next worker: the wall answers a push with light and sound, the thin place shows itself, the dark way does not report solved while he is shut in. Not seen: the Gate and lab at 1920 (stills black, script late), motion, sound, the level with MF1's Mira.
- **22 Dec, 09:50. The level was not frozen at the bell frame; the tools were short. DX1 running.** FX1's reading (`experiments/bellweather-arcade/TASK-FX1-NOTES.md`): he stood at the wall of the Warden's shell (`src/city/trap-place.ts`, 6.2 m round the court, closed at the run's step `after`); the supervisor's whole-run script was a copy from before the shell and before the page's new timing (the three early timeouts were its own waits). FX1 found one real fault on the way (a thing made the moment the page comes loose was never sent for it; mended in its working copy of `play.ts`, not yet reviewed) and is still running. Astra's list, 30 rows so far (film to shell), says what a player meets there: no clear sign he is shut in, facing the bells does not collect their picture, the same spoken take every 21 to 22 s. Desmic: "if you think in light of all this that we should upgrade our diagnostic or debug tools then do it". **DX1, Opus worker** ([brief](briefs/task-DX1.md)): a flight recorder behind `?trace=1` (lines, voice played or silent, sounds, shots, control, phases, long frames), one call that says why he cannot move, one maintained player library and `tools/wholerun.mjs` in place of 207 copied probes (prints why on every failed wait or walk; flags frozen stills), a trace reader; trial: answer six of Astra's rows from the trace.
- **Running (22 Dec, 08:35). Desmic, away: "of any visual or audio task use Astra now ... ask astra to flag all visual or audio oddities in one pass so that the entire picture is clear"; "use few more subagents ... to speed things up".** (1) **AV4, Astra** ([brief](briefs/task-AV4.md)), new chat "Task AV4 ..." in the VibeLearn project, sent 08:31: one pass over the whole level at both sizes, picture and sound, into one ranked list `experiments/bellweather-arcade/quality/av4/ODDITIES.md`, then fixes in its own files. Seven particular questions ride on it (which of Mira's three motions acts her line, the water's fall, dropped words, CS2's cuts, Zip's faces, voices, what is still there). (2) **FX1, Opus worker** ([brief](briefs/task-FX1.md)): **the whole level does not run on the combined tree.** In the supervisor's run of 22 Dec at 844x390 (`quality/sup/run22-844/`, log `_scratch_review/mv3/l6.log`) he never moves again after saying "bell" at the bell frame (same camera 65 s apart), and three waits time out before the Warden's scene. FX1 holds `src/city/play.ts`, `hud-world.ts`, `first-run.ts`, `kit/air-letters.ts`, `court-scene.ts`, `story.ts`. (3) **MF1, Opus worker** ([brief](briefs/task-MF1.md)): Mira's mouth (a dark cutout when open) and a face of resolve for her line, by ZC5's method, Blender in the background. All three share the game lock. Waiting for FX1: the one-off stall as a word falls, GARDEN's G behind the gate post, LANTERN's T a block high. Next workers come from Astra's list.
- **22 Dec, 07:50. Desmic on rebuilding the public demo by hand: "no, let's continue here first".** The Render demo stays on the 7 November build; do not trigger a deploy, and ask again before any further push (local main is ahead of GitHub). Running: one whole-level run of the combined tree at each size (`quality/sup/run22-844`, `run22-1920`, build copy `_scratch_review/mv3/game-b5`).
- **22 Dec, 07:45. Mira walks and reaches again in the default game (supervisor's fix, committed locally).** `src/story.ts` set her `stepping` and `offering` cues from the old game's beats every frame, wiping what the level's run (`first-run.ts`) had set; it now leaves both alone when the run is in charge. Seen at a fixed camera at 844x390 and 1920x1080 on build copy `_scratch_review/mv3/game-b5`, no page errors in four runs: from 4 s she strides to the rim and at 7.9 s has turned with a hand out, the same as `?mine=library`; before, she slid there upright (`_scratch_review/mv3/r5/sheet-fix-1920.jpg`, three rows). Her hands coming up as she makes the dome rest on the same cue and were not looked at. Not seen moving.
- **22 Dec, 07:15. SW2 landed (a dropped word stays readable), by a worker on Opus; committed locally, not pushed.** Final build s11. Supervisor's look at `quality/sw2/sheet-s11-blocks-844.jpg` against the before sheet: his line now sits clear of the fresh word in every still; BRIDGE, KITE, MOON, SPOON and GARDEN lie whole beside him; LANTERN is whole but its T rests a block high so it reads as LAN / TERN; DOLPHIN is whole but small (letters about 17 px). At 1920x1080 by the worker's table all read except GARDEN, whose G is behind the gate's post (fixed scenery is not weighed by the placement). The pink streamer was the carrier of the word "long" hanging by the lens; it draws in while a word is read. "I'll let you know." was never written twice: it was carried into the wide shot and dried there; it now ends with its own shot. Cost (worker's numbers): per frame within -0.12 to +0.2 ms of before, at the limit in the worst case; **once as a word falls 10-51 ms, up from 2-8** (59-65 ms for the first word, one run 106): a dropped frame or two, to bring down. **Not seen:** blocks landing, the streamer and the line's end at true speed; the stepping stones at the gap after these edits (try first); phones; words over 7 letters. No worker is running.
- **22 Dec, 06:30. MV3 landed (the motion made from words, on Mira), by a worker on Opus 5.6; committed locally, not pushed.** The Meshy clip is baked to its own pack `public/characters/meshy-story.json` (106 KB, one clip `MineShield`, own licence line) and plays on Mira in the court only behind **`?mine=meshy`**; `?mine=library` plays the library version as AN5 staged it; with neither the game is as before. Add `&run=warden` to go straight to the scene. Side by side at a fixed camera: `quality/mv3/sheet-844.jpg`, `sheet-1920.jpg` (three rows: game today, library as staged, from words). **Supervisor's look at the 1920 sheet agrees with the worker's verdict:** from words she turns, lunges, plants wide between the Warden and the people with an arm back over them, one readable thought; the library version stands, then walks off. From words lacks: the left hand on her chest (it hangs in front as a raised guard), the offered open hand, any breath over a three-second frozen hold, and the rear ankle sits about 5 cm high in the hold. **Two findings.** (1) **The default game never plays Mira's walk and reach:** `src/story.ts` lines 2101-2107 clear `stepping` and `offering` every frame before the run's tick, so she glides 3.2 m in her standing clip; to mend after SW2 (it shares `first-run.ts`). (2) The scene's own shots do not show her plant (she is leaving frame from 3.5 s), so using this motion needs a new shot on her. **Not seen:** either version moving at true speed, the line's voice against the motion, her face. Whether the Meshy version replaces the library one is Desmic's to judge live. SW2 still runs.
- **Running (22 Dec, 05:30): SW2 (a dropped word stays readable) and MV3 (the Meshy motion on Mira behind `?mine=meshy`, side by side with the library version: [brief](briefs/task-MV3.md), notes `TASK-MV3-NOTES.md`), both on Opus, sharing the game lock.** Local main is ahead of GitHub (CS2, WT2, two briefs); a further push needs Desmic's word. Open with him: whether to trigger the Render deploy of the public demo by hand.
- **22 Dec, 05:20. WT2 landed (the lake and the wall of water), finished by a worker on Opus; committed locally, not pushed.** Final build a6. Supervisor's look at `_scratch_review/wt2/shots/` (`before-after.png`, `tiers.png`, the Gate strip at 844x390): the wall is now teal curtains falling from a bright lip with pale marks travelling down, breaking into white flakes and a line of foam and churn at its foot (before: a flat teal sheet with a row of puffs); the lake has the wall's teal with brush patches and a foam band, and takes no shadow (the dark patch was the court's shadow cut by the shadow map's edge); spray is a low mist and droplets; the pool is calm and teal. Medium and Low are the same look with fewer fine marks. New kit file `src/kit/falling-sheet.ts` patches the wall's sheet through its add-on hook and adds no draw; no new source taken in. Switches `?lake=old`, `?water=old`, `?spray=0` load clean. Cost, water drawn minus hidden, High, first view, paired in one take (worker's numbers): card +0.05 ms at 1920x1080 and about 0 at 844x390 (limit +0.6); main thread +0.17±0.10 ms at 1920, inside the noise at 844. **A finding about earlier evidence:** every water strip taken before this session was one frozen frame repeated, because `capture=1` stops the game's loop; the probe now has `--live 1`. Distrust older 'strips' made with `capture=1` in other tasks too. **Weak:** the lake is even in tone away from the foam and the sun's glint on it is faint; the mist's top edge is cloud-like in places; the channel (WT1) is bluer than lake and pool; the pool's middle is slightly grey-blue. **Not seen:** the fall at true speed (Desmic should judge its speed live), Medium and Low at 844x390, dusk, a phone, and this water together with CS2's and SW2's edits in one build. SW2 still runs.
- **Running (22 Dec, 04:05): WT2 (lake and wall of water) and SW2 (a dropped word stays readable: [brief](briefs/task-SW2.md), notes `TASK-SW2-NOTES.md`), both on Opus 5.6, sharing the game lock.** SW2 takes the fault CS2 left: his line painted across the fallen word, Zip in front of it, the streamer across it, KITE cut by the lens. Local main is ahead of GitHub again (CS2, this brief); a further push needs Desmic's word.
- **22 Dec, 04:00. CS2 landed (the shots of the big moments), finished by a worker on Opus 5.6; committed locally, not pushed.** Final build b18. What the stills show (supervisor's look at `quality/cs2/` sheets, both sizes where named): his speech coming back is a three-quarter near shot of his face in the open doorway with the kite beside him, at 844x390 and, seen for the first time, at 1920x1080 (the caption does not show in the 1920 near shot); his answer at the Gate is a three-quarter near shot with the Gate behind and the ring soft (1920 on b18; 844 last seen on b13, before the body-turn fix); the first making at 844 shows the kite whole beside him, then cuts to his delighted face; a silent, still player gets a cut to his face by the door and a very slow push-in, the white about 23 s after the seal opens (5.2 s before). Freezes while a shot is chosen are gone: 12 s then 3.4 s on the way north, now frame gaps of 16-22 ms; the Gate's 482 ms in one frame is now about 18.5 ms spread over 5-6 frames (worker's numbers). New small hooks: `yieldLens` in `src/court-scene.ts` (the close-up on a person waits while a word falls), `settleTurn` in `src/zip/zip-motion.ts` and `zip-v3.ts` (his body has already turned when a shot cuts). **Still weak, by the supervisor's look:** dropped words at 844x390 are not solved: BRIDGE and KITE read, but LANTERN is mostly hidden by his caption, by Zip standing in front and by a pink streamer (the report called it done); at 1920 he stands before LANTERN's T; a made thing nearer the lens than he is stays hidden during a near shot; at 1920 "I'll let you know." writes itself again when the Gate shot returns to the wide. **Not seen:** any of it moving at true speed (the push-in, the cuts), sound, the silent wait through to the white at 1920, phones, Medium and Low. WT2 still runs.
- **22 Dec, 03:25. Main pushed to GitHub too** (Desmic: "yes", told it would rebuild the public demo): `origin/main` and `origin/dev` are both at `bc91a8a`. **Render did not rebuild:** ten minutes on, the `bellweather-first-words` site shows no new deploy and no event at all, though its settings read auto-deploy on, on commit, branch main; it still serves `9c3f8fc` of 7 Nov. Nothing was triggered by hand: whether the demo should be rebuilt from the unfinished level is asked of Desmic, and `tools/build-web.sh` has not been tried on the current tree. Later pushes need his word again.
- **22 Dec, 03:15. Pushed to GitHub, to a branch, not to main.** Desmic said "yes" to pushing. The repo is public and Render rebuilds the public Bellweather demo on every push to main that touches the game (`render.yaml`; the demo still serves `9c3f8fc` of 7 Nov). So local main went to the new branch **`dev`** (549 commits, about 900 MB of files; no file over 50 MB, no key-shaped string, no secret-named file, his address in no tracked text), and `origin/main` was left where it was: moving it would replace the public demo with the unfinished level, which is his call. One other address sits in `docs/RENDER-DEPLOYMENT.md` line 30 and has been public since before 7 Nov. **MV2: a motion from words.** He also said "yes" to a Meshy text-to-motion trial: 8 s of Mira's "They're mine!" moment on a Mixamo-named skeleton, 23 credits (282 left), saved with stills and notes in `experiments/bellweather-arcade/authoring/mocap/mira-mine/meshy-motion/`. The turn, two steps, wide plant, shielding arm and hand on chest are there; the offered hand and the breath are not; the last three seconds are a frozen hold. Not yet on Mira, not seen in the game, never watched moving.
- **Running again (22 Dec, 03:00): CS2 and WT2, each resumed by a new worker from its brief and notes** after the app restart. Desmic: "we have new opus and sonnet models, so use them from now on": both were started on the newest Opus and write the model they run as at the top of a "Resumed" section in their notes. They share the game lock. CS2 is also to remove the freeze while a near shot is chosen (12 s in b7 on the way north, 0.5-0.7 s at the Gate) and to get the speech-returns shot seen at 1920x1080. **MV1 came back empty:** Astra's `NOTES.md` (`experiments/bellweather-arcade/authoring/mocap/mira-mine/source/`) says no tool it has can generate the 8 s performance from words alone (its video tool re-renders an existing animation); it made no substitute and offers key-pose stills. No clip exists, so nothing goes through the cloud notebook yet. Other routes, none started: Meshy's text-to-motion (a 2-10 s motion from words onto a Meshy-rigged biped, 10 credits a motion plus 3 to apply; 305 credits in the account), a filmed clip of a person, or a licensed video.
- **Paused (22 Dec, about 02:35; Desmic: "pause for a while, need to restart the claude app").** CS2 and WT2 were told to stop at a safe point (files whole, lock released, notes current); the restart ends them either way. **To resume:** start a new worker for each from its brief and its notes (`TASK-CS2-NOTES.md`, `TASK-WT2-NOTES.md` in the game folder), tell it to audit first (tsc, the notes, `git status` for its files) and continue; never restart either from scratch. Uncommitted in the tree at the pause, theirs: `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/city/play.ts`, `src/kit/letter-blocks.ts` (CS2) and whatever WT2 has touched of `src/city/court-paint.ts`, `src/kit/styled-water.ts`, `src/kit/wall-spray.ts`, `src/worlds/first-words-water.ts`. **Both stopped cleanly at 02:45** (tsc clean, no lock held, no test browser left). CS2: the Gate answer (three-quarter near shot, glow eased) and the ghost word without its plate are done and seen at both sizes on build b7; the speech-returns shot, the first making at 844, the silent player (white now after about 25 s, a push-in that b9 skips when no clear line exists) and the dropped words at 844 are part done; builds b8 and b9 were never looked at; next: the three b9 lines left in `_scratch_review/cs2/list-b8`. A 12 s freeze while the near shot was chosen in b7 is said to be made cheaper in b8/b9, unseen. WT2: wall (new `src/kit/falling-sheet.ts`), lake, spray and the calmed pool are in code; build a3 was never run; nothing seen at 844x390; one line in `src/court-garden.ts`; next: run a3 at 1920, then one batched final take. Astra's MV1 chat runs in the ChatGPT app and is not affected. Check `_scratch_review/gamelock` is absent before any game window.
- **Running (22 Dec, 02:30): CS2 and WT2.** [WT2](briefs/task-WT2.md): the lake and the wall of water on the same water as the pool (falling sheets, foam, real spray; the pool calmed; Medium and Low), files `src/city/court-paint.ts`, `src/kit/styled-water.ts`, `src/kit/wall-spray.ts`, `src/worlds/first-words-water.ts`. [CS2](briefs/task-CS2.md): the shots of the level's big moments (his speech coming back, his answer at the Gate, the first thing he makes, a silent player, dropped words seen from the side). Its files: `src/first-run.ts`, `src/worlds/first-words-run.ts`, `src/city/play.ts`, `src/kit/letter-blocks.ts`.
- **SW1 landed (22 Dec, 02:15, `f411637`): speech keeps clear of the wheel and near its speaker; the pause card is in the game's hand.** [Brief](briefs/task-SW1.md), notes `experiments/bellweather-arcade/TASK-SW1-NOTES.md`, stills `quality/sw1/`. (1) The open wheel, its row, its ghost and the mic mark are taken ground for speech (`pieces-place.ts` `region()`, `hud-world.ts` `avoid()`); a line already in the air glides aside over 0.45 s. (2) A line is placed near its speaker, on the side they face away from; in a near shot beside or under the chin, never on the upper face; court actors' heads are ground too. (3) With many words the wheel shows one arc of about five pieces, the rest fade round the back; nothing smaller than a thumb picks (`PIECE_WHEEL_LOOK`: `arc`, `kindGap`, `farShrink`, `thumb`). (4) The pause card: brushed face, paint-stroke buttons, sized by screen height, the world dimmed and blurred behind; `#resume`, `#restart` and the tabs work. **Supervisor's look:** the wheel, row and pause stills at both sizes agree with the report. The Gate stills could not be judged: the camera in them is CS2's unfinished shot. **Cost, not proven inside the limit:** with the wheel open at 844x390 about +0.4 ms on the card by median (single passes range 0 to 1.7 ms, so the probe cannot resolve 0.3) and +0.2 ms on the main thread for the speech layer; untried savings: cache each piece's alpha in `region()`, throttle `facingAt` and the head projections. **Left:** the pause card's settings page (thin slider, small checkbox, the graphics-card text cut at the column), the Warden's joke line bottom-right when he is off screen, a one-word second row on narrowed lines, a passer's line far from its passer at 1920. Never seen: the glide and the turning at true speed, a real thumb, the trap scene's speech (none drew in `&ag1=trap`).
- **WH1 landed (21 Dec, 23:45, `a7b6fa1`): the wheel and the say line are things of the world.** [Brief](briefs/task-WH1.md), notes `experiments/bellweather-arcade/TASK-WH1-NOTES.md`, sheets `quality/wh1/sheet-844.png` and `sheet-1920.png` (left before, right after). No pills, frames or boxed field: a word is brushed letters of light on a stroke, a thing looked at is a sail-shaped pane of glass, a moment is a drop with a light running its rim; all three are lit by the court's own sun and haze, open out of his chest ring as two hoops and fold back into it; the chosen piece comes forward, the rest stand back; nothing sits on his head. The say line is a thread of light from the ring to letters of light, sized by screen height. Function unchanged (the probe made a row and the kite appeared at both sizes). Cost: inside the timer's noise at both sizes (paired draws, 40 pairs; the limit was +0.3 ms). **Supervisor's look and fix:** the words not chosen were nearly lost on the bright paving at both sizes; a closer ink edge and more of their own light (build b6, stills `quality/wh1/b6-844`, `b6-1920`): they read now. Look data is `PIECE_WHEEL_LOOK` in `src/worlds/first-words-pieces.ts`. **Still interface or open:** the town's speech lines are drawn across the open wheel (they do not know it is there; needs the speech placement); with eight words the wheel is a crescent of labels, a list more than a thing; inside the shell the depth blur softens the pieces; the "flies" word under Zip still sits on a rounded plate (`src/city/play.ts`). Never seen: the opening spin and the turning in motion, a real thumb on a real phone.
- **GL1 landed (21 Dec, 23:35, `28a85ca`): the faults Astra found and left.** [Brief](briefs/task-GL1.md), notes `experiments/bellweather-arcade/TASK-GL1-NOTES.md`, stills `quality/gl1/`. (1) The huge white "a c" at the Warden's drain was the half-typed line turned into a full-size letter creature 1.4 m from Zip: it now goes to the next settle spot on the ground at a third of the size (`play.ts` `lose()`, `settleSpot`). (2) A sitter stood for one frame because stopping an over-clip makes three.js write every bone back to where it was when the clip began: the bones are now kept across the stop (`body-motion.ts`); 3 spikes in 60 s before, 0 after at both sizes. (3) The pair by the channel stood in the water: both moved .44 m out onto the paving (`first-words-court-acting.ts`). (4) Letter blocks read EGDIRB: laid along the camera's right now, placed on walkable ground clear of Zip, the shot framed on the word, glowing source words between lens and Zip hidden for the shot. (5) Every passer's line at one level (`guide.ts`, never heard); the pause card's old words gone. **Supervisor's look:** the drain, blocks, pair and pause stills at both sizes agree with the report. **Left:** a word dropped earlier is seen from the side once he turns, and LANTERN runs off the right edge at 1920; the pause card is still a web card and is tiny at 1920x1080; the seal's dark triangle at 1920 was not looked into; the drain at 1920 was checked on the build before the last `play.ts` change only.
- **ffmpeg is on the PC (22 Dec, 00:30; Desmic: "yes").** The essentials build 9.1 that ffmpeg.org links to (gyan.dev, 119 MB, checksum matched) is unpacked in `assets/third-party/ffmpeg/` (git-ignored). `tools/voice.mjs` finds it there by itself (or `VL_FFMPEG`), and `--reencode` can now be limited with `--keys`. The six lines acted on 21 Dec were re-encoded with it by the tool's own filter (trim, pauses, loudness, the Warden's pace); the stand-in encodes are kept in `_scratch_review/listen-20261221/standin/`. The note below about the stand-in is history. Nobody has heard them: `_scratch_review/listen-20261221/index.html`.
- **Voices (21 Dec, 22:10, `2cebf5e`): six of the level's key lines were silent and are now acted.** The Warden's "What is it for?", "Every morning you say yourselves again..." and "You do not know either.", Mira's "He wants the new words." and "They're mine! Take me, and leave theirs.", Zip's "I'll let you know." Each has its own direction in `src/worlds/first-words-voice.ts` (hosted voice, six of the day's ten). `node tools/voice.mjs --keys a,b` is new (only those lines). **No ffmpeg on this PC:** the six were encoded by `tools/voice-encode-py.py` with the voice environment's own libraries (ends trimmed, pauses capped, the Warden's pace, level matched to each speaker's older clips); run `node tools/voice.mjs --reencode --only <speaker>` once ffmpeg is here. Nobody has heard them: listening page `_scratch_review/listen-20261221/index.html`. Still silent: 54 lines, nearly all the old game's; the Gate's "What are you after?" belongs to the open model on the card (`node tools/voice-open.mjs`). Zip's cast style still says "courier robot"; changing it silences all his lines, so it waits for his whole voice to be redone.
- **21 Dec, 21:40:** the merged tree (`0037507`) builds, starts and reaches the Gate and the lab by `&run=gate` at 844x390 and 1920x1080 with no page errors (`quality/wo1/gate-m1-*`, live, muted, RTX).
- **WO1 landed (21 Dec, 21:35, `0037507`): the way from the trap to the Gate holds, and his speech comes back.** [Brief](briefs/task-WO1.md), notes `TASK-WO1-NOTES.md`, stills `quality/wo1/`. The whole second half was played by the game's own input at both sizes, before and after: every step came both times (trap 2.8 s, shell open 28.6 s, dark way, door, gap, three locks, seal sunk 199 s, Gate 207 s, lab done 235 s at 844x390; 275 s before and 263 s after at 1920x1080). What was broken was the ending's content. (1) His voice was never turned back on and the play stayed on met words to the end: now 1.2 s after the seal gives way `regainSpeech()` in `src/first-run.ts` unmutes him, `play.regain()` gives all his words back, his ring pulses, his face shows wonder, the place hushes. (2) The first thing he says aloud afterwards (a word, or his Gate answer if he says nothing) is played as a shot: lens near his face for 3 s, the line after a 0.6 s beat, sound and music back over 2.8 s, delight; numbers in `FIRST_RUN.aloud`; the white to the Gate waits 3.6 s for it. (3) Mira's old lantern and her old "Follow my lights!" line were on the Gate's path (`story.ts` re-showed them every frame): gone during the run. `&run=gate` worked before and after (OA1's report of it staying in the court was not reproduced). **Supervisor's look (b2-844 31 to 35, b1-1920 33 to 37):** the wonder face reads at phone size; a dark door slab fills the right third of that shot and the made kite crosses the lens; at 1920x1080 the Gate answer is a side profile and the ring's glow washes his face out as he says it; the line sits at the frame's top-left, far from him. **Never seen or heard:** motion at true speed; every run was muted, so the hush, the cadence and the chime are unheard. A player who neither speaks nor moves after the seal gets the white after 9 s and his Gate answer becomes the moment. **Incident:** a worker's write left `src/first-run.ts` empty for a short time at about 20:31; restored from its own 19:21 copy plus its edits; Astra's notes say its shot came back intact, and the merged tree builds.
- **AV3 landed (Astra, 21 Dec, `ba83ff6`; its first-making shot is in `0037507`).** [Brief](briefs/task-AV3.md), notes `TASK-AV3-NOTES.md`, evidence `quality/av3/` (stills, strips, one 522 s recording of the game's sound from lab to lab, `post4-844-listen/level.wav`). Fixed: the film's start covered and its end at the water, the white veil kept out of the controls fade; the first making framed with Zip and the thing in one 3.4 s shot and the focus kept on the first falling letters; speech in the air scaled for desktop, kept off the frame's edges and off each other (an old fading line no longer holds its whole box); the seal's and pool's predictions separated with less glare; laughter, gusts, looping beds and the testing-tower line's level. **Found and left, its priority order:** (1) at the Warden's 38.4 to 41.2 s a huge white 'a c' (the half-typed line at the drain) and Mira's two voice clips missing from the pack (keys 59db20f2, c99a437e), her friendly smile and rectangular mouth; (2) a sitter under the tree pops up 0.23 m for one frame (hips .731, .959, .731); the pair's feet and hem meet the channel water; (3) the letter blocks spell BRIDGE backwards from the camera, a glowing 'long' and a pink stroke intrude, Zip overlaps the B; (4) the film's white core at 51 s, thin foliage on the walk, a hard dark triangle at the seal; (5) the pause card's old words, one passer too loud at 259 s, low clicks at 497 and 509 s. **Supervisor's look:** the first-making shot at phone size is a wide in which Zip is small and the line crosses the kite's tail (`post4-844-listen/s-13-first-kite.png`); the seal's words are readable but the frame is crowded (`post8-1920-actors/seal425.jpg`). Astra's listening was of a muted-Chrome capture of the game's own output at 12 kHz: no judgement of stereo, speakers or lip sync.
- **SH1 landed (21 Dec, about 20:00): the freezes as Zip walks are gone; the brief's aim is not met.** New: `src/kit/program-gate.ts` (what is added after the first picture is drawn only once its programs are linked, held 15 s at most), `src/kit/shadow-warm.ts` (the shadow pass's depth programs built ahead), and in `src/main.ts` the two fade variants built ahead (Zip's five dithered-fade programs were a 2.2 s frame; BannerCloth's two). Walks on today's tree, fresh Chrome on the RTX, High, frames over 25 ms / over 50 ms / longest: with it on, 844x390 144 / 7 / 195 and 301 / 7 / 458, 1920x1080 297 / 6 / 187; with it all off, 844x390 76 / 9 / 1118, 1920x1080 104 / 6 / 340. Earlier builds with it off reached 2.2 to 3.0 s. Long frames while loading after the first picture: 13 to 30 s in total before, 7 to 13 s after. Load to first play unchanged within 1 s. **Worse:** frames of 25 to 50 ms are more common with the gate on (about 170 a walk against about 100; repeats of one setting differ by up to 2x, other workers were building at the time, so likely, not proven). A CPU profile shows those frames are the game's own drawing (the N8AO pass's scene render is 43% of it), with none of the new code in them; why there are more is not known. **Still hitching:** the arcade's first shadow redraw 180 to 350 ms (five depth programs the warm misses: instanced and morph casters), the door on a teleport 400 to 700 ms with nothing built, the pool's shader 55 to 80 ms, `city_body` restyle 70 to 80 ms (`src/city/court-paint.ts`, `src/city/city.ts:682`). Switches: `gate=0`, `gate=1` (whole scene; it changed the first view's shadows), `shwarm=0`, `varwarm=0`, `newwarm=1` (the newcomer warm, off: no gain measured). Never measured: teleports on today's tree, a quiet machine, phones, the Intel GPU. The court's place models arrive 15 to 30 s after the first picture: a still taken sooner shows the great tree bare (the 18:55 false alarm). Notes: `TASK-SH1-NOTES.md`; stills `quality/sh1/`.
- **AG2 landed (21 Dec, about 16:30): the arranging game's second pass; Zip's dread and loss faces still do not read** ([brief](briefs/task-AG2.md), notes `experiments/bellweather-arcade/TASK-AG2-NOTES.md`, stills `quality/ag2/`, not in git: 379 MB). What changed for the player: Zip stays solid and his own colour with the wheel open; the wheel's pieces are sized by the screen's short side and are readable at 844x390, the three kinds differ by shape (words are tablets, pictures square frames, moments rings), the front piece grows and names itself, nothing bunches, and on a phone the ring rises so it is not cut off; the shell is a thin veined skin the city shows through and the camera stays inside it; the thin place is on open ground (`-0.8`); after it opens nothing of it is left and one page lies on the ground; no capture stalls any more (each 7-12 ms, was 759-773 ms for the bird). The yellow drum was the wheel's two light beams drawn at the court's middle before the wheel's first update; hidden until then. The Warden's timing held: page loose at 56 s after five makings, Warden at about 90 s. Numbers (RTX High, `tools/probes/ag2-probe.mjs`): frame time median 6.9 ms before and after at both sizes; main-thread task 4.28 -> 4.56 ms at 844x390 and 4.69 -> 3.91 at 1920x1080; pieces tick 0.07 -> 0.10 ms. Supervisor's look: the wheel reads clearly at both sizes but as gold-rimmed buttons down the middle of the view, more interface than world; at 1920 the ghost text sits on Zip's head. Open: (1) **the faces**: `dread` is fully on at `refuse` and `give` yet from the side-on camera his mouth still reads as a small smile, and `loss` reads calm; changing the numbers changes nothing, so it needs a three-quarter shot or stronger frown shapes in the model (`quality/ag2/face-b0-1920/t039_0.png`); (2) the game's own shadow pass builds programs when Zip reaches a new part of the court, 450-650 ms frames after a teleport, in `src/main.ts`; (3) nobody has walked on to the Gate after the shell, or tried finding the thin place blind.
- **Astra stopped on AV3 at about 14:56 (21 Dec): out of usage until 19:05.** The ChatGPT app showed "Connection interrupted" and then, once the stalled turn was stopped (by Claude, with Desmic's yes, 16:08), "You're out of usage until 7:05 PM". Nothing was sent on the instant model. What it left, uncommitted and unreviewed, in `experiments/bellweather-arcade`: notes `TASK-AV3-NOTES.md`, evidence `quality/av3/`, and edits to `src/opening-film.ts`, `src/hud-world.ts`, `src/guide.ts`, `src/kit/inward-ring.ts`, `src/kit/air-letters.ts`, `src/kit/soundscape.ts`, `src/film/film-sound.ts`, `src/city/seal-place.ts`, `src/city/inward-place.ts`, `src/worlds/first-words-film.ts` and a block in `src/city/play.ts` (shared with AG2). Its findings so far: the film-to-play handover has no white frames now; the seal's first word is inside the frame; the lab room loop is 19 s, not 3; the yellow drum was the wheel's two light beams drawn at default size before the wheel's first update (AG2 has hidden them). To tell it when it is back: continue from its notes; it may edit `src/first-run.ts` for the first-making shot only (the `faceNow` aim it asked about); WT1 has landed; leave the wheel to AG2.
- **Running (21 Dec, from 14:05; Desmic back: "I think we can continue", "Astra is available again").** Astra 6.3 Medium has [the AV3 brief](briefs/task-AV3.md) in a new chat of the VibeLearn project (glitches and artefacts frame by frame, faces, type, the sound's leftovers). AG2 ([brief](briefs/task-AG2.md)): the arranging game's second pass (Zip's colour under the wheel, the wheel's size and spacing, the yellow drum's owner, the shell, the way on) and a first look at the supervisor's unwatched `dread` face and 90 s timing. OA1's tenth pass: the measurements the ninth never got, the court's runner that is still red, the seal's hall. All three share the game window lock. Skydive is held for the whole first level ([DECISIONS](DECISIONS-20261210.md), newest entry).
- **The PC ran out of memory (21 Dec, from about 10:20; over by 14:02, when Desmic had closed his Chrome tabs: 29 of 56 GB committed).** Committed memory stood at 57.2 of 58.5 GB at 10:40: Desmic's own Chrome holds about 25 GB across some 250 processes, Blender 3 GB, and drive C had 0.2 GB free, so Windows could not grow its page file there (the page file on E is fixed at 16 GB). Every game run after 10:20 lost its WebGL context ("The graphics didn't come back"), with any build. **No game run is to be started until memory is free**; AG1 and OA1 were stopped at that point and their later runs prove nothing. The supervisor moved 2 GB of its own scratch files from C to `_scratch_review/scratchpad-moved-from-c-20261221/`; in doing so it emptied the game's `node_modules` for three minutes (10:35:53 to 10:38:38: a scratch folder held a link to it and the move deleted through the link), found it, and moved the packages back whole (3,317 files; tsc clean; three and playwright import; no tracked file touched). Desmic, 14:15: "I think 16 GB is enough. There were multiple Chrome tabs open, which caused the memory overload." So the page file stays as it is; workers read committed memory before their first run and stop when headroom is short.
- **AG1 landed (21 Dec, `fdf2383`): the arranging game's first slice** ([brief and design note](briefs/task-AG1.md), [notes](../experiments/bellweather-arcade/TASK-AG1-NOTES.md)). In the morning Zip gathers pictures of things by standing and looking (bell, kite, flower, tree, fountain, bird) and captures moments by a hold (the child running, the old man raising the glass flower, the clap, the bells ringing); a hold with nothing to capture opens a painted wheel at his chest, grouped by kind, turned by drag, mouse wheel or Q/R; taps set pieces in a row with a ghost of the result, and the play's own making makes it (kite + running: a kite that runs; bell + kite and kite + bell differ; many + bird: five birds; raised + tree). After the Warden's scene a pale shell closes over the court with Zip inside and Mira's page at its thin place; three different rows open it (a bell's sound, a running kite, a raised flower), never told beforehand. Seen by the worker on the RTX at both sizes; the supervisor looked at the stills (`quality/ag1/`, untracked): the wheel reads as a painted ring at 1920x1080 and is small; the pictures on it are tiny at 844x390; Zip stands washed pale pink while the wheel is open; from outside the closed shell the view is a whitewash. Cost by the worker: pieces .07 to .09 ms a frame; a capture 6 to 33 ms, the ringing bell still about 470 ms. Everything of the pieces now stands down during a directed scene and the film (it had veiled Mira's `give` shot in pink). Not seen running: voice on the wheel, the seam moved to open ground, the seal and the Gate after the shell opens. With it, the supervisor's own (not seen running, the PC had no memory): a `dread` face for Zip while Mira gives herself up (eyes open and on her), `loss` when she falls; the Warden comes no earlier than 90 s.
- **OA1 ninth pass landed, half verified (21 Dec, `36b3760`).** Lights held in the air in place of lamp posts (a warm core in a slowly turning ring of the town's glyphs, at the Gate and in the court); at the Gate the red runner is a band of inlaid setts with a glyph inlay and the sand is rings of setts ([the Gate](../experiments/bellweather-arcade/quality/oa1/after9-gate/cur-1920x1080.png): it reads as a made place now); fuller beds with shadows; the dark way ends in painted receding arches and coursed stone. Weak, seen by the supervisor: the court's runner is still red in the first view and at the door; the hall beside the seal keeps its red blades; a red strip at the arcade's foot in the dark state. Not measured: the Gate's cost against its +1.5 ms budget and the 70 s soak (no memory). Never seen running: the isle bodies, curved wakes, shore jitter, the court's air lights at 844x390. Also open, owner not found: the making place by the channel flares into a solid bright yellow drum in [the first view](../experiments/bellweather-arcade/quality/oa1/after9/first-1920x1080.png) (it is a basin under a teal cone in MT1's still).
- **MT1 landed (21 Dec, `9f8a862`).** One walk of the world a frame, redoing only what moved (`src/kit/world-walk.ts`, `walk=0` for the old path), and the pool mirror drawn only where the water reads it (`mirrorwin=0`). First view, main thread a frame: 24.1 -> 18.4 ms at 844x390, 27.5 -> 20.6 at 1920x1080; p90 27.8 -> 20.9 ms; the picture unchanged within run-to-run noise (stills compared at both sizes). **The median is still 20.8 ms at the first view, not 144 a second, and the main thread is the limit at both sizes** (at 1920x1080 the GPU's share is larger: 8.6 to 12 ms). Not done: merging draws (no static group of ten found). Next, by its notes: the late pass from a short list, the scene's pre-draw hooks once a frame, one material for made things.
- **AN5 second pass landed (21 Dec, `4389959`).** Mira's `give` shot is over Zip's shoulder with its own lens ([before and after](../experiments/bellweather-arcade/quality/an5/r2/give-before-after-1920.jpg)); the dark band across her forehead was her dome passing through her head (radius 1.45 -> 2.0); the emptied people stand emptied; the passing wave, the rail call and the tree seat's get-up were forced and recorded at both sizes. Left: her mouth's flat dark inside (a remodelling job), her line's bubble in the frame's corner (in Astra's AV3 brief), the tree sitter restless. Supervisor's own, same hour: Zip's face is set to loss through her choice (he had been left on his resting smile), and the Warden never comes before 90 s of play.
- **Open-source effects surveyed (21 Dec; Desmic: "we can use those if they are open source and reusable").** [Report](research/OPEN-SOURCE-EFFECTS-20261221.md): water, particles, physics, sky, foliage and post-processing for three.js with each licence read from its repository, and the ones to avoid (GPL, no licence). To try first, measured on the RTX: an MIT stylised pool water for the court pool and the Gate, and three.quarks (MIT) for spray and mist at the lake wall. No ready-made lake wall, waterfall or painted cloud sea exists; those stay ours. Nothing downloaded or run yet.
- **AV2 landed (Astra, 21 Dec, `3131731`).** The level's sound (court bed held back through the film, a lab room tone, seven material sounds for making where all seven had been one pop, breaths and laughs in the court, the Warden's quiet, sounds for the north, the pool and the seal) and the film's camera keys. Its [notes](../experiments/bellweather-arcade/TASK-AV2-NOTES.md) end in twelve changes in order. Not heard by anyone but Astra's captures. Its next brief is [AV3](briefs/task-AV3.md) (glitches, artefacts and animation judged frame by frame, with fixes), to be sent when its limit resets, about 10:05; a reminder is set in the supervisor's session.
- **Free play before the Warden (`4cdc07d`, AV2's first change, half done).** Mira's page now comes loose after four makings and a minute of real play, or by itself at 100 s; the film no longer runs the clock (a quick player had about seven seconds of the power). tsc clean; not yet watched on the RTX. Still to do in `src/first-run.ts` once AN5's second pass is out of it: an earliest time for the Warden.
- **AN5 landed (21 Dec, `bd9719e`); its second pass is running on Mira's `give` shot.** The people act the Warden's arrival each in their own way, starting 0.3 to 1.3 s after he appears, nearest first (terrified and held, backing away, a sharp look, glancing round, the child running to the old woman, the seated getting up), and go back to their morning afterwards; Mira's offer is a held reach; the morning gains watering, planting and harvesting, rail idles and calls, a point at the bells from the tree seat, a head shake and a shrug in the talking pair, a passing wave. 22 Mixamo and 8 UAL2 clips baked (1.44 MB, city level only); the people's update 1.04 to 0.98 ms a frame. Mira's kneel does not fit the scene's times and is left out. Not seen by anyone yet: the passing wave, the rail call, the seat get-up (random, not caught in stills). **Found by the supervisor in the stills, at both sizes and already in the 21 Dec whole-level run:** in the shot on "They're mine! Take me, and leave theirs." ([still](../experiments/bellweather-arcade/quality/an5/sheet-arrival-1920.jpg)) a flat dark translucent band lies across Mira's forehead, the lens sits half a metre from her so her face is cropped and her sleeve fills a third of the frame, the old woman behind her reads as smiling with open palms, and Mira's open mouth is a black rectangle at 1920x1080. The worker has all four, plus the three unseen gestures. `src/court-scene.ts` carries AN5's few lines and Astra's sound lines together and is committed with Astra's work.
- **Queued for OA1's ninth pass, once MT1 is out of the city's drawing code (21 Dec).** Desmic's test for anything in the world: "ask yourself does it makes sense in our world to put in, does it look good?, does it makes sense in our 4000 year world?" Applied by the supervisor to [the Gate isle](../experiments/bellweather-arcade/quality/oa1/after8/cmp/gate-after.png): the crook lamp posts with hanging lanterns (court and Gate) are a nineteenth-century street lamp and fail it; the lights already floating beside the path belong, so the posts go and the path is lit by lights held in the air (a slow bob, a faint ring on the ground under each). The red carpet runner reads as a hotel carpet: replace it with a path of the world's own making (inlaid light or petals in the paving). With these go the earlier leftovers: the flat violet panel in the arcade's near arch, the arcade's plain pale stone in the first view, sand off the Gate's path, no rock body under the Gate isle, the lavender far city. Zip's face: no new generation for now; the current build script is fitted to this sculpt stage by stage, so a new head is a new fitting job, not a quick comparison; it waits for Desmic's look at the whole level.
- **Running (21 Dec, morning): Astra on the sound (AV2), MT1 on the main thread, AN5 on the acting.** Desmic, back at his PC: "yes do use astra now". Astra 6.3 Medium has [the AV2 brief](briefs/task-AV2.md) in a new chat of the VibeLearn project: it builds the level's sound by ear, tightens the film's cut, then reviews; its first reports in the chat: the court's ambience played under the whole film, the lab went silent until a key press, a recurring high tone was the ambient chime, seven material sounds all called the same `pop()`, the court reserved time for breaths and laughs without playing them (not checked by the supervisor yet). Fetched with his go-ahead: Quaternius's Universal Animation Library 2 (CC0, 43 clips) and 22 Mixamo acting clips (frightened, backing away, reaching, kneeling, grief, everyday gestures), raw files in `assets/third-party/`, notes in `public/kits/LICENSES/`. [Brief AN5](briefs/task-AN5.md): bake them and place them at the Warden's arrival, Mira's choice and in the morning. Meshy's web generator licence is set to Private. **Test sizes (Desmic, 21 Dec: "why are we only testing in smaller ratios then any pc's full ratios?"):** nearly every still and every frame-time number so far was taken at 844x390 only; from now on each look check and each timing is taken at 1920x1080 as well (MT1, Astra and AN5 have been told), and the frame-time finding below holds for 844x390 only until MT1's full-size rows are in.
- **ZC5 sixth pass landed (21 Dec, `3eb35fa`); MT1 (the main thread) running.** Zip: the skin round his eyes is one even tone, the scarf is a draped cloth wrap with a knot and two tails on the spring bones ([fifth beside sixth](../experiments/bellweather-arcade/quality/zc5/r6/after5-beside-after6.png), [scarf](../experiments/bellweather-arcade/quality/zc5/r6/scarf-zoom.png)); the head exports as a valid mesh; 1,529,352 bytes. The worker's judgement: good enough for Desmic's review; what remains (a shade beside each eye in three-quarter light, eyes a little staring) is in the Meshy sculpt, and a new generation from sheet 52 with shallow eyes would be the next step, not a seventh pass. **Frame time (supervisor, RTX, 844x390, High):** the GPU timer reads about 7 ms at the Warden's arrival in the new court and the old alike; the main thread is the limit: with the profiler on, the plain court ran 50 frames a second with 23 `renderer.render` calls a frame and the scene's 2,900 objects re-walked for several of them (`updateMatrixWorld` 2.6 ms, `projectObject` 1.4 ms a frame; the game's own code almost nothing). [Brief MT1](briefs/task-MT1.md): walk the world once a frame, freeze what never moves, trim passes and draws, the picture unchanged.
- **OA1 eighth pass landed (21 Dec, `6a9b006`).** [Before and after](../experiments/bellweather-arcade/quality/oa1/after8/sheet-before-after-844x390.png). The Gate isle is a place (`src/city/way-dress.ts`, data `OA_GATE_PLACE`): a sett path with the red runner to the arch, the court's flower beds where the hedges were (colliders untouched), four of the court's lamp posts and two banners. The dark way is a real arcade round the play's box (three arches a side, a vine roof), its inner shade driven each frame by the play's own `uClear`, so it is dark until the bell and a lit passage after; no colliders. The play's two doors are plank doors in a stone arch with brass straps and a latch that lifts as the door opens (found by name, restyled from outside; no play logic touched). Timing noisy: about +1 to +2 ms at the Gate, probably over the +1.5 ms budget. Short: the dark box's face inside the near arch is flat, the arcade's stone is plain and stands as a pale block in the first view, the Gate's ground off the path is sand, the far city is lavender in the haze. The film's eye close-up was re-taken with Zip's fifth-pass eyes ([six frames](../experiments/bellweather-arcade/quality/sup/film-r5eyes/sheet.jpg), `747d42d`). ZC5's sixth, small pass (skin round the eyes, the scarf) is running.
- **ZC5 fifth pass landed (21 Dec, `8157fee`): Zip's eyes.** [Fourth beside fifth](../experiments/bellweather-arcade/quality/zc5/r5/after4-beside-after5.png), [the six faces](../experiments/bellweather-arcade/quality/zc5/r5/after5-faces.png). The dark crescent was Meshy's painted socket shadow, dark rims and a 3 cm pit under a rolled shelf: painted out and the fold laid toward the skin round it. Shut lids are the skin's colour with one lash line on the seam. The skin round the eyes is made a mirror, so openings, lids and squints match. The eyeballs sat 6 mm inward and 7 mm low of their openings: now under the openings' middles, looking straight, moving together. The tooth sliver was 28 skin faces bridging the lips: removed. No new generation needed. Short: a soft purple-grey shade still on each fold, a faint pale streak over his right eye, a sliver of the rim's inner wall at the corners of a shut lid.
- **OA1 seventh pass landed (21 Dec, `a1bb82c`); eighth running (the Gate isle as a place, the dark way as real geometry, the play's two doors).** Under the court: a rock body, roots, two falls and hanging planting ([before and after, stop by stop](../experiments/bellweather-arcade/quality/oa1/after7/sheet-before-after-844x390.png)); the old skiff over the gap and the west district's blue towers hidden; the Gate isle's lawn, purple trees and face board restyled; the dark way's slab drawn as a shaded arcade by its shader alone (function untouched); the court's small things no longer drawn from more than 32 m off (they cost about 3.7 ms at the Gate for nothing seen). Timing noisy: no measurable cost at the pool, about +0.75 to +1.6 ms at the Gate. Short, in my look at the stills: the Gate is a bare sand disc, the arcade reads as a painted box, the court is still a small plate from the isles, and the play's doors are navy placeholder slabs.
- **OA1 sixth pass landed (21 Dec, `ccf32d8`); seventh (the way north) running.** The ring of dark strokes over the lake was a bare old tree's bark left in the court's old group (leaves hidden, branches not): hidden, with the festival fin; the shaded floor is tinted warmer. The way north was looked at stop by stop for the first time ([sheet](../experiments/bellweather-arcade/quality/oa1/after6/sheet-way-844x390.png); probe spots `dark`, `door`, `gap`, `land`, `pool`, `rim`, `seal`, each with a `-b` looking back) and its isles' blurry ground made warm cream rock. Furthest from the paintings now: the court seen from the isles (a plate with nothing under it, blue towers below), the dark way's flat slab, the pale spire quarter and hanging ship ahead, the Gate isle. The seventh pass takes them in that order.
- **The whole level still runs (supervisor, 21 Dec, about 06:00).** One live run on the RTX after the night's changes, 844x390, High, muted, recorded: film, hand-over, the play, the Warden's scene, the loss, the page, the dark way, the door, the gap, the pool's three locks, the seal's three exchanges, the Gate and the lab's lines, 452.7 s, no page errors ([sheet 1](../experiments/bellweather-arcade/quality/sup/run21/sheet-1.jpg), [sheet 2](../experiments/bellweather-arcade/quality/sup/run21/sheet-2.jpg); probe `tools/probes/sup-wholerun.mjs`, PL4's with its own folder; the recording is untracked in `quality/sup/run21/video/`). FL2's fourth pass is in it (`ce99bfd`: the film shuts and opens his eyes through `closed`). Seen in the stills: the first view has the wall of water in it; a flat dark-purple slab stands behind the bell frame from the Warden's scene on (the dark way's darkness); the Gate isle is the old game's lawn, toy arch and purple trees, the furthest place from the paintings left in the level. Frame time at the Warden's arrival: median 13.9, p90 20.6, p99 20.9 ms, against 6.9, 7.0 and 7.1 in PL4's run of 20 December with the toy crowd and the old court; not a clean comparison (other workers were building at the time), but it has not been measured alone since.
- **ZC5 fourth pass landed (21 Dec, `e492db3`); fifth (the eyes) running.** For the film's four-second close-up ([before](../experiments/bellweather-arcade/quality/zc5/r4/before-faces.png), [after](../experiments/bellweather-arcade/quality/zc5/r4/after4-faces.png)): the mouth's inside is closed from every angle (the isle behind him had shown through it) with one even row of upper teeth; the brows are tapered and soft; the lash is one fine row and the outer corners are clean; the eyes converge (`ZIP_V4_EYES.verge`); the neck is smooth and the body's cells faint and even; the head's normal map, which drew scratches on chin and cheeks, is off; a `closed` expression exists for the film. 1,609,012 to 1,706,724 bytes. Short: a dark crescent of painted socket shadow over each eye, shut lids that read as pale discs with an outline, the two eyes not matching in several expressions.
- **FL2 third pass landed (21 Dec, `6552387`); the film worker is idle.** The word "across" is plain warm letters, 40% of the frame's width, centred over her, with the court's garden and the great tree behind her ([844x390](../experiments/bellweather-arcade/quality/fl2/r11/t21_1.png)); the tie shot no longer shows the old isle; the forming light's core is dimmer (a small bright spot remains at 50 s). The 100 ms frame at 9.74 s is not found: nothing new is compiled, uploaded or made visible in it, and the time is native, outside JavaScript. The lids are still driven through the bones until ZC5's `closed` expression is in.
- **FL2 second pass landed (21 Dec, `1968f8f`).** Zip is seen forming through the light (feet, legs, body, then face: the light points were drawn outside the exposure and summed to white); the arrival opens in low gold light over the cloud sea and is day by 15 s; the word "across" is held up beside her for a second (it reads at 844x390, soft; it runs off the edge at 16:9); the eyes close-up and the tie have the wall of water behind him. The play's first view is turned to yaw -0.35 so the wall of water fills its right third ([still](../experiments/bellweather-arcade/quality/fl2/r8-yaw/yaw-0.35.png); `first-words-run.ts`, the supervisor's change, not yet watched in a live run). Not fixed: a 100 ms frame at 9.74 s when the iris opens; the old purple isle behind her in the word shot.
- **OA1 fifth pass landed (21 Dec, `cce8cb5`); sixth running.** Light comes through the great tree's crown (crimson to coral from below, no plum slab, no stipple; [first view](../experiments/bellweather-arcade/quality/oa1/after5/first-1920x1080.png), [from under it](../experiments/bellweather-arcade/quality/oa1/after5/under-1920x1080.png)); the trunk is warm wood and the roots beyond 0.3 m are sunk; the paving is painted cream in world space with paler slabs (cream in light at 1920, still cool in shade at 844); the grey shells are off the shore town; the old flying craft, kite lines, pinwheel kite and garden envelopes are hidden in the new court and the old planters restyled. The "uOaFoG redefinition" shader error (a material patched twice) is guarded; a fresh build ran 70 s live with 0 page errors. RTX 844x390 High: GPU 9.48 and 9.69 ms against 9.18 and 9.34 with `oa=0`. Still there: a ring of dark strokes over the lake, the red and navy festival fin. The sixth pass removes those and then looks at the way north (dark way, door, gap, pool, seal, Gate), which nobody has checked against the paintings since the court was remade, and remakes the two worst stops.
- **AN4 third pass landed (21 Dec, `d50079b`); the worker is finished.** One of the two under the tree sits on OA1's stone seat (chin on a hand, talking hands, leaning on his knees; feet within 2 cm of the paving), the other on the ground at its east end, clear of the roots. The get-up from the floor plays from 54% of the recorded clip (it began with four seconds of lying back on the hands): about 1.5 s up, 1.5 s down, seen only when forced. The child's two shut lids match ([strip](../experiments/bellweather-arcade/quality/an4/r3/lids-strip.jpg)). Zip's three reactions need no change: the motion file is loaded at boot. The child's excited walk is a hop in place at the stream's edge.
- **FL2 landed (21 Dec, `e4e510a`); its second pass and ZC5's fourth running.** The opening film is re-shot in the remade court ([ten frames](../experiments/bellweather-arcade/quality/fl2/r4-1080/sheet1.jpg)): the arrival rises out of the cloud sea under the hanging isles with the wall of water and its town on the right; her bridge grows out over the lake; the glass tower's close-ups are a reverse shot on the old man's face; the streams leave the town evenly and the town dims as it gives its light; Zip opens his eyes (a close-up, 55.6 to 59.6 s), looks down at the child and is tied his scarf; the hand-over eases into the play camera at 62.6 s (3.6 s later than before) and the interface fades in. No face repeats in a shot (film-crowd members who would repeat one are hidden as each shot starts). The 1.7 s hitch in board 5 was the probe's own screenshots; live, the film runs at the screen's 6.9 ms with p95 8.4 to 10 ms at both sizes. Short, and the second pass's list: the light blooms white and hides him forming; the word "across" is not legible; the arrival has no real dawn; old-kit pieces stand behind his head in the eyes close-up. That close-up also shows Zip's own faults (the isle seen through a hole in his mouth, uneven teeth, brows like stamps, heavy eye rims, chest cells like cracked stone): ZC5's fourth pass. Supervisor, seen on the RTX: `&mood=dusk` holds in the live game (sun 1.95, exposure .86, nothing releases it; one probe's capture mode still shows morning), and the bell-ringer machine is gone from the bell frame.
- **OA1 fourth pass landed (21 Dec, `0ae32fc`); fifth pass and AN4's third running.** The old lower town is out of the lake (`OA_CITY_OUT.east` 9; nothing on the play path stood there); three sail boats with wakes and two garden isles ride the wall's water in front of the rail ([lean view](../experiments/bellweather-arcade/quality/oa1/after4/lean-1920x1080.png)); the great tree's generated canopy is cut away and remade as eleven soft masses under 1,500 blossom cards ([first view](../experiments/bellweather-arcade/quality/oa1/after4/first-1920x1080.png)); paving toward cream, banners teal and coral, slimmer paler posts, vines on the bell frame, the promenade's old shrubs replaced, a low stone seat round the trunk (`OA_BENCH`). The lake shader error is made impossible (the wall's far-patch read `vViewPosition`, which a basic material lacks, and two patched materials could share one program). RTX 844x390 High: GPU 10.15 and 9.89 ms against 9.20 and 9.08 with `oa=0`; 1.21M against 0.91M triangles; the wall is 17% of the first view, 54% of the water view, 69% at the rail. Short, and the fifth pass's list: the tree's underside is dark plum with smooth bodies showing, the roots are navy shards, the paving still reads grey-lavender, grey hazed shells stand across the shore town, old toy-style planters, a pinwheel kite and a flying craft are still in view. Supervisor's own: the old game's stray sparks, never tended by the new run, stood as gold slabs a metre wide at the rail and by the tree; hidden in the new run (`src/story.ts`).
- **AN4 second pass landed (21 Dec, `5215c25`); the worker is finished.** The dozer on the bench wakes when Zip comes within 4.2 m (a start, eyes to him 3.2 s, stays seated); the floor sitters talk with their hands, stretch, get up and sit again (they had been frozen: `cmu-other` was never loaded); the leaners shift, point and push off; the talking pair take turns with a still beat between; passers look at Zip when he is carried or posed too. The twelve generated people's eyelids are skin with a lash line ([before and after](../experiments/bellweather-arcade/quality/an4/r2/lids-strip.jpg); the lid had faced into the head and taken the cheek's colour; the child's right lid is still a little dark). People vanishing about 3.5 min in (bones NaN: a 0.2 s step blew up the gaze and cloth springs) is fixed, 110 of 110 checks clean over 5 min. People LOD (`plod=0` turns it off): 0.89 against 1.39 ms a frame, fewer frames over 15 ms in each of three alternating pairs, the slowest tenth not reliably steadier. Supervisor's own after it: the new play now tells the court of every thing made while Zip has all his words (`onMade` in `src/city/play.ts`, wired in `src/first-run.ts`), and the bench sitter stands and claps (seen on the RTX in two frames, then seated again; `quality/an4/r2/make-wired/`). Short: the get-up from the floor is slow and one sitter sinks into the tree's roots; not watched: the child's excited walk; nobody looks up at the bells (there is no ring event).
- **AN4 landed (`f0508ad`).** A gardener works the bed by the stall (kneel, pull a plant, hands on hips, stoop), two people lean at the rail looking out at the wall of water, two sit cross-legged under the tree, a drinker at the stall; every person draws from a small repertoire and never plays a piece twice running (`src/people/repertoire.ts`); nine of the ten new clips placed ([bed and rail](../experiments/bellweather-arcade/quality/an4/sheet-bed-rail.jpg)). Frame time: the recorded idles were not the cause of the 21 ms slowest tenth (the same with them on or off); the morning is bound by the processor, the laptop flipping between a 7 ms and a 14 ms state from run to run; no clean after-number yet. Second pass: watch what was not watched (doze and wake, clap then sit, the child's excited walk, passing looks), life in the floor sitters, the leaners' change, the pair's turn-taking, the generated people's dark jagged eyelids (model files), and a clean on/off measurement of the people's level of detail (`plod=0`). The film's cast files went to FL2. **Known fault:** the lake's material sometimes fails to compile ('vViewPosition' undeclared) and the lake is then not drawn; with OA1.
- **ZC5 third pass landed (`5eb7b87`); FL2 running.** Zip's body is clean warm pearl in the court's light: the dark blotches were Meshy's baked colour map (found by turning things off one at a time on the RTX), now rebuilt as one pearl matched to the head with only the fine scale lines kept; a spine pattern on his plain back; 1.61 MB ([r2 beside r3](../experiments/bellweather-arcade/quality/zc5/r3/r3-beside-r2.png)). Short: a little grey with faint teal lines on the old terrace at low sun; uneven scale cells; no glow at the nape. Zip's worker is finished. **FL2** ([brief](briefs/task-FL2.md)) re-shoots the opening film in the rebuilt place with the new Zip and the real crowd: the arrival discovering the wall of water, her word read at the lens, his eyes opening in close-up, the scarf tied with her hands in frame, the 1.7 s hitch, the hand-over into play as one move.
- **Night of 20 to 21 December: ZC5 second pass (`d725ea7`) and OA1 third pass (`4298b0f`) landed; ZC5 third, OA1 fourth and AN4 running.** Zip: hair warm pearl, a softer mouth inside, lighter brows, patterns off the middle of the face, effort and resolve apart, 2.88 to 1.64 MB ([sheet](../experiments/bellweather-arcade/quality/zc5/r2/v4-sheet-expressions.png)); his body in the court's light shows dark blotches and at low sun chrome streaks: the third pass finds the cause and cleans it. Opening area: the shore reads as a town of white houses with coral roofs and lit windows, four isles hang from the top of the frame, a rail on the water side (lean spot at [8.5, 0.13, 0.4] facing +x), a lake under the wall ([water view](../experiments/bellweather-arcade/quality/oa1/after3/water-844x390.png)); the fourth pass clears the old lower town out of the lake (supervisor's decision; the play path is checked first) and gives it boats, remakes the great tree's canopy, and warms the court's near palette. Supervisor's own (`75c103e`): Zip jumps back once when a thing of his first swells (not yet watched); the recorded bow was watched at his joke and taken out (his line there is a search of himself; a bow reads as deference).
- **Supervisor's own, late evening (`9e4df3d`, `a72d0e1`, `5621fb3`); AN4 running.** Mira's hand greets Zip once, silently, when he first comes near (seen on the RTX: she acts the recorded wave at 3.5 m, nothing at 7 m). The old bell-ringer machine is hidden in the remade court (`oa=0` shows it); `&mood=dusk` now holds (the drain released the mood every frame). Neither of those two watched yet. Ten more Meshy library clips baked as `meshy-life.json` (sit cross-legged on the ground, pull a plant, doze, mirror, two talks, clap then sit, drink, lean back seated, excited walk; 305 credits left; [stage sheets](../experiments/bellweather-arcade/quality/meshy-life/stage/sheet-1.jpg)). **AN4** ([brief](briefs/task-AN4.md)) places them, gives each person a small repertoire so nobody loops in view, finds why the slowest tenth of morning frames rose from 14 to 21 ms, and puts the rail lean on OA1's rail. [Brief AV2](briefs/task-AV2.md) is drafted for Astra's one batched review with sound once the three passes land and Desmic is at the PC.
- **ZC5 landed (23:40, `bcf8df5`); second pass running.** Zip v4, from the Meshy model, is the default (`zip=v3` keeps the old one): eyes cut open onto real balls with lid bones, a mouth with an inside, 19 face shapes, the seven expressions ([v4 above v3](../experiments/bellweather-arcade/quality/zc5/v4-vs-v3-expressions.png)); express, feel, the taking, lip sync, the film's making, scarf and crown all work unchanged. 46,387 triangles and 2.88 MB (brief: 35k, 1.3 MB). Second pass: hair to warm pearl (reads grey), a softer mouth inside and stronger lip sync, lighter brows, patterns off the cheek, wonder shot without a hand over it, effort and resolve further apart, the ear patch, size to about 1.8 MB, and AN3's recorded bow, startle and get-ups tried on him. Drive C: is nearly full (1.3 GB free of 238 GB): for Desmic.
- **OA1 second pass landed (23:10, `caf0d45`); third pass running.** The far shore is a painted terraced town (instanced houses, halls, trees and cypresses on painted land with shallows, foam and reflections), the water has depth, patches and travelling wakes and dims with the hour, the tree is re-shaded with leaf cards and falling petals, the beds are blossom drifts, six more isles hang in the north-east, two halls stand closer. [North at 1920](../experiments/bellweather-arcade/quality/oa1/after2/n-1920x1080.png), [first view](../experiments/bellweather-arcade/quality/oa1/after2/first-844x390.png). GPU about +0.6 ms against `oa=0`; download 5.16 MB. Third pass: facade houses with lit windows on the shore, a soft skirt on the canopy, warm pale isles hanging from the top of the frame, a 0.95 m rail on the water side with a lean spot and a lake under the wall, the plastic green blobs in the beds. For the supervisor: `story.ts` near line 2278 calls `moodForce(null)` every court frame, so `&mood=dusk` shows morning; the grey robot bin is `painted-life`'s loop-bot; the finds' beams are 1 m wide in capture stills (they thin when ticking).
- **AN3 landed (22:30, `4a20cff`).** 67 pieces of recorded human motion cut from 55 CMU trials and baked onto our people (`tools/bonemaps/cmu.json`; the baker now cuts named pieces from long trials). In the game (+1.39 MB): court folk stand in different recorded idles, the talking pair play both halves of one recorded conversation, Mira's greeting on approach is a recorded wave then talking hands, the old man kneels and stoops at his lilies, bench sitters rest a chin in a hand, the film's crowd cheers four ways and waits each in their own stance; `cmu=0` turns the folk idles off. Zip's candidates (bow, startle, duck, look around, three get-ups) are on the stage only (`?stage=clips&stageWho=cmu`, in `stage-clips.ts`, which is committed with ZC5). Short: loops of 2 to 17 s repeat for a watcher who stays; the walking conversation is 1.9 s; no fingers or faces in the data; shrugs lose the shoulder lift (no clavicles in our 17 bones); a rail lean needs a rail 0.95 m high (tell OA1's place). p90 frame time in the morning 21 ms with the idles against 14 without: to watch. `miraWave()` exists for a directed greeting; the run does not call it yet. The supervisor looked at one stage sheet and one film frame, not the recordings (`quality/an3/video*/`).
- **OA1 first pass landed (21:50, `796c267`); second pass running.** The court is open to the wall of water, which is always in the level (66 m off, bending overhead, about 38% of the frame looking toward it at 844x390); the dark-blue atelier, the square arch and the old east city are retired; the Meshy tree with the bells, the stall, the nest wall, six halls, four shell houses and eight hanging isles are in; no mark moved; download +5.07 MB; morning GPU about +0.1 to +0.7 ms; `oa=0` leaves it all out. [First view](../experiments/bellweather-arcade/quality/oa1/after/first-844x390.png), [toward the water](../experiments/bellweather-arcade/quality/oa1/after/water-844x390.png). Short of the paintings (sent back as six points): the far shore is boxes and balls on flat sand, the water is flat turquoise, the tree's canopy is shards, the flower beds read as toys, old props break the first view, too few hanging isles. Dusk, night and the Warden's drain not yet seen with the new place.
- **Recorded human motion (21:20, `3940a0a`).** Desmic asked for freely usable acting footage and, with the itch.io pack behind a human-verification box Claude may not tick, for "sites like Mixamo" instead. Research ([report](research/FREE-ACTING-FOOTAGE-20261220.md), `2213f92`): stock video is a weak source (no clip verified; Pexels, Pixabay and Coverr terms bar extraction for machine learning); recorded mocap libraries cover the general moments; the story acting (B1, B4, B5, B7, B8, B9, B10's loss, B12) still needs filming. Mixamo had logged his account out and needs his Adobe sign-in, so 62 trials of the CMU motion-capture database were fetched as BVH (`assets/third-party/cmu-mocap/`, git-ignored, licence and credit line in its README). AN3 ([brief](briefs/task-AN3.md)) baked them: see above. Waiting for Desmic in Chrome: the verification boxes on the Meshy and itch.io tabs, the Adobe sign-in on the Mixamo tab.
- **PM3 landed (20:40, `f5e8805`).** The child and the six younger townspeople are game people; the crowd is cast by rules (one old man per shot, a face at most twice per shot, tints of painting 34): the morning's 12 composed shots have no fault, the film's three widest frames still show a face three times (about 34 people from nine adult models). The bench pair sit and talk with the new clips. RTX, 844x390 High: morning GPU 8.4 ms (PM2 9.66), board 4 11.5 ms (12.06). Short: closed lids dark and jagged close up; no middle-aged or older women but the elder, no teenagers; faces still at a distance. Next people to order when credits allow (about 35 each): an older woman, a middle-aged woman, a heavy-set middle-aged man, a teenage boy and girl. Clips wanted: a walk-and-talk pair, sitting on the ground, leaning on a rail, walking up to a seat from the side. The supervisor looked at stills only, not the recordings (`quality/pm3/video/`).
- **The opening area to be remade round the wall of water (20:05, `fe5db86`).** Desmic by voice: "the props and the people and the side characters are good, but the opening area itself needs to improve ... the opening area with the wall of water would make better sense. Give the sense of beauty, scale, wonder." Target: paintings 39 and 34. Today the court is boxed in by old dark-blue kit buildings and the wall of water is a thin band 400 m off, built only by the film. **Running:** OA1 ([brief](briefs/task-OA1.md)): the wall always in the level and a third of the frame from the court, the court opened to it, the paintings' buildings in three depths, painting 34's sky. Sol drew the buildings as six separate pieces ([sheet 58](../experiments/bellweather-arcade/authoring/concepts/out/58-town-buildings-chatgpt-20261220.png)); Meshy made each a model (180 credits; [renders](../experiments/bellweather-arcade/quality/meshy/town-buildings-meshy-20261220.jpg)); OA1 has them. Three workers now share the game window (PM3, ZC5, OA1). Credits: 335 left.
- **Zip to be remade (19:40, `c1f1ca6`).** Desmic by voice: "what about Zip's 3D model? Do you think it came out good, or do we need to remake it? Including the face." Claude's answer: remake. A trial from reference sheet 49 on Meshy (multi-image, 4K geometry and texture, rigged; 40 credits) is far closer to the sheet than the Zip in the game ([side by side](../experiments/bellweather-arcade/quality/meshy/zip-v3-game-vs-meshy-trial-20261220.jpg)). **Running:** ZC5 ([brief](briefs/task-ZC5.md)) builds him into the game as v4 with a hero's face (eyes that turn, a soft mouth, the seven expressions told apart), `zip=v3` keeps the old one. Meshy's MCP server now shows Connected (Desmic signed in). Credits: 515 left.
- **Zip.** The v3 model is the game's Zip by default (`ae7ef7b`); rough: the face is rejected, patterns too busy, hands curled. The head-only generation came back about 05:30 and is good (`quality/zc1/30-head-oneshot-4views.png`; raw file in `authoring/characters/ai/zip-v3/`, not in git). **Worker ZC3** ([brief](briefs/task-ZC3.md)) is grafting it onto the body in Blender: a face that acts, no ears, relaxed hands.
- **What makes the first level whole, and the order of work:** [FIRST-LEVEL-BUILD](FIRST-LEVEL-BUILD.md). Next brief ready: [PF3](briefs/task-PF3.md) (the first look inward and the seal).
- **Open for Desmic:** [the whole game](THE-WHOLE-GAME.md) section 6; (answered 21 Dec: Zip has no fixed colour, he takes the scene's light and changes himself; no rule about lamps) which of the old AI jokes survive; storyboard sheets 50 and 51 need two panels redrawn (lanterns; board 7 to draft 3).

**Early hours, 20 December: Zip is being remade.** Desmic redesigned him by voice (sheets 43 to 49 in `authoring/concepts/out/`, his words in [DECISIONS](DECISIONS-20261210.md)): made from the made person of painting 40, human proportions, a friendly face balanced between feminine and masculine, no ears, short sculpted locks, a surface of living nanotechnology with patterns of light that shift with each feeling, an expressive scarf. Today's Zip and the hero model of the 18th are both to be replaced. The raw model is generated (Tencent studio, 5,408 quads; `authoring/characters/ai/zip-v3/`, not in git). **Running:** worker ZC1 ([brief](briefs/task-ZC1.md)): model clean-up and rig in Blender, then `?zip=v3` in the game, then the whole animation set; motion goes to Astra by recordings. **Also new from him:** abilities unlock through play; the opening is to be an animated film sequence (brief to follow the model); the bar is as close to a AAA game as we can get; Astra may be given well-defined graphics and world tasks. His earlier words on the world: [WORLD-IN-DESMIC-WORDS](WORLD-IN-DESMIC-WORDS.md). **WC1** (the Warden's first case, the Gate's question) is committed: flowcheck 435 passed, 2 failed (the two old `sayings` failures). It plays, but it is far from painting 41 (the Warden is a small ship in a corner, faces too small to read, no threads of light), its six new lines are silent, and the three street encounters are designed only (`TASK-WC1-NOTES.md`): a follow-up brief is owed. **GC1** (the court as half garden, people by pursuit; [brief](briefs/task-GC1.md)) is committed, city level only, `garden=0` and `folk=old` switch it off: flowcheck 435 passed, 2 failed as before; High at 1920x1080 within 0.6 ms at every view, but the pool and nest-wall views at 844x390 rose about 1.1 ms with no cause found. It is a step, not a match for paintings 34 and 39 (flat cyan stream that ends in a hard edge at the pool, a smooth nest wall, present-day glass fronts, toy-kit people; `TASK-GC1-NOTES.md` lists what would close the gap). **ZC1** has done two Blender passes: the body now matches sheet 49 (the generator's sculpt baked onto a 35k-triangle mesh, rigged, 14 face shapes), the face does not (long, faceted, a torn eye lid) and he is too cold a white; the fix waiting on Desmic is a large neutral head drawing from Sol and a head-only generation to graft on. Its files are in the tree as work in progress. **For Desmic to read:** the opening film's [storyboard, draft 1](OPENING-STORYBOARD.md).

## Earlier: 19 December 2026

**Late evening, 19 December: the built level starts to follow the story.** The level's words are re-told and committed (`a2b824b`, sheet [FIRST-LEVEL-LINES](FIRST-LEVEL-LINES-20261219.md)); 27 voiced lines are silent until one voice session re-acts them (53 lines without a clip in all). Reference paintings 39 to 42 are in `authoring/concepts/out/` (41, the Warden asking the square, is the staging reference for his first case). The harness now tests in landscape 844x390 and muted by default (Desmic, 19 Dec: no portrait testing). Flowcheck `--input touch` on the RTX: 424 passed, 2 failed (`sayings`: "festival" unreachable, "harbour-log" not read; both fail the same way before the change and are open). On this PC the harness needs `VL_RTX_OFFLINE=1` (the headless browser is not installed). **Running:** worker WC1 ([brief](briefs/task-WC1.md)): the Warden's first case in play, the Gate's question, three street encounters. **Next after it:** the court as half garden (paintings 39 and 42), people dressed by pursuit (painting 40), the voice session. Not yet done from the line sheet: the terms that belong on the lab's monitor, the closing question, Zip's and Gus's voice styles, the satchel model (the word is now "clasp").

**Evening, 19 December: the story made consistent (docs only; nothing built).** Desmic gave Zip's purpose and the frame by voice, and asked for no inconsistencies. [THE-STORY](THE-STORY.md) is now the one telling: two researchers run the year-4000 world as a simulation; inside it the World Governance System makes Zip and drops him in to help humanity with its inner questions, and he must find his own meaning to be able to; the Warden is the misaligned run before him, kept on purpose; Zip must surpass him to survive; empathy and compassion set Zip apart; nobody works; nobody is a courier. Claude's 27 own choices are numbered there for him to overrule. The [world bible](WORLD-BIBLE.md) was rewritten against it (worker WB1, reviewed; [changes](WORLD-BIBLE-CHANGES-20261219.md)). The [consistency audit](CONSISTENCY-AUDIT-20261219.md) lists 22 contradictions in the ideas and 65 line-level findings from two sweeps, and in part 4 the fourteen things the **built level** must change: it still tells the courier story in a village of trades, the Warden never argues a case, no goal helps anyone, and the lab's survival rule is the reverse of the stake. Not done: any change to game data, lines, voices or the level; the first-level proposal's beats are folded into THE-STORY section 7 but not scripted line by line. Waiting on Desmic: death, kites, the hero Zip, the words "arrival" and "the one before", and two proposed additions to the play.

- **19 Dec · Direction (Desmic, voice; full words in [DECISIONS](DECISIONS-20261210.md)).** Paintings 35 to 37 "does work". The world is "too much in opposition to the nature": "in the year 4000, we would honor the nature because we are not separate from it". The Skydive blind player is "saved for much later when we complete the first level"; its brief is ready (`experiments/bellweather-arcade/tools/playtest/tester-skydive.md`). Outside agents save every report in the repo. The research he asked for on the frontier and limits of science is written: [SCIENCE-FRONTIER-20261219](SCIENCE-FRONTIER-20261219.md) (eleven fields, 64 sources, fifteen combinations, 27 things a visitor would see, five ways the city floats). Its closing sections were read by the supervisor; the eleven fields were not checked line by line. It marks the bible's hard light, the two-second loaf and "held up by being said" as fantasy as written and proposes defensible versions; Desmic then set the ceiling: physics is the only limit, including laws not yet found, so portals, wormholes and nanobots are real; the planet is restored; beauty drives people as much as use; people and technology are one kind of being and government leans on AI (decisions log). The page's "fantasy" labels are to be read against that. He then asked for a forecast, not an audit ("all the limits that we can imagine right now will be achieved, and more than that"); Claude's forecast is [YEAR-4000](YEAR-4000.md), a candidate until he reads it, with ten changes it implies for the first level and five questions for him. The augmented-reality research is written: [AR-FRONTIER-20261219](AR-FRONTIER-20261219.md) (the 2025 to 2026 frontier with 37 sources, the limits, and the year 4000 as "the answering world": 28 things a visitor would meet and ten ideas for the game's interface); its Part C was read by the supervisor and folded into the forecast, Parts A and B were not checked line by line. **Zip's purpose changed (Desmic):** he is not a courier; he "is dropped in for humanity. Helping humanity" with its inner questions, and "dropped into a world where it had to find its meaning, its purpose"; morality is what can be lost; nobody in that world works. A proposal for re-telling the first level around this, keeping the agreed play, is [FIRST-LEVEL-STORY-PROPOSAL-20261219](FIRST-LEVEL-STORY-PROPOSAL-20261219.md); nothing in the script, bible or build is changed for it.

- **19 Dec · Zip hero trial (`?zip=hero`, Claude with Astra's review ZV2).** He now acts a stop (the game stops him in one frame): the stride is kept, the front foot stays, the back foot steps under, the front foot steps home; his body follows a reversal over about 0.12 s; head leads a turn; bent elbows and hands further forward in the run. Numbers in `ZIP_HERO_MOVE` (`src/zip/zip-hero.ts`), off with `&heromove=0`. Seen on the RTX 3060 at High in stills and in a true-speed recording (`experiments/bellweather-arcade/quality/zv2/`); nobody has judged it in motion by hand. Found: `__arcade.simulate` steps 0.05 s, so earlier scripted recordings ran 1.5 times too fast and his run is 3.15 m/s. Astra could not play the level (it cannot hold keys in the app window). Details in `experiments/bellweather-arcade/TASK-WF1-NOTES.md`.

## 18 December 2026

- **WF1 04 people and Zip · 18 Dec evening (Claude).** The new-look kite-maker is downloaded (ignored assets folder), cleaned of a plank wedge in her hair, rigged to the townsfolk skeleton by `import_ai_character.py` (new `ARMS_KEEP`, `PALMS`) and stands in the city on the RTX in colour behind `?generated=`; clothes and stance hold, **her face does not** (point colour loses the eyes; cutting the face finer did not help, so generated people need a real colour texture or the kit's face). Promenade slabs retoned (03e). Six routes and Mira pass. Desmic: "let's make our main character the main character anyone would wanna play"; brief `docs/briefs/task-ZH1.md` is at part 3: Astra watched and listened to the 03c recordings (part 1), then both Astra chats stopped with a maximum-length error after their first image; Desmic moved image work to GPT-6.2 Sol, which drew three takes (`authoring/concepts/out/38-zip-hero-a|b|c-*.png`) and a front and back model sheet of take C (`hy3d-in/zip-hero-20261218-*.png`). Desmic then judged C hostile, D too childish and E long-eared, and chose E with ear length 2; that reference (`hy3d-in/zip-hero-f-20261218-*.png`) is a textured 8,883-quad model in the Tencent studio (Roles pipeline), not yet downloaded or in the game. The kite-maker model is not to ship (fails the abundance test, DECISIONS 18 Dec). Tencent's one-shot generator (5 a day) is for hero characters. Astra listened to the 02b, 03a and 03b recordings (WF1 notes); the recordings made since (03c play and play2) have not been listened to. Not done: full check, full flowcheck, play-test.
- **18 Dec | WF1 03d (Claude).** Tree shade on the approach breaks into soft round gaps between leaf clusters (it was long streaks); the paving stroke got a dry-brush edge. High RTX approach median 13.9 ms before and after, p90 14. Pairs in _scratch_review/wf1/03d and 03c. The kite-maker (new look) is retopologised and UV-unwrapped in the Tencent studio; her texture job was started and was at 11% when this was written.

- **18 Dec | WF1 03c (Claude, while Astra was out of usage).** Paving toned toward painting 37 (lilac stone, crimson stroke) and the "wooden panel" traced and fixed: the dream system could not read Draco-packed prop models, so "chime" and "arch" came out as a plain box (both seen fixed on the RTX). High RTX approach median 13.9 ms before and after, p90 14; the 03b p90 of 20.9 was the checks running beside it (idle re-time 14). dreamtest 86 of 86 on the RTX Chrome. Pairs and a live clip in _scratch_review/wf1/03c; nobody has listened to the clip.

- **18 Dec | WF1** 03b folded wing samples on the approach bench. Seven pairs and reviewed RTX sound recording under _scratch_review/wf1/03b (play/play.webm). Median 13.9 ms unchanged, p90 14 to 20.9 ms during checks. Idle retest interrupted by telemetry block. No new timing. Workshop counter next. See TASK-WF1-NOTES.md.

- **18 Dec | WF1** 03a street paving. Red sweep over blue stone, High RTX 13.9 ms before and after, 14 ms p90. Clip and pairs in _scratch_review/wf1/03a. Continue with the workshop.

- **18 Dec | WF1** 02 afternoon light and canopy shade. High RTX approach median 13.9 ms before and after, p90 14. Seven pairs and live sound in _scratch_review/wf1/02b. Six city routes and Mira passed. Paving next.

- **18 Dec | WF1 01 baseline.** RTX 3060 High Start to Blossom recorded with game sound. Eight views and lake clip in _scratch_review/wf1/01. Approach median 13.9 ms, p90 14. Arch hides the school, attack masks a voice, landing camera hits masonry. See TASK-WF1-NOTES.md. Afternoon light next.

- **18 Dec · The first three new-look models are on disk and were looked at in Blender.** In `assets/third-party/hy3d-20261218/` (git-ignored), all FBX from the Tencent studio's Props workspace, image to geometry V3.1 at 50k faces, about 1.5 MB each, triangles, no UVs, no materials, about 1 m across: `flight-school-34look-geo-50k.fbx` (50,432 triangles), `atelier-stall-34look-geo-50k.fbx` (49,924), `person-kitemaker-34look-geo-50k.fbx` (49,988). Seen from four sides in Blender: the flight school has three swept blade roofs, ribbed glass walls between them, stairs front and back and a faceted plinth, and reads as painting 34's building; the kite-maker has an angular face, tied-up hair with loose strands, a wrap tunic, a layered sash with a pouch, gathered trousers and boots, modelled all round, in a clean A-pose; the stall has a sloped awning, shelves of jars, small kites on the counter and a crate, but its side and back walls are plain sheets with crease faults. Pictures: `_scratch_review/models-20261218/sheet-*.jpg`. Why 50k: through the free VPN (measured at about 275 KB/s) the studio's viewer could not fetch the 1.5M-face jobs ("Model Load Failed: Failed to fetch"), and without a loaded model the download and retopology buttons do nothing; the 50k files load in about 20 s. The 1.5M flight school and stall are still in the account for a faster connection. Cost: the counter went from 97 to 92. One generation was lost to a duplicate stall (a click that timed out had gone through; the counter lagged, and the repeat made a second job), and two kite-maker jobs in the Roles workspace with Standardized A-pose used a generation each and left nothing in its list, so characters go through Props until that is understood. A retopology job for the kite-maker (V1.5, Medium, quads) was started afterwards: the counter reads 91 and the job showed 99% when the Chrome extension dropped; its result has not been seen. On this connection the studio's list and counter only tell the truth after a page reload, so reload before repeating any Generate click. Not done: UVs, texture painting, bones; nothing is in the game. The Blender scene (unsaved) holds them in the collection `hy3d-34look-20261218`.

- **18 Dec · Models: what was looked at in Blender, and the first new-look generation.** Blender 5.2.2 on the PC is reachable through its MCP add-on (add-on 1.8; 2.9 exists, not updated). Downloaded with Desmic's yes, into `assets/third-party/hy3d-20261218/` (git-ignored): the retopologised baker (20,431 triangles), bell tuner (13,337) and kite-minder (13,188) as FBX. They are triangles, with no UVs and no materials, and their clothes are an old village's (apron, long coat, boots), not painting 34's people. Earlier leads in `assets/third-party/hy3d/`: Mira (500k triangles, 4096 textures, A-pose) is painted and angular and already fits painting 34; the two textured Zips have the bible's bell body with short ear fins, which is neither the game's Zip (bell body, long rabbit ears) nor the Zip in paintings 35-37 (rabbit ears, jointed arms and legs, satchel). Which Zip is the real one is Desmic's to say. Three single-object reference pictures in painting 34's look were made in ChatGPT (chat "Generate Lake Surfing Shot") and saved as screen captures in `authoring/concepts/hy3d-in/*-34look-20261218.png`: the flight school, the kite-maker's atelier stall, the kite-maker in an A-pose. The kite-maker went into the studio's Roles workspace (image to geometry, model 3D Generation V3.1, standardized A-pose on, 1.5M faces): the counter went from 100 to 99. The flight school and the stall went into Props the same way (1.5M faces): both show as finished thumbnails and the counter reads 97. None of the three has been seen at full size: the studio viewer answered "Model Load Failed: Failed to fetch" through the free VPN, and nothing new-look has been downloaded. Next: open or download them on a better connection, judge them in Blender against painting 34, then retopology, UVs and texture in the studio.

- **18 Dec · PF1 is built and committed (`e1a8366`), not yet played by the supervisor.** Behind `?limits=1` on `lab=crossing`, with `&challenge=tokens|memory|wild`. The worker reports 18 of 18 static checks and 35 of 35 dreamtest checks on the RTX (keyboard 1366x768 and touch 844x390), and 4.1-4.7 ms a frame with limits on against 4.2-4.3 off. Its own list of what is weak: the crossing is too short for the challenges to bite ("a bridge" costs 3 beads and crosses), ghosts stack on one spot over the gap and their labels are small, the tokens challenge refills every 30 s so waiting works, barks compete, the underfoot warning is heard more than seen. Not verified by anyone: sound by ear, real touch, phones, whether it is fun. Notes: `experiments/bellweather-arcade/TASK-PF1-NOTES.md`; frames: `_scratch_review/pf1/`. The worker also found that the test build in `out/` could not start the game since `6e653e5` (main.ts imports `./city/duel.css`, the build only stripped `./style.css`); fixed in `f042d35`.

- **18 Dec · WF1 (Astra) chunk 1 is saved (`7d8c554`); chunk 2 was cut by the VPN reconnect and told to continue.** Its uncommitted edits are in `src/main.ts`, `src/painted.ts` and `src/worlds/first-words-city.ts`. Git refuses its commits (it cannot create `.git/index.lock`), so the supervisor commits its files by path.

- **18 Dec · Tencent 3D studio, looked at in Desmic's Chrome (signed in).** It needs his VPN: without it the studio page is blank because `cdn-game-3d.qstatic.com` is blocked by his ISP (it loaded through Singapore). The studio shows 100 generations a day; the plain generator on the home page shows 5. Nothing was lost: Roles holds six character jobs (12 Dec, among them a figure split into parts), Props holds about fifty-six (the baker, bell tuner and kite-minder raw and retopologised, the baker at 20,433 triangles; the court arch, canopy and hall; the three street buildings; isles; many towers). Nothing was downloaded or generated. Desmic, by voice: use the Tencent studio, not Meshy or Tripo, for now. Already on disk, git-ignored: `assets/third-party/hy3d/` (two Mira and three Zip models of 11-12 Dec) and `assets/third-party/hy3d-20261214/` (five landmarks, three isles, the town isle).

- **18 Dec · Two tasks are running.** PF1 (a Claude Opus worker): beads, the ribbon and ghosts on the Wind Garden crossing; it owns `src/dream/**`, `src/sfx.ts`, `tools/dreamtest.mjs`. WF1 (Astra 6.3 at Medium effort, switched from High at his request, in Desmic's ChatGPT app, chat “Bellweather Graphics Research”): the city's look, motion and sound against paintings 34 to 37, in chunks saved to `experiments/bellweather-arcade/TASK-WF1-NOTES.md`; brief in `docs/briefs/task-WF1.md`. One game at a time on the card. Desmic's words on the look (painted and smooth, bold motion, afternoon and midnight, a medium crowd) are in the decisions log; paintings 35 to 37 are on the [flight school page](FLIGHT-SCHOOL-AND-THE-THIEF.md).

- **18 Dec · [Play first](PLAY-FIRST.md) is the agreed design for mechanics, opening and progression.** Desmic: “there is no concrete gameplay mechanics as of now”; “The gameplay should be fun, or else we fail”; then “Yes, lock these in.” Tokens, the context window and what-comes-next are the game's three limits, each shown on Zip and in the world, met in the order toy, want, joke, tool, test, name. Nothing built yet. First build: task PF1, three challenges on the Wind Garden crossing behind `?limits=1` (brief in `docs/briefs/task-PF1.md`).

- **18 Dec · First full play of the city level on the RTX (Claude, developer pass, keyboard).** Title to the Blossom gate in about 15 minutes, in installed Chrome on the RTX 3060 Laptop (ANGLE D3D11), High, 1280×715, built from the working tree of 18 Dec 07:11. Frame time held at 7–14 ms throughout (median per 600 frames). Sound was not heard, the surf was not steered and touch was not tried. What it found is in [FLOATING-CITY](FLOATING-CITY.md#first-full-play-on-the-rtx--18-december); frames are in `_scratch_review/claude-20261218-rtx/`. The telemetry block did not occur in this run. Not a blind test.

- **18 Dec · The agreed look.** Desmic confirmed [painting 34](FLIGHT-SCHOOL-AND-THE-THIEF.md#34--the-flight-school) as the agreed art direction for the new world (“this was agreed upon”). The pages of the 17th called it a candidate; they are corrected. Most of it is still to build: see the 18 Dec entry in [DECISIONS](DECISIONS-20261210.md).

- **18 Dec · [The Warden’s strike and the garden](FLOATING-CITY.md).** Local build `b-f322282596ad` fixes overlapping Warden lines and a second grazing collision by the bell frame. All six routes reached Blossom with recorded timings and again with speech disabled. The unpublished preview has no saved version. Live Chrome RTX play, listening and the blind interview remain open.

- **18 Dec · [Spark pursuit](FLOATING-CITY.md).** Local build `b-35df2485f166` corrects the swallow's cornering and the spark's landing cues. A walking test caught a post collision. All six simulated routes now pass through the garden and reach Blossom. No deployment.
- **18 Dec · [Direct Chrome check](FLOATING-CITY.md#chrome-and-telemetry-audit).** The extension connected. The Render release was older and used Intel UHD. The flagged local Chrome run verified the RTX and title on the preceding build. Automatic review interrupted the local test and preview over Visual Studio telemetry, which remains blocked. [Blind interviews](WORKFLOWS.md#7-blind-play-test) follow coherent passes. No new score.

- **17 Dec · [Mira’s letter](FLOATING-CITY.md).** Local build `b-3837a315fee5` folds the letter into the swallow on Mira's palm and fixes the wing pivots. All six city simulations and the moving-palm checks passed. Chrome RTX visual and audio review remains open with telemetry blocked. No release.

- **17 Dec · [Intel TSNC and the city textures](CITY-TEXTURES.md).** The documented shader path needs native Direct3D 12 integration. Deferred for this WebGL game. A repeatable audit found 27.51 MiB of generated High city JPEGs, about 1,643 MiB if all resident as RGBA8 with mips. KTX2 is the next candidate to test. No compression changes shipped.

- **17 Dec · [The flight school and the bakery](FLOATING-CITY.md#a-flight-lesson-across-the-city--17-december).** Local build `b-eaa66d32aebc` brings the red wing shapes from painting 34 into the city. The lesson stops, gallery lights fade and the bakery shade folds when the Warden strikes. All six simulated routes reached Blossom. Full visual and sound review still requires installed Chrome on the RTX with telemetry blocked. No release.

- **17 Dec · [Sky lake follow-up](FLOATING-CITY.md).** Local build `b-c82959ae2d80` keeps the opposite courier in view through the cue, synchronises Zip with the skiff and adds a curved wake and flying fish. Six simulated routes, production bundle, strict types, shader source checks and story validation passed. No release. Keep telemetry blocked during remaining Chrome RTX checks.

- **17 Dec · [The sky lake](FLOATING-CITY.md#surfing-the-sky-lake--17-december).** Local build `b-75c0e65c6fd1` adds an optional surf line on the skiff crossing and updates how water reacts to the sun. Build, types, story and six route simulations passed. Chrome RTX visual and sound review remains open with telemetry blocked. No public deployment.

- **17 Dec · [Visual development](FLIGHT-SCHOOL-AND-THE-THIEF.md).** Paintings 33 and 34 revisit the canopy and the curved shore after Desmic's critique of the rendering style. Use them to explore visual identity across scales. No changes to the live game.

- **17 Dec · [Two city studies](A-LAKE-IN-THE-SKY.md).** Desmic wants Bellweather to develop a culture of its own under material abundance. After an initial breakfast terrace felt too historical, the new paintings explore living canopies and a rotating habitat. They are proposals. The running game and deployment are unchanged.

- **17 Dec · [How Zip becomes aligned](STORY-UNDERCURRENT.md#how-zip-becomes-aligned).** Local build `b-c0c564b9fe9e` adds a visual way through Hush and carries the result onto the skiff. Build, strict types, story checks, farewell simulation, 38 phrase cases and all six city routes passed. The new exchange is text. [Chrome and sound review](FLOATING-CITY.md) remain open. Later encounters are story proposals. No deployment.

- **17 Dec · [Story undercurrent](STORY-UNDERCURRENT.md).** Local build `b-7a4f238d541a` supersedes `b-1d8dca49b82d`. Zip improvises a third note in the Stream. The duel clues are optional and the lab leaves Blossom’s greeting alone. Production build, type check, story and pose checks and all six simulated routes passed. [Live Chrome review](FLOATING-CITY.md) remains open. No public release.

- **17 Dec · [Development review](FLOATING-CITY.md#development-review).** Gameplay build `b-928b63d9d7d6` passed three simulated routes, including a mid-flight reload, and 26 phrase checks. The Warden’s silhouette, cues and spell field changed after the RTX capture. Eight letter lines were added to the recording list. Live review and recording remain open.

- **17 Dec · [Chrome RTX check and telemetry audit](FLOATING-CITY.md#chrome-and-telemetry-audit).** Chrome reported NVIDIA GeForce RTX 3060 Laptop GPU via ANGLE D3D11. The Warden frame rendered and three title checks passed before automatic approval review stopped the longer run. Desmic asked to keep incidental Visual Studio telemetry blocked. No previous project configuration for that export was found. Keep live verification open.

- **17 Dec · [Floating city](FLOATING-CITY.md).** Local build `b-1acdf573c3a4` connects Mira’s letter, the bargain, Zip’s lost voice, the skiff, the Warden’s three bells and the landing at Blossom. Three offline routes passed, two with checkpoint recovery. Browser, sound, microphone and RTX review remain open. No release changed.

- **17 Dec · [Opening through Mira’s departure](MIRA-OPENING.md).** The local city build adds a folded-letter guide, a return gesture if Zip reaches, a walk through the ring and a silent response to the theft. Try it with [play-dream.cmd](../experiments/bellweather-arcade/play-dream.cmd). The local scene tests passed. Final browser verification is incomplete. No deployment changed.

- **16 Dec project review.** [Project map and current evidence](PROJECT-MAP.md) connects the game
  to the creator platform, Learning OS, historical reviews, launch paths and recovery. The current
  browser and Python rules agreed for 144,000 steps. Three of 101 selected Python tests failed against
  the older Gate, Relay and Loom scenarios. Git has 7 of 12 rule files and 4 of those 7 differ.
- **16 Dec quality clarification.** The fixed-view test now records draws and triangles and checks
  for valid counters. The old 400-draw number was an agent choice. Both the Low and High city view
  runs recorded all four poses with no page errors. No gameplay, quality defaults or release changed.
  See the map for the measured counts, visual issues and limits of the test.

- **Desmic's direction, 16 Dec.** Make Bellweather a AAA-quality browser game first. Let players discover
  the mechanics through play without presenting lessons. Build the creator platform later from what works.
  Revisit inherited constraints with the actual player experience and cost in mind. See the 16 Dec entry
  in `docs/DECISIONS-20261210.md`.
- **Creative direction, 16 Dec.** Player limits should earn their place through fun, challenge or progression.
  The Warden's portals can lead to worlds with different art direction. Keep Desmic updated, discuss big
  changes with him and flag missing tool setup.

- **16 Dec Wind Garden crossing, version 1.** [Play the public preview](https://bellweather-wind-garden.vastperiwinkle17.chatgpt.site).
  Anyone with the link can play without signing in. The main Render demo is unchanged.
  See [deployment and rebuild notes](WIND-GARDEN.md). To play locally, double-click
  `experiments/bellweather-arcade/play-crossing.cmd`. Once the gardens appear, press Enter or tap Zip's
  chest ring. The bell reacts to a landing on its island. There is no solution list. Players can walk
  on a bridge of flowers, extend a short plank by adding a second one from its end, or ride a cloud.
  Test backward travel too. The crossing reads the full line and uses the existing world vocabulary
  with carpet and skiff available. Physical obstacles still count. The normal demo, town creation preview
  and ordered puzzles retain their previous settings. Changes to the shore and walk surfaces are specific
  to the crossing. Each new bridge supplies the actual surface for movement until erased. While Zip is
  over open sky, the piece under his feet is protected from erasure and automatic removal.
  High on the laptop RTX showed the full bridge walk and cloud landing. The city overlay crowded the gap
  at this location, so the crossing opens without it. See `_scratch_review/codex-20261216/wind*.jpg`
  and `tools/dreamtest.mjs --only crossing` for evidence. For a fresh player, give the controls alone and
  record the first thing they want to try and how the world responds. The full 426-check story run below
  predates this separate scene.

- **16 Dec free creation preview (local changes on ef213b7).** Double-click
  `experiments/bellweather-arcade/play-dream.cmd` for High with the city, paint, portal and creation.
  Once Zip can move in the courtyard, press Enter, type "a bridge of flowers" and press Enter again.
  Try "unsay bridge", "a flower bridge that glows", "a lantern that floats" and "a kite that carries me".
  The usual launcher still has its original settings. The Vite build now packs the same voice clips as
  tools/build.sh, fixing a missing voice/clips.json request (184 clips in this build).
  Open creation interprets linked descriptions using world vocabulary. A flower bridge has woven vines
  and 30 flowers that open in sequence. Placement now uses ground height in world coordinates. The bridge
  still uses existing span behaviour. Free placement cannot make a new route across arbitrary gaps.
  The existing five-word memory still drops earlier words in long descriptions. Puzzle sites keep their
  original order rules. Revisit how much the game needs to forget outside those puzzles.
- **16 Dec verification.** See `_scratch_review/codex-20261216/` (isolated Vite build b-caa81f008125).
  Both TypeScript configurations, 17 static checks and 144,000 rules parity steps passed. Both readers
  matched their earlier results on 2,338 phrases across six puzzle sites. All 366 equivalent pairs agreed
  in free creation. Dream checks passed (52 touch, 18 focused keyboard). Scripted RTX 3060 Laptop play
  showed a bloom, removal and a kite ride with landing. Full 844x390 landscape touch reading flow passed
  426/426 with no warnings using local files routed by Playwright (packed-flow/report.md). This is the
  standard demo flow. The creation preview was checked separately. Before and after, the fixed High courtyard at
  1920x1080 measured 72.5 fps, median 13.8 ms, p90 14.0 ms. This measures that view only. Real microphone
  input and spoken performance still need a listen. No release or default gameplay change.

- **16 Dec opening check (Codex, ef213b7, game unchanged).** Built an isolated Vite copy. Chrome's loopback
  request was denied, so Playwright supplied local files directly. Headless Chrome reported the RTX 3060
  Laptop at 1920x1080, High requested, city, world HUD, dream and portal on. Started from the lab by keyboard
  and mouse and tried three phrases in the court. The engine made a bridge but dropped the flowers from
  "a bridge of flowers". It accepted "a red kite". For "a kite that carries me" it rejected "carries" yet
  assigned the carry behaviour and queued "Step on. It carries." Riding was not tested. An 11-phrase check
  of readFree with the full lexicon confirmed "a floating lantern" floats and "a lantern that floats" does
  not. See _scratch_review/codex-20261216/ (review.cjs, review.log, captures and phrases.json).
  Proposal for discussion: understand the whole phrase in free creation, reserve word-order challenges
  for moments where the player can see why timing matters. No full playthrough, audio or speed assessment.

- **PC main through ef213b7 (14 Dec), cloud through fa92c06 per port message.** C4 is merged. The earlier
  "running" entry below is historical. No game changes during recovery. Treat dist/ and out/ as stale until
  rebuilt. Use play-local.cmd and append &city=1. Paint (&hud=world), speech creation (&dream=1) and
  the portal (&portal=1) are separate switches. No push or release.
- **C4 evidence.** See experiments/bellweather-arcade/TASK-C4-NOTES.md, final cloud build b-cda114bb10a3.
  Reported checks 18/18, city smoke 46/46, 844x390 reading flow 424 passed and two Low draw failures
  (looking-back 401, isle-relay 412, former test required <400). See the 16 Dec clarification above.
  RTX stills and counts in _scratch_review/rtx-c4/. Claude reported 7.8 ms morning and 8.2 ms dusk in fixed
  views only. The new courtyard run does not cover these views. Morning streets still busy, some island tops bare,
  and near court buildings and people still use the older art. High settings audit remains open.
- **Resume Tencent before generating anything.** Claude desktop, VibeLearn / Baker character pipeline,
  messages 41-42 on 14 Dec. Sheets 27-29 and prompts in authoring/concepts/out/ and nine inputs in
  authoring/concepts/hy3d-in/ are committed. Claude reported geometry for all nine at hy3d.tencent.ai
  and retopology for person-baker, person-belltuner and person-kiteminder. Last scheduled retry stopped at
  the usage limit after studio actions. Check actual job states for court-arch, court-canopy, court-hall,
  street-bakery, street-watch and street-weaver before resubmitting. UVs, textures and export for all nine
  remain unconfirmed. No matching new exports found in the local project. The nine textured GLBs in
  assets/third-party/hy3d-20261214/ are the earlier five landmarks, three rocks and town isle.
  Preserve existing jobs, export available versions to ignored storage, record IDs and sources, then resume
  only missing steps. The prior connection was slow. No retry submitted during this review.
- **Local recovery only.** _scratch_review/recovery-20261216/ contains VibeLearn.bundle through ef213b7,
  tested via a bare restore and git fsck, plus the C4 transfer, RTX captures, standin and earlier Tencent
  exports. Same disk. Excludes cloud-only jobs and most ignored files.

## Previous status (14 December 2026, morning)

Keep this block current: replace it whenever something lands. The dated sections below are the record; newest
section first, and inside a section the entries run oldest to newest.

- **On Desmic's PC** (`E:\Projects\VibeLearn`, `main`, nothing pushed): P1-H2b (8be9c5e), then the first passes of
  the city and of saying things behind switches (e122e24), then the city's second pass (f8fcabc), the Warden's portal
  (fdb61a9), the city's third pass (385d4c7), the two corrected flow checks (079c996) and the generated hero
  buildings in the city (dbb4954); build b-4631c02f0b2e, `dist` rebuilt. He plays it
  with `experiments\bellweather-arcade\play-local.cmd`; on the end of the address `&hud=world` gives the paint
  interface, `&city=1` the city, `&dream=1` the say line, `&portal=1` the Warden's portal (they combine).
- **Gates** (on b-0cf97ae9883f, before the two first passes; with every switch off the newer build gave check 18 of
  18 and flow 425 passed, 1 failed): check 18 of 18; `node tools/hud-goals.mjs` passes; flow test at 844x390 `--reading`:
  paint off 425 passed, 1 failed; paint on 424 passed, 2 failed. Those two failures were wrong tests and Desmic
  allowed both edits on 14 Dec, 10:39 ("yes it makes sense"), in `tools/flowcheck.mjs`:
  1. P1-Y4's outlook-rail test stood Zip at the rail and expected a 0.5 m walk into it; it now starts 1.5 m in
     (3.21, -9.17): pushes of 3.2, 1.79, 3.12 and 3.06 m.
  2. With paint on, the Chime check read Oriel's second line in the instant her ring opened; it now waits up to
     10 s of game time for it (with paint off nothing waits).
  Run on build b-2c6d3a7c0f4f at 844x390 `--reading`, the two segments only: `title,meet,spark` with no switch 56
  passed, 0 failed; `chime` with `&hud=world` 78 passed, 0 failed. The whole flow test has not been run since.
- **Landscape only** (Desmic, 14 Dec, 01:35: "Landscape only"). 844x390 is the phone reference; smaller and larger
  landscape screens and desktop are looked at. Portrait is out of scope: the 393x760 flow test is no longer run.
- **Direction changed by Desmic on 14 Dec, 05:10** (`docs/RAISE-THE-BAR-20261214.md`: his words, what the GPT-6.3
  Astra game builds are and how they are made, our bottlenecks with numbers, the plan): raise the bar toward a AAA
  look; the first area becomes a floating city; the Warden jumps worlds by portal; players say things into
  existence by typing or microphone. Two tracks now run at once, look work is gated by fixed views and his RTX
  instead of flow tests and blind runs, and the old "no Stop 4 until 8" gate is withdrawn (it was an agent's rule, not his).
- **The city, first pass (C1), merged 14 Dec behind `?city=1`** (cloud ae79d2b; build b-137f5d00f1da): 13 building
  families by Blender Python (3.67 MB), the lower town, ten spires, bridges, undersides, craft. Inside its budget
  (at most +177,000 triangles and +47 draw calls per view), check 18 of 18, switch off unchanged. **Not at the
  bar:** beside the Conservatory the buildings read as toys, and from inside the court almost nothing changed.
  Sheets: `/tmp/claude-0/C1/after/` in the cloud. Not seen on a real GPU.
- **Say anything, first pass (D1), merged 14 Dec behind `?dream=1`** (cloud 0e5b190; build b-1c72af03b9b1 holds
  both first passes): Enter or a tap on Zip's chest ring opens a line lettered beside him; type, or tap the
  microphone mark; he holds five words on open ground and the oldest fall out; an unknown word becomes the nearest
  he knows ("No 'castle' in me. Nearest I know: 'tower'."); 9 -> 67 things, 3 -> 6 kinds (adds climb, carry, sound);
  six made things at most, "unsay" takes one back. Test area: `lab=utter&dream=1`. Its own test 35 of 35; check 18
  of 18. **Weak:** the things are plain shapes and can fill the view; nothing in the court says the line exists; a
  tap on Zip's chest clashes with the paint interface's way-finder; a real microphone, a phone keyboard and a real
  GPU are untried. With Chrome's speech recognition the browser sends audio to Google; our code sends nothing.
- **The city, second pass (C1b), merged 14 Dec** (cloud 8b2a45b; build b-49439354d308): five hero buildings from
  their own Blender scripts against the concept sheet, an upper town, rebuilt street buildings; `public/city` 8.6 MB;
  per view at most 1.19 M triangles and +98 draw calls over switch-off; check 18 of 18. **Better, and still well
  short of the target pictures:** flat walls with no painted surface, thin straight forms, the isles are banded
  drums, the outlook and wide views are one crowded band of mid values. Each view beside its target:
  `/tmp/claude-0/C1b/after/targets-1280x720.jpg` in the cloud. Not seen on a real GPU.
- **The Warden's portal (W1), merged 14 Dec behind `?portal=1`** (cloud 01edaaf; build b-5db3224c2b0e): a ring of
  his Blank opens beside Mira with his hall live inside it (the right perspective as the camera moves), she steps
  through and looks back, it closes to a seam of frayed lattice that stays for the stop. Same beats, choices and
  voiced lines. Kit piece `src/kit/portal.ts`; `tools/portaltest.mjs` 15 of 15; ring open costs +14 draw calls and
  +52,870 triangles; check 18 of 18; flow, switch off, 425 passed, 1 failed (the rail test). **Weak:** the Warden
  in the hall is a plain white column; the "saved" shot does not show voices coming back; the berth sign still
  stands through Mira during the trade (BW-03); the Eye is still the old bat. Not seen on a real GPU.
- **The city, third pass (C1c), merged 14 Dec** (cloud 5374d37; build b-2c6d3a7c0f4f): a rock family for the isles,
  three planes of value and air, every city piece on the game's painted material path, heavier feet and an arcade on
  two heroes; `public/city` 8.05 MB; per view at most 1.19 M triangles and +145 draw calls over switch-off; High,
  Medium and Low measured; check 18 of 18. **Incremental:** the rock reads as lumpy violet, the outlook's values are
  set by the court's dark floor, the wide view is crowded and milky. Scripted buildings stop here.
- **Generated hero buildings (Desmic, 14 Dec 08:59: "yes, also you can use their studio"):** the five buildings of
  the concept sheet went through Tencent HY 3D Studio on his account: image to geometry at 500,000 faces,
  retopology (8,700 to 20,800 triangles), UV unwrapping; all five are far richer than the scripted ones. The five
  UV-unwrapped meshes are on his PC in `assets\third-party\hy3d-20261214\` (git-ignored, never committed).
  All five came back textured by 10:56 IST (about 45 minutes each; a GLB with 4096 albedo, metal-roughness and
  normal maps) and are on his PC in the same folder as `<name>-tex.glb`. They look far better than the scripted
  heroes (sheets in the cloud: `/tmp/claude-0/hy3d/foundry-sheet.jpg`, `three-sheet.jpg`, `market-sheet.jpg`);
  the market's back wall came out teal, which the bible keeps for speech. Inputs: `authoring/concepts/hy3d-in/`.
  Licence: Desmic has read the site's terms ("terms are permissive, don't worry later we plan to use meshy or
  tripo"), so the import step takes any generator's file.
- **Generated rock isles:** concept sheet 26 (three isles, ChatGPT) went through the same steps: large 16,490
  triangles, medium 9,762, small about 10,000; all three are at the texture step since 10:57 to 11:07 IST. Only five
  jobs run at once there; 67 of 100 generations left for 14 Dec. ChatGPT's free images ran out before a
  street-buildings sheet could be drawn, and the generator's text-to-geometry gives a generic cottage (tried once:
  no ovals, no bell feet), so street buildings wait for a drawn sheet.
- **Generated heroes in the city (C2), merged 14 Dec behind `?city=1`** (cloud 218c70d; build b-4631c02f0b2e):
  `authoring/city/import_generated.py` takes any generator's FBX or GLB (clean, turn faces out, scale, bake
  occlusion, pad and resize the albedo, meshopt); the five heroes stand where the scripted ones stood, one draw
  each; `cityhero=scripted` gives the scripted ones back. Per view at most 1.10 M triangles and +145 draw calls
  over switch-off; `public/city` 11.83 MB; the city's texture memory on High 14 -> 48 MB; check 18 of 18; smoke
  `title,meet` with the city on 46 of 46. **Better silhouettes, and the game throws most of the models away:**
  in a neutral render they are rose-cream, brass and violet; in the game they are dark brown with hard navy shade,
  faceted close up; the market is a dark mass on the left of the outlook; the foundry and the sign-works stand
  much smaller than what they replaced. Sheet: `/tmp/claude-0/C2/look/heroes-sheet2.jpg`. Not seen on a real GPU.
- **Quality first (Desmic, 14 Dec, 13:53):** "there is no phone risk as I said, we can just scale down of games, I explicitly said and now for 1000th time don't sacrifice quality for this, we can scale down for phones, please remove all this limits, make the best game possible". The High tier is built for
  his RTX with no cap on textures, texture memory, triangles, draw calls or megabytes; numbers are reported, not
  traded for look; Medium and Low are scaled down from the finished High. The supervisor's caps in the city briefs
  (12 and 24 MB, 80 MB of textures, 1.3 M triangles, +160 draws) and the phone budget on High-tier city models in
  `tools/asset-budgets.json` are withdrawn. `docs/WORKFLOWS.md` section 10.
- **Generated heroes' look and place, generated isles (C2b), merged 14 Dec** (cloud 1d2b3b8; build b-512539d02fdc):
  `src/city/gen-look.ts` gives generated models their own shade family, fill in shade and a lighter albedo: the
  shade side went from .08-.13 to .29-.37 mean luminance (the Conservatory's is .32), the dark brown and navy are
  gone; the foundry is 1.45 times larger and set back, the market turned end-on, the sign-works 1.7 times larger;
  three generated isles stand at eleven free places (`cityisle=scripted` gives the scripted ones back). Check 18 of
  18; smoke with the city on 46 of 46. **Still held back by caps that are now withdrawn** (1024 textures, no normal
  maps, a thinned market, isles from Low copies); sun side more saturated than the neutral render, forms a little
  flat, isle tree canopies are blobs. Beside the targets (`/tmp/claude-0/C2b/after1/high/targets-1280x720.jpg`)
  the generated models are the only things that approach them: the court, the arch, the district isles and the
  street buildings are the gap now. Not seen on a real GPU.
- **Generated models at full quality (C2c), merged 14 Dec** (cloud e45a4ef; build b-90fab7a448f9; PC d211b97): heroes'
  albedo, normal and metal-roughness maps at 4096, isles at 2048, a sky probe so brass reflects, lamp-gold lit
  windows, the market's full mesh, the game's blossom trees on the isles, stronger falls; sun-side saturation at the
  neutral renders', sun-to-shade ratio 1.57 to 1.87; Medium and Low scaled down from High. High's textures about
  1.75 GB uncompressed, `public/city` 43.3 MB (reported, not capped). Check 18 of 18; smoke with the city on 46 of 46.
- **First look on his real card, 14 Dec 16:40** (`tools/cityviews.mjs --gpu`, headless Chrome on the PC: NVIDIA
  GeForce RTX 3060 Laptop, 1920x1080, High): the city loads in 15.6 s with the 1.75 GB of textures and the page's
  frames come at 7.4 ms (the views use `draw=lazy`, so confirm the frame time in play). Pictures on the PC in
  `_scratch_review\rtx-c2c\`; the supervisor's sheet `/tmp/claude-0/rtx-grid.jpg`. **What it shows:** the models are
  no longer the problem; the frame is: the city's air washes the outlook to pale lavender, every building that is
  not one of the five heroes is a scripted toy on a scripted drum, the light is flat.
- **Air, light, streets and districts (C3), merged 14 Dec** (cloud 0e452da; build b-9b619b458973; PC 1a352e5): the
  city's own air and light per time of day (`CITY_MOODS`), a city shadow map, streets from instances of the generated
  buildings, districts on generated rock, the generated town isle twice in the distance; `citystreet=scripted`,
  `cityrock=scripted`, `cityshadow=0` give the earlier state back. The lavender wash is gone (the outlook's middle
  distance .553/.252/323 deg -> .460/.421/2 deg against the target's .467/.383/10 deg). On his RTX 3060 Laptop at
  1920x1080, High: 7.7 ms a frame in the views, 18 s load, 2.0 to 4.1 M triangles a view, about 1.8 GB of textures.
  Pictures on the PC in `_scratch_review\rtx-c3\`; the sheet `/tmp/claude-0/rtx-grid-c3.jpg`. **Still short:**
  morning clips to white, the street copies are dark spikes on it, dusk has almost no lit windows, the court still
  stands on its scripted drum, the people at the rail are toys beside the new buildings.
- **Running now:** worker C4 (branch `c4`, `docs/briefs/task-C4.md`): values, streets that read as streets, a lit
  dusk, the court on generated rock, the drained mood with the city's air, and the whole play-through test with the
  city on so the city can become the default.
- **What changed for the player on 14 December (with `&hud=world`):** a painted line's last word is inked within
  1.2 s and the line stays until its voice has ended and it has been fully drawn for its reading time (0.8 s plus
  0.30 s a word); the next speaker, thought or callout waits for that, an action never does. A player who makes no
  headway toward the goal for 10 s gets Zip's goal thought and the way's motes back. Seven goal thoughts name an act
  and a thing ("catch that spark: it's my voice"). The film's Skip is a mark of the lab's screen.
- **Measured by the worker, title to the first flight's landing, 844x390** (not re-measured by the supervisor):
  painted lines gone before their reading time 41 of 48 -> 5 of 40 with voices, 44 of 51 -> 11 of 48 without; the
  stretch itself 335.6 s -> 314.7 s and 323.4 s -> 316.4 s.
- **Blind runs on this build (BW-09), same persona, run together:** 57 (paint on) 6 of 10, lost in the town after
  Mira is taken; 58 (paint off) 7 of 10, raised the skiff. The paint tester did not complain of lines going by too
  fast (the two before did); the gap was finding the way: paint has no "Turn toward the goal" button, a tap on Zip
  does it and nothing says so. Trend, runs 46-58: 7, 7, 7, 6, 7, 7, 7, 7, 7, 6, 7, 6, 7. The old gate (no Stop
  4 until the first 20 minutes score 8 or more) was never his and is withdrawn.
- **Waiting on Desmic:**
  1. (Answered 14 Dec, 10:39: both test edits allowed and made.)
  2. (Answered 14 Dec, 10:37: the 3D generator's terms: "terms are permissive, don't worry later we plan to use
     meshy or tripo".)
  3. A copy of the game's old `node_modules` (121 MB) sits in
     `_scratch_review\astra-20261213-evidence\BW01b\node_modules`: delete it or keep it?
  4. His review after playing the whole game.
  5. By ear: the new voices (listening page `_scratch_review\voices-evening\index.html`), the hosted Gate against
     the open one, and which two hosted clips he found faulty on 12 Dec.
  6. Ear length: 18, 24 or 30 cm (24 in the build).
  7. Whether live speech goes through OpenRouter; his ideation document for the maths side missions.
  8. From 14 Dec, 06:52, answered: the score gate was never his order ("again some agent is making rules out of
     something I said in the past"); it is withdrawn. A paid model for composed things: "Not now, keep this open".
     Concept pictures: made on his PC in ChatGPT (four, `authoring/concepts/out/2[2-5]-city-*-chatgpt-20261214.jpg`).
     He prefers Nano Banana 3 in Google AI Studio; on the Chrome profile used it shows "Unlock Nano Banana 3" (a
     Google AI plan or pay per request), so it was not used: his call whether to upgrade or name another profile.
- **Next, in this order** (his message of 14 Dec, 05:10 replaced the earlier order; BW numbers are the Astra
  review's, `docs/reviews/BELLWEATHER_ASTRA_HIGH_2026-12-13.md`):
  1. C2b (running): generated heroes that look in the game as they do in a neutral render, and the generated
     isles; then his look at the city, the say line and the portal on the RTX.
  2. Street buildings as generated models (needs a drawn sheet: ChatGPT's image allowance or Nano Banana 3), an
     isle that carries a district, the court's people as generated models to the same bar. Generation moves to
     Meshy or Tripo later (his word, 14 Dec).
  3. W1 follow-ups: the Warden's figure in the hall, the "saved" shot, the berth sign through Mira (BW-03), the Eye.
  4. D2: composed things through a language model (needs his answer on the model and a cost ceiling). B1: the first
     duel of words (`docs/DUEL-OF-WORDS.md`).
  5. Kept from the old list: in paint, a way-finder a new player can find and a goal thought that names the place
     (BW-02, runs 57 and 58); the loud callouts, "shield" tag and satchel bar in paint; BW-03 the attack's staging
     (folds into W1); the 19 silent hosted lines; BW-04; the stations in paint (BW-05, BW-07); P1-A remembered
     abilities; BW-08 build ids.
- **Not verified anywhere:** P1-H2b on a real GPU or by a person (software renderer and AI testers only); the
  open-model clips by ear; the paint interface on a phone; touch on glass; the "Catch holds its word" fix (never
  reproduced); dusk on the RTX with the sculpted Zip; BW-01j-l on a real GPU.
- **How to work here:** `docs/START-HERE.md`, then `docs/WORKFLOWS.md`.

### 14 December 2026: P1-H2b, painted speech that can be read (PC main 8be9c5e)

- Worker P1-H2b (Opus, brief `docs/briefs/task-P1H2b.md`, notes `experiments/bellweather-arcade/TASK-P1H2b-NOTES.md`)
  finished parts 1 to 3 and the Skip mark of part 4. Merged in the cloud (da5a8ee), gated, ported, `dist` rebuilt.
- Gates, re-run by the supervisor on the merged build b-0cf97ae9883f: check 18 of 18; `hud-goals` passes with its
  three new cases (reading time, waiting speaker, lost player); flow 844x390 `--reading` 425/1 with paint off and
  424/2 with paint on. The second failure is new and is the worker's change showing: Oriel's second line at the
  Chime waits for her first to be read, and one check reads it too early.
- The supervisor's edit to let that check wait was refused by the session's guard as weakening a test, so the check
  stands as written and the question is with Desmic.
- Blind runs 57 and 58 (`tools/AI-PLAYTEST.md`): paint on 6, paint off 7; the paint run got lost after Mira is
  taken and never found the tap on Zip that shows the way.
- Seen in the worker's frames and not fixed: a painted line over the offered word "bloom" at 740x360 and 932x430;
  "NEW MISFIRE!" still in the old style with two faded lines above it.

### 13-14 December 2026: the Astra agent's review and BW-01; landscape first

- 14 Dec, 01:00-02:00, Claude: checked what the Astra agent left. It had reviewed the game on the PC (RTX, real
  browser input, 111 frames looked at) and changed nine source files and one new test in the working tree, with
  nothing committed, the repo's `out/` and `dist/` not rebuilt, and 2.4 GB of evidence written to C:. Its review is
  careful about what it did and did not verify, and its work queue (BW-01 to BW-11) is folded into "Next" above.
  Its code was put on a branch of the cloud copy, built (b-0f60646a07d7) and gated: check 18/18, its own test
  passes, flows as in "Now". Nothing it changed moved a flow result at 844x390. Committed on the PC as it stood.
  What it did not touch: the speed of painted speech and the missing lasting goal, which are what both blind
  testers complained of. Its entries, as it wrote them into this file:
  - **Desmic · 13 December · landscape only.** Portrait support is out of scope. Use 844×390 as the phone
    reference. Cover smaller and larger landscape viewports and desktop as needed. Earlier portrait notes
    and narrow-canvas fixtures are historical evidence and stress tests, outside release acceptance.
  - **BW-01i · 13 December · title-path baseline on b-93bb0bd37229.** The first two Catch fragments
    failed to finish at both sizes. Waiting longer did yield a full line after Mira. Portrait clipped bloom
    and landscape covered a walking face. BW-01j–l in progress. See [evidence](reviews/BELLWEATHER_ASTRA_HIGH_2026-12-13.md).
  - **BW-01d–h · 13 December · local, uncommitted on ab4fec1.** Painted actions clear when unavailable,
    appear fully before quick taps and stay clear of speech in the garden replay. Torso taps now point the
    way and recall the task. Isolated build `b-93bb0bd37229` passed the HUD regression and six touch replays.
    All 18 static checks passed in two invocations. Repo builds are stale.
    BW-02 traversal and founder gates remain open. See [the handoff](reviews/BELLWEATHER_ASTRA_HIGH_2026-12-13.md).
  - **BW-01c · 13 December · local, uncommitted on ab4fec1.** After the attack, the painted Call Mira button
    now carries the instruction alone. A tap cleared the objective, then the voice recovery goal appeared.
    Isolated build `b-5f99f3ffdd48` passed the HUD test, typecheck and four focused checks. Landscape touch
    replay D11–15 passed. Full suite and default HUD still unverified on this change. Existing repo builds are stale.
  - **BW-01b · 13 December · local, uncommitted on top of ab4fec1.** In `&hud=world`, an obsolete goal now
    disappears on change or removal, even during speech or a fade. C16 shows only Say “bloom” at the bed.
    The isolated HUD regression failed before and passed after (`b-8686367416fe`). Static run 16/18.
    The two failed checks passed separately (Windows typecheck invocation and kit registration).

  The "Now" block it replaced (13 Dec, morning) said: code at bf35bb2, build b-b537a7b17fb2, check 18 of 18, flow
  423 passed, 1 failed at 393x760 and 425 passed, 1 failed at 844x390 `--reading`.
- 14 Dec, 01:35-01:50: Desmic confirmed "Landscape only" and asked for the Astra agent's evidence to be moved to E:.
  It is at `_scratch_review\astra-20261213-evidence\` (1.7 GB; the 2.4 GB reported counted the repo's `node_modules`
  six times through junctions) and C: has 6.7 GB free. The move went through those junctions and emptied the game's
  `node_modules`: Claude's mistake, found at once, restored with `npm ci` (type-check and `vite build` pass on the
  PC, `git status` clean). `docs/WORKFLOWS.md` sections 11 and 12 now carry the trap. Worker P1-H2b was told
  portrait is out.

### 11 December 2026, early hours: the stops teach, one voice at a time, the year-4000 kit in the court (PC main 17b8871)

- P1-L landed (PC 138fed3): the stops teach. Calls carry no size hints, each twist offers three plausible words, the
  knots are rebuilt around provenance (the Warden's word read as data, not obeyed). teachcheck went from 21 of 67
  tests failing to 7 of 69, all of them known entries. laddercheck, pealcheck and storycheck 0. Flow test 379/0 at the
  default size, 378/1 at 844x390 (the older first-floating-word failure).
- P1-V landed (PC 044dfc5): one voice at a time. A speech arbiter ranks story speech, lab cut-ins, callouts, Zip's
  thoughts, barks and toasts; anything lower waits out a flight, a ring or a film. Goal bubbles left the world, signs
  light when read instead of repeating their words, six explaining lines cut, the rank banner shows the stop's stars.
  Words on screen at once 14 -> about 9 in landscape; moments with four or more items on screen 10% -> 0. Flow test
  383/0 at the default size; at 844x390 379/1: the older floating-word failure is fixed, but the "obey the Warden"
  path started fresh at the Chime mooring times out (probably the new rank hold delaying the engine prompt). P1-V2 is
  fixing it first.
- P1-K landed (PC 17b8871): the year-4000 kit, first slice. `tools/assets/build_kit.py` builds 12 pieces with LOD1 in
  one GLB (353 KB); `kit_textures.py` paints the tileables (saidstone, bellbrass, alloy, weft, hard light, glyph line,
  lantern glass). The court is rebuilt from data (`src/worlds/first-words-court-kit.ts`, `src/court-kit.ts`): a
  brass-and-hard-light rail, three crook lamps, ribbon benches, a ribbon beam bell frame (bells on threads of light),
  glyph banners, light-pane signs, and a skyline of 8 spires and 5 lower-town terrace cards. era=0 keeps the old
  court; kit=0 keeps task W's layer without the kit. Pixels changed between era=0 and era=1 at the bench views:
  0.3-2.3% -> 4.4-20.7%. Cost: at most +6 draws and about +5k triangles in the main pass (software GL, 844x390).
  On the RTX 3060 at High both hero-vista and the courtyard sit at the 144 Hz cap with the kit on and off
  (about 7.0 ms per frame either way; frames in `_scratch_review/gfx/kit-*.png`).
- Weak in P1-K: the terrace cards read flat and a little like stepped pyramids; the navy canopy post still dominates
  hero-vista; a crook lamp stands in the courtyard's walking path; door, window, bridge, bell and kite pieces are built
  but not placed; no lamp, door or spire behaviour yet; no stepped specular band for brass and alloy; signs fall back
  to generic fonts (Fraunces and Manrope are not shipped). Part of the hero-vista pixel change is not the kit (clouds
  and sun move between captures; not proven).
- Merged build b-98e8f9b035ab (cloud main fe7ae1d): tsc clean, check 18/18, teachcheck 7 of 69 (all known); flow
  test 383/0 at the default size and 383/0 at 844x390 --reading. The [obeyed] timeout of b-7077b1832aca did not recur,
  so it is probably a timing race; P1-V2 has it. PC out/ is b-98e8f9b035ab. Nothing pushed.
- Started P1-K2 (brief task-P1K2.md): kit pieces get colliders and leave walking lines, honest fixed-time pixel
  measurement, the canopy's navy supports become flared brass posts, doors, windows, a ribbon bridge and kites placed,
  terrace cards rebuilt as a town, lamp halos and speech-lit lamps, a stepped specular band for brass and alloy.
- Running: P1-V2 (the obeyed-path timeout, then legible signs, townsfolk greeting queue, answering toasts, outline
  star), P1-L2 (the Gate and relay rebuilt on the ring, shorter Gate dialogue, lazy rule derivation, bard word choice,
  great-bell layout at 393x760).
- Desmic, 02:02 IST: Zip's vanes are option 3 ("works for now"); "download images all you want"; "think and decide on the
  ranking system" (he comments after playing the whole game). Decided and landed (cloud 365e5c5, PC 86ad4c3): the goal
  stars set the letter (all S, two thirds A, a third B, else C), style lifts it one step and never past S, SSS needs every
  star with style 0.8 (`src/kit/rank.ts`, `rankRule`; docs/DECISIONS-20261210.md). In play: the outlook 2/2 SSS, Loom
  1/6 C, Chime 3/4 with full style S. Flow 383/0 at both sizes.
- The original ChatGPT files (five concept sheets 1672x941, four stall paint-overs 1254 px) are in the project beside the
  captures, with notes; Chrome allows one download per tab without asking, so each was taken from a fresh tab (no Chrome
  setting changed).
- P1-L2 landed (cloud ce7b06b, PC c3f2624): the Gate finishes "gate take the ..." from the notes it is given and the relay
  finishes from its log, both on the ring; rules made on first use (module load at Chime 1.26 s -> 1 ms; the lock's rules
  take 1.2-1.4 s on first use at the tower); the bard's word "sleeping"; the great bell fits at 393x760. teachcheck 74
  tests, 4 failing, all at Loom Isle. Blossom Isle's blocking words at 844x390 362 -> 276 (target under 181 not met).
  laddercheck rule 2 now counts a phrasing that wins at any seeded warm draw; rulecheck no longer counts never-followed
  states as stuck when exploration is capped (it still says the proof is partial). Flow 388/0 at both sizes
  (b-5440cc54adbd, in the PC's out/).
- A slip, fixed: my rank edit turned six CRLF files LF in the cloud copy (f55d9cf restores them; the PC copies were right).
- Running: P1-V2 (speech and signs), P1-K2 (court, second pass), P1-Z (Zip's new body, option 3 fins), P1-L3 (Loom Isle
  teaches pieces, no pause at the tower lock, the Gate's empty note, evidence for near misses).
- Waiting for the TTS quota (about 13:30 IST): 15 changed Gate lines, plus the 87 lines from 10 Dec.
- About 03:10 IST the server behind the session restarted and stopped all four workers; branches and notes survived, and
  all four were resumed at 09:45 from their saved transcripts (P1-V2, P1-K2, P1-Z, P1-L3).
- P1-K2 landed (cloud ba424db, PC c8fd94d, out/ b-7f498f4fd6bc): collision feet for every free-standing kit piece and the
  courtyard lamp at the paving's edge (walk check: 3 pieces on walk lines -> 0), bellbrass canopy posts in place of the
  navy ones (rule 6 passes at the four bench views; the post's dark range 100% -> 41% of the frame's height), an oval
  door, gallery windows with one rare-word window, a hard-light bridge that frays to lattice, kites, the lower town
  repainted as terraces, lamps with dusk halos that brighten about 20% near a spoken line, spires' words at dusk, a
  stepped specular band on brass and alloy. Captures now hold a fixed game time (two runs differ 0.0%). Kit cost in the
  town 23 draws and 18.7k triangles; town textures 63.5 MB. Flow 388/0 at both sizes, check 18/18.
  RTX 3060, High, 1280x720: hero-vista 7.5 ms with the kit and 7.0 without (noise is about 0.5 ms), courtyard 7.0 / 7.1,
  looking back toward the arch about 10 ms with or without the kit (that view's cost is not the kit).
  Weak: the bridge is faint from the court, kites are small, the lower town is still flat cards, the court is never at
  dusk in the story so the lamp and spire behaviour is not yet seen in play, the canopy post is still a vertical through
  the vista (now light), the door has no lit seam.
- Zip (P1-Z) first pass reviewed and sent back: it read as a child in a white dress on stick legs with a screen for a
  face. Direction sent: a true bell torso with an open lit mouth (try a bellbrass lip), limbs as single blown-glass
  drops, a flush glass face plate, fins swept back, less glow, the follow camera closer.
- A second restart at about 11:10 IST stopped the three remaining workers on their final runs; resumed at 11:42.
- P1-L3 and P1-V2 landed together (cloud 57bbd1a + 910ff76, PC 6665eb2, out/ b-ec85a9759d55):
  - Loom Isle teaches pieces: the console's cuts and rail are derived from the spools (kit/cuts.ts), the player marks
    the cuts, then taps the first word the rail still hears, and the reveal shows the missed cut and the oldest piece
    falling off; the ring holds eight pieces. teachcheck 75 tests, 0 failing (the first time no teaching gap is known);
    random play at loom-fit 24.3% -> 0.0%. Loom Isle's reading at 844x390 71 -> 94 words (one more screen).
  - The tower's rules are made in idle slices before the player needs them: tap to ring 3.5 s (393x760) and 6.9 s
    (844x390) -> 1.3 s; the longest task at the tap 2.4-5.3 s -> about 0.33 s (swiftshader, loaded machine).
  - The Gate's note that says nothing has its own outcome and line; a cast one or two of the player's own moves from a
    different verdict counts as a real try.
  - Signs are legible when they matter: a close-up of the sign's own face while Zip reads it and beside the ring when a
    twist depends on it (text 0-5 px -> 13 px at both sizes; 10 of 11 signs readable on foot). Greetings wait their
    turn; a toast answering the player's tap shows at once; a passing line never shows under a speaker's card; the goals
    star is an outline until earned.
  - The [obeyed] flake was a game bug: `__arcade.pose` did not cancel a walk started by the harness's wake-up tap.
    Fixed in pose; a forced race shows 4.2 m of drift before and 0 after.
  - check-all gives each check 600 s (teachcheck now takes 195-280 s on the loaded 2-core machine).
  - Flow 393/0 at the default size and at 844x390 --reading; check 18/18.
  - Weak: the Gate's card still covers the Gate's face; the lab's card overlaps the loom console's header at 844x390;
    the sign close-up takes about a third of the width at 844x390; the bard's and great bell's boards get no close-up;
    resuming at Chime Isle still makes the loom ring's rules at once (0.5-0.8 s); one new Gate line is unvoiced.
- Still running: P1-Z (Zip).
- Blind run 48 on b-ec85a9759d55 (explorer, landscape; tools/AI-PLAYTEST.md): 7/10, would keep playing; reached the
  open Gate. The engine ("a tiny language model"), the signs as its reading and the planted note all landed unprompted;
  the score's two brakes are the same as in runs 43-44: objectives that flicker between the story's and the star goals,
  and a first flight that ends before the player learns to steer. Task P1-G started from it (one objective at a time,
  a first flight you can fly, forward always moves, fewer unasked camera turns, the note boards spaced, the sign
  close-up steps back).
- Voice (PC 25ceec8): 18 more lines acted after the quota reset (the Warden 5, Mira 5, the Gate 1, townsfolk 6, Zip 1);
  114 of 184 lines voiced; 70 wait (10 per model per day). Next batch scheduled for 12 Dec 13:40 IST.
- P1-M landed (cloud 72b5b92, PC 6005ae8, out/ b-f12d56711419): three written themes as data, played by six
  synthesized instruments (kit/instruments.ts) through a theme player in the soundscape. First Word (Zip): E G A C
  rising to the home note, one note per compile stage. Follow my lights (Mira): the same four pitches re-ordered and
  syncopated. Hush (the Warden): Zip's opening third turned downward after one held note, never resolving. Cues at the
  compile, the fray, Mira's lines and beacons, the Warden's ship and lines, the first flight, each stop's cadence and
  the Peal's top; one phrase in three quotes the place's theme. Renders: authoring/music/renders (git-ignored), a 75 s
  walk-through sent to Desmic. Flow 395/0 at both sizes, check 18/18. Not verified: how any of it sounds (no worker
  can hear). Weak: a theme never starts under a line, so in talky stretches compile notes wait or drop; mixcheck's
  ambience check fails on main (wind too loud by about 3 dB). P1-M2 is fixing both (cues marked `under` play ducked
  under speech: the compile, the fray, Hush at the ship; decided by the supervisor).
- Zip: P1-Z2 (colour and identity) reviewed and sent back once more (P1-Z3): the hands and feet read as teal boots,
  the shell as grey-white, the chest ring as a tilted oval. Not merged.
- P1-Z landed after its third pass (cloud 5b07006, PC 0d3e5ab, out/ b-1a0a01d7225e): Zip's v15 home form is the
  default; `?zip=old` keeps the previous figure and camera. A handbell torso with a lit mouth and a brass lip, limbs as
  blown-glass drops fading into teal light, a flush glass face, option 3's fins, the chest ring on a boss and a dim ring
  on his back; 1.05 m; the follow camera closer (start zoom 3.4). 84,676 triangles -> 11,402 (High), 5,318 (Low).
  RTX 3060, High: 7.0 ms a frame at the follow view; on the real GPU the shell reads pearl-white with a soft glow, the
  ring is clear from the front, and he is small in the frame from the default follow view.
  Short of the bar: the surface is plain (the paint-over texture method is the next step for him), the ring's boss
  reads like a short tube close up, the brass barely shows at play distance.
- Flow tests on 5b07006: 375/3 at the default size and 394/1 at 844x390, all four failures in the skiff segment and
  all tap races in the test (a tap for one circling word takes the word in front; "over" not offered within the wait).
  Both kinds were seen once each on other branches before Zip; the skiff segment alone then passed 6 of 7 repeats on
  this build at load 5-9. P1-G is making the word taps robust and measuring whether the closer camera crowds the
  circling words for a real thumb.
- A third server restart at about 15:19 IST; P1-G and P1-M2 were resumed automatically. The cloud machine has 2 cores
  and ran at load 5-9 with three workers and the supervisor's test runs: run at most two workers plus one test run.
- P1-M2 landed (cloud b647038, PC c7739ff): cues marked `under` play in step under speech, ducked about 9 dB (the
  compile's four notes on its stages, the fray, Hush as the ship arrives); all 5 compiles in the flow test now play
  four rising notes (before 1-2 of 4); compiles overlap up to a 12-oscillator cap; a beacon's quote outranks Mira's
  first-line cue (a bug the new assertions caught). mixcheck now measures ambience and music at their own buses and
  passes 11/11: ambience 18.6-19.8 dB under the voices (the earlier "wind too loud" was the measurement reading speech
  as ambience; the wind is unchanged). Flow 398/0 at both sizes.
- P1-G landed (cloud f2aab5f, PC 1f661c8, out/ b-d94ded0355c3), from blind run 48. Along that run's path at 844x390
  (tools/pathprobe.mjs): star goals in the objective's place 7 -> 0 (they have their own "Optional stars" chip, shown
  once at their stop); changes of the objective that were not the story moving on 17 -> 3; the first flight 17 s -> 29 s
  with a steering stretch through three petal rings (under the stick 14 s -> 26 s); forward pushes that left Zip
  standing 1 of 32 -> 0 (steerAssist's hold); unasked camera turns of 30 degrees or more 14 -> 12 (target of half not
  met: most are directed shots); the note boards spread (shared prompt area 16.1 m2 -> 0) and tagged when read; the
  sign close-up folds to a chip after a cast. Flow 400/0 at the default size, 399/1 at 844x390 (the skiff rise/sink
  tap race). Finding: on an upright phone the skiff's two wind words stand within 44 px of each other about 97% of the
  time (old Zip and new): a real thumb problem.
- Started: blind run 49 on b-d94ded0355c3 (rarely plays, landscape, up to 170 actions), and P1-W (words a thumb can
  pick with 56 px separation and deterministic skiff taps, shots that give the view back, shots framed for a 1.05 m Zip,
  cards clear of their speaker's face, the bard's and great bell's boards close up, the Loom ring's rules sliced on
  resume, Zip's chest boss).
- P1-W landed (cloud merge on main, out/ b-a13746fa55c8), from blind run 49 and P1-G's thumb finding. The Gate's line
  after a miss is built from its own engine and the notes read (src/worlds/first-words-gate.ts): it names what is
  missing and never repeats a line; a hint ladder follows each miss (Zip thinks aloud; the board with the missing note
  lights and the arrow points at it; Zip names the agreeing pair, which marks the lesson assisted); "Talk to the Gate"
  only with two notes; a board counts as read after 1.2 s in reach. Run 49's own choices, then a player who follows the
  arrow: not open after 40 actions -> open in 31. Words: a tap target is the drawn word plus 12 px; words that come to
  Zip stand in a row; tappable words under 56 px apart went from up to 93-99% of samples to 0% at 393x760 and
  844x390; skiff segment 20 of 20 runs under load, then 5 of 5 at each size on the final build. Shots give the view
  back (unasked turns counted per shot 5 -> 4 at 844x390; per cut 10 -> 10: target of 7 not met, the rest are Mira's
  dialogue cuts and the attack film). Cards keep clear of the speaker's face (Gate card over its face 100% -> 0% at
  844x390). Loom ring rules on resume 502 ms at once -> idle slices; longest task after Continue 619 -> 234 ms. Zip's
  chest boss is a low bevelled seat. Flow 405/0 at 393x760 and 405/0 at 844x390 --reading; check 18/18; teachcheck 75
  tests, 0 failing. A regression on the way (misfire callouts at 844x390: 1 of 26 placed) was traced with a placer log
  (the word's "Catch" button sat in the only column a full callout fits) and fixed: the row stands at the far screen
  edge held sideways, and a callout has a compact form for when the full one finds no place.
  Weak / not verified: held sideways the words stand small at the screen edge, far from Zip and sometimes over
  townsfolk; the compact callout never showed in a run; per-shot framing for the 1.05 m Zip is not built (his head is
  under the frame in 31% of the engine shot's frames, 99% of two others); 19 entries in voice/lines.json no longer
  match the code; nothing seen on a real phone or GPU.
- Characters, 11 Dec evening (nothing in the game or in git): Hy3D works through Desmic's VPN. Mira from three views
  (500k), a 36,000-triangle baked version (weld before reducing, or the face tears), and a 12,400-triangle quad
  version made end to end in HY 3D Studio (100 generations a day; its bone binding fails with server error 524).
  Zip from a new three-view sheet: right shape, first draft only. Desmic: "zip is our main character, so we need it
  to be high quality and needs special care". Files and a README in assets/third-party/hy3d (git-ignored). Open: the
  site's terms for use in a published game (not read); Mixamo sign-in for the skeleton.
- 12 Dec, early hours: P1-Z4 and P1-X landed (cloud main, out/ b-a1d1281f8af4; flow 408/0 at 393x760, 410/0 at
  844x390 --reading; check 18/18).
  - P1-Z4, Zip from sculpted parts behind `?zip=sculpt` (Desmic: "Keep bell as drawn"; "needs special care"). A
    1.5M-face sculpt from our three-view sheet (HY 3D Studio), split, then cut, reduced to 21.8k triangles and baked
    to one normal map in Blender on the PC (`public/characters/zip-sculpt-parts.glb`, 1.35 MB; scripts in
    `_scratch_review/hy3d/zip-parts`, not in git). The rig takes its shapes and form from the parts and keeps the
    rest (eyes, springs, forms, charms). Code-built Zip unchanged on screen (44 frames identical) and still the
    default. Old / code-built / sculpt: 84.7k / 11.6k / 24.3k triangles, 5 draws each. RTX 3060, High, follow view:
    6.9 ms both. Real-GPU look (`_scratch_review/gfx/zip-*-1280.png`): the sculpt washes out to white in sun and
    from behind, reads slighter (ring 3.9 cm against 8.6, no rim line), legs close and crossing in the idle, fins
    without a lit inside. Open with Desmic: which fin is folded (drawn: his right; bible: left), the ring's size.
  - P1-X, from blind run 50. Held sideways the words stand beside Zip (distance from him, median 458/404 -> 193 px;
    drawn height 40 -> 70 px; off screen 13.9/26.7% -> 2.8%; turn needed, max 66 -> 14 degrees; two before runs
    because the replay is noisy), with a small "Catch" on the word and the compact misfire callout. The goal arrow
    keeps its board until read or another is 4 m nearer; "Take two notes to the Gate" no longer flips with "Read
    the notes" (goal flips without a read 5 -> 1 in a scripted walk); "Turn toward the goal" follows the walkable
    way and never ends facing a drop within 3 m. The flight's star lines say condition and result. The title says
    "Pim & Gus's AI lab - training v15 in a simulated town"; their two lines over the loading glitch are cut (world
    up at 1.6 s instead of 5 s); a lab cut-in waits while a card is open.
    Weak / not verified: words beside Zip are drawn over the townsfolk behind him; arrow turns of 30 degrees or more
    on the isle barely moved (4/5 -> 3 at 844x390), because walking past a board before the 1.2 s read is the main
    cause and is kept; part 5 (a caught word's objective names its place; after "rise... um" say what to do) not
    started; nothing on a real phone.
  - People go through the game's own character route (shared skeleton, CC0 clips, face rig), not Mixamo: see
    docs/DECISIONS-20261210.md, 12 December.

- 12 Dec, morning: P1-Y landed (cloud main 4123dc5; build b-7147825087e1; check 18/18; flow 413/0 at 393x760,
  415/0 at 844x390 --reading; the +5 are new checks). From blind run 51, where the isle's note boards were the wall.
  - A board is read after 0.5 s in reach (was 1.2 s) or on any press; a push toward an unread board from within 3 m
    eases Zip to a stop facing it; the arrow follows the walkable way and never returns to a board walked away from.
  - Told in the world (Desmic, 12 Dec: nothing on screen that is not part of the game): each board has its own colour
    of light, a read board keeps a small steady light, and the Gate's arch carries one lamp per board (dim, lit, or
    pulsing while that note is carried). The floating "read" text is gone. No counter was added.
  - A plain scripted player: boards read 3 in 40 actions -> all 6 in 26 (844x390), 3/40 -> 6/23 (393x760); pushes
    stuck at the spring 19 -> 0. Run 51 replayed: boards read 4 -> 6, arrow back at a passed unread board 3 -> 0.
  - Run 51's "left and right swapped" was the view swinging 177 degrees back to a passed board, not the stick.
  - The Warden's scene: three optional acts on the existing button (hold the shield, reach for Mira, call Mira), the
    quiet pause 1.6 -> 1.0 s. Longest stretch with nothing to do 33.0 -> 7.3 s for a player who does nothing, 34.4 ->
    11.2 s for one who presses; scene length 50.5 -> 48.6 s and 42.7 -> 39.4 s. Still mostly watched.
  - The first minute's text, measured only (`tools/firstminute.mjs`): 18.8 s (844) and 20.5 s (393) with more than
    one thing to read, at most 3 at once, never two speakers. Worst stretch 12-30 s. Input for the interface task.
  - Weak: an unread board behind the view is shown only when it is the arrow's own board (about 40% of positions at
    844 and 53% at 393 miss one); the Gate's lamps are in view in 10 of 26 actions. Both go to the in-world interface
    task (direction shown by the world; carried notes shown on Zip). Not verified: real GPU, a phone, a thumb, a
    blind tester.
- 12 Dec, morning: direction from Desmic recorded in docs/DECISIONS-20261210.md and docs/WORLD-BIBLE.md (joystick
  first, phone held sideways, nothing on screen that is not part of the world, longer rabbit ears that act, Zip as
  one form of a nanobot body whose abilities return over time). New: docs/IN-WORLD-INTERFACE.md (rules and order for
  the interface rework; task P1-H1 is building three treatments of speech for Desmic to choose from) and
  docs/LIVE-SPEECH-ENGINE-FEASIBILITY.md (live lines and speech: on the device, through OpenRouter, and models that
  score a finished clip). An open speech model (Qwen3-TTS) is installed on the PC in assets/third-party/tts for a
  listening test; no clips yet (Windows ran out of commit headroom; a page file on E: is being added).

- 12 Dec, late morning: P1-Z5 landed on top of P1-Y (cloud main; merged build b-3c49d8940e09; check 18/18; flow
  413/0 at 393x760 and 415/0 at 844x390 --reading; the sculpt switch was flow-tested on the worker's own build only,
  408/0).
  - Ears, both Zips (Desmic: "a bit longer, more like rabbit ear and expressive"): one table `ZIP_EAR` (0.24 m for a
    0.30 m head, a leaf with a rounded tip, teal-lit inside, 17 degrees out and 5 back at rest, a bend at 0.55 through
    two new bones EarL2/EarR2 added at the end of the list). `ZIP_EARS` gives each feeling's pose; the nearer ear
    turns to whoever he looks at; one ear flicks outward every 2.5-8.5 s. Tip movement at the follow view, 844x390:
    sad 23.7 px, afraid 22.5, worried 17.0, determined 10.2, curious 6.8; warm, proud and thinking only 1.7-2.7.
    A sheet of 0.18 / 0.24 / 0.30 m is with Desmic to choose.
  - The sculpted Zip (`?zip=sculpt`): the loader keeps every piece of a part; a warm pearl instead of the pale flat
    white (share of his pixels at luminance 230 or more, follow view at 393x760: 9.77% -> 0.90%; software GL cannot
    show real blow-out, so this is a stand-in); a teal line round the bell's lip, thicker neck and arm joins; feet
    kept from crossing (smallest gap walking 0.013 -> 0.031 m); the chest light now flares on a pulse and with his
    voice on both Zips. On the Low tier the code-built Zip stands in for the sculpt.
  - Still wrong on the sculpt: its ears are the generated ones (the sculpted fins stretched read as blades); a stub
    on the head part reads as a small third ear; both need a re-cut in Blender on the PC. The stance is narrow and
    the knit is under a pixel at play distance. Not verified: real-GPU colour, glow and frame time.
  - Found on the way: the hero-fill skip on Zip's materials never worked (the Lambert conversion drops userData).
    Left as it is; a fix in main.ts would change every Zip.
- Blind run 52 (explorer, 844x390, P1-Y's build): 7/10, would keep playing; stated the idea exactly ("the engine
  just says whatever it's read most after those words"); stopped in the first flight, so the isle's note boards are
  still unseen by a tester. The Warden's new acts did not land ("I keep hitting hold the shield and nothing changes").
  P1-Y2 is on it: acts that show what the thumb did, a sign that the first word was caught, the camera at the floor
  at the bell garden, presses refused after a cast.
- P1-H1 landed behind a switch, off by default (merged build b-eb41cc747b10; check 18/18; flow 413/0 at 393x760
  and 415/0 at 844x390 --reading with the switch off; not flow-tested with it on): three treatments of in-world speech behind `?hud=world&say=a|b|c`
  with Zip's thought as the goal, words that offer themselves, a fading joystick. Things to read at once 3 -> 1;
  screen covered at 844x390 13.3-14.4% now, 10.7-13.4% for A (said in light), 16.3-17.5% for B (paint), 15.7-20.4%
  for C (strung). The sheets are with Desmic to choose; the worker and I would choose A.

- 12 Dec, midday: P1-Y2 landed, from blind run 52 (cloud main 9d5da4f; merged build b-b774302b7632 with P1-H1 in it;
  check 18/18). Measured as pixels changed 0.2 s after a press, less the same 0.2 s without one.
  - The Warden's scene: "Hold the shield" became a tap, "Push back": Zip shoves into the dome, it swells and flares,
    a wave of its light breaks out, sparks, a zap and a chime. Shown by a press +1.7 -> +16.1 to +22.4 points at
    844x390 and +0.2 -> +35.1 to +36.6 at 393x760. "Reach for Mira" gained a lunge and a stream of motes but still
    reads weakly (+4.8 to +7.2 at 844): Zip is off screen in that shot. The longest stretch with nothing to do is
    unchanged (about 7 s idle, 10 s for a player who presses).
  - The first word caught flies larger into Zip's chest with a flash, motes and a chime (plain to the eye; the pixel
    measure moves little at 844 because the glow falls inside blanked-out interface boxes).
  - Run 52's "bare bed" was the play server's screenshot taken 0.6 s into the say; the next frame shows the flowers.
    The bed is in frame for the whole bloom at 844 and for 15 of 60 samples at 393 (the view returns behind Zip).
  - The camera at the floor: with a wall behind Zip in the outlook's court the lens was pulled in and looked 56-58
    degrees down. `FOLLOW_VIEW.downMax` 0.6 rad: worst view 57.9 -> 34.4 degrees, views over 40 degrees 2 -> 0 of
    138. A new flow check poses 96 views round the court.
  - Presses during a cast's read-out are kept and carried out when the engine is ready (a gold ring on the button):
    presses that did nothing 6 of 6 -> 0 of 6.
  - The goal arrow's two large turns in run 52 were turns to the goal itself after she had wandered off; no change.
  - Not verified: a real GPU, a phone, sound timing, a blind tester.

- 12 Dec, evening: P1-Y3 landed, from blind runs 51-53 where getting about was the main complaint (cloud main
  397b17e; build b-8ffd59b80c6a; check 18/18; flow 418/0 at 393x760 and 420/0 at 844x390 --reading; four new checks).
  - Found first: none of the large unasked turns in runs 52 and 53 came from the follow camera or a new goal's
    glance. They were directed shots, the view returning after a shot, and presses of "Turn toward the goal" after
    she had overshot: the arrow's walk help eased for 0.8 s near the goal and then let the same push run on past it.
  - The arrow's walk help now stops at any goal and holds while the same push is held (`STEER_ARRIVE`; `GATE_STOP` at
    the Gate's stone). A plain player making 5 s pushes: before, never reached the Gate in 60 actions at either size;
    after, 2 actions from holding two notes, all 6 boards read in 20 actions at 844x390.
  - "Turn toward the goal" faces the next step of the walkable way, not the goal through a hedge. The slow follow
    only follows a push within 30 degrees of the view's forward (was 57).
  - The way is shown in the world: gold motes lifting along the walkable path from Zip's feet (`kit/way-motes.ts`, one
    draw; full when standing still 0.8 s and for 5 s after a new goal or an arrow press, faint while walking to the
    goal). Share of grid views with the way's first 3 m on screen: isle 0.87 -> 1.00 at 844 and 0.30 -> 1.00 at 393;
    town court 0.78 -> 0.97 and 0.22 -> 0.77. `?trail=0` brings back the old letter thread.
  - The relay's goal clears the moment Mira answers (it stayed up to 12 s).
  - Weak: in the court the motes are faint and at 393 Zip hides those at the bottom edge; a press of the arrow still
    swings the view a long way when the goal is behind her (asked for, but large); Zip faces the lens in about 5% of
    replayed pushes. Not verified: a real GPU, a phone, a blind tester; the run 53 replay at 393x760 stalls.
- 12 Dec, evening: on the PC, a 16 GB page file on E: (C: stays system managed) so the open speech model loads with
  other programs open; a listening test of Qwen3-TTS against today's Gemini clips is with Desmic; 21 more lines acted
  with Gemini (135 of 210 voiced). docs/DUEL-OF-WORDS.md holds the boss-fight design with Desmic's verdict after two
  prototypes.
- 12 Dec, night: the sculpted Zip is the default and the Gate speaks again (cloud main 341cb2f; build
  b-c2dfb57b50fd; check 18/18; flow 418/0 at 393x760 and 420/0 at 844x390 --reading, both drawing the sculpt).
  - Zip: the sculpted head carried what was left of the source's own fins: a hollow triangular frame on his right
    (the "third ear") and an open socket on his left that read as a hole in his head. Both are cut away and the
    shell closed over them on its own curve, outer and inner wall (tools/zip-sculpt-head-fix.py; head 3622 -> 3206
    triangles; the other ten parts and the normal map byte-identical). The parts' JSON now gives the head's true
    box: it had been stretched 3 cm upward and 4 cm back by the fin, and the generated ears were placed on that
    stretched box, so their roots floated; they now sit on the head. Looked at in the game from eight sides, before
    and after (software renderer). `?zip=code` gives the code-built Zip; Low keeps it.
  - Voices: a cast member can name its engine. Pim (12 lines), Gus (11), one townsperson (folk2, 10) and the Gate
    (41) are acted by the open voice-design model on Desmic's card from a written description of each voice; such
    lines are no longer sent to the hosted voice, and tools/voice-open.mjs lists them as a job for the card.
    184 of 203 lines voiced (was 135 of 210 on paper, 118 of 203 in fact).
  - Found: public/voice/lines.json had not been listed again since the Gate's lines were shortened (P1-Y, this
    morning). A clip belongs to the exact words of its line, so 16 Gate clips and one of Zip's matched nothing and
    the Gate spoke on 6 of 41 lines. Rewording a voiced line silently unvoices it; nothing checks for that yet.
  - The hosted tool no longer falls back to the request shape in which Gemini 3.8 could speak a direction aloud.
  - Waiting on Desmic: P1-Y4 (the stuck Zip, turn labels, Catch) is finished on its branch with two of its own new
    tests failing for where they stand Zip, not for what the game does; its worker's guard refused the edits, so
    the answer is his. Not merged, not on the PC.
  - Not verified: the open-model clips by ear (nobody has heard them; three of Gus's are very fast), the hosted
    Gate against the new one by ear, a phone, a blind tester. Looked at on the RTX 3060 in the town's daylight
    (five views, build b-c2dfb57b50fd on the PC): the shell keeps its shading, the head is clean; dusk not looked at. 19 hosted lines
    are still silent (Zip 5, Gardener 6, Neighbour 3, Oriel 2, Tavi 3). 68 old clips in public/voice match no line.
- 12 Dec, late night: P1-H2 merged behind its switch: with `?hud=world` everything on screen in the first five
  minutes is paint (cloud main 76a2a4e; build b-e782c54ba563; check 18/18; flow with the switch off 418/0 at 393x760
  and 420/0 at 844x390 --reading; with it on 418/0 and 420/0).
  - With the switch on: speech and thoughts are strokes of paint with brush lettering, placed once and held still;
    choices are painted strokes with the real buttons laid unseen over them; the one action is painted where its
    button stands; toasts become Zip's thought or are cut; a sign's text is lettered at the sign; the beat's stars are
    bells lettered by Zip; two lamps by the skiff count its words; a tap on Zip turns him toward the way and shows the
    motes (the goal arrow's button is gone); the walking hint is a ghost thumb on the stick.
  - Measured at 844x390, today's interface -> paint: things to read at once 2-4 -> 1 in all six moments; screen
    covered 5.9-14.6% -> 3.2-13.0%; in the first minute, time with more than one thing to read 20.0 s -> 5.0 s.
  - Still the old interface with the switch on: the engine tray and Zip's ring, the relay, Loom and Chime consoles,
    the journal, the menus (stage three); the loud callouts ("NEW MISFIRE!", ranks); the film's Skip button; the
    small "shield" tag in the attack; the satchel bar on the isle. The optional star goals are not shown at all.
  - Weak: a line avoids only its speaker's face, so the townsperson's line at the skiff crosses two bystanders'
    faces; a line can jump once just after it arrives; one letter top at the stroke's edge measures contrast 1.76
    (the rest of that line 10-12); painted choices carry no number hints for keyboard players.
  - One flow step failed once in two runs on this build with the switch on (Chime: "cold, his rule locked first"),
    with two flow tests and a worker's test sharing two cores; it passed in the worker's four runs and in the rerun.
    Treated as a timing flake, not looked into.
  - Not verified: a real GPU, a phone, touch on glass, a blind tester. The switch stays off by default.
- 13 Dec, small hours: blind run 55 (commuter, paint switched on, build without P1-Y4) was pinned past the outlook
  rail at the same place as run 54 and put the phone down: 6/10. So P1-Y4 is merged now, with its rail test failing
  as written (cloud main f832df8; build b-b537a7b17fb2; check 18/18; flow 423 passed, 1 failed at 393x760 and 425
  passed, 1 failed at 844x390 --reading, the same with the paint switch on).
  - What P1-Y4 changes: both lunges in the Warden's scene stop at the last walkable point ("Reach for Mira" had
    carried Zip past the rail onto ground he cannot walk on), a push from unwalkable ground walks him to the nearest
    walkable spot, and two stacked stops at the Gate no longer hold a fresh push. The arrow's turn and the pause
    menu's recenter are counted as themselves (run 54's "glance" turns were all arrow presses or the menu). The word
    on offer keeps the Catch button for 0.6 s against a rival; her wrong pick was not reproduced, so that fix is
    unproven.
  - The one failure is the task's own new test: Zip stood at the rail, pushed four ways for a second, must move 0.5 m
    each way; three ways he moves 1.4-3.7 m, into the rail 0.25-0.38 m, because the rail is a wall. The worker's
    guard refused to let it edit the test and Claude did not approve the edit; Desmic has the question. Its second
    new test (the view turns at most 30 degrees in the spark beat) failed once for the worker at 393x760, when the
    push walked Zip into a loose spark and the catch film turned the view; it passed in all four runs here.
  - Earlier in the night Claude had told Desmic the fix would stay off his PC until he answered. Run 55 changed
    that: the fault stops a play-through, and the open question is about a test, not about the fix.
  - From run 55, next: after Mira is taken the player is not told what "get your voice back" asks for, and the
    motes "kept pointing in different directions"; with the paint switch on, the goal is on screen only as Zip's
    passing thought; painted lines write on slowly enough that "I only caught half a line before it moved on".
  - Blind run 56 (explorer, paint on, this build): not pinned, reached the skiff rising by the player's own engine,
    7/10, would keep playing. Again "the dialogue ribbons go by fast and I missed a few lines"; "the camera fought
    me"; a dead end at the railing looking for the bell garden. Two runs with the switch on: 6 (pinned) and 7.

### 10 December 2026: full review, Phase 0, the world bible, first concept images (PC main 977da37)

- Lost on 30 Nov: the weekly Opus limit stopped the workers, then the cloud machine was replaced. Tasks V (one voice at
  a time) and S (the v14 story pass) are gone and will be rebuilt in Phase 1. Camera follow-up K5b and task W (year
  4000, slice 1) were recovered from a tarball on the PC and are committed (eb72012).
- Full review by seven reviewers (`docs/review-20261210/`, doc "Bellweather - full review, 10 Dec 2026"): world and art
  4.5, gameplay 4, learning 6, story 4 as built, performance 5, code 6 (generator base 4), plus the asset tools. Plan:
  Phase 0 (make the problems visible, bank cheap wins), Phase 1 (the world, the cast, the story, feel), Phase 2 (reuse).
- A false alarm, corrected: the isles do not run at 14-17 fps on the RTX. With the card free they hold 144. Timing
  protocol: one fresh browser per measurement, `nvidia-smi` first, wait for the area to load.
- Desmic's direction (10 Dec): adult, Arcane-like quality with our own twist; "world feels like art"; immersion first;
  "no rules here only guidelines which keeps on evolving". He agreed the world bible's twist and decisions ("in right
  direction, go ahead"), and image-model paint in shipped textures with provenance recorded.
- World bible (`docs/WORLD-BIBLE.md`, rule sheet `docs/skills/bellweather-look.md`, 20 prompts in
  `authoring/concepts/prompts-v2.json`). The twist: matter is held up by being said; what nobody says frays; common
  words make plain things, rare words one-of-a-kind ones; the Warden's matter is the Blank. Texture method: paint over
  a rendered frame, project it into the model's own UVs, divide by baked light, brush-stroke shell on leads and
  landmarks (after Joan Pous's Paintcaster; described, not tested here).
- Phase 0 landed: P0-D (the bible, a375c47, c708d45, 977da37) and P0-B (dd77201): `tools/teachcheck.mjs` switches each
  stop's claimed idea off, runs four players who never reason, and checks no right answer is forced. Today 21 of 67
  tests fail, each a dated entry (`docs/TEACHCHECK-BASELINE-20261210.md`); only the Chime lock passes everything.
  Forced or untouched-default answers are no longer logged as evidence; every hint marks help. The bard's first-try
  star now needs the dial turned.
- Checks on cloud main after P0-B (build b-cd0faf3575de): tsc clean, kittest 207/0, laddercheck 0, teachcheck exits 0
  (exactly the known gaps), flowcheck 361 passed, 0 failed at the default size. At 844x390 with --reading the baseline
  before these merges was 355/6 (callouts dropped for lack of space, first floating word, idle prompt).
- Phase 0 still running in the cloud, not merged: P0-A (measuring tools tell the truth: the check gate, the post chain
  built 2880 wide with adaptive=0, isle bench views, dropped-callout reasons, speedrun and flightprobe repairs) and
  P0-C (words and plates: the Warden's lines, about 25 Zip cuts, the ending thought, rank names, misleading cards, the
  stale plate, straw hats, the dark box behind floating words).
- First concept images (Nano Banana 3 in the Gemini app, 5 images): the bible's first wording gave a toy robot and a
  Victorian storybook town. Rewording to say what year 4000 is made of, and "no line art", gave a painted joint-free
  Zip (still reads as a rabbit) and the first court image that reads as our world. Lesson in
  `authoring/concepts/README.md`; screenshots in `_scratch_review/gfx/`.
- Tools: Gemini and Hy3D (hy3d.tencent.ai, 5 free a day, model 3DGeneration-V3.1) are signed in on Desmic's Chrome.
  Hy3D rejects the 1024 px PNG ("Detection failed") and takes a 768 px JPEG. First model requested: the Baker's stall.
- PC: C: has about 2 GB free, so the PC shell does not start (needs up to 17 GB); ports go through Blender's Python.
  `out/` on the PC is still the camera build of 29 Nov (b-de01242b307d).
- Evening, 10 Dec (Fable, then Opus as main from 22:08): P0-C landed (84e3609: the Warden rewritten, 24 Zip filler
  lines cut, AI rank names, landscape callouts; Warden re-voiced 12 of 14 lines, 1486506) and P0-A landed (51c0456: one
  check gate, 18 of 18 pass; the finishing chain no longer built at the pixel ratio squared, render targets at 844x390
  265 -> 199 MB; isle views in the bench; callouts say why they did not show; speedrun 43/0 and flightprobe 7/0
  repaired; the callout queue no longer drops a callout the instant it is queued). Merged build b-4aacaae8fe8b, in the
  PC's out/: flow test 361/0 at the default size, 360/1 at 844x390 (the first floating word beside Zip's head, older).
- Decisions for Phase 1 (supervisor, delegated): `docs/review-20261210/` review doc "Decided on the evening of 10 Dec"
  and the brief folder's DECISIONS file: wrong costs something small; the knots rebuilt around provenance (read, not
  obeyed; the Warden floods the ring, the many-shot shape); telling the lab costs Zip (the anomaly flag, three means
  archived); Zip voiced for about 15 lines; depth is behavioural plus one honest "a net, not a table" line; the lab's
  eval as the game's test (later); puzzles move into the world after the stops teach; no jump and glide yet.
- Phase 1 running in the cloud, not merged: P1-T (the texture method proved on the Baker's stall, with a stand-in
  painter), P1-L (the stops teach: calls without size hints, three plausible words at each twist, knots rebuilt,
  checks extended), P1-S (the v14 story rebuilt with review D's amendments).
- Night of 10 Dec (Opus main): P1-T landed (9e439ff: the texture method on the Baker's stall; tools/assets/
  build_stall.py, paintproject.py, propview/; relight works, panel strips unpainted). A real paint-over test followed
  (ddaf612): four ChatGPT paint-overs of the stall's renders kept their geometry (silhouette IoU 0.93-0.94; one
  registered to 0.90), survived projection and relit; the rose stone drifts warm (fix running as P1-T part 6). P1-S
  landed (28c6c39: the v14 story pass rebuilt; flow test 364/0 at the default size, 363/1 at 844x390, the older
  first-floating-word failure). The jar's voice carries no name. 12 Warden lines and 9 townsfolk lines voiced; 87 lines
  wait for tomorrow's quota (flash TTS and Lite each 10 a day on the free tier, reset about 13:30 IST). Concept sheets
  in authoring/concepts/out/ (Zip vane options, Mira, Warden, the year-4000 kit). PC out/ is b-f209da1857a9.
- Running: P1-L (stops), P1-V (one voice at a time), P1-T part 6 (texture fixes). Next: P1-K (the year-4000 kit, the
  town court; brief written), after P1-T part 6.
- Paintcaster (Joan Pous, v7.0, free) is in the git-ignored `assets/third-party/paintcaster/`; read as text, no network
  or shell calls; loaded in Blender for one session only. Hy3D generated the stall but its viewer and download never
  loaded in Desmic's Chrome (the site's own gallery images fail too). ChatGPT's Plus renewal failed (payment screen;
  not touched). Gemini image generation refused twice late on 10 Dec.
- Open: Zip's exact look (Desmic picks a sheet); Paintcaster downloaded; spending ceiling;
  the deeper teal of task W not checked on the RTX; the town and skiff-court timings to repeat with the card free;
  Pixels2Play as a real-time feel tester; NeDO's licence before any use.

### 29 November 2026: the stops get real choices; Vision 2.1; the v14 story (1766b1b, 965c156, 847f7bd)

- Landed and committed (nothing pushed): task U (the Loom reads 261 -> 93 words, confirm taps 28 -> 2, lines advance
  by themselves), task R (the Loom and the Chime run on Zip's ring; each stop has a Warden knot; guessing opens the ring
  puzzles 0-1.7% of the time, was 17-27%; decoys unsigned), task J2 (Misfires journal of 25 cards, goal stars with
  reasons, C to SSS ranks, ten rare words), task K4 (people fade off the lens; share of Zip hidden by a person
  0.60 -> 0.16), camera K3 (gate lens min 0.30 -> 2.6 m).
- Checks on main (cloud 88f2f1a, PC out b-f1fbbe071252): tsc clean, check at baseline (4), kittest 0, laddercheck 0,
  flowcheck 361/0; the new stops 115/0 on the RTX at High.
- Critics (blind, Game of the Year jury persona): runs 1-2 gave 6/10, run 3 on this build 6.5/10: "The core teaching
  mechanics are 9-level ideas; the game holding them is a 5." Still open after run 3: camera and navigation, the shield
  input thrown away, too much text at once, the engine guess under-explained, the relay "gotcha", slight flights.
- Vision 2.1 (`docs/VISION-2.1.md`): which of Desmic's bars are met, the year-4000 world (warm festival, visible
  technology), the Warden as v14, Zip's swarm craft, the character pipeline, polish vs overhaul, the award targets
  and eight lessons. The story's beats and lines: `docs/STORY-V14-SCRIPT.md`.
- Asset rule (Desmic, 29 Nov): any licence that allows a shipped commercial game (Mixamo, CC-BY, bought packs, AI
  tools). The CC0-only line was an agent's default from 2 Oct. Raw Mixamo files stay in the ignored
  `/assets/third-party/`.
- Decided (delegated by Desmic): no Stop 4 until the first 20 minutes score 8+ with the critic and pass Desmic's hands.
- Camera K5 landed (e2ac1d0, out b-de01242b307d): view swing while only pushing, town 14.9 -> 3.0 deg/s mean and
  144 -> 27 max, flips 1 -> 0; "Turn toward the goal" turns the view and Zip; taps walk to what they hit; rise/sink
  picks the word Zip faces (touch 6/12 -> 12/12). A/B: `steady=0`, `shotclear=0`, `aim5=0`. Flowcheck 361/0; RTX High
  walks 103-134 fps. Feel not verified (Desmic's hands). Follow-up K5b running: a directed shot must show its subject
  (a post can hide Zip in the attack's last shot); the keyboard walker's stuck wall in town.
- Running in the cloud, not merged: V (one voice at a time: a speech queue, goals out of the world, the engine guess as a
  clear action, an honest relay set-up), S (the v14 story pass: the shield holds and Mira chooses to go, four clues,
  four lab cut-ins, the ending "I was courier fourteen"), W (year 4000, slice 1: made things compile, lumen lanterns,
  signal bells, live signs; `era=0` gives the old look).
- Blocked: the concept pass. `tools/assets/concept.py` (reads the key from `.env`, never prints it) works, but every Gemini
  image model returns 429 (quota) on the free key. Needs billing on the key or another image tool.
- Open: the Chime lock's light blooms hot on the RTX and the stars banner is hard to read over it; the ending close-up
  runs 47 fps; phones not measured since October; strollers have no collision; 26 lines plus the story pass's new
  lines wait for the TTS quota; the hosted artifact is not republished (only on request).

### 27-28 November 2026, night: camera, opening payoffs, the fan flights, Medium (f27dbc8, 8fd7d1f, 2f6dbff)

- Camera (K2): Zip framed a third across; slides off posts and people; small props roll him round.
- Opening (O2): each Say pays off within 0.2 s at its place; spots marked; thoughts out of the middle; morning
  hold 12 -> 8 s. Mira's "Skiff, fly to..." line waits for the voice quota.
- Flights (B2): the skiff flies the engine's fan as gates (likely gold and wide, odd violet and narrow); 5
  choices a flight (was 0); fair drones; "Fly the sky again" after Stop 3 with a warmth fork. Follow-up B2b running:
  gate labels washed out on the RTX; skiff at the right edge in the hops at 16:9.
- Medium (M2): High's grade and glow in one finish pass, FXAA, shafts off (2.3 ms on the Intel); the cloud sea
  skips hidden pixels (RTX High looking-back 14.9 -> 12.7 ms).
- Camera (K3, merged in the cloud, flow test running): low props looked over, arches ducked under; at the gate and
  court the lens stays 2.6-6 m back (was down to 0.3 m). Seen on the RTX: a townsperson at the skiff court can
  fill the lens; task K4 is on it.
- Running: K4 (people fade off the lens, idle spots off the routes), U (Loom reads half as much, the skiff engine
  never waits on an optional word, fewer confirm taps), B2b. Tools: harness VL_GPU=1 runs any probe on the RTX.
- Flow test on main with O2, B2, M2: 268/0. Nothing pushed.

### 27 November 2026, evening: the ending and Mira's marks land (53e9221)

- The demo now ends in a scene: the last lantern's light streams to a window in the Warden's tower, Mira's faint
  "keep talking", the Warden turns, "To be continued", and control returns by itself at ~20 s. No card.
- Mira's lanterns lie on each isle's path; her line plays within 1.3 m and Zip answers in a thought.
- Voice: 107 of 132 lines (new Mira, Tavi, Oriel lines and the Kid's "Shield!"). 25 townsfolk lines wait for
  the Flash-Lite TTS daily quota (10 a day): run `node tools/voice.mjs` on the PC, then `--encode` where ffmpeg is.
- Place label clear of the brand plate and goal line; cutscenes hide the brand plate.
- Checks: flowcheck 232/0 on main with F. RTX High: the ending reads; 77-86 fps, but 47 fps at the Warden's
  turn close-up (window lattice plus motes): look at it in Wave 2.
- Still building: O2 (opening), K2 (camera), B2 (flying the fan). Nothing pushed.

### 27 November 2026, afternoon: perf lands (c1a5133)

- High on the RTX at 1280x720, DPR 1.5: 48 -> 72 fps. arch-reveal 19.76 -> 12.95 ms, word-road 19.28 -> 12.26 ms.
  Render targets 87 -> 23.7 MB. AO is 16 samples at half resolution from DPR 1.5 (`aohalf=`, `aosamples=`); paint and
  grade run in one late pass; no MSAA after the first pass; townsfolk and leaves culled off screen; frame cap and
  resolution slider in settings; bench gains census, load and soak.
- Remaining High costs: cloud sea 2.6-3.0 ms, paint strokes 1.5-2.5 ms, light shafts 1.8 ms (Wave 2).
- Checks on the merged build b-c74d3cfeb833: tsc clean, check at baseline (4), kittest 0, flowcheck 209/0.
- Not verified: the phones (F15, S24) and the Intel UHD after the change; Medium is still the old Medium.
- Still building: O2, K2, F (Mira's marks, the ending beat), B2 (flying the fan). Nothing pushed.

### 27 November 2026, later: Wave 1 lands (opening, look, calls); runs 46-47

- Merged and committed: the opening (ab56cd9; the rule first, catch then say at its place, the shield hold, the
  Warden's face, the bell bot), the look (47b241b; Neutral tone mapping, warm glow, low sun, soft shadows, height
  band, light pools, Zip's fill; `&look=0` gives the old look) and the readable calls (47b241b; the town's sayings,
  threads, the Loom's spools). Flowcheck 208/0 on b-6107a2c138c6. The RTX A/B of the look is in
  `_scratch_review/gfx/ab-look2`.
- Voice: 23 new clips (ef12dc5). 83 of 128 lines are voiced; the Gemini TTS daily quota stopped the run. Re-run
  `node tools/voice.mjs` on the PC tomorrow (Windows node, network), then `--encode` in the PC's Linux shell
  (ffmpeg), then copy the clips to out/voice and run `node tools/lib/voice-pack.mjs out/voice`.
- Voice clips load from one `voice/clips.json` (4428e05), because IDM grabbed every .mp3.
- PC tools: `play-rtx.bat` (the game on the RTX at localhost:8137); `tools/diag/` (screen burst and watch, GPU and
  driver report, instances).
- Blind runs: 46 (7/10; the rule lands unprompted; the bloom payoff was late; no marker for the outlook wind) and 47
  (7/10; the Loom count derived for the first time; "Bellweather because it read that most"; flight "basically a
  cutscene"; drones unfair on short flights; the Loom texty).
- Perf finding on the RTX: N8AO's transparency passes were not the cost. AO at full resolution (9.3 ms) with 64
  samples (7.1 ms) is. Task P is choosing the cheapest High AO that looks the same.
- In progress: P (AO and perf), O2 (opening payoffs, markers, thoughts out of centre), K2 (camera over the shoulder,
  no bumping), F (Mira's marks and the ending).

### 27 November 2026 — Vision 2.0: everything looked at again, Wave 1 building (Opus main, Opus/Sonnet auditors)

- Published (27 Nov, 07:16 IST, Desmic asked): claude.ai artifact "Bellweather Painted Study", version 141 (v140 was the first half of the same upload), build b-471d73bb0f3b = main at 30081dd plus docs, https://claude.ai/artifact/5767FASV8YrmnZSSh1Ug5y. Wave 1 is not in it. The hosted shell now starts with <!DOCTYPE html> and a UTF-8 meta (the artifact server refuses a page without the doctype; standards mode checked on the Intel GPU: title, start, the opening, 0 errors).

- Desmic (27 Nov, 06:04 IST): improve everything built so far (graphics, atmosphere, optimisations, mechanics,
  learning progression, beauty and awe, story, the opening), look at all of it first; don't compromise the best for
  phones, tone things down for phones instead; a Vision 2.0 doc with all his feedback and tastes; a research agent at
  the frontier. Answers: research daily, ping only if notable; build straight after the audit; up to 4 Opus at once;
  the vision as a repo doc plus a doc he can comment on.
- `docs/VISION-2.0.md` (commentable copy: https://claude.ai/artifact/WENVnCaSYn2Tb8xnfvAXqp) and the five audits in
  `docs/audit-20261127/` (story, mechanics, perf, graphics, feedback). Read the vision before planning work.
- New measurement: RTX 3060 High at pixel ratio 1.5 (1280x720 @2) runs at 48 fps, not 144: arch-reveal GPU 19.8 ms,
  contact AO 10.6 ms of it (N8AO's transparency passes draw the scene three times); word-road 19.3 ms (AO 9.3, cloud
  sea 3.8, paint 3.1). 14 RTX High shots of the bench views and the opening: `_scratch_review/gfx/rtx-audit/`.
- Frontier research: scheduled task "Frontier brief", daily 05:45 IST, writes `claude/frontier/YYYY-MM-DD.md` in the
  claude.ai project, push only when something is worth acting on.
- Wave 1 (four Opus workers, each in its own git worktree of the cloud copy): O the opening (rule first, words said at
  their place, shield hold, the Warden's face, the bell bot, jokes in order); C readable calls (the corpus as town
  sayings, threads) and the Loom's vocabulary; P perf (N8AO, MSAA, culling, bench load/soak/census, frame cap and
  resolution slider); G light and air (AgX, bloom, low sun, soft shadows, height fog, far smear, behind `look=1`).

### 22–26 November 2026 — the Peal line kept, the camera out of walls, the way drawn into the world (Opus main, Opus workers)

- Built and committed (not pushed, not published; hosted artifact still v139): Zip's Peal line can no longer be
  dropped by the thought queue (2976d8d); stop 6, the Truth Lantern, designed (3eec81a,
  `docs/STOP6-TRUTH-LANTERN-DESIGN-20261122.md`); task L, the camera kept out of walls and off Zip's head and Mira's
  capture a shot you can see (grab shot 1.6 → 3.4 s, Mira covered 43–49% → 0%) (56df620); task M, the way drawn into
  the world: a thread of drifting letters from Zip toward the goal along the walkable path (1408875, then the second
  version in the commit after it).
- The way thread (`src/kit/way-thread.ts`, data per tier 12/10/8 letters): judged in motion at 844x390 and 393x760.
  The first version sat on the way itself, straight ahead behind Zip and the bubbles over his head; now it runs
  0.55 m to the right of the way, each letter on a soft dark disc, further letters larger, in one draw. Hidden in
  cutscenes, cards, the engine view, flight and pause. `thread=0` turns it off.
- Run 41's "Turn toward the goal pointed me at an edge" was the play server, not the game: software rendering ran
  the game ~8x slower than a phone and the screenshot caught the 0.75 s turn a third of the way round. The play
  server now waits for `__vlCamBusy()`; wayprobe has the run's spot ('approach', 18/18 taps centred).
- arrowwalk runs in capture mode (real-time runs of one build gave 4/5 then 2/5). With the thread on and off the
  numbers are identical; it reaches Mira from 3 of 5 spots (4 s pushes overshoot her): open.
- Checks on b-ab6595ed673d: flow touch title..isle 86/0; wayprobe 16/1 before and after M (the fail, Zip dithered at
  one court view, is older); npm check at its baseline; tsc; kittest 0; shadersafe; tapsafe.
- Testing (26 Nov evening, Desmic: "improve the testing bot and process… also debugging tools"): measured first.
  The cloud renderer draws one frame in ~0.8 s, and drawing every frame made each page question wait ~1.3 s and the
  clock run ~1/15 of real time. `draw=lazy` (draw only for a screenshot): flowcheck title..isle 32 min → 131 s, the
  full flow 7 min 175/0 (it found the n-gram and utterance labs frozen on load since task L: fixed). The play server
  now runs in real time with `meanwhile` and a state per look; `tools/triage.mjs` and `tools/jump.mjs [--replay 1]`
  open any reported moment again (a test run's step 6 replayed exactly).
- Real GPUs, 26 Nov evening (fresh test browsers, build b-7d80292efe2d): RTX 3060 High 142.9–144.9 fps in every
  view, 0 blank frames of 992 turning over the sea, 0 bad pixels, the way thread showing. Intel UHD Medium: the cloud
  sea's refine sat inside the unrolled march loop (one more refine step cost 1.5 ms); moved out, the sea costs 3.0 ms
  instead of 7.3 (looking-back), and the frame test's mean went 39.4 → 49.2 fps (9 of 11 views at the 48 fps step,
  were 36). Same look on every tier; dark specks on the far sea fixed. A lighter shader stays as `?sealite=1`.
- Also 26 Nov: the morning's button offers only the words the goal names (runs 39-41's "kite" while the goal said
  "shield"; 059eaad, with a flow check that fails on the build before). The "pick one of 4 buttons" complaint (runs 29,
  41) is the call-before-it-happens asked as a list; the plan to make each call on the machine itself is in
  `docs/CHOICE-PANELS-20261126.md`, to start if run 42 makes it a third run.
- Blind run 42 (26 Nov night, commuter, the first on the new play server): title to Blossom Isle, put down at the skiff
  to Loom Isle ("would pick this up again"). It stated the ring, the loop, "this is about how AI works" and "the gate
  believes any note you hand it" unprompted. No interview (the tester could not be reached after DONE; the play server
  now asks its questions the moment the phone is put down). From it: a missed morning word comes round slower
  (0e1c0c7); the flight's rings are no longer a star (they are the sentence, read by flying it). No "pick one of 4"
  complaint: the choice-panel plan waits.
- Blind run 43 (27 Nov, student): the whole demo, 7/10, would keep playing; the engine described in its own words
  (next word by chance, cold/warm/hot, words read in pieces) and the gate "just does what its notes say". The loom's
  leftover pieces now read as left over. Repeated complaints, next: the flight (runs 42, 43: "on rails", "over in
  two seconds… spotted by drones and never saw one") and the praise banners and popups (runs 41, 43).
- Done after run 43 (27 Nov): the drones' lights swing across the lane with a warning, so being spotted can be seen
  and avoided (flightprobe: sliding out of the light 0 spotted, flying blind 1; 28e3afa); the stars banner goes by
  itself or with a tap, no button (14 of 100 taps in run 43 were acknowledgements).
- Runs 44 and 45 (27 Nov): 7/10 each, both stating every idea in their own words. The flight complaint (runs 42-44)
  was mostly the tester's 6-7 s between looks: the play server now holds the clock while it reads (run 45: five
  looks in flight, steered). Run 44's "camera inside a tree" was a still drawn one fade step in (fixed in the test
  draw). The way thread now spells where it goes ("satchel", "gate", "skiff").
- Next: a blind run on the spelled thread; the opening's first minute (run 45: "catching floating words without
  knowing why"; run 44: "three Absorb buttons… felt like nothing"); the first guess bubbles ("the Bellweather one
  felt random").

### 13–21 November 2026 — the ladder, the new opening, the Peal, beauty from the ground, the frame analysis (Fable, then Opus as main)

- Desmic (13 Nov): progress shown like DMC's SSS ranks; the opening "very lacklustre" (world, setting, stakes);
  Zelda-like activities and tutorials; beauty and wonder; landscape on phones. (15 Nov): best graphics with
  scaled-down tiers; landscape phones; the lab screen is the main menu; lessons for the bigger system.
  (17 Nov): upgrade the built-in frame analysis; let players pick their graphics card from the browser, a small
  wrapper only as the last resort. (20 Nov): Opus 5.5 takes over as the main session, same standards; "screen going
  dark blank for some time" (the game area, on the RTX and while playing). (21 Nov): check game instances and
  CPU/GPU use, and make it easy for Claude to check them.
- Docs: `PROGRESSION-DESIGN-20261113.md`, `FEEL-AND-OPENING-DESIGN-20261113.md` (+ two research reports),
  `SYSTEM-LESSONS-20261115.md`, `GRAPHICS-REVIEW-20261115.md`, `GPU-CHOICE.md`.
- Built and committed (not pushed, not published; hosted artifact still v139): the word road (3e1ed5d); the skiff
  on the next-word engine (d812b18); the new opening (5f4918d); way-finding and landscape (82f6ed4); cloud sea
  marched small on Low/Medium, Intel UHD 41 → 26 ms (4cc08ba); the Peal, the Big Say, Blossom Isle boards
  (7892a3c); the Peal made unmissable, run-39 fixes, the arch reveal, balustrades, horizon clouds, conservatory
  rooms and banners, soft beams on Low, flight warm-up (a1e0c09); the frame analysis across the demo, the
  graphics-card choice, the bench's own bugs and the costs it found, and the blank-frame fix (cec9499); one tap one
  press and bad pixels counted by the bench (7a6da7a); the engine as a vast net at the arch, window rooms with depth,
  horizon towers that do not repeat, no white blades in Low flight (task K).
- Real GPU, 21 Nov (RTX 3060 Laptop, Chrome, 1280x720, 144 Hz, High, build b-ef2b4685850a): every view of the demo
  143–145 fps (skiff court and arch reveal were 36 on 20 Nov: the camera's collision test walked 28,600 portal
  triangles six times a frame, now a BVH); arch-reveal entry 14 ms with 0 shaders compiled (was 1111 ms, 24);
  three.js shader-setting rebuilds per frame 264 → 5 (pool reflection now uses an oblique near plane, not a
  clipping plane). GPU cost per frame 5.9–6.7 ms on the two heaviest views; contact AO 1.8–1.9, cloud sea 1.0–1.6,
  paint strokes 0.6–1.1. Blank frames on High while turning: about 30% → 0 of 550; NaN pixels 0 of 60 frames.
  Intel UHD (same laptop, the tier the game picks: Medium): 29–48 fps, dusk ending 71; the bench recommends Medium
  at 1x for 30 fps and points to the fast card.
- Blind runs 36–40: 7.5, 7, 7.5, 8, 6. Run 39 stated every lesson unprompted; the Peal rose and went unnoticed (fixed
  in a1e0c09). Run 40 (21 Nov) stated the lesson unprompted but quit on Blossom Isle: "Take the note" undid itself (a
  late synthesized click on a slow frame put the note back). Fixed with kit/tap-guard.ts and the tapsafe check; the
  tester never called an outcome right. Run 41 (explorer, 7/10, reached Chime Isle) rang the Peal at the Gate but
  the line saying what fed it was dropped by the thought queue; fixed, and flowcheck now checks the line is shown.
- Flow test: 162 pass / 5 fail on 7892a3c (the 5: stray sparks on Loom and Chime unreachable, older than this work);
  title through skiff 66/66 on this build.
- Open (after task K): the engine's crown still a little misty on High and the bell gate hides its waist; the Intel's
  biggest cost is the cloud sea (7–7.7 ms a frame on Medium); the drone searchlight saturates on Low; cloud sea barely in view from the courts (2.2 →
  2.4% of frame: buildings hide it, not walls); audio never
  heard; the callout words need a native speaker in India; the launcher and the Windows-settings link need a person
  to try; a blind run on the Peal step-up.

### 10 November 2026, afternoon — blind run 34 and its fixes; Opus workers under supervision

- Desmic (10 Nov): use Opus 5.5 subagents for the building and testing; the main session supervises, reviews and takes the hard parts. Briefs: an environment sheet plus a task sheet per worker; the worker edits the cloud copy only, the supervisor reviews the evidence and diff, then ports and commits.
- Run 34 (explorer, 7/10, stopped before the ring): story lands; the lantern and the voice's return were not seen; the net read as decoration; "walking to a marker and tapping one button". Fixes built and checked (flowcheck 42/42): Say "lantern" is a watched event, taps/aim/lines for words at Zip's side, the courtyard camera. Details: `tools/AI-PLAYTEST.md`, run 34.
- Next: the voice's return as a moment; then a blind run that reaches the ring and the word road (not yet seen by any tester).

### 10 November 2026, night — the Word Road: first slice

- Desmic: "I'm up for what best you can do, what we want is a magical experience, majestic… also pass info in the process." Design: `docs/WORD-ROAD-DESIGN-20261110.md` (whatever the engine says becomes real in the sky: the sentence is the road; stars = what it learned, the road = what it reads; repairs = powers; commit then witness; small places, big sky).
- **Built (slice 1):** the skiff's cast sentence is the flight to Blossom Isle. The rings carry its words in order ("Skiff rise toward Blossom Isle ·"), laid out ahead one by one with rising notes as the skiff lifts; each word draws a thread to every word before it; as a word comes up, the guesses it beat show beside it, faint and sized by chance ("the 17%", "home 11%"), and drift off once it is flown; flying through a word flares it. Kit option `words`/`others` in `kit/lane-flight.ts`; Zip's first-ring thought: "Wait. I'm flying through my own sentence." (needs voicing).
- **Built (step 2, words on the wind):** the skiff's three words drift off their speakers to circle Zip, threads back to who said them; no hunt round the square (run 33 spent ~20 steps and a camera fight on three words). Checked: flowcheck title → flight 42/42 (new: the words come to Zip; all three taken by the one-button action); looked at from the real follow camera. Not checked: the speedrun (its goal marker now follows a word circling Zip), a blind run.
- **Checked:** `npm run check` clean; flightprobe 10/10 with numbers identical to a build without the words (the "bursts" warning was already there); flowcheck title → meet → spark → skiff → flight 40/40 (the real cast feeds the road); looked at on screen at 1100×700 and 393×760 (gold words read on the pale sky; cream did not). **Not yet:** High tier on the RTX, a blind run, voicing the new line.

### 10 November 2026 — where the friction comes from (diagnosis, for Desmic's call)

- Desmic: "now is the time to rethink game mechanics… is it the mechanics itself or game tutorial etc." Read all 17 main-game blind runs (14–33).
- Finding: the core (ring, loop, literal machines; commit then see) works and lands unprompted in 16 of 17. The score has sat at 6–7 for a month through ~25 rounds of fixes: the friction is structural. Three mechanic causes (traversal has no verb; puzzles are answer panels; the voice's return changes nothing you can do; and Echo blurs context with training) and one tutorial cause (the first minutes). Full write-up and four decisions: `docs/MECHANICS-DIAGNOSIS-20261110.md`. Nothing built yet: waiting on Desmic.

### 9 November 2026 — GPU hint, play on the PC, the opening's errand; review of the day (Opus)

- **GPU hint** (18eef11): the Graphics menu names the card the browser got; a one-time hint when an integrated Intel card runs under 30 fps (`kit/gpu-hint.ts`, kittest). Windows steps only on Windows since the review.
- **Play on the PC** (b13c6e2, 8f2e81c): `play-local.cmd` builds and serves `dist/` at http://127.0.0.1:8062 (`tools/serve-local.mjs`). Audio and models go out with a neutral type because IDM grabbed every clip; a relaunch asks the old server to quit (`/__quit`). Run on Desmic's PC and answered; whether IDM stays quiet in his own browser is not confirmed.
- **Opening, acts 3–4** (c35ba4e, c650e86): Mira's word "lantern" hangs over her (a second `buildEcho`, no rules), Zip takes it and says it at the hook, the first coil lights in a directed shot with the lab line and the `tutorial` thought, Mira: "Good. Your engine's tiny, but it's all yours."; in the attack the coil drains (`neural-net.drainTo`). Details and gaps in `docs/OPENING-REDESIGN-20261108.md`.
- **Review (Opus, evening):** the signal-shift fix (implode toward his heart, no floating head) was described in e4ecbef but never reached the repo; it is in now. Also fixed: a per-frame debug object and a per-frame storage read in the GPU hint; the errand word placed at a hard-coded spot instead of Mira, with a line she does not say; the lab line moved into story data; `serve-local` path check; a no-op wait in the harness.
- **Checked after the review:** `npm run check` clean; GPU hint in the browser (Intel: shows; RTX: never); flowcheck `title,meet` 14/15, the one failure being Mira's mouth sampler, which reads 3 s of wall clock (about 3 frames in software GL) and has failed 2 of 6 runs today, before the errand starts (see TODO).
- **Blind run 33** (evening): the errand's Echo landed unprompted, sequence understood, context misread (players think the engine remembers what it heard: a design question for Desmic), the voice theft missed; fixes and measurements in `tools/AI-PLAYTEST.md` (run 33).
- **Not done:** speedrun, breaker; the drain seen clearly on screen; Mira's new line voiced (`node tools/voice.mjs --only Mira` on the PC); the one-slot ring at the hook; the words glowing in her bubble. Nothing of 8–9 Nov is published (hosted artifact still v139; main is 35+ commits ahead of origin, so Render has none of it).

### 8 November 2026, evening — Zip's direction: one home form, capabilities that grow

- Desmic (8 Nov): Zip is robotics and AI in the year 3000: nanites with no fixed form, able to shape-shift into anything. The level the player is at reflects how much they know and can use Zip for, so what grows is his **capabilities**, not his body (plating tiers were tried and undone, commit d709f6d).
- For simplicity and relatability he keeps **one home form** (the rabbit-eared robot) that must appeal to a general audience; every other shape is a temporary shift that returns to it.
- Plan: a capability ladder tied to what each stop teaches: signal along the relay (Stop 1), thread for the Loom (Stop 2), bells and the warmth dial (Stop 3), more later. Using the shape is the puzzle. First build: a reusable shift that reforms the swarm into a new body on the spot.
- **Built (8 Nov, 3bfd2fa):** the first shift, `zipRig.shift('signal', on)`: the body dissolves cell by cell into light, a soft ball of light swells where his chest was, and he re-forms as the same home form. Seen in stills only; not yet wired to the story. Next: Stop 1's relay (send Zip along it as light to carry a word), then Stop 2's thread and Stop 3's bells.
- Desmic (8 Nov, 16:45): "the opening currently doesn't make any sense"; work on it next.
- **Optimizations are parked** (Desmic, 9 Nov: "put optimizations in todo, do it later"): the list is `docs/TODO-OPTIMIZATIONS.md`. He also said the checks may use his GPU (the laptop) for this game.
- **Verification of these 8 Nov changes (17:12, after Desmic asked whether they were tested):** `npm run check` green (types, story, rules, kit boundary, asset budgets); flowcheck `title,meet` 15/15 (new prologue's objective check included) and `skiff,flight` pass; the signal shift watched as a 17-frame sequence in the game, which caught a flaw the stills missed (head and scarf floated while the body dissolved), fixed by imploding into the core (far cells go first); then re-checked. Gaps: the full speedrun cannot finish in the cloud container any more (software GL, 40 min and still in the flight), `timing.mjs --scene opening` fails its "hands over to play" check on the old prologue too (stale since the 1 Nov prologue), breaker not run, nothing seen on a real GPU or phone, no bench of the signal's extra cost, and the signal is not yet wired into the story. Starting a flowcheck at `spark` fails on localStorage before navigation: start at `title`.
- **Opening redesign (8 Nov):** keep the sim frame, jokes and setting; the old prologue gave the attack away and the tutorial mission did not exist. New design in `docs/OPENING-REDESIGN-20261108.md`: prologue reworded (done, `first-words-prologue.ts`; its clips still need acting), a calibration errand that teaches Echo and Say before the attack, and the attack as a theft of what the player just used; the neural net on Zip's chest is the progress bar.

### 8 November 2026, evening — Zip's body grows with the player (UNDONE, d709f6d: superseded by "capabilities, not body" above)

- Desmic (8 Nov): Zip is robotics and AI in the year 3000, a pinnacle of technology that can shape-shift into anything, and "the level we are in reflects how much the user knows and can use Zip".
- Zip now starts as a bare shell. Four plating tiers (`TIER_AT` .3/.5/.7/.82 in `src/zip-rig.ts`) form cell by cell from his chest, with streams of nanites, as his engine's repair level (`ZIP_AWAKE`, via `story.ts` `zipAwake`) passes each. Loom done = tiers 0–2; Chime done = all.
- Test note: in `capture=1` the game only updates when stepped; call `window.__arcade.simulate(s)` before a screenshot or Zip's rig never ticks. `zipRig.tiers` shows each tier's growth.
- Next: forms beyond chest/cage/wings (the year-3000 shape-shift), flowcheck, publish.

# Current state — LLM learning-game proof track

**8 November 2026, afternoon (last) — Zip gets plating (version 139).**
A first, modest pass toward "pinnacle of technology" that keeps his design (`src/zip-rig.ts`, all rigidly
skinned parts, nothing in the rig or the nanite shift changed): shoulder caps with a seam of light, forearm
bands, real hands (palm, thumb, three fingers), knee caps, thin shin and thigh plates, toe caps and heel strips,
a belt with a light seam, light seams over the chest, and a spine pack where the wings grow (mostly under the
scarf). First try had dark navy blobs on the thighs and shins; they were slimmed and the thigh plate made pearl.
Looked at in the game at High on a software render (front, three-quarter, back). He is still capsule-limbed and
slim: a real step to the people's standard would be a Blender-built body (shaped armour, tapered segments)
skinned to the same skeleton, which needs Desmic's taste on direction first (how mechanical, how friendly).
Not run: flowcheck (the "wings" and "cage" checks), the speedrun, Zip in motion.

**8 November 2026, afternoon (later) — the Word Loom, second edition.**
Version 138. `authoring/props/build_word_loom.py` → `public/props/word-loom.glb` (6.0k tris, 47 KB; budget entry
added): carved posts with brass collars and capped finials, brass shoes and a brass-capped beater, warp threads
carrying beads of light (the words travelling), striped woven pieces on the cloth beam, a shuttle, spools on the
bench, and six brass sockets, each under a gem keystone, with the slots still glowing violet. Same footprint and
slot positions as the first edition (`build_island_props.py` still builds it, and the gate only with
`PARAMS={'gate_v1': True}`); the game's part names are unchanged (`Threads`, `Band` double-sided, `Slots`
violet) and a new `Glow` part is lit. Checked: Blender angles; in the game at Medium (software render) the
loom stands on Loom Isle with spools by the bench. Not run: flowcheck, speedrun, a close-up in the game.

**8 November 2026, evening — the Chime bell tower is a Blender prop.**
Desmic: "we can move temporarily from characters rn ... begin other tasks/goals" (the baker waits for his Tripo
subscription). Claude picked the Chime tower from the open list:
- `authoring/props/build_chime_tower.py` → `public/props/chime-tower.glb` (13.2k tris, 136 KB, 14 draws; budget
  entry added): stepped plinth with a recessed, lit vault (plank door with brass straps, brass lock wheel with a
  glowing hub, a glowing bell window under a voussoir arch, glass runes on every face), four posts, three timber
  tiers with six cast bells, a swept purple roof with brass hip ribs, and a finial with a lit orb. Vertex colours,
  moss at the foot, warm light above.
- The game's contract is unchanged: empties `chime-bell-0..5` (origin = hanging point, swung about Z),
  `chime-door` (origin (0,.77,1.12), slid down by the game; the lock is now its child, so the wheel goes with
  the door instead of floating), `chime-lock` (spun about Z). `chimeTower` in `bellweather-props.ts` now returns
  `authored(standIn, 'chime-tower')`; `chime-tower` is preloaded in `main.ts`; `findTower` (`story.ts`) skips
  hidden subtrees so the code-built stand-in's parts are never driven.
- Checked: Blender angles; `tsc`; the glb's node names and hierarchy; the game at Medium on a software render
  (tower stands in the square at dusk, festoons meet it). Not run this session: full flowcheck, speedrun, the
  door-open and bell-ring motion in the running game (the PC's VM cannot install node modules; checks ran in the
  cloud container from a staged copy). Run both before the next publish. Published as version 137.

**8 November 2026, afternoon — the baker is generated, but her mesh is locked behind Tripo's paywall (read with the handover below).**
Version 136 is unchanged. What happened since the handover:
- **Network:** `huggingface.co`, `*.hf.space`, `api.openai.com` became reachable from the cloud shell and the PC's
  VM about 10:50 IST, minutes after the Capabilities toggle (the first checks, earlier, still got 403). Test first anyway.
- **`tools/gen3d/gen3d.py` fixes** (the script had never run against the live Spaces): `gradio_client` 2.x renamed
  `hf_token=` to `token=`; `.env` lines written `KEY = value` are now read; `/generate_3d` is called without
  downloading its preview renders (the Space refuses to serve them, 403); the style suffix now asks for a calm
  closed-mouth smile and empty hands; new `--engine trellis2` (default; `microsoft/TRELLIS.2`, MIT).
- **Pixal3D on the free Space cannot finish:** `generate_3d` ran (88 s of GPU) but `extract_glb_api` asks for a
  240 s GPU call, above a free account's per-call limit ("requested GPU duration (240s) is larger than the
  maximum allowed"), and the free daily ZeroGPU quota is small (about 5 min). TRELLIS.2's two calls ask for 120 s;
  it was refused for quota on 8 Nov (resets about 24 h after use, about 11:15 IST on 9 Nov) and is untested end to end.
- **Tripo (VAST, Beijing)**: Claude drove Desmic's Chrome (Claude in Chrome works) and generated the baker from
  `concept.png` with H3.1 Best Quality: 55 of 200 free monthly credits (145 left), 1.98M faces, textured, a clean
  A-pose, asset `studio.tripo3d.ai/workspace/generate/b3b20173-aa85-4ff3-a997-b564776f5448`. Free outputs are
  public, CC BY 4.0, non-commercial. **GLB export is behind the paywall** ("Upgrade to unlock 3D model exports");
  "Send to Blender" needs Tripo's Blender add-on (not installed; installing it is Desmic's call).
  **Desmic will tell us when he has the subscription**; then: export GLB (a lower texture such as 2k is enough, the
  importer bakes vertex colour), save as `authoring/characters/ai/baker/raw.glb`, and run steps 4-8 of the baker task.
- **Tencent Hunyuan 3D** (20 free generations a day; API ~25 credits per textured model, rig 10, needs real-name
  authentication) looked promising but `3d.hunyuanglobal.com` returned "Restricted Access" (EdgeOne error 567) to
  Desmic's browser; not worked around. Tripo and Tencent's output terms must be read before shipping from either.
- **Research:** the free and paid routes compared (local 6 GB options, Kaggle/Colab/Modal, Tripo, Hunyuan, Meshy,
  Rodin, Seed3D) are in `docs/CHARACTER-PIPELINE.md`, "Where the meshes come from". Next townsfolk and their GPT
  Image prompts are in the same file.
- **Git:** the root `package-lock.json` is staged (added) in the index by an earlier step: do not commit it.
  The PC's Downloads folder is not connected to sessions (the folder request was refused).

**8 November 2026 — handover: the baker, GPT Image concepts, the network allowlist (supersedes everything below).**
Where things stand for the next session (the game is version 136; nothing visible changed since).
- **Concept pictures come from GPT Image** (Desmic, 7 Nov: "I have gpt image, which is more advanced than
  flux"). `python3 tools/gen3d/gen3d.py prompt --prompt "<who, what they wear>"` prints the full prompt
  to paste into ChatGPT; save the result as `authoring/characters/ai/<name>/concept.png`. Or
  `concept --via gpt` calls the OpenAI Images API (`OPENAI_API_KEY` in .env, never printed; default model
  `gpt-image-1`, override with `VL_IMAGE_MODEL`). FLUX.1-schnell stays as `--via flux`.
- **The baker** is the first generated townsperson: `authoring/characters/ai/baker/concept.png` (Desmic made
  it with GPT Image; an original character: red curly hair in a braid, flour-dusted cream apron with a wheat
  emblem over a rust tunic, puffed trousers, buckled boots, a soft baker's cap). Next step: `gen3d.py mesh
  --name baker` (Pixal3D) → `import_ai_character.py` → `GENERATED_BODIES` → chardev, checks, publish.
  Expect: the pocket props (rolling pin, whisk, bread) and the balloon charm come out as soft lumps; her
  open-mouthed grin is painted in (generated bodies have no face rig), so future prompts ask for a closed,
  gentle smile. Her proportions are more lifelike than the kit's big-headed townsfolk; Claude asked Desmic
  whether that is the direction for people (no answer yet; ask again when showing her in the game).
- **Arms:** pictures hold the arms out; the skeleton rests with them down. `import_ai_character.py` now
  raises the kit's arms until its sleeves and hands lie along the figure's arms (nearest-point fit), skins
  there, then lowers the arms into the rest pose (`ARMS` overrides). Tested: a stand-in raised 25° was
  fitted at 25° and lowered back; an arms-down figure fits 0°. The style suffix now asks for arms down.
- **Network:** Desmic allowed `huggingface.co`, `*.hf.space`, `*.hf.co` and `api.openai.com` on 8 Nov, but
  the session that asked still got proxy 403 on all of them (cloud and the PC's VM); a session's network
  rules seem fixed when it starts. A new session should test first (`curl -sS -o /dev/null -w "%{http_code}"
  https://huggingface.co/api/spaces/TencentARC/Pixal3D`) and report if still refused.
- **Hardware:** Desmic's laptop has an NVIDIA RTX 3060 Laptop GPU (6 GB) besides the Intel UHD; Chrome ran
  the game on the Intel UHD (Auto chose Medium). Suggested to him: Windows Settings → System → Display →
  Graphics → Chrome → High performance. Blender (Windows) can reach the GPU (`nvidia-smi` via subprocess).
- **Open items, in order:** the baker in the game; more generated townsfolk (Claude proposes prompts); Zip
  brought to the same standard as the people (Desmic: "pinnacle of technology", nanobot shape-shifting);
  Chime bell tower and Word Loom as Blender props; hand-drawn-style effects (spark, nanites, lanterns); the
  daytime haze; tightening the opening; Desmic still to name the fast <8 GB 3D model he meant (Pixal3D is the
  likely one). GitHub: Desmic pushes himself; commits since v133 are local until he does.
- **Workflow notes:** the Claude project has no room for new docs (writes refused); keep docs in the repo,
  replace existing project docs only (AGENTS.md). Commit from the PC's VM with explicit paths; git leaves
  locks it cannot delete, so move `.git/*.lock` into `.git/stale-locks/` after each commit.

**7 November 2026, late night — a route from a prompt to a townsperson.**
Desmic: "we can use free tiers for collab or hugging face etc." Version 136 (the game looks the same):
- `tools/gen3d/gen3d.py`: a concept picture from FLUX.1-schnell (Apache-2.0) and a textured mesh from
  Pixal3D (MIT), both on their public Hugging Face Spaces (free ZeroGPU tier; `HF_TOKEN` in .env optional).
- `authoring/characters/import_ai_character.py` (Blender): stand, scale, decimate to 9k tris, texture →
  vertex colour, the kit's occlusion, then weights copied from the nearest body-kit surface (bone heat
  left every group empty on a generated-style mesh) onto the shared skeleton; one part `body.<name>`.
  Tested end to end on a stand-in (Mira's figure baked to a texture): 9k tris, 83 KB, bends cleanly; it
  stood among the townsfolk in the game with the shared clips (`?generated=file.glb:body.name`).
- The game: `GENERATED_BODIES` (empty) — when bodies ship, about a third of the townsfolk use them.
- **Blocked:** the network allowlist refuses huggingface.co (cloud and the PC's VM, proxy 403). Allowing
  `huggingface.co`, `*.hf.space`, `*.hf.co` lets it run unattended. Checks: flowcheck title, meet, menu, views
  27/27; npm check clean.

**7 November 2026, late night — the people, rebuilt in Blender.** Desmic:
"character models are also important, you can Research on how to create high quality models for character
also animations". Version 135 rebuilds the body kit (`authoring/characters/build_body_kit.py`, by script, CC0
rule kept) with the same part names, colour codes and face parts, so every look, the face rig and the clip
library work unchanged:
- shaped heads (softer jaw and chin, full cheeks, rounder skull, soft upper lids, ears with an inner fold);
  eyes with a warm iris that brightens at the bottom and two catch-lights; a button nose;
- hands with four fingers and a thumb; boots with a sole, heel and turned-down cuff;
- hair as a shell plus sculpted locks (Mira's side-swept fringe, ends turning under, crown clumps, tufts);
- a shaped torso with a collar and a belt and buckle, vest buttons, a folded shawl with tails, sleeves that
  bunch at the elbow and flare at the cuff, skirts and coats that fall in folds with a waistband;
- each part's own ambient occlusion baked in Cycles into its vertex colour (a cool violet, averaged per vertex
  and softened: a raw per-corner bake read as a patchwork in the game).
The library is ~22k tris and ~155 KB (budget entry `characters/body-kit.glb`: 26k tris, 360 KB); a person is
~7-9k tris in one draw. New tools: `authoring/characters/preview_look.py` (looks lined up in Blender for the
MCP `look`), `tools/chardev.mjs` (people photographed front, three-quarters and face in the game's light).
Checks: flowcheck 137/137, speedrun 29/29.
- **Hardware (measured through Blender):** Desmic's laptop has an NVIDIA GeForce RTX 3060 Laptop GPU (6 GB)
  besides the Intel UHD; his Chrome ran the game on the Intel UHD (his screenshot), so Auto picked Medium.
  Windows' per-app graphics setting (Chrome → High performance) would give the game the RTX. 6 GB fits
  Pixal3D's low-VRAM mode and HY-Motion Lite; UniRig (~8 GB) and TRELLIS.2 are tight or need a cloud GPU.

**7 November 2026, late night — every tier is High, scaled down.** Desmic:
"every other graphics setting should be a scaled down version of high or highest not some different game with
entirely different textures etc." Version 134: Low and Medium now draw the same world as High and only do less
of it. Low gains the cloud sea (16 march steps), meadows (14 blades/m²), birds, the brush grain and leaf-card
trees nearby; Medium gets a 28-step cloud sea and 28 blades/m²; the old painted cloud rings are gone from every
tier. The in-material grade used where the post chain is off now matches High's (split 2.6, saturation 1.26,
curve .45), so colour no longer shifts between tiers. Contact shadow, light shafts and the painted-stroke filter
stay High-only (costly passes; the world underneath is the same). The tests' entry adds `&sea=0&grass=0` because
the software renderer (SwiftShader) cannot run the heavier Low in time; `VL_QUALITY` runs drop those so look-dev
sees the real tier. Checks: flowcheck 137/137, speedrun 29/29.
- **Characters (research):** `docs/CHARACTER-PIPELINE.md` — image→3D (Pixal3D MIT, TRELLIS.2 MIT, Hunyuan3D 2.1),
  rigging (UniRig MIT), motion (HY-Motion 1.0, the CC0 library already baked), all-in-one AssetFurnace
  (Apache-2.0). Plan: raise the body kit and heroes in Blender by script now; the AI route needs an NVIDIA GPU.

**7 November 2026, night — Settings, and the Gate's face.** Desmic: "why don't
we have settings in main menu?" (the title's "Graphics" opened them; nobody would guess). Version 133: the title
says **Settings**, and the Settings tab gains **Sound** (Master, Music, Voices, Effects volumes) and **Controls**
(look speed, invert up/down look) beside Graphics, Reduce motion, Sound and Music; kept between visits
(`kit/settings.ts`: values with listeners and a panel builder, game-agnostic; sfx has an effects bus, voices and
music scale by their volumes). The Gate's face now matches its new brass and stone: a carved stone mask, eyes of
lit glass in brass bezels, carved brows, a smile of light (same parts: moods and lip-sync unchanged). Also: the
Blender MCP add-on on Desmic's PC updated (protocol 15) via `uvx mcp-for-blender install-addon` run from Blender
and a scripted add-on reload. Checks: speedrun 29/29; flowcheck 129 + `--only menu` 9/9 (new: Settings has
Sound and Controls; a volume change is kept) + `--only isle,views` 19/19.

**7 November 2026, night — the Gate remade in Blender.** Desmic: "better models
can be made in blender". Version 132: Blossom Isle's Gate is the first prop of the new pass
(`authoring/props/build_gate.py`, run in his Blender 5.2 through the Blender MCP; 9,188 triangles, 90 KB):
stepped plinths, chamfered courses bound by brass bands, glowing glass runes set into the pillars, thirteen
voussoirs under a riveted brass rim with a line of light along the arch's face, brass medallions with lit hearts
where it springs, the face's crown frame trimmed in brass under a finial with a glowing orb; vertex-painted warm
above, cool below, worn edges lit. Same footprint and face mount. Budget: `props/gate-arch.glb` may use 12,000
triangles (hero props seen up close). Next in Blender: the Gate's face itself, the Chime tower, the Word Loom.

**7 November 2026, evening — the cloud sea on Medium.** Desmic's laptop (Intel
UHD) runs Auto → Medium (48 fps at the outlook), so he still saw the old painted clouds: everything since v126
was High-only. Version 131: Medium gets the cloud sea (28 march steps), the lit lumpy puffs, mist and the
redrawn landmark falls; contact shadow, shafts and painted strokes stay High-only. Lesson: look at what the
person actually plays on (Auto's pick on their device), not only at the top tier. Next: key props remodelled in
Blender (Desmic: "better models can be made in blender").

**7 November 2026, later still — a great fall on the flight.** Version 130:
two of the sky-route isles beside the flight now have springs (`withSpring` in `worlds/sky-route.ts`); the
bigger isle (seed 303, now radius 7 and higher) pours a 34 m fall into the cloud sea right beside the lane, so
the flight out passes a waterfall with mist (and, with the sun behind, a rainbow). Leaves sway more (wind
amplitude .065, was .03): the trees breathe. Checks: flowcheck 135/135, speedrun 29/29.

**7 November 2026, late — water as a wonder.** Desmic: "make water in this
game nature like, water based wonder/awe inspiring scenes". Version 129 (`kit/water.ts`, after the waterfall of
*Season* (realtimevfx) and Unity's nature shaders talk): each isle has a spring (`IslandSpec.waters`): a pool
ringed with stones (ripples, sky sheen, the sun's glint, a lap of foam) whose water runs down a channel, brims
over the edge and falls into the cloud sea (a ribbon along the real arc of falling water; painterly two-tone
body, fast streaks of light, foam at the lip and edges, the sun shining through; it thins into mist as it
falls). On High, mist billows where every fall meets the clouds and at each lip, and **a rainbow forms in the
mist** at 40–42° round the point opposite the sun (so you see one when the sun is behind you). The hero
island's great falls and the far isles' falls are drawn the same way. Chime Isle's spring glows at dusk.
Blossom: west rim by the lilac; Loom: west rim; Chime: east rim (moved clear of the `chime-east` spark).
`?water=0` turns the mist and the landmark falls off. Checks: speedrun 29/29; flowcheck 133/135 then
`--only finds` 22/22 after moving Chime's spring.

**7 November 2026, night — painted strokes.** Version 128, step 2 of the art
direction: on High the whole frame is painted (`PaintShader` in `painted.ts`): a generalized Kuwahara filter (8
sectors, Papari et al. 2007, polynomial sector weights after Kyprianidis et al. 2009, written from the papers)
flattens surfaces into strokes while keeping edges, with stroke size growing with distance (from the AO pass's
depth): Zip and faces stay crisp, the far world reads like a matte painting. Lamps and sparks brighter than the
strokes are kept. `?paint=0` turns it off. Next: painted materials (worn-edge highlights, brushwork on props),
hand-drawn effects, characters.

**7 November 2026, evening — light like a painted feature film.** Desmic: the
world should feel like "arcane (league of legends series) type world, beautiful, awe inspiring, inspiring
emotions" — "the idea is to inspire and not copy". Version 127, step 1 of the art direction (lighting and
colour; next: painted surfaces, hand-drawn effects, props and characters): each mood now carries a lighting
style the shaders read every frame (`setPaintStyle` in `painted.ts`, a 4×1 texture shared by every material;
`shade`…`hue` in `Mood`): less flat fill and a stronger sun (deeper, cooler shade), a warm rim of light on
every edge (strongest with the sun behind), haze that glows toward the sun, strokes that lean warm or cool,
lower exposure, a stronger grade (contrast .45, saturation 1.26, split tone), a warmer, more saturated day sky.
Direction assumed (not yet confirmed): the isles golden and hopeful, the Warden's side dark and neon.
Checks: flowcheck 135/135, speedrun 29/29.

**7 November 2026, later — the world, for beauty and awe.** Desmic:
"let's work on bringing the world alive, art style graphics etc. … let's aim for the best", "focus on
beauty and awe", "don't reinvent the wheels" (research what others built with Opus 5.5 / Fable 5), and
"don't focus on phones … scale down to meet some phones". High is now the showcase tier, designed for
a laptop or desktop GPU; Auto keeps phones on Medium. Version 126 (High):
- **A cloud sea** (`kit/cloud-sea.ts`): billowing cumulus tops to the horizon under the isles, a height
  field of domes on domes ray-marched per pixel and written to depth (isles sink into it), lit by the
  hour (warm crowns, cool valleys, a silver rim with the sun behind), drifting, and fading into the sky's
  own horizon colour. It replaces the painted cloud rings and the sea-level puffs. The puffs under far
  isles are now lumpy and lit the same way (`cloudPuffMaterial`). The haze over the isles is halved
  where the sea gives the distance its air.
- **Meadows** (`kit/grass-field.ts`, via `dressIsland({ grass })`): tens of thousands of single blades
  on every grass isle, coloured by the painted ground they grow from (paths and dirt stay bare), darker
  at the root, a shade per clump, bent along an arc by a travelling gust, breeze, chop and tip flutter,
  glowing where the sun shines through. Technique after `stylized-scene` (MIT), ported to WebGL2.
- **Contact shadow** (N8AO, CC0, vendored in `src/vendor/n8ao`): things sit on the ground; a violet
  shade, not grey. **Light shafts**: rays fan out where isles, trees and cloud crowns stand before the
  sun. **Grade**: a little more colour and contrast (saturation 1.2, curve .28).
- Research (7 Nov): LAAS (Braffolk/fable5-world-demo, MIT; Fable 5 wrote ~99%) is the best reference:
  WebGPU-only, but its list (volumetric clouds, GTAO, million-blade grass, light shafts, LUT atmosphere,
  TAA, auto-exposure, time-of-day grade) is the bar. `@takram/three-clouds` is globe-scale and heavy,
  so the cloud sea stays ours. `three-good-godrays` needs the pmndrs postprocessing pipeline (later).
- Tools: `tools/lookdev.mjs` (fixed views of every place, `--extra '&sea=0'` for a before),
  `tools/seadev.mjs` (load once, render named shots with a forced mood and camera, hot-swap a shader).
- Switches: `?sea=0`, `?ao=0`, `?grass=0`.
- Render: the static site `bellweather-first-words` is live at https://bellweather-first-words.onrender.com
  (created directly in Render, not from the Blueprint; it redeploys on every push to main).
  Checks (v126 build): flowcheck 135/135, speedrun 29/29 (Low, the tests' tier); High looked at in
  look-dev captures.

**7 November 2026 — blind run 32, and a web home on Render.** A
player who rarely plays games went from the title to the end card on v124 (High): 7/10, yes to more;
every learning item understood unprompted except sampling, which came out when probed and then
strongly ("every cast is a new roll"). Best: being caught out at the relay and the Gate. Weakest: the
first few minutes ("mostly watching and tapping Next"; the sim / training run / rewind framing
"muddied" the story: for Desmic, who is judging the opening), fiddly walking, puzzles "hard to fail".
Version 125 fixes what it found: "Shield Mira!" now visibly works for a moment (Zip's nanites form a
dome of light over her, the film holds, then the beam cracks it from the top and it shatters); a
speech bubble hides the satchel panel; "Step away" is always pressable. The demo can now be deployed
as a free Render static site: `render.yaml` at the repo root runs
`experiments/bellweather-arcade/tools/build-web.sh` (npm ci, the build, the hosted copy: the same page
as the artifact) and publishes `dist/web`; it builds from a clean checkout. It goes live once main is
pushed to GitHub and Desmic adds the Blueprint in Render (his account). Checks: flowcheck 135/135,
speedrun 29/29.

**2 November 2026, night — Zip shape-shifts.** Steps 2 and 3 of the
nanite Zip (v124). A part comes apart cell by cell, its edge alight, while the new form builds the same
way, and a stream of motes carries the matter across (`kit/nanite-skin.ts` cut/grow,
`kit/nanite-swarm.ts`, `zip-rig.ts` `shift`). His chest irises open onto the glowing core of his speech
engine as a word goes in (and stays open while the engine is open); his right hand becomes a spinning
cage of light that holds the spark, then melts back, its motes streaming into his chest; three long
feathers a side, each with a spine of light, grow from his back for flight and sway as he flies. At
rest, a few motes lift off him now and then and settle. Checks: flowcheck 134/134, title to flight
40/40 with the new "Zip grows wings while he flies" check, speedrun 29/29.

**2 November 2026, evening — Zip is made of nanites.** Desmic: "ideally,
he'll be a nanobot tech, which can shape shift according to needs". Step 1 of 3 (v123): his shell is a
nanite surface (`kit/nanite-skin.ts`): a fine lattice of 2 cm cells anchored to his body, each with its
own faint tint, and waves of activity running through it that light the odd cell teal. It livens when he
talks, runs or is glad, and fades to a plain sheen with a rare twinkle where cells would be smaller than
a pixel (no shimmer at play distance). Next: (2) shape-shifting at the game's moments: dissolving into
a swirl of motes and re-forming (arms into tools to catch the spark and absorb words, a glider to fly,
his chest opening into the speech engine); (3) small life at rest (motes lifting off and settling).
Desmic will name the fast image-to-3D model he had in mind. Checks: flowcheck 134/134.

**2 November 2026, later — Zip from a thousand years on.** Desmic:
the stepped-down graphics after a reset could hurt the demo, and Zip "doesn't look like the pinnacle of
technology/AI… imagine robots in 1000 years". Version 122: a GPU reset no longer lowers the graphics
(the game recovers in place at the same quality; the start-up retries and plain message stay). Zip is
rebuilt as a machine from far ahead: no boxes, bolts or axles. A seamless pearl shell with a lacquered,
faintly iridescent sheen; a domed face of black glass with a lit edge, where his eyes and mouth are
light (the feelings and talking from v119 carry over); a sculpted torso narrowing to a graphite core;
the lens of his speech engine on his chest; limbs as smooth tapered shells held together by joints of
light (no axles); swept ear fins with a seam of light; flush light rings for sensors. The orange scarf
stays (somebody gave it to him); the leather satchel went. Also fixed: pressing the Gate's "Yes!" twice
restarted the Warden's drone, so it never landed (it made speedrun's relay step fail now and then).
Checks: flowcheck 134/134 (Zip build) and 63/63 through the relay after the Gate fix, speedrun 29/29.

**2 November 2026 — Zip, and surviving a GPU reset.** Desmic: "I
think we can improve zip's model", and he hit "Error creating WebGL context" reloading after the
browser paused the game. Version 121: Zip keeps his design (ivory, navy, mineral, gold, bunny ears,
orange scarf) but reads warmer: a rounder, slightly bigger head; a deeper, glossy visor with a
highlight; bigger rounded eyes that bend into smiling arcs; pink cheeks; a small mouth that opens
as he talks; chunkier hands, boots and limbs; a soft rim of light; and a courier's satchel (a
leather bag on his hip, the strap across his chest). The graphics now survive a GPU reset: when the
browser takes the context away the game pauses, waits for it and carries on (the sky's reflection
is drawn again); only if it doesn't return does it offer a reload. A start that can't get a context
tries lighter settings and waits before saying plainly what to do ("close the tab and open it
again; your progress is saved") instead of a raw error, and after a reset Auto starts one tier
lighter for half an hour. Checks: flowcheck 134/134, speedrun 29/29; a lost-and-restored context
was tested headless (the game carries on).

**1 November 2026, later — faces that live.** Desmic: "work on
character models… character models are needed to inspire emotions/aliveness". Version 119: every
person's face is alive (`kit/face-rig.ts`, morph targets built from the body kit's own face parts):
they blink (sometimes twice, and as they look round), their eyes glance and lead the head, their
mouths move with the voice actually playing (an analyser on the clip; a flap when a line is silent),
the chest breathes, and they show feelings (warm, happy, worried, sad, shocked, afraid…) taken from the
actor's direction for a line, or set by the story: the town is shocked when the ship comes, then
worried; Mira is afraid; Tavi worries behind the cloth and lights up when freed; the crowd groans or
cheers with the bells. Tavi, until now a capsule and a ball, is a person from the kit (a weaver in a
sky-blue scarf); Oriel is a bard (plum beret, gold shawl). Zip's visor eyes change shape with what he
feels (smiling arcs, heavy lids, wide) and his lights pulse as he talks; his ears droop when he is sad.
While Mira speaks, the camera looks over Zip's shoulder at her face. People have a soft rim of light.
Version 120: people left to themselves glance about now and then (head and eyes); the Gate's mouth
moves with its voice; and the island grounds get a world-scale brush detail near the camera (patches
and strokes at 6.5 m and 23 m, fading with distance), so Loom and Chime Isle's ground is no longer
smooth paint up close. Checks: flowcheck 134/134 (two new: Mira's mouth moves while she talks; Tavi is
a person), speedrun 29/29 (the relay flaked once and passed on the rerun).

**1 November 2026 — the first minute.** Blind runs 30 and 31 both had
"no idea what the game was actually about" until the Warden took Zip's voice. Version 117 opens with a
10-second prologue: dusk, the Warden's engine drinking rivers of letters from the isles, and the
sim-lab's log (the title screen's voice) saying what this run is for ("objective: get her back"), then
a rewind to the morning at the outlook (`worlds/first-words-prologue.ts`). The sim-lab frame is now
used, not just shown. Version 118 narrates it (Desmic: "usually visuals + narration does the trick"):
a storyteller (Narrator, Gemini voice Charon) tells it over the dusk with subtitles ("Once, there was a
world made of words. / Then the Warden built an engine, and it began to drink them. / It took Mira,
too. / One small courier went after her."), and the lab (Iapetus, over a radio) says the rewind. Each
line waits for the last to be said; about 20 s, skippable. Desmic is judging it. Checks: flowcheck 132/132 (with a prologue check), speedrun 29/29.

**31 October 2026, night — blind run 31 on High.** A commuter (22)
played the demo on the High tier to the end of Loom Isle: 7/10, yes to more; "this really pretty
floating-islands world… a planet with rings in the sky", unprompted; next word, context and pieces
understood unprompted, room when asked. Weakest: getting around ("I spun around a lot") and the
first minute. Version 116: the goal gets a tall beam like the stray sparks' (both runs found those
"really helpful"), a lower camera look-down limit, the engine's "No more words" fixed, the rivers of
letters faint from the first morning. Checks: flowcheck 131/131, camprobe 15/15.

**31 October 2026 — blind run 30 and a higher ceiling.** Blind run 30
(explorer, the demo from the title to the end card, v113): every learning item understood before
the reveal; "The art is lovely, especially Chime Isle at dusk with the aurora and the festival
lights"; 7/10, yes to more; the weakest stretch is still Blossom Isle's camera. Version 114 fixes
what it found (see `experiments/bellweather-arcade/tools/AI-PLAYTEST.md`, run 30) and adds High's
glow (bloom) now that Desmic set the ceiling at a ₹40k phone (31 Oct). Checks: flowcheck 131/131,
speedrun 29/29. v115: nothing at the lens is left as a see-through ghost; the Gate's first-try star
reads "Picked notes it could trust"; High's glow tuned. Next: a blind run on High's look.

**30 October 2026, late — the dream layer.** Desmic: "focus on
beauty and awe, a beautiful dream" (the F15 set aside for now: "I think it is fine"). Version 113:
a ringed moon in the sky all day, aurora at dusk, the air full of pollen, petals and drifting
letters (fireflies by dusk), rivers of glowing letters rising from the isles into the Warden's
engine at dusk, light from Zip's steps, a luminous veil, bobbing far islands. Checks: flowcheck
125/125. Kit: `kit/dream-air.ts`, `kit/light-streams.ts`, `kit/foot-glow.ts`.

**30 October 2026, night — demo build.** Desmic is preparing a
demo: the title through Stop 3 (Chime Isle), polished, rather than more stops. Version 112 adds
time of day across the isles (morning on Blossom, golden afternoon at the Loom, dusk with stars,
festival lights and the Warden's engine glowing at the Chime), wind in the grass and trees, the
far waterfall no longer reading as a beam of light, shadows that follow the player to every isle
(before, only the garden had cast shadows), and a demo ending: the camera rises toward the
engine at dusk, then an end card. Kit: `kit/sky-mood.ts`, `kit/wind.ts`. Next: a blind run on the
loom build, Stop 3 and the ending (measure: unprompted awe), the F15 frame-rate test on the new
build, then the relay as a build step.

**30 October 2026, evening.** Hosted game: artifact
`5767FASV8YrmnZSSh1Ug5y`, version 111. Playable from the title to the end of Stop 3 (Chime Isle).
Stop 3 teaches sampling and temperature: the engine picks its next word by chance in proportion to
brightness, and a warmth dial (cold / warm / hot) sharpens or flattens the spread. The player predicts
five cold casts, then sets warmth before casting for an exact lock (cold) and a festival bard who needs
a fresh line (warm). Design and sources: `experiments/bellweather-arcade/design/stop3-warmth-learning-design.json`.
Also fixed: the Loom Isle mooring was unreachable on foot (a softlock); flowcheck and reachprobe now
check every mooring. Checks at v111: flowcheck 122/122, reachprobe 12/12, speedrun through Stop 3.
Open: a blind run on the loom build and Stop 3, the relay as a build step, "Turn toward the goal"
reliability, speech bubbles stacking, stray sparks on Chime Isle, Stops 4–7.

**30 October 2026 (morning).** Hosted game: artifact
`5767FASV8YrmnZSSh1Ug5y`, version 109. Playable from the title to the end of Stop 2 (Loom Isle).
Since 3 Oct: the Echo & Engine mechanic (Zip's voice as a neural net he sees inside), the Gate and
relay as tests, stray sparks off the paths, voiced lines, a flown hop to Loom Isle, the flight flown
across a lane, the Warden's engine on the horizon with an opening crane toward it, island arrivals,
tap-a-thing-to-use-it, and the Word Loom as a call the player builds. Blind AI play-tests 1–29 and
every change they led to: `experiments/bellweather-arcade/tools/AI-PLAYTEST.md` (run 29: all nine
learning items understood unprompted, 7/10, would play on). Direction: `AGENTS.md` "Latest — 30
October". Open: puzzles still mostly choose-from-buttons outside the loom (relay next), "Turn toward
the goal" reliability, speech bubbles stacking, Zip's voice-coil thread unnoticed, Stops 3–7.

**3 October 2026 — current state (supersedes everything below).** The official game is
`experiments/bellweather-arcade` ("Bellweather: The First Words", three.js). Desmic confirmed it on
3 Oct; PlayCanvas and the review gates below are historical. Built and hosted (claude.ai artifact,
version 57): opening and tutorial (Mira, the lantern, the Warden's attack, the spark chase), Stop 1
(Echo & Engine at the skiff; Blossom Isle's Gate and relay), the flight between isles, Stop 2 (Loom
Isle), Blender-authored props and characters, and automated checks (`npm run check`, `check:parity`,
`check:play`, AI play-testers). Waiting on Desmic's Galaxy F15 play-test. What is open and what was
decided: `docs/DOCS-AUDIT-20261003.md`; the mechanic and stop plan: `docs/GAME-REDESIGN-ECHO.md`.
The sections below are the 30 Sep state of the earlier work, kept for history.


**30 September 2026.** This file is the current status. Older narratives live in
`docs/history/STATE-20260921-24.md` and `docs/history/STATE-20260918-20.md`.
Automated checks, critic judgment and user acceptance are separate claims.

## Current repair and gate

- **30 September surface/atmosphere comparison:** Root reuses route paving for
  broad warm slabs and flush inlays, with longer warm cast shadows; optional
  `surface=illustrated` retains the same court. Flat cloud-card repaint failed
  native inspection; one repair uses instanced 3D cloud forms, still visually
  simple. Final `index-xeTQvxmO.js`; build/typecheck, native approach/courtyard/
  reverse inspection and one bounded Sol A/B check pass. Arrival 97 calls /
  196,534 triangles vs 126 / 175,816 control; brief timings unchanged, no speedup
  claim. Explicit verifier URLs/prefix and pinned Playwright remove repetition
  and a hidden local dependency. [Pass and evidence](experiments/20260930-illustrated-surfaces.md).
  Paving improves the visual lead-in; reference fidelity/art gate remain open.
  No story/learning expansion, engine migration or production promotion.

- **29 September repository checkpoint:** All accumulated project source,
  research, licensed/original assets and editable Blender work are preserved in
  `c21f6dc`, pushed to canonical `main`. Selected final visual evidence is included;
  caches, local databases, browser scratch and generated builds remain excluded.
  The deployment branch is unchanged. Continuation adds a portable dependency
  lock and exact-candidate guide for the isolated art study: a clean install/build
  reproduces `index-DXmeqNSe.js` byte for byte. Root repeated native approach and
  guided courtyard traversal, then paused the preview. No new visual acceptance
  or engine-migration claim. [Checkpoint validation](experiments/20260929-checkpoint-validation.md)
  records application/browser results and the contaminated first opening run.

- **29 September district silhouettes:** Optional `districts=terraces` on the
  sunlit city replaces repeated houses with stepped garden buildings, low curved-
  roof galleries and slender towers. Existing orbital sky is smaller/off-axis;
  material pigment reuses the existing shader. Local contact/camera/learning
  unchanged. Final `index-DXmeqNSe.js`; build/typecheck, native approach/courtyard/
  reverse review and focused Sol browser checks pass. Arrival 126 calls / 175,816
  triangles vs city control 125 / 194,644. Short frame timings mixed; no sustained
  performance claim. Better mass variation, subtle surface gain, art gate open.
  [Single pass/evidence record](experiments/20260929-district-silhouettes.md).
  Working preview paused; no production promotion.

- **29 September surrounding composition:** User requests larger, efficient
  visual strides. Optional `setting=city` reuses the existing orbital sky and
  floating-city kit around the same courtyard, with raised rear-wall frames and
  sun-screens. No playable-area expansion or learning change. First version cost
  too much; lower-detail distant houses and simple camera proxies reduce it.
  Final `index-Bx8KJmVA.js`: build/typecheck, native courtyard/reverse review and
  focused control/resource/portrait/camera checks pass. Arrival 125 calls /
  194,644 triangles (initial city 143 / 215,284; sunlit control 112 / 167,084).
  Added visual scope still has a cost; no speedup or art-readiness claim.
  In-app tab 2 became unresponsive; fresh tab 3 recovered rendering after reload,
  remains paused for review. Original tab close attempts timed out; cause unknown.
  [Composition](experiments/20260929-city-composition.md) and
  [verification](experiments/20260929-city-composition-verification.md).
  Repeated tower shapes/simple surfaces remain below reference; no promotion.

- **29 September coordinated scene pass:** User approves faster coherent visual
  passes. Optional `look=sunlit` combines stronger directional light/material
  contrast with broader, spatially shaded foliage clusters; layout, character,
  colliders and source assets stay fixed. Bundle `index-CvVWYDBh.js`.
  Build/typecheck, native approach/courtyard/reverse inspection and bounded Sol
  movement/camera/pause/reset/portrait/resource checks pass. Arrival: 112 calls,
  167,084 triangles vs 112 / 176,164 control. Short frame samples unchanged;
  no sustained performance or GPU-utilization claim. Plain back walls and sparse
  horizon remain; art gate open. Preview paused at entrance. One shared
  [pass record](experiments/20260929-sunlit-scene.md); no production promotion.

- **29 September character silhouette comparison:** Root adds optional
  `character=courier` to the cleaned swept/ceramic facade: longer legs, compact
  curved helmet, shaped armor and scarf, with static parts batched by material.
  Original character remains the default. Bundle `index-BvtasEde.js`;
  build/typecheck pass. Root native approach walking, guided courtyard traversal
  and front/side/reverse views inspected. Proportions improve, but torso/pose
  remain plain/stiff; art acceptance, motion and physics claims stay open.
  [Art record](experiments/20260929-courier-character.md).
  Geometry cleanup leaves 12,128 triangles and no near-zero faces; grounding,
  controls, pause/reset, portrait and resource checks pass. Arrival rendering is
  112 calls / 176,164 triangles versus 146 / 167,312 with the old character;
  fewer submissions, more geometry, no measured frame-rate claim.
  [Verification](experiments/20260929-courier-verification.md).
  No production promotion.

- **29 September portal export/camera repair:** Blender source was
  closed, but export triangulation produced collapsed triangles. A copied
  conditioned export now passes strict QA: 31,658 triangles, zero degenerates,
  15 outward closed shells; measured vertex displacement under 0.01mm. Optional
  `form=swept-clean` preserves the earlier versions. [Repair record](experiments/20260929-portal-repair.md).
  Final bundle `index-BtbqVomh.js`; build/typecheck and focused cache parity,
  invalidation, interaction/pause/reset checks pass. Root native direct walking,
  wall contact/orbit and courtyard/reverse views inspected. Camera CPU work drops
  to about 2.0–2.35ms/update at sampled stationary walls, but overall frame pacing
  remains unresolved. [Engineering evidence](experiments/20260929-portal-repair-verification.md).
  No art acceptance or production promotion.

- **29 September swept-portal comparison:** Root reuses the editable original
  portal in a separate Blender study, changing only its upper silhouette and
  rebaking local AO. Optional `&form=swept` on the ceramic/daylight URL. Final
  bundle `index-lyZdIzAB.js`; build/typecheck pass, native through/return and
  side/reverse views inspected; preview paused. [Scope and judgment](experiments/20260929-swept-portal.md).
  Exported lower geometry/colliders match the control; focused browser checks
  pass. Strict closed-shell QA fails on both original and derivative, so neither
  gets a clean geometry certification. Short near-wall samples are 48.6ms control
  and 55.5ms swept; possible cost regression remains unresolved. [Verification](experiments/20260929-swept-portal-verification.md).
  This adds local
  architectural identity but does not resolve overall composition or the art
  gate. Same footprint; no learning expansion or production integration.

- **29 September ceramic/material comparison:** User requests further bounded
  iterations with prior research/feedback retained. Root tests luminous material
  masses, quieter paving and more frontal existing sunlight on the same assets
  and footprint, via `&palette=ceramic` on the daylight URL. Final bundle
  `index-B6gI-lo7.js`; build/typecheck pass. Native through/return and reverse orbit
  inspected; preview paused. [Scope and observations](experiments/20260929-ceramic-material.md).
  The facade is more legible, but plain reverse walls, simple character and sparse
  distant forms keep the art gate open. Focused movement/collision/camera,
  pause/reset, portrait and resource checks pass. Draw counts are unchanged;
  near-wall median remains 48.6ms in both short samples. [Verification](experiments/20260929-ceramic-material-verification.md).
  No production integration, new map, learning expansion or acceptance.

- **29 September available-tools comparison:** User defers Hugging Face work until
  they announce subscription access and asks us to continue now. Root conditioned
  a copy of the existing static architecture with Blender local-occlusion baking,
  revised the existing lighting and reused reduced-detail distant scenery on the
  same footprint. Native through/return and reverse orbit inspected on
  final `index-Dow4yO3h.js`; preview paused. [Scope and evidence](experiments/20260929-existing-asset-lighting.md).
  Build/typecheck, exact exported geometry/normal parity and focused browser
  movement/collision/camera/portrait checks pass. [Engineering evidence](experiments/20260929-existing-asset-lighting-verification.md).
  Short matched samples show essentially unchanged frame timing; near-wall
  movement remains slow (~49ms). No CPU/GPU utilization claim is established.
  A separate portal concept and prompt are saved for the later asset trial.
  This is a bounded local improvement, still below reference; no new map, learning work,
  provider dispatch, production integration or acceptance.

- **29 September follow-through audit:** The user asks what was missed despite
  their supplied direction and research. [Existing retrospective updated](experiments/20260929-world-production-retrospective.md#follow-through-audit-after-the-cloud-asset-discussion):
  missing method comparison, weak transfer of reference composition, repeated
  local repairs, and incomplete asset/scene cost evidence. Root owning art does
  not mean hand-building every asset. Next unresolved proof remains one asset
  comparison followed by its effect on the same small scene; no inference or
  runtime change occurred in this audit, and the art/learning gates remain open.

- **29 September asset-method reassessment:** User proposes Hunyuan3D-2.1 on
  free cloud compute, then Blender conditioning. [Research and bounded comparison](experiments/20260929-hunyuan-cloud-to-blender.md)
  distinguish feasible HF capacity from quota/compatibility, Kaggle shape-only
  feasibility from the larger PBR memory requirement, and experiment licensing
  from worldwide shipping. The official Space reports Running on Zero, but no
  inference has been performed. Next visual-method experiment is one generated
  static asset against the current authored baseline, before broad hand-modeling.

- **29 September conservatory depth refinement:** On the same footprint, root
  replaced the opaque lower glazing with alpha panes and a modeled interior,
  and replaced foreground spear cards with curved leaves. Native guided
  through/return, oblique glass and full reverse views checked on
  `index-Bw0s9O-m.js`; build/typecheck pass. Sol's export cleanup removes the
  prior degenerates: final GLB has 22,968 valid triangles and 89 outward shells.
  Static camera bounds filtering matches full raycast hits across 2,592 sampled
  rays. Focused movement/collision/camera, pause/reset, portrait, assets and
  legacy-scene smoke checks pass. The final near-wall sample is 55.5ms median
  versus 48.6ms for the older facade; smooth-play performance remains unresolved.
  [Visual work and limits](experiments/20260929-atelier-depth.md). Art remains
  below reference; no production promotion, map or learning expansion.

- **29 September live Blender facade iteration:** User installed and authorized
  Blender MCP. Root authored original adjacent architecture in a separate live
  Blender scene, reusing the existing portal, court, plants and controls.
  `?study=facade&portal=crafted&architecture=atelier` is the optional candidate.
  Native game inspection found and repaired inward normals and a low-camera
  reverse-view obstruction. Facade variants now share a wider 56-degree view
  aimed slightly higher at the original physical camera height. Build/typecheck
  pass; final bundle `index-BCaFV6vI.js`. Focused route, collision, camera,
  pause/reset, asset and portrait checks pass; root rechecked guided traversal
  and reverse framing in the native browser. Separate invisible camera geometry
  reduced the near-wall sample from 145.8ms to 62.4ms median, still slower than
  the matched older facade's 34.8ms. Performance and art remain unresolved.
  [Engineering evidence](experiments/20260929-live-blender-atelier-verification.md).
  [Work and limits](experiments/20260929-live-blender-atelier.md). Art remains
  below reference; no map/learning expansion, integrated acceptance or deployment.

- **29 September one-asset authoring experiment:** User supports experimentation
  with reuse of earlier work and quality first. Root added an optional original
  Blender-authored portal to the same small conservatory at
  `?study=facade&portal=crafted`, preserving the baseline. Same lighting, controls,
  character and surrounding scene; new profile, conditioned edges, material
  layers and baked local occlusion. Native matched views show a local improvement,
  not reference-quality scene coherence. [Comparison and limits](experiments/20260929-crafted-portal-comparison.md).
  Bundle `index-CH0nleps.js`; focused A/B engineering checks pass, with about
  50% more reported scene triangles and no established performance equivalence.
  [Verification](experiments/20260929-crafted-portal-verification.md). No map
  expansion, integrated acceptance, realistic-physics claim or deployment.

- **29 September small architectural proof checked:** User explicitly accepts a
  small graphics/art/physicality commitment before any map expansion. Root built
  one 18x22m conservatory entrance at the existing isolated preview's
  `?study=facade`, preserving the previous arcade. Connected building masses,
  deep portal, curved canopy and selected material/light treatment replace a
  larger world attempt. Sol reproduced/repaired a near-wall camera defect and
  verified collision, route, grounding, recovery controls, pause/reset, portrait
  and default-arcade smoke; root rechecked the final build through native GUI.
  [Proof and limits](experiments/20260929-facade-proof.md),
  [engineering evidence](experiments/20260929-facade-verification.md).
  Final bundle `index-DpSyChpj.js`; preview paused. Art remains below the full
  selected reference; dynamic physics and character locomotion are not proved.
  No map expansion, integrated acceptance, learning change or deployment.

- **29 September canopy/surface checkpoint checked:** Astra directly replaced
  crumpled leaf-card treatment with painted leaves and rounded blossoms, added
  planted-ground variation and staggered stone paving, and simplified fine
  tube geometry. Build/typecheck and Sol's focused runtime/control checks pass
  for `index-C_cO_-VJ.js`; root played outward/return, orbited and checked portrait.
  [Checkpoint](experiments/20260929-canopy-surface.md) and
  [verification](experiments/20260929-canopy-surface-verification.md) preserve
  exact source/build hashes and captures. Arrival triangles fell about 39%, but
  short frame samples were slower; no overall performance improvement is proved.
  Art remains below reference: architecture/vista form and lighting depth still
  need work. Graphics stays first; encounters/story/learning expansion remains
  parked. Preview paused; no integrated acceptance or deployment.

- **29 September visual-only checkpoint checked:** Root directly revised civic
  architecture, overlook framing, skyline profiles, surfaces, sky and lighting.
  Sol fixed a geometry-batching compatibility defect and verified the final
  `index-dIIQPuh3.js` build. Root played/orbited that build and checked portrait
  framing. [Art checkpoint](experiments/20260929-art-focus.md) and
  [verification](experiments/20260929-art-focus-verification.md) record exact
  evidence. Art remains below the reference; canopy treatment, surface richness
  and scale transitions are unresolved. Draw calls fell but triangles rose and
  the Intel UHD arrival frame sample is slower: no overall performance-win claim.
  Graphics/art remains the active priority; encounter/story expansion is parked.
  No integration, learning change, acceptance or deployment.

- **29 September latest user steering — graphics/art only:** Root widened the
  next checkpoint toward a complete lightwell encounter; the user corrected the
  order before integration. New encounter/companion modules are parked and unused.
  Root continues only visual architecture, composition, materials and lighting
  on the existing walkable isolated scene. Improve and inspect the art first;
  do not use interactions or world detail as a substitute for visual quality.

- **29 September root visual repair 2 built and played; art remains below target:**
  Astra directly implemented the vista, protagonist, foliage and light/material
  revision. Sol completed bounded engineering checks, then reported foreground
  foliage blocking a portrait camera view. Root added camera-near foliage
  clearance and separated the portrait place label from controls. Build/typecheck
  pass for `index-DWK7qCVY.js`; root played the actual outward/return route and
  inspected portrait framing. Targeted clearance regression passed; the former
  foliage-blocked view now exposes Zip and the surrounding route. This does not
  establish every possible camera angle or real background-tab behavior.
  [Worker review](experiments/20260929-arcade-worker-review.md) and
  [engineering report](experiments/20260929-arcade-engineering.md) separate evidence.
  Distinctive architecture, graphic art language and a living world still fall
  short of the reference. No acceptance, integrated opening, or engine migration.
  Preview is paused; both substantial art repairs for this attempt are exhausted.

- **29 September user changes visual ownership:** Root Astra now directly edits
  composition, geometry, materials and lighting; Sol is restricted to bounded
  engineering/verification. Sol's visual assignment is stopped. Its first repair
  reduced measured arrival calls from 3,427 to 724 after batching; that is a draw
  count comparison, not CPU/GPU utilization. Root has implemented a new vista,
  leaf-spray material and camera/light revision and is checking it in native GUI.
  This is the second substantial visual repair of this arcade attempt, not a new
  experiment resetting the repair cap. No art acceptance or integration yet.

- **29 September arcade functional repair verified; visual repair 1 assigned:**
  Sol corrected sky clipping, destination reversal, material warnings and paused
  input/lifecycle handling. Root reloaded and completed guided travel to the
  pavilion and back through actual GUI controls, observing both arrival messages
  and the corrected sky. [Worker review](experiments/20260929-arcade-worker-review.md)
  separates native evidence from Sol's focused browser assertions. Pointer-click
  delivery in the parent browser remains uncertain; keyboard activation and
  camera drag work, and Sol's automated DOM clicks passed. Root's tab is visibly
  paused while Sol undertakes the first of at most two substantial visual repairs:
  landscape depth/vista, coherent canopy and material/light/form definition.
  No full opening, art acceptance, integration or deployment claim.

- **29 September Sol arcade checkpoint built; root inspection started:** Sol
  completed the isolated composition in about 11 minutes and stopped. Build and
  typecheck passed; [builder report](experiments/20260929-arcade-builder.md).
  Root opened the actual preview at `http://127.0.0.1:8062/` for the user. Initial
  GUI observation shows a black sky and sparse, rudimentary vegetation; route
  and Pause clicks produced no visible response in the first probe. Cause and
  full playability remain unverified. No visual acceptance or expansion.
  [Observed frame](../artifacts/bellweather-arcade/root-initial-observation.png).
  Sol is idle at the review boundary. User requests clearer visibility into
  delegated work: report assignment, concrete completion/blockers and review
  outcome explicitly, without constant worker polling.

- **29 September Opus unavailable; current-quota composition attempt:** User
  reports no Anthropic subscription. Opus is parked, with no purchase or provider
  run. [Available-builder checkpoint](experiments/20260929-available-builder-art-trial.md)
  uses root art direction and a fresh Sol implementation context for an isolated
  navigable arcade/garden composition. Review the actual forms in GUI before
  finishing its interaction loop. This changes the builder/form-production
  attempt, not the art target or production engine; the prior trial stays frozen.

- **29 September Opus art trial preparation authorized:** User agreed to the
  focused study's recommendation. The [builder brief](../design/experiments/opus-art-trial/BRIEF.md),
  [evaluation](../design/experiments/opus-art-trial/EVALUATION.md) and proposed
  [execution limits](../design/experiments/opus-art-trial/EXECUTION-POLICY.json)
  prepare one isolated opening build from the licensed baseline and accepted
  reference. Installed Claude Code is 1.0.117; its help lacks the current auth
  subcommand, and provider access remains unverified. No API key is configured
  in this process. Subscription versus API billing and the explicit budget are
  pending the user's selection; no inference run has started. The historical
  rejected Astra output is a comparator, not a controlled head-to-head result.

- **29 September focused Opus 5.5 follow-up:** [Last-week production study](experiments/20260929-opus-last-week-production-study.md)
  reads original creator prompts/source and uses native GUI observation of Sakura
  River Valley and Willowmere. Stronger procedural/code-produced visuals challenge
  an asset-only explanation for our misses. Next decision should change builder
  or form-production method in a bounded comparison; mandatory Blender and an
  engine migration are not supported conclusions. No provider dispatch, new art
  implementation, candidate promotion or deployment. The failed trial below stays
  frozen; current art feedback remains open.

- **29 September source-based trial — art frozen below target:** The separately
  reviewed opening prototype is built at `experiments/bellweather-world`.
  Root actively played the lightwell -> reachable overlook -> return sequence
  and checked phone-width reduced-motion guidance. Two substantial visual
  revisions are exhausted. [Art verdict](experiments/20260929-bellweather-source-trial.md):
  coherent material/light reuse, but weak place identity, rudimentary forms,
  insufficient lived-in detail and unresolved portrait composition. Do not
  promote or enlarge it. [Focused functional/cost verification](experiments/20260929-bellweather-source-trial-verification.md)
  records repaired pause/return/text-clipping defects and a bounded RTX 3060
  sample; hidden-tab behavior and early manual exploration remain unassessed.
  This is not an integrated acceptance pass. The proposed next method is one
  authored architectural composition, not another procedural dressing round.

- **29 September source-based world trial authorized:** User replied "ok, let's
  continue" to the retrospective recommendation. One isolated Three.js research
  trial and a bounded reachable pre-rupture world design are now authorized.
  Sol prepares the pinned MIT source baseline/build/cost evidence; root owns art
  realization and native play. The separate draft
  `design/experiments/bellweather-world-trial.json` uses the existing independent
  design gate before prototype work. Canonical v8, active PlayCanvas runtime,
  learning evidence and deployment remain unchanged. No production migration.

- **29 September world/art retrospective — decision proposal:** User challenges
  repeated misses across the accumulated work. [Retrospective](experiments/20260929-world-production-retrospective.md)
  compares the accepted reference with both recent outputs and records a short
  native Summer Cycle observation. Root identifies composition, identity,
  constrained authoring and unreachable discovery as failures of direction.
  A source-based isolated rendering/world trial and a reachable opening route
  were proposed for discussion. The subsequent user authorization above permits
  the isolated exception/design trial; migration and implementation acceptance
  remain unapproved.
  Earlier next-step recommendations below remain historical inputs to this decision.

- **29 September deeper showcase source study:** User asks how recent Opus demos
  actually achieve their visuals. [Source audit](experiments/20260929-opus-visual-source-study.md)
  inspects rendering/geometry code and separates Three.js WebGL from WebGPU and
  unverified model attribution. Next trial should combine richer procedural form
  with art-directed shading through a narrow native rendering boundary; asset
  shopping alone does not close the gap. No renderer migration or art acceptance.

- **29 September asset-corpus pilot:** Offline candidate selection and a small
  licensed KayKit subset are implemented; native asset inspection rejected the
  stock tree forms for Bellweather foreground/landmark use. No active game or
  visual acceptance change. See [pilot and production decision](experiments/20260929-asset-corpus-pilot.md).
  Blender is being installed by the user for later conditional asset work.

- **29 September reuse/model research:**
  [Current free assets and specialist-model review](experiments/20260929-free-assets-and-specialist-models.md)
  follows v3's reuse-first/style-family resolver, conditional Blender and optional
  world-source boundaries. Immediate next step is one curated coherent kit and
  at most one cleared hero-asset generation trial, not multiple model integrations.
  Local GPU is 6 GB; headline free weights do not establish runnable or
  commercially cleared pipelines. No new inference/provider dispatch occurred.

- **29 September visual/productivity experiment: not promoted.** The isolated
  `web/lab/visual-benchmark.html` exercises a larger terrace, shared controls,
  material-group architecture, reused foliage and licensed HDR/surface assets.
  Root played desktop and narrow-screen route responses/reset/orbit; the final
  art result still misses the accepted reference. Generic geometry, weak world
  identity and inadequate material/shape coherence remain blocking. More scale
  and lighting are not acceptance. The active game candidate below is unchanged.
  The bounded experiment stops here; see
  [result and next production decision](experiments/20260929-visual-benchmark.md).

- **Companion art iteration, 29 September (worker verification complete):**
  Mira/Tavi now have distinct shell/visor/joint treatment, grounded feet and
  connected authored gestures. Shared opt-in composition/pose helpers retain
  semantic anchors, use existing transforms/colliders and keep story/palette in
  package data; an unrelated cast exercises the reusable boundary. Root native
  desktop garden/inspection/replay and phone skybridge/inspection observations
  pass. Build, 469 application tests (seven configured skips), affected browser
  behavior/contact/lifecycle checks and all 19 presentation states pass. Actual
  opening sample: 543 draw calls/50 batches; no CPU/GPU-utilization measurement.
  Check character rendering cost before multiplying detail across inhabitants.
  All owned browsers/servers closed.
  Candidate `5d602e34b98ef6e9cb41c5f87b137afc081af3af434176d6163b0da7e08ec3a6`.
  No new cold acceptance or reference-quality/engagement claim. See
  [companion checkpoint](experiments/20260928-companion-art.md).


- **User sequencing clarification, 28 September (current priority):** Complete
  the world, art direction and engaging play experience first, then focus on
  learning progression. The core-learning research request was an important
  interruption, not a direction to abandon the visual/world work. Root's proposed
  priority switch was premature and is superseded. Keep the accepted graphic
  techno-fantasy utopia, credible lighting/contact and desire to inhabit/explore
  central; judge them through actual play and the existing art/world/story/gameplay
  lanes. Tests and attractive stills do not establish engagement. Root Astra owns
  art direction and demanding graphics work; Sol owns bounded implementation and
  verification. Preserve learning correctness, evidence and saves throughout.
  This sequencing does not authorize later levels or deployment promotion.

- **Core story/learning review, 28 September (retained for the following stage):**
  Root researched primary learning/game-design sources; Sol audited actual concept
  decisions and evidence. The [core review](experiments/20260928-story-learning-core-review.md)
  retains the draft chapter board, fidelity risks, source limits and proposed
  learning workflow. Current v8 approval remains opening-only, prototype-stage;
  broad AI-internals understanding and novice learning remain unproven. Resume
  the deeper learning-design work after the world/art/engagement checkpoint.

- **Composition and access checkpoint, 28 September (worker verification complete):**
  Revised district/transit composition, partner poses and one pinned licensed
  landmark tree. Shared repairs preserve keyboard focus, stabilize enlarged labels,
  invalidate placement on text changes and isolate speech from page quote styles.
  Build and affected shared/browser checks pass; application suite 468 tests with
  seven configured PostgreSQL skips preceded the final JS/CSS repairs. Behavior-only
  prologue run passes both routes, replay/save isolation, keyboard escape and handoff.
  Presentation: 18-state complete pass plus one fresh-reentry state pass cover the
  canonical 19 states; no single final 19-state or committed-candidate critic report.
  Root native desktop/phone art play is recorded; no new cold/learning acceptance.
  Final runtime fingerprint `5e25605df3996b6a1b632f9582b3ee3ccb85812fdfd9f3b2c84f52a410c25b68`.
  Owned browsers/servers closed. No commit/deployment or later-level expansion.
  See [checkpoint](experiments/20260928-world-composition.md). World/art and
  engagement work continues under the latest sequencing above.

- **Receiver-discovery iteration, 28 September:** User authorized continued work.
  Independent design v8 review passed prototype `opening` only at digest
  `beb7a90377e4be81221448199e7ff6b3a17594b28f772804d408c32353225810`.
  One object-linked receiver inspection now follows the route response before
  ambient story progression; it is not a second route confirmation or learning
  assessment. Root authored distinct shaded terrace/train balcony content. Sol
  owns shared camera-action persistence and the optional inspection controller.
  Worker verification complete: build, 465 application tests (seven skips), focused
  shared tests, renderer contract and full prologue browser pass. After final
  label/camera-only adjustments, targeted phone checks and the full 13-state
  presentation budget pass with zero violations. Native root play confirms both
  inspections; the separate Harbor fixture proves the shared behavior beyond this
  game. Runtime fingerprint `97d6816cdc3392463ec11cc4097ad206f5d054d54aa4021934daf355fef8fba5`.
  Owned browsers/servers are closed. Independent runtime alignment, cold discovery/
  attachment and reference-quality art remain unaccepted; old scores do not transfer.
  No commit, deployment or later-level expansion. See
  [iteration](experiments/20260928-receiver-discovery.md) for evidence boundaries.

- **Opening art/cost checkpoint, 28 September (supersedes intermediate status below):**
  Astra revised terrace architecture, landmark and character staging; Sol added
  shared opt-in static batching, demand-driven redraw and pinned reusable CC0
  foliage. Final nine-state presentation checks pass with zero violations.
  Actual opening observation: 363 draw calls / 44 static batches; no validated
  opening speedup or CPU/GPU-utilization claim. The frozen prototype fingerprint
  is `a26d73d4156c9ec67497c69049526582548985c6dac30651a21ee87e00270dd0`.
  A child reviewer was blocked before play; the user authorized fresh Astra chat
  `01a0e855-0326-7cd3-8b4a-f00dcfd4290e`: native desktop/phone play completed,
  cold account frozen, scoped diagnostic **needs revision**. Story 6, art/world 5,
  first-touch 5, presentation 5; learning/chapter unassessed. These are diagnostic
  judgments, not schema-v2 readiness scores. Phone recenter loses both choices;
  relationship/discovery payoff and reference alignment remain weak. Sol repaired
  recenter and chamber handoff; root confirmed those fixes by native phone play.
  New fingerprint `d73219dd8668164294028374a01c3418f00ab4326a1b8028e74073b6d7963c61`
  has passing build, focused controls/renderer and full opening browser checks.
  The 464-test application run (seven configured skips) and nine-state budget
  report precede this bounded repair. Arbitrary orbit can still hide choices until
  Recenter; edge-cue/action persistence remains open, alongside art/relationship
  improvements. The new fingerprint has not been independently rescored. All owned
  review/test browsers and preview servers are stopped. See
  [checkpoint evidence](experiments/20260928-opening-art-and-cost.md).
  Graphics feedback remains open; current changes are uncommitted, with no
  deployment promotion or later-level expansion.

- **Root graphics pass, 28 September:** At the user's explicit request, Astra
  owns graphics/art implementation while Sol continues shared gameplay/state
  repairs. [Reddit/X creator study](experiments/20260928-graphics-social-study.md)
  records source claims separately from direct browser observation. A local
  opening draft adds reusable geometry/surface/material/shadow authoring and a
  new Bellweather composition. Root played both opening choices through CUA on
  desktop; phone review exposed missing off-screen choices. Sol repaired authored
  portrait framing; root's fresh 390px CUA recheck saw both choices and played the
  garden response. The full opening browser group and unrelated shared-mesh/
  texture lifecycle passed. Build and 462 application tests passed (seven
  configured skips); this does not establish visual quality, performance or
  readiness. Garden-response character crowding and phone text covering the
  action remain visible art/presentation defects. Full journey browser groups,
  exact-candidate presentation evidence and independent runtime review remain due.
  Graphics remain short of the selected reference; no independent pass or user
  acceptance is inferred. Current changes are uncommitted.

- **Continuing user feedback, 28 September:** The user acknowledges improvement
  but explicitly has not performed a full review. Graphics still need to move
  closer to the selected art direction, with realism, great lighting and physics.
  Track this open priority and the accumulated active directions in
  `docs/USER-FEEDBACK.md`; no build identity or acceptance is inferred.
- **Work resumed:** The user authorized continued system/game work after choosing
  the reference. Sol reports independent opening-only approval for revised design
  `7c0ea00706d98ef6ef46da0c6c1a6ced6a972aaca38e619444405f55f5a4101d`
  and is implementing the bounded prologue. Review artifact:
  `artifacts/cold-review-7e82fcf/RESONANCE-DESIGN-REVIEW-04.json`.
  The prior visual-feedback hold below is historical; runtime alignment and
  experience acceptance remain open. Sol will record actual candidate evidence.
- **Visual direction accepted, 28 September:** The user retained the graphic
  techno-fantasy utopia reference and requests an alive, expansive, captivating
  world worth exploring, with realistic lighting/physics. See
  `docs/ART-DIRECTION-REFERENCE-20260928.md` and its preserved reference image.
  This settles the leading visual reference, not runtime quality or an exact
  level layout. Reconcile the prologue/world design with this feedback and recheck
  the exact design gate before runtime work; old medieval interpretations and
  rejected filter-like variants are not the implementation target.
- **Earlier prologue design boundary, 28 September:** The resonance-trail treatment in
  `artifacts/experience-brief-20260928-v2.md` has a passing independent,
  prototype-only design review for canonical digest
  `076cef174f9134a3eb01ffa99bb2e696c86ae88830eba48dacb2e220240c7456`.
  That review permitted only `opening`; runtime alignment remained
  unassessed, and the old v5 review is preserved in
  `artifacts/cold-review-7e82fcf/LEARNING-DESIGN-REVIEW-v5.json`. See
  `docs/PROLOGUE-RESONANCE-PLAN-20260928.md`. The direct Sky Reach study and
  adopted `docs/GAME-GENERATION-OPERATIONS.md` informed this experiment; neither
  approves its experience quality. Runtime/art implementation was initially held
  for visual feedback; that hold is superseded by the resumed-work entry above.
  Preserve earlier critic findings, runtime evidence and saved learning identities.
- Current runtime repair is `063e3c1a000a1399dd5317f848f9b159d89b9346` on
  the development branch. The same reviewer's informed `a6d609d` recheck
  closed the ordinary status-placement case but returned **needs_revision**:
  after commitment, visible route-sign controls and physical signs no longer
  opened for inspection. Its separate report is
  `artifacts/cold-review-7e82fcf/informed-recheck-a6d609d/RECHECK-REPORT.md`
  (SHA-256 `58b737e752f4a88ee45c0ee61e029532ff00eea61e2dd52ab6aa92e62046626f`).
  The `063e3c1` repair permits read-only inspection after commitment while
  keeping staging and first choices locked. A selected sign remains reachable;
  the existing inspection sheet offers the other signs on phone. Enlarged
  readout values are included in the shared presentation simulation, and the
  shared session ledger no longer revives a stopped browser claim when a PID
  and loopback port are reused. These are worker repairs, not critic acceptance.
- The `063e3c1` worker's focused route replay passed after one intermittent
  command-response timeout on an unchanged first run. Adaptive phone play from
  the actual opening through tutorial and route saw wrong history/Moon,
  Moon-gate failure, today's-notice recovery, postcommit read-only Today/Old
  inspection, paused-prefix reload and Star output; captures and action trace
  are under `artifacts/worker-source-access-repair/`. That disposable browser
  and server are stopped. Build passed, 460 application tests passed (seven
  configured PostgreSQL skips), the full active browser sequence passed, and
  the 35-state draft presentation report passed with zero violations at
  `artifacts/presentation-budget-source-access-draft.json`. The exact committed
  source/tree `3dc2309f05ecaa2e792e7b8b90b43d02c0bf35af` then passed the
  full 35-state presentation gate with zero violations at
  `artifacts/presentation-budget-3dc2309.json`; the later status-only record
  does not change runtime source. Independent informed repair recheck is still
  pending. The original broader game appeal, relationship and art/world
  findings remain open; motion/audio and hosted entry remain unassessed.
- The independent Astra cold/warm review of
  `7e82fcf581e0d0ea486f5dec283799c7a7bcea94` returned **needs_revision**.
  Preserve `artifacts/cold-review-7e82fcf/{COLD-REPORT.md,WARM-COMPARISON.md,PRIORITIZED-FINDINGS.md}`
  unchanged (SHA-256 prefixes `75d47a5da6fb`, `02f98fee0353`,
  `d5ae7bc3e6be`). Its authoritative disposable learner export is in that
  folder. The later informed recheck of `af49886babc974ea3a33ae0b2be2dfc08a5da05f`
  also returned **needs_revision**: the complete tutorial request, one device
  insertion, and stable prefix/recovery play were observed, but the source/gate
  relationship was thin and pending source staging disappeared on reload.
  Its separate report is
  `artifacts/cold-review-7e82fcf/informed-recheck-af49886/RECHECK-REPORT.md`
  (SHA-256 `75d97315a9f34b5186631dca2df47a2420e3905a3ccc390407f50cdc0a5458b9`).
  The subsequent informed recheck of
  `b48a8ac32bf5cc0f78ade0aa7483a5d00b38277a` also returned
  **needs_revision**: pending-source reload/cancel, first-path direct Make,
  and Moon failure/recovery improved, but today's board hid the Sun mark,
  retry Make opened a second identical action, and fitted controls drifted
  from the device. Its separate report is
  `artifacts/cold-review-7e82fcf/informed-recheck-b48a8ac/RECHECK-REPORT.md`
  (SHA-256 `d6e7dd508d7ecf28bc532bef695f19fa2fc68a491e9d70a752608d4cf61d5de3`).
  The disposable review learner export is in that folder; 23 stored commands
  preserve first choices through Star output, while assessment remains draft,
  evidence absent and mastery unknown. Original cold/warm reports were not rewritten.
  The same reviewer's informed recheck of `c744f12dc38625a6b6daeee8db1beeae6c183c0a`
  closed the ordinary phone/desktop Sun-mark occlusion and duplicate retry action,
  but returned **needs_revision** for a source-status marker drifting below Zip
  after phone prefix reload and closed completed output. See
  `artifacts/cold-review-7e82fcf/informed-recheck-c744f12/RECHECK-REPORT.md`
  (SHA-256 `f03ea9db2944fb0acb1fe0f26db934b3c7f22f28f894d5dfd821d68b9c78b6d5`).
  Its separate read-only learner export preserves the first wrong history and
  Moon inference through Star output; assessment remains draft/unknown with
  zero evidence. The reviewer browser and disposable server were stopped.
- Shared boundaries now protect whole required content groups while fitting,
  including a previously shed ancestor and explicit cannot-fit reporting;
  an unfamiliar Harbor fixture proves a missing member fails. Live WebGL
  loss/restoration preserves opening and attempt state and gives explicit
  recovery; a materially different WorldSpec passes the same opening path.
  The active foundation browser gate includes that probe. The reviewer
  workflow now preflights every input required by its assigned claims,
  including sustained movement when needed.
- The approved `first-words-5` design changes only context-contrast and
  context-practice. Inspecting/staging a sign is reversible; one machine
  insertion commits it. Equal route framing avoids giving away the gate before
  inference. After a separate input-history and source-inference commitment,
  one deliberate Run advances the toy while every complete saved prefix can be
  paused, reviewed and resumed; reload returns paused. Speak remains a separate
  world action. The old v1–v4 snapshots, learning IDs, first choices and
  assessment/output separation remain pinned. Canonical design SHA-256 is
  `6efa8322088bcd0208fde8d723a3373f588c6a1f92f4809f25d514e1b8647f6d`;
  the same independent reviewer approved its structure and implementation
  gate in `artifacts/cold-review-7e82fcf/LEARNING-DESIGN-REVIEW-v5.json`.
  Runtime alignment is still unassessed.
- The `b48a8ac` repair scopes reversible source staging to the attempt and pinned
  package in browser session storage, with no new command or assessed choice.
  Cancelling and reloading clear or restore only that pending source. The
  shared boundary passes an unrelated Harbor source fixture. The authored
  mission recomposes its existing Moon, Sun and Star gates so all three marks
  can be compared from the junction; phone sign inspection is a temporary
  player-opened sheet below the gates, with the selected world sign highlighted.
  Wrong Moon output is labelled at the Moon gate, and its finished readout
  yields to the recovery signs. A committed source exposes **Make first word**
  directly at the machine, removing an extra reopen step.
- Worker verification on `b48a8ac`: build passed, 457 application tests passed
  (seven configured PostgreSQL skips), focused phone route replay passed
  staging/reload/cancel, insertion, inference, pause/reload, wrong route and
  recovery; the full 34-state presentation scenario passed with zero
  violations, including sign inspection and enlarged text. The full active
  foundation, opening, control, chapter, relay, readability and lifecycle
  browser command passed sequentially. A disposable adaptive phone play
  inspected the rebuilt junction and signs, reloaded an uncommitted old sign,
  committed a wrong history and Moon inference, saw the failed Moon route in
  the world, then inserted today's notice for recovery
  (`artifacts/repair-route-worker-play-2/`). That is implementation evidence,
  not a critic verdict. The exact-commit 34-state presentation report passed
  with zero violations at `artifacts/presentation-budget-b48a8ac.json`, but
  the informed reviewer findings above keep the experience gate open.
- The `c744f12` repair moves existing notice boards away from the
  compared gate marks, fits the machine action back to the physical device,
  folds an empty generated-history readout, and makes the retry world action
  dispatch the first word once even during a visual transition. A shared
  `probeWorldFeature` checks whether a declared world mark is on screen and
  actually hit at its rendered point, including DOM/nearer-world occlusion;
  an unrelated Harbor fixture and a deliberate foreground-board regression
  prove failures. The required presentation scenario now checks three marks
  at the ordinary junction, on phone/desktop and during source inspection.
  The sign sheet keeps complete meaning and both actions visible at 200% text
  within the unchanged budget. Exact `c744f12` full 35-state presentation
  passed with zero violations at `artifacts/presentation-budget-c744f12.json`.
  This is worker repair, not critic acceptance.
- Current status-placement repair folds committed source/support into the
  complete next-input world carrier when that carrier fits, so it remains
  visible with the request and generated prefix instead of duplicating below
  Zip. Once inference is committed and generation is underway, source prompts
  that cannot stay at their physical sign yield; the signs remain inspectable
  in-world and source prompts return for failed-route recovery. The shared
  presentation checker now measures a declared status/action edge gap; an
  unrelated Harbor fixture fails when status is painted far from its device.
  Focused live phone replay passed the critic's prefix-reload and closed-final
  counterexamples, including a 200% text fallback to source status and the
  player-opened complete input. Screenshots are
  `artifacts/route-retry-prefix-phone-draft.png`,
  `artifacts/route-retry-prefix-phone-200text-draft.png`, and
  `artifacts/route-retry-complete-phone-draft.png`. This is worker verification,
  not a new reviewer verdict.
- Previous `a6d609d` repair checks: build passed; 458 application tests passed (seven
  configured PostgreSQL skips); the focused route browser and full 35-state
  `c744f12` presentation scenario passed with zero violations. The full active
  browser sequence now passes foundation, opening, controls, physicality,
  chapter, situated route, relay, readability and lifecycle sequentially.
  Three earlier attempts
  to start an additional adaptive shared-harness session crashed at viewport
  setup before any game input; no session/browser/server survived. The earlier
  `b48a8ac` adaptive worker play and independent reviewer play are preserved,
  but they do not verify this new status-placement repair. Exact-commit
  presentation evidence and an informed reviewer recheck remain required.
- The accepted operational architecture direction is now documented in
  `docs/GAME-GENERATION-OPERATIONS.md`, with current candidate authority kept
  here and the user's supplied proposal unchanged. No provider, Level 2,
  deployment promotion or `main` merge is authorized by this repair.
- Next: reopen the integrated opening-to-Level-1 experience design before more runtime
  expansion. An independent informed repair recheck of postcommit source
  access remains pending; the original cold/warm findings stay needs_revision.
  The broader game appeal, relationship, art/world and learning gates need
  actual play and criticism under the revised design, with hosted entry/auth
  and motion/audio still unassessed. The user retains the final experience
  verdict. No Level 2, deployment promotion or main merge follows from worker
  checks.

## Candidate

- **28 September route-source inspection repair (unreviewed):** Runtime source
  `063e3c1a000a1399dd5317f848f9b159d89b9346`, pinned `first-words-5`.
  The exact runtime candidate is separate from subsequent documentation-only
  commits. Worker checks and unresolved criticism are recorded above.

- **26 September changed-case receiver checkpoint (unreviewed draft):** New
  `first-words-4` starts have three physical, dated notes at the receiver:
  Mira at 18:00 in the Loft, Mira moved at 18:20 to the Yard, and Tavi at
  18:30 in the Sun Court. Each note can be inspected and carried without an
  assessed action; explicit insertion commits only that source. The learner
  separately infers whether it locates Mira, sees **Meet** and **at** generated
  one at a time, then chooses among original input, latest piece only, and
  complete generated history before the next input is revealed. An irrelevant
  Tavi note can produce fluent **Meet at Sun Court** without a Mira reply;
  her later note produces **Meet at Bell Yard** and a local reply/light at the
  receiver. First decisions survive retries; predictions do not alter toy
  output. Existing v1–v3 snapshots and learning IDs remain pinned. A live
  390×844 adaptive implementation play inspected Tavi's note, found and
  repaired a carry control clipped above the screen, committed a wrong
  latest-piece history choice, reloaded, saw the no-reply result, recovered
  with Mira's later note, and saved Level 1. Trace/screenshots:
  `artifacts/repair-relay-play/`. `python manage.py build` passed and 447
  application tests passed (7 PostgreSQL skips). The focused phone/desktop
  relay browser check passed, including reversible staging, no-Mira source
  inference, generated-history visibility, reload and recovery. The full
  Level 1 chapter browser module subsequently passed its tutorial, wrong
  route/recovery, relay, fixed-context comparisons and 360/430/1280 variants
  with no page errors; report: `artifacts/level1-chapter-report.json`. Opening,
  tutorial, controls/physicality, 200% readability and hosted lifecycle
  browser groups also passed. An exact-code-SHA 25-state presentation report
  passed with zero violations at `3975442aea8d74a3205e6eadf973a98a8ce18143`;
  report: `artifacts/presentation-budget-3975442-rerun.json`. An earlier
  full run exposed one tutorial desktop focal overlap and a later intermittent
  sheet opt-in witness failure; the focal defect was fixed, affected subsets
  passed, and the subsequent full run passed. The implementation design gate
  allows this nine-step design, while runtime alignment remains unassessed.
  Independent fresh-context Astra review, its motion/audio evidence and user
  acceptance are open. This is not critic approval.

- **26 September route-machine checkpoint (unreviewed):** A new pinned
  `first-words-3` snapshot keeps existing v1/v2 attempts replayable while new
  Level 1 runs generate **Open** from the committed sign, pause before showing
  the assembled next input, record a first input-history choice, then reveal
  that Open joined the request and sign. The next separate choice asks which
  gate the supplied sign supports, including **no gate** for the parade note;
  this inference cannot change the toy's authored continuation. In diagnostic
  390x844 GUI play, the wrong unchanged-input choice survived reload, the
  parade/no-gate inference was correct even while the toy wrote a fluent Moon
  command, the gate stayed shut, and replacing the source with today's notice
  produced and opened the Star route without erasing first choices. The four
  choices now fit as an opt-in phone sheet at ordinary and 200% text, and the
  desktop card sits clear of Zip. `python manage.py build` passed; `python
  manage.py test` passed 444 tests (7 PostgreSQL skips); the focused route
  browser check passed; and the three-state phone/200%-text/desktop
  presentation report passed with zero violations. Trace/screenshots:
  `artifacts/repair-inference-play-2`; budget report:
  `artifacts/repair-route-presentation-result.json`. The broad Level 1 chapter
  script reached the route/recovery/relay/ending path but stopped in an
  auxiliary hint assertion that still used a broad selector; that assertion
  was narrowed and rechecked by the focused browser run, not by a new full
  chapter rerun. At that checkpoint, changed-case relevance/recency and full
  generated-history alignment remained open; the receiver repair above now
  addresses them. Independent cold review, exact-candidate full presentation
  and user acceptance remain open. This checkpoint is not critic or release
  approval.

- **26 September implementation progress (unreviewed):** Level 1 route boards now
  open an object-local inspection with their full sign text. The player can stage
  one sign and change it before carrying it to the message machine; only the
  explicit insertion records the existing authoritative `scan-*` action. On a
  phone, insertion returns to the world readout so the complete supplied sign
  appears before the destination prediction. Existing saved game snapshots and
  learning IDs were not changed. This is one bounded interaction repair under
  the approved design, not full nine-step runtime alignment or readiness.
  Build and 15 episode tests passed. Live 390x844 diagnostic play inspected,
  restaged, inserted, changed camera and reloaded the committed source. Focused
  presentation checks passed with zero violations across 10 desktop-prefix and
  five phone states (including 200% text). The earlier full Level 1 module
  passed before the phone handoff repair; its post-repair rerun passed the new
  source/recovery path but timed out waiting for a later relay response in an
  extra transfer trial, so that later path is not reverified by the rerun.
  Full critic review, complete presentation report and user acceptance remain
  open. The user has explicitly requested an unreviewed GitHub/Render progress
  preview of this repair; deployment is a separate action and is not readiness.

- Development branch `docs-readthrough-20260921`; prior cold-reviewed repair
  commit `38e88f1`. `main` remains the canonical development destination.
  This newer implementation is not cold-reviewed or merged; the experience
  remains in `needs_revision`. GitHub `deploy/render-supabase` was separately
  advanced to the earlier `bcf6c4f` progress snapshot after explicit user
  authorization, but automatic approval review rejected the Render trigger.
  The live site remains on `74455fd7`; see
  `docs/experiments/20260926-user-requested-progress-preview.md`.
- The candidate repairs the cold critic's missing tutorial input/history with a
  carried, world-anchored readout; adds a reachable Level 1 speech station;
  makes its action visibly say OPEN ENGINE; and compacts phone markers without
  shortening the learning clues. The optional panel remains available.
- The system now enforces a visible learning carrier before the next action,
  checks its presence on narrow and desktop states, measures touch-control and
  informational coverage separately, and refuses a prose-only budget raise.
  The play harness re-applies and verifies viewport size on every step, persists
  resize, bounds its frame probe, records browser ownership and verifies cleanup.
- A fresh-context Astra completed an unprimed 390x844 GUI playthrough on frozen
  `38e88f1`, then a separate design-intent/Breath-of-the-Wild calibration report.
  It rated the candidate `needs_revision`; neither report is a readiness approval.
- Commit `d088c1b` changed the learning design without updating its prototype
  review. That stale record is archived at
  `design/reviews/20260926-stale-prototype.json`. The current nine-step design
  was revised against the cold/warm findings and independently approved for
  **implementation** at digest `9b1ba9a9d80c4be1c73a984b3a522181c366f6d21cbc0fa1a5d8171a8bd7d2b5`.
  `design/review.json` is current; `python manage.py design-gate --stage
  implementation --review design/review.json` passes. Runtime alignment remains
  unassessed. A new `implementation` design gate and independent CI job prevent a
  prototype-only or stale review from authorizing the full journey while
  technical tests remain runnable.

## Evidence on or leading to this candidate

| Claim | Status |
| --- | --- |
| Build and design structure | `python manage.py build` passed in a clean worktree at frozen `38e88f1`; learning-design quality and runtime alignment remain unassessed by that structural command. |
| Revised learning design | The full implementation-stage review passes for the current design digest, not the older game. It specifies world source acquisition, explicit inspect/stage/commit, a no-gate inference for irrelevant route text, and a changed case separating relevance/recency and complete generated history. The existing runtime has not been aligned or replayed against this design. |
| Application tests | 440 tests passed with 7 PostgreSQL skips in a clean worktree at frozen `38e88f1`; the skipped tests need a real disposable PostgreSQL URL. |
| Active browser groups | All six groups passed sequentially on the code that became `38e88f1`: opening, tutorial, controls/physicality, chapter, 200% readability and hosted lifecycle. A transient tutorial reload heading required a bounded 30-second wait; the saved LOOK step then appeared and passed. |
| Presentation budget | The required full 25-state `--candidate 38e88f1` report passed with zero violations in a clean worktree. Tutorial phone: 19.3% total, 13.6% informational; Level 1 first decision phone: 19.2% total, 13.6% informational, all 3 route carriers visible. Report: `artifacts/verify-96/artifacts/presentation-budget-38e88f1.json`. |
| CPU/GPU review | Direct3D 11 identified the Intel UHD GPU and measured about 2.2 CPU cores plus 36% GPU on a 390px active scene. Bounded SwiftShader comparison used about 8.3 CPU cores and 0% measured GPU; its WebGL renderer query did not complete, so these are workload samples rather than a same-frame benchmark. The GPU switch improves responsiveness but moves work to the GPU; the self-ending frame probe and reliable process cleanup remove avoidable work/leaks. |
| Browser harness integrity | A real `start` said 390x844 while a later `step` saw 484px wide. Reapply-on-step repair was verified across separate commands: 390x844, then 360x800 after resize, still 360x800 on the next connection. A direct Windows `start` sometimes stalls at CDP; an empty PowerShell pipeline has launched it, and failed starts are now cleaned up. This host-specific launch gap is not resolved. |
| Experience review | One prior fresh-context Astra pass rated pre-repair `96f7d81` needs revision. A prior focused repair replay and retry hit usage limits before judgment; the owned browser was stopped. The new fresh-context Astra completed tutorial and Level 1 on exact `38e88f1` through GUI clicks, movement and camera drag. Its immutable cold report (`artifacts/verify-96/artifacts/cold-gui-world-retry/COLD-REPORT.md`) and separate warm report (`WARM-COMPARISON.md`) find a clear but mostly stationary panel-driven game, weakly discriminating transfer, crowded phone focal hierarchy and muted ending. Scores: story 6, art/world 6, gameplay 6, observed controls 7, tutorial 7, chapter/agency 5, learning 5, phone presentation 4; physicality, continuous prologue motion and audio unassessed. This is a `needs_revision` review, not schema-v2 readiness. Native window attachment failed, so the reviewer used the documented live browser harness with inspected 390x844 PNGs and a preserved action trace; session stopped. |
| User acceptance | Not yet obtained; the user's earlier rejection remains the final human verdict. |

## Next gate

1. Have one fresh-context Astra reviewer play the exact new candidate cold
   before seeing design intent, then judge story, art/world, gameplay and
   learning separately against the observed opening, physicality, source
   choices, recovery, relay and local reply. Listen to audio and inspect motion
   where available; mark anything not observed unassessed.
2. Repair any blocking findings, repeat affected technical/presentation gates,
   then obtain a full critic record and
   user review. Merge reviewed development work into `main` when ready. No Level 2
   or deployment promotion before the existing review and user gates.
