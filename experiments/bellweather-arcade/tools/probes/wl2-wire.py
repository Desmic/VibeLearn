"""(task WL2) the lines that put the door of the way, the swifts and the animal into the game, and take the old boards off the court's gate.
For the split files (24 December). Its place in the joined build: after SY1, AF1, GT2, ZP1 and IM1.
  python wl2-wire.py <copy>/src            into a build copy (refuses anything outside _scratch_review)
  python wl2-wire.py --check <any>/src     finds every place and writes nothing
Each place is found by its own text; if one is not there exactly once, it names it and nothing is written. Run twice, it says so and stops.
The rail's opening is PB1's; this script does not touch it."""
import sys, os
check = '--check' in sys.argv; R = [a for a in sys.argv[1:] if a != '--check'][0].replace('\\', '/').rstrip('/')
if not check and '_scratch_review' not in R: sys.exit('wl2-wire: this is not a build copy: ' + R)
T, bad = {}, []
def read(f):
    if f not in T: T[f] = open(f'{R}/{f}', encoding='utf8', newline='').read()
    return T[f]
def put(f, old, new, what):
    n = read(f).count(old)
    if n != 1: bad.append(f'"{what}" in {f}: its text is there {n} times: {old[:110]!r}'); return
    nl = '\r\n' if '\r\n' in T[f] else '\n'; T[f] = T[f].replace(old, new.replace('\n', nl)); print('wl2-wire: found', what, '->', f)
P = 'city/play.ts'
if '(task WL2) the door of the way' in read(P): sys.exit('wl2-wire: these lines are in already; nothing written')
put(P, "import { buildProblems, type PlayProblems } from './play-problems';", "import { buildWayDoor } from './way-door'; import { buildSwifts } from './swifts'; import { buildGroundAnimal } from './ground-animal'; import { creatureSound } from './living-sounds';   // (task WL2)\nimport { buildProblems, type PlayProblems } from './play-problems';", 'the imports')
api = "  const api = {\r\n" if '\r\n' in read(P) else "  const api = {\n"
put(P, api, """  // (task WL2) the door of the way, the swifts, the animal; ?wl2=0 leaves them out
  const wl2 = params.get('wl2') === '0' ? null : (() => {
    let old: T.Object3D | null = null; const said: string[] = [];
    const quiet = () => (window as any).__vlRun?.phase === 'scene' || phase !== 'all';
    const heard = (who: string, what: string, at: T.Vector3) => { creatureSound(who, what, at); said.push(`${$.clock.toFixed(1)} ${who} ${what} ${at.x.toFixed(1)},${at.y.toFixed(1)},${at.z.toFixed(1)}`); if (said.length > 60) said.shift(); };
    const wayDoor = buildWayDoor({ root, ground: $.g, old: () => old ??= root.getObjectByName('warden-door') ?? null, how: () => $.problems.find(P => P.p.id === 'door')?.how ?? '', solid: o.solid });
    const swifts = buildSwifts({ root, camera: () => o.camera, zip: o.zip, ground: $.g, tier: o.tier, quiet, still: () => !!(window as any).__vlFilm?.playing, onSound: heard });
    const animal = buildGroundAnimal({ root, zip: o.zip, ground: $.g, walkable: o.walkable, quiet, onSound: heard });
    return (window as any).__wl2 = { wayDoor, swifts, animal, said, tick(dt: number) { wayDoor.tick(dt); swifts.tick(dt); animal.tick(dt); } };
  })();
  const api = {
""", 'the three, before the play\'s api')
put(P, "settleTick: (dt: number) => {", "settleTick: (dt: number) => { wl2?.tick(dt); /* (task WL2) */", 'their tick in a directed scene')
put(P, "$.tickProblems(dt);", "$.tickProblems(dt); wl2?.tick(dt); /* (task WL2) */", 'their tick in the play')
put('city/play-resume.ts', "  // (task SW3) ?pf3=gap:", """  // (task WL2) ?stand=shut-door: after the loss, the dark solved, he stands before the shut door of the way
  if ($.params.get('stand') === 'shut-door') $.later(1.5, () => { $.lose(); $.pageState = 'read'; $.groundPage?.removeFromParent(); $.met.add('kite'); $.met.add('bird'); $.phase = 'words';
    for (const P of $.problems) if (P.p.id === 'dark') { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } o.ride(new T.Vector3(2.5, $.g(), -8), 0); $.later(.1, () => o.ride(null)); });
  // (task SW3) ?pf3=gap:""", 'the start before the shut door')
put('main.ts', "const sayings=storyOn&&facadeStudy&&paintedParams.get('sayings')!=='0'?", "const sayings=storyOn&&facadeStudy&&paintedParams.get('sayings')!=='0'&&(paintedParams.get('level')!=='city'||paintedParams.get('sayings')==='1')/* (task WL2) the old game's boards are not in the first level; sayings=1 shows them */?", 'the old boards')
if bad: sys.exit('wl2-wire: NOTHING WRITTEN. ' + '\n  '.join(bad))
if check: print('wl2-wire: --check: all found; nothing written'); sys.exit(0)
for f, t in T.items(): open(f'{R}/{f}', 'w', encoding='utf8', newline='').write(t)
print('wl2-wire: written')
