# Google AI Plus: which Gemini models it gives, and whether they can be play testers

25 December 2026, night. Asked by Desmic: "check which models are avaliable in gemini AI plus plan, and check we can use them for play testers". Written by the supervising agent from (a) what the Gemini app showed on the Plus account in his Chrome that night and (b) four research agents who read Google's pages (three researchers and one checker; nobody ran anything). Nothing here was tested except where it says "seen on the account".

## Seen on the account (22:15 to 22:25)

- The account's label in the Gemini app reads **Plus**.
- The model menu of a new chat: **Auto** ("Adapts to your needs"), **Everyday help: Helium** (marked New, selectable), **Deeper analysis: Neon** and **Code & complex work: Carbon**. Picking Neon opens "Unlock Neon" with an upgrade at 1,950 rupees a month; picking Carbon opens "Unlock Carbon" at 6,500 rupees a month. So on Plus only Auto and Helium can be used.
- **Thinking level** for Helium: Low (the default), Medium, High. All three can be picked; it is set per chat.
- **Task** (opened and read at 22:47, nothing started): "Ready to roll! What's the task?", the box says "Type @ for connectors, skills and more", the model is Helium, and its plus menu offers Upload files, Add from Drive, More uploads and Create image. It works over connectors and files; nothing in it operates a web page or a game.
- Under the prompt box: **Chat** and **Task**. Tools: Upload files, Add from Drive, More uploads (Google Photos, Avatar, Notebooks, Import code), Search Google, Create image, Create video, More tools.
- A 40-second clip of our own walk (2.1 MB, with sound) uploaded and showed as "0:40". On sending, the app asked for agreement to "A reminder about creating videos" (rights to uploaded content). Accepting a notice is Desmic's to approve, so it was cancelled; he then wrote "in gemini you can continue", and the clip was sent at 22:24.
- **The watch test (Helium, thinking level High; the answer came after about six minutes).** Length right (40 s). Three spoken lines came back word for word with first times within two seconds of the truth, and the order of events was right. Where the picture was unclear it said so. It worked from two pictures a second ("2 frames per second, 80 frames total"). **It got no sound:** "I cannot hear or access any audio track in this file; only visual frames are provided". The brief, its whole answer and the check against the file: `experiments/bellweather-arcade/quality/gemini-watch-20261225/watch-test-1.md`.
- **The second test, as a watching play tester (the same model and level; the first 2:49 of the uncut walk of `a4d7ab4`, sent 22:33, answered in about five minutes).** This time it said "Yes, I can hear the full audio track", and three checks bear it out: it quoted a spoken line it could not read on screen ("Ha! Mine!", which is Mira's recorded clip at that moment), it placed the film's loudest moment at 0:54 to 0:58 (measured: 0:56 to 0:58), and it placed the music's change as play starts at 1:12 to 1:14 (measured: the level rises by about 20 dB between 1:00 and 1:10). It did not notice that the film is about 20 dB quieter than the morning. Its review as a first-time viewer, whole, with the checks: `experiments/bellweather-arcade/quality/gemini-watch-20261225/watch-test-2.md`; its picture findings are ledger rows GW1225-01 to -12.
- Earlier the same evening Helium failed a check of its hearing on audio files (it took a 180 s file for about 65 s and then said it has no clock for an audio file): `experiments/bellweather-arcade/quality/listening/gemini-score-20261225-night.md`.

## What is on Desmic's PC (looked at 23:09 to 23:13, after he wrote "do gemini cli help here, also we have anitigravity if cli doesn't work somehow")

- **Gemini command line:** installed (`@google/gemini-cli` 0.1.22, an old version). It is not signed in: a one-word prompt answered "Please set an Auth method ... or specify one of the following environment variables ... GEMINI_API_KEY, GOOGLE_GENAI_USE_VERTEXAI, GOOGLE_GENAI_USE_GCA". No Gemini key is on this PC: the repo's `.env` holds only the Meshy key, and neither `GEMINI_API_KEY` nor `GOOGLE_API_KEY` is set (the voice tool looks for the same key, so it cannot act new lines here either).
- **Antigravity:** the IDE is installed (version 1.107.0, extension 1.14.0). Its command-line backend `agy.exe` is not: the IDE's own install log shows two tries on 25 December at 18:09 to 18:11 to fetch version 1.6.4 from Google's bucket (`cli_windows_x64.exe`, 335,365,632 bytes by the server's own header); the first could not find the update server's name, the second left a 314 KB partial file. So `agy -p` could not run at that hour.
- **Driving the IDE's window by computer use** is not a way round: IDE windows can be clicked but not typed into.
- **23:23 to 23:33, on his word ("yes download it, I'll sign in after"):** the same file the IDE's installer names was fetched from Google's bucket into the `.gemini\bin` folder of his user folder and put in place as `agy.exe` only after three checks: 335,365,632 bytes as the server said, the checksum equal to the server's (`crc32c=MsPOyg==`), and a valid publisher signature of Google LLC. `agy --version` answers 1.6.4. It is not signed in (`agy usage`: "Please sign in"); the sign-in is his (`agy login`). It has `-p` for one prompt without a person, `--model`, `--effort`, `--add-dir`, `--sandbox`, `--print-timeout`, and `models` and `usage` to list what the account gets. The line was slow for the first minutes (about 66 KB a second for the whole PC with nothing else using it), which is probably why the IDE's own two tries failed.

## The first play-test with it (25 December 23:36 to 26 December 00:15, on his word "signed in, check it and run the play-test")

- **Signed in and what the account gets:** `agy login --status` answers yes. `agy models` lists `gemini-helium` and `gemini-4-hydrogen`, each at low, medium, high and xhigh effort. `agy usage` gives one figure, "Gemini Models Weekly Limit Remaining", which stood at 100 % and resets on 1 January 2027.
- **Can it play: yes.** A 27-second check first (Helium, medium): it ran a command, fetched a page with curl and read a test picture exactly (the words and number on it, three red kites, a red square). Then the play itself: our own play server on the Intel chip's lane (first level from the title, 844x390, keyboard, persona student, pictures after each action), and the agent told only to read the brief the server gives and follow it. It pressed Start, typed a word of its own, walked, turned the lens, jumped: 20 actions, each one chosen from the picture before it. Blind run 59 in `experiments/bellweather-arcade/tools/AI-PLAYTEST.md`; its records are in `experiments/bellweather-arcade/quality/agy1-20261226/`.
- **What it costs: most of a week for a short run.** 15 actions took the allowance from 98 % to 55 %; 5 more to 40 %; the stop and the interview to 34 %. About a minute of wall time an action. Each stretch re-reads the whole conversation with its pictures (3 million cached tokens read by the end), which is where the allowance goes. On Plus, at medium effort, that is one run of about 30 actions a week, and such a run reaches only the first minute of the morning.
- **It stopped obeying partway.** From the sixth action of the second stretch Antigravity refused the agent's commands: "a tool required the \"command\" permission that headless mode cannot prompt for, so it was auto-denied". The same plain curl command had run twenty times before. A one-session allow rule (`--settings` with `permissions.allow` naming curl) changed nothing. The tool offers `--dangerously-skip-permissions`; that switch was not used (it would let an outside agent run anything on his PC unasked, which is his to allow, and nothing here needed it). The supervisor sent the stop itself, gave the agent the server's ten questions as text and posted its answers to the server word for word. Cause not found; `--mode auto` and `--sandbox` are untried.
- **What it saw is what a Claude tester sees:** stills and the words on them. No motion, no sound ("I couldn't observe any audio at all ... I was only seeing screenshots and on-screen text"). So through this route Gemini's own strength, video and sound, is not used.
- **What it is good for, then:** an outside pair of eyes from another maker of models, once per milestone copy, on whether the first minutes explain themselves. For regular blind play the Claude testers do the same work with no weekly allowance to watch. Gemini's video and hearing stay with the web app and a recording (the section below, point 1).
- **Privacy as run:** the agent worked in a folder with a neutral name outside the repo and saw only the brief and the game's pictures; the one ability check ran inside a scratch folder of the repo, so that folder's path went to Google once. The account's name and address never entered a record.

## What it comes to

1. **In the Gemini app, Plus can watch, not play.** Helium can be given a recording (the research says up to 5 minutes of video or 10 minutes of audio in total for one prompt) and asked a tester's questions. In two tests it read the picture well. Its hearing is not dependable: on the first video it got no sound at all, on the second it heard and was right where it could be checked, and on audio files alone it had failed a check earlier that evening. So it is a cheap first-time viewer for what is on screen (words cut off, a lens that jumps, a line whose speaker is unclear, a thing out of place) and for which spoken lines and big sound moments are there; each listening run needs one question whose answer can be checked, and a run that fails it is thrown out. It is no judge of loudness, motion, smoothness or how the game feels in the hand, and it cannot tell what the player's hands did.
2. **To play by itself, the route that fits what we have is Google's Antigravity command line (`agy`)**, signed in with the Plus account and driving our own play server the way the Claude testers do ("read the brief and follow it"). The research says Plus gets Helium and Hydrogen there on a small weekly quota with no published number. It needs an install, his sign-in and his acceptance of its terms, and Google's staff may review what it is shown, which would include pictures of the unreleased game. Untested.
3. **Second route:** the free Gemini API key we already hold for voices, with a small script between the play server and the model. Limits show only in the key's own dashboard; prompts on the free tier may be used by Google. Untested.
4. **Not worth it for a real-time 3D game:** Chrome's "auto browse" (on Plus in India; clicks and types slowly, asks first, localhost unknown), the Computer Use tool (paid), the Live API (one frame a second).

The parts below are the agents' reports as they wrote them.

## The checker's report

**Verdict (25 December 2026).** Yes, probably. The best route is Google's Antigravity command line (`agy`), signed in with the AI Plus account, driving the existing play server. Plus gives it Helium and Hydrogen on a small weekly quota. The Gemini app can only review recordings or a shared window. I ran nothing; I read pages as extracted text.

**1. Ten claims checked**

| # | Claim | Result |
|---|---|---|
| 1 | In the Gemini app, Plus gives Auto and Helium. Neon needs Pro, Carbon needs Ultra. | Holds. Source 1 |
| 2 | Plus reviews 5 minutes of video and 10 minutes of audio in total, 2 GB per video. | Holds. Source 2. The page does not say whether a video's sound is heard. |
| 3 | Gemini CLI does not support AI Plus. | Holds. Source 3, dated 18 June 2026 |
| 4 | In Antigravity, Plus equals Free: Helium and Hydrogen, refreshed weekly, command line included. | Holds. Sources 4, 5. No quota number is given. |
| 5 | `agy -p` runs unattended on a saved login and refuses unapproved actions. | Holds. Source 6 |
| 6 | `agy` can open local images, audio and video on Windows since 1.6.1. | Holds for the tool. Source 7. I found no statement of which media Helium accepts there. |
| 7 | Computer Use supports key down and key up, and your own program carries out the actions. | Holds. Source 8 |
| 8 | Computer Use has no free tier. | Holds. Source 9 |
| 9 | Chrome auto browse is open to Plus in India. | Holds. Source 10. Rollout is gradual, it needs English, and it asks before each task. Localhost is not mentioned. |
| 10 | Plus gives no API credit. | Holds. Source 11. It names Plus as not eligible. A subscription does not cover API key use. |

**2. Contradictions between the reports**

- **Is Computer Use free?** The agents report lists free-tier models and leaves the question open. The programmatic report says there is no free tier. The pricing page supports the programmatic report. (Source 9)
- **Can `agy` see screenshot files?** The agents report says unconfirmed. The programmatic report says yes. The changelog supports yes. (Source 7) Still test it first. (Inference)
- **API credit.** The programmatic report could not match the India page's credits row to a plan. My extract of that page showed $10 a month under Plus. (Source 12) The AI Studio page says Plus is not eligible. (Source 11) Trust the AI Studio page, because it is explicit. (Inference)
- **Buying extra usage.** The limits page restricts AI credits to Pro and Ultra. (Source 13) The India page says limits can be extended with credits, without clearly saying for whom. (Source 12) Assume Plus cannot. (Inference)
- **Which models Plus gets in `agy`.** Forum posts said 3.8 Flash. Both Antigravity pages say Helium and Hydrogen. (Sources 4, 5)

**3. What none of the reports covered**

- **Whether the terms allow another AI tool to start `agy`.** This matters if the current test agents launch it.
  - The current terms permit headless use of the unmodified tool. (Source 14) The current FAQ also permits calling it as a tool or subagent from another harness. (Source 15)
  - They forbid using its login inside other software, using it as a raw model proxy, and pooling accounts. (Sources 14, 15)
  - Older advice conflicts. A forum reply of 9 November said a third-party coding agent calling `agy -p` breaks the terms and risks suspension. (Source 16) The terms were rewritten around the start of December. (Source 17, news)
  - A search summary showed an Arabic FAQ copy still carrying the older ban. I did not open it. The safest course is for the owner to start `agy` himself in a terminal. (Inference)
- **India and age.** The FAQ lists India as supported and requires age 18 or over. (Source 15)
- **Privacy.** Google staff and contractors may review Antigravity interactions. (Source 14) Screenshots of an unreleased game would be included. (Inference)
- **The Gemini app for Windows.** Since 15 December it can share an open window for feedback, rolling out worldwide. (Source 18) It watches; nothing I read says it plays. I found nothing on whether it hears the window's sound. Desktop computer use was announced for Mac only, though India is included. (Source 18)
- **Gemini Live in Chrome.** It can see shared tabs and hears the microphone. The page does not mention tab sound or plans. (Source 19)
- **Windows permission rules.** In PowerShell and Command Prompt, an allowed command must match exactly, or use a `regex:` rule. (Source 20) Play-server commands change every turn, so a plain rule would fail. (Inference)
- **A small warning sign.** The install page lists Free, Pro and Ultra personal plans, and not Plus. (Source 21) The plans page does include Plus. (Source 4) The sign-in should work. (Inference)

**4. Weak points**

- No source shows any Gemini model playing a real-time 3D game.
- No page says how many play-test turns the weekly quota allows.
- The video API samples 1 frame a second by default and warns that fast action may lose detail. (Source 22) Do not use it to judge smoothness. (Inference)

**5. Routes**

| Route | What it needs | Covered by Plus? | Plays or watches | Hears sound | How sure |
|---|---|---|---|---|---|
| `agy` with the play server | Install, one Google sign-in, accept terms, command rules. No extra cost. | Yes, small weekly quota | Plays, through screenshots and key commands | Not live. It can open a recording file. | Fairly sure it is allowed and possible; play quality untested |
| `agy` `/browser` | The same, plus Chrome 144+ with remote debugging | Yes, same quota | Can operate a localhost page; steering is doubtful | Not documented | Low for a 3D game |
| Free API key with a small script | API key and script. Prompts may be used by Google (programmatic report; not rechecked). | No, separate | Plays, through the play server | Only if sent audio | Fairly sure; daily limits show only in the dashboard |
| Computer Use API | Billing and a script | No | Plays, with real key holds | Not documented | Sure of the feature; speed unknown |
| Chrome auto browse | Latest Chrome, English | Yes, in India | Clicks and types; asks first | Not documented | Low; localhost untested |
| Gemini app, uploaded recording | Nothing new | Yes, 5 minutes | Watches only | Probably; test with known sounds | High for video, medium for sound |
| Gemini app for Windows, shared window | Install and sign in | Yes, rolling out to all | Watches only | Unknown | Medium |
| Live API | API key and script; video sessions last 2 minutes unless extended | No, separate free tier | Watches at 1 frame a second | Yes, if audio is sent | Medium |

**Suggested first test (Inference).** The owner starts `agy` from an empty folder outside the project, so it cannot read the design. Run 10 to 20 turns. Confirm that it describes a screenshot correctly, then check the quota used with `/usage`. Judge sound and motion separately from a recording under 5 minutes.

**Sources** (n.d. = no date seen; all read 25 December 2026)
1. About Gemini models, https://support.google.com/gemini/answer/18648722 (n.d.)
2. Upload and analyze files, https://support.google.com/gemini/answer/14903178 (n.d.)
3. Gemini CLI quotas, https://geminicli.com/docs/resources/quota-and-pricing/ (18 Jun 2026)
4. Antigravity plans, https://antigravity.google/docs/plans (n.d.)
5. Antigravity models, https://antigravity.google/docs/models (n.d.)
6. Headless mode, https://antigravity.google/docs/cli/headless (n.d.)
7. Antigravity CLI changelog, https://raw.githubusercontent.com/google-antigravity/antigravity-cli/main/CHANGELOG.md (n.d.; newest part read, to 1.6.4)
8. Computer Use, https://aistudio.google.com/docs/computer-use (n.d.)
9. Gemini API pricing, https://aistudio.google.com/docs/pricing (n.d.)
10. Chrome auto browse, https://support.google.com/chrome/answer/16821166 (n.d.)
11. Google AI plans in AI Studio, https://aistudio.google.com/docs/google-ai-plans (n.d.)
12. Google AI plans, India, https://one.google.com/intl/en_in/about/google-ai-plans/ (n.d.)
13. Gemini Apps limits, https://support.google.com/gemini/answer/16275805 (n.d.)
14. Antigravity terms, https://antigravity.google/terms (no date seen)
15. Antigravity FAQ, https://antigravity.google/docs/faq?hl=en (n.d.)
16. Forum reply on Section 6, https://discuss.ai.google.dev/t/terms-section-6-may-a-local-script-run-the-official-agy-cli-when-launched-by-another-vendors-ai-tool/199021/2.md (9 Nov 2026; replier's role not shown)
17. InfoWorld on the revised terms, https://www.infoworld.com/article/4255695 (2 Dec 2026)
18. Gemini release notes, https://gemini.google/release-notes/?hl=en (15 Dec 2026 entries)
19. Live with Gemini in Chrome, https://support.google.com/chrome/answer/16363185?hl=en (n.d.)
20. CLI permissions, https://antigravity.google/docs/cli/permissions (n.d.)
21. CLI install, https://antigravity.google/docs/cli/install (n.d.)
22. Video understanding, https://aistudio.google.com/docs/video-understanding (n.d.)
23. Live API capabilities (used for the Live API row), https://aistudio.google.com/docs/live-api/capabilities (n.d.)
24. API rate limits (used for the dashboard and Live free-tier notes), https://aistudio.google.com/docs/rate-limits (n.d.)

## Report: what the plan includes

**What Google AI Plus includes, checked 25 December 2026**

Method: I read pages as extracted text, not in a signed-in app. Most Google help pages show no edit date. Plan tables lost some tick marks.

**Short answer**
- Plus gives one named model, **Helium**, plus **Auto**. Neon needs Pro or Ultra. Carbon needs Ultra. (Source 1)
- Plus can review short recordings: 5 minutes of video in total per prompt. (Source 3)

**1. Models and limits**
- Google's model page, web and Android versions, gives this for Chats (Source 1):

| Plan | Models |
|---|---|
| Free | Auto, Helium |
| Plus | Auto, Helium |
| Pro | Auto, Helium, Neon |
| Ultra | Auto, Helium, Neon, Carbon |

- In Tasks, Plus gets Helium only. (Source 1)
- Auto routes between Helium and a fast, lightweight model. Picking a model by hand needs a paid plan. Locked models show a lock icon. (Source 1)
- Helium launched on 18 December 2026 and replaced Hydrogen, so older articles name other models. (Source 5)
- Contradiction: Google's India blog post and 9to5Google name only Pro and Ultra subscribers, plus free users through Auto. They omit Plus. (Sources 4, 5) The help page and the India plan page both give Plus Helium. (Sources 1, 6) Inference: trust those two, but check the menu on the account.
- Google publishes no prompt count. Plus gets 2x the free limit, Pro 4x, and Ultra 5x or 20x Pro. Usage refreshes every five hours until a weekly limit. Prompt complexity, model, features and chat length all count. (Sources 2, 6)
- At the limit, a subscriber continues on Flash-Lite. (Source 2)
- Context window: Plus 128k tokens, free 32k, Pro and Ultra 1 million. (Source 2)
- Credits to extend limits: the limits page names only Pro and Ultra as buyers. (Source 2) The Flow page says Plus can buy AI credits too. (Source 8) Whether Plus can use them in the Gemini app is unclear.

**2. Modes and tools**
- Thinking levels: Low, Medium, High. Low is the default when you pick a model by hand. Higher levels use more of the limit. (Source 1) Inference: set High for reviews.
- Deep Think: not found in Plus. It was an Ultra feature (Source 7). Its old help address now returns text about thinking levels only (Source 9). Inference: it has been retired or folded in.
- Deep Research and Canvas: ticked for every plan. Video generation: ticked for Plus and above, apparently not free. (Source 2) These readings rest on icon text.
- Image generation uses Nano Banana 3. (Source 2) Plus video uses Omni Flash and music uses Lyria 3.5. (Source 6)
- Gems: being replaced by Skills. Existing Gems migrate automatically. (Source 7, 30 September 2026)
- NotebookLM is now "Gemini Notebook". Plus: 200 notebooks, 100 sources each. (Source 10) I found no daily chat figure there.
- Flow: 200 credits a month on Plus, plus 50 free a day for everyone. Omni Flash costs 3 credits a second at 720p, up to 10 seconds. (Source 8)
- Also listed: 3,000 Flow Music credits, 50 Colab units, "Limited" Antigravity agent requests and "Limited" AI Studio access. (Source 6)

**3. Reviewing recordings**
- Video: up to 2 GB each, **5 minutes in total**. Pro and Ultra get 1 hour. (Source 3)
- Audio: 10 minutes in total. Pro and Ultra get 3 hours. Other files: up to 100 MB. (Source 3)
- Up to 10 files per prompt, "subject to availability". Rolling attachment limits also apply. ZIP files cannot hold video or audio. (Source 3)
- Formats: the app page says only "most file types". (Source 3) The developer docs list MP4, MPEG, MOV, AVI, FLV, MPG, WebM, WMV and 3GPP. (Source 11) Inference: use MP4.
- Sound: the app help page does not say whether it hears a video's sound track. (Source 3) The API processes audio with video by default, and Helium accepts audio input. (Sources 11, 12) Inference: the app probably hears it. Test with a clip whose sounds you know.
- Time stamps: the API accepts questions about MM:SS moments. (Source 11) The app page does not mention them. Inference: probably works, but check the times it gives.
- The API samples 1 frame a second by default. (Source 11) Inference: if the app does the same, it will miss brief glitches, stutter and fast animation. Do not use it to judge frame rate.

**4. India**
- I found no India-specific model list or upload limit. The India plan page gives Plus Helium. (Source 6)
- Price: ₹399 a month, from a third-party page that says it checked Google's page on 20 December. (Source 13) Google's page showed me no price.
- India gains: Chrome auto browse is offered to Plus users in the US and India only. (Source 6) Gemini Tasks launched in India on 17 November. (Source 7)
- India lacks: the Gemini Agent rollout of 14 December names the US, Canada, Australia and South Korea, not India. Gmail's AI Inbox is US only. (Sources 7, 6)

**Still to check on the account:** the model menu, and one sound and time-stamp test.

**Sources**
1. About Gemini models (Computer and Android versions), Gemini Apps Help. https://support.google.com/gemini/answer/18648722 (© 2026, no date)
2. Gemini Apps limits & feature availability. https://support.google.com/gemini/answer/16275805 (© 2026, no date)
3. Upload & analyze files in Gemini Apps. https://support.google.com/gemini/answer/14903178 (© 2026, no date)
4. Gemini Helium, Google India blog. https://blog.google/intl/en-in/products/introducing-gemini-helium/ (19 Dec 2026)
5. Google announces "Gemini Helium", 9to5Google. https://9to5google.com/2026/12/18/gemini-helium/ (18 Dec 2026)
6. Google AI plans, India page. https://one.google.com/intl/en_in/about/google-ai-plans/ (no date)
7. Gemini Apps release notes (first half of the page read). https://gemini.google/release-notes/ (latest entry 15 Dec 2026)
8. Flow credits, Google Flow Help. https://support.google.com/flow/answer/16526234 (no date)
9. Former Deep Think help page. https://support.google.com/gemini/answer/16345172 (no date)
10. Learn about Gemini Notebook's plans. https://support.google.com/gemininotebook/answer/16213268 (no date)
11. Video understanding, Gemini API docs. https://aistudio.google.com/docs/video-understanding (no date seen)
12. Gemini Helium model page, Gemini API docs. https://aistudio.google.com/docs/models/gemini-helium (Dec 2026)
13. Gemini price in India, AIproducts.in (third party). https://aiproducts.in/blog/google-gemini-price-in-india/ (updated 21 Dec 2026)

## Report: can a Gemini model operate a page

**Short answer**

Yes, a Gemini model can operate a web page, and AI Plus in India now includes that. None of these tools is shown to play a real-time 3D game well.
- **Best fit on AI Plus: Google Antigravity's command-line tool.** It is documented to work with localhost, and it could drive the existing play server. (Inference)
- **Chrome auto browse** is on the plan, but it is built for errands and is slow.
- I tested nothing. I found no report of any of these playing a game.

**1. Gemini in Chrome, "auto browse"**
- **Plan and country:** Plus, Pro and Ultra, in the US and India only. (Source 1, 2) Plus was reportedly added on 3 December 2026. (Source 3) Rollout is gradual, so the account may not have it yet. (Source 1)
- **Needs:** age 18+, desktop, latest Chrome, English device language, personal account, not Incognito. (Source 1)
- **Localhost:** no Google page I read says yes or no. It can use Chrome on the user's own machine (Source 4), so 127.0.0.1 may load. (Inference; needs a two-minute test) If Chrome is unavailable, Gemini may switch to a cloud browser (Source 4), which cannot reach a laptop's 127.0.0.1. (Inference)
- **Speed:** no per-step figure found. Hands-on reviews call it slow, with most tasks taking a couple of minutes. (Source 5; search summary only, weak) Google documents no key holding. Expect clicking and typing, not steering. (Inference)
- **Sight and sound:** Gemini in Chrome can answer questions about audio and video played on "media websites". (Source 6) Nothing says auto browse listens while it acts. Assume it does not hear the game. (Inference)
- **Limits:** press reports say 20 requests a day on Pro and 200 on Ultra. I found no Plus figure; Google's plans page says only "More". (Source 2, 7; Source 7 seen only as a search summary)
- It asks before starting tasks and submitting forms, so it is not hands-off. (Source 1)

**2. Gemini Agent / Tasks (formerly Spark) in the Gemini app**
- **The names are changing and sources conflict.** "Tasks" became free on 17 November 2026 in six countries including India. The newer "Gemini agent" (14 December) lists the US, Canada, Australia and South Korea, not India. (Source 8)
- **Browser:** local desktop Chrome through auto browse, or a cloud browser. (Source 4) The localhost and speed answers are therefore the same as in section 1. (Inference)
- **Limits:** compute-based, with no fixed daily number; up to 15 tasks at once. (Source 4) Plus gets 2x the free limits, refreshed every 5 hours up to a weekly cap. (Source 9)
- **Computer use in the Gemini desktop app** is documented for Mac. (Source 8) I found no evidence of it on Windows.

**3. Project Mariner**
- Closed on 4 May 2026, according to press quoting its landing page. It had been Ultra only. (Source 10) Ignore it.

**4. Gemini "Computer Use" (developer API)**
- This is a tool, not a Gemini app feature. Your own program takes screenshots and carries out the actions. (Source 11, 12) So localhost works. (Inference)
- **Models listed:** Gemini 4 Carbon, Neon and Hydrogen, Helium, 3.8 Flash, 3.5 Flash-Lite, 3 Flash Preview. (Source 11)
- **It is the only option here documented with key_down and key_up**, plus hotkey, mouse_down, mouse_up and move. (Source 11)
- **Speed:** no official per-step figure. The 2025 model took about 225 seconds on a web benchmark (Source 12), apparently per task. Each action needs a screenshot and a model reply, so expect seconds per step. (Inference) Holding "forward" is possible; quick reactions are not, unless the game pauses between steps. (Inference)
- **Sound:** the page does not mention audio. (Source 11)
- **Cost:** the API is priced separately from the subscription. 3.8 Flash, 3.5 Flash-Lite, Helium, Hydrogen and 3 Flash Preview have a free tier; its prompts may be used to improve Google's products. (Source 13) I did not check that computer use itself is free, or the daily request limits.

**5. Google Antigravity (coding agent: app, IDE, command line)**
- **Plan:** all plans include the command line. Plus gets the same weekly quota as Free, with Helium and Hydrogen. (Source 14) Google gives no number. I did not confirm India separately.
- **Localhost: yes, documented.** Its rules name `localhost` and `127.0.0.1`, per port. It drives local Chrome (144+) through Chrome DevTools MCP. The app has a built-in browser on Windows. (Source 15)
- **Keys:** that toolset's `press_key` has no hold time. (Source 16) Its script tool could send key-down and key-up events. (Inference)
- **Better route:** run it in the terminal with the play server's brief, like the current testers. `agy -p` runs one prompt and exits; actions needing approval are refused unless allowed beforehand. (Source 17) The play server then handles the key holds and timing. (Inference)
- **Unconfirmed:** that the command line can view the play server's screenshot files. Test this first.
- **Sound:** not covered in the browser docs. (Source 15)

**6. Jules**
- A coding agent: 15 tasks a day on the base plan; Plus is not mentioned. (Source 18) Not a suitable tester. (Inference)

**Suggested order (Inference)**
1. Antigravity command line with the existing play server.
2. The Computer Use API, if real key holds are needed.
3. Auto browse, as a quick curiosity test only.
4. For sound, give a Gemini model a recording afterwards.

**Sources** ("undated" = the page showed no date; read 25 Dec 2026)
1. Ask Gemini in Chrome to complete tasks with auto browse, https://support.google.com/chrome/answer/16821166 (©2026, undated)
2. Google AI plans, https://one.google.com/about/google-ai-plans/ (undated)
3. Chrome Auto Browse Comes to Google AI Plus in India, https://www.geekman.in/chrome-auto-browse-google-ai-plus-india/ (4 Dec 2026; blog)
4. Gemini tasks help, https://support.google.com/gemini/answer/16596215 and https://support.google.com/gemini/answer/17094507 (©2026, undated). They conflict on when the cloud browser is used: one says also when the device is off, the other says only on mobile.
5. Google Auto Browse hands-on review, https://toolscopeai.com/google-auto-browse-review/ (date not seen; page blocked). The speed claim came from a search summary covering several reviews, so it may not be from this one.
6. Gemini in Chrome help, https://support.google.com/chrome/answer/16283624 (undated)
7. How to Use Gemini Auto Browse, TechRepublic, https://www.techrepublic.com/article/news-how-to-use-gemini-auto-browse-chrome/ (date not seen; page blocked)
8. Gemini release notes, https://gemini.google/release-notes/ (entries 17 Nov, 14 Dec, 15 Dec 2026)
9. Gemini usage limits, https://support.google.com/gemini/answer/16275805 (©2026, undated)
10. Google shuts down Project Mariner, Gigazine, https://www.gigazine.net/gsc_news/en/20260507-google-shuts-down-project-mariner (7 May 2026; search summary only)
11. Computer Use docs, https://aistudio.google.com/docs/computer-use (undated)
12. Introducing the Gemini 2.5 Computer Use model, https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-computer-use-model/ (7 Oct 2025; old)
13. Gemini API pricing, https://aistudio.google.com/docs/pricing (undated)
14. Antigravity plans, https://antigravity.google/docs/plans (undated)
15. Antigravity browser docs, https://antigravity.google/docs/browser (undated)
16. Chrome DevTools MCP tool reference, https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/tool-reference.md (undated)
17. Antigravity headless mode, https://antigravity.google/docs/cli/headless.md (undated). A GitHub issue reports `agy -p` hanging when run from another program; status not checked: https://github.com/google-antigravity/antigravity-cli/issues/318
18. Jules limits, https://jules.google/docs/usage-limits/ (undated)

## Report: programmatic routes

**Short answer**
- Google AI Plus no longer works with Gemini CLI. Its replacement, Antigravity CLI (`agy`), accepts a Google sign-in and can probably do this job at no extra cost.
- AI Plus gets only the same small weekly quota as a free account. Google publishes no number for it.
- The fallback is the free API key plus a small script.
- Nothing here was tested. I only read pages, and most of Google's docs show no date.

**1. Terminal agent**
- Gemini CLI stopped serving free, Pro and Ultra Google sign-ins on 18 June 2026. Source 1, 2. Its quota page lists AI Plus as "not supported". Source 3.
- Gemini CLI stays available with paid API keys. Source 1. For unpaid keys, the quota page still lists 250 requests a day, Flash only. That page was last updated on 18 June, so the evidence is old. Source 3.
- Antigravity CLI, Free and AI Plus: Gemini Helium and Gemini Hydrogen only, with quota refreshed weekly. Pro and Ultra add Neon and Carbon and refresh every five hours. Source 4, 5.
- Contradiction: November forum posts say AI Plus got Gemini 3.8 Flash and that Hydrogen was locked. Source 6. The plan pages look newer (Inference).
- Shell commands: yes. With nobody present, unapproved commands are refused, so the needed ones must be pre-allowed in its settings. Source 7.
- Headless mode: yes, `agy -p`. It uses the login saved from one earlier interactive session. It can also resume a conversation. Source 7.
- Local images, audio and video: `read_file` handles them by default since version 1.6.1, including on Windows. Source 8. Whether Helium accepts all three through this tool is not stated.
- Windows: PowerShell and Command Prompt installers exist. Source 9. An early Windows bug that lost headless output was closed as fixed in July. Source 10.

**2. Gemini API free tier**
- Free text models include Helium, Hydrogen, 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite and 3.1 Flash-Lite. Neon, Carbon and 3.1 Pro are paid only. Source 11.
- Google's rate-limit page gives no free per-minute or per-day numbers for these models. The real limits show in the project's AI Studio dashboard. Limits are per project and reset at midnight Pacific time. Source 12.
- Input limits:
  - Images: 3,600 per request; 20 MB in total if sent inline. Source 13.
  - Audio: 9.5 hours. Source 14.
  - Video: 1 hour at high resolution or 3 hours at low, for 1M-context models; 2 GB per file; sampled at 1 frame per second by default. Source 15.
- AI Plus gives no API credit. Pro gives $10 a month. Source 16. (The India plan page has a credits row that my text extract could not align to plans. Source 17.)
- Free-tier content may be used to improve Google's products and be read by human reviewers. Users must be 18 or older. The stated regional limit covers the EEA, UK and Switzerland, not India. Source 18.

**3. Live API and AI Studio streaming**
- A Live model can take video at up to 1 frame per second, plus sound. Source 19.
- Sessions with video last 2 minutes by default. Context compression and session resumption extend them. Source 19, 20.
- Live models have a free tier. Gemini Live 1 allows 20 requests a day; Live Duplex 1 allows 5. Source 11, 12.
- Paid Gemini 4 Live costs $0.005/min audio in, $0.002/min video in and $0.018/min audio out. Source 11. That is at most about $1.50 an hour, before any charge for repeated context (Inference).
- Google says Duplex 1 can watch screen feeds in the AI Studio playground. Source 21. I found no current page on capturing the game's sound there, or on its time limit.
- It can be asked for comments within the same session (Inference). At 1 frame per second it will miss motion and feel. Uploading a recording afterwards is simpler and allows higher frame rates (Inference).

**4. Computer Use tool**
- Available on Helium, Hydrogen, Neon, Carbon, 3.8 Flash and 3.5 Flash-Lite. Google's example drives a local Chromium through Playwright. It supports key down, key up and drag. Source 22.
- No free tier; charged at normal token prices. Source 11. 3.8 Flash costs $0.75 in and $3.75 out per million tokens until the end of 2026, then double. Source 11.
- A 150-turn test might cost $1 to $7, depending on how much history is resent (Inference).
- The team does not need it: the play server already provides screenshots and keys (Inference).

**Recommendation (Inference)**
1. Try Antigravity CLI on the AI Plus login first. Extra cost: none.
   - Install: `agy`, version 1.6.1 or later.
   - Run it from an empty folder outside the project, so it cannot read the design. Allow only the play-server commands and reading the screenshot folder.
   - Start with a short 10 to 20 turn trial to see how much weekly quota it uses.
2. If the quota runs out, use the existing free API key in a small script: send the screenshot and state, receive the next key press as an ordinary function call. Check the dashboard limit first. Text-to-speech has its own model limits, but the project is shared.
3. For sound and motion, give Gemini a recording afterwards.

The owner must install or approve `agy`, sign in once in the browser with the AI Plus account, and accept its terms and data-use notice. The paid route also needs billing, usually a $5 minimum prepayment. Source 12.

**Sources** (n.d. = no date shown)
1. Transitioning Gemini CLI to Antigravity CLI, https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/ (2026; publication date not captured)
2. Gemini Code Assist consumer accounts, https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals?hl=en (n.d.)
3. Gemini CLI quotas and pricing, https://geminicli.com/docs/resources/quota-and-pricing/ (18 Jun 2026)
4. Antigravity plans, https://antigravity.google/docs/plans (n.d.)
5. Antigravity models, https://antigravity.google/docs/models (n.d.; mentions CLI 1.5.32)
6. Forum: AI Plus on Starter Quota, https://discuss.ai.google.dev/t/entitlement-desync-google-ai-plus-active-on-gemini-web-but-antigravity-cli-v1-5-14-stuck-on-antigravity-starter-quota/203874 (22-24 Nov 2026; replier's role not shown)
7. Antigravity CLI headless mode, https://antigravity.google/docs/cli/headless (n.d.)
8. Antigravity CLI changelog, https://raw.githubusercontent.com/google-antigravity/antigravity-cli/main/CHANGELOG.md (n.d.; newest 1.6.4)
9. Antigravity CLI install and auth, https://antigravity.google/docs/cli/install (n.d.)
10. Antigravity CLI issue 76, https://github.com/google-antigravity/antigravity-cli/issues/76 (closed 12 Jul 2026)
11. Gemini API pricing, https://aistudio.google.com/docs/pricing (n.d.)
12. Gemini API rate limits, https://aistudio.google.com/docs/rate-limits (n.d.)
13. Image understanding, https://aistudio.google.com/docs/image-understanding (n.d.)
14. Audio understanding, https://aistudio.google.com/docs/audio (n.d.)
15. Video understanding, https://aistudio.google.com/docs/video-understanding (n.d.)
16. Google AI plans in AI Studio, https://aistudio.google.com/docs/google-ai-plans (n.d.)
17. Google AI plans, India, https://one.google.com/intl/en_in/about/google-ai-plans/ (n.d.)
18. Gemini API terms, https://aistudio.google.com/docs/terms (effective 23 Mar 2026)
19. Live API capabilities, https://aistudio.google.com/docs/live-api/capabilities (n.d.)
20. Live API session management, https://aistudio.google.com/docs/live-api/session-management (n.d.)
21. Live API overview, https://aistudio.google.com/docs/live-api (n.d.)
22. Computer Use, https://aistudio.google.com/docs/computer-use (n.d.)
