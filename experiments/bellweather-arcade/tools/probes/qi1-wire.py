# Task QI1: the two quiet islands joined into a BUILD COPY's source only (never the checkout).  python qi1-wire.py <copy>/src [--check]   (--check: looks for every place, writes nothing)
# Goes in AFTER in1-wire.py: its anchors are IN1's text. It looks for every place in both files before it writes either; if one is gone it says which and writes nothing.
import sys, pathlib
src = pathlib.Path(sys.argv[1]).resolve(); CHECK = '--check' in sys.argv; M = '   // (task QI1)'
if '_scratch_review' not in str(src): sys.exit('qi1-wire: this is not a build copy: ' + str(src))
for need in ('city/quiet-isles.ts', 'worlds/first-words-quiet-isles.ts'):
    if not (src / need).exists(): sys.exit('qi1-wire: missing in the copy: ' + need)
done = []; bad = []
def edit(name, lines, pairs):
    """lines: (the line's beginning, the whole new line, or '' to take it out); pairs: (text, new text) inside a line"""
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; L = b.replace('\r\n', '\n').split('\n')
    for old, new in pairs:
        at = [i for i, l in enumerate(L) if old in l]
        if len(at) != 1 or L[at[0]].count(old) != 1: bad.append(f'{name}: found on {len(at)} lines, wanted 1: {old[:100]}'); continue
        L[at[0]] = L[at[0]].replace(old, new)
    for head, new in lines:
        at = [i for i, l in enumerate(L) if l.startswith(head)]
        if len(at) != 1: bad.append(f'{name}: {len(at)} lines begin so, wanted 1: {head[:100]}'); continue
        L[at[0]:at[0] + 1] = [new.replace('{line}', L[at[0]])] if new else []
    done.append((p, '\n'.join(L).replace('\n', nl), len(lines) + len(pairs)))

edit('city/inward-place.ts', [
  ("import { addWalkRegion } from '../facade';", "import { addWalkRegion, addSolidCircle } from '../facade';" + M + "\nimport { buildQuietIsles } from './quiet-isles';" + M),
  ("import { styledWater, WaterMask } from '../kit/styled-water';", "import { quality } from '../quality';" + M),
  # the bank, the floor, the water and the paving are the islands' own now
  ("  const rimM = lam('#efe2c8');", "  const quiet = buildQuietIsles({ root, ground: g, tier: quality().tier });" + M),
  ("  const lip = new T.Mesh(", ''),
  ("  const waterMask = new WaterMask(", ''),
  ("  const pond = styledWater(", "  const pond = quiet.water;" + M),
  ("  type Src = { s: InwardSource;", "  if (life) quiet.takeOver(life.setting);" + M + "\n{line}"),
  ("      if (api.active) return; api.active = true;", "{line}\n      for (const [x, z, r] of quiet.solids) addSolidCircle(x, z, r);" + M),
], [
  ("root.add(pond.mesh); let ringAt = 0;", "/* (task QI1: it is in the islands' own group) */ let ringAt = 0;"),
  ("clock += dt; pond.tick(dt); /* (task WL1) */", "clock += dt; pond.tick(dt); /* (task WL1) */ quiet.tick(dt); /* (task QI1) */"),
  ("ring.dispose(); root.removeFromParent();", "ring.dispose(); quiet.dispose(); /* (task QI1) */ root.removeFromParent();"),
  # (QI1-R3) whoever opens the way gives the ground its colour back: a win has begun it already and it goes on fading; a saved game or a shortcut has it at once
  ("openBeyond() { beyond.visible = true;", "openBeyond() { quiet.thaw(1, !quiet.told); /* (task QI1) */ beyond.visible = true;"),
  ("    root, ribbon, srcs, locks, pool: pc, life,", "    root, ribbon, srcs, locks, pool: pc, life, quiet, /* (task QI1) */"),
])
edit('city/seal-place.ts', [
  ("import type { Inward } from './inward-place';", "{line}\nimport { sealSurface } from './quiet-isles';" + M),
  ("  const satin = new T.MeshStandardMaterial(", "  const surface = sealSurface(), satin = surface.face, bandM = surface.band;" + M),
  ("  const bandM = new T.MeshStandardMaterial(", ''),
], [
  ("held ? 1 : 0); if (dotM)", "held ? 1 : 0); surface.tick(dt, inked); /* (task QI1) */ if (dotM)"),
  ("root.userData.opening = 1; sfx.lift();", "root.userData.opening = 1; o.inward.quiet.thaw(1); /* (task QI1: the colour comes back) */ sfx.lift();"),
])
if bad: sys.exit('qi1-wire: nothing written.\n  ' + '\n  '.join(bad))
for p, b, n in done:
    if not CHECK: p.write_bytes(b.encode('utf-8'))
    print('would wire' if CHECK else 'wired', p.name, n)
