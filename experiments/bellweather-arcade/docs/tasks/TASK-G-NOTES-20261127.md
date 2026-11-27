# Task G (Vision 2.0 wave, 27 Nov): light, colour and air (worktree wt-look, branch look)

(The TASK-G-NOTES.md that was here came from an earlier wave's task G; it is in git history at the baseline commit.)

## The switch
`look=1` (default) the new look, `look=0` the look before this task. The study's own address already carries
`look=sunlit`, so the switch reads every `look` in the address (`URLSearchParams.getAll`): add `&look=0` to the
normal address (or `#painted&look=0` on the hosted copy; `look` added to its kept keys in tools/hosted/index.html).
`look=1` needs nothing (default). Diagnostic overrides for look-dev: `tone=aces|agx|neutral`, `toneexp=<x>`,
`lookset=path:number,…` (e.g. `bloom.threshold:.8,shadowSoft:3`, 1/0 for on/off), `moodset=morning.sunDir.1:9`,
`pools=0`.

What look=1 changes (data: `src/worlds/first-words-look.ts`, `src/worlds/first-words-moods.ts`; code: `src/kit/look.ts`,
`src/kit/light-pools.ts`, wiring in `src/main.ts`):
1. Tone: PBR Neutral (was ACES) at exposure x1.15; grade split 2.6->2.2, saturation 1.26->1.08, S-curve .45->.2 (High's
   post GradeShader and Medium/Low's per-material grade). Sky, horizon cloud banks and cloud sea are drawn through
   Neutral's inverse (were ACES's) so they still read as authored.
2. Glow (High): threshold 1.35 -> .95 by day, .7 with lamps/stars out (dusk); strength .26(+.16) -> .42(+.22); radius
   .42 -> .7; halation tint on the 5 blur rings (white -> red-orange outward).
3. Morning sun y 18 -> 9 (~46 deg -> ~27 deg); sun shadow camera 60 m back from its target, far 150 (box unchanged).
4. Shadows: PCF radius 1 -> 3 texels at 4096 (Medium 1.5, Low 1: same metres); painted terminator over shadow amounts
   .30-.62 -> .2-.78 (all tiers).
5. Air: exponential height band in fog_fragment per mood (colour, .018-.02/m at y -10, e-fold 5 m upward).
6. Far Kuwahara radius 4.2 -> 2.2.
7. Small: alpha-to-coverage fades where MSAA (High); place name top-left under the brand, fades 2.2 s after it changes;
   light pools under lamps (Chime lanterns/festoons); petals gathered under the town's blossom tree.

## Done (commits on branch look)
- 0c581ed switch + part 1 (Neutral, grade); 0d4508e part 2 (glow); ab7d7eb part 3 (sun); 073f68d part 4 (shadow
  radius); 84d43cb part 5 (height band); 1e6fa68 part 6 (far Kuwahara); 45f0bf4 part 7 (small fixes).
- Tuning after the first full look (exposure 1.2->1.15, night glow threshold .7, terminator .2-.78, pools bigger,
  petal drift shorter): in the final A/B run (G2-final), committed after it.

## Measurements (software GL, 1280x720 @1x, High; opening 844x390)
- Scripts: `Gshots.mjs <out root> <dir> [variants|@file] [quality]` (11 bench views + opening; world-only numbers
  from the canvas via `Gstats.py`), `Gsheet.py` (contact sheets), `Gtable.py`.
- Baseline build copy: /tmp/claude-0/G2-out-before; baseline shots /tmp/claude-0/G2-before.
- Tone run (/tmp/claude-0/G2-tone): AgX greyed (sat .20-.30 vs .38-.55, p5 .11-.41) and its sky glowed; Neutral kept
  hues; ACES+new grade the gentlest. Picked Neutral.
- Parts run (/tmp/claude-0/G2-parts: t115,t125,b,b75,s,sh,f,all cumulative): see the commit messages.
- Final A/B: /tmp/claude-0/G2-final (old = look=0, new = default) — numbers in the final report.

## RTX review fixes (supervisor, 27 Nov, real RTX 3060 at High)
- Height band too strong (mid isles milky/white): density halved (.02 -> .01, dusk .009), floor y -10 -> -14, colours
  cool blue-violet (#a9b8e4 / #c4b2d8 / #8a76b4) instead of near-white, sunward in-scatter mix .6 -> .35.
- Dusk sun blew out white: night glow threshold -> 1.0 (the sky round the low sun sits ~.85 in scene light) and the
  glow's input capped at 4 (was the guard's 64; look.bloom.cap). Chime lanterns and pools still glow.
- Zip greyer, scarf muddy: heroFill .16 (each of Zip's materials glows by 16% of its colour).
- Midground flatter: grade saturation 1.08 -> 1.15, curve .2 -> .26.
- A/B after: /tmp/claude-0/G2-final2 (old = look=0, new), sheets /tmp/claude-0/G2/f2-sheet-a.png, f2-sheet-b.png.

## Next
- Flowcheck on G2-out-3 (before the RTX fixes): 182 passed, 0 failed. Flowcheck on the final build (G2-out-4): 182 passed, 0 failed, 0 warnings (/tmp/claude-0/G2-flow2).
- Open: word-road red-channel clipping 16% -> 35% (cream cloud sea under Neutral; luma clipping 0); courtyard
  6.7% -> 11.8% (the low sun now in frame, glare). Supervisor to judge on the RTX.
