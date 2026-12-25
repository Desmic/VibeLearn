# Task ZT1, "four takes on Zip": notes

Worker: Opus 5.6 (`claude-opus-5-6`). 25 Dec 2026. Nothing in the checkout's `src` was changed; the takes live only in the build copy.

**Done.** Three look runs, all ended clean. Run 1 (values too alike, see below), run 2 (build b-f6bc8da99e1f: delight, and rest at talk and play distance), run 3 (build b-6d8f6a40c989: rest close, the Warden, the film). The rest and delight values are the same in runs 2 and 3.
**Next.** Desmic picks one. Then the last section but one says what to build.

## Where things are

- Pictures: `quality/zt1/` (sheets, `best-*.jpg` at full size, the film).
- Probe: `tools/probes/zt1-takes.mjs` (needs the build copy: the game itself has no `take`).
- Copy: `_scratch_review/zt1/game-a`, source is commit `2b3619a`. Its `node_modules` and `public` are links into the repo: never delete or move that folder.
- `_scratch_review/zt1/`: `takes.ts` (the values), `patch.py` (what it changes in the copy's `src/zip/zip-v3.ts`), `build.sh`, `run.sh <n> [rest,delight,warden,film]`, `sheet.py`, `film.py`.

## How the pictures were made

Real Chrome on the RTX 3060, High, muted, landscape. The game is held still and only his face, head and stance change, so each row is one instant. Hints and buttons are hidden. The 844x390 pictures are the same High game in a smaller window, not a phone's tier.
"Answering the Warden" shows his mouth between words. While he speaks, the speech mouth covers about 60 per cent of any take's mouth, and all five look nearly alike there (seen in run 1).

## The values

Shapes are 0 to 1. Head: first number chin up, third tilts toward his left (radians). Pose: radians added to a bone while he stands and no clip plays. Whatever is not named stays today's. `hush`, the rest while his voice is gone, is today's blank rest in all four, so no smile can leak into the loss.

```ts
const HUSH: ZipExpression = { face: {} };
export const ZIP_TAKES: Record<string, ZipTake> = {
  t1: { name: 'Quiet Mischief', hush: HUSH,
    rest: { face: { smileR: .75, smileL: .3, squint: .45, browUpR: .75 }, head: [0, 0, -.16], chest: [0, 0, 0], blinkEvery: [4, 8] },
    say: {
      delight: { face: { smileR: 1, smileL: .5, open: .12, squint: .8, browUpR: .7 }, head: [.05, 0, -.18], chest: [.03, 0, 0], eyes: null, kick: .6 },
      joke: { face: { smileR: 1, smileL: .2, browUpR: 1, squint: .4 }, head: [.02, 0, -.2], eyes: [.45, .1] },
      dread: { face: { browSad: .8, browUp: .2, wide: .5, open: .1, frown: .5 }, head: [-.04, 0, -.05], chest: [-.03, 0, 0], eyes: null, still: 1.2, blinkEvery: [7, 11], ownMouth: true },
      call: { face: { browSad: 1, wide: .2, open: .35, frown: 1 }, head: [.02, 0, 0], chest: [.05, 0, 0], eyes: null, still: 1, blinkEvery: [7, 11], ownMouth: true },
    },
    pose: { UpperArmL: [.04, 0, .06], UpperArmR: [.04, 0, -.06] } },
  t2: { name: 'First Morning', hush: HUSH,
    rest: { face: { browUp: 1, wide: 1, open: .3, pucker: .1 }, head: [.16, 0, .05], chest: [-.04, 0, 0], blinkEvery: [2, 4] },
    say: {
      delight: { face: { smile: .35, open: 1, browUp: 1, wide: 1 }, head: [.2, 0, .04], chest: [.06, 0, 0], eyes: null, kick: 1 },
      joke: { face: { browUp: 1, browSad: .4, wide: .8, open: .15, smile: .1 }, head: [.1, 0, .2], eyes: null },
      dread: { face: { browSad: .7, browUp: .8, wide: 1, open: .4, frown: .4 }, head: [.02, 0, .06], chest: [-.06, 0, 0], eyes: null, still: 1.2, blinkEvery: [7, 11], ownMouth: true },
      call: { face: { browSad: 1, browUp: .7, wide: 1, open: .7, frown: 1 }, head: [.1, 0, .04], chest: [.05, 0, 0], eyes: null, still: 1, blinkEvery: [7, 11], ownMouth: true },
    },
    pose: { LowerArmL: [.5, 0, 0], LowerArmR: [.65, 0, 0], Spine: [-.05, 0, 0] } },
  t3: { name: 'Straight Face', hush: HUSH,
    rest: { face: { blink: .32, press: .4, browUpL: .8, browAngry: .1 }, head: [0, 0, 0], chest: [0, 0, 0], blinkEvery: [4, 9] },
    say: {
      delight: { face: { press: .5, smileR: .35, smileL: .2, browUpL: .9, blink: .25 }, head: [0, 0, 0], eyes: null, kick: 1 },
      joke: { face: { blink: .24, browUpL: 1, press: .4 }, head: [.05, 0, 0], eyes: [0, .1] },
      dread: { face: { browSad: .45, press: .2, frown: .35, wide: .3 }, head: [0, 0, 0], eyes: null, still: 1.2, blinkEvery: [7, 11], ownMouth: true },
      call: { face: { browSad: .45, wide: .2, open: .08, press: .3, frown: .7 }, head: [0, 0, 0], eyes: null, still: 1, blinkEvery: [7, 11], ownMouth: true },
    },
    pose: { UpperArmL: [.08, 0, .14], UpperArmR: [.08, 0, -.14], LowerArmL: [-.2, 0, 0], LowerArmR: [-.2, 0, 0] } },
  t4: { name: 'Bright Daring', hush: HUSH,
    rest: { face: { smile: .85, open: .22, browAngry: .5, squint: .25 }, head: [.13, 0, .03], chest: [.09, 0, 0], blinkEvery: [3, 6] },
    say: {
      delight: { face: { smile: 1, open: .55, browAngry: .6, squint: .5 }, head: [.2, 0, .03], chest: [.12, 0, 0], eyes: null, kick: 1 },
      joke: { face: { smile: .9, open: .2, browAngry: .65, squint: .3 }, head: [.13, 0, .04], chest: [.1, 0, 0], eyes: null },
      dread: { face: { browAngry: .8, open: .15, frown: .6, wide: .3 }, head: [-.05, 0, 0], chest: [.08, 0, 0], eyes: null, still: 1.2, blinkEvery: [7, 11], ownMouth: true },
      call: { face: { browAngry: .9, open: .7, frown: 1, wide: .5 }, head: [.02, 0, 0], chest: [.1, 0, 0], eyes: null, still: 1, blinkEvery: [7, 11], ownMouth: true },
    },
    pose: { UpperArmL: [-.05, 0, -.18], UpperArmR: [-.05, 0, .18], LowerArmL: [.25, 0, 0], LowerArmR: [.25, 0, 0] } },
};
```

Brighter eyes: the iris colour in the eye picture lifted 1.7 times while the game runs; pupils, whites and the dark rim stay.

### What was changed after the first look

At close size take 1 and take 2 at rest looked like each other and like today's; delight in 2 and 4 looked like today's; the reach in 1 and 3 looked alike. So: 1's half smile nearly doubled, one brow higher, more tilt; 2's brows and lids fully up, mouth a little open; 3's mouth pressed harder and one brow higher, and in the reach the mouth nearly shut; 4's grin wider and brows lower. In the joke, 1 and 3 got eyes of their own, because looking down with narrowed lids read as shut.

## What the rig could not do

- No cheek, nose or lip-corner shapes of their own: a smile lifts the mouth corners and a little cheek, so a big half smile looks drawn on rather than pushed up from the cheek.
- The two eyes cannot be narrowed separately with `squint` (it is one shape for both); `blinkL` and `blinkR` can be, but lower only the upper lid.
- No shoulder bones were moved. Carriage is chest, spine and arms only, so the difference in bearing is small from behind.
- The eyes get brighter only through the picture. A lasting change is a new export (`authoring/characters/zip-v5/build_zip_v5.py`, iris about lines 155 to 168).

## What building the chosen take would touch

- `src/zip/zip-expressions.ts`: `neutral` and the named faces (delight, joke, dread, call). `src/zip/zip-v5.ts` 36 to 44: v5's own.
- `src/zip/zip-v3.ts`, `applyFeeling`: a second rest while `muted`. Without it a smiling rest shows through after the loss wherever `express(null)` is called.
- `src/zip/zip-v4.ts` 20 and 21: his stance.
- `src/worlds/zip-v3-feelings.ts`: joy wears `delight`; check the others still read against the new rest.
- `src/run/warden.ts` 202, 221, 223, 242, `src/run/warden-leaves.ts` 49, `src/run/return.ts`, `src/first-run.ts` 333: where scenes set or clear his face.
- **Last caller wins** (`TASK-ZP1-NOTES.md`): nothing decides between two callers of his face or look. A new rest is seen only when every caller lets go, so each of those places has to end with `express(null)`.
- **Idle turns nothing starts:** `src/city/idle-morning.ts` 47. His small idle actions exist and are never called, so any take stands still between breaths until they are wired.
- The speech mouth: a take's smile while he talks needs its share raised in `zip-v3.ts` (the line with `lipK * ... .6`).

## Faults seen (new ids, not entered in `qa/`)

- `ZT1-D1`: with a smile and the mouth a little open, the ends of the upper teeth show as two small points, like fangs. Clearest in take 4 at rest and answering the Warden, take 1's delight, and today's delight. The mouth's `open` and `smile` together; build b-f6bc8da99e1f.
- `ZT1-D2`: with the chin up (take 4) a pale flat piece shows behind his left ear, under the hair. `quality/zt1/close-rest.jpg`, fifth picture.
- `ZT1-D3`: while he speaks, the speech mouth hides whatever his face was doing (not new code; it matters for any take). Run 1's joke pictures, `_scratch_review/zt1/shots-1`.

## Job 3 (25 Dec, 17:00 on; claude-opus-5-6): what any take needs, the takes as data, his bearing

- `src/worlds/zip-takes.ts` (new): the takes, the level's choice in one line (`ZIP_TAKE`), what all takes share (`ZIP_HUSH`: his rest while his voice is gone), how he looks while he speaks (`speak`), his stance, and the small idle acts (`ZIP_IDLES`). `take=0..4` in the address picks another.
- `zip-v3.ts` wears it; `zip-v5.ts` picks it; `zip-notices.ts` starts the idles (its own rule for who has him holds, so never in a scene); `first-run.ts` asks for `firstMade`.
- Teeth: the upper row is one flat band; `easeTeeth` draws its lower edge up toward the ends when the file is loaded.
- Head's painted edge: `ZIP_FACE_TURN` (.06 .. .20 is the game's; 0 .. .5 his).
- Lids: `kit/cell-skin.ts` lays the cells on a lid where it now is, not where it was modelled.
- The idles (about 6 s) are not IM1's idle morning (Desmic's minute, `idle-morning.ts`), which is left as it is.
- Look runs: `tools/probes/zt1-build.mjs`; run 1 seen; run 2 `stance,edge,lids,talk,hush`.
- Run 2 (17:50): the split is the sun's painted edge (`src/painted.ts`): gone with the sun off, still there with the cast shadows off. First mend (0 .. .5) too weak: it only moved the line. Second: 0 .. .8 and little of the poster-flat light (`ZIP_FACE_TURN`), and his own hair and nose throw no shade on his face (`standInLight(ZipHead, own .4)`). UNPROVEN until run 3 shows it.
- Run 2: lids carry cells but still read as peach discs; made as strong as the skin round them (run 3). Stance of take 1 seen from behind at both sizes, from the front at 1920.
- Run 3 (18:32, build b-2e190bdfa255): the split is gone (`quality/zt1/split-and-lids.jpg`, same frozen moment, old light and new). Two mends went in together (wider edge; no shade on his face from his own hair and nose); how much each does was not measured. Lids scaled when shut, 1920 and 844; V1-31 set to mended. D1 and D3 mended; D2 open.
- ZT1-D4 (25 Dec, build b-2e190bdfa255, `quality/zt1/take1-four-moments.jpg`, open): in the silent call the lower teeth show as a pale bar cut square at the ends.
- Run 4 (18:39): meant for V6-20; he was still on the court, not at the seal, so it proves nothing. The probe now opens `run=warden&pf3=seal` and waits for the scene to end.
- After the landing, in the COPY ONLY until run 5 is seen (`_scratch_review/zt1/zt5.py <game folder>` puts it in): lower teeth 3.6 mm down and arched (D4); a lid is treated as a lid only once it has come down, and its scales are less strong (freckles, brown lids); take 1 looks at a thing with more of his chest (.6 of the way, was .3) and head tip (-.16, was -.1).
- Part A and B landed in 1f35c75.
- Run 5 (19:14 to 19:21, build b-89da332d8318). V6-20 seen again in its place (`run=warden&pf3=seal`, he stands at 2.5, -38): a dark patch with a hard rim on BOTH temples. My light changes do not touch it. By the code: while his voice is gone his colour comes home by distance from the ring as the words come back (`back` = share of words, src/zip/zip-body.ts), and at the seal it stops half way over his head. Mend in cell-skin.ts: his face takes its colour back whole.
- Run 5: open eyes clear of freckles; the turn to look shows from behind at 1920; takes 2, 3 and 4 loaded by address, one still each at 1920 (`quality/zt1/takes-2-3-4-by-address.jpg`).
- Correction to run 5's line on V6-20: run 6 (19:37, build b-7b5a137f5822), with the face taking its colour back whole, cleared ragged grey bits on nose and mouth but NOT the temple patch. The patch was the dark throat of a voice taken (`patThroat`, kit/living-patterns.ts): its band lay over jaw and temple. Taken off the face only.
- Run 7 (19:48, build b-927f55b3bcd5): patch gone, both sides at 1920, left at 844. ZT1-D4 mended: no lower teeth in the silent call, 1920 and 844 (run 6) and voiceless at 1920 (run 7). V6-20 set to mended. All in the checkout from 19:52 (zt5, zt6, zt7); not committed.
- Still open: ZT1-D2; idle acts never watched as motion; no voiced line watched; the turn to look seen from behind at 1920, on a point set by the probe, not on a thing he had made.
