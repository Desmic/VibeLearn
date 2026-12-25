"""(task JB1) where the workers' wiring scripts meet: text only, no build, no type check, no game.
python tools/probes/jb1-meet.py [--split <folder with a split src>] [--pairs mi1,ct1,...] [--order mi1,ct1,jn1,rd1]
  Copies the files the scripts name out of the checkout into _scratch_review/jb1/dry/, runs every script there on its own, in pairs (both ways round)
  and in the asked order, and writes _scratch_review/jb1/dry/meet.txt:
    1 which script still finds its texts in the checkout as it stands (time of the script beside it)
    2 where two of them change the same line, and whether the changed letters themselves overlap
    3 which one stops when it comes second, and code of the first that ends up behind the second's // comment (nothing stops, nothing works)
    4 in which new file each changed line lies after the split (found by its text, `$.` left out)
    5 the scripts that are ready for split files, tried on the split folder
  It reads the checkout and the split folder and writes only under _scratch_review/jb1/dry/."""
import sys, re, io, os, pathlib, difflib, contextlib, runpy, time, json
sys.stdout.reconfigure(encoding='utf-8')
P = pathlib.Path(__file__).resolve().parent; G = P.parent.parent; ROOT = G.parent.parent
DRY = ROOT / '_scratch_review/jb1/dry'; SRC = G / 'src'
arg = lambda n, d: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
SPLIT = pathlib.Path(arg('--split', str(ROOT / '_scratch_review/sp1/day-27a6779/committed-new/src'))).resolve()
ALL = 'mi1 ct1 jn1 rd1 sy1 pb1 af1 gt2 zp1 hn1 jg1 tq1 wl2 as1 fg1 in1 fm1'.split()
PAIRS = arg('--pairs', ','.join(ALL)).split(','); ORDER = arg('--order', 'mi1,ct1,jn1,rd1').split(',')
READY = {'jn1-split': 'jn1-wire-split.py', 'rd1-split': 'rd1-split-wire.py', 'wl2': 'wl2-wire.py'}
out = []
def say(s=''): out.append(s)
rd = lambda p: p.read_bytes().decode('utf-8').replace('\r\n', '\n')

def script(w): return P / READY[w] if w in READY and w != 'wl2' else P / f'{w}-wire.py'
def names(w):
    t = script(w).read_text(encoding='utf-8'); got = {m for m in re.findall(r"['\"]([\w./-]+\.ts)['\"]", t)}
    if 'glob' in t: got |= {'city/' + p.name for p in (SRC / 'city').glob('play*.ts')}
    return got
FILES = sorted(set().union(*[names(w) for w in ALL]))

def tree(where, base):
    """the named files as a dict, then on disk; only files the scripts name"""
    for f, b in base.items():
        p = where / f; p.parent.mkdir(parents=True, exist_ok=True)
        if not p.exists() or p.read_bytes() != b: p.write_bytes(b)
def load(where, files): return {f: (where / f).read_bytes() for f in files if (where / f).is_file()}

def run(w, base):
    """the script on a copy of base; gives (what it made or None, its last words)"""
    home = DRY / ('fm1-copy' if w == 'fm1' else 'copy'); src = home / 'src'; tree(src, base)
    keep, sys.argv = sys.argv, [str(script(w)), str(home if w == 'fm1' else src)]; buf = io.StringIO(); stop = None
    try:
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf): runpy.run_path(str(script(w)), run_name='__main__')
    except SystemExit as e:
        if e.code not in (None, 0): stop = str(e.code)
    except Exception as e: stop = f'{type(e).__name__}: {e}'
    finally: sys.argv = keep
    text = buf.getvalue().strip()
    if stop is not None: return None, (text + '\n' + stop).strip()
    return load(src, base), text

mark = re.compile(r'\s*//\s*\(task \w+\)\s*$')
def spans(a, b):
    """[(first line, last line (exclusive), from, to, new text)] of what b changed in a; from/to are letters within a single changed line"""
    A, B = a.split('\n'), b.split('\n'); got = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == 'equal': continue
        if tag == 'replace' and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                x, y = A[i1 + k], mark.sub('', B[j1 + k]) if not mark.search(A[i1 + k]) else B[j1 + k]
                n = 0
                while n < min(len(x), len(y)) and x[n] == y[n]: n += 1
                m = 0
                while m < min(len(x), len(y)) - n and x[-1 - m] == y[-1 - m]: m += 1
                got.append((i1 + k, i1 + k + 1, n, len(x) - m, B[j1 + k]))
        else: got.append((i1, i2, 0, max((len(l) for l in A[i1:i2]), default=0), '\n'.join(B[j1:j2])))
    return got
def changes(base, made): return {f: spans(base[f].decode('utf-8').replace('\r\n', '\n'), made[f].decode('utf-8').replace('\r\n', '\n')) for f in base if made[f] != base[f]}

# code after somebody's mark on one line, with another // behind it: it was code before the second script came
buried = re.compile(r'//(?:(?!//).)*?\(task (\w+)[^)]*\)((?:(?!//).)*?[;={}(](?:(?!//).)*)(?=//|$)')
def swallowed(made, *alone):
    was = set().union(*[set(t.decode('utf-8').split('\n')) for m in alone for t in m.values()]); got = []
    for f, b in made.items():
        for i, l in enumerate(b.decode('utf-8').split('\n')):
            if l in was: continue
            m = buried.search(l)
            if m and re.search(r'\w\s*(\+\+|=[^=>]|\()|;\s*\w', m.group(2)): got.append((f, i + 1, m.group(2).strip()[:200]))
    return got

base = load(SRC, FILES); say(f'jb1-meet, {time.strftime("%d %b %Y %H:%M")}. Text only. Files read from the checkout: {len(base)}. Split folder: {SPLIT}')
say('Named by a script and not in the checkout: ' + (', '.join(f for f in FILES if f not in base) or 'none'))
when = lambda p: time.strftime('%d %b %H:%M', time.localtime(p.stat().st_mtime))
say('\n== 1. each script alone, on the checkout as it stands'); alone, moved = {}, {}
for w in ALL:
    m, t = run(w, base); alone[w] = m
    if m is None: say(f'  STOPS {w} ({when(script(w))}): ' + ' | '.join(t.split('\n'))[-600:]); continue
    moved[w] = changes(base, m); say(f'  goes  {w} ({when(script(w))}): ' + ', '.join(f'{f} {len(s)}' for f, s in moved[w].items()))

say('\n== 2. the same line of the checkout changed by two'); n2 = 0
W = [w for w in ALL if w in moved]
for i, a in enumerate(W):
    for b in W[i + 1:]:
        for f in moved[a].keys() & moved[b].keys():
            for x in moved[a][f]:
                for y in moved[b][f]:
                    lines = x[0] < y[1] and y[0] < x[1]; both_in = x[0] == x[1] == y[0] == y[1]
                    if not (lines or both_in): continue
                    kind = 'put in at the same place' if both_in else 'the SAME letters' if (x[2] < y[3] and y[2] < x[3]) or (x[2], x[3]) == (y[2], y[3]) else 'other letters of the line'
                    n2 += 1; l = base[f].decode('utf-8').replace('\r\n', '\n').split('\n')[x[0]]; lo = max(0, min(x[2], y[2]) - 30)
                    say(f'  {a} x {b}  {f}:{x[0] + 1}  {kind}\n      was: {l[lo:lo + 170].strip()}')
say(f'  ({n2} places)')

say('\n== 3. one after the other (first, second)')
for a in PAIRS:
    for b in PAIRS:
        if a == b or a not in moved or b not in moved or not (moved[a].keys() & (moved[b].keys() | names(b))): continue
        m, t = run(b, alone[a])
        if m is None: say(f'  {a} then {b}: {b} STOPS: ' + ' | '.join(t.split('\n'))[-330:]); continue
        for f, l, s in swallowed(m, alone[a], alone[b]): say(f'  {a} then {b}: NOTHING STOPS, but this is now a comment, {f}:{l}: {s}')

say('\n== 3b. in the order ' + ', '.join(ORDER)); cur = base
for w in ORDER:
    m, t = run(w, cur)
    if m is None: say(f'  {w} STOPS (left out, the rest goes on): ' + ' | '.join(t.split('\n'))[-600:]); continue
    say(f'  {w} goes in'); sw = swallowed(m, cur, alone.get(w) or {}); cur = m
    for f, l, s in sw: say(f'     now a comment, {f}:{l}: {s}')

say('\n== 4. where each changed line lies after the split')
flat = lambda l: re.sub(r'\s+', '', l.replace('$.', '')); book = {}
if SPLIT.is_dir():
    parts = [p for d in ('.', 'city', 'run', 'worlds') for p in (SPLIT / d).glob('*.ts') if re.match(r'(first-run|play.*|first-words-(play|run).*)\.ts$', p.name) or d == 'run']
    for p in parts:
        for i, l in enumerate(rd(p).split('\n')): book.setdefault(flat(l), []).append(f'{p.relative_to(SPLIT).as_posix()}:{i + 1}')
    for w in W:
        for f, ss in moved[w].items():
            if not re.match(r'(first-run|city/play|worlds/first-words-(play|run))\.ts$', f): continue
            A = base[f].decode('utf-8').replace('\r\n', '\n').split('\n')
            for x in ss:
                k = x[0]; l = A[k]
                while len(flat(l)) < 6 and k + 1 < len(A): k += 1; l = A[k]
                at = book.get(flat(l)); near = '' if at else next((' (the line after it: ' + ', '.join(book[flat(q)][:2]) + ')' for q in A[k + 1:k + 9] if len(flat(q)) > 12 and flat(q) in book), '')
                say(f'  {w} {f}:{x[0] + 1} -> {", ".join(at[:3]) if at else "not word for word there" + near}   {l.strip()[:90]}')
say('\n== 5. the scripts made for split files, on the split folder')
if SPLIT.is_dir():
    b5 = {p.relative_to(SPLIT).as_posix(): p.read_bytes() for p in SPLIT.rglob('*.ts') if p.is_file()}
    for order in (['jn1-split'], ['rd1-split'], ['wl2'], ['jn1-split', 'rd1-split'], ['rd1-split', 'jn1-split']):
        cur = b5
        for w in order:
            m, t = run(w, cur); say(f'  {" then ".join(order)}: {w} ({when(script(w))}) ' + ('goes in' if m is not None else 'STOPS: ' + ' | '.join(t.split('\n'))[-1500:]))
            if m is None: break
            cur = m
DRY.mkdir(parents=True, exist_ok=True); (DRY / 'meet.txt').write_text('\n'.join(out) + '\n', encoding='utf-8'); print('written', DRY / 'meet.txt', len(out), 'lines')
