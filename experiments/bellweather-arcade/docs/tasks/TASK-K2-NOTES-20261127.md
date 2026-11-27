# Task K2 notes (camera framing + bumping), worktree /tmp/claude-0/wt-cam, branch cam
Brief: /tmp/claude-0/briefs/task-K2.md (ENV2.md first).
## Status
- [x] 0 measurement probe (tools/framing.mjs) + baseline numbers
- [x] 1 over the shoulder
- [x] 2 nothing through his head
- [x] 3 townsfolk
- [x] 4 bumping
- [x] final flowcheck
## Log
- read briefs/audits; camera = src/main.ts cameraUpdateInner (facadeStudy branch); collision = src/facade.ts walkable (ZIP_R .34, circles+boxes+pocket fill), slide = main.ts slideStep
- probe tools/framing.mjs committed (segments town, court, planters (auto grazing walks from solids, saved to planter-walks.json; --walks replays), isle). Baseline build snapshot /tmp/claude-0/k2/out-before (HEAD fd91b60, hook only). Baseline run queued: /tmp/claude-0/k2/fr-before(.log)
- parts 1-3 code: kit/framing.ts + main.ts (shoulder rotation of look so Zip at 1/3, side = turn > goal, hold .6 s, rate 1.4/s; open = smoothstep(camDist 2.6..3.8) x landscape, 0 in talk/shot/ride; slide = sideways lens step chosen at 10 Hz by pickSlide over cover of 5 Zip points by vl-sight-dither meshes (posts/trunks, also 2.2 m behind head) and people (figureGap), walls -> NaN). ?frame=0 off. snapshot /tmp/claude-0/k2/out-v1
- part 4 code: facade.contactAt + kit/collide-slide.ts slideAlong first in slideStep (?slide=0 old). snapshot /tmp/claude-0/k2/out-v2. Unit test /tmp/claude-0/k2/slidetest.mts passes (dead-on post rolls round; wall head-on stops)
- A/B stills queued: /tmp/claude-0/k2/ab.mjs on out-v1 -> /tmp/claude-0/k2/ab
- LOCK: a blind run (playserver run47) + 5 others queued ahead; everything waits
- baseline (probe v1, out-before): town npc15 10.8% stuck 1.75 s; planters stuck 3.75 s 3 stops/59 m; head ~0-2% (probe head rays missed the skiff-court pole: it stands 0.23 m before him)
- after a1 (v2): planters stuck 0 / stops 0; town npc15 3.8%; zipX third 48-90%; one 6 s "stuck" in town was the stick touch landing on an Absorb prompt (probe now counts it as lost)
- fixes since: slide in moderate squeeze (bench camDist 2.69), wider Zip points, post 0.23 m before him counts, people pull the lens in (min 2.2 m). Build snapshot out-v4.
- run2 queued: after fr-a2 (v4) then before fr-b3 (out-before), final probe version. wayprobe before queued separately (wp-before).
- arrowwalk before: 0/5 reach Mira (tool stale: goal after the opening is the skiff's words, not Mira) -> uninformative
- a2 (v4) vs b3 (out-before), probe v2: town npc15 15.2% -> 0.9%, npc max .54 -> .20; planters stuck 3.75 s/3 stops -> 0/0; zipX third 0% -> 49-92%; bench pole still crossing (it stands 0.23 m before him: a slide can't clear it, parallax too small)
- so: posts/trunks dither now also clears the line to his HEAD (canopy.ts CANOPY_HEAD, wider zone .45..95 round the head); probe models each build's sight dither (sightModel hook). v6/v7.
- wayprobe (portrait default) before -> after(v4): all same except court S hidden 4 -> 2 (Townsperson gone; 2 by saying-bell-frame), still FAIL as before (pre-existing)
- queued: run3 (bench dbg v6, a3 v6, b4 before w/ probe v3), run4 (ab2 bench stills v7, a4 v7)
- a3 (v6) / a4 (v7) vs b4 (before, probe v3): bench skiff-court head crossed -> clear; head% town 1.0->0, planters 1.1->0; npc15 town 3.0 (b4; 10.8/15.2 in b2/b3, townsfolk wander) -> 1.0/2.6; planters stuck 3.75 s / 3 stops (5.05 per 100 m) -> 0/0; isle zipX third 0 -> 64%
- a4 town: a 1.75 s ping-pong at (-1.16,-5.49) (corner between two solids): fixed, the surface slide is only taken when it rolls round a prop or makes headway (commit). Static checks: 4 baseline ✗ only.
- ab2 stills /tmp/claude-0/k2/ab2-bench.png (before: pole through Zip; after: Zip right third, pole cleared round head/chest)
- run5 queued (final v8 build as out-v7): framing a5 landscape, full flowcheck, framing 1280x720 town,court
- a5 (v8): town npc max 1.0 (a townsperson beside the lens, not on the line) -> v9: people beside the lens also bring it in
- FINAL a6 (v9, /tmp/claude-0/k2/fr-a6) vs b4 (before): see report. Court: 2 stops / 1.75 s at (3.63,-7.9) = a wall line (post box + planter + pocket fill), dead the same in old and new slide (dbg4): probe steering noise, before runs had 0 there.
- flowcheck full on v9 (out-v9): 208 passed, 0 failed (/tmp/claude-0/k2/flow2); static checks 4 baseline ✗ only.
- desktop-shaped 1280x720 run on v8 only (fr-desk): head 0, npc15 13.6% (the beside-the-lens case fixed in v9, not re-measured at 1280).
## Status: parts 1-4 done, final report sent
