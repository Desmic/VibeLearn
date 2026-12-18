# Wind Garden

[Play Wind Garden](https://bellweather-wind-garden.vastperiwinkle17.chatgpt.site) without signing in.
This public Bellweather preview opens at the gap between two floating gardens.
The main story and the public Render demo have separate entry points.

## Where Bellweather has been published

- **Claude review artifact.** The 27 November entry in [STATE.md](STATE.md) records
  [Bellweather Painted Study](https://claude.ai/artifact/5767FASV8YrmnZSSh1Ug5y) v141,
  build `b-471d73bb0f3b` from `30081dd` plus docs. This is the latest game artifact release
  found in the project record. The established review workflow uses `tools/build.sh` and
  `tools/build-hosted.py`, then republishes the hosted files to that artifact on request.
  Its shell reads options from the URL hash. Check `tools/hosted/index.html` before relying
  on switches from the Vite launcher. The hash filter accepts lab and quality but omits
  dream, hud and city as of 16 December.
- **Public Render demo.** [Bellweather First Words](https://bellweather-first-words.onrender.com)
  was created directly in Render. The service and latest deployment were checked on 16 December.
  It serves `9c3f8fc` from 7 November. Auto-deploy from GitHub main is enabled. The build runs
  `bash experiments/bellweather-arcade/tools/build-web.sh` and publishes
  `experiments/bellweather-arcade/dist/web`. The older September Flask and Supabase pilot has a
  different service, branch and deployment process.
- **Public Wind Garden preview.** This standalone Vite deployment is an additional review link.
  The first release required sign-in, which failed with `access_denied`. On 16 December Desmic
  requested public access. The host now confirms anyone with the link can play.
  Neither existing game release was updated by this deployment.

## Play

Press Enter or tap Zip’s chest ring. Describe something, then press Enter. Use WASD or the thumbstick
to move. Reach the garden with the floating bell. Reload for a fresh attempt. For a local run on Windows,
double-click `experiments/bellweather-arcade/play-crossing.cmd`.

For an unguided playtest, share only the goal and controls. Record the first thing the player tries,
what they expected, and what happened. The crossing reads a full line using a finite vocabulary.
The town preview and the word-order puzzles keep their own memory settings.

## Version 1 · 16 December 2026

Version 1 is public at the original URL. The preview uses the local game changes on
VibeLearn base `ef213b7`. The source checkout for the hosted static files has its own history.

| Release detail | Value |
| --- | --- |
| Site | `appgprj_6b22869a89f881918acb103593a1c77c` |
| Deployment | `appgdep_6b2287a78f2881919de17aa36565e1f0` |
| Static site commit | `4465a80093331977159eb5148e4820beb47d6e61` |
| Game bundle | `assets/index-C6Uv--RK.js` |

The pre-publication checks passed on keyboard (12 crossing checks) and simulated landscape touch
(63 checks including the court and lab). Verified routes included a flower bridge, extending a short
plank in midair, and a cloud ride. A separate packaged-page test on the RTX 3060 Laptop started from
the site root with no query string, made a flower bridge, and reached Bell Garden with no missing local
requests. The physical phone and live microphone remain untested.

## Refresh the public preview

From `experiments/bellweather-arcade`, install locked dependencies with `npm ci` if needed, then run
these commands with a fresh output directory.

```sh
npm run build
node tools/stage-crossing.mjs dist ../../_scratch_review/wind-next
```

The staging tool includes runtime assets, licence notices and the voice pack. It sets the same entry
options as the Windows launcher, including High graphics, the in-world interface and the crossing.
The city overlay is off to keep the gap visible. Query parameters can override the defaults.
Use the site root for the hosted page because some runtime assets have absolute paths.

Serve the staged files and test the root page. Check the first cast, the exposed edge, a full crossing,
a ride and landing, removal on land, and the network log. For the scripted tests, build the module
output with `bash tools/build.sh` first, then run the following from the arcade directory.

```sh
node tools/dreamtest.mjs --only crossing --input keyboard --viewport 1366x768
node tools/dreamtest.mjs --input touch --viewport 844x390
```

For subsequent releases, update the same public site with the staged files as its static `dist`
directory. Keep the existing site identity and public access. Check the root URL without signing in and record
the version, static commit, deployment ID, checks and any limitations here. Publishing the garden
does not require a push to VibeLearn main.
