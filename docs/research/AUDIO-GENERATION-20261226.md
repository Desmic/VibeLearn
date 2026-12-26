# Making sound and music with OpenAI and Google: what exists, what it costs, how we will use it (26 December 2026)

Desmic, 26 Dec, about 18:45: "note, openAI or codex can now generate music or audios, first Research see how people are
using it and also check out official docs, consider rate limits, apply your thinking and creativity, then proceed".
About 18:50: "also note we have google AI plus subscription, so we can use it within rate limits etc."

Two research runs answered this the same evening (workflows `wf_5c2ac5c9-1b3` on OpenAI and Codex, `wf_36fb95dc-a93` on
Google; each with researchers on the official pages, on how people use it, on limits and rights, and a sceptic who
re-checked every claim). **Nothing was generated and nothing was spent for this page.** The plan in section 5 is the
supervisor's; the two first-batch proposals with every prompt are in `AUDIO-FIRST-BATCH-PROPOSALS-20261226.md` beside this page.

## 1. OpenAI: "Sound" in ChatGPT and Codex (launched 23 December 2026)

- A new text-to-audio model, in ChatGPT (the Work mode with higher reasoning, not Instant) and in Codex, on every paid
  plan from Go up. **It is not in the API.**
- It makes stereo sound effects, ambience, instrumental music and synthetic speech, 0.1 to 180 seconds a call. Users
  measured 48 kHz 16-bit stereo WAV (OpenAI gives no written format).
- It does not make singing or lyrics, does not copy an artist, does not clone a voice, and **takes no audio in**: no
  reference melody, no editing of a file we give it.
- OpenAI's Sound plugin (`audiogen` 1.0.25, skill `generate-audio`) is already in this PC's Codex plugin cache. Other
  people call it from the command line by writing `$audiogen:generate-audio` in a `codex exec` prompt (reported on
  versions 0.177.3, 0.179.0 and 0.180.0; ours is 0.180.0). **Not tried here yet.**
- A request is a description of up to 4,000 characters plus up to five each of keywords, genres and instruments;
  optional timed sections (start and end seconds) place events on a timeline; a seed keeps related takes similar.
- Each finished job gives a WAV and a signed `.dat` file. **Only the `.dat` lets a clip be continued, so both are
  kept.** When continuing, the model hears only the last 30 seconds. Finished clips can be fetched again by task id for
  seven days.
- No stems, no loop switch, no tempo or key lock. Loops are made locally with a crossfade.
- **Limits:** it spends the same five-hour and weekly allowance as Codex and ChatGPT, which is the allowance Astra
  uses. OpenAI publishes no cost per clip. One hobbyist read about one weekly point for 8 to 11 short sounds (plan not
  stated). If the account holds bought credits, requests past the limit can draw on them by themselves: check the
  usage page first and stop well short. (Astra's run on 26 Dec ended by itself at the limit, which suggests none are held.)
- **Reported faults:** loudness varies wildly between takes (peaks from -49 to -3 dB), some takes are nearly silent,
  attacks come late, a moderation filter sometimes blocks harmless requests, and one open report from Windows 11
  describes clips that generate but do not save locally.
- **Rights:** the general terms assign the output to the user "to the extent permitted by law". No page found says
  in so many words that Sound output may go in a commercial game, and none forbids it. Output may not be unique.
  Every clip carries an inaudible SynthID watermark. Do not present it as made by a person. Speech is less clear
  (a clause on generated voices asks for disclosure), so no voices are asked of it.

The sceptic's verdict: Yes for (a) and (b), no for (c). (a) ChatGPT app on Plus: OpenAI's release notes (23 Dec 2026), help article and system card all say Sound makes effects, ambience, instrumental music and speech on all paid plans, on web and desktop, using Work with higher reasoning. The rollout may not have reached this account, and I did not check. (b) Codex command line: OpenAI's pages say 'Codex' without naming the command line, but independent users report clips made with `codex exec` and `$audiogen:generate-audio` on versions 0.177.3, 0.179.0 and 0.180.0. On this PC, OpenAI's Sound plugin 1.0.25 is in the plugin cache and its tools are in the tool cache refreshed today. (c) API: OpenAI says Sound is not available there; its API audio guides cover speech and voice only. Four things stay unproven until somebody tries it here. First, whether a call from this account succeeds. Second, whether the file can be saved: an open issue, reproduced on Windows 11 in the Codex app, reports clips that generate but cannot be downloaded locally. Reported ways round it are fetching the clip through ChatGPT Work, or having the calling program save the WAV from the signed link in the `codex exec --json` log. Third, what a clip costs against the five-hour and weekly windows. Fourth, whether the music is good enough, loops cleanly and follows a stated key or tempo. The cheapest useful test after the 23:11 reset is one short clip, saved to disk, with both usage meters read before and after.

Of 96 claims the sceptic confirmed 87 and could not tell on 9; none was refuted. Still missing:

- What one clip costs on Plus, whether length changes the cost, and whether Sound has its own cap besides the shared five-hour and weekly windows. OpenAI publishes no figure, and the only outside readings are whole-percent weekly numbers taken with other work running.
- Whether Sound is enabled for this account and whether a generate call succeeds from this PC. Not tested, and no such test was allowed in this task.
- Whether the WAV and .dat can be saved locally from `codex exec` on this Windows PC, given the open download issue, the python3 Store stub and the sandbox's network setting.
- Whether an unattended `codex exec` run here stops for approval at the Sound call. Outside reports suggest it need not.
- Whether the account holds purchased credits, which eligible requests can use automatically after the included limit. This matters because nothing may be spent.
- An explicit OpenAI statement that Sound output may be used in a commercial game. The general terms assign output rights, but no Sound-specific licence was found, and the Service Terms page (14 Dec) predates the launch.
- Which terms govern speech made with Sound voices: the Prompt-to-Voice clause (disclosure required) or only the general terms.
- The official output format. 48 kHz 16-bit stereo WAV comes from two users' measurements, not from an OpenAI specification.
- Whether separately generated layers can share tempo, key and phase well enough for adaptive music. No test was found, and there is no stem export or tempo lock.
- Whether music loops cleanly from the prompt alone. The projects found made their loops locally with a crossfade.
- Independent judgement of the music's quality for a high-end game. Evidence is a few remarks and one 51-second sample.
- Whether the gpt-6.3-astra model, the only one listed that accepts audio input, can review takes by ear in this setup, and what that adds to usage.

## 2. Google, on the AI Plus plan Desmic has

- **Flow Music (flowmusic.app)** is where the music is. AI Plus includes its Starter plan: 3,000 credits a month
  (about 600 songs at 5 credits), eight at once, downloads as MP3, WAV or M4A, and "commercial use rights" named as a
  benefit. Songs run 45 seconds to 5 minutes at 48 kHz stereo.
- **It takes reference audio**: a hum or recording of up to four minutes, or an uploaded file; also an image, lyrics,
  a tempo, a length, a seed. It can edit a section, extend a piece, and split it into four stems (about 1 credit).
- Lyria 4 (launched 15 December 2026) is most likely the model there; the "Music model" setting will say.
- **No Google sound-effects model was found.** Effects and ambience are the OpenAI side.
- Loops are not a feature: in one game test four of five "seamless loops" faded out. Cut at a bar line locally.
- The Gemini app also makes music ("Create music", Lyria 3.5, about a minute on Plus, MP3 or MP4, a shared daily
  allowance). On the API, Lyria is paid only: our free key makes no music.
- **Gemini as a listener:** 10 minutes of audio or 5 minutes of video a prompt in the app; it hears a mono, reduced
  version. Good for rough screening and for comparing two versions; not for stereo, loop clicks or fine mix. Ask one
  checkable sound question first, as with every hearing model.
- Not proven until somebody opens it signed in: that Lyria 4 is in this account, that the 3,000 credits are linked,
  how good it is for this game. A policy update is announced for 5 January 2027. Never buy credit packs.
- The sceptic on this side: 76 confirmed, 5 refuted, 4 cannot tell.

## 3. This game's sound as it stands

- There is a whole score, and **it is played by code on computed instruments; there are no music files.** That is
  why it can follow the player. Nobody who hears has heard it.
- Zip's tune is E G A F#. The town has one key. A high C is kept back for his first word aloud.
- Where a made piece would lift the game most, in the order a researcher read it from the code: the first word aloud;
  the wave ride; the opening film; the morning's tune; the town's saying; the Warden's coming and the taking; the
  seal's exchanges; Mira's theme; the ending and credits; real bells and people's hums ("the cheapest lift", heard
  all the time).

## 4. The thinking

1. **The score stays ours; we generate the players and the material of the world.** A generated track cannot follow
   play, and Sound cannot be given our tune. So Sound is asked for *instruments* (separate notes of real bells, of one
   solo viola), cut and tuned here and played by the score that exists: the tune stays exact and the sound becomes real.
2. **Every word gets its own sound of coming true.** A gathering of air under his last syllable, the arrival of the
   material, then the city's answer. One recording holds twelve separate takes ("a contact sheet"), cut apart here; the
   word's spelling picks the take, so "kite" always sounds like kite and two words rarely match. This is the sound of
   the game's magic, heard before every made thing, and only a generator makes hundreds of takes practical.
3. **The city hears you.** A far bell answers a word made for the first time; over a morning the player's new words
   slowly ring Zip's tune without the high C. The bells stop when the Warden comes and one returns after the first
   word aloud.
4. **The Warden is a map with no territory** (Desmic, 25 Dec: "it is detailed but not complete it lacks the actual
   knowing or experience of it"). In sound: Zip's four notes on one bell, strictly even, with F natural where the F#
   should be, no hall, damped by hand. No generation. If silence is stronger, silence stays.
5. **One true performance where size matters and no tune is needed:** an orchestra on an open fifth on C that enters
   exactly on the high C of the first word aloud, and once more at the top of the wave.
6. **Flow Music for what is played once from start to end** (the opening film, the ending and credits), with our own
   tune given as reference audio, rendered from the code score, so the themes are kept.
7. **A solo viola as the one beside him** (the player): it shares the tune in the morning, answers each thing the
   player makes in the shut place with one low note, and joins him at the first word aloud. A device of the music, to
   be tried and heard; Desmic's to overrule.

## 5. The order (supervisor, 26 Dec)

0. Before any clip: read the Codex usage and whether credits are held. Sound and Astra share one allowance (week at
   39 % on 26 Dec; the five-hour window returns at 23:11).
1. **One call as the trial: the seven bells.** It settles whether the call works on this account, whether the WAV and
   `.dat` save on this PC, whether asked pitches are followed, and what the meters do. If it will not save, fetch the
   same clip by its task id; never make it twice. If the call is blocked, stop and say so.
2. If it saved: the gathers sheet, the four arrival sheets (cloth and glass, wood and stone, wings and water, light and
   everything else), the viola notes, the bloom. Read the meter after each; **stop at about 5 points of the week** for
   sound, the rest of the window goes to Astra.
3. Machine checks here with ffmpeg and Python: present, not silent, onsets and gaps, pitch of each strike, tails,
   clipping, loudness levelled. Gemini for a rough listen and for comparing two versions. **Desmic's ears pick.**
4. A builder wires chosen pieces behind an address switch, the computed sound staying as the fallback. Nothing
   replaces a computed sound by default until Desmic has compared the two.
5. Flow Music after Desmic has signed in there himself: the ending first, the film's music when its cut is locked.
6. For every file: the date, the prompt, the task id, the service and its terms on that day, and that it is AI-made,
   in a LICENSES record beside it. Masters (WAV and `.dat`) stay out of git, as voice masters do.

## 6. Sources

OpenAI and Codex (most cited first):

- https://github.com/eerovil/ai-pelit/issues/736
- https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex
- https://github.com/openai/codex/issues/70477
- https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits
- https://news.sulat.com/2026/12/24/chatgpt-codex-sound-generation/
- https://learn.chatgpt.com/docs/pricing
- https://openai.com/policies/service-terms/
- https://community.openai.com/t/sound-generation-in-chatgpt-and-codex/1447015
- https://deploymentsafety.openai.com/sound/sound.pdf
- https://github.com/Magistairs/The-Game-Making-Agent-Audio/issues/272
- https://github.com/eerovil/ai-pelit/issues/743
- https://github.com/tom-ricci/wstack/pull/113
- https://openai.com/policies/row-terms-of-use/
- https://app.cinevva.com/guides/ai-sound-effect-generators
- https://github.com/openai/codex/issues/70757
- https://help.openai.com/en/articles/6825453-chatgpt-release-notes
- https://learn.chatgpt.com/docs/changelog
- https://www.digitalapplied.com/blog/chatgpt-sound-effects-music-plans-limits
- https://acemusic.ai/use-cases/make-game-background-music-with-coding-agents/
- https://api.github.com/repos/openai/codex/releases
- https://deploymentsafety.openai.com/sound
- https://dev.to/lumiogames/chatgpt-and-codex-now-generate-native-game-sfx-and-music-here-is-my-51-second-live-test-2efn
- https://developers.openai.com/api/docs/guides/audio.md
- https://developers.openai.com/api/docs/guides/text-to-speech.md
- https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/699
- https://github.com/IgorWarzocha/howaboua-agent-stuff/tree/master/pi/extensions/codex-audiogen
- https://github.com/SSobol77/mission-impossible/pull/186
- https://github.com/clockgrove/assetgrove/issues/1415
- https://github.com/clockgrove/assetgrove/pull/1417
- https://github.com/eerovil/ai-pelit/issues/741
- https://github.com/eerovil/ai-pelit/issues/742
- https://github.com/gantaki/SMASH/pull/165
- https://github.com/openai/codex/issues/70471
- https://help.openai.com/articles/8912793-provenance-signals-content-credentials-synthid-in-openai-generated-content
- https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business
- https://news.ycombinator.com/item?id=51033607
- https://registry.npmjs.org/@openai/codex
- https://www.strayspark.studio/blog/ai-music-generation-indie-soundtracks-2026

Google (most cited first):

- https://aistudio.google.com/docs/music-generation
- https://support.google.com/googleone/answer/16882689?hl=en
- https://terryl.in/en/blog/google-flow-music
- https://aistudio.google.com/docs/pricing
- https://aistudio.google.com/docs/audio
- https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/
- https://one.google.com/about/google-ai-plans/
- https://www.flowmusic.app/how-it-works/lyria
- https://www.flowmusic.app/pricing
- https://ai-game.dev/blog/lyria-4-game-soundtracks
- https://aistudio.google.com/docs/google-ai-plans
- https://aistudio.google.com/docs/terms
- https://oryn.dev/blog/best-ai-music-generator-for-games
- https://agentpedia.codes/blog/lyria-4-guide
- https://aistudio.google.com/docs/lyria-prompt-guide
- https://aistudio.google.com/docs/rate-limits
- https://blog.google/innovation-and-ai/models-and-research/google-labs/six-new-tools-built-by-creatives/
- https://deepmind.google/models/synthid/
- https://mubert.com/blog/google-flow-music-explained
- https://support.google.com/flow/answer/16526234?hl=en
- https://support.google.com/flow/answer/17084348?hl=en
- https://support.google.com/gemini/answer/14903178?hl=en
- https://9to5google.com/2026/03/25/gemini-lyria-3-pro/
- https://9to5google.com/2026/12/15/lyria-4-music/
- https://aistudio.google.com/docs/changelog
- https://aistudio.google.com/docs/files
- https://aistudio.google.com/docs/omni
- https://aistudio.google.com/docs/realtime-music-generation
- https://aistudio.google.com/docs/speech-generation
- https://aistudio.google.com/docs/video-understanding
- https://artificialanalysis.ai/music/leaderboard/instrumental
- https://arxiv.org/html/2602.23649v1
- https://arxiv.org/html/2605.29300
- https://arxiv.org/pdf/2603.08823
- https://arxiv.org/pdf/2607.07985
- https://blog.google/innovation-and-ai/models-and-research/google-labs/introducing-lyria-4/
- https://blog.google/innovation-and-ai/products/gemini-app/better-tracks-lyria-gemini/
- https://deepmind.google/models/model-cards/lyria-4/
- https://dev.to/googleai/lyria-realtime-the-developers-guide-to-infinite-music-streaming-4m1h
- https://discuss.ai.google.dev/t/ai-studio-generate-speech-gemini-tts-11-3/198051.md
- https://elevenlabs.io/docs/overview/capabilities/sound-effects
- https://github.com/DebasmitaBose0/ArcadeVerse/issues/1295
- https://github.com/Gitguy268/Music-M.rs
- https://github.com/magenta/self-hosted-lyria-rt-alternative
- https://news.ycombinator.com/item?id=50908817
- https://policies.google.com/terms/generative-ai/use-policy
- https://policies.google.com/terms?hl=en
- https://stability.ai/license
- https://support.google.com/flow/answer/17083802?hl=en
- https://support.google.com/flow/answer/17083868?hl=en
- https://support.google.com/flow/answer/17083870?hl=en
- https://support.google.com/flow/answer/18631279?hl=en
- https://support.google.com/gemini/answer/16275805?hl=en
- https://support.google.com/gemini/answer/16901237
- https://support.google.com/gemini/answer/16901237?hl=en
- https://www.ai-toolbox.co/gemini-management-and-productivity/how-to-make-music-with-gemini-2026
- https://www.datastudios.org/post/lyria-4-vs-suno-v6-1-comparison
- https://www.kvraudio.com/forum/viewtopic.php?p=9296936
- https://www.mattflows.com/post/google-lyria-ai-music-guide
- https://www.mindstudio.ai/blog/gemini-4-live-realtime-video
- https://www.summerengine.com/blog/ai-game-music-generator
- https://www.summerengine.com/blog/ai-sound-effect-generator-for-games
- https://www.undergroundwave.life/post/ai-starts-listening-testing-gemini-as-a-mixing-tool-for-music-producers
