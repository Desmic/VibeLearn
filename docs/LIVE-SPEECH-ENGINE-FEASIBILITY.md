# A live speech engine for Zip and the leads: feasibility (12 December 2026)

**25 December 2026 · Historical for its scenes.** The attack, the flights and Zip's ears belong to the old game; the comparison of speech models stands.

Desmic, 12 Dec: "look at smaller LLMs or some models which may act as speech engine for our main character and
important side characters, such models are open source now, have a look at feasibility, advantage with these models
we can pass in current context and guidelines for next response in text or audio, no pre recorded lines, immersion is
higher".

Status: desk research only. Nothing was run. Every number below is someone else's measurement on their hardware.

## Where we are today
- 128 spoken lines, written in the story data, each with an acting direction; clips are made ahead of time by
  `tools/voice.mjs` with Gemini 3.8 Flash-Lite TTS and shipped as mp3 (3.5 MB in all).
- The free tier gives 10 clips a day. 70 lines are waiting on that quota. This is the pipeline's real bottleneck.
- The game is a three.js page, designed first for a phone held sideways, and the phone's GPU is already busy
  drawing it.

## Verdict in four lines
1. **Speech (text to audio) on the device is feasible now, phones included.** Small open models run in a browser tab
   on the CPU. What is not known is whether they act well enough for Zip.
2. **Writing lines live on the device is feasible on laptops and strong phones, not as a requirement for every
   phone.** The model is a 0.3-1.5 GB download and competes with the game for memory and GPU.
3. **A rented GPU server makes both work on any phone**, at a running cost per player and with a network wait. That
   is a spending decision for Desmic.
4. **Do not replace the authored lines; add a live layer beside them.** The lesson, the story spine and Zip's jokes
   stay written. Live lines go where a written line can never fit: reacting to what this player just did.

## The pieces, and what is open

### Writing the line (small language models)
| Model | Size on disk (4-bit) | Licence | Notes |
| --- | --- | --- | --- |
| Gemma 4 E2B | about 1.5 GB | Apache 2.0 | The strongest 2B-class model; 20-30 tokens/s in a browser on an M3 or RTX 3060 (third-party tests). No phone-browser numbers found. |
| Gemma 3 1B | about 0.5-1.3 GB | Gemma terms | Arm's phone demo: natively on a Pixel 9, 0.8 s to first token, 18 tokens/s, and it needed fine-tuning to stay in character. |
| LFM3 1.7B, Qwen3.5 0.8B/2B, Granite 4.2 3B | 0.6-2 GB | open | Candidates to compare; LFM3 1.7B was the fastest small model in one laptop test (13 tokens/s in 1.3 GB). |
| 1-bit models (Bonsai 1.7B) | about 0.3 GB (reported) | check | Would change the download problem; unverified. |

Browser runtimes: WebLLM (WebGPU only), Transformers.js (WebGPU with a CPU fallback), and a WebGPU port of llama.cpp.
WebGPU is now in Chrome, Edge, Firefox and Safari, including iOS 26 and Android 12+ on Qualcomm and ARM GPUs.

Precedents:
- **PUBG Ally (Krafton with NVIDIA):** a 2B model on the player's own GPU, in whatever VRAM the game leaves. They
  chose small and local for predictable response time; the world is closed (one map, a fixed item list); the model
  reads live game state through tools and treats that as the only truth; reflex actions never wait for it; a big
  teacher model was distilled into the small one.
- **Arm "First Contact":** the model returns a line plus two labels, and ordinary game code decides what happens. The
  model never drives the game directly. Quantising cost about five points of label accuracy.

### Speaking the line (text to speech)
| Model | Size | Licence | Where it runs | Notes |
| --- | --- | --- | --- | --- |
| Phonon 31m (Gradium, Oct 2026) | 64.5 MB | Apache 2.0 | Browser, CPU only (WebAssembly) | Streams in 80 ms frames. A voice is a small file; custom voices are designed in Gradium's hosted studio, then run locally. English only at this licence. |
| Kitten TTS v0.8 | 15-80M parameters | Apache 2.0 | Browser, WebGPU | Its WebGPU port reports about 1.2 s per sentence on an iPhone. |
| Kokoro-82M | 80-300 MB by precision | Apache 2.0 | Browser, WebGPU or CPU | The most used; fixed preset voices; on phones people fall back to the CPU build. No streaming. |
| Qwen3-TTS 0.6B / 1.7B | 4-8 GB VRAM | Apache 2.0 | A PC or server GPU | Streams from about 0.1 s; a voice can be described in plain words; follows spoken-style direction. |
| Chatterbox family | 110M-350M | MIT | GPU (Nano on CPU) | Strong in blind tests; expressive. |

### One model that listens and speaks
Moshi (7B), PersonaPlex (7B), MiniCPM-o 4.5 (9B) and Haru-4B (about 12 GB of GPU memory) are server-class.
LFM2.5-Audio (1.5B) is the small one to watch. For us the two-step route (write, then speak) is better anyway: we
need the text for the lettering in the air, and we must be able to check a line before anyone hears it.

## Why this fits Bellweather better than most games
- **Zip's speech engine is the subject of the game.** A real small model inside the page means the things we teach
  can be real: real next-word chances, a real tokenizer for the Loom, a real warmth dial for the Chime. That serves
  "unveiling more of that mechanism" more than any amount of live chatter does. (Inference: real distributions are
  messier than authored ones, so the authored puzzles stay and the real engine opens as free play after each stop.)
- **The in-world interface wants it.** Speech as lettering in the air can arrive token by token, exactly as the
  model produces it. The player watches a language model speak.
- **Feelings are data already.** If the model returns a feeling label with each line, the ears and the face act it.

## Risks, in order of weight
1. **Wrong teaching.** A 1-2B model will say false things about how language models work. Lesson lines stay
   authored; live lines may not make claims about the lesson.
2. **Not funny, not sharp.** Small models write flat jokes. Zip's jokes stay written ("fewer, sharper").
3. **Acting.** Today's clips are acted to a direction. Tiny speech models read; the bigger open ones act. Zip is the
   main character, so this needs ears, not a spec sheet.
4. **Phones.** Download size, tab memory, heat, and a GPU already drawing the game. The writer has to be optional.
5. **Unscripted words reaching players.** Short structured output, a rule check, and a written fallback.
6. **Testing.** Blind tests and the flow tests need the same run twice: fixed seed, or live lines off in the harness.
7. **Where the weights live.** The claude.ai artifact probably cannot fetch model files from other hosts (not
   checked); a live tier needs the game on its own host.
8. **Voices.** Designed voices only, never a clone of a real person (project rule); say in the credits that speech
   is synthetic.

## The shape I recommend: a live writer under a strict director
- **Authored, always:** the story spine, every lesson line, Zip's jokes, anything a test depends on.
- **Live, bounded:** townsfolk barks, Zip's idle thoughts, reactions to this player's last few acts (caught the wrong
  word twice, wandered off, stood staring at the view), and free talk with a lead at rest points.
- **The director is ordinary code.** It gives the model a small packet (who speaks and their sheet, the beat and
  goal, the last few player acts, facts it may mention, things it may not) and demands a fixed shape back: one line
  of at most about 14 words and one feeling from our list. A rule check passes it or drops it. If nothing good
  arrives in about a second, a written line plays. The model never changes game state.
- **Never wait on it.** It runs in a worker and writes the next few likely lines ahead, while the player walks.
- **Three tiers:** written lines with shipped clips (every device, today); written lines plus live speech on the
  CPU; live writer plus live speech (laptops and strong phones, opt-in download).

## The hosted route through OpenRouter (added 12 Dec, 09:00)
Desmic: "we can use a cheap api from open router, what is the cheapest way for this?"

Prices as listed on 12 Dec 2026; they move. My assumptions for one 20-minute session: 150 live lines, each about
600 tokens in (character sheet, beat, the player's last acts), 30 tokens out, 60 characters spoken.

| Piece | Cheapest sensible choice | Listed price | Per session | Per 1,000 sessions |
| --- | --- | --- | --- | --- |
| Writing | gpt-oss-20b, Mistral Nemo or Llama 3.1 8B | about $0.02-0.03 per million tokens in, $0.03-0.10 out | about $0.002 | about $2 |
| Writing, a stronger model | the 4 Dec Qwen model | $0.039 in, $0.29 out | about $0.005 | about $5 |
| Speaking, in the page | Phonon or Kitten on the player's CPU | nothing | $0 | $0 |
| Speaking, hosted, plain | Kokoro-82M | $0.62 per million characters | about $0.006 | about $6 |
| Speaking, hosted, acted | MAI-Voice-2.1-Flash class | $15 per million characters | about $0.14 | about $135 |
| Speaking, hosted, top | Eleven v3 | $80 per million characters | about $0.72 | about $720 |

- Writing costs almost nothing. Speech is the whole bill, and it runs from zero to 70 cents a session depending on
  how well the voice has to act.
- **One voice per character.** A character cannot have one voice for written lines and another for live ones, so
  the speech model chosen for live lines is also the one that makes that character's shipped clips. The listening
  test decides the cost: if a plain cheap voice is good enough for Zip, everything is nearly free; if only an acted
  voice is, either live speech costs about 14 cents a session, or live lines for that character are lettering only.
- Free model variants are for development only: 50 requests a day per account, 1,000 after $10 of credit.
- OpenRouter adds a fee of about 5.5% on credit bought.
- **The key cannot ship in the page.** The game talks to a small relay of ours, and the relay holds the key: a
  per-player rate limit, a daily spend cap on the key, and our origin only. A serverless worker suits this better
  than the Render free service, which sleeps when idle.
- The claude.ai artifact probably cannot call the relay (not checked), so a live tier means the game on its own host.
- Wait time is network plus model: write the next likely lines ahead while the player walks, and fall back to a
  written line after about a second.
- The same account clears today's voice backlog: all 128 written lines are about 8,000 characters, which is 12 cents
  at $15 per million and 64 cents at $80.

## Models that watch the picture and make the sound (added 12 Dec, 09:15)
Desmic: "there is a visual model, which takes in the scene and give music also voice to characters based on the
context on screen". I take this to be the video-to-soundtrack family; he has not named the model.

| Model | Takes | Makes | Open? | Notes |
| --- | --- | --- | --- | --- |
| Seed Audio 1.5 (ByteDance, late Nov 2026) | video, text and audio references, in any mix | a full soundtrack: voices, effects, music; dubbing in 30+ languages; separate tracks | hosted only (on OpenRouter) | 120 s a request; $0.15 a minute of audio, $0.90 a minute with a video reference. A voice can be held by a speaker ID or a reference clip. |
| MMAudio V2 (UIUC, Sony AI) | video and/or text | effects and ambience in time with the action; no speech | open code; check the weights' licence | Runs on a consumer GPU. |
| HunyuanVideo-Foley, ControlFoley | video | effects and ambience | open weights | Same job as MMAudio. |
| DualDub (paper) | video, the script, a voice sample | speech and background together | research | Shows the idea; not a product. |
| LTX-2, MOVA, Wan 2.5 | a prompt or an image | video and sound together | open | They make new video; they do not score ours. |

What it is good for here, and what it is not:
- **Not for live play.** These work on a finished clip and take seconds to minutes per clip. Play is not a clip, and
  at $0.90 a minute a 20-minute session would cost about $18. During play the game's own layered score and cues do
  this job for nothing.
- **Good for the fixed scenes.** The opening, the attack, the Warden's scene and the flights are the same every
  time. Capture each from the game, have the model draft effects, ambience and a music bed in time with the picture,
  keep what is good, and ship it as ordinary audio. All of the game's fixed scenes are a few minutes: a full pass
  costs single dollars.
- **Music needs our themes as the reference**, or every scene gets a stranger's tune. Seed Audio takes an audio
  reference, so the test is: our theme in, the scene's picture in, a variation scored to the cut out.
- **Voices still need the script and one voice per character.** Left alone it would invent what people say. With the
  line given and the character's voice held by a reference clip it becomes one more way to act a line, in time with
  the shot.
- Before anything from a hosted model ships: read its terms on owning the output, and record tool, prompt and date.

Possible fourth spike: one 30-60 second fixed scene, three versions (today's sound; the model with no reference; the
model with our theme as reference), for Desmic to hear. It needs the OpenRouter key, so it waits on that decision;
the open effects-only models could be tried on the RTX instead.

## Three small spikes (none started; none changes the order of work)
With OpenRouter available, spike 1 no longer needs a download: the same listening test can be made through the API
for well under a dollar, with the local open model kept as the fallback if no hosted voice is good enough.
1. **Open speech model on the RTX 3060, offline.** Make the 70 waiting lines and re-make ten of Zip's, Mira's and the
   Warden's with an open model (Qwen3-TTS first), and put them beside today's clips for Desmic to hear. If they hold
   up, the 10-a-day quota is gone whatever we decide about live lines. Needs a model download to the PC.
2. **Live speech in the page.** Phonon, Kitten and Kokoro in a worker behind a switch: time to first sound, and the
   frame-time cost while the game runs, at 844x390 on the RTX, the Intel UHD and one real phone.
3. **Live writer in one place.** Gemma 4 E2B and a 1B-class model behind a switch, for barks and Zip's idle thought
   in the town court only, under the director above: time to first token, tokens a second, frame-time cost, how many
   lines pass the rule check, and fifty sample lines for Desmic to read.

## Not verified
Everything measured: speeds on our devices, memory on a phone, the cost to our frame rate, how the voices sound,
whether a small model can hold Zip's voice without fine-tuning, and whether the artifact host can load model files.

## Sources
1. PUBG Ally, NVIDIA developer blog: https://developer.nvidia.com/blog/?p=119043
2. Arm, "First Contact: a mobile architecture for LLM-powered game characters" (5 Aug 2026): https://developer.arm.com/community/arm-community-blogs/b/mobile-graphics-and-gaming-blog/posts/first-contact-a-mobile-architecture-for-llm_2d00_powered-game-characters
3. WebGPU browser support, web.dev: https://web.dev/blog/webgpu-supported-major-browsers
4. WebLLM paper: https://arxiv.org/html/2412.15803v2 ; llama.cpp on WebGPU: https://arxiv.org/html/2605.20706
5. Gemma 4 E2B size and licence: https://www.ertas.ai/best/best-small-llm-for-local-deployment ; browser speeds: https://dev.to/alanwest/gemma-4-runs-on-a-raspberry-pi-i-tested-it-56c5
6. Small-model laptop test (LFM3, Granite): https://www.secondtalent.com/resources/open-weight-llms/
7. Phonon: https://gradium.ai/blog/release-phonon-open-weight ; browser build: https://github.com/fusor-rs/phonon-wasm ; https://vdf.ai/blog/best-local-tts-models/
8. Kitten TTS WebGPU: https://unpkg.com/kitten-tts-webgpu@0.1.1/README.md
9. Kokoro in the browser: https://cdn.jsdelivr.net/npm/kokoro-js@1.2.0/README.md ; three.js forum demo: https://discourse.threejs.org/t/local-browser-tts-with-kokoro-for-npc-dialogue-and-narration/91424
10. Open TTS comparisons (Qwen3-TTS, Chatterbox): https://www.cekura.ai/blogs/open-source-tts ; https://ocdevel.com/blog/20250720-tts
11. Speech-to-speech models: https://vdf.ai/blog/open-source-speech-to-speech-models/ ; LFM2-Audio: https://www.liquid.ai/blog/lfm2-audio-an-end-to-end-audio-foundation-model
