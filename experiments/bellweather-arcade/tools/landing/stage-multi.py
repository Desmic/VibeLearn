# (supervisor, 24 Dec 2026) Stage the changes of SEVERAL tasks in files that many tasks have edited: the batch form of stage.py.
# Many workers share one checkout and mark every line they change "(task XX1)". A landing that clears several tasks at once
# needs, for each shared file, the last commit's copy plus the changes of the cleared tasks and nothing of the tasks that are held.
# Run from the repo root:
#   PYTHONIOENCODING=utf-8 python experiments/bellweather-arcade/tools/landing/stage-multi.py dry|go <plan file>
#   ... dry|go <plan file> --diff <saved diff> --base <full id of the commit that diff was made against>
# Without --diff it reads the checkout as it is now. With --diff it stages what a SAVED diff holds: the lines the reviewers
# read, whatever the workers have mended in those files since (24 Dec: a worker mended a reviewed file twenty minutes after
# the reviewers' diff was written). A file that changed since is named; its newer lines stay in the checkout, unstaged.
# The plan file is tab-separated, one line a file (a line starting with # is a comment):
#   !unlanded <TAB> QM1,WL1,SUP,...     every task that has unlanded lines in the checkout (SUP = lines marked "(supervisor").
#                                       Which marks count is said here, never guessed: any other mark on an added line is an old
#                                       one that a rewritten line still carries. It counts as no mark, and all are printed.
#   <path from the repo root> <TAB> <tasks to take, comma-separated> <TAB> <rest: keep|drop|stop> <TAB> <mixed: keep|drop|stop>
#   rest  = what to do with a change that carries no mark of an unlanded task
#   mixed = what to do with a change that carries marks of a task to take AND of a task to leave
#   "stop" (the default for both) refuses the file in "go" and lists such changes, so that somebody reads them first.
# "dry" writes nothing and prints, per file, whose changes are where. "go" writes the index only; the working tree is never touched.
# A change is one unbroken run of removed and added lines: two tasks' edits on neighbouring lines are ONE change (that is
# "mixed"), and if one line carries two tasks' edits nothing can part them: write that file's index copy by hand (see stage.py).
# Several commits from one saved diff: each later plan line must again name the tasks already landed (the staged copy is the
# base plus every change taken so far); a file that would lose a change staged earlier is refused (the record is in
# _scratch_review/sup/stage-multi/). If a staging is given up (git reset), move that record aside by hand.
# It starts git five to seven times for the whole plan, not four times a file (on 24 Dec starting a program took a minute).
# Afterwards prove the staged tree by itself: idx-tsc.sh, then idx-start.sh.
import json, os, re, subprocess, sys

S = '_scratch_review/sup/stage-multi'
IDS = re.compile(r'[A-Z]{2,3}\d')
# "(task CM2, TS4-R14)" is CM2's line mending the defect TS4-R14: an id followed by -R14, -D2 or -L1 is a defect's name and
# no mark, except the first id after "task" (a worker naming its own row: "(task FS1-D5: the first key)")
GROUP = re.compile(r'\btasks? ([A-Z]{2,3}\d)((?:\s*(?:,|and|/|\+|&)\s*[A-Z]{2,3}\d(?!-[A-Z]?\d))*)')
BARE = re.compile(r'\(([A-Z]{2,3}\d)\)')

def die(msg): print('STOPPED: ' + msg); sys.exit(1)

def to_file(args, path, stdin=None):
    # git writes to a FILE, never into a pipe: on the full machine of 23 Dec a pipe out of git was cut short
    with open(path, 'wb') as f: r = subprocess.run(args, stdout=f, stderr=subprocess.PIPE, input=stdin)
    if r.returncode != 0: die(f'{" ".join(args[:4])} ... failed: {r.stderr.decode("utf-8", "replace")[:300]}')
    return open(path, 'rb').read()

def twice(args, name):
    a = to_file(args, f'{S}/{name}.1'); b = to_file(args, f'{S}/{name}.2')
    if a != b: die(f'two runs of {" ".join(args[:3])} gave different output; run it again')
    return a

def marks_of(lines):
    out = set()
    for l in lines:
        t = l.decode('utf-8', 'replace')
        for first, more in GROUP.findall(t): out.add(first); out.update(IDS.findall(more))
        out.update(BARE.findall(t))
        if re.search(r'\(supervisor\b', t): out.add('SUP')
    return out

def parse_diff(raw):
    """{path: [change]} from a unified diff with any number of context lines. A change is one unbroken run of removed and
    added lines: dict(os, ol, minus, plus, head, nonl), numbered as git -U0 would (ol 0: added after old line os)."""
    files, binary, st = {}, set(), dict(path=None, want=None, o=0, run=None, head='')
    def close():
        r = st['run']
        if r is not None:
            if r['minus']: r['ol'] = len(r['minus'])
            else: r['os'] -= 1; r['ol'] = 0
            files[st['path']].append(r); st['run'] = None
    def open_run():
        if st['run'] is None: st['run'] = dict(os=st['o'], ol=0, minus=[], plus=[], head=st['head'], nonl=False)
        return st['run']
    for line in raw.split(b'\n'):
        w = st['want']
        if w is not None and w[0] == 0 and w[1] == 0 and not line.startswith(b'\\'): close(); st['want'] = w = None
        if w is None:
            if line.startswith(b'diff --git '):
                m = re.match(rb'diff --git a/(.*) b/(.*)$', line.rstrip(b'\r'))
                if not m: die('a diff header this cannot read: ' + line[:120].decode('utf-8', 'replace'))
                st['path'] = m.group(2).decode('utf-8'); files[st['path']] = []; continue
            if st['path'] is None: continue
            if line.startswith(b'Binary files') or line.startswith(b'GIT binary patch'): binary.add(st['path']); continue
            m = re.match(rb'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', line)
            if m:
                ol = int(m.group(2)) if m.group(2) is not None else 1; nl = int(m.group(4)) if m.group(4) is not None else 1
                st['o'] = int(m.group(1)) + (1 if ol == 0 else 0); st['want'] = [ol, nl]; st['head'] = line.decode('utf-8', 'replace')[:60]
            continue
        c = line[:1]
        if c == b' ': close(); st['o'] += 1; w[0] -= 1; w[1] -= 1
        elif c == b'-': open_run()['minus'].append(line[1:]); st['o'] += 1; w[0] -= 1
        elif c == b'+': open_run()['plus'].append(line[1:]); w[1] -= 1
        elif c == b'\\':
            if st['run'] is not None: st['run']['nonl'] = True
            elif files[st['path']]: files[st['path']][-1]['nonl'] = True
        else: die(f'{st["path"]}: a line inside {st["head"]} that is neither kept, removed nor added: the diff is cut short or was changed')
        if w[0] < 0 or w[1] < 0: die(f'{st["path"]}: {st["head"]} holds more lines than its header says')
    close()
    if st['want'] is not None and (st['want'][0] or st['want'][1]): die(f'{st["path"]}: the diff ends inside {st["head"]} (cut short)')
    return files, binary

def apply(old_lines, hunks):
    out, pos = [], 0
    for h in hunks:
        start = h['os'] if h['ol'] == 0 else h['os'] - 1
        if start < pos: die('two changes overlap: this tool cannot stage that file')
        out += old_lines[pos:start]; pos = start + h['ol']; out += h['plus']
    return out + old_lines[pos:]

def cat_blobs(paths, rev):
    raw = to_file(['git', 'cat-file', '--batch'], f'{S}/cat.bin', stdin=''.join(f'{rev}:{p}\n' for p in paths).encode('utf-8'))
    out, i = {}, 0
    for p in paths:
        j = raw.index(b'\n', i); head = raw[i:j].decode('utf-8', 'replace'); i = j + 1
        if head.endswith(' missing'): out[p] = None; continue
        size = int(head.split()[-1]); out[p] = raw[i:i + size]; i += size + 1
    return out

def main():
    a, opts = sys.argv[1:], {}
    for k in ('--diff', '--base'):
        if k in a:
            i = a.index(k)
            if i + 1 >= len(a): die(f'{k} needs a value')
            opts[k] = a[i + 1]; del a[i:i + 2]
    if len(a) != 2 or a[0] not in ('dry', 'go'): die('usage: stage-multi.py dry|go <plan file> [--diff <saved diff> --base <full commit id>]')
    go, saved, base = a[0] == 'go', opts.get('--diff'), opts.get('--base', 'HEAD')
    if bool(saved) != ('--base' in opts): die('--diff and --base go together')
    if saved and not re.fullmatch(r'[0-9a-f]{40}', base): die('--base is the full 40-letter id of the commit the saved diff was made against')
    os.makedirs(S, exist_ok=True)
    plan, live = [], set()
    for n, l in enumerate(open(a[1], encoding='utf-8-sig').read().split('\n'), 1):
        l = l.rstrip('\r')
        if not l.strip() or l.startswith('#'): continue
        c = [x.strip() for x in l.split('\t')]
        if c[0] == '!unlanded':
            rest_of = ' '.join(c[1:]); live |= set(IDS.findall(rest_of)) | ({'SUP'} if 'SUP' in rest_of else set()); continue
        if len(c) < 2: die(f'plan line {n}: a path and the tasks, tab-separated')
        rest, mixed = (c[2] if len(c) > 2 and c[2] else 'stop'), (c[3] if len(c) > 3 and c[3] else 'stop')
        if rest not in ('keep', 'drop', 'stop') or mixed not in ('keep', 'drop', 'stop'): die(f'plan line {n}: rest and mixed are keep, drop or stop')
        plan.append(dict(path=c[0].replace('\\', '/'), tasks=set(IDS.findall(c[1])) | ({'SUP'} if 'SUP' in c[1] else set()), rest=rest, mixed=mixed))
    paths = [p['path'] for p in plan]
    if not plan: die('the plan names no file')
    if not live: die('the plan names no unlanded tasks (a line "!unlanded<TAB>QM1,WL1,SUP,..."): without it old marks cannot be told from new ones')
    for p in plan:
        if p['tasks'] - live: die(f'{p["path"]}: the plan takes {sorted(p["tasks"] - live)}, which its !unlanded line does not name')
    if len(set(paths)) != len(paths): die('a path is in the plan twice')
    for p in paths:
        if not os.path.isfile(p): die(f'not a file in the working tree: {p}')
    if saved:
        raw = open(saved, 'rb').read()
        moved = {x for x in to_file(['git', '-c', 'core.quotepath=off', 'diff', '--name-only', base, 'HEAD', '--'] + paths, f'{S}/moved.txt').decode('utf-8').split('\n') if x}
        rec_file = f'{S}/staged-from-{base[:12]}.json'
        record = json.load(open(rec_file, encoding='utf-8')) if os.path.isfile(rec_file) else {}
        print(f'from the saved diff {saved} ({len(raw)} bytes), made against {base[:12]}; {len(moved)} of the plan\'s files changed in commits since')
    else:
        raw = twice(['git', '-c', 'core.quotepath=off', 'diff', '-U0', 'HEAD', '--'] + paths, 'diff'); moved, record, rec_file = set(), {}, ''
    files, binary = parse_diff(raw)
    heads = cat_blobs(paths, base)
    modes = {}
    for l in to_file(['git', '-c', 'core.quotepath=off', 'ls-files', '-s', '--'] + paths, f'{S}/modes.txt').decode('utf-8').split('\n'):
        if '\t' in l: modes[l.split('\t', 1)[1]] = l.split()[0]
    seen, olds, todo, later, refused = set(), set(), [], [], 0
    for p in plan:
        path, hs = p['path'], files.get(p['path'], [])
        if heads[path] is None: print(f'{path}: NEW (not in {base[:12]}): add it whole with git add, not here'); refused += 1; continue
        if path in binary: print(f'{path}: BINARY: add it whole or leave it'); refused += 1; continue
        old = heads[path].split(b'\n'); work = open(path, 'rb').read()
        allr = b'\n'.join(apply(old, hs)); same = allr == work or allr == work.replace(b'\r\n', b'\n')
        if not hs:
            print(f'{path}: no difference from {base[:12]}' + ('' if same else ' in the saved diff, but the checkout\'s copy differs now: nothing reviewed to stage')); continue
        # the parser is proved on every file read live: the base plus ALL changes must give the working file
        if not same and not saved: print(f'{path}: REFUSED: the base plus all changes does not give the working file (line ends, or the file changed while this ran)'); refused += 1; continue
        if not same: later.append(path)
        keep, rows = [], []
        for i, h in enumerate(hs):
            every = marks_of(h['plus']); own = every & live; seen |= own; olds |= every - live
            take, leave = own & p['tasks'], own - p['tasks']
            kind = 'take' if take and not leave else 'leave' if leave and not take else 'mixed' if take else 'rest'
            act = {'take': 'keep', 'leave': 'drop', 'mixed': p['mixed'], 'rest': p['rest']}[kind]
            if act == 'keep': keep.append(i)
            rows.append((kind, act, own, h))
        count = lambda k: sum(1 for r in rows if r[0] == k)
        stops = sum(1 for r in rows if r[1] == 'stop')
        others = sorted({t for r in rows if r[0] in ('leave', 'mixed') for t in r[2] - p['tasks']})
        prev = set(record.get(path, [])); new = [i for i in keep if i not in prev]
        plus, minus = sum(len(hs[i]['plus']) for i in new), sum(len(hs[i]['minus']) for i in new)
        print(f'{path}: {len(hs)} changes: take {count("take")}, leave {count("leave")} {others}, mixed {count("mixed")} ({p["mixed"]}), rest {count("rest")} ({p["rest"]}); staged would be +{plus} -{minus}' + (f' on top of {len(prev)} staged before' if prev else '') + f'; the whole file is +{sum(len(h["plus"]) for h in hs)} -{sum(len(h["minus"]) for h in hs)}' + ('' if same else '  CHANGED SINCE THE SAVED DIFF: its newer lines stay out'))
        for kind, act, own, h in rows:
            if kind in ('mixed', 'rest'):
                first = (h['plus'] or h['minus'] or [b''])[0].decode('utf-8', 'replace').strip()[:150]
                print(f'    {kind} -> {act}: old line {h["os"]} {sorted(own)} +{len(h["plus"])} -{len(h["minus"])}: {first}')
            if h['nonl']: print(f'    note: the change at old line {h["os"]} touches the file\'s last line (no newline at its end on one side): check the staged copy')
        if path in moved and not prev: print('    NOT STAGED: a commit since the saved diff changed this file and this tool did not stage it: use a run without --diff for it'); refused += 1; continue
        if prev - set(keep): print(f'    NOT STAGED: the plan would take back {len(prev - set(keep))} change(s) staged from this saved diff before (name the tasks already landed again)'); refused += 1; continue
        if stops: print(f'    NOT STAGED: {stops} change(s) need a decision (rest or mixed is "stop")'); refused += 1; continue
        if new: todo.append((path, b'\n'.join(apply(old, [hs[i] for i in keep])), plus, minus, keep))
        else: print('    nothing new of these tasks to stage in it')
    print('unlanded tasks whose marks are on added lines:', ' '.join(sorted(seen)) or 'none')
    print('other marks on added lines, counted as NO mark (check that none is a task with unlanded work):', ' '.join(sorted(olds)) or 'none')
    if later: print(f'{len(later)} file(s) changed since the saved diff (their reviewed state is what is staged):', ' '.join(later))
    if not go: print(f'dry run: {len(todo)} file(s) would be staged, {refused} refused'); return
    if refused: die(f'{refused} file(s) refused: nothing was staged; settle them in the plan and run it again')
    if not todo: print('nothing to stage'); return
    names = []
    for i, t in enumerate(todo):
        f = f'{S}/blob-{i:03d}.bin'; open(f, 'wb').write(t[1]); names.append(f)
    shas = to_file(['git', 'hash-object', '-w', '--no-filters', '--stdin-paths'], f'{S}/shas.txt', stdin=('\n'.join(names) + '\n').encode('utf-8')).decode().split()
    if len(shas) != len(todo) or any(len(s) != 40 for s in shas): die('hash-object did not answer once for every file')
    info = ''.join(f'{modes.get(t[0], "100644")} {sha}\t{t[0]}\n' for t, sha in zip(todo, shas))
    to_file(['git', 'update-index', '--index-info'], f'{S}/update.txt', stdin=info.encode('utf-8'))
    if saved:
        for t in todo: record[t[0]] = sorted(set(t[4]))
        json.dump(record, open(rec_file, 'w', encoding='utf-8'))
    stat = {}
    for l in to_file(['git', '-c', 'core.quotepath=off', 'diff', '--cached', '--numstat', '--'] + [t[0] for t in todo], f'{S}/numstat.txt').decode('utf-8').split('\n'):
        c = l.split('\t')
        if len(c) == 3: stat[c[2]] = (c[0], c[1])
    bad = 0
    for path, _, plus, minus, _ in todo:
        s = stat.get(path); ok = s is not None and s == (str(plus), str(minus)); bad += 0 if ok else 1
        # git may pair lines otherwise than the changes were counted here; a different count is looked at, it is not always a fault
        print(f'staged {path}: +{s[0] if s else "?"} -{s[1] if s else "?"}' + ('' if ok else f'  (EXPECTED +{plus} -{minus}: look at it)'))
    print(f'staged {len(todo)} file(s); {bad} with a count that differs from the plan')
    sys.exit(1 if bad else 0)

main()
