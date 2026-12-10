# Review B: gameplay, mechanics, controls, camera, on-screen text (10 Dec 2026)

Build reviewed: cloud `main` (d6779c4 = PC 9dae3d8 + K5b + W), built at `/tmp/claude-0/ev/out-main`. Task V (one voice at a
time) and task S (the v14 attack and story) are lost and not in this build. The old attack, the old lines and the standing
goal bubbles are still in it.

Evidence used:
- the code and the data (paths below);
- the supervisor's flow test at 844x390 touch: `/tmp/claude-0/ev/flow-844/` (355 passed, 6 failed). I looked at every
  screenshot I cite. `reading.json` there gives the text on screen per beat;
- `/tmp/claude-0/ev/reading.txt` is empty. `speedrun.mjs` stopped at the skiff ("found a control for one of
  load.Skiff"), so the speedrun bot is broken on this build. I took pacing from the flow test's game clock instead;
- my own runs, all at 844x390 touch on software GL, under `/tmp/claude-0/review/B/`:
  - `laddercheck.txt` (`node tools/laddercheck.mjs`, pure node);
  - `fly/` (`flightprobe.mjs`, ways hands-off, steered and odd). Blossom ran. Loom and chime failed: "the flight
    starts" timed out, so the probe has drifted from the build. Flight lengths for the hops come from the flow test's
    clock instead;
  - `framing/` (`framing.mjs --only town,isle,goalturn,taps`).

Frame times and feel are not measured here (software GL).

---

## Verdict

The ideas are strong and the hands are weak. Each machine is its concept: the runaway sentence, the "um" on a tie, the
cracked loop you feed by hand, the planted note, words lost off the left of a full ring, and the warmth dial. All run on a
real next-word engine with machine-checked tables. Around that core, though, the player has very few verbs:
- jog on a walk mask, with no jump, climb or glide;
- press one context button;
- tap words into a modal ring, or tap a 3- or 4-button card.

Every ring puzzle follows one script: try the obvious, watch it fail, and the game hands you the one new word that fixes
it. After two misses a hint names the fix.

Nothing can be lost. "Wrong is free here" is said out loud, and misfires *raise* your rank.

The flights are the only skill play. They last 18–22 s, fly themselves hands off, and land at the same isle whatever
sentence you fly.

The world verb, "say a word where it belongs", is the game's BotW-like chemistry. It is used for three things in the
first two minutes and then only for ten cosmetic rare words.

Text is the other drag. A Blossom Isle flight shows 21 lines in 16 s. On the isle there are 26 words on screen on
average, and a stale "Sunward Conservatory" plate sits on every screen.

**Score: 4/10 against the BotW/TotK bar** (the ring ideas alone would be an 8). A 9 would have:
- puzzles with a real search space, where the evidence is in the world and the twist is not handed over;
- words that act in the world and combine with each other, the wind, light and drones;
- flights of 45–90 s where the sentence you fly decides where you land;
- a failure that costs something you care about (time, position, the Warden's attention), but never the lesson;
- a camera and controls you stop noticing;
- one voice at a time.

## Keep (must survive any rebuild)

- **The ring as an honest next-word engine.** Outcomes are visible and funny: wobble, sink, moon, hang and "um". The
  loop cracks and you feed it by hand. laddercheck proves the table equals the engine, ring for ring, for 7 stations,
  and that random rings win only 0.4–1.7% (`review/B/laddercheck.txt`). This is the best "mechanic is the concept" work
  in the project.
- **The Gate's literal-prediction beat and the relay jam**: "I don't know where she is. I know what my note says." Prompt
  injection taught as a world rule (`first-words-rules.ts` GATE_RULES `orders.*`, RELAY_RULES `send`).
- **The Misfires journal**: 25 cards, each with a true fact about real models on the back
  (`first-words-misfires.ts`, screenshot `flow-844/75-misfires-journal.png`). Failure as discovery is the right tone
  for 18–25.
- **The flight as the engine's fan**: gates as wide as their chance, flying through one picks the word, and hands off
  the likeliest wins (`first-words-flight.ts`). The concept is right; the stakes are missing (finding 3).
- **K5's steady camera and the tap-walk fix.** The view does not swing while you only push. On this build: town flips 0,
  isle swing 1.3 deg/s. Taps on the isle boards stop at the board 4 of 4, at a cliff edge 0 of 4, mean turn 2.9 deg
  (`review/B/framing.log`). "Turn toward the goal" faces the goal (goalOff 0 in 5 of 5 arrow cases).
- **Rings that count pieces** (Loom) and the tumblers that judge three draws together (Chime lock). Both stop one lucky
  cast, as Return of the Obra Dinn's rule of three does ([Film Stories](https://filmstories.co.uk/features/exploring-return-of-the-obra-dinns-rule-of-three/):
  "waiting until you get three sets of three-part entries precisely correct prevents most brute-force verification").
- Skip on every film, checkpoints, and reduced motion from the OS setting.

---

## Findings, ranked by how much they hold the game back

### 1. Every ring puzzle is "try the obvious, fail, take the word the game hands you". The knots, meant as remixes, are easier still.

**Evidence (laddercheck on this build, `review/B/laddercheck.txt`; the ladders' `reach` steps):**

| Machine | The obvious try | What comes into reach after it fails | The fix |
| --- | --- | --- | --- |
| Mira's sentence | "Skiff fly to" (moon) | "Blossom" | add it |
| Wake the skiff | "Skiff rise" (hangs) | "toward" | add it |
| Wake the skiff, next step | "Skiff rise toward" (Bellweather) | "Blossom" | add it |
| Loom ring | "Loom free Tavi" (forgot) | "now", "weaver" | add one |
| Skiff knot | "Sink Skiff rise toward" (sinks) | "Chime" | add it. Exactly **1 of 65** rings wins: "Sink Skiff rise toward Chime" |
| Chime lock | "The bell rings at" (noon) | "evening" | add it, set cold |

Notes on the table:
- **Chime bard:** the ring arrives pre-loaded with "Lanterns over the" (screenshot `57-chime-bard-open.png`). The only
  choice is the dial, and the best choice works 43% of the time. Its single winning ring is the obvious one.
- **Chime knot**, the finale's "remix that needs every power so far" (`stop3-chime.ts:226`): laddercheck line 58 reports
  "the obvious try 'Nevermore The evening bell rings': cold every time +at dusk . (awake)". **The obvious try wins.** The
  only step left is turning the dial to cold, which the player did one machine earlier. laddercheck rule 3 ("the
  obvious try does not finish it") and rule 2 ("more than one phrasing") are not run on knots, so the check passes with
  0 failures.
- **Hints after two misses name the fix:** "Put **'toward'** last, and let the engine finish"
  (`first-words-echo.ts:84`), "Make **dusk** its favourite. Then make it sure" (`stop3-chime.ts:179`), "The crowd has
  heard the favourite. Turn the dial" (`stop3-chime.ts:201`).
- **The other decisions are multiple choice:**
  - the Gate: 4 buttons ("Lotus Terraces stairs / East Falls / Old Bridge / Can't tell"), then 3 buttons ("What does
    Mira's page tell you?");
  - the warmth prediction: 4 buttons;
  - the Loom: marks where it cuts.

  All read from `flow-844/reading.json` and the rules files.

**Why it matters (18–25):** players this age read patterns fast. By the second isle the loop is plain: try the default,
watch the funny failure, the one new word lights up, add it. The critic said it in run 2: "every stop is a small lesson
with one right answer and three stars". The idea is tested by the game, not by the player. The doc's own bar is
"puzzles that test understanding rather than confirm it".

**Fix:**
1. **Bring in several words at the twist, not one.** Decoys should be plausible, and only the odds written in the world
   should tell them apart. Example for the skiff knot: "Chime", "Bells" and "Bay" all come into reach. The signs read
   "toward Chime Isle" twice and "toward Chime Bay" once, so the player has to count to pick.
2. **Give the stop's whole vocabulary early** and hide the target sentence. State goals as outcomes ("land at Chime"),
   never as words.
3. **Make the knots remix for real.** The pinned word should demand a different notch, or an order, from the machine
   before it.
4. **Replace answer-naming hints** with hints that show evidence: light up the sign the odds came from.
5. **Extend laddercheck**, so a stop cannot quietly fall back into confirm-only:
   - run rules 2 and 3 on every machine, knots included;
   - add a rule: "the words that arrive at the twist, added to the obvious ring, win under 25% of the ways a player
     could add them".

**Rebuild** (of the ladders' data and reach rules; the kit holds). **Size L.** Depends on nothing; do it before the
world reskin locks the stops' content.

### 2. The world verb dies after minute three; the stops are played in modal panels with Zip frozen

**Evidence:**
- "Say a word at its place and it is real" is the game's core fantasy and its natural chemistry engine. It is used for
  "bloom", "kite", "lantern" and "shield" in the morning (`first-words-opening.ts` SAY_SPOTS), then only for ten rare
  words. Each rare word has one fixed spot and does something cosmetic: "nothing needs them" (`first-words-rare.ts:5`).
- Every stop's machine is a modal: the ring, the full-screen Word Loom console (`39-loom-loom-marks.png`), the Gate's
  cards, the relay console. While any is open, Zip is frozen: `isFrozen` lists `engine.active`, `loomRing.active`,
  `lockRing.active`, `bardRing.active`, `knot.active`, `knot3.active`, `isle.busy`, `loom.active`, `chime.active`
  (`story.ts:383`).
- Share of the flow bot's game clock (skiff puzzle to Chime done, 775 s; bot, answers right, reads nothing):
  - inside a machine about 500 s (65%): skiff 89, isle about 80, loom 102, chime 229;
  - walking about 180 s (23%);
  - flying 49 s (6%).

  Chime is three ring machines in a row at one tower, without a step taken between them (lock, bard, knot).

**Why it matters:** the BotW feel the owner asks for is objects and rules that combine in the world. Nintendo's chemistry
engine follows "elements can change the state of materials" and "elements are able to change each other's states", so
players find their own solutions ([GamesBeat](https://gamesbeat.com/the-legend-of-zelda-breath-of-the-wild-makes-chemistry-just-as-important-as-physics/)).
Here the world is a corridor between menus. Scribblenauts (write a word, it appears) and Baba Is You (rules are words in
the level, pushed into sentences; [Game Developer](https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system))
show this exact fantasy carrying a whole game.

**Fix (the two mechanics that add most depth without breaking the lesson):**
- **(a) The cast reads the place.** A cast made at a spot takes the signs and voices within reach as its context, so
  *where you stand is part of the prompt*. That makes attention and context spatial: walk to a different board and the
  odds change.
- **(b) Made things persist and interact:**
  - a "kite" lifts you over a gap on the wind;
  - a "shield" blocks a drone's light or the Warden's planted word;
  - a "lantern" lights the word on a dark sign that changes the odds;
  - a "bridge" said cold is the same safe plank every time, and said warm it is a different, sometimes better, path.

  The ring stays as Zip's engine, but it opens in the world, at the place, and closes when you walk away.

**Rebuild. Size L** (several days per stop). Depends on finding 1's content work. The W reskin can host it: lumen
lanterns and signal bells are already "things words make".

### 3. The flights are short, fly themselves, and the sentence you fly does not change where you go

**Evidence:**
- `review/B/fly/` (flightprobe, Blossom, 844x390): hands off 18 s, steered 18 s, odd 22 s. All three land at Blossom
  Isle, all with 5 decisions.
- The odd way flew "Skiff naps under the sea (end) Skiff naps under the sea (end) …", caught 0 of 5 rings, and still
  landed with 2 of 3 stars including "Found the odd one, 'naps', and came back" (`fly/02-blossom-odd-landed.png`).
- The hops are 16 s and 17 s on the flow clock (`reading.json` log: fly 230.9–246.8, 441.8–458.9). Three flights total
  about 50 s in a demo the bot finishes in about 14 min. Vision 2.1 sets 45–90 s per flight.
- Drones cost a star and nothing else (`kit/lane-flight.ts:506`; `story.ts:1217`).
- Steering is left/right plus a boost ("A and D to steer · W to speed up", `first-words-flight.ts:23`).
- During the 16 s Blossom flight, 21 lines (about 170 words) appear: Zip's queued thoughts from the ring, the Warden,
  toasts and a quip (`reading.json` log t = 111.8–127.5). The previous stop's rank line ("S rank. Smooth…") and the goal
  bubble sit in the middle of the flight view (`25-flight-flying.png`, `26-flight-first-fork.png`).

**Why it matters:** this is the only place the hands are tested, and testers called it "basically a cutscene" (runs 42,
47) and "over before it started" (run 44). A flight that cannot go wrong teaches nothing about the fan. It shows it.

**Fix:**
- **The sentence is the route.** The flown sentence decides where the skiff lands. "Skiff naps under the sea" sets you
  down on Snooze Rock, and you fly back out: the cost is time and a second, harder fan. Do the same with drones that
  *inject* a word into the fan (prompt injection in the air), which you dodge, or block with "shield" (combining with
  finding 2).
- **Lengthen to 45–90 s** with forks that matter: a fork where the likeliest gate is wrong for where you want to go.
- **Silence Zip during forks**: thoughts queue to the landing (task V's queue).

**Rebuild of the flight rules (polish of the kit). Size L.** Depends on the swarm-craft decision in Vision 2.1. Note:
`flightprobe.mjs` cannot start the loom and chime flights on this build and must be fixed first (S).

### 4. Too much text on screen, and several pieces of it are wrong or stale

**Evidence:**

`flow-844/reading.json` `atOnce`, sampled while playing:

| Beat | Items on screen, mean | Words on screen, mean | Most at once | Samples with 4 or more items |
| --- | --- | --- | --- | --- |
| Morning | 2.2 | 12 | 6 | 33% |
| Flights | 3.3 | 26 | n/a | 50% |
| Blossom Isle | 2.5 | 26 | n/a | n/a |
| Loom | n/a | 26 | n/a | n/a |

Blossom Isle also asks you to read 364 blocking words on 22 screens (52 s at 210 wpm).

Specific defects:
- **The goal stars stand in the world as a bubble**: "★ Call its next word before it speaks ★ Find 3 misfires at the
  outlook". It hangs over the skiff, the Gate, the loom and the flight (`12-…harbour-log.png`, `29-isle-mark-blossom.png`,
  `36-loom-loom-tavi.png`, `25/26-flight`, `67-warm-warm-fork-0.png`). Critic run 3 named it.
- **A brand plate, "BELLWEATHER / SUNWARD CONSERVATORY"**, is on every screen, including Blossom Isle, the Loom and
  the flights. The pause menu's heading also says "Sunward Conservatory" (`75-misfires-journal.png`). Both come from
  the old facade study (`main.ts:142-145`).
- **One verb, two names**: the goal line says "Catch 'bloom'" while the button says "Absorb 'bloom'"
  (`first-words-story.ts:150` vs `echo.ts:163`; `04-meet-first-word.png`).
- **Signs echo their text as bubbles beside the sign** (`09-…bell-frame.png`, `framing/14-isle-isle-18.png`).
- **Collisions.** The Chime stars banner has a stale ring toast ("No room left. Tap a word on the ring…") across its
  star rows and a combo callout behind it (`61-chime-chime-stars.png`). The flow test's first-word check fails: the
  word sits behind Zip's head (flow log line 33).
- **Lines explain what the player just saw**: "Same as my engine, really. Better notes, better answers."
  (`first-words-story.ts:139`); "Called where it would go. So the guess was fine. It's the notes."

**Why it matters:** on a phone held sideways, three or four boxes of text cover the world the game wants you to read
(the signs *are* the data). The owner's rule is show, don't tell.

**Fix:**
- rebuild task V: one voice at a time, a speech queue that holds during flights and rings;
- move the goals into the pause or journal, plus a one-time callout;
- delete the brand plate, or show the place name once on arrival;
- one verb name everywhere;
- cut the explaining lines.

**Polish. Size M** for the queue and goals; the rest is S. Depends on V's notes if they can be recovered.

### 5. The attack hands the player its one action, then throws it away

**Evidence:** `SHIELD_HOLD = { at: 4.7, secs: 8 }` (`first-words-opening.ts:140`); "the cast makes the dome", then Mira is
taken anyway (flow log; `07-meet-shield-hold.png`, `08-meet-attack.png`, where the dome is a sparse green speckle at Zip's
feet). All three critics ranked it: "If the loss is scripted, don't hand me the button."

**Why it matters:** the first time the game asks for the player's input under pressure, the input is shown not to
matter. That teaches the player the game's choices are decoration, minutes before the ring asks them to believe the
opposite.

**Fix:** the v14 script's beat (the shield holds, and Mira chooses to go). Mechanically: the cast must visibly stop
something (the beam bends round the dome), and the loss must come from Mira's choice, not from the failure of the
player's action.

**Rebuild of the beat. Size M.** Depends on task S being redone (lost on 30 Nov).

### 6. Nothing can be lost, and the reward system pays for mistakes. Wrong costs nothing anywhere.

**Evidence:**
- Zip says "Wrong is free here. The skiff doesn't even charge for hovering." (`first-words-story.ts:104`;
  `20-skiff-predict.png`).
- A stop's rank counts each misfire found as a point, up to 3 (`first-words-loud.ts:40`, `weights.misfire: 1,
  misfireCap: 3`). SSS needs three. Goal stars ask for misfires ("Find 2 misfires at the Gate").
- The relay's star asks you to call the Warden's channel.
- The flights cannot fail. There is no fall, no health and no clock. The only "cost" in the game is a missing star.

**Why it matters (opinion):** a free lab is right *inside the ring*. That is where you experiment, and the misfire cards
make it fun. But with no cost anywhere, every choice is weightless. The critics' complaint is not "too hard" or "too
easy". It is "never in doubt".

**Fix (pick one):**
- **The Warden listens.** Away from the safe lab, near his drones, a misfire is noise that brings his attention: a drone
  turns your way, a planted word appears in your tray.
- **Context room as the stop's resource**, spent by each cast.
- **Position as the cost** (finding 3's wrong landing).

Keep misfires as discoveries in the ring. Stop paying rank for them outside it.

**Rebuild (design). Size M.** Depends on findings 2 and 3.

### 7. Controls: the action button wanders, the ring ignores the keyboard, no gamepad, no pointer lock, and the jog is the only way to move

**Evidence:**
- **The context button follows the world.** `.context-act{left:0;top:0;right:auto…}` is placed by the overlay
  (`style.css:310`). It sits at the upper left beside the stick in `04-meet-first-word.png`, right of Zip in `15`, and
  over the sign in `09`. On a 844x390 phone the right thumb has to hunt for the game's only button.
- **The ring has no keyboard input.** `engine-holo.ts` (the ring every stop uses), `island.ts`, `relay.ts` and
  `loom.ts` register no key handlers. Only the lab's `kit/word-ring.ts` has 1–9, Backspace and Enter. Keyboard players
  move to the mouse at every stop.
- **No gamepad support, and no pointer lock.** `main.ts` never calls `getGamepads` or `requestPointerLock`, so mouse
  look is click and drag.
- **Locomotion is a 3.15 m/s jog** on a walk mask, with Shift to walk slower (`main.ts:671`). There is no jump, climb or
  glide.

**Why it matters:** the bar is BotW on a PC and a phone. Both expect a fixed right-thumb action cluster (opinion: Genshin Impact's
mobile layout, with fixed action buttons under the right thumb, is what this audience knows), a gamepad on PC, and
traversal as play.

**Fix:**
- **S:** on touch, keep the label on the thing but put the tap target in a fixed right-thumb spot; add 1–9, Backspace and
  E to the ring; add the Gamepad API (stick, A for act, LB/RB for the ring); offer pointer lock.
- **L:** a jump and a short swarm-glide for Zip, if the isles get height to use it.

**Polish (S–M) for input; rebuild (L) for traversal.** Depends on the level design for traversal.

### 8. The camera after K5: much better, with a few bad moments left and Zip small in frame

**Evidence (`review/B/framing.log`, this build, 844x390 touch, software GL):**
- **Town walk:**
  - swing mean 4.27 deg/s, p95 18.1, max 49.3; flips 0;
  - lost from view 2.5 s; stuck 0.75 s; lens median 5.63 m, minimum 0.32 m;
  - Zip's median share of the frame is 1.8%.

  K5's final on the same probe: mean 2.97, p95 9.3, max 27.4. Not investigated; it may be route noise or W's props.
- **Isle walk:** swing 1.3 deg/s, nothing close.
- **A close frame near a wall:** the lens pitches down onto the top of Zip's head at 1.45 m and fills the screen with
  floor (`framing/08-town-town-59-close1.45.png`).
- **Lamp posts and trunks split the frame** in the outlook shots (`06-meet-lantern.png`, `15-skiff-engine-and-word.png`,
  `24-skiff-stars.png`).
- **The rise/sink aim** still offers the decoy from the court in the two frames I have. In `13-skiff-tap-prompt.png`
  and `framing/18-goalturn-goalturn-turn-1.png`, "Absorb 'sink'" is on the button while "rise" floats left. K5
  measured 9–12 of 12 right on its own aim test, so this may depend on where Zip stands (not re-measured).

**Why it matters:** the critics ranked the camera second. K5 removed the swing. What remains is the frame composition:
small hero, poles in the middle, steep top-down near walls. A 22-year-old notices that in seconds.

**Fix:**
- clamp pitch near walls (raise the lens instead of tilting down);
- add slender props to a lens-side fade list (K4 did people);
- frame Zip 1.3–1.5x larger in the explore view;
- let the absorb pick prefer the word Zip walks toward.

Measure with the same framing segments.

**Polish. Size M.** Depends on nothing. RTX hands needed for feel.

### 9. Stars, ranks and combos are mostly silent on a phone, and the banners are confusing

**Evidence:**
- In the flow test at 844x390, all three rank callouts never show (FAIL lines 130, 282, 323: `"call": null`), and
  neither does the SIDE QUEST combo (line 153). The rank only appears as a suffix in the banner title ("The skiff is
  awake! · Rank S").
- The Chime banner reads "Rank S" with 1 of 3 stars on it (`61-chime-chime-stars.png`). The rank counts the whole stop,
  but the banner shows the last machine.
- The previous stop's rank line plays mid-flight (`25/26`).

**Why it matters:** "progress is loud" is an owner pillar. On phones it is a footnote.

**Fix:** reserve the callout band (pause the ring toast and the goal bubble while it plays); show the stop's stars and
not the machine's on the rank banner; queue rank lines to the landing.

**Polish. Size S–M.**

### 10. Pacing: the first 20 minutes run on one loop, repeated

**Evidence:** game seconds from the flow bot. The bot answers right first time and reads nothing, so this is the floor.

| Beat | Bot seconds |
| --- | --- |
| Morning to the end of Mira's game | 66 |
| Attack | 15 |
| Spark | about 5 |
| Sayings and skiff set-up | about 25 |
| Skiff ring | 89 |
| Blossom flight | 16 |
| Blossom Isle (Gate and relay) | 82 |
| Walk to the skiff | 18 |
| Hop | 16 |
| Walk to the loom | 36 |
| Loom (console, then ring, then knot) | 102 |
| Walk to the skiff | 40 |
| Hop | 17 |
| Walk to the tower | 26 |
| Chime (lock, bard, knot) | 229 |
| Ending | 52 |

Total about 14.5 min of bot time. Modelled reading adds 2 min of blocking text, and about 1,700 words go past in
passing.

A human is not measured. My estimate (opinion): 25–40 min, so the "first 20 minutes" ends somewhere in the Loom.

The cadence for every stop is identical: land, walk 20–40 s along a way thread, open a machine, solve two or three rings
without moving, read a stars banner, board. Chime is the longest stretch (229 s bot, about 6–8 min human) and has no walk
or flight in it.

**Why it matters:** variety of *kind* is what pulls a player across a 30-minute demo. Here only the concept changes. The
critic put it down after two islands "because I had seen the pattern".

**Fix:**
- break each stop into a world beat (traverse and say: finding 2), a machine beat, and a chase or flight with stakes
  (finding 3);
- spread Chime's three machines across the isle: the lock in the vault, the bard in the square, the great bell at the
  top;
- put one awe set-piece (Vision 2.1 plan item 8) at each stop's end instead of the stars banner.

**Rebuild of the stop structure. Size L.** Depends on findings 1–3.

### 11. The difficulty curve is flat, then dips at the finale

**Evidence:** rungs climb from Mira's sentence (21 winning rings) to the Loom ring (9 of 2419) and the skiff knot
(1 of 65). Then the Chime lock gives 2 winning rings, the bard gives 1 ring whose only decision is the dial (43% per
cast), and the knot is won by its obvious try set cold. Every machine has a hint after 2 casts. See finding 1 and
`review/B/laddercheck.txt`.

**Fix:** order the stop's machines by search size, and make the last knot the largest real search (pieces, warmth and
context at once, two plausible pinned-word removals). Add a laddercheck line printing each machine's winning share and
fail it if a stop's last machine is not its hardest.

**Polish (data). Size S–M.** Depends on finding 1.

### 12. Tool drift hides gameplay regressions

**Evidence:**
- `speedrun.mjs` stops at the skiff on this build (`reading.txt`), so the per-beat floor times and reading per beat
  are not produced.
- `flightprobe.mjs` cannot start the loom or chime flights (`review/B/fly.log`).
- The `framing.mjs` goalturn "gained" metric logs `null` for 4 of 8 turns, and they count as "lost ground"
  (`framing.mjs:500`), so it is not trustworthy.
- The flow test is 355 passed, 6 failed on main. The failures are the first word behind Zip's head, the idle nag, three
  missing rank callouts and a missing combo.

**Why it matters:** the critics' main complaints (choices, flights, text) are exactly what these probes measure. If they
are broken, the next pass cannot show before and after.

**Fix:** repair the speedrun's skiff step and the flight probe's hop start; treat `null` in goalturn as "not measured".
**Polish. Size S.**

---

## Quick wins (each under 2 hours)

1. Remove the "SUNWARD CONSERVATORY" brand plate and the pause heading, or swap in the place name shown once
   (`main.ts:142-145`).
2. One verb: "Absorb" everywhere, or "Catch" everywhere (`first-words-story.ts:150`, `echo.ts:163`).
3. Hide the goal-star bubble during flights, rings and stars banners. Show it once on arrival, then only in the pause
   menu.
4. Clear ring toasts when the ring closes (`61-chime-chime-stars.png`).
5. Queue rank lines and stale thoughts to the next landing, not into a flight (`25/26`).
6. Keys in the ring: 1–9 load, Backspace unloads, E or Enter casts (copy `kit/word-ring.ts:158-164` into
   `engine-holo.ts`).
7. Cut the explaining lines `gate-engine` (`first-words-story.ts:139`) and "Called where it would go…".
8. Change the hints from naming the fix to pointing at evidence, e.g. "Count the signs by the mooring", not "Put
   'toward' last" (`first-words-echo.ts:82-86`, `stop3-chime.ts:176-237`, `stop2-loom.ts:189-262`).
9. Run laddercheck rules 2 and 3 on knots, so the Chime knot's obvious-try win shows as a failure.

## Not verified / needs the RTX, a phone or human hands

- **Feel:** stick response, jog speed, the lazy follow's 0.3 rad/s ease, flight handling, gate sizes at speed. Needs
  Desmic's hands on the RTX and a phone (F15, S24).
- **Human time per beat** (my 25–40 min is an estimate), and whether humans read the 21 flight lines or ignore them.
- The **town swing regression** (4.27 vs 2.97 deg/s mean): software GL, one route; re-run on the RTX with `VL_GPU=1`
  before acting on it.
- The **loom and chime flights' choice-on-screen share** on this build (the probe failed). I used the flow clock for
  their length only.
- **Keyboard at 1280x720:** I did not play it; the missing ring keys are from the code.
- **Sound and music** as feedback for casts and misfires: not heard.

## Questions for Desmic

1. May a wrong choice cost something real outside the ring lab, such as a wrong landing you fly back from, or the
   Warden's attention, or should failure stay entirely free?
2. Should the isle puzzles move out of the modal ring into the world (say it at the place, and what it makes stays and
   can be used), even if each stop then takes days to rebuild rather than hours to tune?
3. Do you want a jump and glide for Zip on foot? It changes the level design of every isle.
