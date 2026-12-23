# Task PH1: in his hand, the level on his phone at home

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules), then `docs/START-HERE.md`. Paths below are from `experiments/bellweather-arcade/` unless they start with
`docs/`. Notes: `TASK-PH1-NOTES.md`.

## Why

Desmic reviews on his laptop and on two phones, a Galaxy F15 and an S24 Ultra (`docs/START-HERE.md`, section 1). He
speaks of "people who are playing on mobile phones or their PCs" (21 Dec, about the microphone;
`docs/THE-WHOLE-GAME.md`, 2.9), and of quality: "we can scale down for phones" (14 Dec, `docs/STATE.md`). No phone can open
the first level today. On the public demo he said "no, let's continue here first" (22 Dec, `docs/STATE.md`), so this
task gives him the level at home and publishes nothing.

The gaps it answers, by their titles in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`:

- "A phone has no way to open the first level": the server answers this computer only, and only the PC launcher knows
  the long address.
- "There is no way for anyone but Desmic at his own PC to play the new first level": the preparing, not the publishing.
- "The public web build is still wired to open the old game": the hosted page's fixed address has no `level=city`, and
  its filter drops the switch if someone adds it.

## What the player gets

1. **He double-clicks one file, types one short address on his phone, and the title comes up.** The window on the PC
   shows the address large and alone, with nothing to pick from and no settings to type. He holds the phone sideways,
   taps, and is in the lab's first lines. Closing the window ends it.
2. **When it does not work, the window helps him in a sentence he can act on.** Some causes the PC can know: no Wi-Fi,
   the port is taken, a VPN is on. Others it cannot: the phone is on another network, the Wi-Fi keeps its devices
   apart, Windows is blocking it. So the window can say when another device first opens the game, and until then what
   to try.
3. **The hosted page is ready for the day he says yes.** Built and opened on this computer, it goes straight to the
   new level, with no pills from the old study ("Painted", "Before") lying over the picture.

## What exists to build on

- `play-local.cmd`: builds with `npx vite build` into `dist/`, asks the old server on 8062 to quit, starts
  `tools/serve-local.mjs 8062`, and opens Chrome. Lines 13 to 16 make the level's full address.
- `tools/serve-local.mjs` (22 lines): serves `dist/`, listens on `127.0.0.1` (line 22), and has two extra paths.
  `/__quit` stops the server; `/__gpu` takes a note of the graphics card. Neither should answer another device.
- `tools/stage-crossing.mjs`: its `defaults` for `city` are the same settings in one string, and its small script fills
  them in for a bare address. Borrow the idea. A bare address without them opens an old study scene.
- `src/title-first.ts` puts the title up before the city is built, but only when the address names `quality` as low,
  medium or high. Without it, a phone waits longer on black. On Auto a phone gets Medium anyway (`src/quality.ts`).
- `src/kit/orient.ts`, `tryLandscape`: the title's first tap already asks for full screen and landscape
  (`src/title.ts:89`).
- `tools/build-hosted.py`: turns `out/` into the hosted copy (relative paths, models as text, settings from the
  `#hash`). It is behind the level in ways found by reading, so expect more:
  - it does not copy `city`, `portal` or `fonts`, and line 41 does not make their paths relative (AS4 is adding `-low` and `-far`
    people to `public/characters/` that nothing loads yet; count them apart when you give the size);
  - line 42 matches `loader.loadAsync(` only. It misses `genLoader.loadAsync(` (`src/city/city.ts`),
    `loaderFor().loadAsync(` (people, Zip, the Warden, dream props) and `new GLTFLoader().loadAsync(` without `await`
    (`src/zip/zip-sculpt.ts`);
  - line 19 turns models into text one folder deep only, so `props/place/*.glb` and `props/kit/*.glb` stay `.glb` while
    the loader asks for text (AS1, AS2 and AS3 are adding `props/made/`, `props/way/` and `props/life/`, so go to any depth);
  - the page's own style asks for `url(/fonts/...)`, and `out/index.html` ends with an import map and a script at
    paths from the root: none of these work in a subfolder;
  - on Windows `files.json` comes out with backslashes in its paths;
  - its `read_text()` calls name no encoding, so on Windows run it with `PYTHONUTF8=1` or name it. Use `python`;
    `python3` may be the Store stub.
  - **It deletes its destination folder first.** Always give your own with `--dest`.
- `tools/hosted/index.html`: the fixed settings (line 17), the filter (line 23), and an old hand copy of the page's
  markup. The present page's head and body are in `out/index.html`; taking them from there would stop the two drifting
  apart. `src/main.ts` and `src/kit/menu-tabs.ts` read `window.__vlSearch` and `window.__vlVariant`, so keep both.
  The first of two equal keys in the address wins: a `quality` in the fixed part would silence the player's own choice
  in the hash. But with no `quality` at all the title does not come first (`src/title-first.ts`), so one can be filled in
  when the hash has none.

## What starts now and what waits

Everything starts now and waits for no task. None of it touches a file in other hands.

**First, the home link.** A shape that would work; improve on it if you see better:

- A new `play-phone.cmd` builds into `phone/dist` (git already ignores any `dist/`), so it never empties the folder
  the PC game is being served from. It serves on another port, for example 8063.
- New options on `tools/serve-local.mjs` for the folder, the home network and the settings for a bare address. For the
  phone, those would be the launcher's own with `quality=medium`. `play-local.cmd` starts this same file, so work on it
  in your own copy and put it in place whole. A new file beside it (`tools/serve-phone.mjs`) is as good if it is cleaner.
- Two things in the present server matter more on a network: a malformed address such as `/%` makes
  `decodeURIComponent` throw, which ends the server; and `no-cache` without a tag sends the whole game (about 80 MB)
  again at each reload.
- `os.networkInterfaces()` on this laptop lists more than the Wi-Fi: a WSL adapter today, and a VPN when one is on. Show
  the one a phone can reach.
- Once listening, the server can ask itself for the page at its own network address and say whether it was answered.
  That shows the server is up at that address. It does not show that Windows or the Wi-Fi lets a phone through; only
  the phone's first request shows that.
- A word such as `play-phone.cmd here` runs all of it on this computer only. That is how you try it.

**Second, the hosted page.** Render's settings still say it builds on every push to `main` (on 22 Dec a push did not
start one, `docs/STATE.md`), and each landing is now pushed. A suggestion for that reason: put the new level behind an option of `build-hosted.py` (say `--level city`) and
leave the result without it as it is. Then a surprise build cannot publish the new level, and publishing later is one
word in `tools/build-web.sh`.

**Later, and not yours:** Desmic's first start, his two phones, and any publishing. Report when both parts are done.

## The Windows question

Write this for him in plain words, in the launcher's window or beside it, as short as you can:

- The link lets any device on the same Wi-Fi open the game while the window is open. Only the built game's files are
  served.
- Windows may ask whether Node.js may accept connections. Yes lets the phone in; no keeps it out, and the PC game works
  either way. The answer is his.
- It may well not ask. When this brief was written, Windows already had rules allowing Node.js in on public networks,
  and his Wi-Fi was marked public. If so, the link is open to that Wi-Fi as soon as he starts it, so the window should
  say that it is open.

You do not change a firewall rule, a network setting or any other security setting, and the launcher does not either.

## Files

- **Yours:** `tools/serve-local.mjs` (or a new `tools/serve-phone.mjs`), `tools/build-hosted.py`, `tools/hosted/index.html`, `tools/hosted/glb-text.js`.
- **New:** `play-phone.cmd`, `phone/` (its build), `tools/probes/ph1-*` (your build script and probe), `quality/ph1/`,
  `TASK-PH1-NOTES.md`, and `_scratch_review/ph1/` at the repo root (your copy `game-a` and the hosted try-out).
- **Read, do not edit:** `play-local.cmd`, `index.html`, `vite.config.ts`, `tools/build.sh`, `tools/build-web.sh`,
  `tools/stage-crossing.mjs`, `render.yaml` (repo root) and all of `src/`. `src/main.ts` is in several hands, `src/title.ts` is
  UI1's, `src/title-first.ts` is FS1's, `src/dream/dream.ts` is PL1's and SB3's. If the phone needs something changed
  there, write the line you want in your notes.

## Decided already, and not yours to decide

- Decided by the supervisor: the launcher is new and only Desmic starts it; `play-local.cmd` and what
  `node tools/serve-local.mjs 8062` does stay exactly as they are; his server on 8062 is not stopped, restarted or
  tested against; nothing is published.
- It follows that nothing you run listens beyond this computer: the plan has the home link off unless he starts it,
  and Windows may already let Node.js in, so a server of yours on the network address would be open to his Wi-Fi.
- Desmic's: whether and when the level goes public, by which route, whether Render's automatic build is held, and his
  answer to Windows.

## What to show

- **The server, from this computer only.** Start it on a second loopback address such as `127.0.0.2`, which stands in
  for "another device's address". Print a small table: the bare address arrives at the level's full settings; a model,
  a picture and the voice pack are answered; a path outside the folder is refused; a malformed address
  does not end the server; `/__quit` and `/__gpu` are refused
  when the caller is not `127.0.0.1` (Node's `localAddress: '127.0.0.3'` makes such a caller). Also show that the
  server with no options still answers as before, on a spare port.
- **The phone's page, one run.** `openGame` in `tools/probes/lib/player.mjs` serves files itself at `http://gpu.test`,
  so it does not try your server. Write a small probe, started through `node tools/lock.mjs`, that opens the bare
  address with touch at 844x390, muted. Map a made-up name to your loopback address with Chrome's
  `--host-resolver-rules`: like the phone, that page is plain http and not "secure". `openGame`'s Chrome settings are
  worth copying, but its `offlineChromeArgs` already holds one such rule that blocks every name, and it sets the page
  offline. Use one combined rule (`MAP phone.test 127.0.0.2,MAP * ~NOTFOUND`) and leave the page online. Stills: the title, the lab's
  lines, the first moment of play. A `logic` run shows that it works (that
  lane is for the Low tier, so add `quality=low` to the address there); take the stills you show as looks in one `look`
  run.
- **The hosted copy, one run.** Served from this computer in a subfolder (this shows its paths are relative), opened
  with no `#hash`, at 844x390 and 1920x1080: the title and the first moment of play, with the list of files that were
  not found (the aim is none). Print its number of files and its size.
- The launcher's window as he will see it, as text.

**Say plainly that you did not see:** a real phone, touch on glass, full screen and the landscape lock on Android, the
speed or memory on the F15 or S24, the link answered at the laptop's own network address (the launcher checks that when
he starts it), whether Windows and the Wi-Fi let a phone through, and what Windows asked. The microphone probably will not work over the home link, because Chrome keeps it
for secure pages; the game has a line for a refused microphone (`src/dream/dream.ts:164`). Tell him that before he
tries it. Also tell him that a reload starts the level again, since the level does not save yet.

If something in this brief cannot be done as written, stop and report instead of working around it.
