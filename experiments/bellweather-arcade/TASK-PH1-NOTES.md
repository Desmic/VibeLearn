Model: Claude Opus 5.6 (claude-opus-5-6)

# Task PH1: the level on his phone at home, and the hosted copy (23 December 2026)

## Done

- `play-phone.cmd` + `tools/serve-phone.mjs`: the home link. Builds with vite into `phone/dist` (ignored by git), listens on the one
  address a phone can reach (this laptop's Mobile hotspot, else Wi-Fi, else cable; never WSL or a VPN, never all addresses at once),
  port 8063 or the next free one up to 8067. `here` keeps it on 127.0.0.2; `--built <folder>` skips the build.
  `tools/serve-local.mjs` and `play-local.cmd` are untouched.
- The bare address gets the level's settings from a script put in front of the page: what the address names wins, then the quality
  chosen earlier in the game's Settings on that phone, then medium.
- Files carry a tag made from their content, so a reload sends only what changed. Code and data are sent packed (gzip).
- `tools/hosted/level.json`: the level's settings once, for the phone link and the hosted page. The table checks them against play-local.cmd.
- `tools/build-hosted.py --level city`: the hosted page is `out/index.html` itself with `tools/hosted/level.js` in front. Every folder of
  the build is taken; models are text at any depth, and the page answers any request for a .glb from that text, whichever loader asks.
  Without `--level` the output is as before: 861 files, no difference but line ends and slashes in files.json (Windows only).
- To publish the level later (Desmic's word first): `--level city` on the build-hosted.py line of `tools/build-web.sh`.

## Evidence

- Builds: `phone/dist` made by `play-phone.cmd here` at 08:45; `_scratch_review/ph1/game-a` is b-8d74941abda1; `hosted-level` is made from it.
- `node tools/probes/ph1-server.mjs`: 27 of 27 (`_scratch_review/ph1/server-table.txt`).
- Hosted: 694 files, 154.1 MB as text models, of which -low and -far people 1 file, 2.0 MB.
- Logic run 09:01 to 09:12 (`_scratch_review/ph1/logic/`): phone page (plain http, "not secure") and hosted copy in a subfolder, both at
  844x390 Low: title, lab lines, film, play; 0 files not found, 0 page errors each.
- The launcher's window with a pretended Wi-Fi (everything turned to 127.0.0.2): `_scratch_review/ph1/window-pretend.txt`.
- When the newest version does not build: `_scratch_review/ph1/window-fail.txt` (it serves the last one that worked and says so).
- Look run 10:01 to 10:16 on the RTX, medium (`quality/ph1/`, 14 stills, all looked at): phone page 844x390, hosted copy 844x390 and
  1920x1080. Title, lab lines, play; 0 files not found, 0 page errors in each. By thumb he walks 9.4 m (both 844x390 pages).
- PH1 is finished. Left: Desmic's first start on a real phone.

## Faults seen, not mine to mend

- PH1-D1: `tools/stage-crossing.mjs` line 11 leaves out `voice/mouths.json`, so a copy staged with it has voices without lip shapes
  (read in the code, not watched).
- PH1-D2: on a computer's built-in chip a blue card ("This laptop may have a faster graphics card", main.ts gpuHintTick) lies over the first
  moment of play. `logic/hosted-844x390-3-play.jpg`, b-8d74941abda1. It reads as a web page, not the game; a public visitor on a plain
  laptop would meet it.
- PH1-D3: the same runs log `GL_INVALID_OPERATION: glBlitFramebuffer: Depth/stencil buffer format combination not allowed for blit` once,
  Low tier, Intel chip, as the lab begins. No visible effect noticed.
- PH1-D4: at 844x390 a spoken line's paint lies over the floating words behind it (star, bridge, cloud half hidden).
  `quality/ph1/hosted-844x390-4-walk.jpg`, b-8d74941abda1, medium.

## For the owner of other files

- `src/city` / save: a reload on the phone starts the level again (known: the level does not save yet).
- `tools/stage-crossing.mjs` line 11: add `'voice/mouths.json'` to `files`.
