"""(task MW1) the lines the mark and the arrival need in files MW1 does not own, put into the BUILD COPY only (never the checkout).
python mw1-split-wire.py <copy>/src [--check]   It works before and after the split of play.ts (task SP1): each place is found by its own text, in
play.ts or in the part that holds it now, and `$.` is written where the split needs it. If one is not there exactly once it stops, says which, and writes
nothing. ?mark=0 on the address: made things as they were before this task (for a before and an after on one build)."""
import os, re, sys
R = sys.argv[1].replace('\\', '/').rstrip('/'); CHECK = '--check' in sys.argv; bad = []; where = []
if '_scratch_review' not in R: sys.exit('mw1-split-wire: this is not a build copy: ' + R)
SPLIT = os.path.exists(f'{R}/city/play-making.ts'); D = '$.' if SPLIT else ''


class File:
    all = {}
    def __init__(s, f): s.f = f; s.p = f'{R}/{f}'; raw = open(s.p, encoding='utf8', newline='').read(); s.crlf = raw.count('\r\n') > raw.count('\n') / 2; s.t = raw.replace('\r\n', '\n'); File.all[f] = s
    def sub(s, pat, new, what, n=1, optional=False):
        """pat: a regular expression; new: text, or a function of the match"""
        hits = list(re.finditer(pat, s.t))
        if optional and not hits: print('  not there (nothing to do):', what); return
        if len(hits) != n: bad.append(f'{s.f}: "{what}": there {len(hits)} times, {n} looked for'); return
        where.append(f'{s.f}:{s.t[:hits[0].start()].count(chr(10)) + 1} {what}'); s.t = re.sub(pat, (new if callable(new) else lambda m: new), s.t)
    def after(s, at, new, what): s.sub(re.escape(at), at + new, what)
    def before(s, at, new, what): s.sub(re.escape(at), new + at, what)
    def save(s): open(s.p, 'w', encoding='utf8', newline='').write(s.t.replace('\n', '\r\n') if s.crlf else s.t)


CORE = File('city/play.ts'); MAK, LOSS, CTX = (File('city/play-making.ts'), File('city/play-loss.ts'), File('city/play-ctx.ts')) if SPLIT else (CORE, CORE, CORE); DREAM = File('dream/dream.ts')
if 'made-look' in MAK.t: print('mw1-split-wire: wired already'); sys.exit(0)
dollar = r'(?:\$\.)?'

# ── play-making.ts ──
MAK.after("import { materialOf } from '../worlds/first-words-sound';\n", """import { dressMade, landingRings, makeMade, type Arrival } from '../kit/made-look'; import { MADE_LANDINGS, MADE_MARK, MADE_MARK_PLACES } from '../worlds/first-words-made-look';   // (task MW1)
import { graveOf as graveWord } from '../worlds/first-words-lexicon'; import { readWords as wordsOf } from '../kit/utter'; import { madeSound } from './living-sounds';   // (task SD1, MW1)
""", 'imports')
MAK.sub(r"(  function makeCreature\(word: string, m: Mods[^\n]*\{[^\n]*\n)", lambda m: """  // ── (task MW1) every made thing wears the one mark and comes the one way (kit/made-look.ts); ?mark=0: as before ──
  const marks = new URLSearchParams(location.search).get('mark') !== '0', isGraveWord = (w: string) => !!graveWord(w) || !!graveWord(wordsOf(o.spec, w).at(-1)?.means ?? w); let ringsOf: ReturnType<typeof landingRings> | null = null;
  /** call it once a member stands where it goes and has its colours. `here`: it wears the mark and does not arrive (the many, all at once) */
  function arrive(m: Member, t: Thing, word: string, here = false) {
    if (!marks || isGraveWord(word) || (m.creature && t.natures?.includes('still'))) return false;   // (a grave word, or one that only stands there, is lettering: no light, no mark, no landing)
    const c = m.creature, air = §airy(t.props), material = materialOf(t.word, t.kind), land = MADE_LANDINGS[material]; ringsOf ??= landingRings(§root);
    if (!here) { m.grow = null; m.holder.scale.setScalar(m.base); if (!air) { m.holder.position.y = §g(); m.body.vel.set(0, 0, 0); m.body.landed = true; } }   // (it is there at its own size from the first moment; what it does before it lands is drawn, not moved)
    c?.tick(.001, o.camera, 0);
    m.made = makeMade({ obj: c ? c.root : m.inner.children[0], letters: c?.letters, look: MADE_MARK, place: MADE_MARK_PLACES[t.word], landing: land, weight: t.props.weight ?? .5, air, scale: m.base, here,
      dressed: c || here || m !== t.members[0] ? undefined : () => TWIN(m.inner.children[0].children[0] ?? m.inner.children[0]), onLand: a => landed(m, a, land.dust, land.puff) });
    if (!c && !here) o.compile(m.inner.children[0].children[0], word, { paint: false, along: m.made.along, secs: m.made.arrival.light / .45 });
    return true;
  }
  /** it is down: the ground answers, what is light beside it jumps, what is under it is flattened (kit/thing-world.ts) */
  function landed(m: Member, a: Arrival, dust: string, puff: number) {
    const p = m.holder.position, f = a.force; if (!a.air || f > .3) ringsOf!.land(p.clone().setY(§g()), m.s.r * m.base * .8, f * puff * (a.air ? .6 : 1), dust);
    if (!a.air) { m.body.landed = false; }   // (its weight is heard in madeSound, at `lands`: no thud of the play's own)
    if (f > .2) for (const u of §things) if (!u.gone && (u.props.weight ?? .5) < .5) for (const q of u.members) if (q !== m && q.made && Math.hypot(q.holder.position.x - p.x, q.holder.position.z - p.z) < m.body.radius + q.body.radius + 2.5) q.made.nudge(f * (a.air ? .6 : 1));
  }
  /** each frame, after the letters are laid */
  function tickMade(dt: number) {
    ringsOf?.tick(dt); const z = o.zip(), h = innerHeight * Math.min(devicePixelRatio, 1.5);
    for (const t of §things) if (!t.gone) for (const m of t.members) m.made?.tick(dt, h, Math.hypot(z.x - m.holder.position.x, z.z - m.holder.position.z));
  }
""".replace('§', D) + m[1], 'arrive, landed, tickMade')
# (a letter thing: once in the placed branch, once in the other)
MAK.sub(r"(if \(mm\.body\.mode === 'follow' && i\) mm\.body\.offset = to\.clone\(\)\.sub\(at\);) continue;", lambda m: m[1] + ' arrive(mm, t, word); /* (task MW1) */ continue;', 'letters, placed')
MAK.sub(r"(const mm = member\(t, c\.root, c, off \? at\.clone\(\)\.add\(off\) : at, [^\n]*\n\s*if \(off\) mm\.body\.offset = off\.clone\(\);)", lambda m: m[1] + ' arrive(mm, t, word);   // (task MW1)', 'letters, else')
MAK.sub(r"((?:if \(!i\) (?:\$\.)?twin\(b\.body\);(?: /\*[^*]*\*/)? )?o\.compile\(b\.body, word\);) continue;", lambda m: 'if (!arrive(mm, t, word)) { ' + m[1] + ' } /* (task MW1) */ continue;', 'painted, placed')
MAK.sub(r"      ((?:if \(!i\) (?:\$\.)?twin\(b\.body\);)?)[^\n]*(\n?)      o\.compile\(b\.body, word\);\n    \}\n    made\(t, at!\);" if 'if (!i) ' + D + 'twin(b.body);   //' in MAK.t else r"      ()()o\.compile\(b\.body, word\);\n    \}\n    made\(t, at!\);", lambda m: f"      if (!arrive(mm, t, word)) {{ {m[1]} o.compile(b.body, word); }}   // (task MW1)\n    }}\n    made(t, at!);", 'painted, else')
MAK.sub(r"sfx\.made\(materialOf\(t\.word, t\.kind\)\); (" + dollar + r"fx\.burst\(at\.clone\(\)\.setY\(at\.y \+ \.6\), 22, 1\.8, HOLO\.made\);)", lambda m: "if (!isGraveWord(t.word)) { const w = t.members[0]?.made, a = w?.arrival, stop = madeSound(materialOf(t.word, t.kind), a && { lands: a.land, force: a.force, length: a.length }); /* (task SD1, MW1) */ if (w) w.hush = stop; else " + m[1] + " } /* (task MW1) a grave word comes without a sound; what arrives in light needs no sparks */",'the making sound, the sparks')
MAK.sub(r"(function act\(a: 'bigger' \| 'many' \| 'ride' \| 'smaller'\) \{\n    (?:const|let) t = lastMade!;[^\n]*\n)", lambda m: m[1] + '    for (const m of t.members) m.made?.wake();   // (task MW1) spoken to, its stroke wakes\n', 'spoken to')
MAK.sub(r"(mm\.grow!\.dur = \.4 \+ i \* \.05;)", lambda m: m[1] + ' arrive(mm, t, t.word, true);   // (task MW1) each of the many wears the mark', 'the many')
CORE.sub(r"twin\(o\.buildThing\((\{ \.\.\.r, count: 1 \} as FreeRead)\)\.body\)", lambda m: f"{{ const b = o.buildThing({m[1]}).body; if (new URLSearchParams(location.search).get('mark') !== '0') dressMade(b, MADE_MARK, MADE_MARK_PLACES[r.thing]); twin(b); /* (task MW1) the paints it will wear */ }}", 'the first kinds, warmed')
if SPLIT: CORE.sub(r"\A((?:(?!import ).*\n)*)", lambda m: m[1] + "import { dressMade } from '../kit/made-look'; import { MADE_MARK, MADE_MARK_PLACES } from '../worlds/first-words-made-look';   // (task MW1)\n", 'imports')
twin = re.search(r'function twin\(', MAK.t) or re.search(r'\$\.twin\(', MAK.t); MAK.t = MAK.t.replace('() => TWIN(m.inner.children[0].children[0] ?? m.inner.children[0])', ('() => ' + ('' if re.search(r'function twin\(', MAK.t) else '$.') + 'twin(m.inner.children[0].children[0] ?? m.inner.children[0])') if twin else 'undefined')
if SPLIT:
    MAK.after("  readonly tickKinds: (dt: number) => void;\n", "  readonly tickMade: (dt: number) => void; readonly arrive: (m: Member, t: Thing, word: string, here?: boolean) => boolean;   // (task MW1)\n", 'interface')
    MAK.after("unmake, act, puzzled, tickKinds,", " tickMade, arrive, /* (task MW1) */", 'given')
# ── play-ctx.ts: a member's mark ──
CTX.sub(r"(interface Member \{ holder: T\.Group; )", lambda m: m[1] + "made?: import('../kit/made-look').Made | null; /* (task MW1) */ ", 'Member')
# ── play.ts ──
CORE.sub(r"  compile: \(obj: T\.Object3D, word: string\) => void;", "  compile: (obj: T.Object3D, word: string, how?: { paint?: boolean; along?: T.Vector3; secs?: number } /* (task MW1) */) => void;", 'the compile, its options') if re.search(r"  compile: \(obj: T\.Object3D, word: string\) => void;", CORE.t) else CTX.sub(r"  compile: \(obj: T\.Object3D, word: string\) => void;", "  compile: (obj: T.Object3D, word: string, how?: { paint?: boolean; along?: T.Vector3; secs?: number } /* (task MW1) */) => void;", 'the compile, its options')
CORE.sub(r"(\n)(      for \(const f of " + dollar + r"frozen\) \{ f\.c\?\.tick\(0, o\.camera, 0\);)", lambda m: m[1] + f'      {D}tickMade(dt);   // (task MW1) after the letters are laid\n' + m[2], 'the tick')
# ── the joins, when they are in the play (JN1's line, in play-rows.ts after the split): a joined thing comes as any other ──
ROWS = File('city/play-rows.ts') if SPLIT else CORE
ROWS.sub(r"compile: \(obj, w\) => \{ o\.compile\(obj, w\); \}", f"compile: (obj, w) => {{ for (const t of {D}things) for (const m of t.members) if (m.inner.children[0] === obj && {D}arrive(m, t, w)) return; o.compile(obj, w); /* (task MW1) */ }}", 'a joined thing (run after jn1-wire-split.py)', optional=True)
# ── play-loss.ts (the loss's owner decides; in the copy so that it can be seen) ──
LOSS.sub(dollar + r"later\(\.6 \+ Math\.random\(\) \* 1\.5, \(\) => " + dollar + r"unmake\(t, true\)\);", f"{D}later(.3 + Math.random() * 1.2, () => {{ const ms = t.members.filter(m => m.made); if (!ms.length) {D}unmake(t, true); else ms.forEach((m, i) => m.made!.leave(1.2, i ? undefined : () => {D}unmake(t, true))); }});   // (task MW1) paint goes back to light from the end that came last, the stroke last of all, and only its letters fall", 'the loss')
# ── MI1's `stopHalf` (run after MI1's lines): what the Warden's coming stops half made is told by its paint now, not by its growing ──
if 'function stopHalf()' in LOSS.t:
    LOSS.sub(r"!t\.members\.some\(m => m\.grow && m\.grow\.from < \.02\)", "!t.members.some(m => m.made ? m.made.coming /* (task MW1) */ : m.grow && m.grow.from < .02)", 'stopped half made: which')
    LOSS.sub(r"(m\.grow = null; m\.slide = null; m\.body\.frozen = true;)( m\.creature\?\.whiten\(1\); m\.creature\?\.tick)", lambda m: "if (m.made?.coming) m.made.hold('#e6ebf2'); /* (task MW1) */ " + m[1] + m[2], 'stopped half made: held')
    LOSS.sub(r"if \(!half\) whitenObj\(m\.inner\);", "if (!half && !m.made?.held /* (task MW1) */) whitenObj(m.inner);", 'stopped half made: not whitened whole')
else: print("  not there (nothing to do): MI1's stopHalf (run after MI1's lines)")
# ── dream.ts (QM2) ──
DREAM.sub(r"compile: \(obj, word\) => \{([^\n]*?)compileObject\(obj, compileLook, \{ word \}\)", lambda m: "compile: (obj, word, how) => {" + m[1] + "compileObject(obj, compileLook, { word, ...how /* (task MW1) */ })", 'the compile')   # (before and after MI1's line)

if bad: print('mw1-split-wire: nothing was written:'); [print('  ' + b) for b in bad]; sys.exit(1)
print(f'mw1-split-wire: {"after" if SPLIT else "before"} the split'); [print('  ' + w) for w in where]
if not CHECK:
    for f in File.all.values(): f.save()
