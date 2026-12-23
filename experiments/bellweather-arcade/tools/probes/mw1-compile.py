"""(task MW1) kit/compile.ts with three more options (`paint: false`, `along`, `secs`); without them it draws exactly as before.
python mw1-compile.py <compile.ts to read> <where to write it>   Each place is found by its own text; if one is not there exactly once nothing is written."""
import sys
raw = open(sys.argv[1], encoding='utf8', newline='').read(); crlf = '\r\n' in raw; t = raw.replace('\r\n', '\n'); bad = []
def swap(a, b, n=1):
    global t
    if t.count(a) != n: bad.append(f'{t.count(a)} times, {n} wanted: {a[:120]}'); return
    t = t.replace(a, b)
if '(task MW1)' in t: print('mw1-compile: in already'); open(sys.argv[2], 'w', encoding='utf8', newline='').write(raw); sys.exit(0)
swap("uniform float uK, uScale, uSize, uMinPx; uniform vec2 uY; varying float vA, vHead;", "uniform float uK, uScale, uSize, uMinPx; uniform vec2 uY; uniform vec3 uDir; varying float vA, vHead;   // (task MW1) uDir")
swap("float yN = clamp((position.y - uY.x) / max(1e-3, uY.y - uY.x), 0., 1.), front", "float yN = clamp((dot(position, uDir) - uY.x) / max(1e-3, uY.y - uY.x), 0., 1.), front")
swap("onStage?: (i: number, name: string) => void } = {}) {", """onStage?: (i: number, name: string) => void;
  /** (task MW1) false: the lattice and the word's glyphs alone, the thing's own paint does the rest (kit/made-look.ts); the lattice sweeps this way (a unit axis of `obj`, up when left out); seconds, in place of the look's */ paint?: boolean; along?: T.Vector3; secs?: number } = {}) {""")
swap("m.visible = false; hidden.push(m); return; }\n", "m.visible = false; hidden.push(m); return; }\n    if (o.paint === false) return;   // (task MW1)\n")
swap("uGain: { value: 1.5 }, uMinPx: { value: 3 } };", "uGain: { value: 1.5 }, uMinPx: { value: 3 }, uDir: { value: o.along ?? new T.Vector3(0, 1, 0) } /* (task MW1) */ };")
swap("v.toArray(arr, i * 3); if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;", "v.toArray(arr, i * 3); const h = o.along ? v.dot(o.along) : v.y; /* (task MW1) */ if (h < y0) y0 = h; if (h > y1) y1 = h;")
swap("this.set(k + dt / Math.max(.05, look.secs));", "this.set(k + dt / Math.max(.05, o.secs ?? look.secs));   // (task MW1) secs")
if bad: print('mw1-compile: nothing was written:', *bad, sep='\n  '); sys.exit(1)
open(sys.argv[2], 'w', encoding='utf8', newline='').write(t.replace('\n', '\r\n') if crlf else t); print('mw1-compile: written', sys.argv[2])
