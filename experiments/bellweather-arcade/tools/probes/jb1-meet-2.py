"""(task JB1) what jb1-meet.py could not try on 23 Dec: MI1's script and PB1's stop on today's checkout, so none of their pairs were run. Text only: no build, no game.
python tools/probes/jb1-meet-2.py   -> _scratch_review/jb1/dry/meet-2.txt
MI1's script is run from a scratch copy in which its ONE stale text (WL1 has since added a word to that line) is brought up to date; the owner's own script is not touched.
Everything is written under _scratch_review/jb1/dry/."""
import sys, re, io, pathlib, contextlib, runpy, time
sys.stdout.reconfigure(encoding='utf-8')
P = pathlib.Path(__file__).resolve().parent; G = P.parent.parent; ROOT = G.parent.parent; SRC = G / 'src'
DRY = ROOT / '_scratch_review/jb1/dry'; HOME = DRY / 'copy-2'; SPLIT = ROOT / '_scratch_review/sp1/day-27a6779/committed-new/src'
out = [f'jb1-meet-2, {time.strftime("%d %b %Y %H:%M")}. Text only.']
def say(s): out.append(s)
t = (P / 'mi1-wire.py').read_text(encoding='utf-8'); old, new = 'placeWhole(A, s, props), p = w.p', 'placeWhole(A, s, props, isGrave(word)), p = w.p'
assert t.count(old) == 2, t.count(old); mi1 = DRY / 'mi1-wire-fresh.py'; mi1.write_text(t.replace(old, new), encoding='utf-8')
S = {'mi1': mi1, **{w: P / f'{w}-wire.py' for w in 'ct1 jn1 rd1 pb1 sy1 af1 zp1 tq1 hn1 jg1 fg1'.split()}, 'jn1-split': P / 'jn1-wire-split.py', 'rd1-split': P / 'rd1-split-wire.py'}
files = set()
for w, p in S.items(): files |= set(re.findall(r"['\"]([\w./-]+\.ts)['\"]", p.read_text(encoding='utf-8')))
base = {f: (SRC / f).read_bytes() for f in sorted(files) if (SRC / f).is_file()}
def run(w, b):
    src = HOME / 'src'
    for f, x in b.items():
        p = src / f; p.parent.mkdir(parents=True, exist_ok=True)
        if not p.exists() or p.read_bytes() != x: p.write_bytes(x)
    keep, sys.argv = sys.argv, [str(S[w]), str(src)]; buf = io.StringIO(); stop = None
    try:
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf): runpy.run_path(str(S[w]), run_name='__main__')
    except SystemExit as e: stop = None if e.code in (None, 0) else str(e.code)
    except Exception as e: stop = f'{type(e).__name__}: {e}'
    finally: sys.argv = keep
    if stop is not None: return None, (buf.getvalue() + stop).strip().replace('\n', ' | ')
    return {f: (src / f).read_bytes() for f in b}, ''
def line(b, f, text): return [l.strip() for l in b[f].decode('utf-8').split('\n') if text in l]
def chain(b, *ws):
    for i, w in enumerate(ws):
        m, why = run(w, b)
        if m is None: say(f'  {" > ".join(ws)}: {w} STOPS: {why[-420:]}'); return None
        b = m
    say(f'  {" > ".join(ws)}: nothing stops'); return b
say('\n== on the checkout as it stands (MI1 with its one text brought up to date)')
for ws in (['mi1'], ['mi1', 'ct1'], ['ct1', 'mi1'], ['mi1', 'jn1'], ['jn1', 'mi1'], ['mi1', 'af1'], ['mi1', 'sy1'], ['sy1', 'mi1'], ['mi1', 'zp1'], ['mi1', 'tq1'], ['mi1', 'ct1', 'jn1', 'rd1'],
           ['jn1', 'pb1'], ['jn1', 'pb1', 'rd1'], ['jn1', 'rd1', 'pb1'], ['jg1', 'fg1'], ['rd1', 'jg1'], ['jg1', 'rd1']):
    m = chain(base, *ws)
    if m and 'mi1' in ws and 'ct1' in ws:
        for l in line(m, 'city/play.ts', 'const r = readRow(row);'): say('      the row line reads: ' + l)
        for l in line(m, 'first-run.ts', 'town?.stop()') + line(m, 'first-run.ts', 'welcome?.tick(dt); morning(dt)'): say('      first-run: ' + l[:330])
say('\n== on the split files: what MI1 and CT1 leave there, then JN1 and RD1')
sp = {p.relative_to(SPLIT).as_posix(): p.read_bytes() for p in SPLIT.rglob('*.ts')}
def swap(b, f, a, c):
    x = b[f].decode('utf-8'); n = x.count(a); say(f'  put by hand into {f}: found {n}'); return {**b, f: x.replace(a, c).encode('utf-8')}
k = "if (head && !isThing(head)) { makeCreature(head, mods); return; }"
ct = swap(sp, 'city/play-making.ts', k, "if (head && !isThing(head)) { makeCreature(head, mods); beside(); /* (task CT1) */ return; }"); chain(ct, 'jn1-split'); chain(ct, 'rd1-split')
k = "  const goes = (t: Thing) =>"
mi = swap(sp, 'city/play-page.ts', k, "  const mi1Probe = (t: Thing) => PLAY_PAGE.catches.find(c => meets(t.props, c.when, { ...t.facts }));\n" + k); chain(mi, 'jn1-split')
(DRY / 'meet-2.txt').write_text('\n'.join(out) + '\n', encoding='utf-8'); print('written')
