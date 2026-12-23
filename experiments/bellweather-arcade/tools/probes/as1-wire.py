"""(task AS1) what the build copy needs and the checkout does not have yet; each step is left out once the checkout has it. python as1-wire.py <copy>/src"""
import sys
R = sys.argv[1]


def edit(f, fn):
    p = f'{R}/{f}'; s = open(p, encoding='utf8', newline='').read(); t = fn(s)
    if t != s: open(p, 'w', encoding='utf8', newline='').write(t)


def put(s, before, new, what):
    assert s.count(before) == 1, f'{what}: the line to stand before is there {s.count(before)} times'
    print('wired in the copy:', what); return s.replace(before, new + before)


def words(s):
    if 'first-words-made' in s: print('the word file has the made things already (WK1)'); return s
    s = put(s, "import type { WordSpaceSpec }", "import { MADE_LOOKS, MADE_THINGS } from './first-words-made';\r\n", 'the import')
    s = put(s, "for (const [k, t] of Object.entries(THINGS)) if (!t.look)", "Object.assign(THINGS, MADE_THINGS); for (const w of Object.keys(MADE_THINGS)) LEX[w] ??= T(w);\r\n", 'words and things')
    return put(s, "/** what each stuff looks like on a thing */", "Object.assign(DREAM_LOOKS, MADE_LOOKS);\r\n", 'looks')


def play(s):
    if 'stirMade(' in s: print('play.ts stirs already (SP1)'); return s
    s = put(s, "import { ", "import { stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';\r\n", 'the import') if s.count("import { ") == 1 else "import { stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';\r\n" + s
    return put(s, "if (flap && b.mode !== 'ground') wingsOf", "stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed: b.speed, mode: b.mode, phase: b.phase });\r\n        ", 'stirMade in tickPlaces')


def swap(s, old, new, what):
    assert s.count(old) == 1, f'{what}: the line is there {s.count(old)} times'
    print('wired in the copy:', what); return s.replace(old, new)


def ride(s):
    if 'seatOf(' in s: print('play.ts sits him on the seat already (RD1)'); return s
    s = s.replace("import { stirMade } from", "import { stirMade, seatOf } from", 1)
    s = swap(s, "cap = Math.min(s0, s0 * 1.15 / Math.max(.3, R.m.body.radius))", "cap = Math.min(s0, s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15) / Math.max(.3, R.m.body.radius))", 'a thing with a seat keeps its size under him')
    s = swap(s, "o.ride(new T.Vector3(p.x, p.y + R.seat, p.z), yaw);", "o.ride(seatOf(R.m.inner, onIt) ? onIt.clone() : new T.Vector3(p.x, p.y + R.seat, p.z), yaw);", 'he stands on its seat')
    return swap(s, "const prevRide = new T.Vector3();", "const prevRide = new T.Vector3(), onIt = new T.Vector3();", 'the seat point')


def colour(s):
    if 'lightOnly' in s: print('dream.ts colours the planes already (PL1/SB3)'); return s
    s = swap(s, "import { buildParts, MAKERS } from", "import { buildParts, MAKERS, lightOnly } from", 'the import')
    s = swap(s, "const c = colour ?? mat?.color; if (c && m.color) m.color.lerp(new T.Color(c), .75);", "const c = m0.userData.keep || me.userData.keep ? null : colour ?? mat?.color; if (c && m.color) { m.color.lerp(new T.Color(c), .75); if (m.vertexColors) me.geometry = lightOnly(me.geometry); }", 'a colour word on a painted model')
    return s


edit('worlds/first-words-dream-words.ts', words)
edit('city/play.ts', play)
edit('city/play.ts', ride)
edit('dream/dream.ts', colour)
