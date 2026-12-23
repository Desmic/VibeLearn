"""(task DU1) joins src/city/seal-contest.ts to the play, for the files as they stand since the split (23 December, 23:27).
  python du1-wire.py <copy>/src                    wires a copy under _scratch_review (mine or the joined one); never the checkout
  python du1-wire.py --check <any src> [<folder>]  writes nothing into that src: says how often each place is found; with a folder
                                                   under _scratch_review the wired files are written there, for du1-types.mjs
Every place is found by its own text, exactly once in its file, before anything is written. Off in the game without ?contest=1."""
import sys, os
args = [a for a in sys.argv[1:] if a != '--check']; check = '--check' in sys.argv
R = args[0].replace('\\', '/').rstrip('/'); out = args[1].replace('\\', '/') if len(args) > 1 else None
scratch = lambda p: '/_scratch_review/' in os.path.abspath(p).replace('\\', '/') + '/'
if not check and not scratch(R): sys.exit('du1-wire: not a copy under _scratch_review: ' + R)
if out and not scratch(out): sys.exit('du1-wire: the folder has to be under _scratch_review: ' + out)
EDITS = {
    'city/play-guesses.ts': [
        ("import { buildSeal } from './seal-place';", "import { buildSeal } from './seal-place';\nimport { buildSealContest } from './seal-contest';   // (task DU1)"),
        ("  readonly seal: ReturnType<typeof buildSeal>;", "  readonly seal: ReturnType<typeof buildSeal>;\n  readonly contest: ReturnType<typeof buildSealContest>;   // (task DU1)"),
        ("  seal.ready = () => ghostsOn;", "  seal.ready = () => ghostsOn;\n  const contest = buildSealContest({ root: $.root, seal });   // (task DU1) the round before the duel; null without ?contest=1"),
        ("    inwardPlace, seal, crossed,", "    inwardPlace, seal, contest, /* (task DU1) */ crossed,"),
    ],
    'city/play.ts': [
        ("$.inwardPlace.tick(dt); $.seal.tick(dt);", "$.inwardPlace.tick(dt); $.contest?.tick(dt); /* (task DU1) */ $.seal.tick(dt);"),
        ("get seal() { return $.seal; },", "get seal() { return $.seal; }, get contest() { return $.contest; }, /* (task DU1) */"),
    ],
}
done, bad = {}, 0
for name, edits in EDITS.items():
    t = open(f'{R}/{name}', encoding='utf8', newline='').read(); eol = '\r\n' if '\r\n' in t else '\n'
    for old, new in edits:
        n = t.count(old); bad += n != 1
        if check or n != 1: print(f'{"ok  " if n == 1 else "STOP"} found {n}  {name}: {old.strip()}')
        t = t.replace(old, new.replace('\n', eol)) if n == 1 else t
    done[name] = t
for f in ('city/seal-contest.ts', 'worlds/first-words-seal-contest.ts'):
    if not os.path.exists(f'{R}/{f}'): bad += 1; print('STOP my own file is missing:', f)
if bad: sys.exit(f'du1-wire: {bad} not as expected, nothing written')
to = out if check else R
if to:
    for name, t in done.items():
        os.makedirs(os.path.dirname(f'{to}/{name}'), exist_ok=True); open(f'{to}/{name}', 'w', encoding='utf8', newline='').write(t)
print('du1-wire: ' + ('all places found once, src untouched' + (f', wired files in {out}' if out else '') if check else 'wired in the copy'))
