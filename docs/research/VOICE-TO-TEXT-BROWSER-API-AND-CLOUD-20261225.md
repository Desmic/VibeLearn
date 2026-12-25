> **Parked plan, kept 25 December 2026.** Desmic, on a call that afternoon: "the priority should be the core game, as of now ... voice is one such
> addition which would make our game be enhanced even more"; and "in browser ... is way more limiting ... the research should be more open ended than
> that". So this page is the other half (the browser's own recogniser, the game-side trick, cloud engines), not work in hand. Done from it on 25 December (commit 657315f): the recogniser is asked in the player's own
> English and takes five guesses (`src/kit/say-line.ts`). Not done: choosing among the guesses with the game's own reader, any recogniser of our own,
> any test with a real voice. When it is picked up again, widen it beyond the browser (a small server of our own, cloud engines) before choosing.

# Hearing English in any accent: the browser's API, the game's own trick, and cloud engines

Research, 25 December 2026. Nothing was tested with a real voice. "Source" means the claim was read in the browser's
own code today. "Derived" means my arithmetic.

## The short answer

- Yes, there is a cheap way. Today `listen()` (`src/kit/say-line.ts`) asks for British English, one guess, and takes it. Ask for
  the player's own English and up to 10 guesses, and let the game pick the guess that makes sense. Cost: nothing.
- It will not make every accent work alone, and on Android the extra guesses may not come.
- If a test with real voices shows it is too weak, a small relay to a cloud engine costs about $2 to $17 per 100,000
  spoken lines (a thousand players, a hundred lines each).
- Chrome's phrase biasing cannot be the main answer: it works only on-device, on desktop, with an American English pack.

## A. The browser's own Web Speech API

### The language tag
- `lang` is one tag, not a list ([spec](https://webaudio.github.io/web-speech-api/)). Chrome sends that one tag to Google's server
  ([source](https://github.com/chromium/chromium/blob/main/content/browser/speech/network_speech_recognition_engine_impl.cc)).
- It should matter, moderately. Google's 2017 paper: one pooled English model made 18.3% word errors on Indian English, a model
  tuned for India 16.2%; British 12.9% to 12.7%, American 10.6% to 9.7% ([paper, tables 2 and 4](https://arxiv.org/pdf/1712.01541)).
  Old research models, not today's service.
- For the browser itself I found opinion only: one developer reports `en-IN` forgives Indian sound merges and `en-US` is stricter
  ([dev.to](https://dev.to/wizmantraacademy/using-the-browsers-speech-recognizer-as-a-pronunciation-judge-23j2)). No measurement.

### Alternatives and confidence

| Browser | `maxAlternatives` | `confidence` |
|---|---|---|
| Chrome desktop, server mode | sent to the server, capped at 30; the server may return fewer | the server's number; if it is missing, a "stability" value stands in |
| Chrome desktop, on-device | always one guess | always 1.0 |
| Chrome Android | our number is never passed on; Chrome hands over whatever list the phone's recogniser returns | the phone's scores, or 1.0 for all when it gives none |
| Safari | honoured, cut to our number | highest segment score in the phrase |
| Edge | listed as supported; real behaviour not found | not found |

Sources: [Chrome server](https://github.com/chromium/chromium/blob/main/content/browser/speech/network_speech_recognition_engine_impl.cc),
[Chrome on-device](https://github.com/chromium/chromium/blob/main/content/browser/speech/soda_speech_recognition_engine_impl.cc),
[Android](https://github.com/chromium/chromium/blob/159.0.8154.113/content/public/android/java/src/org/chromium/content/browser/SpeechRecognitionImpl.java),
[Safari](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/Modules/speech/cocoa/WebSpeechRecognizerTask.mm),
[Edge support table](https://caniuse.com/mdn-api_speechrecognition_maxalternatives).
So: use the ORDER of the guesses, never a confidence threshold.

### On-device mode (`processLocally`, `available`, `install`)
- Chrome 139 on desktop and Firefox 160 (Edge is listed at 139 too, but see below). Not Chrome Android, not Safari's API
  ([compat data](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json)). Google, May 2026: Android and ChromeOS
  do not support it ([thread](https://groups.google.com/a/chromium.org/g/blink-dev/c/P8P-x7AnC6I)).
- The only English pack Chrome desktop enables by default is `en-US`
  ([source, release 159](https://github.com/chromium/chromium/blob/159.0.8154.113/components/soda/soda_installer.cc)). `en-GB` and `en-IN` packs are named for
  ChromeOS only ([source](https://github.com/chromium/chromium/blob/main/components/soda/constants.cc)). In current code, `available()` matches by language alone, so `en-IN` can
  report as obtainable while meaning the American pack
  ([source](https://github.com/chromium/chromium/blob/main/chrome/browser/speech/on_device_speech_recognition_impl.cc)).
- A pack is about 60 MB ([Chromium developer](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM)).
- A `quality` hint (command, dictation, conversation) was proposed for Chrome 150 desktop
  ([thread](https://groups.google.com/a/chromium.org/g/blink-dev/c/P8P-x7AnC6I)). No published accent figures for the packs.
- One project saw `install()` hang at 0 bytes in Chromium, Brave and Chrome for Testing; branded Chrome was not tried
  ([issue](https://github.com/amngy/glossa/issues/47)). Edge's local model: Canary and Dev only, behind a flag, `en-US` the only English
  ([Microsoft](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/speech-recognition-api)).

### Phrase biasing (`phrases`, `SpeechRecognitionPhrase`, `boost`)
- Listed from Chrome 142 on desktop (Edge copied from Chrome); not Chrome Android, not Safari
  ([compat data](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json)). The announcement had planned 140 ([intent](https://groups.google.com/a/chromium.org/g/blink-dev/c/FAoeEf5hcTg)).
- On-device ONLY. Setting `phrases` in normal mode ends listening with the error `phrases-not-supported`
  ([source](https://github.com/chromium/chromium/blob/159.0.8154.113/third_party/blink/renderer/modules/speech/speech_recognition.cc)). Never set them unconditionally.
- Boost is 0 to 10, default 1; the spec states no maximum number of phrases ([spec](https://webaudio.github.io/web-speech-api/)). I found no
  practical limit documented. Very high boosts may turn other words into the target ([MDN](https://developer.mozilla.org/docs/Web/API/SpeechRecognitionPhrase/boost)).

### Firefox, Safari, Edge
- Firefox 160 (November 2026), desktop: on-device, 40 languages, one model download first ([heise](https://www.heise.de/en/news/Firefox-160-adds-mini-windows-and-on-device-speech-recognition-11521432.html)).
  Android not yet. Phrases can be set but do nothing ([compat data](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json)).
  Mozilla's own thread says 161 ([thread](https://groups.google.com/a/mozilla.org/g/dev-platform/c/6f4l8P9hO6o)): test for the feature, not the version.
- Safari has it since 14.1 under the `webkit` name. It demands on-device recognition when the device supports it, else Apple's server
  ([source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/Modules/speech/cocoa/WebSpeechRecognizerTask.mm)). On iPhones, `continuous` is reported to never give a final
  ([guide](https://micdrop.dev/blog/web-speech-api)); we already use `continuous = false`.
- Edge's recognition failed with "network" errors in many countries from April 2026; Microsoft said on 24 June it should be fixed
  ([thread](https://techcommunity.microsoft.com/discussions/edgeinsiderdiscussions/web-speech-api-not-working-in-edge-v-147/4514880)). Typing must always stay.

## B. The trick on the game's side

### Who has done it
- **Lichess, spoken chess moves.** The best model. It listens in the page with a restricted word list, then matches what was heard to the
  moves LEGAL NOW. Each known mishearing has a cost, learned from many players' recordings; a match whose costs add to 1 is dropped.
  When two moves are close it draws them both on the board and asks
  ([readme](https://github.com/lichess-org/lila/blob/master/ui/voice/README.md), [code](https://github.com/lichess-org/lila/blob/master/ui/voice/src/move/voice.move.ts)). AGPL: take the idea, not the code.
- **Word-hunt, a browser voice game.** Asks for 10 guesses, lets the player pick an accent (Indian, American, British, Australian), and compares words by rough sound
  codes where commonly confused sounds are cheap to swap: b/p, t/d, v/w, th/t
  ([repo](https://github.com/NeelAvaiya/Word-hunt), [phonetic.ts](https://github.com/NeelAvaiya/Word-hunt/blob/main/src/speech/phonetic.ts)). It shows no licence: idea only.
- **A pizzeria over Google's recogniser.** Phoneme edit distance against 34 phrases, 451 phone clips in Spanish: word errors 33.7% to 29.1%. It improved 97
  of 325 wrong sentences. Allow a distance over 0.4 and it made things WORSE ([paper](https://arxiv.org/pdf/2102.09680)). A real help, not a cure.
- **Home Assistant's Speech-to-Phrase** knows only its own phrases. Said another way, a phrase is not found
  ([issue](https://github.com/OHF-Voice/apps/issues/54)).
- MIT-licensed parts exist: [double-metaphone](https://github.com/words/double-metaphone), [Microsoft PhoneticMatching](https://github.com/microsoft/PhoneticMatching).

### Our game, counted today
- `NAMED` in the lexicon: 4,372 entries, 638 of them of more than one word, 4,161 different words.
- I gave the 3,732 plain single words a rough sound code. Strict code: 69 share a code with another. Loose code (accent-proof: vowels
  ignored, b=p, t=d, v=w): 1,743 share one, nearly half; of the four-letter words, 463 of 531. Under it "kite" meets coat, goat,
  gate and kitty; "boat" meets bat, bed, pot and poet.
- So snapping to the nearest-sounding of 4,000 words would misfire constantly. Snap only to a SHORT list: what is in the scene, what the
  problem in hand wants, and what the next-word model would say next (tens of words, not thousands). My code is cruder than Double
  Metaphone; the shape of the result will hold, the numbers will move.

### What to build
1. Collect all guesses of the final result. Score each: its place in the list, how many of its words the game knows, how well each word follows the last (`ngram.ts`), and whether it names something in the scene.
2. If the best guess is made of words the game knows, use it as heard. Do not snap.
3. If one word is unknown, compare its SOUND with the short list. Snap only when it is close and clearly closer than the runner-up. Try joining and splitting neighbours too ("star fish").
4. Never swap one known word for another by sound alone; let another guess from the recogniser do that.
5. If two readings are close, let the world ask: both words shimmer, or Zip says what he thinks he heard. A made-up word that fits nothing stays as said; the game already has puzzled creatures for it.
6. Leave short words (three or four letters) alone unless the context is strong.
7. Keep a table of real mishearings from tests (heard, meant), as Lichess does, text only.

Misfires to expect: forcing deliberate inventions into dull known words; short words; a snap that is wrong and confident, which feels worse than an honest "what?".
A "wrong word" from a stuck accent must never be the player's fault in the fiction.

## C. Cloud engines

Job: 1,000 players x 100 lines = 100,000 clips. At 2 seconds each: 3,333 minutes, 55.6 hours. Costs derived from list prices; all but Groq double if the held clip is 4 seconds.

| Engine | List price | 100,000 lines | Word help | Indian-accent errors* |
|---|---|---|---|---|
| Cloudflare Whisper large-v3-turbo | [$0.000513/min](https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/) | about $1.70 (no minimum stated) | prompt | not listed |
| Gemini 2.5 Flash-Lite, audio in | [$0.30 per million audio tokens](https://aistudio.google.com/docs/pricing) | about $1.50 plus instructions and output | free text | not listed |
| OpenAI gpt-4o-mini-transcribe | [$0.003/min](https://developers.openai.com/api/docs/pricing) | $10, but [shuts 26 Feb 2027](https://developers.openai.com/api/docs/deprecations) | | 8.22% |
| Gemini Transcribe 1 | [about $0.0032/min in and out](https://aistudio.google.com/docs/pricing) | about $11 | [1,000 terms](https://aistudio.google.com/docs/models/gemini-transcribe-1) | not listed (older live model 6.59%) |
| Groq Whisper large-v3-turbo | [$0.04/hour, billed as at least 10 s a clip](https://console.groq.com/docs/speech-to-text) | $11 (not $2) | prompt, 224 tokens | not listed |
| Groq Whisper large-v3 | [$0.111/hour, same minimum](https://console.groq.com/docs/speech-to-text) | $31 | same | not listed |
| Deepgram Nova-3, recorded | [$0.0043/min, key terms +$0.0013](https://deepgram.com/pricing) | $14, $19 with terms | [500 tokens; 20 to 50 terms advised](https://developers.deepgram.com/docs/keyterm) | 9.57% |
| OpenAI gpt-transcribe | [$0.0045/min](https://developers.openai.com/api/docs/pricing) | $15 | | not listed |
| AssemblyAI Sync | [$0.30/hour, terms included](https://www.assemblyai.com/products/sync-speech-to-text) | $17 | yes | 5.47% (same model family, live version) |
| Google Speech-to-Text v2 (Chirp) | [$0.016/min, by the second](https://cloud.google.com/speech-to-text/pricing) | $53 | | not listed |

*[AssemblyAI's own benchmark](https://www.assemblyai.com/benchmarks), its accented-English table. A vendor's test: it puts itself near the top. Ordinary sentences, not two-word commands.

- **Conflicting accent evidence.** In a small 2024 test of phone numbers spoken in Indian English over the phone, Google's chirp_2 got 3.4% of lines wrong, Deepgram's older model 12 to 16%, open Whisper large-v3 23%
  ([lepisma](https://lepisma.xyz/2024/07/17/how-good-are-general-asr-apis-for-indian-english/index.html)). Whisper is cheap, but not clearly the accent winner.
- **Speed.** No source for exactly two seconds. For a 5.7-second clip from London, February 2026: Groq turbo 0.64 s median, Deepgram 0.71 s, OpenAI whisper-1 1.5 s, Gemini Flash models 1.1 to 2.3 s
  ([benchmark](https://github.com/charlesnchr/stt-benchmark)). AssemblyAI claims 0.134 s for Sync ([product page](https://www.assemblyai.com/products/sync-speech-to-text)); its own tutorial reports about 0.3 s for a short phrase
  ([tutorial](https://www.assemblyai.com/blog/build-dictation-app-sync-api)). Nothing measured from India.
- **Whisper's bad habit.** It can invent text in silence and repeat its prompt ([forum](https://community.openai.com/t/how-to-avoid-hallucinations-in-whisper-transcriptions/125300)). Cut silence first, keep the prompt short.
- **Calling it from a browser.** Never put a key in the page. Two ways: a relay that takes the clip, adds the key and returns the text; or a server that mints a short token.
  Deepgram tokens last 30 seconds by default and work for recorded clips too ([docs](https://developers.deepgram.com/guides/fundamentals/token-based-authentication)); AssemblyAI's last 1 to 600 seconds
  ([docs](https://www.assemblyai.com/docs/temporary-tokens.md)). Both services answered a cross-site browser check with permission when I asked them today. Either way a server is needed and needs limits per player, clip length and day.
  A Cloudflare Worker is free to 100,000 requests a day ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)).
- The game would then send voices to a company we choose. Say so before the microphone opens, keep no audio. Gemini's free tier may use the data to improve Google's products ([pricing](https://aistudio.google.com/docs/pricing)): not for players.

**In the page, no server.** Vosk runs in the browser with a fixed word list, 40 MB for American English ([vosk-browser](https://github.com/ccoreilly/vosk-browser), Apache). Its small Indian model lists 49% word errors on lectures
([models](https://alphacephei.com/vosk/models)): too weak for free speech, possible for a list of tens of words. Not a first choice for accents.

## The ladder

1. **First, free, small.** In `listen()`: (a) `lang` from the player: first `en-*` in `navigator.languages`, `en-IN` when the time zone is India, remembered, and a quiet choice of accent; (b) `maxAlternatives = 10`; (c) pass every guess on, not only `[0]`; (d) the picker of section B; (e) ignore confidence. The callers (`duel.ts`, `pieces-place.ts`, `dream.ts`, `hold-to-talk.ts`) keep getting one text.
2. **With it, a test.** Ten people, five or more accents, thirty lines each, laptop Chrome and Desmic's two phones. Log the guesses and what was meant. Count lines that did what the player meant: today's way, own accent tag, tag plus picker. My suggested bar, not a sourced one: 90% of lines right for every accent, not on average.
3. **If misses remain on short lists of words,** the learned mishearing table and the "which did you mean" shimmer.
4. **Only if accents still fail, or a browser cannot listen:** a relay with one cloud engine, called when the browser's guesses fit badly, not for every line. Try AssemblyAI Sync first (best Indian-accent figures here, key terms included, fast by its own claim) against Gemini Transcribe 1 and Cloudflare Whisper, on the recordings of step 2. Hearing the same line twice needs our own recording beside the browser's; try that on Android early, two listeners on one microphone may clash.
5. **Not now:** Chrome's on-device mode with phrases. American pack only, one guess, 60 MB, desktop only. Worth an experiment later. Vosk: only for a no-network version.

## Not confirmed today

- How many guesses Chrome's server and Android phones really return for a two-word line. Needs a five-minute test on his PC and phones.
- How much `en-IN` against `en-GB` changes Chrome's results now. No measurement found.
- Any practical limit on the number of phrases; whether branded Chrome installs the English pack reliably; the packs' accuracy with accents.
- Edge's alternatives and confidence, and whether its network fault is truly gone.
- Whether Firefox's recogniser returns more than one guess.
- Speed of a two-second clip from India to any cloud engine; whether Cloudflare, Deepgram, AssemblyAI or OpenAI bill a minimum per clip.
- Word errors for two-to-eight-word lines by accent. Every figure here is for longer or different speech.
- Android and Chrome code was read on the main branch as well as release 159; details may differ by version.
