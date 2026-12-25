# (task JB1) wire scripts that stop beside another task's lines, run with the few texts changed that the other task has moved. For the joined copy only.
#   python jb1-glue.py <copy>/src sy1|rd1|jg1|af1|pt1|ft1|sv1 [more words for that script]
# Their own files are not touched: the script is read, the texts below are replaced in it (each must be there exactly once, or this stops), and it runs.
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent; src, what, more = sys.argv[1], sys.argv[2], sys.argv[3:]
if '_scratch_review' not in str(pathlib.Path(src).resolve()): sys.exit('jb1-glue: this is not a build copy: ' + src)
G = {
  # SY1 after JN1 and RD1: JN1 has given `lastMade` its setter already, and RD1 has written behind `const one`
  'sy1': ('sy1-split-wire.py', [
    ('  ("  readonly lastMade: Thing | null;", "  lastMade: Thing | null;   // (task SY1: the talk sets it)"),\n', ''),
    ('  ("    get lastMade() { return lastMade; }, modsOf,", "    get lastMade() { return lastMade; }, set lastMade(v) { lastMade = v; }, /* (task SY1) */ modsOf,"),\n', ''),
    ('("    const one = { ...r, count: 1 } as FreeRead;\\n", "    const one = { ...r, count: 1 } as FreeRead; if (as) t.natures = as.natures;" + M + "\\n"),', '("    const one = { ...r, count: 1 } as FreeRead; Object.assign(t,", "    const one = { ...r, count: 1 } as FreeRead; if (as) t.natures = as.natures; /* (task SY1) */ Object.assign(t,"),'),
  ]),
  # RD1 where PB1 lands the rail: RD1's three texts of the opening go
  'rd1': ('rd1-split-wire.py', [
    ("    if '(task PB1)' not in F.t: F.swap('blockers.push(", "    if False: F.swap('blockers.push("),
    ("    if '(task PB1)' not in F.t: F.swap('buildBalustrade(", "    if False: F.swap('buildBalustrade("),
    ("    if 'to: [1.2, -11.86]' not in C.t: C.swap(", "    if False: C.swap("),
  ]),
  # JG1 after RD1: on the wall of water the stick is the ride's, so the leap lets go of him there too; its own two lines stand behind that test
  'jg1': ('jg1-wire.py', [
    ('  ("function move(dt:number){pushOn=false;if(ridePos){", "function move(dt:number){pushOn=false;const leapX=', '  ("function move(dt:number){pushOn=false;if(story?.wallRiding){", "function move(dt:number){pushOn=false;if(story?.wallRiding){" + M + "leapPlace?.release();"),\n  ("they and the stick are the ride\'s */if(ridePos){", "they and the stick are the ride\'s */const leapX='),
  ]),
  # FT1's new walk opt-in for the joined copy (supervisor, 24 December): `stride=1` turns it on, today's walk is the default
  'ft1': ('ft1-wire.py', [("get('stride')==='0'?null:createStride", "get('stride')!=='1'?null:createStride"), ('?stride=0: the walk before it, one pace at once', '?stride=1 turns it on in the joined copy (task JB1); without it the walk before it')]),
  # PT1 without its probe's handle (supervisor, 24 December)
  'pt1': ('pt1-wire.py', [(' (window as any).__pt1 = { tree: t, old: obj };', '')]),
  # AF1 after MI1 and CT1: `come(why)`; and as he goes his leaves and the town's own minute both begin
  'af1': ('af1-wire.py', [
    ('("  readonly come: () => void;\\n}\\n", "  readonly come: () => void;\\n', '("  readonly come: (why?: Comes | \'asked\') => void;   // (task MI1)\\n}\\n", "  readonly come: (why?: Comes | \'asked\') => void;   // (task MI1)\\n'),
    ('("    if (id === \'after\') { if ($.W) $.W.show(0); $.state.gaze = null;", "    if (id === \'after\') { leaves.leave(); /* (task AF1) */ $.state.gaze = null;"),',
     '("    if (id === \'after\') { $.townLife?.after(); /* (task CT1) */ if ($.W) $.W.show(0); $.state.gaze = null;", "    if (id === \'after\') { leaves.leave(); /* (task AF1) */ $.townLife?.after(); /* (task CT1) */ $.state.gaze = null;"),'),
  ]),
  # SV1: UI1 has mended this line of the title already (supervisor, 25 December): that one swap goes
  'sv1': ('sv1-wire.py', [("swap(n, 'act(g => { if (saved) g.resume(saved.at); lab.lifted(); });', 'act(g => lab.lifted(() => { if (saved) g.resume(saved.at); })); /* (task SV1, FS1-R13) */')", '')]),
}
name, pairs = G[what]; s = (here / name).read_text(encoding='utf-8')
for a, b in pairs:
    if s.count(a) != 1: sys.exit(f'jb1-glue: {name} has changed: found {s.count(a)} times, wanted 1: {a[:140]}')
    s = s.replace(a, b)
sys.argv = [str(here / name), src, *more]
exec(compile(s, str(here / name), 'exec'), {'__name__': '__main__', '__file__': str(here / name)})
