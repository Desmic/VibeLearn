# Bellweather: The First Words

A three.js web game played for its own sake. Zip is a new mind dropped into a floating
city of the year 4000, where spoken words come true. He is there to help humanity with its
inner questions, and has to find his own meaning first. The player is the human beside him,
whose words reach him and whose ways he learns. How a mind like his works is found
out by playing, never as a lesson. The story is `../../docs/THE-STORY.md`; what is being
built now is the first level, `../../docs/FIRST-LEVEL-BUILD.md`.

This folder is **the game** (the official direction since 3 Oct 2026; older notes calling it a
"visual study" or saying PlayCanvas is the runtime are historical). The game as it stood before
20 Dec 2026 (the courier story and its stops) is frozen at the git tag `old-game-20261220`.

**To play it** on Windows, double-click `play-local.cmd`. It builds the current source, serves
it at `127.0.0.1:8062` and opens the first level in Chrome (Edge if Chrome is missing). It needs
Node.js; the first run installs the packages.

**New here? Read `../../docs/START-HERE.md` first.** It covers what to read, where things
are, how to build and check, how the game ships, and the mistakes not to repeat.

Quick commands (from this folder):

```text
npm ci
bash tools/build.sh          # build into out/
npm run check                # types, story scripts, asset budgets
node tools/wholerun.mjs --root out --out quality/whole-844   # plays the first level once, in a real browser, with stills
```

Checks, benchmark, timing and voices: `tools/CHECKS.md`. AI play-testers:
`tools/AI-PLAYTEST.md`. Models are built by Blender scripts in `authoring/`.
