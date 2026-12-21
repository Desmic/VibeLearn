# Body motion from a phone video, on a free cloud GPU (GEM-X)

22 December 2026. `gemx-cloud.ipynb` runs NVIDIA's GEM-X "Body Motion" model (`gem-infer motion-video`) on Kaggle or
Colab. It turns one short phone video of one person into body motion on the 77-joint SOMA skeleton, then writes a
**BVH** and a **JSON** that Blender can read. The 6 GB laptop never runs the model.

**Status: UNTESTED.** Nobody has run the notebook. It was written from GEM-X's own docs at the pinned commit. One part
was checked on this PC with synthetic numbers: the BVH writer and its forward kinematics round-trip, with an error under
0.001 mm. Section 5 lists what can go wrong.

| Pinned | Value | Where it came from |
|---|---|---|
| GEM-X code | commit `4aef1452e5df171deff4f293c08e643eb450981e` (2 Nov 2026, "Add optional ViPE camera inference for Motion video (#35)"), the newest on `main` when read | GitHub API, read 22 Dec 2026 |
| GEM-X weights | Hugging Face `nvidia/GEM-X` revision `b111f2dcf3ebcf57965fd53499cb645dfa5ba25c` (2 Nov 2026) | HF API |
| SOMA body files | `nvidia/SOMA-X` tag `v0.3.3` (commit `3648707b69e1b1dcf14c473e30613266b786b9f1`), the version GEM-X's install guide asks for | GEM-X `docs/INSTALL.md`; HF refs |
| Python package `py-soma-x` | `0.3.3` (pinned by GEM-X's `setup.cfg`) | `setup.cfg` |
| PyTorch | `2.10.0+cu126` (GEM-X needs `>=2.10,<3`; the wheel exists for Python 3.11 and 3.12) | `setup.cfg`; download.pytorch.org listing |
| Python | 3.12 in a separate `uv` environment (GEM-X needs 3.10 or newer) | `setup.cfg` |
| Person detector | OpenMMLab YOLOX-X HumanArt ONNX zip, `end2end.onnx` saved as `weights/yolox_humanart.onnx` | GEM-X `docs/PRETRAINED_MODELS.md` |

What the notebook runs (checked against GEM-X's README and `docs/DEMO.md`):

```
gem-infer motion-video --task body --input clip.mp4 --config docs/configs/body_video_native77.yaml \
  --camera-mode static --device cuda --postprocess --soma-assets assets/soma --output motion.pt
gem-render --task body --input motion.pt --soma-assets assets/soma --device cuda --output-dir render
```

`--camera-mode static` is GEM-X's documented setting for a fixed camera. The config's own default is `background`.
`--postprocess` is the contact/IK clean-up of the feet. It needs only the three shared SOMA files. The mesh render also
needs `correctives_model.pt`. GEM-X resamples the clip to 30 fps and accepts at most 60 s per run. GEM-X has no BVH
or FBX exporter, so step 9 of the notebook is this project's own converter.

## 1. Filming a clip (the owner)

- Hold the phone in **landscape** and record at **1080p** (4K also works: the notebook reduces it to 1080 lines). Use 30 or 60 fps.
- **The whole body stays in frame for the whole take**, with head and feet visible and a little room around them.
  Make sure no prop or furniture hides the feet.
- **Fix the camera on a tripod or a shelf**, at about chest height, **2 to 3 m** from the actor. Don't pan, zoom or
  follow. The notebook assumes a camera that doesn't move.
- Film against a **plain wall** in even light. Keep only one person in the shot.
- Wear **fitted clothes** with sleeves and legs that show the joints. Avoid long coats and loose skirts.
- Stand in a **neutral pose for 2 to 3 s** before acting: feet apart, arms relaxed.
- Film **2 to 3 takes** of each moment. Keep each run under 60 s; about 10 s is plenty for one acted moment.
- Name the file after the moment, for example `b10-zip-loss-take2.mp4`. That name becomes the clip name everywhere.

This advice comes from `docs/research/ANIMATION-FRONTIER-RESEARCH-20261220.md`, part (c) step 2, and the vendor guide
it cites. The framing and camera points also follow from GEM-X: it estimates a person box and a world trajectory, and a
static camera removes the camera-motion step.

## 2. Running it

### Kaggle (first choice)

Steps marked **(owner only)** need his account, phone or approval.

1. **(owner only)** Sign in at kaggle.com. **Verify the account with a phone number.** Kaggle only allows GPU and internet
   for verified accounts. This was not re-read on Kaggle's page today, whose docs page returned only its title.
2. **Upload the video as a private Dataset.** Go to *Datasets > New Dataset*, drop the `.mp4` or `.mov` file in, give it
   a title, keep it **Private** and click *Create*. **(owner only)**: the footage is of him.
3. *Code > New Notebook*, then *File > Import Notebook* and choose `gemx-cloud.ipynb` from this folder.
4. In the right-hand *Settings* panel, set *Accelerator* to **GPU T4 x2**. P100 is the second choice: see section 5.
   Switch *Internet* **On**.
5. *Add Input* (right panel), then *Your Datasets*, then the dataset from step 2. It appears under `/kaggle/input/`.
6. *Run All*. Steps 1 to 4 take about 15 to 20 minutes on a first run (an estimate). They print what they do.
7. When step 11 is done, open the *Output* section of the right panel (`/kaggle/working/gemx_out/`) and download
   `<clip>.zip`. If the session ended first, use *Save Version > Save & Run All (Commit)* and download from the saved version's *Output* tab.

No Hugging Face account or token is needed. `nvidia/GEM-X` and `nvidia/SOMA-X` both reported `gated: false` when read
on 22 Dec 2026. If either becomes gated later, the owner must **(owner only)** sign in to Hugging Face and accept the
terms on the model page. Then create a read token and store it as a secret named `HF_TOKEN`: on Kaggle under
*Add-ons > Secrets*, on Colab under the key icon. The notebook reads that secret and never prints it. Never paste a token into the notebook.

### Colab (second choice)

1. **(owner only)** Sign in to Google at colab.research.google.com.
2. *File > Upload notebook* and choose `gemx-cloud.ipynb`.
3. *Runtime > Change runtime type > T4 GPU > Save*.
4. *Runtime > Run all*. At step 5 an upload button appears: choose the video **(owner only, his footage)**.
5. Step 11 downloads `<clip>.zip` through the browser. Colab deletes `/content` when the runtime stops, so keep the browser tab open until the download is done.

Not the owner's alone: everything else, including rerunning, choosing `START`/`DURATION` in step 5, and reading the results.

## 3. What comes back and where it goes

The zip `<clip>.zip` holds:

| File | What it is |
|---|---|
| `motion.pt` | GEM-X's own result (PyTorch dictionary). `pred_soma_params_global` holds the cleaned motion and `raw_predictions` the uncleaned one. |
| `render/overlay.mp4`, `render/world.mp4`, `render/render.json` | GEM-X's mesh preview films. They are only there if Open3D's renderer worked (step 7). |
| `skeleton.mp4` | A front and side stick-figure film drawn from the JSON. It is always made. |
| `<clip>.bvh` | 77-joint SOMA skeleton, centimetres, Y up, 30 fps, root translation plus local rotations (ZYX channels). |
| `<clip>.json` | The same motion for scripts: `joint_names`, `parents`, `rest_joint_positions` (zero pose, metres), `rest_offsets`, `root_translation` (T×3), `local_rotations_xyzw` (T×77×4), `world_joint_positions` (T×77×3), `fps`, `fk_check_cm`, plus the world fix and floor shift that were applied. |
| `motion_keys.txt` | Every key and shape in `motion.pt`, for the record. |
| `gpu_memory_mib.log`, `run_info.json` | Peak GPU memory, timings, the pins and the FK check. The peak answers whether GEM-X could ever fit the laptop's 6 GB. |
| `GEM-X-weights-LICENSE.txt` | The licence file from the weights repo, kept with the result. |

Put the unzipped folder at `experiments/bellweather-arcade/authoring/mocap/<clip>/`. Commit `<clip>.json`, `<clip>.bvh`,
`skeleton.mp4` (if small), `run_info.json` and `motion_keys.txt`. **Don't commit** `motion.pt`, the render films or the
source video. They are large, and the footage is of the owner. Nobody has added an ignore rule yet. A line such as
`experiments/bellweather-arcade/authoring/mocap/**/motion.pt` (and `*.mov`, `*.mp4` except the skeleton film) in
`.gitignore` would do it. That needs a separate decision, so this task did not touch `.gitignore`.

To open the BVH in Blender, use *File > Import > Motion Capture (.bvh)* with *Scale* 0.01, because the file is in
centimetres. Leave *Forward* and *Up* at their defaults (-Z and Y). Check `fk_check_cm` in the JSON first. If its
`max` is over about 3 cm, the rotations didn't reproduce SOMA's own joints, so trust `world_joint_positions` over the BVH
(see section 5).

## 4. Licences that apply

"Source" means the wording was read on that page on 22 Dec 2026. "Inference" means this note's own reading. None of
this is legal advice.

| Item | Licence | Basis |
|---|---|---|
| GEM-X code (run in the cloud, not shipped) | Apache-2.0 by default. Exceptions: some hand-processing files and one camera function are under OpenMDW-1.1, some diffusion utilities under MIT, one rotation file under BSD-3-Clause, and SAM 3D Body material under the SAM License. | **Source**: README licence section and [ATTRIBUTIONS.md](https://github.com/NVlabs/gem-x/blob/main/ATTRIBUTIONS.md) |
| GEM-X weights (`body_s240000.ckpt`, `vitpose.pth`, the Native77 motion checkpoint and stats) | NVIDIA Open Model License. The card says the model is ready for commercial or non-commercial use. | **Source**: [model card](https://huggingface.co/nvidia/GEM-X); HF API `license_name: nvidia-open-model-license` |
| NVIDIA Open Model License itself (24 Oct 2025) | Models are commercially usable, and NVIDIA claims no ownership of outputs. Anyone who distributes the model must include the agreement and a notice file. Bypassing the model's safety guardrails ends the licence. | **Source**: [licence page](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license) |
| Baked motion in the game | Shipping a baked clip is not distributing the model, so no notice file should be needed (as the research note also says). Record the clip's source in `public/kits/LICENSES/` as AGENTS.md requires. | **Inference** |
| SOMA body files (`nvidia/SOMA-X`) and `py-soma-x` | Apache-2.0. The card says it is ready for commercial use. | **Source**: [SOMA-X card](https://huggingface.co/nvidia/SOMA-X), HF API `license: apache-2.0`, [SOMA-X GitHub](https://github.com/NVlabs/SOMA-X) |
| YOLOX-X HumanArt person detector (OpenMMLab download) | GEM-X's docs state no licence for it. The detector was trained on the Human-Art dataset, whose access form asks for authorisation to use the data for **non-commercial purposes**. Human-Art's code is Apache-2.0. | **Source**: GEM-X `docs/PRETRAINED_MODELS.md`; [Human-Art GitHub](https://github.com/IDEA-Research/HumanArt) |
| What that means here | The detector only finds the person's box in the cloud and ships nothing. Whether the dataset's non-commercial term reaches a model trained on it, and through that the motion, is **not settled**. The risk looks low, but it is open. To remove it, GEM-X's config lets the detector be swapped (`detector.checkpoint`) for one with a clear commercial licence. | **Inference** |
| ViTPose weights (`vitpose.pth`, a DINOv3 ViT-H/16+ backbone) | Shipped inside `nvidia/GEM-X` under the NVIDIA Open Model License. GEM-X builds the backbone from local weights and downloads nothing from Meta. Meta's own DINOv3 licence was not read, so whether any of it carries through is unknown. | **Source** (file list, code); **Inference** (carry-through) |
| PyTorch, transformers, Open3D, FFmpeg, uv | Tools run in the cloud and not shipped. Their licences were not read today. | **Inference** |
| Kaggle and Colab terms | Not read today. | Not verified |
| The footage | The owner films himself, so no third-party rights in the footage or the performance. | **Inference**, from `docs/research/FREE-ACTING-FOOTAGE-20261220.md` section 5 |

## 5. What is UNTESTED, and where it will most likely fail

**All of it is untested.** No cell has run on Kaggle or Colab. One piece was checked on this PC, with synthetic
numbers, not GEM-X output: the BVH writer and the forward kinematics in step 9 round-trip.

The most likely failures, roughly in order:

1. **Dependency resolution (step 3).** GEM-X pins `transformers==5.3.0` and `torch>=2.10`. The notebook installs into
   its own `uv` environment so the platforms' preinstalled packages don't clash. It is not known whether `uv` downloads a
   Python 3.12 on Kaggle without trouble, or whether every pin resolves on 22 Dec. If it fails, read the first error,
   try `PY_VERSION = '3.11'`, or install with `pip` into a `python -m venv`.
2. **P100 and this PyTorch build.** The P100 is an older card (compute capability 6.0). Recent PyTorch CUDA 12.8+ builds
   are believed to have dropped such cards. `cu126` was chosen to keep them working, but this is not verified. Step 3
   runs a kernel test. If it reports "no kernel image", use T4.
3. **Memory on a T4 (16 GB).** GEM-X publishes no memory figure. Its card lists an A100 80 GB as the tested hardware.
   The image features come from a ViT-H-sized backbone at batch size 4, and the motion network attends over 120 frames
   at a time. A T4 should fit it (Inference), but this is untested. If it runs out of memory, lower `DURATION`. Next,
   edit `batch_size` under `pose:` and `observations:` in `docs/configs/body_video_native77.yaml` from 4 to 1. Last,
   move the detector to the CPU, which the config already does. The peak memory is logged either way.
4. **Gated or moved downloads (step 4).** No gate today. The OpenMMLab zip URL is long-lived but outside NVIDIA's
   control. If the HF revision pins vanish, drop `revision=` for GEM-X and keep `v0.3.3` for SOMA.
5. **Mesh render (step 7).** It needs Open3D 0.19.0 and offscreen (EGL) rendering on a headless VM. That is the likeliest
   cell to fail. The notebook carries on, and step 10's stick-figure film stands in.
6. **Output format and the converter (step 9).** These assumptions were read from GEM-X's code, but never on a real file:
   - `pred_soma_params_global` holds `global_orient` (B,T,3), `body_pose` (76 joints, axis-angle), `transl`,
     `identity_coeffs` and `scale_params`.
   - `MotionGeometry(...).forward(params)` returns `joints` (B,T,77,3) in metres.
   - The 77 joints are the root followed by the 76 `body_pose` joints, in the order of `SOMA_template_rig.usda`'s
     `joints` array.
   - The rotations are plain local rotations about each joint of the zero pose.

   The converter **tests this itself**. It rebuilds the joints from its own rotations and compares them with SOMA's
   (`fk_check_cm`), and it tries a second name list (Kimodo's documented SOMA77 order) if the first fits worse. If the
   max error stays above about 3 cm, the BVH is not trustworthy. `world_joint_positions` remains correct and can drive
   a position-based retarget. Joint names from the fallback list are approximate for fingers.
7. **World axes.** GEM-X doesn't state its world axes. The converter finds the up direction from the hips-to-head line,
   turns it to +Y, and sets the lowest foot height (2nd percentile) to 0. Facing direction is left as it came.
8. **Kaggle limits** (12 h sessions, about 30 GPU hours a week, about 20 GB in `/kaggle/working`) come from general
   knowledge. Kaggle's docs page returned only its title, so these are **not verified**. Weights go to `/tmp/gemx` so
   they are not saved as output. If `/tmp` is small on Kaggle, step 1 prints the free space.
9. **Phone video quirks.** HEVC `.mov` files, rotation flags and variable frame rate are handled by re-encoding once
   in step 5. A portrait clip would still run, but it breaks the filming advice.

## 6. Can the SOMA Native77 result drive a Mixamo rig?

Short answer: **yes, through Blender or the project's own baker, not through NVIDIA's retargeter.**

- **SOMA Retargeter** ([NVIDIA/soma-retargeter](https://github.com/NVIDIA/soma-retargeter)) reads a SOMA BVH and writes a
  CSV of robot joint values. It supports humanoid **robots** only: Unitree G1 and H2, Booster T1, AgiBot X2 and A3. It
  doesn't mention FBX, Mixamo or character rigs. Its bundled motion data is under a separate NVIDIA evaluation licence.
  (**Source**: its README.) It is not the tool for this job.
- **SOMA-X** ([NVlabs/SOMA-X](https://github.com/NVlabs/SOMA-X)) converts between body *models* (MHR, SMPL family, Anny and
  others) and reads and writes USD and NPZ. It has no BVH, FBX or Mixamo path (**Source**). GEM-X's own install guide
  says retargeting is outside its package (**Source**).
- **Kimodo** ([nv-tlabs/kimodo](https://github.com/nv-tlabs/kimodo), [docs](https://research.nvidia.com/labs/sil/projects/kimodo/docs/user_guide/motion_convert.html))
  has `kimodo_convert` and `save_motion_bvh`. They write a SOMA77 BVH, with an option for a standard T-pose rest pose
  (**Source**). This notebook doesn't use Kimodo, to avoid a second install, but its BVH writer follows the same
  layout: centimetres, ZYX channels, root position plus local rotations. Kimodo is a fallback BVH writer if ours fails
  its FK check. Feeding it GEM-X's output would need GEM-X's parameters turned into Kimodo's NPZ fields
  (`local_rot_mats`, `root_positions`). That is untested (**Inference**).
- **Blender** has no built-in retargeter in 5.1 or 5.2, according to the repo's research. The free *Retarget*
  (KBS-DEV) add-on for Blender 5+ is named there (search summary only, page refused). The project's own baker already
  takes any humanoid file and a bone map. See `docs/research/ANIMATION-FRONTIER-RESEARCH-20261220.md`, (c) and source [35].
  **Recommended path (Inference):** import `<clip>.bvh`, map SOMA bones to Mixamo bones, and bake to the game's bones
  with the existing baker.

A suggested SOMA-to-Mixamo map (**Inference**; SOMA names from Kimodo's SOMASkeleton77 docs):

| SOMA | Mixamo (`mixamorig:`) | | SOMA | Mixamo |
|---|---|---|---|---|
| Hips | Hips | | LeftLeg (thigh) | LeftUpLeg |
| Spine1 | Spine | | LeftShin | LeftLeg |
| Spine2 | Spine1 | | LeftFoot | LeftFoot |
| Chest | Spine2 | | LeftToeBase | LeftToeBase |
| Neck1 (+ Neck2 folded in) | Neck | | LeftShoulder | LeftShoulder |
| Head | Head | | LeftArm | LeftArm |
| | | | LeftForeArm | LeftForeArm |
| | | | LeftHand | LeftHand |

Mirror the left side for the right. **Watch the trap:** SOMA's `LeftLeg` is the *thigh*, while Mixamo's `LeftLeg` is
the *shin*. The two rigs also rest differently. SOMA's zero pose is a T-pose (Kimodo docs, **Source**), and the zero
pose of GEM-X's runtime is not documented. Mixamo characters are usually exported in T-pose. So the retarget should
copy rotations relative to each rig's rest pose, not raw local values (**Inference**). Fingers (SOMA has 24 joints per
hand) can be dropped for the game's 17 bones. Which 17 the baker uses was not checked here.

## 7. Sources (read 22 Dec 2026)

- GEM-X repository, README and docs (INSTALL, PRETRAINED_MODELS, DEMO), `docs/configs/body_video_native77.yaml`,
  `setup.cfg`, `ATTRIBUTIONS.md`, `gem/common/soma/body.py`, `gem/motion/geometry.py`, `gem/inference/render.py`,
  `gem/inference/postprocess.py`, `gem/common/backbones/dinov3.py`: https://github.com/NVlabs/gem-x (commit `4aef145`)
- GEM-X model card and API: https://huggingface.co/nvidia/GEM-X ; https://huggingface.co/api/models/nvidia/GEM-X
- SOMA-X card, API and refs: https://huggingface.co/nvidia/SOMA-X ; https://github.com/NVlabs/SOMA-X
- NVIDIA Open Model License (24 Oct 2025): https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license
- SOMA Retargeter: https://github.com/NVIDIA/soma-retargeter
- Kimodo: https://github.com/nv-tlabs/kimodo ; BVH export source and output formats under https://research.nvidia.com/labs/sil/projects/kimodo/docs/
- Human-Art: https://github.com/IDEA-Research/HumanArt
- PyTorch cu126 wheel index: https://download.pytorch.org/whl/cu126/torch/
- **Could not be read:** Kaggle's notebook docs (https://www.kaggle.com/docs/notebooks returned only its title). The
  SOMA-X card names v0.3.0 as current while the repo has tags up to v0.3.6. GEM-X asks for v0.3.3, which exists.

Page text was read through a summarising fetch tool that would not return long verbatim text. Commands shown above
were quoted from the docs' command blocks. Prose claims are paraphrased.
