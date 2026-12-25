# (task JB1) the whole order of the joined copy, tried on TEXT only: no types, no build. A script that stops is put back as if it had not run, and the next one goes on.
#   python jb1-chain.py <a split src under _scratch_review> <folder to work in> [steps, in order]      result: <folder>/chain.txt, last line CHAIN DONE
# With --alone first: every script that has a --check of its own is also run with it, alone, against <a split src> (nothing is written there): <folder>/alone.txt
import sys, pathlib, shutil, subprocess, os
alone = '--alone' in sys.argv; A = [a for a in sys.argv[1:] if a != '--alone']
frm, work = pathlib.Path(A[0]).resolve(), pathlib.Path(A[1]).resolve(); here = pathlib.Path(__file__).resolve().parent
assert '_scratch_review' in str(work) and '_scratch_review' in str(frm)
src = work / 'src'
ORDER = 'tq1-tiers jb1-mi1-ct1 jn1-split rd1-split lw1-split pb1-split as1-split sy1-glue af1-glue gt2 zp1 wl2 in1 qi1 mw1-split du1 jg1-glue hn1 ft1-glue lt1 tq1-cloud fg1 pt1-glue tq1-crown tn1 gp1 fr1 or1 hp1 as4 jb1-mend sv1'
def script(s):   # the same names as in jb1-build.sh
    if s.startswith('jb1-'): return [s + '.py']
    if s.startswith('tq1-'): return ['tq1-wire.py', s[4:]]   # (crown only with PT1's tree)
    if s == 'as4': return ['../../../../_scratch_review/as4/thistle/wire.py']
    if s.endswith('-glue'): return ['jb1-glue.py', s[:-5]]
    if s in ('rd1-split', 'sy1-split', 'mw1-split'): return [s + '-wire.py']
    if s.endswith('-split'): return [s[:-6] + '-wire-split.py']
    return [s + '-wire.py']
steps = A[2:] or ORDER.split(); env = {**os.environ, 'PYTHONUTF8': '1', 'PYTHONDONTWRITEBYTECODE': '1'}
def run(c, at, *more): return subprocess.run([sys.executable, str(here / c[0]), str(at), *c[1:], *more], capture_output=True, text=True, encoding='utf-8', env=env)
work.mkdir(parents=True, exist_ok=True)
if alone:
    out = []
    for s in steps:
        c = script(s)
        if s.endswith('-glue'): c = script(s[:-5] + ('-split' if s == 'sy1-glue' else ''))   # (the owner's own script)
        if '--check' not in (here / c[0]).read_text(encoding='utf-8'): out.append(f'{s}: {c[0]} has no --check'); continue
        r = run(c, frm, '--check'); out.append(f'{s}: {c[0]} --check: ' + ('OK' if not r.returncode else 'STOPS\n' + '\n'.join('       ' + x[:260] for x in (r.stdout + r.stderr).strip().split('\n')[-6:])))
        (work / 'alone.txt').write_text('\n'.join(out) + '\n', encoding='utf-8')
    (work / 'alone.txt').write_text('\n'.join(out) + '\nALONE DONE\n', encoding='utf-8')
shutil.copytree(frm, src, dirs_exist_ok=True); (work / 'public' / 'characters').mkdir(parents=True, exist_ok=True)
seen = {}
def read():   # a file is read again only when its time or size has changed
    now = {}
    for p in src.rglob('*'):
        if p.suffix not in ('.ts', '.json'): continue
        st = p.stat(); k = (st.st_mtime_ns, st.st_size); old = seen.get(p); now[p] = old[1] if old and old[0] == k else p.read_bytes(); seen[p] = (k, now[p])
    return now
now, log = read(), []
for s in steps:
    r = run(script(s), src); new = read()
    if r.returncode:
        for p, b in new.items():
            if p not in now: p.unlink()
            elif now[p] != b: p.write_bytes(now[p])
        now = read(); log.append(f'STOPS  {s}\n' + '\n'.join('       ' + x[:330] for x in (r.stdout + r.stderr).strip().split('\n')[-14:]))
    else: log.append(f'goes in  {s}: ' + ', '.join(sorted(str(p.relative_to(src)).replace('\\', '/') for p in new if new[p] != now.get(p)))); now = new
    (work / 'chain.txt').write_text('\n'.join(log) + '\nEND of what ran so far\n', encoding='utf-8')
(work / 'chain.txt').write_text('\n'.join(log) + '\nCHAIN DONE\n', encoding='utf-8'); print('\n'.join(log))
