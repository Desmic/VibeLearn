Model: Claude Opus 5.6 (claude-opus-5-6)

# Task LN1 notes: the play before the Warden reads cleanly
Brief docs/briefs/task-LN1.md. Scratch _scratch_review/ln1/. No git changes.

## Setup
- `bash tools/probes/ln1-build.sh <label> [base]`; probe `tools/probes/ln1-play.mjs` (filmed; rows.json; "gpu@4" as a word times the GPU). Before = b0 (b-3f80db210dec), `quality/ln1/b0-1920`, `b0-844`, sheets `sheet-b0-*`.
- Order: own rows, then CR2-02, 01, 03, 04 (docs/reviews/CODE-REVIEW-CR2-20261222.md; the supervisor's message).
## Seen before (b0, 1920)
- Lanterns white squares; "twelve lanterns" makes ONE; kite edge-on half the time, "bigger" (11 m) leaves the picture, its bows hang over him; boat drifts with each gust; all things pile up before the gate; dragon reads "nogard".
- film=0 stands the camera further back, with the arch's post in the right third: not what a player sees after the film (use --film skip).
## Done in the code (22 Dec)
- src/city/play-place.ts (new), src/dream/lamplight.ts (new), play.ts, dream.ts, first-words-play.ts, first-words-dream-words.ts, kit/letter-creature.ts (halo glow).
## l2 (b-4e80324374bb), 1920, film skipped: seen (`quality/ln1/sheet-l2-1920-a..f`)
- Lanterns are lanterns (amber body, dark posts, red roof), twelve stand apart before him. Kite whole in the shot, face on. Star has points. Dragon reads left to right. Page caught by what flies in ~7 s.
- Still wrong, mended in l3: bigger kite half behind the tree; boat's mast cut (a lifting floater rises 1.4 m); the star lifted a lantern onto his chest; an old man's back before the lens in the first shot; the warm orb = a picture gathered into his chest (gather-pieces glint and flight).
- P02 rectangle = `BannerCloth` of the old promenade (painted-promenade.ts, 8.2,-6.7), hidden from way-dress.ts `hideLooseBanners`, called in court-place.ts.
- CR2-01..04 mended in play.ts (viewYaw in main.ts); probe `tools/probes/ln1-cr2.mjs --what words|two`.

## PAUSED 22 Dec about 18:00 for a Windows restart (supervisor). `npx tsc --noEmit`: clean, exit 0. No half-made edit.
**Build of the tree as it stands: `l3`** (`_scratch_review/ln1/game-l3/out`), built, NEVER RUN. `l2` is the last build seen in the game.

Written, and seen in l2 at 1920x1080 only: lamplight and lantern (dream/lamplight.ts, dream-words), number words, placing in the picture
(city/play-place.ts), kite faces the player, "bigger" fitted, page chased and taken by what flies, one "say anything", fan held back.

Written in l3, tsc clean, NOT YET SEEN in the game:
- play-place.ts: what the canopy hides counts against a place. play.ts: `settleAt` (a lifted light thing, or left standing); `detail.from` (side of
  the first shot, chosen clear of people); `pieces.gather.tick` wrapped (no light into his chest before the first making is over).
- way-dress.ts `hideLooseBanners`, called once in court-place.ts (NOT a file of the brief: say so in the report).
- CR2-01 (`front` handed to `land`), CR2-02 (`heldShut`: asked once the shell has gone), CR2-03 (`viewYaw` in main.ts), CR2-04 (glide in `made()`).
  All four are confirmed by reading the code only; none shown in the game yet, before or after.
- Also outside the brief's list: kit/letter-creature.ts (one line, halo glow .95 -> .5).

Numbers so far: NO valid cost of twelve lanterns (the l2 reading was 0 ms GPU: the probe's timer was wrong; rewritten in ln1-play.mjs, `gpu@4`
now draws the same picture with and without the made things, untried). NO CR2-03 numbers. The l2 page: loose at 64.2 s, dragon said 69.2, caught 71.3.
Until 17:52 thirteen stuck installer processes took about half the processor: frame times before that are pessimistic; take before AND after
after the restart.

Exact next step: re-queue these (all were waiting, none ran), look runs with VL_LOOK=1:
1. `VL_LOOK=1 node tools/probes/ln1-play.mjs --film skip --root <l3> --out quality/ln1/l3-1920 --size 1920x1080 --pick ".44:.885,.415:.993,.805:.5" --words "kite@2.4,pick .47:.97;.83:.89;.528:.43@0,?@4,bigger@5,lantern@4,twelve lanterns@5,boat@6,bird@4,star@4,sun@4,bridge@4,*cloud@7,bird@7"`, and at 844x390 (l3-844). The picks name the RED WEDGE (P02), still unidentified; then hide it.
2. `VL_LOOK=1 node tools/probes/ln1-cr2.mjs --what words` on l3 and b0; `--what two --gap 1.5` and `--gap 3.5` on both.
3. Before pictures with the film skipped on b0 (same command as 1).
4. TIMING runs (no VL_LOOK), b0 and l3: `--words "lantern@2,gpu@4,many@6,gpu@4"` (b0 makes one lantern for "twelve", so use "many" on both and count
   them) and `ln1-cr2.mjs --what cost`.
5. One run with the whole film (`--film 1`), then defect ids and the report.

## After the restart (22 Dec, evening)

- l3 looked at, both sizes (`quality/ln1/sheet-l3-1920-a..f.jpg`, `sheet-l3-844-a..f.jpg`): kite whole in the first shot and in the player's view; "bigger" whole and clear of the tree; boat whole; twelve lanterns; page taken by a cloud, dragon-less.
- P02 red wedge named: the old court floor's red brush path, drawn in the shader of its slabs (`facade.ts` `dressStone`), slab tints d0bb98 and cfb998 left over after the light path and `redLayer`. Not drawn any more: `hideRedPath` in `way-dress.ts`, called on my line in `court-place.ts`. Build l4.
- CR2-04, l3, second making 1.99 s after the first: largest lens step near it .219 m and 2.7 degrees in a frame, no cut (`quality/ln1/l3-two-1.5`).
- CR2-01/02: the first probe proved nothing (no streamer in front of the lens; he had not read the page so had no words). Probe mended, runs `l4-cr2-words2`, `b0-cr2-words2`.
- Open, not mine: a warm light about 1 m wide beside his legs after the first making is gather-pieces' glint (`src/kit/gather-pieces.ts:171`).

### 20:35, 22 Dec: state by defect
Builds: l3, l4 (red path gone), l5 (moon's seas, lift margin), l6 (bad: lens backed into a townswoman), l7 (never backs past a person), l8 = the tree (first thing hung .55 m lower). h2 = b0 with only LN1's files.
| id | state | evidence (quality/ln1/) |
|---|---|---|
| AV4-P04 | mended | before `sheet-b0-844-skip-c.jpg`, `sheet-b0-1920-c.jpg`; after `sheet-l4-1920b-c/d/f.jpg`, `sheet-l3-844-c.jpg`, moon `sheet-l5-844-c.jpg` |
| AV4-P03 | kite mended at both sizes; a star's tips cut on 844 in l7, l8 to be seen | `sheet-l7-844k.jpg`, `sheet-l7-844s.jpg`, `sheet-l4-1920b-a.jpg` |
| AV4-P08 | mended (nothing over his chest in the shot); one warm light by his legs afterwards is gather-pieces' glint, not mine | same |
| AV4-P07 | mended; the mark over a thing that cannot is small and faint | `sheet-l3-1920-f.jpg`, `sheet-l3-844-f.jpg`, `sheet-l4-1920b-f.jpg` |
| AV4-P01, P02 | mended | `sheet-b0-1920-skip-a.jpg` against `sheet-l4-1920b-a.jpg` |
| CR2-01 | fault shown (b0 streamer stays size 1), mended (0) | `b0-cr2-words2/`, `l4-cr2-words2/` fold.json |
| CR2-02 | fault shown (dark unsolved after the shell opens), mended (solved, light) | same runs |
| CR2-03 | snapshot .036-.041 ms a frame, yaw .00001; whole script time a frame unchanged (b0 10.9-11.7, h2 11.1-12.5) | `*-cost*` logs in _scratch_review/ln1 |
| CR2-04 | fault shown (1.87 m and 43 degrees in a frame at 1.8 s; 3.2 m and 88 degrees at 4.3 s), mended (.22 m, 2.7 degrees) | `b0-two-*`, `l3-two-*` lens.json |
Twelve lanterns, GPU ms a frame at 1920 High: b0 -.04 and +.48, l4 +.01 and +.03 (noise); draws +24 both.
l4 (the whole tree) spent 13.5-16.6 ms of script a frame against 11-12 for b0 and h2. A later b0 run read 15.8-19.1, so the runs vary by as much as this difference: cause NOT established.

### 23:55, 22 Dec: the first thing on a phone, l8 to l16 (l16 = the tree, b-5944c6795308)
- l8-l10 star, kite or boat left its own shot at 844 (thing rested 4-5 m from him; the lens stood wrong). l14, l15: whole, but the answer showed his back.
- Cause of the wrong side: hidden townspeople counted as standing in the way (d16, a debug build, printed the six choices). Only shown people count now.
- l16: on a wide, short screen the first thing rests within 2.6 m of him (or its radius + 1.3) and .55 m lower; the lens takes a side that holds both and his face. Kite, boat, star whole and his face in the answer: `sheet-l16-844k.jpg`, `sheet-l16-844b-s.jpg`, `sheet-l16-844s-s.jpg`; 1920 `sheet-l16-1920k-s.jpg`. AV4-P03 mended.
- play.ts:279 took RP1's wording: `...? …Near enough.` Not seen on screen.
- Second b0 script timing (20:38) read 15.8-19.1 ms with a slower snapshot too: that pair is noisy; h2 11.1-12.5 stands against the earlier b0 10.9-11.7 only.
- Whole film into play at 1920 (`sheet-l16-film.jpg`): HT1's hand-over holds, one say line, kite whole, moon has its seas. Lanterns, page and CR2 were not run again on l16 (last seen on l3, l4). Done; report handed back.

## Follow-up: GI1-D1, D2, D3 and TS3-D6 (23 Dec, 01:10)
Builds: f0 = the tree with play.ts, play-place.ts, quiet-signs.ts as committed in d3c8b96; f1 = D1-D3 mended; f2 = f1 + TS3-D6. Look runs only. Probes: `tools/probes/ln1-sight.mjs` (GI1's walk + a count, 5 a second, of made things nearer the lens than he is), `tools/probes/ln1-left.mjs` (TS3's `short` walk, then the dark).
| id | state | evidence (quality/ln1/) |
|---|---|---|
| GI1-D1 | cause: after the loss a flying thing hovers where it was made; at the door the lens stands there. Mended: `tickSight` in play.ts sends it on ahead of him. From the door on, samples over him / over 5 % of the picture / worst: 844 before 70 / 131 / 100 % of 140, after 1 / 7 / 7.9 % of 165; 1920 before 69 / 162 / 100 % of 249, after 0 / 33 / 7.7 % of 263 | `sheet-door-before-after-844.jpg`, `sheet-door-before-after-1920.jpg`, whole walks `sheet-f0-*-way.jpg`, `sheet-f1-*-way.jpg` |
| GI1-D2 | mended: a mark that would lie on a sign's writing stands beside it (`besideSigns`) | before `sheet-f0-844-way.jpg` s-47..49; after `sheet-f-mark.jpg` |
| GI1-D3 | mended: the lost word is told 5 s or more after an opening and when nobody speaks; dropped if he says something new first or after 9 s (then not told at all, as in f1-844) | `sheet-f0-*-way.jpg`, `sheet-f1-*-way.jpg` s-52..55 |
| TS3-D6 | mended: what stood in the shell when it opened never answers by itself; a word said there does. This takes back CR2-02's mend (things left were asked as the shell opened), which was one of the two causes; the other was the bell's own strike | `sheet-f2-left-844.jpg`, `sheet-f2-left-1920.jpg` |
First making, "bigger", twelve lanterns and a star looked at again on f1: `sheet-f1-844court.jpg`, `sheet-f1-1920court.jpg`.
Weak or not seen: the old bell keeps ringing by the dark without effect until he says a word; a very big flying thing and many at once not walked to the door; the way past the crossing not walked; D1-D3 not walked again on f2; no timing taken.
A first f1 walk at 844 never met "star" (the probe missed the bud), so its dark stayed shut: kept as `f1-844-nostar`, not used as evidence.

## 25 Dec 2026, supervisor: a loss to this file

At about 16:20 a second job was wrongly given the id LN1 and wrote its notes over this file. The text above is the committed one (commit bf1af82) and is whole. Lines added to this file after that commit and never committed are lost. The second job's notes are in TASK-SL1-NOTES.md.
