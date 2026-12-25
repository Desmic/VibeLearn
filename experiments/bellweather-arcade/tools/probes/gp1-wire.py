# Task GP1: the painted ground, put into a BUILD COPY's source only (never the checkout).  python gp1-wire.py <copy>/src [--check]
# Each text is found exactly once, or the script stops, says which is gone and writes nothing; --check only looks.
# To land after WL1's, PT1's and TN1's lines in src/city/court-place.ts. The line in main.ts gives his place, for the leaves he stirs.
import sys, pathlib
src = pathlib.Path(sys.argv[1]).resolve(); check = '--check' in sys.argv
if not check and '_scratch_review' not in str(src): sys.exit('gp1-wire: this is not a build copy: ' + str(src))
done = []
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'gp1-wire: {name}: found {n} times, wanted 1: {old[:140]}')
        b = b.replace(old, new.replace('\n', nl))
    done.append((p, b, len(pairs)))

edit('city/court-place.ts', [
  ("const W = window as unknown as Record<string, any>;",
   "import { buildGroundPaint } from './ground-paint'; import { COURT_GROUND } from '../worlds/first-words-ground';   // (task GP1)\nconst W = window as unknown as Record<string, any>;"),
  ("  let courtLights: { tick(t: number): void } | null = null,",
   "  const ground = buildGroundPaint(COURT_GROUND, o.tier); root.add(ground.group); W.__vlGround = ground;   // (task GP1) one painted surface in place of the old floor's layers\n  let courtLights: { tick(t: number): void } | null = null,"),
  ("courtPath = courtLightPath(me); root.add(courtPath.mesh); me.visible = false; styled.path++; } }); }",
   "courtPath = courtLightPath(me); root.add(courtPath.mesh); me.visible = false; styled.path++; } }); }\n    ground.cover(r0); if (courtPath) courtPath.mesh.visible = false;   // (task GP1) (its light runs in the ground's sweep)"),
  ("      time += dt; tickWall();",
   "      time += dt; tickWall(); ground.tick(time, dt, W.__vlZipAt as T.Vector3 | undefined);   // (task GP1) (GP1-R4: his speed is worked out in there)"),
])
edit('main.ts', [("(window as any).__vlMood=skyMood;", "(window as any).__vlZipAt=zip.position;/* (task GP1) */(window as any).__vlMood=skyMood;"),
  # (GP1-R3) the two maps are painted behind the loading card and not in the first picture of the ground
  ("performance.mark('vl:shaders compiled');", "try{(window as any).__vlGround?.paint(renderer)}catch{}/* (task GP1) */performance.mark('vl:shaders compiled');")])
for p, b, n in done:
    if not check: p.write_bytes(b.encode('utf-8'))
    print('would wire' if check else 'wired', p.name, n)
