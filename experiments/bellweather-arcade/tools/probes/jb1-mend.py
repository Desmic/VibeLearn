"""(task JB1) places where a joined line type-checks but stops the page as it starts: python jb1-mend.py <copy>/src. For the joined copy, after all the wires. Each text must be there once."""
import sys, pathlib
S = pathlib.Path(sys.argv[1]).resolve()
if '_scratch_review' not in str(S): sys.exit('jb1-mend: this is not a build copy: ' + str(S))
M = [
  # PB1: buildRides($) runs before the play has made `g` (play.ts), so `$.g` may only be read when it is called
  ('city/play-rides.ts', 'const gapWay = buildGapWay({ zip: o.zip, ground: $.g,', 'const gapWay = buildGapWay({ zip: o.zip, ground: () => $.g() /* (task JB1) not read before it is made */,'),
]
for f, a, b in M:
    p = S / f; t = p.read_bytes().decode('utf-8')
    if b in t: print('jb1-mend: already there:', f); continue
    if t.count(a) != 1: sys.exit(f'jb1-mend: {f}: found {t.count(a)} times, wanted 1: {a}')
    p.write_bytes(t.replace(a, b).encode('utf-8')); print('jb1-mend: mended', f)
