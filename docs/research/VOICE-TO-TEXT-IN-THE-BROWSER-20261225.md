> **Parked plan, kept 25 December 2026.** Desmic, on a call that afternoon: "the priority should be the core game, as of now ... voice is one such
> addition which would make our game be enhanced even more"; and "in browser ... is way more limiting ... the research should be more open ended than
> that". So this page is one half of the research (recognisers that run in the page), not work in hand. Done from it on 25 December (commit 657315f): the recogniser is asked in the player's own
> English and takes five guesses (`src/kit/say-line.ts`). Not done: choosing among the guesses with the game's own reader, any recogniser of our own,
> any test with a real voice. When it is picked up again, widen it beyond the browser (a small server of our own, cloud engines) before choosing.

# Hearing any accent in the browser: what exists on 25 December 2026

Web research only. Nothing was installed, run or timed on Desmic's laptop or phones. "(search)" marks a number seen only in a
search summary, whose page I did not read. "Not found" means I looked and found no figure.

## 1. The answer

1. **There is a cheap way, and it is mostly not a new model.** The game asks for one accent (`en-GB`) and one guess
   (`maxAlternatives = 1`) in `src/kit/say-line.ts` line 246. Ask in the player's own English (`en-IN`, `en-NG`, `en-US`...),
   take five guesses, and match them by sound against the few hundred words the game knows. No download, a few KB of code,
   and it covers Chrome on both phones and the laptop.
2. **No model I found hears all accents equally.** Every model with numbers by accent does clearly worse on some.
   The known word list is the game's advantage; a general recogniser does not have it.
3. **If a recogniser inside the page is wanted later, try Parakeet Redux first, on the laptop** (156 to 199 MB, runs on the
   processor, leaves the graphics card to the game). **For phones, Moonshine Small Streaming** (142 MB + 13 MB) is the practical
   one, but its accent results are the weakest here.
4. **The "30 MB model" is TinyASR** (Telegram). It fits the need well on paper, but its GPL-3.0 licence asks for the source of any app
   that ships it. Do not use it in a closed commercial game unless its author grants another licence.

## 2. The candidates

Sizes marked * are file sizes I read from the host today. WER = words wrong per 100.

| Model | Download | Licence for a sold game | Streams | Holds to a word list | Runs in browser today |
|---|---|---|---|---|---|
| Web Speech API (now used) | 0 | browser's own service | yes | `phrases`: desktop Chrome 142+ only, on-device mode | Chrome; [not local on Android](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/SpeechRecognition.json) |
| [Parakeet Redux](https://moondream.ai/blog/introducing-parakeet-redux-and-ultra) (Moondream, from NVIDIA) | 178 MB; [156 MB*](https://huggingface.co/spuntly/parakeet-redux-web) or [199 MB](https://github.com/fusor-rs/parakeet-redux-wasm) packed for browsers | yes, CC-BY-4.0 with credit | re-reads while you speak | none found | yes, [v0.1, experimental, phones not measured](https://github.com/fusor-rs/parakeet-redux-wasm) |
| [Moonshine Streaming](https://github.com/moonshine-ai/moonshine/blob/main/docs/models/available-models.md) tiny / small / medium | about 45 / 142 / 269 MB*, plus 13 MB* engine | yes, MIT | yes, built for it | yes, [key terms](https://github.com/moonshine-ai/moonshine/blob/main/docs/models/domain-customization.md), a push and not a lock | yes, [npm package 0.1.6](https://www.npmjs.com/package/@moonshine-ai/moonshine-wasm) |
| [Whisper](https://huggingface.co/onnx-community/whisper-base.en) tiny.en / base.en / small.en, 8-bit | 41 / 77 / 249 MB* | yes, Apache-2.0 (tiny.en, base.en cards; small.en card not checked) | no, whole clip | yes, [grammar in whisper.cpp](https://sources.debian.org/src/whisper.cpp/1.8.3%2Bdfsg-2/examples/command/command.cpp), with a [browser chess demo](https://whisper.ggerganov.com/wchess) | yes |
| [Distil-Whisper small.en](https://huggingface.co/distil-whisper/distil-small.en), 8-bit | 172 MB* | yes, MIT | no | as Whisper (not confirmed) | ONNX files exist |
| [Cohere Transcribe 2 Nano](https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano) (Dec 2026) | [323 MB*](https://huggingface.co/kaptionai/cohere-transcribe-2-nano-speechcpp-wasm) | yes, Apache-2.0 | not found | not found | weights packed for it; the engine is another company's, its availability not checked |
| [TinyASR](https://github.com/dkaraush/tinyasr) (Telegram, Dec 2026) | 32 MB (English) | **GPL-3.0: asks for the app's source** | yes | yes, but its [context call](https://github.com/dkaraush/tinyasr/blob/main/include/tinyasr.h) drops common words, which are most of ours | yes |
| [Vosk small en-US](https://alphacephei.com/vosk/models) / en-IN | 40 / 36 MB | yes, Apache-2.0 | yes | **yes, a true lock**: [grammar argument in vosk-browser](https://github.com/ccoreilly/vosk-browser/blob/master/lib/src/model.ts) | yes; npm release 0.0.8 is old, repository active this month |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) + small streaming Zipformer | [46 MB*](https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-en-20M-2023-02-17) plus engine (size not found) | yes, Apache-2.0 | yes | [hot words, in beam search](https://github.com/k2-fsa/sherpa/blob/master/docs/source/onnx/hotwords/index.rst); the [browser code has the setting](https://github.com/k2-fsa/sherpa-onnx/blob/master/wasm/asr/sherpa-onnx-asr.js), not tried | yes |
| [Parakeet 0.6B](https://huggingface.co/onnx-community/parakeet-ctc-0.6b-ONNX), full | 454 to 661 MB* | yes, CC-BY-4.0 | some versions | not checked | yes, too big here |
| [Canary 180M Flash](https://huggingface.co/istupakov/canary-180m-flash-onnx) | 219 MB* | yes, CC-BY-4.0 | not found | not found | ONNX files, no ready page found |
| [Kyutai STT 1B](https://huggingface.co/kyutai/stt-1b-en_fr) | about 2.4 GB* | yes, CC-BY-4.0 | yes | not found | no small browser build found |
| [sanoASR](https://huggingface.co/ampixa/sanoasr) | 2.6 / 6.7 MB | yes, Apache-2.0 | yes | none mentioned | yes; its authors say accented speech is "much worse" |
| Kroko | 156 MB* ([model page](https://huggingface.co/Banafo/Kroko-ASR)) | unclear: CC-BY-SA community models, card says "other" | yes | not found | yes |

WebNN: I found no speech build that depends on it, and did not search for it separately.

## 3. Accents: the numbers

**Large and medium models, 14 accents, real people in long unscripted call-centre talk** ([AppTek, Table 3](https://arxiv.org/pdf/2604.27543)).
This is harder than our short lines, so compare models and accents, not absolute values.

| | US general | England | Scotland | India | China | Singapore | average |
|---|---|---|---|---|---|---|---|
| Parakeet 0.6B v3 | 5.5 | 10.3 | 12.1 | 9.7 | 12.9 | 12.4 | 9.2 |
| Whisper large v3 | 9.9 | 16.6 | 17.3 | 11.9 | 20.1 | 18.0 | 15.0 |
| Canary 1B v2 | 7.6 | 11.5 | 14.3 | 12.9 | 14.7 | 14.9 | 11.2 |
| Kyutai 2.6B | 6.7 | 11.3 | 14.1 | 14.9 | 15.6 | 16.5 | 11.3 |

**Small Whisper, real people reading the same sentences** ([student-scale project, 31 speakers](https://github.com/acokeke14/whisper-accent-robustness); Scottish is one speaker):

| | US | Scottish | Hindi | Korean | Spanish | Arabic | Mandarin | Vietnamese |
|---|---|---|---|---|---|---|---|---|
| tiny | 5.3 | 9.3 | 14.3 | 17.8 | 23.2 | 24.2 | 28.3 | 37.7 |
| base | 4.1 | 6.7 | 11.1 | 14.3 | 17.6 | 19.9 | 20.6 | 31.4 |
| small | 2.3 | 3.7 | 8.1 | 9.4 | 13.7 | 15.4 | 15.7 | 24.5 |

**Moonshine beside others, computer-made voices, one per accent** ([Walkie, 80 clips](https://trywalkie.com/en/blog/on-device-speech-to-text-benchmark)). Weak evidence, but the gap is large:

| | US | UK | India | Australia |
|---|---|---|---|---|
| Moonshine small | 3.8 | 17.5 | 16.4 | 12.6 |
| Moonshine tiny | 9.1 | 23.1 | 25.2 | 42.7 |
| Whisper small | 3.1 | 2.4 | 4.9 | 3.5 |
| Parakeet v3 | 2.1 | 4.5 | 6.3 | 4.5 |

Other points:
- **Moonshine on real Indian speech** looks closer to Whisper: 13.9 untuned, against 15.2 for Whisper base and 10.5 for Whisper small,
  each from a different project and split of the Svarah set (search). So the table above may overstate its weakness.
- **Parakeet Redux** made 3.6 errors against 2.2 for its full-size parent on [12 speakers with 12 first languages](https://abhashchakraborty.tech/writing/how-small-can-speech-recognition-get).
- **Cohere Nano** has the best accent figures among models that can run in a page: [12.84 on EdAcc](https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano) (accented conversation) and [2.95 on Indian English](https://cohere.com/blog/transcribe-2). These are the maker's own.
- **African English stays hard for everyone.** By country, [Whisper large v3 16 to 27, Parakeet 0.6B v2 9 to 33](https://arxiv.org/html/2511.14255); about 32 on spoken bank commands for both.
- **TinyASR**: 7.8 on FLEURS and 13.5 on Common Voice for English ([its page](https://github.com/dkaraush/tinyasr)). No split by accent.
- **Vosk's Indian model** scores [49 on Indian lectures](https://alphacephei.com/vosk/models), free vocabulary. A word list would help; by how much, not found.
- **Google's recogniser in Chrome**: no published numbers by accent found, so today's setup is unmeasured too.

## 4. Speed, memory, battery

- **Mid-range phone, native app and not a browser** (Snapdragon 870, [measured](https://github.com/davamix/ondevice-streaming-asr-bench)):
  Moonshine tiny uses 0.40 of real time and about 0.4 GB; small 0.73 and 0.75 GB; Whisper base 0.76 to 0.88 and 0.57 GB; Whisper small
  slower than real time; Parakeet v3 about 0.6 and 1 GB. The **Galaxy F15 should be weaker** than this phone (my judgement), and our game is running as well.
- **Battery** on that phone: six minutes of continuous Moonshine small or Parakeet cost about 2 points. Listening only while the player speaks costs far less.
- **Pixel 10a**: Moonshine tiny / small answer [92 / 234 ms](https://github.com/moonshine-ai/moonshine) after speech ends (native).
- **Laptop, in Chrome**: Parakeet Redux did 116 s of sound [in 3 s with eight threads, 16.6 s with one](https://github.com/fusor-rs/parakeet-redux-wasm), on an Apple M4 Pro.
  On an older six-core laptop, native, it took [0.48 s a clip and about 1 GB](https://abhashchakraborty.tech/writing/how-small-can-speech-recognition-get).
- **Moonshine tiny in Chrome** (M1 Max): line ready about 0.6 s after speech, [about 650 MB over a blank page](https://github.com/AnthusAI/Chatticus/pull/384), and its idle threads burn 16% of a core unless capped.
- **Cohere Nano in Chrome** on an old Intel i5: [7.4 times real time, 0.38 to 0.46 GB](https://huggingface.co/kaptionai/cohere-transcribe-2-nano-speechcpp-wasm).
- **No browser speed on the S24 Ultra, F15 or any similar phone was found, for any model.**

## 5. Holding it to a known vocabulary

- **By matching afterwards (works with any recogniser).** Compare each guess with the game's words by sound, weighted by what can be said here and now.
  "Kait" becomes "kite". Keep the raw words when nothing is near, since players may say new things. This is my design suggestion; no published gain found for it.
- **Chrome's `phrases`**: desktop only. Chrome's test expects the cloud recogniser to answer [`phrases-not-supported`](https://chromium.googlesource.com/external/w3c/web-platform-tests.git/+/HEAD/speech-api/SpeechRecognition-phrases-manual.https.html) (search), and [the spec refuses the session](https://webaudio.github.io/web-speech-api/) in that case. So it needs `processLocally` and a language pack of about 60 MB (search).
- **Moonshine key terms**: with a hundred terms, errors on them fell [from 9.7 to 7.1 (small)](https://github.com/moonshine-ai/moonshine/blob/main/docs/models/domain-customization.md) at the default strength. Its makers say plainly it "cannot help with a new accent".
- **Vosk grammar and whisper.cpp grammar** constrain harder. Neither publishes a before-and-after figure. A lock also forces a wrong word when the player says something outside the list.
- **Bias can mislead.** In an [accent study](https://arxiv.org/html/2611.41260v1), context cut errors by 2 to 8%, most for short answers and stronger accents, but models then wrote the expected word when another was spoken. The same study found single-word answers the hardest of all (34 to 68% wrong).

## 6. The pick, and what it costs

**Step 1, now: keep Web Speech, fix how it is asked, add the matcher.**
- `lang` from the player's own English locale in `navigator.languages`; if it lists none, keep one default and let the player choose once.
  Google's cloud service has [codes for India, Nigeria, Kenya, Singapore, South Africa and others](https://docs.cloud.google.com/dotnet/docs/reference/Google.Cloud.Speech.V1/latest/Google.Cloud.Speech.V1.LanguageCodes.English); that Chrome passes them to matching models is likely, not confirmed.
- `maxAlternatives = 5`, and hand all guesses to the matcher. `listen()` now joins only the first guess, so its callback must carry the rest.
- Change it in `src/kit/say-line.ts`; the callers I saw are `src/city/pieces-place.ts` (line 264) and `src/city/duel.ts` (line 124).
- Cost: one small kit module and its word list, no download, no extra memory. Sound still goes to Google in Chrome. Firefox and Samsung's browser stay uncertain; typing remains.

**Step 2: measure before adding a model.** Record 20 game lines from 8 to 10 people with different accents, on the laptop and an S24 Ultra, with their consent.
Count "the right thing came true", not WER. Run the same recordings through step 1, Parakeet Redux, Moonshine small and Whisper base.

**Step 3, only if step 1 falls short or privacy matters: a local ear.**
- **Laptop: Parakeet Redux, with the same matcher.** It has the best accent evidence for its size among models a closed game may ship. It uses the processor only.
  Cost: 156 to 199 MB once, fetched after the player first taps the microphone; probably 0.5 to 1 GB of memory (up to 2 GB allowed); a worker and an experimental v0.1 engine; credit to Moondream and NVIDIA.
- **Phones: stay on Web Speech.** If they must be local, Moonshine small: 155 MB once, about 0.75 GB of memory on a phone, and words appear as they are spoken.
- Fast builds of both need the page served [cross-origin isolated](https://github.com/moonshine-ai/moonshine/blob/main/language-bindings/wasm/README.md) (two server headers). That can block outside files that lack the right header, so test the game's assets and its host first. I found no such headers in our local `tools/*.mjs` servers.

**Why not the others:** TinyASR for its licence; Cohere Nano for 323 MB, though it is the one to try if accents still fail on the laptop; Whisper small for phone speed;
Whisper tiny and base for accent errors; Vosk as the cheapest fallback trial (40 MB, true word lock) but with old models and poor open-vocabulary accuracy.

## 7. What is uncertain

- Everything about our own laptop, phones, frame rate and lines: nothing was run.
- How well Google's recogniser does by accent, and how much the locale setting changes it.
- How far the matcher closes the gap. It is the core of the pick and only our own recordings can show it.
- Whether Redux's threads disturb the game's frame rate. The PC's processor is already often full.
- Whether Android Chrome has gained local recognition very recently. The [compatibility data](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/SpeechRecognition.json) says no today, as does a [May 2026 Chrome thread](http://www.mail-archive.com/blink-dev@chromium.org/msg16502.html) (search).
- Accent numbers for Moonshine on real voices (sources disagree), and for Canary 180M, Kroko, sherpa's small model and TinyASR (none found).
- The licence readings are mine, not a lawyer's.
