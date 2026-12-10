# Real-GPU frames and timings (Desmic's laptop, RTX 3060 Laptop GPU, Chrome, 1280x720, DPR 1.5, High), 10 Dec 2026

Frames (1920x1080 JPEG; `-a` on arrival, `-b` after walking forward ~2 s, `-c` after a sideways walk):
- `meet-*`  : the opening in town (new year-4000 look, era=1)
- `skiff-*` : the skiff court after the attack (`beat=skiff`); `skiff-era0-a` is the same spot with `era=0` (old look)
- `gate-*`  : Blossom Isle after the gate opens (`beat=gate-open`)
- `chime-*` : Chime Isle at dusk, the ending (`beat=chime-done`)
All from the merged build (camera K5b + task W), which is what cloud main is.

Timings (frames per second over 2-2.5 s, one fresh browser per measurement; a second page in the same browser gets
throttled and reads far too low, so ignore any number not taken that way):
- Town opening: 92 idle, about 52 walking.  Skiff court: 106 idle; walking 60 with era=1, 98 with era=0 (one sample each).
- **Blossom Isle (`beat=gate-open`), committed K5 build: 16 fps.**  With `grass=0`: 15.  With `paint=0`: 20.
  **With `ao=0`: 67.**  Medium: 54.  Low: 40.
- **Chime Isle (`beat=chime-done`): 14-16 fps** on both the K5 build and the merged build, era=0 or era=1.
So on the isles High runs at about a fifth of the town's speed, and ambient occlusion is most of it (about 47 ms a frame at
Blossom). The benchmark's sweep views are all in town (`BENCH_SWEEP_VIEWS`), so this was never measured before.
A CPU profile at the skiff court showed the page about 70% idle: the frame is GPU-bound, not script-bound.

## Correction, 10 Dec 16:45
The 14-17 fps isle readings above were NOT the game. An hour later the same pages measured 144 fps (Blossom twice, Chime
twice, with and without `adaptive=0`). With the game closed the card showed 3.5 GB of 6 GB in use and 27% load (a Python
process, Blender and the Codex app on it): another job was most likely using the card during the first readings.
Real findings that stand: arrival stalls (Blossom 1.1 s then up to 0.13 s for ~8 s; Chime 0.15-0.4 s); with `adaptive=0`
the finishing chain is built 2880 wide instead of 1920 until a resize (confirmed: [2880,1920] -> [1920,1920]).
Protocol from now on: run nvidia-smi before any timing; one fresh browser per measurement; wait for the area to finish loading.
