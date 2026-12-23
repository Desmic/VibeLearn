"""(task LW1) what the wall ride still needs AFTER THE SPLIT (task SP1), beside RD1's own script, into a BUILD COPY only (never the checkout).
python lw1-wire-split.py <copy>/src [--check]
  Order: rd1-split-wire.py <copy>/src wall   FIRST (it wires the ride into the run: src/run/wall-way.ts), then this. The places of the two never overlap,
  so the other order gives the same files; but the quiet below does nothing until RD1's lines are in.
  1. this task's own files as they stand in the checkout (round 2), whole;  2. ZM1's surfing clips: the line that names the file, and the file;
  3. src/city/play.ts: the court is quiet while he is on the wall (LW1-D5).
Each place is found by its own text; if one is not there exactly once it says which and writes nothing. --check: finds and prints, writes nothing."""
import os, shutil, sys
if len(sys.argv) < 2: sys.exit(__doc__)
R, CHECK = os.path.abspath(sys.argv[1]).replace('\\', '/'), '--check' in sys.argv
if '/_scratch_review/' not in R + '/': sys.exit('lw1-wire-split: this is not a build copy: ' + R)
G = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..').replace('\\', '/')
bad, places = [], []


class File:
    def __init__(s, f):
        s.f = f; s.p = f'{R}/{f}'; raw = open(s.p, encoding='utf8', newline='').read(); s.crlf = raw.count('\r\n') > raw.count('\n') / 2; s.t = raw.replace('\r\n', '\n'); s.was = s.t
    def swap(s, old, new, what):
        n = s.t.count(old)
        if n != 1: bad.append(f'{s.f}: "{what}": there {n} times, once looked for.  {old[:140]}'); return
        places.append(f'src/{s.f}:{s.t[:s.t.index(old)].count(chr(10)) + 1}  {what}'); s.t = s.t.replace(old, new)
    def save(s):
        if s.t != s.was: open(s.p, 'w', encoding='utf8', newline='').write(s.t.replace('\n', '\r\n') if s.crlf else s.t)


# 1. this task's own files, whole
OWN = ['kit/steered-seat.ts', 'city/wall-ride.ts', 'city/wall-ride-company.ts', 'city/wall-ride-crest.ts', 'city/wall-ride-try.ts', 'worlds/first-words-wall-ride.ts']
for f in OWN:
    if not os.path.exists(f'{G}/src/{f}'): bad.append(f'{f}: not in the checkout')
# (the lines of round 1 in sky-surf.ts are landed; this only makes sure of them)
if "m.tryWallRide()" not in File('city/sky-surf.ts').t: bad.append('city/sky-surf.ts: the wall ride\'s own lines (landed in c26b73c) are not in this copy')

# 2. ZM1's clips (his landing may have brought the line already)
CLIPS = 'characters/zip-ride-clips.json'; L = File('people/clip-library.ts')
if 'zipRide:' in L.t: places.append('src/people/clip-library.ts  names the surfing clips already')
else: L.swap("  zipV5: '/characters/zip-v5-clips.json' } as const;", "  zipRide: '/characters/zip-ride-clips.json',   // (task ZM1, LW1-R19) on a board: SurfRide, SurfToes, SurfHeels, SurfTuck, SurfJoy, each + L or R for the side ahead\n  zipV5: '/characters/zip-v5-clips.json' } as const;", 'the surfing clips, named')
if not os.path.exists(f'{G}/public/{CLIPS}'): bad.append(f'public/{CLIPS}: not in the checkout')

# 3. the court is quiet while he rides
P = File('city/play.ts')
if 'wallQuiet' in P.t: places.append('src/city/play.ts  is quiet on the wall already')
else:
    P.swap("  let hushed = false, hushShown = false;", "  let hushed = false, hushShown = false, wallQuiet = false;   // (task LW1: the last)", 'the quiet, kept')
    P.swap("      if (phase === 'all' && $.pageState === 'waiting') {", "      { const w = !!(window as any).__vlRun?.wall?.riding; if (w !== wallQuiet) wallQuiet = hushed = w; }   // (task LW1, LW1-D5) on the wall of water the court's tags and marks stand down\n      if (phase === 'all' && !wallQuiet /* (task LW1) */ && $.pageState === 'waiting') {", 'the page waits, the marks stand down')

if bad: print('lw1-wire-split: nothing was written:'); [print('  ' + b) for b in bad]; sys.exit(1)
print('  ' + '\n  '.join(places))
print('lw1-wire-split: RD1\'s wall is in this copy' if os.path.exists(f'{R}/run/wall-way.ts') else 'lw1-wire-split: RD1\'s wall is NOT in this copy yet: run rd1-split-wire.py <copy>/src wall as well')
if CHECK: print('lw1-wire-split: --check, nothing written'); sys.exit(0)
L.save(); P.save()
for f in OWN: shutil.copyfile(f'{G}/src/{f}', f'{R}/{f}'); print('lw1-wire-split: this task\'s own, whole: src/' + f)
pub = os.path.dirname(R) + '/public'   # (a copy whose public is a link to the checkout's has the file already, and nothing is written through the link)
if os.path.exists(f'{pub}/{CLIPS}'): print(f'lw1-wire-split: public/{CLIPS} is there')
elif os.path.isdir(f'{pub}/characters'): shutil.copyfile(f'{G}/public/{CLIPS}', f'{pub}/{CLIPS}'); print(f'lw1-wire-split: added public/{CLIPS}')
else: print(f'lw1-wire-split: this copy has no public folder beside src: its build must take public/{CLIPS} from the checkout')
