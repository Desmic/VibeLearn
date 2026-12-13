# Task D1: say anything, typed or spoken, and Zip makes it from what he knows

## Why
Desmic, 14 Dec 2026: "let players speak things into existence using mic or typing, think Minecraft but with
generative technologies of many kinds (text, audio, video, sketches etc.) to allow players to build worlds,
challenges come from puzzles and boss battles like previously discussed". 12 Dec: "core mechanics as autocomplete
words is just a part of it ... we should work towards unveiling more of that mechanism by fun in game, also game
should feel magical like being dreamed out using words ... imagine minecraft but with words, magical no limit,
funny, fun, immersive".

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/RAISE-THE-BAR-20261214.md` section 4 ("Speaking things into
existence": three layers; this task is layer 1 only); `docs/UTTER-DESIGN.md`; `docs/DUEL-OF-WORDS.md` (what duels
will need from this); `src/kit/utter.ts`, `src/kit/made-things.ts`, `src/kit/compile.ts`, `src/kit/generate.ts`,
`src/utter-lab.ts`, `src/worlds/utter-lab.ts`, `tools/uttercheck.mjs`; how the test area is opened (`lab=utter` in
`docs/START-HERE.md`).

## Where things stand
Zip can say a phrase from words he carries and a thing compiles with a job (`kit/utter.ts`: three archetypes,
a lexicon, sites with needs). Words are picked from a ring; nothing can be typed or spoken; the catalogue is small
and its shapes are placeholders. Typing was parked on 5 October and is asked for now.

## What to build, in order; finish and measure each part before the next
### 1. A free phrase goes in: typing first, then the microphone
- Behind `?dream=1`, in the test area (`lab=utter&dream=1`) and anywhere in the court when Zip stands on open
  ground: one in-world way to open "say" (desktop: Enter; touch: a tap on Zip's chest ring), a line the player
  types on, sent with Enter. It is drawn as Zip's own lettering in the air (the paint treatment's lettering,
  `src/kit/air-letters.ts`, read-only for you), never as a web form field in view.
- Microphone: the browser's speech recognition where it exists, asked for only when the player taps the
  microphone mark, with the heard words shown as they come and editable before sending. Where it does not exist or
  is refused, typing remains and nothing breaks. No audio leaves the page by our code; say in your report what the
  browser itself does with it.
### 2. The engine reads the phrase as a language model would
- The phrase is split into words; words Zip has never read are marked. He holds only as many as his context
  allows (the site's or the world's `slots`, with the kit's `memory` rule); the player sees which words fell out.
- A word he does not know resolves to **the nearest thing he knows**, by a small table of word vectors shipped as
  data (make it from the lexicon and a few hundred common nouns and adjectives; a few dimensions is enough; say
  how you built it). He says so in a thought ("No 'castle' in me. Nearest I know: 'tower'."). This is the
  embedding lesson met by doing.
- Words he reads in the world (signs, people) join what he knows; the vector table is the outer limit.
### 3. A catalogue worth playing with
- Extend the kit's data so a free phrase can make at least 40 things from parts (the existing makers, the props in
  `public/props`, and procedural parts), with modifiers that combine: size, material, colour, number, floating,
  glowing, facing. Three more archetypes with real behaviour, as data plus kit code: something to climb or stand on,
  something that carries (floats, flies, rolls), something that sounds. Function is judged as the kit already
  judges it; wrong phrases fail in ways that show why.
- Things persist in the place for the session, can be unsaid (they fray and go), and have a count limit that is
  shown in the world, not on a panel.
### 4. Proof
- `tools/uttercheck.mjs` extended: every catalogue thing can be made by at least two phrasings; every modifier
  changes something measurable; unknown-word resolution is deterministic; the context rule drops the right words.
- `tools/dreamtest.mjs` (new, listed in `tools/checks.json`): drives the page, types ten phrases (known, unknown,
  too long, nonsense, empty, very long, a profanity from a short blocklist you add as data), and asserts what was
  made, what fell out and what Zip said. The microphone path is tested with a stub recogniser.

## Not in this task
A language model or any network call (layer 2). Generated models, textures, images, sound or video (layer 3). The
story's own beats, the stations, the paint interface's files, the city (task C1 owns `src/city/**`,
`authoring/city/**`, `public/city/**`, `src/worlds/first-words-city.ts`, and hooks in `island.ts`, `vista.ts`,
`quality.ts`). Duels.

## Constraints
- Everything new is behind `?dream=1`. With the switch off the build is unchanged: `npm run -s check` 18 of 18 and
  the flow test at 844x390 `--reading` with the two known failures on main only (`docs/STATE.md`). Run the flow test
  once, at the end, switch off, and the opening with `VL_EXTRA='&dream=1'`.
- Do not weaken what any check asserts. List every check you touch and why.
- Kit code stays game-agnostic (`src/kit/`); the game's words, things and vectors are data in `src/worlds/`.
- Typed text is the player's: never stored beyond the session's save, never sent anywhere, shown only after the
  blocklist check. Keyboard shortcuts must not fire while the player types.
- Files you may edit: `src/kit/utter.ts`, `src/kit/made-things.ts`, `src/kit/generate.ts`, new `src/kit/say-line.ts`,
  `src/kit/word-space.ts`, new `src/dream/**`, `src/utter-lab.ts`, `src/worlds/utter-lab.ts`, new
  `src/worlds/first-words-dream-words.ts`, `tools/uttercheck.mjs`, `tools/dreamtest.mjs`, `tools/checks.json`,
  `src/style.css` (one block, marked). Hooks in `src/main.ts`: as few lines as will do, each listed.
- Keep each file's line endings. Game jobs run under your lock. Landscape only.

## Measure and report
- The catalogue: how many things, modifiers and archetypes before and after; how many distinct results from 200
  random two- and three-word phrases.
- Evidence at 844x390 and 1280x720: typing a phrase, an unknown word resolving, a word falling out of context, three
  made things standing in the court, an unsaying. Look at every frame.
- What a first-time player would have to be told, if anything.
- Say plainly what is not verified: a real microphone, a phone's keyboard over the game, a real GPU, a person.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
