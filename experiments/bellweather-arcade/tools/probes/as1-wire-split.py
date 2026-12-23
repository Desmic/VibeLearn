"""(task AS1) as1-wire.py for the tree AFTER THE SPLIT of play.ts (task SP1): into the BUILD COPY only.   python as1-wire-split.py <copy>/src [--check]
Everything AS1 needed in other people's files has landed (QM1, QM2, WK1), so this looks that each landed line is where the split put it, and adds one thing of its own:
the switch made=old / made=code. Nothing is written unless every place was found; --check writes nothing at all (and may be pointed at any tree)."""
import sys
R, CHECK = sys.argv[1], '--check' in sys.argv
if not CHECK and '_scratch_review' not in R.replace('\\', '/'): sys.exit('as1-wire-split: this is not a build copy: ' + R)
bad = []


def text(f):
    try: return open(f'{R}/{f}', encoding='utf8', newline='').read()
    except OSError: bad.append(f'{f}: not there'); return ''


def has(f, words, what, times=1):
    n = text(f).count(words)
    if n != times: bad.append(f'{f}: "{what}": there {n} times, {times} looked for.  {words}')


has('city/play.ts', "stirMade(m.inner, MADE_MOVES[t.word],", 'its parts move')
has('city/play-rides.ts', "s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15)", 'a thing with a seat keeps its size under him')
has('city/play-rides.ts', "o.ride(seatOf(R.m.inner, onIt) ? onIt.clone()", 'he is on its seat')
has('worlds/first-words-play-making.ts', "PLAY_FLAPS: Record<string, number[]> = {};", 'the bird is out of the old beat')
has('worlds/first-words-dream-words.ts', "from './first-words-made'", 'the word file has the made things')
has('dream/dream.ts', "me.geometry = lightOnly(me.geometry)", 'a colour word on a painted model')
has('dream/dream.ts', "multiplyScalar(own)", 'a colour word on its light')
F = 'worlds/first-words-made.ts'; S = text(F); ON = "get('made'), was:"
has(F, "export const MADE_LOOKS", 'the table of looks')
if bad: print('as1-wire-split: nothing was written:'); [print('  ' + b) for b in bad]; sys.exit(1)
if CHECK: print('as1-wire-split: every place found; nothing written (--check)'); sys.exit(0)
if ON in S: print('as1-wire-split: this copy has the switch already'); sys.exit(0)
open(f'{R}/{F}', 'w', encoding='utf8', newline='').write(S + '''
{ const w = new URLSearchParams(location.search).get('made'), was: Record<string, number> = { house: 2.7, bird: .65, kite: 1.7, moon: 2.75, boat: 1.9 };   // (task AS1) as the second round left them
  if (w === 'old') for (const [k, h] of Object.entries(was)) MADE_LOOKS[k] = { prop: 'made-old/' + k, height: h };
  if (w === 'code') delete MADE_LOOKS.house; }
'''.replace('\n', '\r\n')); print('as1-wire-split: wired in the copy: made=old, made=code')
