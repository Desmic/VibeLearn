# Animation at the frontier: what this project should adopt (task AR1)

20 December 2026. Brief: `docs/briefs/task-AR1.md`, on Desmic's word ("you can use free animations, blender, infer
animations off of videos etc., do some Research"). Research by an Opus worker on Desmic's PC, reading public pages only.
**Nothing was installed, downloaded, signed up for or tested.** Every claim is marked **Source [n]** (list at the end,
with dates) or **Inference**. Where a page refused the reader, the claim rests on a search-engine summary and says so.
Builds on `docs/CHARACTER-TOOLS-RESEARCH-20261218.md` (models and rigging; not repeated here).

## 1. The answer in one paragraph

We are not starting from nothing, and the motion is not all hand-written: Zip v3, Mira, the old man and the townsfolk
already play **captured motion from the Quaternius Universal Animation Library (CC0)**, baked by `tools/bake-ual.js` onto
our shared 17-bone names, with code laid on top. The trouble is that only **15 of the library's 43 clips** were baked,
there is no acting among them, and the clips are blended by hand-set weights (no additive layers, no inertial
blending). So adopt three things. **(1) Widen the free library now:** bake the other 28 UAL1 clips, the free part of UAL2
(CC0, January 2026, 130+ clips in the full pack) and Mixamo (free, commercial use allowed, raw files kept out of git),
through one baker that takes any humanoid file and a bone map. **(2) Capture the acting:** Desmic acts each film moment
to his phone. The body goes through a model whose licence allows a commercial game: NVIDIA's GEM-X (Apache code,
NVIDIA Open Model weights, Apache body model). If it won't fit the 6 GB card, use a hosted tool on a paid month. The face
comes from the same video through Google's MediaPipe Face Landmarker (Apache-2.0, 52 standard shape weights, runs in the
browser). The mouth comes from our voice clips through Rhubarb Lip Sync (MIT). **Avoid anything built on SMPL or
SMPL-X** (GVHMR, WHAM, AMASS and most text-to-motion research). Their body-model licence forbids making commercial
artefacts. **(3) Make it read as alive in the engine:** inertial ("dead") blending between clips, an additive breath and
weight layer, foot locking, eyes that dart and lead turns, springs on hair and cloth, and faces pushed and held in the
Arcane way. Text-to-motion (NVIDIA Kimodo, under 3 GB of graphics memory) is a useful filler, not the main line.

## 2. A pipeline for this project

Times are estimates (Inference). "Worker" means a worker on this PC with no account and no payment.

### (a) Zip's body

| Step | Tool | Licence (decides shipping) | Cost | Time | Needs Desmic? |
|---|---|---|---|---|---|
| 1. Bake the remaining 28 UAL1 clips (crouch, kneel-and-fix, hit reactions, push, sit enter/exit, spell enter/idle/cast, swim, torch idle) | `tools/bake-ual.js`, the library already on disk (`assets/third-party/quaternius/ual/UAL1_Standard.glb`) | CC0 [1][2][3] | free | 2 h | no; worker today |
| 2. Turn the baker into a general one: any humanoid GLB/FBX/BVH + a bone-map file (JSON) -> our 17-bone JSON, fingers optional | three.js in a page, the same world-space delta method `bake-ual.js` uses | ours | free | half a day | no; worker today |
| 3. UAL2 Standard (free part of 130+ clips, January 2026) | Quaternius | CC0: "Free to use in personal, educational and commercial projects" [1] | free | 2 h after download | a download (record in `public/kits/LICENSES/`) |
| 4. Mixamo for what the CC0 sets lack (turn-in-place, stop, start, gestures, sad/happy idles, looking around) | Mixamo web | "royalty free for personal, commercial, and non-profit projects" [4]; raw files may not be redistributed [5] | free | 1 h per batch of 10 | **an Adobe ID**, his to make; raw FBX stays in git-ignored `assets/third-party/` (AGENTS.md) |
| 5. In the engine: inertial blending, additive breath, foot lock, eye lead, springs (section 4, Q6) | three.js 0.186 (`AnimationUtils.makeClipAdditive`, `subclip` [31]) and our own code | ours; `@pixiv/three-vrm-springbone` is MIT if wanted [34] | free | 2 to 3 days | no |

### (b) The people and the Warden

- Mira, the old man and the townsfolk already use the same 17 bone names with identity rests (`real-people.ts`,
  `townsfolk-rig.ts`, PM1 notes), so every clip baked for (a) drives them with only the hip-height scale they already
  apply. They currently use 3 or 4 clips (Idle, Talk, Stroll, Interact); give each person 2 or 3 idles of their own
  (weight shift, arms crossed, hand at chin) from step 3 or 4, and their one authored performance from (d).
- The Warden (`warden.json`) has different names (Root, Spine1-3, ShoulderL, UpperArmL, ForeArmL, ...) and no legs, only
  hem bones. Give the baker a second bone map for him: upper body only, the hem on springs. Worker, half a day.

### (c) Faces

| Step | Tool | Licence | Cost | Needs Desmic? |
|---|---|---|---|---|
| 1. A face pose library by hand: 8 to 10 pushed, held expressions per character, built from the existing shapes plus brows, lids, head and chest (Arcane: a reference folder of expressions, pushed then toned down [39]) | Blender, our scripts | ours | free | his eye on the sheet |
| 2. Add shapes to the people (they have 5: smile, open, press, browUp, browSad); Zip has 18. Target about 12 for people: squint, sneer, frown, lip corners down L/R, cheek raise, jaw sideways | `build_person.py` | ours | free | no |
| 3. Face from video: his phone clip -> 52 weights per frame -> mapped onto our shapes -> a baked track | MediaPipe Face Landmarker, in a browser page or Python [28] | Apache-2.0 (model card) [28] | free | **filming himself** |
| 4. Mouth from voice: each voiced line's clip -> mouth shapes with timing | Rhubarb Lip Sync (offline command line) [30] | MIT [30] | free | no |
| 5. Optional, richer: speech to full-face weights (ARKit-style) | NVIDIA Audio2Face-3D SDK [29] | SDK MIT; models "NVIDIA Open Model" [29][22] | free | no; heavier to set up, Windows not confirmed |

### (d) The film's acted moments

1. Shot list from the scene sheets (`docs/DIRECTING.md`): each moment, 3 to 10 s, one person.
2. **Desmic acts each to his phone**: landscape, 1080p, whole body in frame, camera at chest height 2 to 3 m away, plain
   wall, fitted clothes, 2 to 3 s of neutral stance before each take, 2 to 3 takes (capture advice from a vendor guide [36]).
   A second clip close on the face for (c) step 3. About an hour for a level's moments (Inference).
3. Body from the video. **First choice, local and licence-clean:** GEM-X [20] (code Apache-2.0, weights under the NVIDIA
   Open Model License, "Models are commercially usable" [22]; body model SOMA, Apache-2.0, "ready for commercial use"
   [21]). Its graphics-memory need is not published; the card lists an A100 [20]. Whether it fits 6 GB is the first thing
   to learn. **Fallbacks:** Rokoko Vision free plan, 30 s a month, FBX only, no fingers [6] (commercial use of video
   output not stated: weak); Move One, 30 free credits once, then $18 a month [13] (output terms not readable: the EULA
   page was 404); DeepMotion only on a paid plan, because "Freemium accounts are available for personal, non-commercial
   use" [12].
4. Clean in Blender 5.2 (installed: `E:\Program Files\Blender Foundation\Blender 5.2`, not run): low-pass filter on the
   curves (a vendor guide suggests about 8 Hz, keeping the sharp keys [36]), lock the feet on contact frames, trim, retime
   0.85 to 1.15x [36]; then push the poses by hand (bigger silhouette, a held beat) because captured motion reads as
   realistic, and Arcane chose keyframing to exaggerate [39].
5. Bake through the general baker (a, step 2) to our bone JSON; play as a one-shot action blended in and out.
6. Watch it on the RTX with sound; Desmic judges.

## 3. The first three experiments (each about half a day)

1. **Widen the library (worker, today, free).** Bake all 43 UAL1 clips through a generalised `bake-ual.js` with a
   bone-map file, plus an upper-body map for the Warden. Put on Zip, Mira and the old man in a test scene: crouch idle,
   kneel-and-fix (the old man at his glass lilies), hit reactions (the Warden's blow), spell enter/idle/cast (speaking a
   word into being), sit enter/exit. **It worked if:** every clip plays on all three without broken shoulders or
   wrists (compare with the A-pose conversion in `zip-v3.ts`). Each is filmed on the RTX at 844x390. At least four new clips
   are worth keeping in the level, by Desmic's eye.
2. **Face from a phone video (needs one 20 s clip of Desmic acting).** A page runs MediaPipe Face Landmarker
   (`outputFaceBlendshapes`, VIDEO mode [28]) over the clip, maps the 52 weights onto Zip's 18 shapes and the people's
   shapes, with a gain and a hold, and bakes a track. **It worked if:** a sheet of 7 stills (neutral, delight, wonder, joke,
   effort, loss, resolve) taken from the driven face is told apart by a fresh viewer better than today's sheet
   (`quality/zc4/21-sheet-expressions-close.png`, where effort, loss and resolve were hard to tell apart).
   Also run Rhubarb on two voiced lines and watch the mouth match.
3. **Body from a phone video, licence-clean (needs a 10 s clip of Desmic; installing GEM-X is a worker's step).**
   Run GEM-X on the RTX 3060. If it does not fit 6 GB, note the error and run the same clip through Rokoko Vision's free
   30 s. Convert the SOMA output to our 17 bones with the baker and play it on Mira. **It worked if:** it runs, the
   motion is recognisably his, the feet slide less than about 3 cm while planted after cleaning, and it beats the UAL Talk
   idle for that moment in a side-by-side film.

Optional fourth: Kimodo (text to motion, SOMA, "under 3 GB" with the text encoder on the CPU [23]) for five filler
moves ("an old man straightens slowly with a hand on his back"); keep the ones that beat the library.

## 4. Findings by question

### Q1. Free motion we may ship

- **What we already have.** `public/characters/zip-ual-clips.json` is the Quaternius Universal Animation Library 1,
  Standard (free) tier, CC0, downloaded 29 Sep 2026, baked by `tools/bake-ual.js` onto Zip's old rig names (Source [3]:
  the repo's own `LICENSES/README.md` and the file's `meta`). 15 clips: Dance, Idle, Talk, Interact, Jog, JumpStart/Loop/Land,
  PickUp, Roll, SitIdle, SitTalk, Sprint, Stroll, Walk. The library on disk holds **43** (Source [3], read from the GLB's
  header): the other 28 include Crouch idle and walk, Fixing_Kneeling, Hit_Chest, Hit_Head, Push, Sitting_Enter/Exit,
  Spell_Simple Enter/Idle/Shoot/Exit, Swim, Idle_Torch, Death, combat and pistol. They already drive Zip v3 (with an
  A-pose conversion, `zip-v3.ts`), Mira and the old man (`real-people.ts`), and the townsfolk (`townsfolk-rig.ts`). So
  **yes, its clips can drive the new rigs; they already do** (Source: the code, read today).
- **UAL1 page** (dated March 2025): 120+ animations in the full pack; "A portion of the kit is completely free"; CC0;
  UE/Godot/Unity humanoid rig; FBX, GLB, Blend (Source [2]). **UAL2** (January 2026): 130+ animations, combat combos,
  parkour, farming, fishing, zombie locomotion; CC0; the free share not stated (Source [1]). A news summary puts the free
  share at roughly 60-70% (weak). Idles with weight, gestures and acting are not named on either page: expect
  locomotion and actions, little acting (Inference).
- **Mixamo.** Adobe's FAQ (page refused the reader; wording from a search summary): characters and animations may be used
  "royalty free for personal, commercial, and non-profit projects", and creating video games is listed (Source [4]).
  A community FAQ (2022) adds that raw files may not be distributed, no attribution is needed, and machine-learning
  training is the one barred use (Source [5]). Not available to Enterprise IDs or China country codes (search
  summary, weak). Skeleton: `mixamorig:` names, T-pose; maps to our 17 bones directly (Inference). The largest free set
  of everyday acting (gestures, reactions, emotional idles) among those checked (Inference from known catalogue;
  not counted today).
- **Rokoko Motion Library.** About 150 free moves since 2020, "licensed for use in commercial projects" (2020 press;
  Source [7]); the pricing page says free and low-cost assets may be used "including commercial ones" (search summary).
  Needs a Rokoko account and their Studio app (Inference). Older evidence: medium.
- **ActorCore (Reallusion).** Content EULA updated 1 Nov 2026: commercial games allowed when "fully integrated, compiled, or
  packaged into the final application"; redistribution of the files barred; AI training barred (Source [8]). Free set
  was about 32 motions in 2022 (weak, old). Needs an account.
- **Meshy, Tripo, Tencent HY 3D libraries.** Meshy: 500 to 600+ humanoid presets; free-plan output is CC BY 4.0 (credit
  needed), paid is private (Source [11], vendor pages via search). Clips come on a Meshy-rigged copy of the model and
  would need retargeting to our rig (Inference). Tripo: 90+ presets, retarget $0.10 (earlier research, Dec 18). Tencent:
  an auto-rig API and "motion templates (walk, run, jump)" exist, commercial terms not found (Source [42], weak).
  None is better than Mixamo for acting (Inference).
- **Public motion capture.** CMU's database: "free for all uses", may go into products sold, not resold as data (Source
  [9], search summary). **AMASS, which repackages CMU and others, is non-commercial** (Source [10]); take CMU from CMU.
  CMU's data is old and noisy, so it is useful for odd actions only (Inference). Anderson Rohr's 134 free mocap moves
  (Sept 2026) were reported, but their licence was not readable (the page gave 403).
- **Skeleton mapping.** Every library above is a humanoid of 20 to 70 bones. Our baker's world-space-delta method already
  handles a different rest pose. It needs only a name map and a child bone for each bone's direction (Source: `bake-ual.js`).

### Q2. Motion from video

**(a) Hosted** (none tested):

| Tool | Free | Output licence | Notes |
|---|---|---|---|
| Rokoko Vision 3.0 | 30 s of video a month, FBX, no fingers [6] | not stated on the page; free plan "export and use ... including commercial" is library wording [7] (weak) | single camera; dual camera being retired [6] |
| Move One (phone app) | 30 credits once (1 credit = 1 s, Gen 2 = 2), 30 s clips; Starter $18/month for 60 credits [13] | EULA page 404; a legacy EULA says the user owns outputs (search summary, weak) | iPhone app per store listings; Android not checked |
| DeepMotion Animate 3D | 60 s a month; face and hands +0.5 credit/s; FBX, BVH, MP4, GLB (custom characters) [12] | **free is "personal, non-commercial use"** [12] | paid starter about $15/month per third-party listings (weak) |
| QuickMagic | about 50 s a month, hands claimed | official page unreachable; third-party listings only (weak) | |
| Uthana (video and text) | free tier figures disagree | "paid usage includes commercial use" (search summary of its pricing page) [26] | |
| Autodesk Flow Studio (was Wonder Studio) | 300 credits a month, 720p | commercial terms of the free plan not found [41] | outputs mocap via USD |

**(b) Open models on this PC** (6 GB RTX 3060 Laptop):

- **GVHMR**: its own "Project Registration License"; commercial use only for health and quality-of-life projects, by
  the summary of the licence file (Source [15]); and it needs SMPL/SMPL-X. **Not for us.**
- **SMPL-X body model** (used by GVHMR, WHAM, TRAM, AMASS, many others): "for the sole purpose of performing
  non-commercial scientific research"; commercial use includes "production of other artifacts for commercial purposes"
  (Source [16]). A commercial licence goes through Meshcapade, about €2,000 a year for the smallest tier (Source [17],
  search summary). One post says Epic bought Meshcapade in February 2026 (single source, unverified). **This is the
  trap**: a game animation made with an SMPL-X pipeline is such an artefact (Inference, plain reading).
- **NVIDIA GEM-X** (news 21 Oct 2026, weights 30 Oct 2026): body motion from monocular video, world-space, 77-joint SOMA
  skeleton, hands as a separate model, optional contact/IK post-processing for feet (Source [20]). Code Apache-2.0;
  weights NVIDIA Open Model License, "ready for commercial or non-commercial use" (Source [20]); the licence:
  "Models are commercially usable." "NVIDIA claims no ownership rights in outputs." (Source [22], 24 Oct 2025); SOMA:
  "SOMA is released under the Apache 2.0 License" (Source [21]). Hand weights come from a separate gated repository (account
  needed) (Source [20]). Memory not stated, tested on A100; Windows not stated; output is PyTorch `.pt` files (Source [20]).
  **The best licence fit found; whether it runs on 6 GB under Windows is unknown.**
- **Meta SAM 3D Body** (19 Nov 2025): single images only, body, feet and hands, on the MHR rig (Source [18]). The SAM
  License grants a "non-exclusive, worldwide, non-transferable and royalty-free" licence with no non-commercial clause;
  military uses are barred (Source [18]). MHR is Apache-2.0 (Source [19]). It is usable for key poses from stills, but per-frame
  video would jitter without smoothing (Inference).
- Not checked today: WHAM, TRAM, PromptHMR, 4DHumans (all SMPL-based as far as known: Inference), FreeMoCap.

**(c) Quality to expect.** Vendor sources claim single-camera tools reach "80-85%" of optical capture once cleaned up in
Cascadeur, and that joints land within 2-3 cm (Source [36]; the vendor sells tools, so treat this as weak). Hands are
coarse from one camera, and Rokoko needs gloves for fingers (Source [36], [6]). Quality drops when the actor turns away (Source [36]). Cleaning:
a low-pass filter, foot contacts locked, and a physics pass (Cascadeur's AutoPhysics; its free plan is non-commercial and exports
only its own format; Indie $19/month under $100k revenue: Source [27]). Faces come from a separate capture. A Reallusion
article (2 Apr 2026) recommends mixing captured upper body with library locomotion (Source [37], summary only).
For acting, expect the timing and the posture to carry over well. Expect fingers and small face movement to be lost,
and the motion to feel realistic rather than pushed (Inference). Plan a hand pass over hands and key poses.

**Video made by a video model from storyboard panels.** A 2026 paper (R-DMesh) animates a 3D mesh from clips a video model made.
Its authors note self-intersections and weaker plausibility on unusual subjects (Source [40], summary). A vendor states
the obvious caveat that a generated video has no rig and is only a reference (summary). **No shipped game found doing
it.** Inference: generated people drift in identity, swap limbs and break contact, and those are the very things
mocap from video is worst at. Use it for previs and blocking. The output terms of the video model would also need
checking. Desmic acting the moment is cheaper and truer.

### Q3. Motion from words

- **NVIDIA Kimodo** (released 16 Mar 2026; news to 15 Oct 2026): text plus constraints (keyframes, end-effectors,
  2D paths). SOMA variants are under "NVIDIA Open Model". **The SMPL-X variant is an "NVIDIA R&D Model"**, so avoid it.
  About 17 GB of memory with the text encoder on the GPU, **under 3 GB with `TEXT_ENCODER_DEVICE=cpu`** (Source [23]).
  It predicts 30 joints with little hand detail and expands them to 77 (Source [23]). `kimodo_convert` writes BVH (Source [23],
  search summary). Some models are trained on BONES-SEED, whose own licence is gated and was not read (weak). Weights
  are NVIDIA Open Model either way. A paid third-party Blender bridge claims Blender 5 ships the BVH importer turned off
  (Source [24], weak).
- **Tencent HY-Motion 1.0** (30 Dec 2025): "tencent-hunyuan-community" licence, **24 to 26 GB minimum**, so it does not
  run here (Source [25]). Whether it carries the EU/UK exclusion of Tencent's other community licences was not confirmed.
- Hosted: DeepMotion SayMotion (5 credits a month free), Uthana (commercial use on paid plans) [26], Meshy text-to-motion
  (humanoid) [11], Cartwheel (terms not found). Quality judged from demos only: good for generic actions, weak for
  subtle acting (Inference).

### Q4. Faces

- **From video.** MediaPipe Face Landmarker gives 52 expression weights from 0 to 1 per frame. Its names are in the ARKit
  style (browDownLeft, browInnerUp...). It has a VIDEO mode and an npm package for the browser (Source [28]). The model card
  is Apache-2.0, and surveillance is out of scope (Source [28]). It works on any phone's video, including Android (Inference).
  Live Link Face and MetaHuman Animator are Unreal tools (Source [36]); Desmic's phones are Android, which keeps them out
  (Inference).
- **From voice.** Rhubarb Lip Sync: MIT, offline, wav in, mouth shapes with times out (Source [30]; latest release number
  unverified). NVIDIA Audio2Face-3D: SDK MIT, models under the NVIDIA Open Model License, output can be blendshape weights;
  Maya and Unreal plugins, no Blender, Windows not confirmed (Source [29]).
- **By hand.** Arcane (Fortiche) chose keyframing over mocap for control and exaggeration. They kept a folder of expression
  and pose references, admitted pushing too far and toning down, and had a department that sculpted face shapes
  (Source [39]).
- **Readable at game distance.** At the play camera Zip's face is about 15 px (ZC4 notes), so a face cannot carry a feeling
  there. Head angle, chest, arms and timing must carry it, and the face is for the close shot the camera already
  makes when the player stops (DIRECTING point 2) (Inference). Distinct expressions differ in **brows and lids first**,
  then the mouth's corners. Effort, loss and resolve were confused because they share a set mouth and lowered brows
  (Inference from the ZC4 sheet). Each feeling needs one unique silhouette cue (loss: head and shoulders drop; resolve:
  chin up, chest open; effort: shoulders up, a lean) (Inference).

### Q5. Getting it onto our rigs

- **Blender 5.2** is installed (folder name). No built-in retargeter was found in the 5.1 or 5.2 notes (Source [35],
  search summary; absence of evidence). Free add-on: "Retarget" (KBS-DEV), a GPL fork of Expy Kit for Blender 5+, 5.1.1 of
  13 Jul 2026; one review says it broke on 5.1 (Source [35], summary; the page refused the reader). Rokoko's free add-on
  needs a login and may lag Blender releases (summary, weak).
- **Recommendation (Inference):** keep retargeting **offline in our own three.js baker**. It is proven on all four of our
  rigs, it is scripted, and it writes compact JSON (the 15-clip file is 374 KB). Use Blender only to clean curves and to
  convert FBX or BVH to GLB.
- **Run time.** three.js has `SkeletonUtils.retargetClip`, but users report poor results across differing rests and bone
  rolls (Source [32]), so do not retarget at run time. `AnimationUtils.makeClipAdditive` and `subclip` exist (Source [31])
  for additive layers and trimming. Our code blends by setting weights; it does not use additive mode or `crossFadeTo`
  (grep of `src/`, today).
- **Size.** 15 clips at 30 fps of quaternions take 374 KB as JSON (measured today). Quantising to 16-bit, or packing as
  glTF animation with meshopt, would cut that several times (Inference).

### Q6. What reads as alive beyond clips

- **Inertial ("dead") blending**: carry the outgoing pose's velocity forward and fade into the new clip. This avoids the
  floaty look of crossfades and the knee pops of offset methods (Source [33], Holden, 25 Feb 2023). Unity and Unreal
  both ship inertial blends (search summary). **We lack it.**
- **Additive layers**: breath, weight shift, a look-around, shoulders lifted by a feeling, laid over any clip with
  `makeClipAdditive` (Source [31]). We have code-driven versions in `zip-motion.ts` and `people-acting.ts`, not
  additive clips (Inference from code).
- **Look-at with eye darts**: eyes lead the head, which leads the chest, with small quick saccades and blinks on gaze shifts. ZC4
  added eye lead and held looks for Zip (ZC1 notes). The people have `lookAt` (Inference; not checked in detail).
- **Foot planting**: two-bone IK lock on contact frames, so turning and stopping do not slide. **We lack it**
  (Inference: no IK found by grep).
- **Springs**: Zip's crown locks and scarf, and the people's cloth chains, are on springs already (ZC4, PM1 notes).
  `@pixiv/three-vrm-springbone` is MIT if a ready one is wanted (Source [34]).
- **Anticipation and settle**: a counter-move before a turn or reach, and an overshoot after. Author it into one-shots (Inference).
- What the admired games do: no primary source found for BotW/TotK animation tech (search came back empty). Treat
  "physics-aware procedural layers over a modest clip set" as Inference, not a cited fact.

### Q7. The frontier: small teams in 2026

Evidence is thin; no named solo or small team's 2026 film-quality pipeline was found in primary sources.

- Sandfall (Clair Obscur: Expedition 33) captured with an inertial suit (Xsens) in the office, at home and in rented
  rooms, re-shooting missing moves themselves (Source [38], the vendor's case study). The credits show outsourced
  animation and capture (search summary). The approach is cheap compared with a capture stage, but the suits cost thousands (Inference).
- Indie guides in 2026 describe phone video, a hosted AI capture tool, cleanup and library locomotion (Sources [36][37], both
  from vendors).
- Arcane: keyframed, exaggerated, and built from an expression reference library (Source [39]).
- Text-to-motion from NVIDIA (Kimodo) and video-to-motion (GEM-X) appeared this year with commercially usable
  weights (Sources [20][23]). That is new since the November research in `CHARACTER-PIPELINE.md`.

## 5. Not checked, and the risks

- **Licences (the main risk).**
  - SMPL/SMPL-X-based tools: their output may not ship without a commercial licence [16].
  - Rokoko Vision and Move One free outputs: commercial terms were not readable [6][13].
  - DeepMotion free plan: non-commercial [12].
  - Cascadeur free plan: non-commercial [27].
  - Meshy free plan: CC BY (credit needed) [11].
  - Mixamo: no redistribution of raw files, no ML training [5]. Adobe's own FAQ page refused the reader, so its wording is a search summary [4].
  - ActorCore: an Enterprise licence for DLC [8].
  - BONES-SEED (behind some Kimodo models) and the GEM-X hand weights: licences gated, not read.
  - NVIDIA Open Model: ship its notice file if we ever ship the model itself (not needed for baked clips) [22].
  - **Before shipping any clip, record its source and licence in `public/kits/LICENSES/` (AGENTS.md).**
- **Hardware.** GEM-X's and Audio2Face's memory and Windows support are unknown. Kimodo's "under 3 GB" figure is the
  project's own claim [23].
- **Not opened.** Move One EULA (404), Adobe helpx (403), the Blender extensions page (403), CG Channel (403),
  QuickMagic's site, the BONES-SEED licence, Tencent's hosted terms, and the free content lists of Rokoko and ActorCore.
- **Not tested at all.** Nothing was run. Quality statements are vendors' claims or Inference.
- Not covered: WHAM, TRAM, PromptHMR, FreeMoCap, the Android Live Link path, Cartwheel's terms, physics-based
  character controllers.

## 6. Sources (read 20 Dec 2026; page dates where shown)

1. Quaternius, Universal Animation Library 2 (January 2026). https://quaternius.com/packs/universalanimationlibrary2.html
2. Quaternius, Universal Animation Library (March 2025). https://quaternius.com/packs/universalanimationlibrary.html
3. This repo: `experiments/bellweather-arcade/public/kits/LICENSES/README.md`, `public/characters/zip-ual-clips.json`,
   `tools/bake-ual.js`, `assets/third-party/quaternius/ual/UAL1_Standard.glb` (43 animations, read from its header), `src/zip/zip-v3.ts`,
   `src/people/real-people.ts`, `src/townsfolk-rig.ts`, `public/characters/warden.json`, `zip-v3.json`.
4. Adobe, Mixamo common questions (page 403; wording from a search summary, undated).
   https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
5. Adobe Community, "Mixamo FAQ - Licensing, Royalties, Ownership, EULA and TOS" (29 Sep 2022).
   https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400
6. Rokoko, Vision 3.0 product page (undated). https://www.rokoko.com/products/vision
7. Rokoko pricing (search summary) https://rokoko.com/pricing/ ; CG Channel, 150 free moves (19 Mar 2020)
   https://www.cgchannel.com/2020/03/get-150-free-mocap-moves-from-rokokos-motion-library
8. Reallusion Content EULA (updated 1 Nov 2026). https://www.reallusion.com/Content/EULA/EULA.htm
9. CMU Graphics Lab Motion Capture Database (search summary). https://mocap.cs.cmu.edu/
10. AMASS licence (search summary). https://amass.is.tue.mpg.de/license.html
11. Meshy animation guide and auto-rigging page (search summaries, undated). https://docs.meshy.ai/en/webapp/guides/animate ;
    https://www.meshy.ai/features/ai-auto-rigging
12. DeepMotion FAQ (undated). https://deepmotion.com/faq
13. Move AI, Move One pricing (© 2026). https://docs.move.ai/knowledge/move-one-pricing ; EULA https://www.move.ai/move-one-eula (404)
14. QuickMagic: third-party listings only, e.g. https://www.itechguides.com/products/quickmagic/pricing/ (checked 20 Sep 2026 per page; weak)
15. GVHMR licence and README (news to 8 Mar 2025). https://github.com/zju3dv/GVHMR
16. SMPL-X model licence (undated). https://smpl-x.is.tue.mpg.de/modellicense.html
17. Meshcapade avatar tech pricing (search summary). https://meshcapade.com/assets/avatar-tech
18. Meta, SAM 3D Body repository and LICENSE (19 Nov 2025). https://github.com/facebookresearch/sam-3d-body
19. Meta, MHR LICENSE (Apache-2.0). https://github.com/facebookresearch/MHR
20. NVIDIA GEM-X repository (news 21 Oct 2026) and model card (30 Oct 2026). https://github.com/NVlabs/gem-x ;
    https://huggingface.co/nvidia/GEM-X
21. NVIDIA SOMA-X model card (v0.3.0). https://huggingface.co/nvidia/SOMA-X
22. NVIDIA Open Model License (24 Oct 2025). https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license
23. NVIDIA Kimodo repository (16 Mar to 15 Oct 2026) and docs. https://github.com/nv-tlabs/kimodo ;
    https://research.nvidia.com/labs/sil/projects/kimodo/docs/key_concepts/skeleton.html ;
    https://research.nvidia.com/labs/sil/projects/kimodo/docs/user_guide/motion_convert.html (search summary)
24. Kimodo Blender Bridge, a paid third-party add-on (search summary). https://superhivemarket.com/products/kimodoblenderbridge
25. Tencent HY-Motion 1.0 model card (30 Dec 2025). https://huggingface.co/tencent/HY-Motion-1.0
26. Uthana pricing (search summary). https://uthana.com/pricing
27. Cascadeur plans (undated). https://cascadeur.com/plans
28. Google MediaPipe Face Landmarker guide (undated) and model card (Blendshape V2 card 11 Nov 2022).
    https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker ;
    https://huggingface.co/litert-community/MediaPipe-FaceLandmarker
29. NVIDIA Audio2Face-3D README (undated). https://github.com/NVIDIA/Audio2Face-3D
30. Rhubarb Lip Sync (MIT; search summaries). https://github.com/DanielSWolf/rhubarb-lip-sync
31. three.js AnimationUtils docs. https://threejs.org/docs/pages/AnimationUtils.html
32. three.js SkeletonUtils docs and forum. https://threejs.org/docs/pages/module-SkeletonUtils.html ;
    https://discourse.threejs.org/t/fixing-skeletonutils-retarget-and-retargetclip-functions/65149
33. Daniel Holden, "Dead Blending" (25 Feb 2023). https://theorangeduck.com/page/dead-blending
34. pixiv, three-vrm and three-vrm-springbone (MIT). https://github.com/pixiv/three-vrm
35. Blender 5.2 animation and rigging notes (search summary). https://developer.blender.org/docs/release_notes/5.2/animation_rigging/ ;
    Retarget extension (403; search summary) https://extensions.blender.org/add-ons/retarget/
36. StraySpark, "AI Motion Capture for Indie Devs in 2026" (24 Mar 2026; a vendor).
    https://www.strayspark.studio/blog/ai-mocap-indie-developers-2026-comparison
37. Reallusion Magazine, video mocap for indie developers (2 Apr 2026; summary only).
    https://magazine.reallusion.com/2026/04/02/ai-video-mocap-brings-studio-level-productivity-to-indie-game-developers/
38. Xsens, case study on Clair Obscur: Expedition 33 (a vendor; search summary).
    https://www.xsens.com/resources/xsens-motion-capture-game-development-expedition-33
39. SyncSketch interview with Alexis Wanneroy (Arcane) https://blog.syncsketch.com/?p=75788 ; Fortiche interview with
    Alexandre Bourlet https://forticheprod.com/interview/bourlet-alexandre (search summaries)
40. R-DMesh, video-guided 3D animation (arXiv 2605.13838, 2026; summary). https://arxiv.org/pdf/2605.13838
41. Autodesk Flow Studio plan comparison (search summary). https://www.autodesk.com/products/flow-studio/compare
42. Tencent Cloud, 3D auto-rigging API (search summary). https://intl.cloud.tencent.com/document/api/1284/79641

## 7. On disk since 20 December (added by the supervisor)

Desmic, 20 Dec: "yes, download all three, also we can use kaggle or collab, this pc has only 6gb of vram and many
tasks are running"; "or any other alternative". Downloaded by the supervisor into the git-ignored
`assets/third-party/`, each in its own folder:

| What | From | File, size, SHA-256 | Licence |
|---|---|---|---|
| Rhubarb Lip Sync 1.14.0 (Windows) | github.com/DanielSWolf/rhubarb-lip-sync, release v1.14.0 (3 Apr 2025) | `rhubarb-1.14.0/Rhubarb-Lip-Sync-1.14.0-Windows.zip`, 87,374,842 bytes, `62fa416a8d5e382a3828ee4bef358ce520d0b4cabdeaea75a7ac266d098d1fe3` | MIT (its `LICENSE.md`, with the licences of what it bundles) |
| MediaPipe tasks-vision 1.5.0 | registry.npmjs.org `@mediapipe/tasks-vision` | `mediapipe-tasks-vision-1.5.0/tasks-vision-1.5.0.tgz`, 19,119,284 bytes, `a7c5ae711487d0d68b30d8d725d8fd468f89b3573a80d37d22879cab57db1350` | Apache-2.0 (`package/LICENSE`, `NOTICE`) |
| Face Landmarker model (float16, v1) | storage.googleapis.com/mediapipe-models | `mediapipe-tasks-vision-1.5.0/face_landmarker.task`, 3,758,596 bytes, `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff` | Apache-2.0 per its model card (Source [28]) |

**Not downloaded: Universal Animation Library 2.** Its free download is served through itch.io, whose page stopped
the supervisor's browser at a bot check ("Performing security verification"). That check is not to be worked around:
Desmic downloads it himself (quaternius.com, the pack's page, Download, "Just give me the Download", the free
Standard version) and says where the file is.

Heavy models (GEM-X for the body from video) are planned for Kaggle, Colab or another cloud GPU, not this PC.
Neither tool's output is in the game yet; when a baked track ships, record its source in `public/kits/LICENSES/`.

