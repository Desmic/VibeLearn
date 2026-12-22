# Task AV5, Part C: one whole watch and listen of the first level, at both sizes

23 December 2026. From the supervisor (Claude), with Desmic's go-ahead of 22 Dec ("of any visual or audio task
use Astra now ... flag all visual or audio oddities in one pass so that the entire picture is clear").
This page replaces the short "Part C" paragraph of `docs/briefs/task-AV5.md`; that brief's "Write" section
still says where things go. Spend your usage on watching and listening, not on building.

## What to watch

A frozen build of the tree as it stands today, already built, with everything that landed on 22 and 23 Dec:
`E:/Projects/VibeLearn/_scratch_review/sup/whole-20261223/out`. Do not rebuild it and do not change game code.
The whole level is played by `experiments/bellweather-arcade/tools/wholerun.mjs` (read its first lines):
`--root <that folder> --out experiments/bellweather-arcade/quality/av5/c/whole-844 --size 844x390 --who av5`,
then the same at `--size 1920x1080`. Record picture and sound the way your Part B2 captures did.
If the run stops at a part it cannot pass, write what held him (the log says), and go on with `--from` at the
next part; that it stopped is itself a finding.

## The lock has changed since your brief was written

Do not take the lock with `mkdir`. `experiments/bellweather-arcade/tools/probes/README.md`, "Two kinds of
hold", is the rule now: `tools/wholerun.mjs` takes the lock itself; anything else of yours that opens the game
goes through `node tools/lock.mjs look av5 -- <command>` (for looking and for sound capture) or
`node tools/lock.mjs timing av5 -- <command>` (alone on the card, for anything you time). One other worker
(ZM1, Zip's new body) is using look runs today. For the two whole runs you judge at true speed, use a timing
hold so nothing else shares the card, and say in your notes if a run was marked `NOT QUIET`.

## What to write

1. **Every row of `experiments/bellweather-arcade/quality/av4/ODDITIES.md`**: `mended` (seen or heard, where),
   `still there`, or `changed` (say how). New oddities get new rows with new ids, continuing your numbering,
   each with the size, the time in the recording and a still or a clip.
2. **The open rows of `experiments/bellweather-arcade/qa/found-20261222.md`** that need eyes at true speed or
   ears. Say for each what you saw. In particular:
   - ZN1-D5: at the pool at 1920x1080, is the great tree in leaf and are the pink isles there?
   - SM1-D1: a flat pink band across the court in the last picture of the Warden's scene.
   - SM1-D6: people near the lens now fade wholly in or out. At true speed, does a person ever pop, or does
     the court feel emptier than it should?
   - LN1-D1: after Zip loses his voice, does the scene's timing feel right, or does it drag or jump?
   - CM1 (the camera): any cut, swing or step of the lens that you notice as a viewer. Give times.
   - SN2-D5: stray chimes with nothing on screen to cause them.
3. **Sound, which nobody has heard yet.** Task SN2 remade the level's sound from your notes and measured it
   without ears. Listen and answer plainly, with times:
   - Do the crowd's murmurs pass as people, or as a machine's noise?
   - When the Warden takes Zip's speech, is it clear from the sound alone that voices are being taken?
   - Does the laughter pass as laughter?
   - Do the seal's two kinds of setback sound different from each other, and from a success?
   - Can you tell a kite (cloth) from a stone thing by ear when it is made?
   - The letter blocks peak near -14 dBFS: are they too loud against everything else?
   - Does the morning breathe: is there air, water and distance, or is it a loop you notice?
   - The Gate's note after his line; the town's bells kept out from under the opening film.
4. **Zip.** Task ZN1 gave him a skin of plates, a colour per place, feelings that repaint him, flakes that
   leave and come home, a making that costs him, and a long scarf. At true speed, from the play camera and in
   the talks: does he read as the hero, and as a body made of many small things? Where does he look like a
   glossy suit, where does the skin swim or flicker, where does the scarf misbehave? Times and stills.
5. **The five worst things**, in your order, of everything you saw and heard: what a player would notice first.

## Rules

As your brief's "Rules", with the lock rule above in place of its first sentence. Temporary files under
`E:/Projects/VibeLearn/_scratch_review/av5/`; what is evidence goes to
`experiments/bellweather-arcade/quality/av5/c/` as JPEG sheets and short clips (drive E was full last week:
no raw frame dumps). Notes: a "Part C" section in `experiments/bellweather-arcade/TASK-AV5-NOTES.md`,
including what you could not judge. If a rule cannot be met, stop and say so.
