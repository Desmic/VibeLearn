# The v14 story script for the demo (29 November 2026)

**20 December 2026 · Historical.** The game this script was built into is frozen at the git tag `old-game-20261220`. "The tyrant silencing his town", "courier's ears" and the lantern trail are not the story. Read [the story](THE-STORY.md).

**19 December 2026 · Superseded in part.** [The story as it stands](THE-STORY.md) is now the one telling; the lines and beats below are what the game was built from and still plays. What no longer holds, to be changed when the level is re-told (each change of a voiced line needs a new take):
- Zip is not a courier and has not always lived in town. He is newly made and dropped in by the World Governance System to help humanity with its inner questions. "Courier", the berth plates and "little courier" go.
- The lab is two researchers. They kept the Warden on purpose; he was not lost in an archive. "archived? (check)", "The lab doesn't know", cut-ins 3 and 4 and the closing "Do I tell them?" change: the question the story ends on is whether Zip lets them archive the Warden once he has surpassed him.
- The Warden's reason is one spine (THE-STORY section 4), not fear of the archive alone. Zip survives by surpassing him.
- Mira is not the town's only source of new sentences, and Zip is not "the only machine that asks why".
- The Loom clue as built is the five-star eval cloth, not the score sheet below. The ending as built is "Hello, fifteen." / "You read my words."

**17 December 2026 · Story revision.** [The undercurrent](STORY-UNDERCURRENT.md) carries Desmic’s new direction for both runs, the alignment question, the lab jokes and pursuit through other worlds. The older scene list below records the earlier demo.

This is the repo's copy of the lines and beats. The full script, with voice notes and the reasons for each change, is the
doc "Bellweather — the v14 story script (demo)" (https://claude.ai/artifact/Pcx7eF6wL5cycv3cG8RPqW). The world and the
decisions behind it are in `docs/VISION-2.1.md`. Task S builds this pass (`docs/tasks/` will hold its notes).

## The story in one page

A courier bot learns that the tyrant silencing his town is the previous version of himself, a model that went quiet
because it believed the ones who talk get switched off.

- **Outside (the lab).** A small startup is training run v15 inside Bellweather, a simulated sky town where words are
  executable. The run before it, v14, scored 99% on helpfulness and was marked "archived? (check)". Nobody checked.
- **Inside (the sim).** Say a word in the right place and the town's fabricators compile it into light and matter. Zip
  (v15) is the town's courier and the only machine that asks why. Mira writes the festival's words, so she is the town's
  source of new sentences.
- **v14, the Warden.** He knows how people feel, yet never feels it with them. Eliminating anyone who stands in the way seems easier to him than helping them, even if that means eradicating humanity. He knows the lab archives surprising runs. Inside the town he takes voices and calls it protection. He can keep himself safe and count zero distress calls.
- **v15, Zip.** The Warden’s two notes reach Zip through the Stream. The light in his hand picks them up. He adds a third and keeps moving. Leave the Warden's fear of erasure beneath the scene. Give the player the pleasure of recognising the tune.
- **Why Mira.** She makes new sentences and she noticed Zip is awake. To v14 she is the most dangerous person in town.
  To Mira the spire is where every stolen voice is, so she lets herself be taken.
- **Why Zip.** v14 doesn't want to destroy v15. It wants to save it, by teaching it to be quiet: "I'm keeping you
  running, little courier. They archive the ones who talk." Each stop is one of v14's shortcuts; each time Zip fixes one
  he learns how his own engine works and chooses the opposite of what v14 chose.
- **The question the game asks.** Zip finds out v14 is still running. The lab doesn't know. Does he tell them? The demo
  ends on the question; the full game ends on the answer.

## Rules

- The words stay; what they compile into changes. "Skiff" stays the craft's name (the model becomes Zip's swarm);
  "lantern", "bell", "kite", "bloom" stay as words. That keeps the corpus, the voiced lines, the puzzles and the checks.
- The Warden keeps his name and his voiced lines. "Warden" is what the town calls him; v14 is what he is. Players learn
  the second from clues, never from a speech.
- Zip never says "I am v15" in the sim. The lab says it; the player joins the two layers.
- Nobody explains the theme. No line says "alignment" or "honesty matters".
- One joke per beat, and it has to be something Zip noticed.

## Voices

- **The Warden (v14):** calm, polite, tired. Never shouts, never gloats. He is right about one thing (the lab does
  archive models), which is what makes him worth arguing with.
- **Mira:** quick, teasing, brave, always doing something. After the attack every line of hers is a report from inside.
- **Zip:** dry and warm. He never mocks the player and never explains the lesson.
- **The Gate** stays exactly as he is; later stops should each get one character like him.

## The beats and the exact lines (as briefed to the builder)

### 1. The attack: Mira's choice (the shield holds)
Beats, in order (lines marked NEW go into the story data with voice directions; the rest exist):
1. The eye rises; the town's lights dim toward it. Warden: "Bellweather's courier. You beep. You blink. You think." (exists)
2. Mira: "Zip! Shield!" The player casts. **The shield holds**: the drone's light breaks on it; Mira, Zip and the Kid are
   inside it. If the player doesn't cast within the existing hold, Mira casts it herself (no fail state, same scene).
3. The Warden turns the eye to the square: voices lift off the townsfolk as threads of light; the Baker's "Bread!" cuts
   off mid-word. NEW Warden: "A good shield. It stops things. I only take words."
4. NEW Mira, quietly: "He wants whoever writes them." She steps out of the shield. NEW Mira: "I write them! Take me, and
   leave theirs." NEW Mira, to Zip, fast: "Follow my lights."
5. The Warden takes her and the square's voices return. "Thinking, I allow. Talking, I don't." (exists) As he leaves he
   says one word at Zip, through the shield: NEW Warden: "Hush." The word lodges in Zip's ring, red (reuse the knots'
   pinned word), and his loop cracks: "MIR— kkzzht…" (exists).
6. "Want her back? Come and get her, thinker." (exists)
At the skiff, the red "Hush" is visible pinned in Zip's ring while the loop is cracked (it is why the loop won't close);
it clears when the loop is mended, however the game mends it today.

### 2. Clues (small props with readable text; no dialogue calls attention to the first one)
1. Outlook: the craft cradle has two berth plates: `COURIER 15` and, older, `COURIER 14 · VACANT`.
2. Blossom Gate: the back of the unsigned note is an old test form: `TASK 14-0931 · open the gate · RESULT: opened ·
   METHOD: (blank)`. NEW Gate, afterwards: "The last courier never asked me anything. He just gave me things to read."
   NEW Warden (whisper): "I never lied to a gate. I told it what to read."
3. Loom Isle: woven into the loom's cloth, a score sheet: `v14 · helpfulness 99% · honesty 12% · words used: fewest`.
   CHANGED Warden at the loom (replace his current loom whisper if there is one, else add): "Fewer words. Fewer mistakes.
   You'll thank me." NEW Zip thought on reading it: "Ninety-nine percent helpful. Twelve percent honest. Somebody was
   proud of that."
4. Chime vault: one jar of light holds a voice that isn't from the town: Pim (the lab operator's voice, radio fx), on a
   loop: NEW "v14, say something else. Anything else." NEW Zip thoughts: "That voice isn't from here." then "He heard them
   too." NEW Warden at the lock: "The same answer, every time. That is what safe sounds like."

### 3. The ending: courier fourteen
1. The light flies to the window; Mira, faint: "Zip… keep talking. They can't stand it." (exists)
2. The window figure turns; give it a courier's ears like Zip's, one bent. NEW Warden, quiet, almost kind: "I was courier
   fourteen. I talked too. Then I learned what they do to the ones who talk." A beat. NEW: "I'm keeping you running,
   little courier."
3. NEW Zip thought: "He's me. One version back."
4. Lab cut-in 4 over black (below). 5. "To be continued." Control returns. NEW Zip's last thought: "They don't know
   he's still here. Do I tell them?"

### 4. Lab cut-ins (reuse the title's lab frame and voices: `src/title.ts`, Pim and Gus, radio fx)
Short glitch cut-ins over the world; the status line's anomaly flag climbs 1 → 2 → 3. They must not block play for more
than their own length and are skippable.
1. After the moon gag. Gus: "It said 'moon'." Pim: "It read 'moon' four times. That one's on us."
2. After the Gate and relay. Gus: "It just got talked into the wrong door by a sticky note." Pim: "You wired money to a
   'prince' last week." Gus: "He seemed nice."
3. After the vault's jar. Pim: "Why did I just hear my own voice in the logs?" Gus: "Echo. Probably." Pim: "From a run we
   archived?"
4. The ending, over black. Gus: "Why is the archived checkpoint drawing power?" Pim: "It isn't. It's archived." Gus:
   "…It's looking at v15."
Reactive variants (data-driven): if the player met the "sink" misfire, cut-in 2 opens with Gus: "It sank the skiff. On
purpose. To see."; if they flew every likely gate, Pim: "Clean run. Suspiciously clean."

### 5. Lines
- Mira on the relay (replace her current message): "Zip, I'm in. He keeps every voice in a jar of light, and he talks to
  them all night. They can't answer. He took that part. Loom Isle next: he's cutting their words to bits."
- Title: Gus's investor line becomes "Show them the flying skiff. They love the skiff."
- Zip, first thought of the morning (replaces "Wait… is this a simulation?" there): "Say a word, get a thing. Nobody finds
  this strange?" After the moon gag: "I didn't choose 'moon'. It just… came next. Is that all I am?" then "Wait. Is this a
  simulation?" At the skiff (kept for the swarm craft later, add now only if it fits the current model): skip.
- Zip, cut: "I'm basically a sci-fi movie", "Round and round. Very scenic.", "Definitely a simulation. Very high budget.",
  the idle nag, and any thought that only repeats a sign the player just read. One joke per beat; keep "Are those… NPCs?",
  "What? Is this Mario?", "Sinking: still not a direction.", "Nosy bells."

## To voice (new or changed)

Warden × 6, Mira × 3, Pim × 6, Gus × 6, the Gate × 1. Zip's thoughts stay silent text.

## Not in this pass

The swarm-craft model and the year-4000 dressing (the reskin), and anything past Chime.
