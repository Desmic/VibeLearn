# Getting players onto the fast graphics card

17 Nov 2026. Code: `experiments/bellweather-arcade/src/kit/gpu-hint.ts` (pure parts, tested in `tools/kittest.mjs`),
`src/main.ts` (`gpuChoicePanel`, the card-change check). Many laptops have two graphics chips: a built-in one
(Intel UHD/Iris, AMD's "Radeon Graphics" in the processor) and a fast one (NVIDIA RTX, AMD Radeon RX). On the
owner's laptop the game runs about 4 fps on High on the Intel UHD and about 90 on the RTX 3060.

## What a web page can and cannot do

- **It can see which card it got**: WebGL reports the renderer's name (`WEBGL_debug_renderer_info`). The game
  shows it in Graphics, classes it (`gpuClass`: integrated-pc, phone, apple, software, other) and remembers it.
- **It cannot choose the card on Windows.** Chrome, Edge and Firefox pick one card for the whole browser.
  `powerPreference: 'high-performance'` is ignored there for WebGL, and for WebGPU's `requestAdapter()` (Chrome's
  WebGPU troubleshooting page; the WebGL dev list). Chrome on a hybrid laptop uses the built-in chip by default.
- **macOS honours `powerPreference`**, which the game already requests: nothing more to do there.
- A page cannot open `chrome://` links or change browser flags. It can open `ms-settings:` links: the browser
  asks "Open Settings?" first.

## The three routes (offered in Graphics → Use the fast graphics card, on a PC on the built-in chip)

1. **Windows graphics settings** (Chrome, Edge, Firefox): a link to `ms-settings:display-advancedgraphics`, then
   three steps: add or pick the browser; Options → High performance → Save; close the browser and open the game
   again. Applies to every page in that browser, for good.
2. **Chrome's own flag** (Chrome on Windows): copy `chrome://flags/#force-high-performance-gpu` into the address
   bar, set it to Enabled, Relaunch.
3. **The launcher** (last resort; Windows; hidden on the claude.ai artifact, which runs inside a frame and cannot
   be opened as an app): the page generates `Bellweather.cmd` (a Blob download, nothing on a server) of three lines:

   ```bat
   @echo off
   set B=msedge& (reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" || reg query "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe") >nul 2>&1 && set B=chrome
   start "" %B% --force_high_performance_gpu --user-data-dir="%LOCALAPPDATA%\Bellweather\%B%-profile" --app="<this page's address>"
   ```

   It starts Chrome (or Edge, which every Windows has, when Chrome is not installed) as an app window with the
   switch the owner verified on 15 Nov (Intel UHD by default, RTX 3060 with it). Its own profile folder makes the
   switch apply even while the browser is already open (a running browser would otherwise take the new window
   into its existing process, on the old card). The panel shows the three lines and says plainly that Windows may
   warn about a downloaded script. The address is the page's own (`%` doubled for cmd); anything but a plain
   http(s) address is refused.

**After a switch**, the next visit sees a different card name than the one remembered (`localStorage`
`bellweather.gpu`): if it is not a built-in chip, the game sets Graphics to Auto, measures again (`autoBenchmark`)
instead of keeping the tier chosen for the weak chip, and says once "Now on <card>". (A player who had chosen High
keeps it.) The one-time in-play hint after 12 s of slow play stays as it was.

## What a real wrapper would add later

A small native app (Tauri, or Electron) that hosts the game can export the two symbols the drivers look for in
the executable, `NvOptimusEnablement = 1` (NVIDIA Optimus) and `AmdPowerXpressRequestHighPerformance = 1` (AMD
switchable graphics), so the fast card is used with no setting at all; it would also carry its own icon, run
offline, and avoid the "downloaded script" warning once it is signed. Electron can also pass
`--force_high_performance_gpu` itself. Cost: an installer to build, sign and update per platform, which is why it
waits until players need it.

## Not verified here

The routes were built and their texts and launcher checked in a container with software rendering. The launcher
has not been run on Windows, and the settings link has not been opened from a real browser: both wait for the
owner's laptop.
