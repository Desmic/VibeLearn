# Task AF1: the wiring of the minute after the loss, put into a BUILD COPY's source only (never the checkout).  python af1-wire.py <copy>/src [--check]
# --check: every text is looked for and nothing is written.
# Each change finds its text once, or the script stops and says which text is gone. (Pattern: mi1-wire.py.)
import sys, pathlib, difflib
src = pathlib.Path(sys.argv[1]).resolve()
check = '--check' in sys.argv
if '_scratch_review' not in str(src) and not check: sys.exit('af1-wire: this is not a build copy: ' + str(src))
def marked(was, now):
    A, B = was.split('\n'), now.split('\n')
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag != 'equal':
            for j in range(j1, j2):
                if B[j].strip() and 'task AF1' not in B[j]: cr = B[j].endswith('\r'); B[j] = B[j].rstrip('\r') + '   // (task AF1)' + ('\r' if cr else '')
    return '\n'.join(B)
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; b0 = b
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'af1-wire: {name}: found {n} times, wanted 1: {old[:110]}')
        b = b.replace(old, new.replace('\n', nl))
    b = marked(b0, b); print('would wire' if check else 'wired', name, len(pairs))
    if not check: p.write_bytes(b.encode('utf-8'))

# (for the split checkout, 23 December 23:27: src/run/warden.ts, src/first-run.ts and the data's four files)
edit('worlds/first-words-run-warden.ts', [
  ("type V3 = [number, number, number];\n", "import { AFTERMATH } from './first-words-aftermath';   // (task AF1)\ntype V3 = [number, number, number];\n"),
  ("    loss: { face: [.38, 1.05, 1.6] as V3, at: [0, 1.31, 0] as V3, lens: 23, push: .04 },", "    loss: AFTERMATH.reach.shot, old: { lens: AFTERMATH.old.fov }, leaves: { lens: AFTERMATH.exits[AFTERMATH.exit].lens.fov },   // (task AF1)"),
  ("    { at: 58.6, id: 'after', shot: 'after' }, ", "    { at: AFTERMATH.steps.old, id: 'old', shot: 'old' }, { at: AFTERMATH.steps.leaves, id: 'after', shot: 'leaves' }, "),
  ("    { at: 62.6, id: 'free', shot: null }, ", "    { at: AFTERMATH.steps.free, id: 'free', shot: null }, "),
])
edit('worlds/first-words-run-early.ts', [   # TS4-R6: the bird answers who reached for wings; what floats is answered by the shell alone
  ("    { at: 'shell', kinds: ['flies', 'floats'], words: [], from: [] },", "    { at: 'shell', kinds: ['flies'], words: [], from: ['bird-perch'] }, { at: 'shell', kinds: ['floats'], words: [], from: [] },"),
])
edit('run/warden.ts', [
  ("import { sfx } from '../sfx';\n", "import { sfx } from '../sfx';\nimport { buildWardenLeaves } from './warden-leaves';   // (task AF1)\nimport { buildPageKept } from '../city/page-kept';   // (task AF1)\nimport { buildShellSaysNo } from '../city/shell-says-no';   // (task AF1)\n"),
  ("  readonly come: () => void;\n}\n", "  readonly come: () => void;\n  /** (task AF1) the minute after: stepped each frame before his figure is, and its own two pictures placed as they run */\n  readonly tickAftermath: (dt: number) => void;\n  readonly sceneShot: () => Shot;\n}\n"),
  ("  // ── the scene's steps ──\n", """  // ── (task AF1) the minute after: the reach, the old man, his going, her page, the shell's answers ──
  const eyesTo = (w: T.Vector3 | null) => o.zipLook?.(w), trapOf = () => ($.play() as unknown as { trap?: { state: string; close(lead?: () => number, from?: number): void; tick(dt: number): void; seam: T.Vector3; onNo?: unknown } } | null)?.trap ?? null;
  const leaves = buildWardenLeaves({ scene: o.scene, warden: $.W, zip: o.zip, ground: () => o.zip().y, trap: trapOf, person: id => $.court()?.actors.find(a => a.id === id)?.p.root ?? null, pulse: k => o.zipPulse?.(k), less: lessMotion });
  const kept = buildPageKept({ scene: o.scene, zip: o.zip, ground: () => o.zip().y, play: () => $.play() as unknown as ReturnType<Parameters<typeof buildPageKept>[0]['play']>, look: eyesTo, less: lessMotion,
    free: () => $.phase === 'after' && !$.near.on && !$.openNow() && !($.play() as unknown as { inward?: { open: boolean } } | null)?.inward?.open && !$.dream()?.line.isOpen });
  const saysNo = buildShellSaysNo({ scene: o.scene, camera: o.camera, ground: () => o.zip().y, look: eyesTo, walkable: o.walkable, less: lessMotion });
  const tickAftermath = (dt: number) => { leaves.tick(dt); const tr = trapOf(); if (tr && !tr.onNo) tr.onNo = saysNo.no; saysNo.tick(dt); kept.tick(dt); };
  const sceneShot = () => { const s = leaves.shot(shotId); if (s) { shotV.pos.copy(s.pos); shotV.look.copy(s.look); } return shotV; };

  // ── the scene's steps ──
"""),
  ("$.state.after = $.F.follow.ids; $.state.follow = 0.001;", "$.state.after = $.F.follow.ids; leaves.begin(); /* (task AF1: they set out in their own shot, `old`) */"),
  ("    if (id === 'gone') { goneT = 0; $.W?.act(.2, .6); }", "    if (id === 'gone') { goneT = 0; $.W?.act(.2, .6); leaves.reach(); }\n    if (id === 'old') { $.state.follow = 0.001; o.zipLook?.(null); leaves.old(); }"),
  ("$.express('dread', .1); $.later(.45, () => $.express('loss', .9)); }", "$.express('dread', .1); leaves.nothing(); }"),
  ("    if (id === 'after') { if ($.W) $.W.show(0); $.state.gaze = null;", "    if (id === 'after') { leaves.leave(); /* (task AF1) */ $.state.gaze = null;"),
  ("      (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('spent');\n", "      // (task AF1) not in his going: at `free`\n"),
  ("      ($.play() as unknown as { trap?: { close(): void } } | null)?.trap?.close(); }", "      { const tr = trapOf(); if (tr) tr.onNo = saysNo.no; } }   // (task AF1) (leaves.leave() has closed it, led by his hand)"),
  ("      if ($.W) $.W.root.visible = false;\n    }\n", "      if ($.W) $.W.root.visible = false; leaves.end(); (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('spent');\n    }\n"),
  ("arch = off || id === 'back' || id === 'walk';", "arch = off || id === 'back' || id === 'walk' || id === 'leaves';"),
  ("    upShot, come,\n", "    upShot, come, tickAftermath, sceneShot,\n"),
])
edit('first-run.ts', [
  ("(phase === 'scene' && $.shotId ? $.shotV : null); },", "(phase === 'scene' && $.shotId ? $.sceneShot() /* (task AF1) */ : null); },"),
  ("      W?.tick(dt); tickNear(dt);", "      $.tickAftermath(dt); W?.tick(dt); tickNear(dt);"),
])
edit('city/trap-place.ts', [
  # (close(lead, from) and the way it rises are TS4's own since 23 December 21:25: src/city/trap-place.ts; only these three are still wired from here)
  ("if (wait_ >= 0 && (wait_ -= dt) < 0) carryPage(-1);", "if (wait_ >= 0 && (wait_ -= dt) < 0 && (window as unknown as { __vlPlay?: { page?: { state: string } } }).__vlPlay?.page?.state !== 'read') carryPage(-1);   // (task AF1: read, it is his)"),
  ("api.thuds++; sfx.thud(); }\n", "api.thuds++; sfx.thud(); }\n        else if (!no && came) api.onNo?.(th, s, seamDir);   // (task AF1)\n"),
  ("    onOpen: null as null | ((how: string) => void),", "    /** (task AF1) a thing here met none of what opens it, and is not too heavy either */ onNo: null as null | ((th: RowThing, seam: T.Vector3, out: T.Vector3) => void),\n    onOpen: null as null | ((how: string) => void),"),
])
edit('court-scene.ts', [
  ("a.p.feel(old ? still : 'eased'); a.p.update(dt, .55, reduced, 0); return; }", "a.p.feel(old ? still : 'eased'); a.p.update(dt, .55, reduced, 0); if (old) oldHand(a); return; }"),
  ("a.p.feel(old ? still : 'eased'); a.p.update(dt, 0, reduced, 1); return; }", "a.p.feel(old ? still : 'eased'); a.p.update(dt, 0, reduced, 1); if (old) oldHand(a); return; }"),
  ("  const api: CourtScene = {\n", "  const oldHand = (a: Actor) => (window as unknown as { __vlLeaves?: { hand(b: unknown): void } }).__vlLeaves?.hand(a.p.bones);   // (task AF1) his hand, up all morning, until he sets out\n  const api: CourtScene = {\n"),
])
edit('hud-world.ts', [
  ("thought: q.kind === 'thought',", "thought: q.kind === 'thought' || (who === 'Zip' && ['lost', 'words'].includes((window as unknown as { __vlPlay?: { phase: string } }).__vlPlay?.phase ?? '') && !new URLSearchParams(location.search).has('aloud')) /* (task AF1: he has no voice: what he has to say stays in him; &aloud: as before) */,"),
])
edit('zip/zip-expressions.ts', [
  ("  dread: { face: { browSad: 1, browUp: .35, wide: 1, open: .3, frown: 1 }", "  call: { face: { browSad: 1, browUp: .6, wide: .9, open: .85, frown: .5 }, head: [.1, 0, .03], chest: [.05, 0, 0], eyes: null, still: 1, blinkEvery: [7, 11], ownMouth: true },   // (task AF1: her name, and nothing comes)\n  dread: { face: { browSad: 1, browUp: .35, wide: 1, open: .3, frown: 1 }"),
])
