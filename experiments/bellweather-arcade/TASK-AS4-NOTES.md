# Task AS4: people, lighter copies now and new faces prepared

## Full models changed, 23 Dec (anyone looking at the townspeople in the game today)
Both `public/characters/<who>.glb` and `authoring/characters/people/<who>.blend`, written by `authoring/characters/people/mend_people_as4.py`.
- 17:16 first version: weaver, baker, gardener, braid, seagreen.
- 17:52 to 17:53 final version, all twelve: baker, gardener, tuner, weaver, kiter, child, twists, braid, topknot, cloud, seagreen, tails.
- 18:17 braid once more (her ear lobe).
- 20:16 the elder (`mend_elder_as4.py`): only the bone weights of his scarf and coat; the rest shape is unchanged.
- 24 Dec, 01:49 to 01:51, third round (`mend_cloth_as4.py`), with their low and far copies: baker, gardener, tuner, kiter, child, twists, braid, topknot, cloud, tails. Colour paint of the cloth, lids, the baker's open mouth and one loose scrap; bones and shape names as before. The files as they were: `_scratch_review/as4/before-cloth/`. At 02:02: seagreen and weaver, the same way (their lids were made twice: the first came out pink and grey).
Not changed: the Warden, Mira, Zip. Triangles, bones, weights, paint, `<who>.json` and `src/people/rigs/<who>.ts` are as before, and so is the face at rest, but for two things meant: the baker's and the weaver's dark speck is gone, and a stray end of seagreen's right lid no longer lies on his hair. The files as they were are in `_scratch_review/as4/before-full/` and in git (c26b73c).

| row | what was wrong | what was done |
|---|---|---|
| MF2-D2 | the lids' stored normals did not follow the shut lid: 1 to 14% of what is seen of it was lit more than 30 degrees wrong (baker, cloud, braid, seagreen worst), and the skin came through some lids | the lid lies before the skin, lit by its own form. Seen of the lid and still over 30 degrees wrong, right / left eye: baker 12.5/13.9 -> 6.0/7.3%, gardener 5.0/2.4 -> .6/.2, tuner 1.0/3.9 -> .1/2.4, weaver 1.4/1.1 -> 1.0/.1, child 6.6/6.5 -> 3.1/4.3, twists 1.6/1.5 -> .6/.3, braid 10.2/14.2 -> 4.6/1.6, topknot 3.0/4.2 -> 1.0/1.3, cloud 12.8/7.0 -> 8.6/3.2, seagreen 10.0/1.2 -> 2.0/.4, tails 1.4/1.6 -> .8/0; kiter 0/0 before, not measured after. In folds nobody sees it got worse (child). Not perfect: the baker and cloud keep the most |
| AS4-D5 | gardener, weaver: one to four points of the upper lip went down with the jaw | which lip a point belongs to is now read from the mesh |
| AS4-D6 | baker (7 points) and weaver (4): the dark inside of the mouth came out through the cheek | pushed behind the skin, shut and open |
| AS4-R15 | braid: the ear lobe followed the jaw | held still |
| AS4-D7 | the elder's scarf in a stride | the scarf follows its two sash bones over its full width and the pull is spread over the coat. Longest pulled edge at a 12 degree stride 8.8 -> 1.6 cm, 20: 15.3 -> 2.8, 28: 21.5 -> 4.1, 38: 28.5 -> 6.3. Whole at 12 and 20 but for a small hole in the coat's back panel from 20; at 38 the front leg cuts into the scarf; sitting is still messy. In the game he stands and walks slowly |

## The four names (for CT1; settled 23 Dec 08:25, they will not change)
- `lichen`: the made person (CT1's part `madeone`). A mind that began as a machine and chose a tall body of pale grown alloy with moss in its seams; two hundred years a neighbour, unhurried, and birds think it is a tree.
- `puffin`: the younger child (`littlekid`), about four. Small, round and solemn, walks behind whatever walks, exactly as it walks.
- `heron`: the older child (`bigkid`), about eleven. All leg and elbow, standing very still at the edge of things and missing none of it.
- `thistle`: the old woman of board 7 (`woman`). Tiny, very old by choice, white hair standing straight up like thistledown; nearly everything amuses her and her hand goes to her chest when it does.

Model: Claude Opus 5.6 (`claude-opus-5-6`).

## Done
- Names (above).
- Part 2: `authoring/concepts/people-as4.md` (four people, prompts, order, a second choice) and eight request files in `authoring/meshy/requests/`, blanks marked `FILL-IN`.

- Part 1 (23 Dec 13:38): 28 copies `public/characters/<who>-low.glb` and `-far.glb`, `public/characters/lighter.json`, 43 sheets in `quality/as4/`, all looked at. `table.py` finds bones, shapes, cloth mask and Meshy's record kept in every copy that should have them.

## Next
**24 Dec, 00:30: third round (the supervisor's answers of 23:47). One chain is in the Blender line, `_scratch_review/as4/thistle/again.sh`, and nothing in `public/` changes by it:**
1. Thistle's four mends (`build_thistle_as4.py`: coat rose to the drawing's, gold edges about 1 cm wide, shut lids wearing her own wrinkled skin, one normal for both lips at the mouth's corners). Log `_scratch_review/as4/thistle/build.txt`, then `group.txt`; sheet `quality/as4/thistle-blender.jpg`. Look; then copy `thistle/out/public/characters/thistle.glb` to `game-a/out/characters/` and queue the look run below, once, if the logic proof has ended well.
2. The twelve: done, looked at on `quality/as4/calm-cloth-1..4.jpg` and `faces-1..4.jpg` (full and low) and as far copies. Cloth calm, large folds, teal lights, flowers and gold kept. All twelve are in `public/characters/`. Still to be seen: smaller faults under "Where the copies fail", third round.
3. The elder sitting (AS4-D7, open): nothing in the game seats him. For whoever does: with the lap, turn bone Sash1 by -84 and Sash2 by +30 degrees about the same sideways axis; the scarf's end then lies on his lap and nothing hangs through the seat (`stills3/elder-sit-lap2-*`). His coat's back panel still bunches under the thigh, seen from the side; a seat would hide most of it. The model is not changed for it.

Thistle's look run in the court: not taken, the queue stood near 50 and my limit is five. The command is ready:
`VL_LOOK=1 node E:/Projects/VibeLearn/_scratch_review/as4/thistle/court.mjs E:/Projects/VibeLearn/_scratch_review/as4/game-a/out E:/Projects/VibeLearn/_scratch_review/as4/thistle/look` (both sizes in one hold, ends with "COURT DONE").
Its proof on the logic lane has waited since 22:06 (log `_scratch_review/as4/thistle/logic.txt`, still waiting 23:06), so the probe itself has never run through.
Then the other eleven's cloth, if the baker's sample is accepted (5 cm, strength .62).
Thistle, seen in Blender only: shut lids are smooth and paler than the wrinkled skin round them; the coat's rose is duller than the drawing's and quiet beside the others; the gold edges are thin and lost at 844x390; a crease at the mouth's corner. No low or far copy yet.
Baker, there before too: a small red sliver floats in the air beside the right hand (full and low).
To make a copy again, in `authoring/characters/people/lighter/`: `python slot.py lighter.py <who,who|all> <low|far|both>`, `python slot.py look.py <who|all>` (about 2 minutes a person), `python sheets.py [who]`, `python table.py` (table, checks, `lighter.json`). `slot.py` waits for a Blender place and for memory. Distances by eye are in `far-distances.json`.

## Shots for the joined run (JB1): Thistle in the court
What the joined build needs first: `_scratch_review/as4/thistle/out/public/characters/thistle.glb` and `.json` in `public/characters/`, `thistle/out/src/people/rigs/thistle.ts` in `src/people/rigs/`, and the seven one-line edits of `_scratch_review/as4/thistle/wire.py <src>` (it refuses a folder outside `_scratch_review`): `people/real-people.ts` 3, `people/town-people.ts` 3 (the court's `woman` becomes her), `film/cast.ts` 1. It was made for the source of 23 Dec 21:00, before the split; those three files were not split, but it stops by itself if a place is not found.
- Address: the first level with `film=0` (what `openGame({ query: { film: 0 } })` opens). Both sizes, 844x390 and 1920x1080, muted.
- Steps: wait for `window.__vlCourtScene`; find her in `__vlDebug.scene` (`userData.person.who === 'thistle'`, `ready`); wait 8 s. `t` is her place.
- As a player stands, by `__arcade.pose(x, z, yaw, .16, zoom, yaw)` with x = t.x + dx, z = t.z + dz, yaw = atan2(dx, dz), then 2.6 s: `play-a` dx .6 dz 3.4 zoom 4; `play-b` 2.6, 2.2, 4; `near` .2, 2.0, 2.6.
- One more, 1 m from her face and one with her neighbours (4.6 m, 40 degrees), from a camera of the probe's. All of it is written out in `_scratch_review/as4/thistle/court.mjs`, lines 15 to 38, to be copied.
- To judge there: is the skin warm brown, does the rose hold beside the others, do the gold petal edges show at 844x390, is a blink clean.

## The twelve judged against their pictures before, and what lands (24 Dec, 02:10)
Cloth, hands and faces compared, standing, in Blender, was beside now, full and low; the far copies looked at alone. Copied into the game: all twelve. Stayed out: none. Hands: no change seen. Weakest: the weaver's and the baker's backs in the lighter copies (plain), seagreen's right lid (faint upright marks when shut, mostly under his hair).
Ready for review: 41 files `public/characters/` (<who>.glb, -low.glb, -far.glb for the twelve and the elder; warden-low.glb, warden-far.glb), `lighter.json`, the 13 `.blend` files, `authoring/characters/people/{mend_people,mend_elder,mend_cloth,build_thistle}_as4.py`, `authoring/characters/people/lighter/`. The three mended rounds are one set: the cloth round was made from the second round's files. Nothing in the game reads the -low and -far copies yet (TQ1).
Thistle is not among them. `_scratch_review/as4/thistle/wire.py <copy>/src [--check]`: tried on a copy of the src of 24 Dec 02:02, all seven places found, the check changed nothing, types clean after wiring (`_scratch_review/as4/wire-today`). It also copies her rig, glb and json, and refuses if the copy's `public` is a link to the game's own.

## Measurements (files, not speed)
| | triangles full / low / far | pictures in memory full / low / far | KB full / low / far |
|---|---|---|---|
| a townsperson | 9,664-13,579 / 6,605-8,300 / 2,170-2,799 | 11.2 / 2.8 / 0.3 MB | 560-746 / 263-309 / 84-128 |
| elder | 13,979 / 12,699 / 3,400 | 45.1 / 11.5 / 0.3 MB | 1,154 / 516 / 112 |
| warden | 16,000 / 14,000 / 7,200 | 67.1 / 16.8 / 1.8 MB | 706 / 313 / 109 |
| the court, 23 and the Warden | 254,891 / 185,697 / 64,911 | 235.2 / 59.1 / 5.9 MB | 8,951 / 3,919 / 1,302 |

(Second round, 23 Dec evening, after the mends; `python table.py`.)

The low copies keep about 70% of the triangles, not half: at 5,000 to 6,000 hair, shoes and faces broke. The elder's and the Warden's far copies are over 2,500 because the scarf and the robe tore open below that.

## Far copy: metres from which it could not be told from the full one (844x390, 1920x1080)
tuner, kiter, twists 12, 18. weaver, braid, child, elder 12, 24. baker 24, 24. tails 18, 24. cloud, seagreen 18, 30. topknot, gardener 24, 30. warden 30, 60.
By one pair of eyes, side by side, standing still, in Blender. Since the second round there are stills at 12, 18, 24 and 30 m, from the front, the back and the side (`quality/as4/<who>-farther.jpg`).

## Where the copies fail
- low, close up: hair is chunky or spiky (tuner, kiter, twists, tails' hairline), ears and earrings angular, hand tattoos and woven cloth blurred, eyes a little softer, thin line on the forehead of cloud and weaver. The gardener's forehead marks are there but soft. The elder's scarf is split on his back and his coat hem ragged. The Warden's mask and hands are very close to the full ones; a small sliver shows in one sleeve.
- far: gardener's skirt colours smear, topknot loses his flowers, seagreen has a white smudge on the coat, baker's and tails' faces are darker, fingers end in points. Warden: one eye line smudged, red lines wobble, dark gap inside a sleeve from the side.
- second round, still there: baker-low has lost the gold lines on her neck and the grey shard over her left eye is larger; weaver-low a thin dark slit on the forehead; topknot-low a jagged hairline; cloud-low the left earring fused and the flower simpler; tails-far a dark blot on the back and a ragged wrap edge; the child's hair a shade darker from behind. The elder's far scarf is smeared and his fringe spiky, close to; from 12 m it holds. Weaver's open mouth is a square box in the full model too (mending it would change her face, so not done).
- third round: baker-low and -far keep only faint fold planes on the back, and baker-far shows a few dark blots there; the weaver's back is nearly plain in low and far; kiter's cape pattern is soft in low; the shut lids are a tone darker than the skin round them (braid, tails, gardener most), as if made up, and end in a clear rim close up; topknot's open mouth has ragged teeth of beard and the gardener's a square corner (both as before).
- drawn one-sided (elder, Warden): the low copies show no holes the full ones do not.

## Thistle, 23 Dec (one person first; nothing more is ordered)
Meshy's model and rig, made into one of ours by `authoring/characters/people/build_thistle_as4.py` (runs `build_meshy_person.py` unedited with her numbers). 11,473 triangles, 524 KB, 21 bones, 1.42 m, blink and mouth shapes. NOT in `public/` or `src/`: she stands only in the build copy `_scratch_review/as4/game-a`, in the place of the court's `woman` (the weaver till now). `_scratch_review/as4/thistle/wire.py` is the exact list of source changes for the owner of the court. Her paint was already warm brown with gold petal edges; the grey was Meshy's own preview light. Only the teal of the hand lines was painted back, and the hair made ivory.
Blender picture: `quality/as4/thistle-blender.jpg`. The game picture needs a look run.

## Baker's cloth, a sample only (order line 20)
The small patches are in the colour picture, not in the form or the normal map. `_scratch_review/as4/calm.py` makes like-coloured shards one flat plane and keeps edges, skin, lines, leaves and trim. Sheet `quality/as4/baker-calm-cloth.jpg`. `public/` was unchanged by the sample; the real thing is the third round, top of this page.

## For TQ1 (putting the copies to use)
- Read `public/characters/lighter.json`: per person `full`, `low`, `far` (file, triangles, pictures, bones, shapes) and `farFrom`.
- `src/people/real-people.ts`: `files` and `madeGeo` are kept by person only; both need the copy in their key (`who + '-' + copy`), and `loadFile` the copy's file name. `RIGS` stays by person: every copy has the full one's rest pose, size and bone names.
- `*-low.glb`: every shape, the cloth mask, both maps; its map is laid out anew, so no picture can be shared with the full file.
- `*-far.glb`: no shapes, no lids (the elder keeps his lid bones), no normal map, one small colour map, the cloth mask kept. The elder's has one material, not two: no `ElderEyes`.
- A morph in the full and low copies costs a texture per geometry in three.js; the far copy has none.

## For CT1
- `lichen`'s eyes are painted glass and cannot turn, like all of Meshy's people: "moves only the eyes, to say good morning" has to be the head, slowly, or a blink.
- `thistle` has one very large pocket at the front, made so that a kept gift can stand in it.

## For the owner of `public/kits/LICENSES/meshy.txt`
Add the 24 files `public/characters/<townsperson>-low.glb` and `-far.glb`: made from the same Meshy models, the record kept in `asset.extras.meshyXmp`. `elder-*` and `warden-*` come from Tencent HY 3D; their `asset.extras.source` names the README that holds the record.
