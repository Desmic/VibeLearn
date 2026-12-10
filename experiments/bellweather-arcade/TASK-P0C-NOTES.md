# Task P0-C notes (worker, 10 Dec 2026)

Brief: /tmp/claude-0/briefs/task-P0C.md. Branch p0c. Scratch /tmp/claude-0/P0C. Lock /tmp/claude-0/game.lock.2.

## Done (one commit per part)
1. Title chats: chat 0 evilmaxxing / ninety-nine on helpful; cut hype, players, poetry chats; hallucination punchline.
2. First minute: sim line is a question; "Am I... a language model?" moved from the Full Peal to after the moon
   (opening MIRA_ZIP_REACT -> thought moon-self); cut tutorial, npc2, idle1/idle2 and the NPC pause line.
3. Warden lines from review D's table; cast style re-directed; island.ts/relay.ts whispers moved into story data.
4. Zip filler cut (ledger kept); Sups lines -> tutorial clue; Very X down to two.
5. Ending thought: "If I tell them he's here, they'll look in here. At me."
6. Ranks Stochastic Parrot -> AGI (announced twice); three-calls combo LOW PERPLEXITY!.
7. forgot / pinned card backs and the Loom's two realEngines lines (review C 4).
8. Catch everywhere; brand span empty in story, real place on pause; brand plate on title and pause only.
9. Landscape callout room (loud.ts + guide.makeRoom + style.css): ribbon lower right, goal line/toasts/labels hide and
   thoughts hold while a callout plays.
10. No cone hat in townsfolk pool; chatting pair 1.02 m apart; floating words (echo.ts) without backing/frame.

## Measurements
- flow 844x390 --reading, baseline (main, /tmp/claude-0/ev/flow-844): 355 passed, 6 failed.
  First run after parts 1-10: 357 passed, 4 failed, 1 warn (outlook rank and SIDE QUEST still dropped; chime
  lantern-reply check and a views spot needed updating).
  Final (5e0a822, /tmp/claude-0/P0C/flow-844): 360 passed, 1 failed (the first floating word beside Zip's head, a
  baseline failure untouched here); all four callouts show (outlook S Frontier in the right column, Blossom SSS, Loom
  B and Chime S in the left column, SIDE QUEST over Zip).
- flow default 393x760, baseline 361 passed 0 failed; final (/tmp/claude-0/P0C/flow-default) 361 passed, 0 failed.
- tsc clean; kittest 0; laddercheck 0; storycheck 0 errors 0 warnings; kitcheck only the known tool-listing failure.
- voice-lines (scratch): 137 -> 140 lines; Warden 11 -> 14 listed, 0 with a clip (all wait for re-voicing).
- townsfolk hats (seeds of the town's 8 spots): before 6 cone, 1 wide, 1 none; after 3 beret, 3 wide, 2 none.

## Next
- nothing in the brief; see the report's Proposed changes.
