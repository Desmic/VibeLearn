# PC diagnostics (tools/diag)

For problems on Desmic's laptop that can't be screenshotted or reproduced in the cloud (screen glitches, GPU
contention, overlays, driver resets). Claude starts these with a double-click through computer use (File Explorer
is click-only) and reads the results through the device bridge.

- `pc-diag.bat`: a burst of 40 full-desktop shots every 0.5 s (8 s grace first, to bring the app in question to
  the front), then `report.txt`. `pc-diag.bat [shots] [interval-ms]`.
- `pc-watch-10min.bat` / `pc-diag.bat watch <minutes>`: a look a second for N minutes. It keeps a frame (and the one
  before it) only when the share of near-black pixels jumps, plus one every 30 s while the screen is darker than 1%,
  so a glitch that comes and goes is caught.
- `pc-diag.bat instances`: how many game instances are drawing right now. It counts browser windows titled
  Bellweather, and finds the claude.ai artifact (inside the Claude app or a browser tab) by steady 3D load on its GPU
  process. It also shows which GPU each browser uses, recent GPU-process crashes, the local server and Playwright
  browsers. Writes `_scratch_review\diag\instances.txt`.
- Results: `_scratch_review\diag\<time>\` (`report.txt`, `shots\`).

`report.txt` covers:
- the windows on screen;
- the display adapters and driver dates;
- `nvidia-smi`;
- GPU use and dedicated memory per process, across both GPUs (the Windows GPU engine counters);
- display-driver resets in the last 48 h;
- overlays and download or capture hooks running;
- the per-app GPU preferences;
- GPU lines in the Claude app's and Chrome's log folders.

It reads only log folders, never browser storage. Nothing leaves the PC and nothing is changed.

First use, 27 Nov 2026 (the Claude app showing black rectangles): the game was not running. The laptop panel is
driven by the Intel UHD on a May 2020 driver (27.20.100.8280). A Citrix indirect display adapter and the NVIDIA
overlay are present. There were no display-driver resets in 48 h.
