"""(task FR1) the far shore's lines for city/court-place.ts, put into the BUILD COPY only (never the checkout).
python fr1-wire.py <copy>/src            puts them in
python fr1-wire.py --check <any>/src     writes nothing: says whether every place is there (today's checkout may be asked)
Each place is found by its own text; if it is not there exactly once, nothing is written."""
import re, sys
CHECK = '--check' in sys.argv; R = [a for a in sys.argv[1:] if a != '--check'][0].replace('\\', '/')
if not CHECK and '_scratch_review' not in R: sys.exit('fr1-wire: this is not a build copy: ' + R)
p = R + '/city/court-place.ts'; t = open(p, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in t else '\n'
if 'buildFarShore' in t: print('fr1-wire: court-place.ts builds the far shore already'); sys.exit(0)
imp = re.findall(r"import \{[^}\n]*\bbuildShore\b[^}\n]*\} from './court-paint';[^\n]*\n", t)
old = re.findall(r"stats\.shore = (buildShore\(wall, [^\n]*?, root\));", t)
mini = re.findall(r"  const minis = Promise\.all\([^\n]*\n", t); wait = re.findall(r"const mini = await minis;", t)
if [len(imp), len(old), len(mini), len(wait)] != [1, 1, 1, 1]: sys.exit(f'fr1-wire: the import is there {len(imp)} times, the call {len(old)}, the small models {len(mini)}, the wait for them {len(wait)}. Nothing was written.')
for f, w in (('kit/wall-spray.ts', 'export const lakeWallAddOns'), ('kit/water.ts', 'waterLight'), ('city/far-shore.ts', 'export function buildFarShore'), ('worlds/first-words-far-shore.ts', 'export const FAR_SHORE')):
    if w not in open(f'{R}/{f}', encoding='utf8').read(): sys.exit(f'fr1-wire: {f} has no `{w}`. Nothing was written.')
if CHECK: print('fr1-wire: every place is there; nothing written'); sys.exit(0)
has = lambda n: re.search(r'import \{[^}]*\b' + n + r'\b[^}]*\} from', t)   # (a turn before this one may have brought a name in already)
t = t.replace(imp[0], imp[0] + nl.join([l for l in [
    "import { buildFarShore, landIntoAir } from './far-shore';   // (task FR1)",
    "import { FAR_SHORE } from '../worlds/first-words-far-shore';   // (task FR1)",
    None if has('lakeWallAddOns') else "import { lakeWallAddOns } from '../kit/wall-spray';   // (task FR1)",
    None if has('waterLight') else "import { waterLight } from '../kit/water';   // (task FR1)",
    "const OLD_SHORE = new URLSearchParams(location.search).get('shore') === 'old';   // (task FR1) ?shore=old: the tiles and the town as they were",
    "if (!OLD_SHORE) lakeWallAddOns.push(w => { landIntoAir(w, FAR_SHORE); });   // (task FR1)", ''] if l is not None]))
# (review FR1-R3) the new shore needs no model: it is built at once, not after the old one's small models, which only the old one loads
t = t.replace(mini[0], mini[0].replace('const minis = Promise.all(', 'const minis: Promise<T.Object3D[]> = !OLD_SHORE ? Promise.resolve([]) : Promise.all(').rstrip('\r\n') + '   // (task FR1)' + nl
              + "  if (!OLD_SHORE) try { stats.shore = buildFarShore(wall, root, { data: FAR_SHORE, tier: o.tier, sun: waterLight.uSunDir }).stats as any; } catch (e) { console.warn('[city] far shore', e); }   // (task FR1)" + nl)
t = t.replace(f'stats.shore = {old[0]};', f'if (OLD_SHORE) stats.shore = {old[0]};   // (task FR1)')
open(p, 'w', encoding='utf8', newline='').write(t); print('fr1-wire: wired in the copy')
