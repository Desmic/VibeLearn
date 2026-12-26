# Two first-batch proposals for generated sound (26 December 2026)

Written by two planners of workflow `wf_5c2ac5c9-1b3`, each working alone from the checked research and the game's code.
**Proposals, not decisions; nothing was generated or heard.** The order chosen from them is in `AUDIO-GENERATION-20261226.md`, section 5.

## Proposal 1

Generate the players, not the score. (My proposal; nothing has been generated or heard.)

The game already has the themes as exact notes that follow the player. Its weakness, by one listening model's judgement, is computed instruments. Sound accepts no melody reference and promises no pitch or tempo lock, so asking it for "our tune" would probably lose the tune. Instead, record separate notes, tune and cut them locally, and let the existing score play them. Where size matters more than notes, use one true orchestral performance.

THEMES
- Zip: E G A F#, on felt piano. The film withholds the high C; he reaches it only when his voice returns.
- The human beside him: a solo viola. It shares the tune in the morning. In the shut place, where Zip has only bare notes, it answers each thing the player makes with one low note. At the first word aloud it joins him. Nobody explains it.
- The city: seven bells in one key. They toll in the film, brush the morning, stop for the Warden and return with the voices.
- The Warden, the run before Zip: Zip's tune with F natural for F#, perfectly even, on one bell. Correct, and nobody in it: a map of the tune. Heard once, as he shuts Zip in, then nothing.
- Mira: keeps her harp. After she goes, her tune stops before its last note.

SILENCE IS SCORED
- From the Warden's arrival to the shell: no music except his four notes. Bells and hums drop out one by one.
- Before the high C: the 0.8 s rest already written there stays bare.
- After the wave: the last chord decays into water, with no new cue for some seconds.

THE SMALLEST SET
Three generations make the level: bells, viola, one orchestral bloom. A fourth, for the film, waits for the owner's ears. Two more cues cost nothing, because they are new notes for the same bells and viola.

WIRING (read in the source, not run)
The score's sound bank returns a buffer and a playback rate per note, so a recorded note can replace a computed one, with the computed sound as fallback. The bloom needs a small file player on the music bus.

### 1. The city's bells (also the cheap trial)

- **where it plays:** Film: the bells at 41.7 to 45.6 s. Morning: a rare far bell in the score's quiet 'air' section, and one when a made thing lands well. They stop at the Warden's arrival. They return, one bell, after Zip's first word aloud, then under the ending.
- **what it does:** Gives the city a voice the player learns without noticing, so its absence under the Warden is felt. Wiring: slice into seven notes, tune each by playback rate, add as a new 'bell' instrument in src/kit/instruments.ts, and write its notes as score lines. It comes first because struck, separated notes are the easiest thing to measure. This one clip shows whether a call works, whether the file saves, what the usage meter does, and whether a requested pitch is followed.
- **length s:** 44
- **loops:** False
- **checks:** Machine: file present and not silent; seven onsets, about 6 s apart; pitch of each strike by spectrum (bells are inharmonic, so compare the strike tone with the partials and flag disagreement); decay length; noise floor between strikes; clipping; extra onsets. A pitch within about 2 semitones can be corrected by playback rate. If the order is wrong but the pitches are usable, relabel the slices and do not regenerate. Ears only: whether it sounds like loved bronze or cheap metal, and whether the corrected set sounds like one family.

The request:

> Solo recording of a set of seven small cast bronze tower bells, played one at a time by hand with a soft leather-covered clapper. No other instrument, no music underneath, no voices, no birds, no wind, no room noise. Close stereo microphones in still open air, natural long decay, no added reverb. Seven single strikes, one every six seconds, each left to ring undisturbed until the next. Pitches in rising order, tuned to modern concert pitch A = 440 Hz: C4, D4, E4, F sharp 4, G4, A4, B4. First strike at 0.5 seconds. Every strike at the same gentle, unhurried strength. The tone is warm, round and old, with a clear single pitch and a quiet bloom of overtones, never harsh, never clangy, never like a church peal or an alarm. No melody, no rhythm, no chords. The last bell rings out fully to silence.

### 2. The one beside him (solo viola notes)

- **where it plays:** Morning: the 'people' and 'wide' sections, where the computed 'bow' already has the tune. Shut place: one low note each time the player makes something. First word: joins the climb and the C. Wave landing: its two written notes. Gate and ending.
- **what it does:** Gives the player a theme and puts one human performance through the whole level. It is the only warm thing in the shut place, and it sounds because the player acted. Wiring: the ten slices replace the 'bow' buffers in the bank, each used up to about 2 semitones from its root. The long middle of each note is loop-crossfaded locally. New code: on a new made thing while the phase is 'after' and his voice is not back, play one note (C3, then G3, then D4, then E4), never again within 4 s, and never over speech. Remove the computed vibrato for these buffers, so there are not two.
- **length s:** 80
- **loops:** False
- **checks:** Machine: ten onsets and ten gaps; pitch and drift per note; evenness of the middle 3 s; vibrato rate and depth; clean silence in the gaps; loop click (sample step and spectral change at the crossfade); loudness matched to the computed bow it replaces. Then render the existing morning, word and wall pieces with it, using tools/probes/mu1-render.mjs, and compare levels. Accept with six or more usable notes and a gap of no more than about 5 semitones between roots. Ears only: whether it sounds like a person or a sampler, and whether the shut-place note feels like company or like a button sound.

The request:

> Solo viola, one player, a dry intimate studio recording with a close microphone. A sampling session: ten separate long notes, one at a time, no melody and no accompaniment. Each note is bowed for six seconds in a single slow bow: it begins almost from nothing within half a second, stays completely even in loudness and pitch through the middle, with a small, slow, natural vibrato that arrives late, and ends by lifting the bow gently. Then two seconds of complete silence before the next note. Pitches in rising order, concert pitch A = 440 Hz: C3, E3, G3, B3, D4, F sharp 4, A4, C5, E5, G5. The same calm, warm, slightly breathy tone on every note; you can hear the hair on the string and a person listening while they play. No slides between notes, no trills, no double stops, no crescendos, no piano, no orchestra, no reverb, no voices, no background noise.

### 3. The bloom (one real orchestra, used twice)

- **where it plays:** First word aloud: enters exactly on the high C, about 6 s into the 'word' piece. Wave: enters on the last bar of the 'crest', when he goes over the top, and falls away into the still water.
- **what it does:** Provides the one moment of size that computed strings do not give. It is an open fifth on C with no tune, no pulse and no third, so it needs no tempo lock and should sit under the score's changing chords. The exact tune stays on top, from the score. Wiring: cut the take at its measured arrival, so the arrival is on time whatever the generator did. First word: play it at about half level through a soft low-pass filter and fade it out before the 'home' section's chords need the room (starting values, to tune). Wave: play it full and open, with its level tied to the same height value that drives the score, ending in its own decay. Lower the computed strings and choir while it sounds. The first use must stay smaller than the second.
- **length s:** 60
- **loops:** False
- **checks:** Send the prompt with four timed sections in the tool's own section fields. 0 to 10 s: near silence, a few high violins and cellos barely sounding C and G. 10 to 14 s: the whole orchestra opens in one unbroken swell, low strings and basses first, then horns, then all the violins, arriving fully at 14 s. 14 to 38 s: held at full width, slow overlapping bows, warm French horns inside the sound, soft timpani roll far underneath, harp letting single notes fall. 38 to 60 s: the players leave one by one, basses last to go, until one violin holds a high G and stops; true silence at the end. Machine: time of the steepest loudness rise (that becomes the start point); pitch content, with C, G and D dominant and any strong E flat, C sharp or A flat a failure; no regular pulse in the onset envelope; loudness range; peaks; stereo width and mono fold-down; a clean end; enough energy above about 200 Hz to survive a phone speaker. Measure it mixed with the real 'word' and 'wall' renders, against the game's -1.6 dBFS ceiling. Ears only: awe or stock library, and whether score and orchestra sound like one room.

The request:

> Instrumental orchestral music with no beat and no melody: one single great sonority that arrives, stays, and leaves. Real symphony orchestra in a large, warm wooden hall, wide stereo, natural acoustics, very wide dynamic range. The harmony is only an open fifth on C: the notes C and G in every octave, with a little D shining high up. No third, no chord changes, no minor colour. No drum pattern, no pulse, no tempo, no riser effects, no braams, no synthesizers, no voices, no choir. The feeling is awe, a held breath let go, morning light over an immense height; tender and vast, never military, never triumphant like a trailer.

### 4. The map of the tune (no generation)

- **where it plays:** Once, after the voices have come home, as the Warden shuts Zip in. Nothing before it in his scene and nothing after it.
- **what it does:** Tells the player, without a word, that he was the run before and what is missing. It is Zip's four notes from one bell of piece 1, strictly even, with F natural where Zip's F# should be. It is echoed once at the seal's third exchange, where Zip's own F# comes straight after it. Wiring: a five-second piece in first-words-score.ts, started on the step that closes the shell. That scene is silent by design today, so this must be easy to switch off and compare with pure silence.
- **length s:** 6
- **loops:** False
- **checks:** Machine: the note times and pitches in the rendered file, and silence on both sides. Ears only: whether it reads as wrong and lonely or as a mistake, whether it is stronger than silence, and whether anyone notices it is Zip's tune.

The request:

> No generator. Score data for the bell made in piece 1: E4, G4, A4, F natural 4, each exactly 1.2 s apart, identical strength, no swing, no loosening of time, no hall; the last note is damped by hand after 0.8 s instead of ringing.

### 5. Two voices, home (ending, no generation)

- **where it plays:** The last picture, Zip's name and the credits, replacing the computed 'first-word' warm theme that the code still starts there.
- **what it does:** Returns the themes changed. Felt piano and viola, which took turns all level, now play the tune together, first slower than ever heard, with one far bell from the city. Mira's four last notes pass on the harp and stop one short, because she is still gone. It ends on the C with room for silence. Wiring: a new piece in first-words-score.ts, started where first-words-sound.ts starts the old theme at the end phase. The score currently stops at that phase, so that must change too. Any key ends it on a 2 s release.
- **length s:** 75
- **loops:** False
- **checks:** Machine: the existing piece checks (bars filled, notes in range), loudness beside the evening bed, a clean stop at any moment, and no double play with the old theme. Ears only: whether it feels like an ending and leaves Mira's absence open.

The request:

> No generator. Score data using the existing felt piano and harp, the viola of piece 2 and the bells of piece 1: the eight-bar TUNE_HOME at about 52 beats a minute; the viola enters in bar 3 an octave below, with a few answering notes of its own; one bell on G at bar 5; Mira's fragment without its last note between two statements; the second statement with viola on the tune and piano beneath; final C held, then silence.

### 6. The opening film's one piece of music (HOLD)

- **where it plays:** Under the opening film, from the first light after the lab to the hand-over at about 61 s in the current film data. Its last chord is where the morning's score begins.
- **what it does:** Gives the film the single continuous music its storyboard asks for. It must stop dead for Zip's landing, leave room for the bells, and never sound the high C. It is held because film cuts have moved before, the generator's timing drifts, and this is the riskiest match. If section times miss, cut it into three parts at the film's own silences.
- **length s:** 56
- **loops:** False
- **checks:** Write the timed sections from the locked cut on the day: a single high string note as light opens; the full width of the strings as the city appears; playful harp and celesta through the flight; one held cello note for the man alone; near silence under the bells; a long rising chord as Zip is gathered; total silence at his landing; then a soft open chord. Machine: onset and silence times against the cut (one outside tester measured cues 0.04 to 0.18 s late, and a longer clip about a second off), no strong sustained C above C5, end chord notes, loudness under the lab lines and the film's present level. Ears only: wonder, whether it agrees with the picture, and whether it beats the computed film sound at all.

The request:

> Instrumental film music, a small orchestra recorded in a real hall: strings, two French horns, harp, celesta, solo cello, soft felt piano. No voices, no drums kit, no synthesizers, no trailer hits. In C with a bright raised fourth, F sharp, that gives it wonder. Slow and free, around 60 beats per minute. The mood is a first sight of somewhere impossibly beautiful and kind, with one quiet question inside it. No big tune: only short rising phrases that turn aside before they finish. Never land on a high C. No triumph. The final chord stays open, A minor seventh, held softly and still sounding at the end.

### Order and budget

STEP 0, no cost. Read Settings > Usage: both meters and any credits held. Credits already held can be drawn on automatically once the allowance is used, so stop well short of the limit. Render today's 'word' and 'wall' pieces as the ones to beat.

STEP 1, after 23:11: piece 1, one generation. No other Codex work should run beside it. The WAV is what counts here; keep the .dat too if it comes. It settles four unknowns: whether the call works on this account, whether the file saves on this PC, whether requested pitches are followed, and what the meters do. The meters show whole percents, so "no change" means "under about a point", not "free". If the file will not save, fetch the same clip through ChatGPT Work or from the signed link in the run's log. Do not generate it again. If the call is blocked, stop.

STEP 2, only if step 1 saved: pieces 2 and 3, one generation each. Read the meters after each.

First batch: 3 generations, with a ceiling of 5 (one spare for the viola, one for the bloom). Use a spare only when a machine check fails or a listener names a fault. The cost per clip is unpublished, so set the stop by the meter: my suggested limit is 5 points of the weekly allowance for the whole batch. The week stands near 40 % and resets on 2 January. If piece 1 alone moves the weekly meter by 2 points or more, make only the bloom next and stop.

STEP 3, no generation: slice, tune and measure locally. A copy of ffmpeg sits in the repo's third-party folder, though not on the path. Python with numpy and scipy is installed. Wire pieces 1 to 3 behind a switch, then write pieces 4 and 5 as score data.

SIZE, my arithmetic: about 1 MB of mono MP3 at 96 kbps for the viola, 0.5 MB for the bells, and 1 MB for the bloom in stereo at 128 kbps. Decoded at 24 kHz mono, the viola is about 7.7 MB and the bells 4.2 MB. The bloom is about 23 MB at 48 kHz stereo, or 11.5 MB at 24 kHz. Load it before the seal and release it after the wave. Pack the files as the voices are packed, not as bare .mp3 addresses.

HOLD UNTIL SOMEBODY HAS LISTENED: piece 6; any second take made for taste; removing any computed instrument; making the new sound the default. Give the listener one short file: the first word and the wave crest, old then new, in an order they are not told. Ask which one they would keep watching. A listening model may screen first, but only if it also answers a checkable question, such as how many bells rang. The owner's ears decide.

### Risks

- Nothing here is proven on this account. The call may fail, and an open report from Windows 11 describes clips that generate but cannot be saved locally.
- Sound may ignore stated pitches or play a phrase instead of separate notes. No evidence was found either way. The bells test this first. If they fail as notes, use the best two or three as single tolls and skip the viola sampling.
- Sampled single notes can sound stiffer than a real phrase. If the viola fails for that reason, ask for one free eight-second phrase for the ending and leave the rest computed.
- The orchestra and the computed instruments may sound like two different rooms. Send both to the same hall reverb, keep the bloom rare, and lower the computed strings beneath it.
- The open fifth is chosen to sit under the changing chords, but that is theory. On F# or B chords it may rub, so it enters only on the C chords named above.
- The Warden's four notes break a silence that is there by design. Compare them with pure silence and drop them if silence is stronger.
- The viola as the player's voice could turn into feedback for an action. It must stay sparse and low, carry no reward meaning and never appear on screen as anything.
- The sound system prompt cannot ask for a sung or wordless voice with any confidence, because the feature excludes singing. No voice is requested here, so Mira gets no alto.
- Rights: the general terms assign output to the user, but no page found expressly allows Sound output in a commercial game, and output may not be unique. Record the date, prompt, task identifier and terms version for each file. Clips carry an inaudible watermark, so never present them as human performances, including in the credits.
- Two recorded faults, sound falling silent at 438 s and 1023 s of a walk, are untraced. They could swallow a new cue and be blamed on it.
- Memory and simultaneous sounds on a phone have not been measured. The bloom should replace computed players during the crest, not add to the existing peak of 71.
- The current score has never been heard by a person. The better value may turn out to be mixing or tune changes that cost no generation at all.

## Proposal 2

Every word gets its own sound of coming true. Today all things of one material share one computed arrival (Source: MAKINGS in src/worlds/first-words-small-sounds.ts, which says nobody has judged it by ear).

1. A word lands in three parts: a gathering of air under Zip's last syllable, the arrival of the material, then the city's answer. The existing arrival data (lands, force, length) times all three.

2. Only a generator makes this practical: "contact sheets". One recording holds twelve separate takes, cut apart locally. 12 gathers x 6 arrivals x 4 small pitch shifts give 288 combinations per material. The word's spelling picks the combination, so "kite" always sounds like kite, and two words rarely match. Repeats use neighbouring takes.

3. Also generator-only: twelve words with their own voice (dragon, whale, piano and so on), a foley job that would otherwise take weeks. The list is data, so later sheets can follow the words players really say.

4. The city answers. The first time a new word is made, one far bell rings a note of Zip's tune: E, G, A or F sharp. It never rings the high C, which belongs to his returning voice.

5. The rest is wiring, with no new recordings:
- Grow: the arrival again, slower and lower.
- Multiply: up to seven takes scattered in space over a second.
- Ride: the wave's water follows speed, height and being inside the curl.
- Leave: the thing's living sound travels away. No dissolving sound, because made things stay.

6. One bed of the square's air and water sits under everything. The Warden is heard by taking it away: people first, then bells, then water, then wind. Nothing is added for him.

Free wins, before generating: sounds for people's cup, cloth, coat, can and stem exist but nothing calls them. The festival saying is also written and uncalled. The two silences at 438 s and 1023 s need tracing first, because new files cannot mend a dead sound path.

The computed sounds stay as the fallback. Music is left out of this batch: tempo, key and layer alignment are unproven, while effects and air need neither.

### 1. Gathers (also the one cheap trial)

- **where it plays:** Under the last syllable of every word said into being, ending exactly as the thing arrives. Wired in madeSound, in place of the computed 'gather'.
- **what it does:** The world leans in to listen. This is the signature sound of the game's magic, heard before every made thing. Twelve takes, chosen by the word's spelling, with playback slowed for big things.
- **length s:** 30
- **loops:** False
- **checks:** Machine: file saved and decodes; 30 s long; twelve onsets separated by at least 1 s under -55 dBFS; each event 0.4 to 1.2 s; brightness rises towards the end; no clipping; loudness within 3 dB after levelling; spectra differ between takes. Ears only: whether it feels like wonder rather than a hiss or a trailer whoosh, and whether it hides Zip's last syllable.

The request:

> Sound effects only, no music, no voices, no speech. A sheet of twelve separate short recordings of the same magical event, each followed by complete silence. The event: still air in a sunlit stone square gathers itself inward toward one point, like fine dust, silk threads and tiny grains of light being drawn together, rising gently in brightness and stopping suddenly the instant before something appears. No impact, no boom, no bell, no whoosh from a film trailer. Natural, close, delicate, tactile, recorded dry with very little room. Each event lasts about 0.8 seconds and starts at 0.0, 2.5, 5.0, 7.5, 10.0, 12.5, 15.0, 17.5, 20.0, 22.5, 25.0 and 27.5 seconds. Every one is clearly different: some like sand, some like silk, some like dry leaves, some like fine glass dust, some almost only air. Absolute silence between events. Even loudness across all twelve.

### 2. Arrivals: cloth and glass

- **where it plays:** When a kite, flag, balloon, flower, bell or cup comes true, at the landing moment the game already knows.
- **what it does:** Replaces the main part of the computed arrival with real material. The computed low thump stays underneath, scaled by size.
- **length s:** 42
- **loops:** False
- **checks:** Machine: twelve onsets; attack under 60 ms once cut; tail reaches -50 dBFS before the next; main ring of each glass take measured, then shifted to the nearest E, G, A, D or F sharp, or the take dropped. Ears only: whether it reads as cloth and glass, and whether glass is lovely or cheap.

The request:

> Sound effects only, no music, no voices. A sheet of twelve separate short recordings, each followed by complete silence, recorded close and dry. First six, at 0.0, 3.5, 7.0, 10.5, 14.0 and 17.5 seconds: a piece of light, strong cloth suddenly opens out of nothing and fills with air, one soft snap and then a settling ripple; each a different size and weight, from a handkerchief to a sail. Next six, at 21.0, 24.5, 28.0, 31.5, 35.0 and 38.5 seconds: a delicate object of thin hand-blown glass comes to rest on warm stone, a small clear touch and a short, soft, singing ring; each a different shape and thickness, never breaking, never harsh. Each event has an immediate clear start and lasts under two seconds. Absolute silence between events. Beautiful, intimate, true to the material.

### 3. Arrivals: wood and stone

- **where it plays:** Boats, bridges, doors, ladders, towers and castles coming true.
- **what it does:** Gives heavy things weight and craft. Grow uses the same takes slower and lower.
- **length s:** 42
- **loops:** False
- **checks:** Machine: onsets, gaps, attack, tails; energy above 180 Hz so it survives a phone speaker; no clipping. Ears only: whether stone sounds placed rather than dropped, and whether wood is satisfying.

The request:

> Sound effects only, no music, no voices. A sheet of twelve separate short recordings, each followed by complete silence, recorded close and dry outdoors. First six, at 0.0, 3.5, 7.0, 10.5, 14.0 and 17.5 seconds: well-made wooden parts slide and lock together in one satisfying movement and settle with a warm hollow knock; each a different size, from a small box to a boat hull. Next six, at 21.0, 24.5, 28.0, 31.5, 35.0 and 38.5 seconds: smooth heavy stone sets itself down on stone with a deep, soft, rounded weight and a few grains of grit trickling after; each a different size, from a doorstep to a tower. No crash, no rubble, no explosion. Each event has an immediate clear start and lasts under two seconds. Absolute silence between events.

### 4. Arrivals: wings and water

- **where it plays:** Birds, dragons, butterflies, fish, fountains, rain and clouds coming true.
- **what it does:** Living and flowing things arrive as movement, not as an object hitting the ground.
- **length s:** 42
- **loops:** False
- **checks:** Machine: onsets, gaps, tails; two or three beats visible in the loudness curve of the wing takes. Ears only: whether the big wings feel awe-inspiring, and whether the water sounds like a tap.

The request:

> Sound effects only, no music, no voices, no animal calls. A sheet of twelve separate short recordings, each followed by complete silence, recorded close and dry. First six, at 0.0, 3.5, 7.0, 10.5, 14.0 and 17.5 seconds: wings open for the very first time and take two or three beats of air; each a different size, from a moth to a huge gentle winged creature. Next six, at 21.0, 24.5, 28.0, 31.5, 35.0 and 38.5 seconds: clear water appears in the air, gathers into one shape and lets a few bright drops fall; each a different amount, from a cupful to a small pool. Each event has an immediate clear start and lasts under two and a half seconds. Absolute silence between events. Fresh, alive, close.

### 5. Arrivals: light and everything else

- **where it plays:** Lanterns, stars, fires and moons; and every word the game has no material for.
- **what it does:** Covers the open end of the game: any odd word still lands with charm.
- **length s:** 42
- **loops:** False
- **checks:** Machine: onsets, gaps, tails; pitch of any ring measured and moved into the town's notes. Ears only: whether the light is magical and whether the 'unknown' takes are funny without being childish.

The request:

> Sound effects only, no music, no melody, no voices. A sheet of twelve separate short recordings, each followed by complete silence, recorded close and dry. First six, at 0.0, 3.5, 7.0, 10.5, 14.0 and 17.5 seconds: a warm light wakes up, a tiny soft ignition, a glow that swells like a held breath and then hovers; each a different size, from a firefly to a small moon. Next six, at 21.0, 24.5, 28.0, 31.5, 35.0 and 38.5 seconds: a small unknown object pops gently into the world and wobbles until it stands still, playful, rounded, a little surprised at itself; each made of a different unusual material. No cartoon slide whistle, no electronic beep, no computer interface sound. Each event has an immediate clear start and lasts under two seconds. Absolute silence between events.

### 6. Twelve words with a voice of their own

- **where it plays:** Over the material arrival, the first time that exact word is made; afterwards quieter and less often.
- **what it does:** The player says 'whale' and the square hears a whale. It rewards imagination at once. Check the words against the game's own word list before spending the clip.
- **length s:** 60
- **loops:** False
- **checks:** Machine: twelve onsets near their times, lengths, gaps, loudness match. A listening model can be asked to name each sound without being told the list; at least nine of twelve named right is a pass. Ears only: charm, and whether each fits the painted creature.

The request:

> Sound effects only, no music, no human voices. Twelve separate short sounds, each followed by complete silence, each like a gentle, wondrous first moment of a thing that has just come into being, close and dry. At 0 seconds: a large friendly dragon takes its first deep warm breath. At 5: a whale gives one low, soft, far-reaching call. At 10: a wooden boat rocks and its ropes creak. At 15: a grand piano is set down and all its strings shiver faintly, no notes played. At 20: a young tree unfurls hundreds of leaves. At 25: a campfire catches and crackles. At 30: a small music box is wound three clicks. At 35: a horse shakes its mane and breathes out. At 40: a gentle robot wakes with small brass and wooden gears. At 45: a rain cloud lets its first drops fall on stone. At 50: a paper lantern lifts into the air. At 55: a large cat purrs once. Each lasts two to three seconds. Absolute silence between sounds.

### 7. The city's bells

- **where it plays:** A far bell answers each word the player makes for the first time, at most one every eight seconds; none while the Warden is there. Placed in space at the town's towers.
- **what it does:** The city hears you. Over a morning the player's new words slowly ring out Zip's tune without the high C. Replaces no story bell: the old brass bell on the high stone keeps its own.
- **length s:** 60
- **loops:** False
- **checks:** Machine: pitch of each strike measured, steady within 15 cents, then shifted to E, G, A and F sharp (drop the take if it needs more than five semitones); decay at least 5 s; tail not cut. Ears only: beauty, and whether shifted copies still sound like real bells.

The request:

> Sound effects only, no music, no voices. One medium-sized old bronze bell of great beauty, heard outdoors from across a quiet stone square, struck once and left to ring until completely silent, six separate times, at 0, 10, 20, 30, 40 and 50 seconds. The same bell each time. The first strike is very soft with a felt-covered hammer, and each strike is a little firmer than the last, never loud or harsh. A clear steady pitch, warm low hum, slow shimmer, long natural decay. No church, no clock mechanism, no echo effect, no other sounds, no birds, no wind.

### 8. The square's air and water

- **where it plays:** Under the whole morning and again when the town returns, on the existing ambience levels per place. Birds and people stay separate so each can fall silent on its own.
- **what it does:** Gives the city real air and distance, and gives the Warden something to take away. It thins under speech and close moments as the computed bed does.
- **length s:** 60
- **loops:** True
- **checks:** Machine: steady loudness (within 2 dB between 3 s windows); no single event more than 6 dB above the bed; cut the best 30 s and join it with a 2 s equal-power overlap; seam compared with ordinary joins inside the clip; stereo folds to mono without loss. Ears only: whether it feels high, open and calm, or like plain noise; whether the loop is noticed after three minutes.

The request:

> Ambience only, no music, no melody, no voices, no birds, no footsteps. A peaceful open stone square in a city floating high above the clouds, early on a warm festival morning. A wide, slow, soft wind moving through cloth awnings and high threads; a clear shallow stream running through stone channels to the left; far beyond, very faint and enormous, a lake's worth of water moving slowly. Spacious, luminous, calm, natural, wide stereo. Perfectly steady from the first second to the last, no build, no events that stand out, no fade in and no fade out, so that the ending can be joined to the beginning.

### 9. The wave: water you ride (hold)

- **where it plays:** The ride up the wall of water. Level and brightness follow speed and height; inside the curl it closes to a deep hollow and opens when he comes out. The existing splash and carve calls stay on top.
- **what it does:** The level's largest spectacle gets real size. The ride's repeated surf calls are computed effects today.
- **length s:** 45
- **loops:** True
- **checks:** Machine: steadiness, loop seam as above, enough energy between 200 Hz and 2 kHz for a phone speaker, no clipping, at least 6 dB of room under the score. Ears only: speed, size and joy, and whether it fights the music.

The request:

> Sound effect ambience only, no music, no voices. Riding fast along the face of an immense, smooth, clear wall of moving water, heard from just above the surface. A deep, powerful, rounded body of water beneath, a silky hiss of the board line cutting the surface, fine spray passing on both sides, and air rushing by. Exhilarating and beautiful, never threatening, no crashing, no beach, no seagulls. Wide stereo. Perfectly steady speed and loudness from the first second to the last, no build, no fade in and no fade out, so that the ending can be joined to the beginning.

### 10. The town breathes again (hold)

- **where it plays:** Once, after the seal opens and Zip speaks: about a second of nothing after his word, then this under the tune's first high C, handing over to piece 8.
- **what it does:** The held breath let go. The silence the Warden made is undone by ordinary life coming back.
- **length s:** 18
- **loops:** False
- **checks:** Machine: loudness climbs in the asked order, first 2 s under -45 dBFS, last 2 s steady, no strong pitch that would clash with the high C. Ears only: whether it moves anyone, and whether it leaves the high C alone.

The request:

> Sound effects only, no music, no melody, no bells, no voices, no words. A large open stone square that has been unnaturally silent comes back to life. At 0 seconds: almost nothing, one thread of air. From 2 to 7 seconds: a single long soft wave of warm wind spreads outward from the centre, lifting cloth and leaves as it passes. From 5 to 11 seconds: water starts running again in the stone channels, first drops, then a bright stream. From 9 to 16 seconds: many birds lift off together far away and circle, and the wide open air of a high city returns. It ends calm and full of light, steady for the last two seconds. Tender relief, not triumph. Natural, spacious, wide stereo.

### Order and budget

Nothing was generated or spent for this proposal. Sources are the verified picture, the Sound plugin's own text in this PC's cache, and the game's code. The counts, stop limits and size figures below are my own judgement or arithmetic.

BEFORE ANY CLIP
- Open the usage page and check the credit balance. If credits are held, stop and ask the owner, because requests can use them automatically.
- Trace the silences at 438 s and 1023 s, and connect the uncalled people's sounds. Both are free.

STEP 1, after 23:11: piece 1 alone, one call, 30 s.
- Read both meters before and after.
- It settles whether the account can make sound, whether the WAV and its .dat save here, roughly what a clip costs, and whether one recording holds separable takes.
- If saving fails, fetch the same clip by its task ID or through ChatGPT Work. Never remake it. Clips are kept seven days.
- If the call is blocked, stop.
- If the takes run together, use fewer, wider-spaced takes per sheet.

STEP 2: pieces 2 to 5, four calls. This covers every material, so every word changes. Cut, level and put them behind an address switch.

STEP 3: pieces 6, 7 and 8, three calls.

STOP THERE: eight clips, about 6.3 minutes of audio. Allow at most three retakes, only for faults a machine finds.
- My suggested ceiling is 5 points of the weekly meter for the whole batch.
- If the trial moves the weekly meter 2 points or more, make only pieces 2 to 5.
- If the meter does not move, that is not proof the clip was free: it shows whole percents.
- Give the exact prompts in one Codex run, one submission each, and ask it not to rewrite them or claim to listen.

HOLD until someone has listened: pieces 9 and 10, all music, crowd voices, and more word sheets.
- First a listening model, with one planted question whose answer we know. If it misses that, its verdict does not count.
- Then the owner, about five minutes: the same eight words, computed against new, unlabelled, on his phone.

SIZE for the web, by arithmetic: one-shots in mono at 64 kb/s and beds in stereo at 96 kb/s come to about 2 MB, or 2.6 MB in the packed form the voices use. Decoded, about 45 MB with the wave not loaded. Load gathers and arrivals first, the word sheet and bells during the morning, and the wave only as it nears. An MP3 encoder must be found: ffmpeg is not on this PC's path. Keep the WAV and .dat masters outside the shipped build.

### Risks

- Not tested here: whether this account can generate, whether files save on this Windows PC, and the cost per clip. The trial comes first for that reason.
- Contact sheets may fail: the takes could blur together, drift from the asked times, or sound nearly alike. One outside project cut 388 files from 39 Sound recordings, but its quality was not judged. If they fail, more calls are needed and the budget must be redone.
- Machine checks can pass a sound that is dull or cheap. Nothing should replace a computed sound by default until the owner has compared the two.
- Too much magic wears out. A gather, an arrival, an own voice and a bell on every word would tire people. The own voice and bell belong to first times, and the gather should shrink when words come quickly.
- Masking: the gather runs under Zip's last syllable and the wave under the score. Both need the existing dip under speech, and measured room.
- Pitched takes (glass, light, bells) can break the town's one harmony, where a wrong note is meant to be the Warden's. Measure and shift each one, or drop it. The bells must never ring the high C.
- Loops are not promised by the generator. The join must be made locally, and MP3 adds silence at the ends, so set loop points or overlap two copies.
- Phone limits: decoded memory, many players at once and a small speaker have not been measured with these sounds. Cap simultaneous arrivals at about seven and keep the computed fallback.
- Rights: OpenAI's general terms assign output to the user, but no page found expressly allows Sound output in a commercial game, and output may not be unique. Record the date, prompt, task ID and terms for each clip. The clips carry an inaudible watermark and must not be presented as human-made.
- People's voices are left out on purpose: the terms for generated speech are unsettled, and the feature may add words nobody asked for.
- New files will not cure the two unexplained silences if the sound context itself is failing.
