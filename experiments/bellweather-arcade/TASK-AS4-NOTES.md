# Task AS4: people, lighter copies now and new faces prepared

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
Nothing of mine is running or queued. The look run in the game was left out: 7 to 26 in the queue each time I counted (over five).
To make a copy again, in `authoring/characters/people/lighter/`: `python slot.py lighter.py <who,who|all> <low|far|both>`, `python slot.py look.py <who|all>` (about 2 minutes a person), `python sheets.py [who]`, `python table.py` (table, checks, `lighter.json`). `slot.py` waits for a Blender place and for memory. Distances by eye are in `far-distances.json`.

## Measurements (files, not speed)
| | triangles full / low / far | pictures in memory full / low / far | KB full / low / far |
|---|---|---|---|
| a townsperson | 9,664-13,579 / 6,605-8,000 / 2,170-2,799 | 11.2 / 2.8 / 0.3 MB | 560-745 / 262-303 / 84-128 |
| elder | 13,979 / 10,499 / 2,999 | 45.1 / 11.5 / 0.3 MB | 1,150 / 472 / 99 |
| warden | 16,000 / 12,000 / 5,200 | 67.1 / 12.6 / 1.8 MB | 706 / 290 / 94 |
| the court, 23 and the Warden | 254,891 / 179,297 / 61,906 | 235.2 / 54.9 / 5.9 MB | 8,939 / 3,818 / 1,267 |

The low copies keep about 70% of the triangles, not half: at 5,000 to 6,000 hair, shoes and faces broke. The elder's and the Warden's far copies are over 2,500 because the scarf and the robe tore open below that.

## Far copy: metres from which it could not be told from the full one (844x390, 1920x1080)
tuner, kiter, twists, weaver 12, 18. braid, child, elder 12, 24. baker, tails 18, 24. cloud, seagreen 18, 30. topknot, gardener 24, 30. warden 30, 60.
By one pair of eyes, side by side, standing still, in Blender. Townspeople and elder were rendered at 7, 12 and 18 m only: every 24 and 30 of theirs is an estimate, because a difference still showed at 18.

## Where the copies fail
- low, close up: hair is chunky or spiky (tuner, kiter, twists, tails' hairline), ears and earrings angular, hand tattoos and woven cloth blurred, eyes a little softer, thin line on the forehead of cloud and weaver. The gardener's forehead marks are there but soft. The elder's scarf is split on his back and his coat hem ragged. The Warden's mask and hands are very close to the full ones; a small sliver shows in one sleeve.
- far: gardener's skirt colours smear, topknot loses his flowers, seagreen has a white smudge on the coat, baker's and tails' faces are darker, fingers end in points. Warden: one eye line smudged, red lines wobble, dark gap inside a sleeve from the side.
- the full models too: lids streaked in a blink (Blender stills, all twelve Meshy people; check in the game), a skin sliver across the open mouth (gardener, weaver), a dark speck by the baker's mouth, the elder's scarf breaking in a stride.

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
