import * as T from 'three';
import { sfx } from '../sfx';
import { gatherPieces, type Piece, type MomentSource } from '../kit/gather-pieces';
import { pieceWheel, lettersOfLight, type WheelLight } from '../kit/piece-wheel';
import { holoMaterial } from '../kit/holo';
import { CANOPY_FOCUS, CANOPY_HEAD } from '../canopy';   // (task TS2)
import { onZipChest, zipChest } from '../zip-chest'; /* (task ZP1, G-OLDNUMBERS-5) */ import { ZIP_FORM } from '../zip-rig'; import { CELL_HEART } from '../kit/cell-skin';   // (task SB3)
import { listen, recogniserClass } from '../kit/say-line';
import { handMark } from '../kit/hand-marks'; import { CHEST_SIGN } from '../worlds/first-words-hand-signs';   // (task HN1)
import { inputMode } from '../kit/input-mode';   // (task JB1)
import { PIECE_PICTURES, PIECE_MOMENTS, PIECE_KINDS, PIECE_WORDS, PIECE_LINES, PIECE_WHEEL_LOOK } from '../worlds/first-words-pieces';

// The arranging game in the first level (task AG1; docs/briefs/task-AG1.md, docs/THE-WHOLE-GAME.md 2.9 to 2.11), played
// in the court over the play (src/city/play.ts, which builds this and lends it its own making):
//   gathering  pictures of things by looking at them, moments by being there and holding (kit/gather-pieces.ts);
//   the hold   one hold on his chest ring (touch, mouse) or Space: while a moment can be held the ring brightens and the
//              hold captures it; otherwise the hold opens the wheel. A tap on the ring is the say line, as before;
//   the wheel  his pieces round him by kind (kit/piece-wheel.ts): turn it (drag, mouse wheel), tap pieces into the row (tap
//              one in the row to take it out); a ghost of what he reads the row as stands where it will land; a tap on his
//              chest (or Enter, Space) makes it, through the play's making (`row.make`); a moment gives the thing a motion.
// Data: worlds/first-words-pieces.ts.

export interface RowThing { word: string; label: string; kind: string; props: Record<string, number>; facts: Record<string, number>; gone: boolean;
  members: { holder: T.Object3D; body: { mode: string; hoverH: number; home: T.Vector3; landed: boolean; radius: number; height: number } }[] }
export interface PiecesOpts {
  /** (task PL1, R17) something else in the play moves this one now: a ride, the page's chase or catch, a move at the door or the gap */ held?: (m: RowThing['members'][number]) => boolean;
  root: T.Object3D; camera: T.PerspectiveCamera; host: HTMLElement;
  zip: () => T.Vector3; zipYaw: () => number; ground: () => number; walkable: (x: number, z: number) => boolean;
  bark: (s: string, secs?: number) => void;
  /** the play's own reading and making of a row (null: nothing to make it on) */
  row: { make: (row: Piece[]) => { t: RowThing; head: string | null; lenders: string[]; /** (task JN1) two pieces made a third thing */ joined?: boolean; motion?: string } | null; ghost: (row: Piece[]) => { obj: T.Object3D; at: T.Vector3 } | null };
  things: () => RowThing[];
  phase: () => string; words: () => string[];
  line: { readonly isOpen: boolean; close: (sent?: boolean) => void };
  busy: () => boolean;
  /** a place speaks for itself now (the trap): his row lines stay unsaid */
  hushLines?: () => boolean;
  /** (task TS1) the caller strikes the bells itself now (they take turns): a ringing moment's own strikes wait */
  holdBell?: () => boolean;
}

const fill = (s: string, k: Record<string, string>) => Object.entries(k).reduce((a, [x, y]) => a.split(`{${x}}`).join(y), s);

export function buildPiecesPlace(o: PiecesOpts) {
  const root = new T.Group(); root.name = 'pieces-place'; root.visible = false; o.root.add(root);   // (AG2: nothing of it before its first tick)
  const dbg = () => (window as unknown as { __vlDebug?: { scene?: T.Scene; renderer?: T.WebGLRenderer } }).__vlDebug;
  const chest = () => o.zip().clone().setY(o.zip().y + zipChest());   // (task ZP1, G-OLDNUMBERS-5)
  // the court's people, found by name once the court is there
  const actors = new Map<string, T.Object3D | null>();
  const actor = (id: string) => { if (!actors.get(id)) { let f: T.Object3D | null = null; dbg()?.scene?.traverse(x => { if (!f && x.name === 'actor-' + id) f = x; }); actors.set(id, f); } return actors.get(id) ?? null; };
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const person = (id: string) => actor(id)?.userData.person as { acting?: { name: string | null }; bones?: Record<string, T.Object3D>; head?: T.Object3D } | undefined;
  const moments: MomentSource[] = PIECE_MOMENTS.map(m => {
    const near = () => { if (m.who === 'made') { const z = o.zip(); let best: RowThing | null = null, bd = 1e9; for (const t of o.things()) { if (t.gone || !(Object.entries(m.live.made ?? {}).every(([k, x]) => (t.props[k] ?? 0) >= x))) continue; const p = t.members[0].holder.position, d = Math.hypot(p.x - z.x, p.z - z.z); if (d < bd) { bd = d; best = t; } } return best ? { at: best.members[0].holder.position.clone().setY(best.members[0].holder.position.y + .5), live: true } : null; }
      const z = o.zip(); let best: { at: T.Vector3; live: boolean } | null = null, bd = 1e9;
      for (const id of m.who) { const a = actor(id); if (!a) continue; a.getWorldPosition(tmp); const d = Math.hypot(tmp.x - z.x, tmp.z - z.z); if (d >= bd) continue;
        const p = person(id); let live = false;
        if (m.live.clip && p?.acting?.name && m.live.clip.includes(p.acting.name)) live = true;
        if (m.live.handAbove !== undefined && p?.bones?.HandR) { p.bones.HandR.getWorldPosition(tmp2); if (tmp2.y - tmp.y > m.live.handAbove * a.scale.y) live = true; }
        bd = d; best = { at: tmp.clone().setY(tmp.y + .9 * a.scale.y), live }; }
      return best; };
    return { id: m.id, word: m.word, near: m.near, grace: m.grace, adds: m.adds, at: () => near()?.at ?? null, live: () => !!near()?.live, fov: m.who === 'made' ? 40 : 30 };
  });
  const sightWas = [new T.Vector3(), new T.Vector3()];   // (task TS2)
  const gather = gatherPieces({ parent: root, camera: o.camera, scene: () => dbg()?.scene ?? null, renderer: () => dbg()?.renderer ?? null, zip: o.zip, chest, facing: () => tmp.set(-Math.sin(o.zipYaw()), 0, -Math.cos(o.zipYaw())),
    // (task TS2) the posts and bells that thin out on the lens's line to him did so in the picture too: the bell was a stipple. The line points behind the lens for the capture
    capture: on => { if (on) { sightWas[0].copy(CANOPY_FOCUS.value); sightWas[1].copy(CANOPY_HEAD.value); CANOPY_FOCUS.value.set(0, 0, 50); CANOPY_HEAD.value.set(0, 0, 50); } else { CANOPY_FOCUS.value.copy(sightWas[0]); CANOPY_HEAD.value.copy(sightWas[1]); } },
    pictures: PIECE_PICTURES.map(p => ({ id: p.id, word: p.word, near: p.near, fov: p.fov, close: p.close, from: p.from, at: () => new T.Vector3(p.at[0], o.ground() + p.at[1], p.at[2]) })), moments,
    onGain: (p) => { sfx.chime(); if (!gainedOnce) { gainedOnce = true; } void p; } });
  // (task TS2, AV4-B12) the piece he has just gathered: the wheel opens turned to it (it opened on whatever was at its top before)
  let shownN = 0;   // (how many he had when the wheel last opened: his the moment it is taken in, its light still on the way)
  let gainedOnce = false;
  // (WH1) the scene's own light for the wheel's pieces: the sun (toward it, its colour), the sky's fill, the air's haze
  const unit = (c: T.Color) => { const m = Math.max(c.r, c.g, c.b, 1e-3); return c.multiplyScalar(1 / m); };
  let sun: T.DirectionalLight | null = null, sky: T.HemisphereLight | null = null, lightAt = -9;
  const light: WheelLight = { dir: new T.Vector3(.4, 1, .3), key: new T.Color(1, .95, .85), fill: new T.Color(.6, .7, .95), haze: new T.Color(.75, .85, .9) };
  const sceneLight = () => {
    const sc = dbg()?.scene; if (!sc) return null;
    if (!sun || !sun.parent || performance.now() - lightAt > 5000) { lightAt = performance.now(); sun = null; sky = null; sc.traverse(x => { if (!sun && (x as T.DirectionalLight).isDirectionalLight && x.visible) sun = x as T.DirectionalLight; if (!sky && (x as T.HemisphereLight).isHemisphereLight) sky = x as T.HemisphereLight; }); }
    const s = sun as T.DirectionalLight | null, h = sky as T.HemisphereLight | null;
    if (s) { light.dir.copy(s.position).sub(s.target.position); unit(light.key.copy(s.color)); }
    if (h) unit(light.fill.copy(h.color));
    const fog = sc.fog as { color?: T.Color } | null; if (fog?.color) light.haze.copy(fog.color);
    return light;
  };
  const head = () => o.zip().clone().setY(o.zip().y + ZIP_FORM.headTop - .14);
  const heartV = new T.Vector3(), heart = () => heartV.set(-Math.sin(o.zipYaw()), 0, -Math.cos(o.zipYaw())).multiplyScalar(.17).add(o.zip()).setY(o.zip().y + zipChest() /* (task ZP1) */);   // (task SB3) just before his chest
  const wheel = pieceWheel({ parent: root, camera: o.camera, host: o.host, kinds: PIECE_KINDS, chest, heart /* (task SB3) */, head, faces: () => heads(false) /* (task TS4) */, light: sceneLight, look: PIECE_WHEEL_LOOK });
  // (WH1) a line of words in light (the row's reading, over its ghost): its letters, the air's dark round them, no plate
  const wordsOfLight = (text: string, height: number) => { const w = lettersOfLight(text, { colour: '#bfe8ff', letter: PIECE_WHEEL_LOOK.letter, halo: PIECE_WHEEL_LOOK.halo, stroke: false });
    const m = new T.Mesh(new T.PlaneGeometry(height * w.aspect, height), new T.MeshBasicMaterial({ map: w.tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    m.renderOrder = 44; m.frustumCulled = false; return m; };
  /** (task TS2) turn the wheel so the newest piece is at its top. The band's order and the pieces' footprints are piece-wheel.ts's (`foot`,
   *  `kindGap`); what is left over, the wheel's own settling takes up */
  function turnToNewest() {
    const n = gather.pieces.length, id = n > shownN ? gather.pieces[n - 1].id : null, fr = wheel.front; shownN = n; if (!id || !fr || fr.id === id) return;
    let s = 0, last: string | null = null, a: number | null = null, b: number | null = null;
    for (const k of PIECE_KINDS) for (const p of list()) { if (p.kind !== k.kind || wheel.row.includes(p)) continue; const f = k.shape === 'letters' ? 1.38 * .8 : 1.18; if (last !== null && last !== p.kind) s += PIECE_WHEEL_LOOK.kindGap; last = p.kind; if (p.id === fr.id) a = s + f / 2; if (p.id === id) b = s + f / 2; s += f; }
    const L = wheel.layout; if (a !== null && b !== null && L.r > 0) wheel.turn((b - a) * L.piece / L.r);
  }
  // ── (task TS2, AV4-B12) no word of the wheel on a face, his or a passer-by's: the heads near the lens, on the page ──
  let folk: T.Object3D[] = [];
  const findFolk = () => { folk = []; boards = []; /* (task TS4) */ dbg()?.scene?.traverse(x => { if (x.name === 'saying-face') boards.push(x); /* (task TS4) */ if (x.name === 'Townsperson' || x.name === 'Mira' || x.name.startsWith('actor-')) folk.push(x); }); };
  const heads = (his = true /* (task TS4) */) => { const r = o.host.getBoundingClientRect(), out: [number, number, number][] = [], cam = o.camera, px = r.height / (2 * Math.tan(cam.fov * Math.PI / 360));
    const put = (w: T.Vector3, rad: number) => { const d = w.distanceTo(cam.position); if (d > 14 || d < .4) return; pv.copy(w).project(cam); if (pv.z > 1) return; out.push([(pv.x * .5 + .5) * r.width, (-pv.y * .5 + .5) * r.height, rad * px / d]); };
    if (his) put(head(), .24); /* (task TS4) */ for (const f of folk) { let v = true; for (let q: T.Object3D | null = f; q && v; q = q.parent) v = q.visible; if (!v) continue;
      const h = (f.userData.person as { head?: T.Object3D } | undefined)?.head; if (h) h.getWorldPosition(tmp2); else { f.getWorldPosition(tmp2); tmp2.y += ((f.userData.fade?.y1 as number | undefined) ?? 1.9) - .25; } put(tmp2, .2); }
    return out; };
  // (task TS4, TS4-R12) the town's hanging signs, as boxes on the page: a name written across one spoils both
  let boards: T.Object3D[] = [];   // (task TS4)
  const signBoxes = () => { const r = o.host.getBoundingClientRect(), cam = o.camera; return boards.flatMap(b => { for (let q: T.Object3D | null = b; q; q = q.parent) if (!q.visible) return []; const g = ((b as T.Mesh).geometry as T.PlaneGeometry).parameters; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;   // (task TS4)
    for (const [sx, sy] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { b.localToWorld(pv.set(sx * g.width, sy * g.height, 0)); if (pv.distanceTo(cam.position) > 14) return []; pv.project(cam); if (pv.z > 1) return []; const x = (pv.x * .5 + .5) * r.width, y = (-pv.y * .5 + .5) * r.height; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }   // (task TS4)
    return [{ x0, x1, y0, y1 }]; }); };   // (task TS4)
  /** the top piece's name: under it, or over it when a face is under it; with a row set out above and a face below, its picture speaks for it */
  const named = new Map<string, { up: boolean; since: number; /** (task TS4) s a face has been under it */ bad?: number }>(); let nameClock = 0;
  function keepNamesOff(dt: number) {
    nameClock += dt; if (!wheel.isOpen || wheel.openness < .3) { named.clear(); return; }
    // (task TS4, TS4-R12) the side a name has taken is its own until the wheel is turned to another piece or closed: heads sway, and it went over and under
    let ss: ReturnType<typeof signBoxes> | null = null;   // (task TS4)
    let hs: [number, number, number][] | null = null; const r = o.host.getBoundingClientRect();
    for (const g of wheel.root.children) { if (!g.name.startsWith('piece-') || !g.visible) continue; const lb = g.children[1] as T.Mesh | undefined; if (!lb?.visible) { named.delete(g.name); /* (task TS4) */ if (lb) lb.position.y = -.86; continue; }
      hs ??= heads(); const id = g.name, was = named.get(id), par = (lb.geometry as T.PlaneGeometry).parameters, k = g.scale.x / wheel.layout.wpp * (o.camera.position.distanceTo(chest()) / Math.max(.3, o.camera.position.distanceTo(g.position)));
      pv.copy(g.position).project(o.camera); const x = (pv.x * .5 + .5) * r.width, y = (-pv.y * .5 + .5) * r.height, hw = par.width * k * .34, hh = par.height * k * .3;
      ss ??= signBoxes(); const onSign = (cy: number) => ss!.some(b => x + hw > b.x0 && x - hw < b.x1 && cy + hh > b.y0 && cy - hh < b.y1);   // (task TS4)
      const covers = (cy: number) => hs!.some(h => Math.abs(h[0] - x) < hw + h[2] && Math.abs(h[1] - cy) < hh + h[2]);
      const low = covers(y + .86 * k), row = wheel.row.some(p => 'piece-' + p.id === id), room = y - .86 * k - hh > 0 && !wheel.row.length;
      // (a face weighs more than a sign; under the piece when both sides are alike)   // (task TS4)
      const cost = (cy: number) => (covers(cy) ? 2 : 0) + (onSign(cy) ? 1 : 0), over = room ? cost(y - .86 * k) < cost(y + .86 * k) : low;   // (task TS4)
      const st = was ?? { up: over, since: nameClock }; if (was && over !== st.up && wheel.openness < .95) { st.up = over; st.since = nameClock; } named.set(id, st);   // (task TS4)
      st.bad = covers(y + (st.up ? -.86 : .86) * k) ? (st.bad ?? 0) + dt : 0; if (st.bad > 1.2 && nameClock - st.since > 3 && !covers(y + (st.up ? .86 : -.86) * k) && (st.up || room)) { st.up = !st.up; st.since = nameClock; st.bad = 0; }   // (task TS4) (TS4-R22: somebody has come to stand behind it: it goes over once, not at every sway)
      if (row) continue; if (st.up && !room && low) lb.visible = false; else lb.position.y = st.up && room ? .86 : -.86; /* (task TS4) (TS4-R20: with a row above, it comes back under the piece) */ }
  }
  const wordPieces = new Map<string, Piece>();
  const list = () => {
    const ws = o.phase() === 'all' ? PIECE_WORDS : o.words();
    const words = ws.map(w => { let p = wordPieces.get(w); if (!p) { p = { id: 'w:' + w, kind: 'word', word: w, tex: null, at: 0 }; wordPieces.set(w, p); } return p; });
    return [...words, ...gather.pieces];
  };

  // ── the ghost of what the row reads as ──
  let ghost: { obj: T.Object3D; label: T.Mesh; at: T.Vector3; t: number; lift: number } | null = null;
  function clearGhost() { if (!ghost) return; ghost.obj.removeFromParent(); ghost.label.removeFromParent(); ghost.label.geometry.dispose(); (ghost.label.material as T.Material).dispose(); ghost = null; }
  wheel.onRow = row => {
    clearGhost(); if (!row.length) return;
    const g = o.row.ghost(row), text = row.map(p => p.word).join(' ');
    const label = wordsOfLight(text, .42); root.add(label);
    if (!g) { ghost = { obj: new T.Group(), label, at: chest().clone().setY(o.zip().y + 2.15) /* (task ZP1: where it was) */, t: 0, lift: 0 }; return; }
    const mat = holoMaterial({ color: '#bfe8ff', opacity: .3, intensity: 1.3, edge: 1.6, scan: .8 });
    g.obj.traverse(x => { const m = x as T.Mesh; if (m.isMesh) { if (!m.userData.ownGhost) m.material = mat; /* (task JN1: a shape cut out of the dark stays dark) */ m.castShadow = false; m.renderOrder = 12; } else if ((x as T.Sprite).isSprite) { const sm = (x as T.Sprite).material as T.SpriteMaterial; sm.opacity = .25; } });
    g.obj.position.copy(g.at); root.add(g.obj);
    const box = new T.Box3().setFromObject(g.obj), top = Math.min(4.5, box.isEmpty() ? 1.2 : box.max.y - g.at.y);
    ghost = { obj: g.obj, label, at: g.at.clone().setY(g.at.y + top + .45), t: 0, lift: 0 };
    sfx.ghostHum(392, .8);
  };

  // ── making: through the play's own making, then the motion a moment gave it ──
  type Mover = { t: RowThing; kind: string; k: number; dir: T.Vector3; dur: number };
  const movers: Mover[] = [];
  /** (task PL1, PL1-D1, R16, R17, R20) who of the thing still runs, and where the run last left each. One that a ride, a bridge, the door's move or the page has
   *  is no longer the run's: what has it moves it and gives it back; the others of a flock run on. Asked before the first step too: a row is answered as it is made */
  const running = new WeakMap<Mover, Map<RowThing['members'][number], T.Vector3 | null>>();   // (task PL1)
  const taken = (m: RowThing['members'][number], at: T.Vector3 | null) => { if (!at) return m.body.mode === 'owned'; const off = m.holder.position.distanceTo(at); return !!o.held?.(m) || off > 1 || (o.busy() && off > .2); };   // (task PL1) (over a metre in a frame: it was set down elsewhere)
  let madeOnce = false;
  function makeRow() {
    const row = wheel.row.slice(); if (!row.length) return;
    const r = o.row.make(row);
    wheel.clear(); wheel.open(false); clearGhost();
    if (!r) { o.bark(PIECE_LINES.none, 2.4); sfx.hmm(); return; }
    const t = r.t, motion = r.joined ? r.motion : row.map(p => p.adds?.motion).filter(Boolean).pop() as string | undefined /* (task JN1) */, name = t.label || t.word;
    const y = o.zipYaw(), dir = new T.Vector3(-Math.sin(y), 0, -Math.cos(y));
    // (task PL1, R19) one motion a thing, however many it is: with one for each, twelve kites ran twelve times as fast. One that runs already runs on, the new way
    const same = motion ? movers.find(M => M.t === t && M.kind === motion) : undefined;   // (task PL1)
    if (same) { same.dir = dir; if (motion === 'run') { same.dur = same.k + 3.4; const on = running.get(same); if (on) for (const m of t.members) if (!on.has(m)) on.set(m, null); } } else if (motion) movers.push({ t, kind: motion, k: 0, dir, dur: motion === 'run' ? 3.4 : 1e9 });   // (task PL1)
    if (motion === 'lift') for (const m of t.members) { m.body.mode = 'hover'; m.body.hoverH = Math.max(m.body.hoverH, 3.2); m.body.landed = false; }
    const line = r.joined ? '' /* (task JN1: it says its own, or nothing) */ : !madeOnce ? PIECE_LINES.first : motion ? fill(PIECE_LINES[motion] ?? '', { t: name }) : r.lenders.length ? fill(PIECE_LINES.lend, { a: r.lenders[r.lenders.length - 1], t: r.head ?? name }) : '';
    madeOnce = true; if (line && !o.hushLines?.()) setTimeout(() => { if (!o.busy()) o.bark(line, 2.8); }, 900);
    api.onMade?.(t, row);
  }
  const rings: { m: T.Mesh; t: number }[] = [];
  const ringMat = new T.MeshBasicMaterial({ color: new T.Color('#ffe58a').multiplyScalar(1.6), transparent: true, opacity: .8, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  function pulse(at: T.Vector3, col?: string) { const m = new T.Mesh(new T.RingGeometry(.4, .46, 40), ringMat.clone()); if (col) (m.material as T.MeshBasicMaterial).color.set(col).multiplyScalar(1.6); m.position.copy(at); m.quaternion.copy(o.camera.quaternion); root.add(m); rings.push({ m, t: 0 }); }
  function tickMovers(dt: number) {
    for (const M of [...movers]) {
      if (M.t.gone) { movers.splice(movers.indexOf(M), 1); continue; }
      const left = M.kind === 'run' ? running.get(M) ?? new Map(M.t.members.map(m => [m, null as T.Vector3 | null])) : null; if (left) { running.set(M, left); for (const [m, at] of [...left]) if (taken(m, at)) left.delete(m); }   // (task PL1, PL1-D1, R16)
      if (left && !left.size) { M.t.facts.running = 0; movers.splice(movers.indexOf(M), 1); continue; }   // (task PL1, PL1-D1)
      const was = M.k; M.k += dt;
      for (const m of M.t.members) {
        const h = m.holder.position;
        if (M.kind === 'run') {
          if (!left!.has(m)) continue;   // (task PL1, R16)
          if (left!.get(m) === null /* (task PL1) its first step */) m.body.mode = 'owned';
          M.t.facts.running = M.k < M.dur ? 1 : 0;
          const nx = h.x + M.dir.x * dt * 3.4, nz = h.z + M.dir.z * dt * 3.4;
          if (o.walkable(nx, nz) || api.runOK(nx, nz)) { h.x = nx; h.z = nz; }
          const base = M.t.props.flies >= .5 ? o.ground() + 1.2 : o.ground(); h.y = base + Math.abs(Math.sin(M.k * 9)) * .35;
          m.holder.rotation.y = Math.atan2(-M.dir.x, -M.dir.z) + Math.PI / 2;
          if (Math.floor(M.k * 4.5) !== Math.floor(was * 4.5) && m === left!.keys().next().value /* (task PL1, R19) one patter for them all */) sfx.knock(.22);
          api.onRun?.(M.t, h);
          if (M.k >= M.dur) { M.t.facts.running = 0; m.body.mode = (M.t.props.flies ?? 0) >= .5 ? 'hover' : (M.t.props.floats ?? 0) >= .5 ? 'float' : 'ground'; m.body.home.copy(h); m.body.landed = false; }
          left!.set(m, h.clone());   // (task PL1, PL1-D1)
        } else if (M.kind === 'ring' && Math.floor(M.k / 2.2) !== Math.floor(was / 2.2) && m === M.t.members[0] && !o.holdBell?.()) { sfx.bellAt(523.25, .4); pulse(h.clone().setY(h.y + m.body.height * .6)); }
        else if (M.kind === 'clap' && Math.floor(M.k / 1.8) !== Math.floor(was / 1.8) && m === M.t.members[0]) { sfx.knock(.5); setTimeout(() => sfx.knock(.45), 140); pulse(h.clone().setY(h.y + m.body.height * .6), '#ffb3dc'); }
      }
      if (M.kind === 'run' && M.k >= M.dur) movers.splice(movers.indexOf(M), 1);
    }
    for (const r of [...rings]) { r.t += dt; r.m.scale.setScalar(1 + r.t * 4); (r.m.material as T.MeshBasicMaterial).opacity = Math.max(0, .8 - r.t * .8); r.m.quaternion.copy(o.camera.quaternion); if (r.t > 1) { r.m.removeFromParent(); r.m.geometry.dispose(); (r.m.material as T.Material).dispose(); rings.splice(rings.indexOf(r), 1); } }
  }

  // ── input: the hold, the wheel's taps, its turning ──
  const gate = { busy: false }; (window as unknown as { __vlWheel?: typeof gate }).__vlWheel = gate;
  let hold: { by: 'pointer' | 'key'; t: number; x: number; y: number; fired: boolean; /** (task PL1) when it began, then when it was last counted (ms, real time) */ at?: number } | null = null, flash = 0, none = 0 /* (task TS4) */;
  let down: { x: number; y: number; moved: number } | null = null;
  const pv = new T.Vector3(), regionBox = new T.Box3();
  const onChest = (x: number, y: number) => onZipChest(x, y, o.zip(), o.camera, o.host, 40);   // (task ZP1, G-OLDNUMBERS-5)
  const allowed = () => !o.busy();
  function fireHold() {
    if (!hold || hold.fired) return; hold.fired = true; gate.busy = true;
    if (o.line.isOpen) o.line.close(false);   // (the hold wins over the say line it began on) 
    const p = gather.capture();
    if (p) { sfx.snap(); flash = 1; return; }
    // (BP1-D3) shut in without a word of his, the ring opened with nothing in it and then took his Enter: nothing opens, his chest flickers and he hums   // (task TS4)
    if (!list().length) { none = 1; sfx.hmm(); return; }   // (task TS4) (TS4-R19: `busy` stays until the finger lifts, else that release opened his line)
    wheel.open(true); findFolk(); turnToNewest(); /* (task TS2) */ sfx.whoosh();
  }
  const onDown = (e: PointerEvent) => {
    if (wheel.isOpen) { e.stopPropagation(); e.preventDefault(); down = { x: e.clientX, y: e.clientY, moved: 0 }; return; }
    if (allowed() && onChest(e.clientX, e.clientY)) hold = { by: 'pointer', t: 0, x: e.clientX, y: e.clientY, fired: false, at: performance.now() /* (task PL1) */ };
  };
  const onMove = (e: PointerEvent) => {
    // (AG2) a drag turns the wheel round its middle as the finger goes round it (near the middle: sideways turns it)
    if (down) { const dx = e.clientX - down.x, L = wheel.layout; down.moved += Math.abs(dx) + Math.abs(e.clientY - down.y);
      if (Math.hypot(e.clientX - L.x, e.clientY - L.y) > L.piece * .6 && Math.hypot(down.x - L.x, down.y - L.y) > L.piece * .6) { let d = Math.atan2(-(e.clientY - L.y), e.clientX - L.x) - Math.atan2(-(down.y - L.y), down.x - L.x); d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1e-4) wheel.turn(d); }
      else if (Math.abs(dx) > 1) wheel.turn(-dx * .006);
      down.x = e.clientX; down.y = e.clientY; e.stopPropagation(); }
    else if (wheel.isOpen && e.pointerType === 'mouse') wheel.hover(e.clientX, e.clientY);
    if (hold && hold.by === 'pointer' && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 26 && !hold.fired) hold = null;
  };
  const onUp = (e: PointerEvent) => {
    if (down) { e.stopPropagation(); e.preventDefault(); const was = down; down = null; if (was.moved < 14) tap(e.clientX, e.clientY); }
    if (hold?.by === 'pointer') { if (hold.fired && !wheel.isOpen) gate.busy = false; hold = null; }
  };
  // (task PL1, CR3a-09) the phone took the touch away (a system gesture, a call), or the window lost the keys: the hold is over and nothing opens
  const onLost = (e: Event) => { down = null; if (hold && (e.type === 'blur' || hold.by === 'pointer')) { if (hold.fired && !wheel.isOpen) gate.busy = false; hold = null; } };   // (task PL1)
  // ── (part 5) voice: where the browser can listen, a painted microphone mark on the wheel; tapped, a piece's word said aloud
  // brings that piece into the row (it adds nothing the wheel cannot do; the browser asks leave only on that tap) ──
  const canListen = !!recogniserClass();
  const micMark = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
    // (WH1) drawn in light, no disc under it: the capsule and its cradle, and the soft dark of the air round them
    const mic = (stroke: string, w: number) => { g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.ellipse(64, 50, 12, 21, 0, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(64, 56, 26, .25, Math.PI - .25); g.stroke(); g.beginPath(); g.moveTo(64, 83); g.lineTo(64, 98); g.stroke(); };
    g.save(); g.shadowColor = 'rgba(31,37,64,.95)'; g.shadowBlur = 16; mic('rgba(31,37,64,.6)', 14); g.restore();
    g.save(); g.shadowColor = '#ffd36b'; g.shadowBlur = 10; mic('#fff4d8', 6); g.restore();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.CircleGeometry(.13, 32), new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 45; m.visible = false; root.add(m); return m; })();
  let stopMic: (() => void) | null = null, micPulse = 0;
  // (AG2) low on the wheel's right, just outside it, sized like a small piece
  const micAt = () => { const c0 = chest(), r = new T.Vector3(1, 0, 0).applyQuaternion(o.camera.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(o.camera.quaternion), L = wheel.layout; return c0.addScaledVector(r, (L.r * .9 + L.piece * .55) * L.wpp).addScaledVector(u, (L.lift - L.r * .75) * L.wpp); };
  const onMicMark = (x: number, y: number) => { if (!micMark.visible) return false; pv.copy(micMark.position).project(o.camera); const r = o.host.getBoundingClientRect(); return Math.hypot(x - r.left - (pv.x * .5 + .5) * r.width, y - r.top - (-pv.y * .5 + .5) * r.height) < Math.max(22, wheel.layout.piece * .3); };
  function heardWords(text: string) {
    for (const w of text.toLowerCase().split(/[^a-z]+/).filter(Boolean)) {
      const p = list().find(q => q.word === w || q.word === w.replace(/s$/, '')); if (p && !wheel.row.includes(p) && wheel.add(p)) sfx.tap();
    }
  }
  function startMic() {
    if (stopMic) { stopMic(); stopMic = null; return; }
    stopMic = listen({ heard: (text, final) => { if (final) heardWords(text); }, end: () => { stopMic = null; }, refused: () => { stopMic = null; sfx.hmm(); } });
  }
  function tap(x: number, y: number) {
    if (onMicMark(x, y)) { startMic(); return; }
    const h = wheel.pick(x, y);
    if (!h) { wheel.open(false); return; }
    if (h.what === 'piece') { if (wheel.add(h.piece)) sfx.tap(); else sfx.hmm(); }
    else if (h.what === 'row') { wheel.removeAt(h.index); sfx.pop(); }
    else if (h.what === 'centre') { if (wheel.row.length) makeRow(); else wheel.open(false); }
  }
  const onWheel = (e: WheelEvent) => { if (!wheel.isOpen) return; e.preventDefault(); e.stopPropagation(); wheel.turn(-e.deltaY * .0022); };
  const typing = () => { const f = document.activeElement as HTMLElement | null; return !!f?.matches('input,textarea'); };
  const onKey = (e: KeyboardEvent) => {
    if (typing()) return;
    if (wheel.isOpen) {
      if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); wheel.open(false); return; }
      if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (wheel.row.length) makeRow(); else if (wheel.front) { wheel.add(wheel.front); sfx.tap(); } return; }
      if (e.code === 'KeyQ' || e.code === 'KeyR') { e.preventDefault(); wheel.turn(e.code === 'KeyQ' ? .55 : -.55); return; }
    }
    if (e.code === 'Space' && !e.repeat && allowed() && !o.line.isOpen && !(e.isTrusted && (window as unknown as { __vlLeap?: { asks: { keys: string } } | null }).__vlLeap?.asks.keys === 'space') /* (task ST1) the hand's own Space is the leap's, also while he may not leap: his hold is on F, which comes here as a Space of the page's own */) { e.preventDefault(); hold = { by: 'key', t: 0, x: 0, y: 0, fired: false, at: performance.now() /* (task PL1) */ }; }
  };
  const onKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space' && hold?.by === 'key') { if (hold.fired && !wheel.isOpen) gate.busy = false; hold = null; } };
  window.addEventListener('pointerdown', onDown, true); window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', onLost, true); window.addEventListener('blur', onLost);   // (task PL1)
  window.addEventListener('wheel', onWheel, { capture: true, passive: false }); window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKeyUp, true);

  // (task JB1, JB1-D8) shut in the shell, his chest is the way to his words, and since the leap took Space nothing said so. Standing still, the ring on it
  // breathes; for a player on keys the key's own letter stands in it, painted in light. It goes at the first press. Once the wheel has been opened it waits longer.
  let signK = 0, signT = 0, signIdle = 0, opened = false;   // (task JB1)
  const signMark = handMark(), signKey = signMark.root; signKey.name = 'sign-F'; root.add(signKey); signMark.place = () => ({ at: chest() /* (task ST2) on the ring he wears (task ZP1, G-OLDNUMBERS-5: as everything here) */, px: Math.max(38, Math.min(84, o.host.clientHeight * .078)) });   // (task JB1; task HN1: one of the family of marks, src/kit/hand-marks.ts, and it says that the key is held)
  function tickSign(dt: number) {   // (task JB1)
    if (wheel.isOpen) opened = true; const shut = !!o.hushLines?.(), free = shut && !hold && !wheel.isOpen && !o.line.isOpen && !o.busy(), can = list().length > 0 || gather.holdK > .3 /* (a moment to be held, before he has any word) */; if (!shut) opened = false;
    signIdle = !free || still <= .1 ? 0 : can ? signIdle + dt : signIdle; signT += dt; signK += ((can && signIdle > (opened ? 9 : 1.6) ? 1 : 0) - signK) * Math.min(1, dt * (hold || wheel.isOpen ? 12 : 3));
    signMark.show(CHEST_SIGN[inputMode.pad ? 'pad' : inputMode.touch ? 'touch' : 'keys']); signMark.tick(dt, signK > .3 && !hold);   // (task HN1) for a finger and a pad too
  }
  // (task SB3, V1-46, V3-12: a ring stayed on him for minutes) his chest brightens in short pulses, and only when it means something: the wheel has gained a thing, or he has stood a
  // while with a moment that could be held (two pulses, then a long rest). It has no mark of its own: while one of the hand's signs is up (kit/hand-marks.ts, hand-signs.ts) it
  // keeps dark, one mark at a time. Never while a scene or a close shot has the picture
  const HEART = { pulse: 1.5, wait: 2.4, times: 2, gap: 1.1, rest: 26, close: [.5, .62] };   // (task SB3) s; `close`: his height as a share of the picture's, from where it fades to where it is out
  let beat = -1, beatRest = 0, beatN = 0, stood = 0, hadN = -1;   // (task SB3)
  const signOnHim = () => { const s = (window as unknown as { __vlSigns?: { state?: { now: string | null; shown: number; breath: number } } }).__vlSigns?.state; return signK > .05 || !!s && (s.breath > .03 || s.shown > .03); };   // (task SB3)
  function tickHeart(dt: number, busy: boolean) {   // (task SB3)
    const n = gather.pieces.length; if (hadN >= 0 && n > hadN) { beat = 0; beatRest = HEART.gap; } hadN = n;
    const use = !busy && !hold && !wheel.isOpen && !o.line.isOpen && still > .25 && !!gather.holdable && !signOnHim(); stood = use ? stood + dt : 0; if (still <= .25) beatN = 0;
    if (beat < 0) { beatRest = Math.max(0, beatRest - dt); if (stood > HEART.wait && beatRest <= 0) { beat = 0; beatN++; beatRest = beatN % HEART.times ? HEART.gap : HEART.rest; } }
    if (beat >= 0 && (beat += dt / HEART.pulse) >= 1) beat = -1; if (beat < 0 || busy || signOnHim()) return 0;
    const cam = o.camera as T.PerspectiveCamera, tall = ZIP_FORM.headTop / (2 * Math.max(.3, cam.position.distanceTo(heart())) * Math.tan(cam.fov * Math.PI / 360)), far = 1 - Math.min(1, Math.max(0, (tall - HEART.close[0]) / (HEART.close[1] - HEART.close[0])));
    return Math.sin(Math.PI * Math.sqrt(beat)) ** 2 * far;   // (up quickly, away slowly)
  }
  let costMs = 0, costN = 0, lastZ = o.zip().clone(), still = 0;
  const api = {
    root, gather, wheel,
    /** the row's thing is running at (x, z), off the walkable ground: may it go on? (the trap's seam lets a runner reach it) */
    runOK: (_x: number, _z: number) => false,
    onRun: null as null | ((t: RowThing, at: T.Vector3) => void),
    onMade: null as null | ((t: RowThing, row: Piece[]) => void),
    get pieces() { return list().map(p => ({ id: p.id, kind: p.kind, word: p.word })); },
    get row() { return wheel.row.map(p => p.id); },
    get cost() { return { tickMs: +(costMs / Math.max(1, costN)).toFixed(3), captureMs: +gather.lastCost.toFixed(2), captures: gather.costs, open: wheel.isOpen }; },
    resetCost() { costMs = 0; costN = 0; },
    /** (task SW1) the ground on the page the open wheel takes (px from the host's top-left): the wheel's circle, each piece
     *  shown (the row's too), the ghost and its words, the microphone mark. Empty while it is shut. Speech keeps off it. */
    region(): { x0: number; y0: number; x1: number; y1: number }[] {
      if (!root.visible || wheel.openness < .02) return [];
      const r = o.host.getBoundingClientRect(), L = wheel.layout, out: { x0: number; y0: number; x1: number; y1: number }[] = [];
      const add = (obj: T.Object3D, m = 6) => { regionBox.setFromObject(obj); if (regionBox.isEmpty()) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (let i = 0; i < 8; i++) { pv.set(i & 1 ? regionBox.max.x : regionBox.min.x, i & 2 ? regionBox.max.y : regionBox.min.y, i & 4 ? regionBox.max.z : regionBox.min.z).project(o.camera); if (pv.z > 1) return;
          const x = (pv.x * .5 + .5) * r.width, y = (-pv.y * .5 + .5) * r.height; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        out.push({ x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m }); };
      // (a piece fading round the back of the wheel is not ground: a line already up does not chase it)
      const seen = (c: T.Object3D) => { let a = 1; c.traverse(m => { const u = ((m as T.Mesh).material as T.ShaderMaterial | undefined)?.uniforms?.alpha; if (u && a === 1) a = u.value as number; }); return a > .45; };
      for (const c of wheel.root.children) if (c.visible && c.name.startsWith('piece-') && seen(c)) add(c);
      // the circle as three boxes (its corners stay free ground), down only as far as its pieces reach (the arc in view: below
      // it the hoop is a thin line of light, and the ground by his body is free)
      const R = (L.r + L.piece * .8) * Math.min(1, wheel.openness * 1.5), low = out.reduce((y, q) => Math.max(y, q.y1), L.y - r.top);
      for (const [a, b] of [[1, .45], [.45, 1], [.8, .8]]) out.push({ x0: L.x - r.left - R * a, y0: L.y - r.top - R * b, x1: L.x - r.left + R * a, y1: Math.min(low, L.y - r.top + R * b) });
      if (ghost) { add(ghost.label); if (ghost.obj.visible && ghost.obj.children.length) add(ghost.obj); }
      if (micMark.visible) add(micMark);
      return out;
    },
    /** test hooks: what a hold, a tap on a piece, or the make would do */
    hold: () => { hold = { by: 'key', t: 0, x: 0, y: 0, fired: false }; fireHold(); hold = null; if (!wheel.isOpen) gate.busy = false; return wheel.isOpen ? 'wheel' : 'captured'; },
    pick: (id: string) => { const p = list().find(x => x.id === id); return !!p && wheel.add(p); },
    make: () => makeRow(),
    close: () => { wheel.open(false); },
    tick(dt: number) {
      const t0 = performance.now();
      const z = o.zip(), sp = Math.hypot(z.x - lastZ.x, z.z - lastZ.z) / Math.max(dt, 1e-4); lastZ.copy(z); still = sp < .4 ? still + dt : 0;
      const busy = o.busy();
      if (busy && wheel.isOpen) wheel.open(false);
      // a directed scene or the film: nothing of the pieces runs or draws (no light at his chest for a close lens to bloom)
      const w = window as unknown as { __vlFilm?: { playing?: boolean }; __vlRun?: { phase?: string } };
      const scene = !!w.__vlFilm?.playing || w.__vlRun?.phase === 'scene' || o.host.classList.contains('cutscene') || !!document.querySelector('.cutscene');
      root.visible = !scene;
      if (scene) { if (wheel.isOpen) wheel.open(false); hold = null; flash = 0; gate.busy = false; costMs += performance.now() - t0; costN++; return; }
      gather.tick(dt, still > .25, busy || wheel.isOpen);
      if (hold && !hold.fired) { const now = performance.now(); hold.t += Math.min(.25, Math.max(0, (now - (hold.at ?? now)) / 1000)); hold.at = now; /* (task PL1) a hold is counted in real time: the game's own runs slow when frames are long, and a hold of half a second on a slow phone opened nothing */ if (hold.t > .35) fireHold(); }
      if (!wheel.isOpen && !hold) gate.busy = false; else if (wheel.isOpen) gate.busy = true;
      flash = Math.max(0, flash - dt * 2.5); none = Math.max(0, none - dt * 1.6);   // (task TS4: none)
      tickSign(dt);   // (task JB1)
      wheel.glow(CELL_HEART.value = Math.max(tickHeart(dt, busy) /* (task SB3; R4: and his own skin with it, seen from behind too) */, flash, none * (.55 + .45 * Math.sin(none * 26)) /* (task TS4) */, hold && !hold.fired ? hold.t / .35 * .6 : 0));
      wheel.tick(dt, list()); keepNamesOff(dt);   // (task TS2)
      micMark.visible = canListen && wheel.openness > .5; if (micMark.visible) { micPulse += dt; micMark.position.copy(micAt()); micMark.quaternion.copy(o.camera.quaternion); micMark.scale.setScalar((stopMic ? 1.15 + Math.sin(micPulse * 8) * .12 : 1) * wheel.layout.piece * .5 * wheel.layout.wpp / .26); }
      if (!wheel.isOpen && stopMic) { stopMic(); stopMic = null; }
      if (ghost) { ghost.t += dt; ghost.obj.rotation.y += dt * .4;
        // (WH1) its words never on his head or face: lifted on the page above his head when they would cover it
        const H = wheel.layout.head, r = o.host.getBoundingClientRect(); let want = 0;
        const gw = ((ghost.label.geometry as T.PlaneGeometry).parameters.width) * .5 * ghost.label.scale.x, gh = ((ghost.label.geometry as T.PlaneGeometry).parameters.height) * .5 * ghost.label.scale.x, rt = new T.Vector3(1, 0, 0).applyQuaternion(o.camera.quaternion);
        if (H[2] > 0) for (let i = 0; i < 12; i++) { pv.copy(ghost.at).setY(ghost.at.y + want).project(o.camera); const x = r.left + (pv.x * .5 + .5) * r.width, y = r.top + (-pv.y * .5 + .5) * r.height;
          const e = ghost.at.clone().setY(ghost.at.y + want).addScaledVector(rt, gw).project(o.camera), hw = Math.abs((e.x - pv.x) * .5 * r.width), hh = hw * gh / gw;
          if (Math.abs(x - H[0]) < hw + H[2] && Math.abs(y - H[1]) < hh + H[2] * 1.3) want += .2; else break; }
        ghost.lift += (want - ghost.lift) * Math.min(1, dt * 6);
        ghost.label.position.copy(ghost.at).setY(ghost.at.y + ghost.lift + Math.sin(ghost.t * 2) * .04);
        // as tall on the page as the wheel's own words (its letters about 5 % of the short side), however far off the ghost stands
        { const cam = o.camera, d = Math.max(.5, pv.copy(ghost.label.position).sub(cam.position).dot(cam.getWorldDirection(new T.Vector3()))), wpp = 2 * d * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, r.height);
          ghost.label.scale.setScalar(Math.max(.4, .12 * Math.min(r.width, r.height) * wpp / .42)); } ghost.label.quaternion.copy(o.camera.quaternion); (ghost.label.material as T.MeshBasicMaterial).opacity = wheel.openness; ghost.obj.visible = wheel.openness > .3; }
      tickMovers(dt);
      costMs += performance.now() - t0; costN++;
    },
    dispose() { window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', onLost, true); window.removeEventListener('blur', onLost); /* (task PL1) */ window.removeEventListener('wheel', onWheel, true); window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKeyUp, true); root.removeFromParent(); },
  };
  return api;
}
export type PiecesPlace = ReturnType<typeof buildPiecesPlace>;
