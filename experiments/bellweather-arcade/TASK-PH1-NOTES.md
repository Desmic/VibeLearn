Model: Claude Opus 5.6 (claude-opus-5-6)

# Task PH1: the level on his phone at home, and the hosted copy (23 December 2026)

## Third round (23 December, after the second landing)

This section is the newest. Builds: `game-a` and `hosted-level` are b-d773ad5472be (756 files, 159.8 MB); `phone/here/dist` is from 16:27.

- PH1-R19, the phone link: when the game's main file never arrives, the phone says "> The game could not load. Try again." where the caret
  was, and a touch anywhere opens the page again (`vlLost` in `tools/serve-phone.mjs`; the tag is found by its kind). If the laptop goes to
  sleep in mid-load the line comes only when the phone's browser gives the request up.
- PH1-R20, the window: it says the laptop has left the address only after six looks in a row (30 s), keeps looking, and says "The Wi-Fi is
  back at the same address." It looks for that address itself, so a hotspot turned on beside it changes nothing. Tried with a pretended
  Wi-Fi: `_scratch_review/ph1/window-pretend-back.txt` and `window-pretend-gone.txt` (a 12 s drop said nothing in both).
- PH1-R21, the hosted page's last resort: the same words, place and size.
- PH1-R22: marks added in `tools/serve-phone.mjs` and `tools/probes/ph1-server.mjs`.
- PH1-R23: RTX look run 20:55 to 21:14, medium, muted: the rebuilt hosted page at both sizes, title, lab lines, first view, a walk (9.5 m by
  thumb, 8.6 m by the W key); 0 files not found, 0 page errors. Sheets, all looked at: `quality/ph1/f3-hosted-844x390.jpg`,
  `f3-hosted-1920x1080.jpg`, `f3-not-loaded-844x390.jpg` (the phone link before and after a touch, the hosted page),
  `f3-not-loaded-1920x1080.jpg`; log `f3-log.txt`. They replace `f2-all-blocked-844x390.jpg`, which shows the old words. The audio device
  error is logged again; sound was not checked.
- `node tools/probes/ph1-server.mjs`: 30 of 30 (`server-table.txt`; the new row is R19's).
- PH1-D5 (open, SV1's): with every file under `/city/` missing, the game goes on to play and says nothing. Seen in b-cdd7244e425e, 12:19,
  `_scratch_review/ph1/logic-f2/f2-town-gone-844x390.jpg`; `F2_ONLY=city` in `tools/probes/ph1-f2.mjs` shows it again.
- The edit of `ph1-f2.mjs` at 13:10, after its last run at 13:07, changed line ends only (LF to CRLF).

## Follow-up round (23 December, after the landing)

Newer than what follows it. Builds: `game-a` and `hosted-level` are now b-cdd7244e425e; the hosted copy is 752 files, 158.7 MB.

- R1, Auto graphics: on a computer the page leaves Auto to the game, so it can reach High; on a phone (touch, shortest side under 820)
  Auto stays Medium. A choice kept from before now includes Auto. Logic run 13:05 on the
  Intel chip, the card's timer made to say 1 ms: Auto pressed, measured, came back by itself at High, and still High when opened again
  (`_scratch_review/ph1/logic-f2/f2-log.txt`). On the RTX, shared and busy at 12:27, the real measurement kept Medium.
- R2 and R6, failed loading: the game's own monitor, "The game could not load." and "Try again"; the reason goes to the console only.
  The game's own words for no 3D graphics are kept. If even `lost-screen.js` cannot load: plain words, and a touch tries again.
  Stray errors during a load no longer show anything. `quality/ph1/f2-*-blocked-*.jpg`, `f2-no-3d-844x390.jpg`, `f2-log.txt`.
- R3, R4: the lines about the Windows question print before anything listens; the laptop opening its own link no longer stops the
  "No phone yet" help. `_scratch_review/ph1/window-pretend.txt` (run with `--built`, on 127.0.0.2).
- R5: both served pages are named "Bellweather · The First Words". `src/main.ts:173` still renames them once the game runs.
- R7: `play-phone.cmd here` builds into `phone/here/dist`; `phone/dist` kept its 08:45 time.
- R8: `node tools/probes/ph1-server.mjs`: 29 of 29 (`server-table.txt`), and the window text saved again.
- `tools/probes/ph1-f2.mjs` is the run for R1, R2 and R6 (`F2_ONLY=city` or `auto` for one part).
- Seen on the way (PH1-D5): with every file under `/city/` missing, the game goes on to play and says nothing.
- A kept Auto does not get the early title (that needs Low, Medium or High named).
- Not seen: a real phone, sound, the link at the laptop's own Wi-Fi address, a Windows question, a real measurement that gives High.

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
