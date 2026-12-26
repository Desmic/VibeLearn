# One reader over the rail, the stones and Mira's line (f20c43a)

26 December 2026, written by the supervisor at 15:32. Read by one reader, only for what stops the level or what a player would notice (`docs/WORKFLOWS.md` section 5; workflow `read-rail-and-stones-landing`, run `wf_fedfe251-6ad`). Code only; nothing was run.

**Findings: none.** With no finding there was nothing for a second reader to refute.

**The rest (passed to the builder ST1 as two notes, not as rows):** The east side of the arch (x about 4.1) looks like the mirror of the known x .9 spot, so the builder's mend should cover both ends. A short key tap, which used to reach the .975 rail, may no longer reach 1.285; a full press does.

## What the reader followed and found sound

Read by code only, from f20c43a. Nothing was run.

MIRA
- His line opens once he has stood still. Riding, pushing or hopping only delays it, because patience (`left`) keeps running unless he is typing or in the wheel.
- `left = Math.max(left, 6)` is applied once (`opened`), so it cannot prolong her wait for ever. Saying nothing gives null and she writes her own word. Walking away sets `refused`, then blow() and after(). An empty line is shut on the way out.
- Standing on a rail does not stop his line opening; only `up` counts, not `onTop`.
- sidesInPicture works from her line's unshifted place, and `base` is copied before it. So the shift does not build up, does not swing, and fades out for her last line.

STONES
- `isle.spot` is kept only while `onStone.on`. offIsle() clears that on boarding and on the menu's way back, so the court's ground returns.
- Near the second stone, or where the two squares overlap, that stone's walk region is absent. ground() returns early and he stays the first stone's.
- A leap on the spot over the stone does not set off the new catch, because shore() is null inside the ground.
- Past the rim the wind sets him .7 m or more inside. If shore() finds no room, the 2.4 m fall takes him back to the last place he stood. A full push against the wind is turned after 1 s.

BOARDING FROM A GLIDE
- release() clears the wings and ends only a Leap pose.
- The now-held riding pose is ended on every way out I found: mooring, ashore, leave() (the menu) and mount().

RAILS
- A full jump puts his feet at 1.33, and the lip of .22 helps, so 1.285 is reached.
- From the bar a push into the court passes ok() (it tests at stand - .01) and he falls to the paving or a bed. A push outward falls or glides, and he is brought back. The easing on to the bar goes to nothing at a full push across it.
- The steps between 1.285 and .975/.965 are falls one way and a leap the other.
- The rail's solids (x -3 to 1.2 and 3.8 to 9, z -12 to -3.5) are still covered by the low tops, so none became a wall to the sky.
- The open doorway puts no ground on air. The shut door and the morning's parapet still stop him there. The arch guard at 1.2 covers a man walking on the bar.

CAMERA
- `keeps` freezes yaw and pitch only while that picture is held, and walking still ends it. The 1 rad limit applies only when a shot lets go.
