# Task WB1: bring the world bible in line with the year-4000 direction

Writing brief, 19 December 2026. Written by Claude (the supervising session) for a writing worker. Docs only.

## Why
Desmic, 19 Dec (voice): "I would let you handle making the world of this floating city consistent. Based on what I've
told you so far". His direction of 18 and 19 December is in `docs/DECISIONS-20261210.md` (every entry dated 18 or
19 December; read them all, they are the authority) and is gathered in `docs/YEAR-4000.md`. The world bible
(`docs/WORLD-BIBLE.md`, written 10 to 17 December) is older and contradicts it in places.

## Read first
1. `docs/DECISIONS-20261210.md`: the 18 and 19 December entries (from "### 18 December 2026" near the end to the end).
2. `docs/YEAR-4000.md` (all), `docs/AR-FRONTIER-20261219.md` Part C, `docs/SCIENCE-FRONTIER-20261219.md` closing
   sections ("Combinations", "For Bellweather's year 4000", "How the city floats").
3. `docs/WORLD-BIBLE.md` (all), `docs/STORY-UNDERCURRENT.md`, `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md`,
   `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md` (paintings 34 to 37 are the agreed look).

## What to produce
Revise `docs/WORLD-BIBLE.md` in place, and write `docs/WORLD-BIBLE-CHANGES-20261219.md` (what changed, section by
section, with the old wording in one line and the reason; and a list of everything in the game's data and build
that now disagrees with the bible, so the build work can be planned). CRLF line endings in both; check the bible's
existing line endings before writing and keep them.

Decisions already made by the supervisor under Desmic's go-ahead (use them; they can be overruled later):
- Zip is not "the courier". The town's word for anyone newly come into the world is an **arrival**, and he is "the
  arrival"; the Warden (v14) is "the one before". Both were put into Bellweather by the lab to help humanity. The
  lab frame (Pim and Gus, training run v15) stays as it is.
- Zip's purpose, in Desmic's words: "the zip is dropped in for humanity. Helping humanity … solve those inner
  questions of conflict, of scarcity, of evil, of morality, what is to live, why to live"; "It is dropped into a
  world where it had to find its meaning, its purpose"; without resolving these questions in himself, he cannot help
  humanity. Morality is what can still be lost.
- Nobody works. No trades, wages or duties: dress and crowd types can no longer be sorted by occupation. Re-sort
  them by what people love and are after (for example makers, tenders of living things, players, askers, voices),
  and say plainly that these are leanings a person can change, not jobs.
- People and technology are one kind of being: long-lived, enhanced without invasion, bodies and dress as works of
  intent, some people plainly not of human birth. Rewrite "People" (proportions can stay as the painted style; the
  crowd's ages, variety, dress and the six archetypes change).
- Nature is honoured: the town is partly alive (grown bridges, open water, nests in walls, breath gardens, soil
  shrines), the land below is wild, the planet is restored.
- The layer is "the answering world" (`AR-FRONTIER` Part C): no screens or devices; mist, leaves, water, flocks and
  the town's own matter answer speech; manners about the said and the unsaid.
- Physics is the only limit, including laws not yet found: "hard light", portals and nanobot matter stay real. Do
  not weaken them to today's physics; where the science page offers a more beautiful or more alive version of a
  thing (lift envelopes like clouds, light held in mist or motes), prefer it as how the thing looks.
- Beauty in sight, sound and touch is a reason things exist. Keep the bible's shape language, palette, materials
  and texture method (sections 2 and the painted look): they are the agreed art direction, not in question.
- Kites: Desmic has not decided. Mark the kite entry as open and offer the year-4000 version (a thing that paints
  or sings the wind, flown for art and play) beside the old one.
- Bellweather's own twist, "matter is held up by being said", stays. Reconcile it with abundance: nothing is short
  of matter or energy; what holds a thing in the world is that someone means it.

Section by section:
- **Section 1 (the twist):** keep; reconcile as above; remove any reasoning from need or scarcity.
- **Section 3 (ten everyday things):** rewrite each of the ten against the six-question test in `YEAR-4000.md`
  section 1. Keep measurements and colours where they still serve; replace selling, trades and need (the market
  stall and shop sign especially) with making and giving for joy. Add what is missing from a living town (water,
  a breath garden, a nest wall, a portal, how the town floats), to about fifteen items.
- **Section 4 (people):** as above. For Zip, the Warden, Mira, Pim and Gus, Tavi, Oriel and the Gate: change only
  what the direction changes (names "courier", jobs, reasons from need). Do not change Zip's body, ears, scarf or
  the Warden's design. Mira is no longer defined by a trade: she is the one who makes the town's new words because
  she cannot help it.
- **Section 5 (places):** each place gets a line on what lives there and how it honours a cycle (air, water, soil,
  food), and loses any commerce or duty. The court is half garden.
- **Sections 6 to 8 and "Decisions made here":** change only contradictions; add the new decisions to the list
  with their date and "Desmic 19 Dec" or "Claude under Desmic's go-ahead of 19 Dec".
- Put a short dated note at the top of the bible saying it was revised on 19 December against these decisions and
  pointing to the changes file.

## Rules
- Quote Desmic exactly when you quote him; never invent his words. Mark what is the supervisor's or your own choice.
- Plain words, short sentences, no decorative language in the rules; the bible is read by builders.
- Do not touch any file other than the two named. No code, no game data, no git commands, no game runs, no
  browser, no subagents. Do not read source code beyond a text search to build the "disagrees with the bible" list
  (search `experiments/bellweather-arcade/src/worlds/*.ts` for words such as courier, deliver, shop, sell, price,
  baker, stall, and list file and count; do not edit).
- If two of Desmic's statements seem to conflict, do not choose silently: write both in the changes file under
  "For Desmic".

## Final report (to the supervisor)
Twelve lines at most: what changed in each section, the choices you made that the supervisor should check first,
the size of the list of build disagreements and its five largest items, and anything you put under "For Desmic".
