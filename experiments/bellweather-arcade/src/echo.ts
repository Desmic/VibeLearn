import { pickFacing, stickyTarget } from './kit/target';
import * as T from 'three';
import type { Guide } from './guide';
import { sfx } from './sfx';
import { HOLO, beam, faceCamera, glyph, holoMaterial, setHolo, sparks } from './kit/holo';
import { buildFlares } from './kit/flare';
import type { WordSource } from './worlds/first-words-echo';

// The Echo power: Zip pulls words out of the world. A glowing word hangs over
// whoever said it (or whatever bears it). Walk close and press Absorb, or tap a
// word you can see from up to REACH_TAP metres away: a beam reaches out, the
// word streams into Zip's chest coil and joins the little orbit of words
// circling him. Whether a word may be absorbed is the station's rules' call.

const REACH_TAP = 14, CALL_OUT = 9, /** a word in reach stands this share of the view's width off Zip */ ASIDE = .1;
// Words a thumb can pick (task P1-W; P1-G measured the skiff's two words within 44 px of each other ~97% of the time on an
// upright phone, worst 1-7 px, and a thumb aimed at "rise" took "sink"): a word's tap target is its own box on screen plus
// TAP_PAD px (not a 0.85 m sphere); the words that come to Zip stand in a row across the view, their boxes GAP_PX apart and
// their middles at least MIN_APART px, in more rows when one does not fit; and any two tappable words still closer than
// that (a word on the wind crossing another) leave only the one nearer the lens tappable: the other dims until they part.
const TAP_PAD = 12, GAP_PX = 2 * TAP_PAD + 8, MIN_APART = 56, EDGE_PX = 14;
// Held sideways (task P1-X; blind run 50: "the word keeps sliding off screen, this is annoying"): P1-W's row stood flush with
// the far screen edge, small and far from Zip in the world, so a full misfire callout could take the middle column. Now the
// row stands beside him, in the band from his chest up, on the side of the view with more room, at his own depth, and each
// word is drawn at least as tall as on an upright phone; the callout steps aside instead (its compact form over the top band)
// and the word's one button shrinks to "Catch" sitting on the word's top edge (not a full label 44 px over it, in the middle
// column a callout needs). The row keeps off the thumb stick's zone (a word there took the thumb).
export const ROW_BESIDE = {
  /** the first row's middle, metres over his feet (his chest); more rows stack upward */ y: .7,
  /** his half-width on screen, metres, and the room between him and the row, px */ halfW: .3, gap: 20,
  /** a word that came to him is drawn at least this tall (px): what an upright phone (393x760) draws it, the median on run 50's path */ minH: 61,
  /** the side changes only when the other has this much more room (px): no flipping as he turns */ hold: 60,
  /** the word's one button sits this far (px) over the word's drawn box, and says only this */ buttonGap: 4, button: 'Catch',
  /** how fast a word beside him follows its place (1/s; the row across an upright view: 2.2) */ settle: 8,
  /** the ring under a word beside him, as a share of its usual size */ halo: .45,
  /** screen parts the row keeps off (a side whose row would cross one is taken only when the other has no room) */ keepOff: '.stick-zone',
};

/** (task P1-H1, the in-world interface behind `hud=world`) the word on offer offers itself: it brightens, its ring rings out and
 *  it leans toward Zip; the player touches the word (no button over it). Off (the default): as before. */
export const ECHO_OFFER = { self: false, glow: 3.4, ring: .6, ringHz: 1.6, lean: .14 };

interface Opts {
  guide: Guide; camera: T.Camera; zip: () => T.Vector3;
  sources: WordSource[];
  /** named scene objects a source can follow (e.g. 'skiff') */
  follow?: Record<string, () => T.Vector3 | null>;
  /** ask the rules; true if the word was absorbed */
  absorb: (word: string) => boolean;
  /** how far away a word can be tapped to absorb it (default 14 m); a small test area keeps it to the platform you're on */
  reachTap?: number;
  /** false while taps should not absorb (e.g. while a made thing is being shown) */
  canTap?: () => boolean;
  onAbsorbed?: (word: string, source: WordSource) => void;
  /** (task P1-Y2) the first word taken flies bigger and slower into his chest, with more light (blind run 52: "Did I catch it?
   *  Nothing popped up"): `scale` x its flying size, `secs` in flight, `burst` motes where it leaves and where it lands */
  first?: { scale: number; secs: number; burst: number; flash: number };
  /** while set, words on the wind come to rest here instead of fanning round Zip (his engine is open in front of him) */
  restAt?: () => T.Vector3 | null;
  /** a word on the wind reached the end of its way (someone else caught it) */
  onCaught?: (word: string, source: WordSource) => void;
  /** the words the goal asks for: while this names any, the one button offers only these (runs 40 and 41: "Absorb
   *  “kite”" while the goal said "shield"; run 39 took kite and bell and "didn't really know what counted"). Another
   *  word can still be tapped on the screen. */
  prefer?: () => string[];
  /** how fast a word rides the wind (1: as set; run 42 chased a missed "the" for eleven looks) */
  windPace?: (word: string) => number;
  /** Zip's facing (yaw, the game's convention: he faces along -sin, -cos): given, the one button offers the word in front
   *  of him and the camera, nearest the screen's middle (kit/target.ts pickFacing, task K5); else the camera's aim, held */
  facing?: () => number;
}

export function buildEcho(scene: T.Scene, o: Opts) {
  const g = o.guide, root = new T.Group(); root.name = 'echo'; root.visible = false; scene.add(root);
  const fx = sparks(root, 40), flares = buildFlares(scene, 3);
  const motes = o.sources.map((s, i) => {
    const grp = new T.Group(); root.add(grp);
    const word = glyph(s.word, { height: .4, color: HOLO.found, intensity: 1.9, backing: false }); grp.add(word);   // (no dark box or frame round a floating word, its glow is the edge: review A, 10 Dec)
    const halo = new T.Mesh(new T.TorusGeometry(.55, .016, 6, 40), holoMaterial({ color: HOLO.found, opacity: .7, scan: 0 })); halo.rotation.x = Math.PI / 2; halo.position.y = -.34; grp.add(halo);
    // a pillar of light into the sky, so words can be spotted from across town
    const pillar = beam({ color: HOLO.found, radius: .035, flow: true }); setHolo(pillar.mesh.material as T.Material, { opacity: .35 }); root.add(pillar.mesh);
    const shaft = beam({ color: HOLO.found, radius: .012, flow: true }); root.add(shaft.mesh);
    const hit = new T.Mesh(new T.SphereGeometry(.85, 8, 6), new T.MeshBasicMaterial({ visible: false })); grp.add(hit);
    // words are hidden by walls like anything else; their light pillar rises above roofs to show where they are
    for (const x of [word, halo]) x.renderOrder = 20;
    // a word with a later reach step is not in the world yet (the ladder: the fix is never in reach before the try)
    const held = (s.step ?? 0) > 0; if (held) { grp.visible = false; pillar.mesh.visible = false; shaft.mesh.visible = false; }
    return { s, grp, word, halo, shaft, pillar, hit, taken: false, held, startAt: -1, called: false, phase: i * 1.7, base: new T.Vector3(), drift: 0, landed: false, liftAt: -1, lineOn: false, windT: -(s.wind?.delay ?? 0), order: o.sources.filter((x, j) => j < i && x.drift).length, follow: new T.Vector3(), aside: new T.Vector3(), lean: 0, dim: false, box: null as null | { x0: number; y0: number; x1: number; y1: number; d: number } };
  });
  const live = () => motes.filter(m => !m.taken && !m.held && (!m.s.wind || m.windT >= 0));
  // the orbit: words Zip carries, circling his chest
  const orbit: { word: string; m: T.Mesh; a: number }[] = [];
  const reach = beam({ color: HOLO.found, radius: .03, flow: true }); reach.mesh.visible = false; root.add(reach.mesh);
  let flying: { m: T.Mesh; from: T.Vector3; t: number; word: string; src: WordSource; secs: number; burst: number } | null = null, takes = 0;
  let enabled = false, orbitShown = true, t = 0, offered: unknown = null;
  const chest = new T.Vector3(), tmp = new T.Vector3(), look = new T.Vector3();

  const where = (m: typeof motes[number]) => {
    if (m.s.wind) {   // up out of the flowers, then along the wind: a long low arc to whoever waits at its end
      const w = m.s.wind, u = T.MathUtils.clamp(m.windT / w.secs, 0, 1), up = T.MathUtils.smoothstep(m.windT, 0, 1.6);
      const k = T.MathUtils.smoothstep(u, 0, 1) * .85 + u * .15;
      return m.base.set(m.s.at[0] + (w.to[0] - m.s.at[0]) * k + Math.sin(m.windT * .7 + m.phase) * .35, m.s.y + 1.9 * up + Math.sin(Math.PI * u) * 1.2 - .6 * u * u, m.s.at[1] + (w.to[1] - m.s.at[1]) * k).add(m.aside);
    }
    const f = m.s.on ? o.follow?.[m.s.on]?.() : null;
    if (f) return m.base.set(f.x, f.y + (m.s.y - 3.6), f.z);
    m.base.set(m.s.at[0], m.s.y, m.s.at[1]);
    // words on the wind: from its speaker, up and over, to fan out round Zip (m.follow, set each tick)
    if (!m.s.drift || m.drift <= 0) return m.base;
    const k = T.MathUtils.smootherstep(m.drift, 0, 1);
    return m.base.lerp(m.follow, k).setY(m.base.y + Math.sin(Math.PI * k) * 2.2 * (1 - k));
  };
  let gatherAt = -1;
  // one word lifts off at a time and its speaker's line shows for LINE_SECS, so a phone shows one line at once
  // (blind run 34: "three bubbles stacked on each other")
  const GATHER_NEAR = 14, GATHER_SECS = 2.4, GATHER_GAP = 1.1, LINE_SECS = 1.0, RING_R = 1.9, /** the row's height over his feet */ RISE = 1.95;
  // the word the one button offers holds still while the player reaches for it (kit/target.ts)
  const aim = stickyTarget<typeof motes[number]>({ hold: .6 });
  const OFFER_HOLD = .6; let rival: typeof motes[number] | null = null, rivalT = 0;
  const want = new T.Vector3(), fwd = new T.Vector3(), side = new T.Vector3();
  const take = (m: typeof motes[number]) => {
    if (m.taken || flying || !o.absorb(m.s.word)) return false;
    m.taken = true; m.lineOn = false; m.grp.visible = false; m.shaft.mesh.visible = false; m.pillar.mesh.visible = false;
    g.label('echo-from-' + m.s.id, null);   // (taken in mid-drift: its speaker's line goes with it)
    const F = takes++ === 0 ? o.first : undefined;
    const w = glyph(m.s.word, { height: .3 * (F?.scale ?? 1), color: HOLO.found, backing: false }); w.position.copy(ECHO_OFFER.self && m.s.wind ? m.grp.position : where(m)); root.add(w);
    flying = { m: w, from: w.position.clone(), t: 0, word: m.s.word, src: m.s, secs: F?.secs ?? .75, burst: F?.burst ?? 16 };
    reach.mesh.visible = true; sfx.whoosh(); fx.burst(w.position, F?.burst ?? 14, 1.8, HOLO.found);
    if (F) { const fw = flying; flares.flare(() => fw.m.position, HOLO.found, F.flash, F.secs * .8); flares.flare(chest.clone(), '#ffffff', F.flash, .6); sfx.chime(); }
    g.label('echo-line', null);
    return true;
  };
  const tapAt = (ray: T.Raycaster) => {
    if (!enabled || flying || o.canTap?.() === false) return false;
    // where the finger is on screen (the tap's ray runs from the lens through it)
    const q = tapQ.copy(ray.ray.origin).add(ray.ray.direction).project(o.camera), fx = (q.x + 1) / 2 * innerWidth, fy = (1 - q.y) / 2 * innerHeight;
    // the word whose box (plus TAP_PAD) holds the finger; two boxes holding it: the nearer middle
    let m: typeof motes[number] | undefined, best = Infinity;
    for (const x of live()) { const b = boxOf(x); if (!b || x.dim) continue;
      if (fx < b.x0 - TAP_PAD || fx > b.x1 + TAP_PAD || fy < b.y0 - TAP_PAD || fy > b.y1 + TAP_PAD) continue;
      const d = Math.hypot(fx - (b.x0 + b.x1) / 2, fy - (b.y0 + b.y1) / 2); if (d < best) { best = d; m = x; } }
    // (task P1-W) the "Tap" prompt over a word is part of its target: a finger on its ring or its label takes the word under it
    if (!m) for (const el of document.querySelectorAll<HTMLElement>('.tap-prompt')) { if (el.offsetParent === null || getComputedStyle(el).visibility === 'hidden') continue;
      const rs = [...el.children].map(c => c.getBoundingClientRect()).filter(r => r.width > 0); if (!rs.some(r => fx >= r.left - TAP_PAD && fx <= r.right + TAP_PAD && fy >= r.top - TAP_PAD && fy <= r.bottom + TAP_PAD)) continue;
      const pr = el.getBoundingClientRect(), px = (pr.left + pr.right) / 2; let bd = Infinity;
      for (const x of live()) { const b = boxOf(x); if (!b || x.dim) continue; const d = Math.abs((b.x0 + b.x1) / 2 - px) + Math.max(0, b.y0 - pr.bottom); if (d < bd && d < 120) { bd = d; m = x; } } }
    if (!m) return false;
    const z = o.zip(), p = where(m);
    if (Math.hypot(p.x - z.x, p.z - z.z) > (o.reachTap ?? REACH_TAP)) { g.toast(`Too far to hear “${m.s.word}”. Walk closer!`, 1400); return true; }
    return take(m);
  };
  // a word's box on screen (CSS px) as it is drawn now, and its distance from the lens; null: not drawn, behind or off screen
  const tapQ = new T.Vector3(), bxV = new T.Vector3();
  const boxOf = (m: typeof motes[number]) => {
    if (!m.grp.visible || !root.visible || !m.word.visible) return null;
    // (the plane's own four corners as drawn: a world-axis box round a turned plane drew it up to a third wider)
    m.grp.updateMatrixWorld(true); const pg = (m.word.geometry as T.PlaneGeometry).parameters, hw = pg.width / 2, hh = pg.height / 2;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 4; i++) { bxV.set(i & 1 ? hw : -hw, i & 2 ? hh : -hh, 0).applyMatrix4(m.word.matrixWorld).project(o.camera); if (bxV.z > 1) return null;
      const x = (bxV.x + 1) / 2 * innerWidth, y = (1 - bxV.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0 || x0 > innerWidth || y1 < 0 || y0 > innerHeight) return null;
    return { x0, y0, x1, y1, d: m.grp.position.distanceTo(o.camera.position) };
  };
  // The world HUD has no separate Catch button. Keep the visible offer and its hit box
  // together at the same depth. Wind and reach still use the world position.
  const insetPoint = new T.Vector3();
  function insetWindOffer(m: typeof motes[number]) {
    const b = boxOf(m);
    if (!b) return;
    const pad = 10;
    const dx = Math.max(0, pad - b.x0) - Math.max(0, b.x1 + pad - innerWidth);
    if (!dx || b.x1 - b.x0 > innerWidth - 2 * pad) return;
    insetPoint.copy(m.grp.position).project(o.camera);
    insetPoint.x += 2 * dx / innerWidth;
    m.grp.position.copy(insetPoint.unproject(o.camera));
  }
  // the row the words that come to Zip stand in, across the view beyond him (a fan on the far side put both of the skiff's
  // first words on one side of him: the fan was spread for all six of its words, four of them not out yet)
  const rowAt = new Map<typeof motes[number], T.Vector3>(), rowC = new T.Vector3(), rowF = new T.Vector3(), rowP = new T.Vector3();
  let besideSide = 0;   // (held sideways: -1 the row stands left of Zip, 1 right; 0 not chosen yet)
  const layRow = (z: T.Vector3) => {
    rowAt.clear();
    const L = motes.filter(m => m.s.drift && !m.taken && !m.held && m.startAt >= 0).sort((a, b) => a.order - b.order); if (!L.length) return;
    const cam = o.camera as T.PerspectiveCamera, W = innerWidth, H = innerHeight, wide = W > H; cam.getWorldDirection(rowF);
    // (task P1-X) held sideways the row's anchor is Zip himself, at his chest and his own depth; upright, ahead of him over his head
    if (wide) rowC.set(z.x, z.y + ROW_BESIDE.y, z.z); else rowC.set(z.x + fwd.x * RING_R, z.y + RISE, z.z + fwd.z * RING_R);
    const dC = Math.max(1.2, rowP.subVectors(rowC, cam.position).dot(rowF)), ppm = H / (2 * Math.tan(T.MathUtils.degToRad((cam.fov ?? 50) / 2)) * dC);
    const c = rowP.copy(rowC).project(cam), cx = (c.x + 1) / 2 * W, cy = (1 - c.y) / 2 * H;
    // each word's drawn size at that depth (its plane, as it is scaled), then rows that fit the view's width
    const size = L.map(m => { const g = m.word.geometry as T.PlaneGeometry, s = m.grp.scale.x > .05 ? m.grp.scale.x : (m.s.size ?? 1); return m.box ? [m.box.x1 - m.box.x0, m.box.y1 - m.box.y0] : [g.parameters.width * s * ppm, g.parameters.height * s * ppm]; });   // (as drawn last frame: far from Zip a word grows)
    // held sideways: the side of him with more room (kept unless the other has ROW_BESIDE.hold px more), from his edge outward
    const zr = ROW_BESIDE.halfW * ppm + ROW_BESIDE.gap, roomL = cx - zr - EDGE_PX, roomR = W - EDGE_PX - (cx + zr);
    if (wide) { const hMax = Math.max(...size.map(x => x[1])), wMax = Math.max(...size.map(x => x[0])), off = [...document.querySelectorAll<HTMLElement>(ROW_BESIDE.keepOff)].map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
      // (a side is open when its first row's band, as wide as its room, crosses no kept-off part; an open side with room for the
      // widest word wins, else the roomier; the side held unless the other is better by ROW_BESIDE.hold px)
      const open = (s: number) => { const x0 = s > 0 ? cx + zr : cx - zr - (s > 0 ? roomR : roomL), x1 = s > 0 ? W - EDGE_PX : cx - zr; return !off.some(r => r.right > x0 && r.left < x1 && r.bottom > cy - hMax / 2 && r.top < cy + hMax / 2); };
      const score = (s: number) => (s > 0 ? roomR : roomL) + (open(s) && (s > 0 ? roomR : roomL) >= wMax ? 1e4 : 0);
      if (!besideSide || score(-besideSide) > score(besideSide) + ROW_BESIDE.hold) besideSide = score(1) >= score(-1) ? 1 : -1; }
    const room = wide ? Math.max(MIN_APART, besideSide > 0 ? roomR : roomL) : W - 2 * EDGE_PX;   // (side and room: sideFor below)
    const rows: number[][] = [[]]; let used = 0;
    L.forEach((_, i) => { const w = size[i][0], cur = rows[rows.length - 1], add = cur.length ? Math.max(MIN_APART, (size[cur[cur.length - 1]][0] + w) / 2 + GAP_PX) : w / 2;
      if (cur.length && used + add + w / 2 > room) { rows.push([i]); used = w / 2; } else { cur.push(i); used += add; } });
    const rowH = Math.max(...size.map(x => x[1])) + GAP_PX + .14 * ppm;   // (its bob, up and down, kept out of the gap)
    rows.forEach((r, j) => {
      const xs: number[] = []; r.forEach((i, k) => xs.push(k ? xs[k - 1] + Math.max(MIN_APART, (size[r[k - 1]][0] + size[i][0]) / 2 + GAP_PX) : 0));
      const span = xs[xs.length - 1] + (size[r[0]][0] + size[r[r.length - 1]][0]) / 2;
      // held sideways: the first word nearest him, the rest outward, the whole row kept on screen; upright: centred across the view
      // beyond him
      let at: number[];
      if (wide) { const dir = besideSide, inner = cx + dir * zr, h0 = size[r[0]][0] / 2; at = xs.map(x => inner + dir * (h0 + x));
        const lo = Math.min(...at.map((x, k) => x - size[r[k]][0] / 2)), hi = Math.max(...at.map((x, k) => x + size[r[k]][0] / 2)), shift = lo < EDGE_PX ? EDGE_PX - lo : hi > W - EDGE_PX ? W - EDGE_PX - hi : 0;
        at = at.map(x => x + shift); }
      else { const x0 = T.MathUtils.clamp(cx - span / 2, EDGE_PX, Math.max(EDGE_PX, W - EDGE_PX - span)) + size[r[0]][0] / 2; at = xs.map(x => x0 + x); }
      let y = Math.max(H * .2 + size[0][1] / 2, cy - j * rowH);   // (under the goal line: a finger there lands on it)
      // (held sideways, a row that would still cross a kept-off part, the stick's zone: it moves along past it if it still fits on
      // screen, else it stands over it)
      if (wide) { const hh = Math.max(...r.map(i => size[i][1])) / 2;
        for (const e of document.querySelectorAll<HTMLElement>(ROW_BESIDE.keepOff)) { const q = e.getBoundingClientRect(), x0 = Math.min(...at.map((x, k) => x - size[r[k]][0] / 2)), x1 = Math.max(...at.map((x, k) => x + size[r[k]][0] / 2));
          if (!(q.width > 0 && q.right > x0 && q.left < x1 && q.bottom > y - hh && q.top < y + hh)) continue;
          const right = q.right + TAP_PAD - x0, left = x1 - (q.left - TAP_PAD);
          if (x1 + right <= W - EDGE_PX && (q.left <= x0 || x0 - left < EDGE_PX)) at = at.map(x => x + right); else if (x0 - left >= EDGE_PX) at = at.map(x => x - left); else y = Math.min(y, q.top - TAP_PAD - hh); } }
      r.forEach((i, k) => { const v = rowP.set(at[k] / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position).normalize();
        rowAt.set(L[i], new T.Vector3().copy(cam.position).addScaledVector(v, dC / Math.max(.2, v.dot(rowF)))); });
    });
  };
  // two tappable words closer than a thumb can tell apart: only the nearer the lens stays tappable, the other dims
  const declutter = () => {
    const on = live().map(m => ({ m, b: boxOf(m) })).filter((x): x is { m: typeof motes[number]; b: NonNullable<ReturnType<typeof boxOf>> } => !!x.b).sort((a, b) => a.b.d - b.b.d);
    for (const x of on) { x.m.box = x.b; const was = x.m.dim;
      x.m.dim = on.some(y => y !== x && y.b.d < x.b.d && !y.m.dim && (Math.hypot((x.b.x0 + x.b.x1 - y.b.x0 - y.b.x1) / 2, (x.b.y0 + x.b.y1 - y.b.y0 - y.b.y1) / 2) < MIN_APART
        || (x.b.x0 - TAP_PAD < y.b.x1 + TAP_PAD && y.b.x0 - TAP_PAD < x.b.x1 + TAP_PAD && x.b.y0 - TAP_PAD < y.b.y1 + TAP_PAD && y.b.y0 - TAP_PAD < x.b.y1 + TAP_PAD)));
      if (was !== x.m.dim) setHolo(x.m.halo.material as T.Material, { opacity: x.m.dim ? .2 : .7 }); }
    for (const m of motes) if (!on.some(x => x.m === m)) { m.box = null; if (m.dim) { m.dim = false; setHolo(m.halo.material as T.Material, { opacity: .7 }); } }
  };
  const untap = g.onTap(tapAt);

  return {
    get enabled() { return enabled; },
    /** words on the wind, for tests: where each gathering word is in its drift */
    get gathering() { return motes.filter(m => m.s.drift && !m.taken && !m.held).map(m => ({ word: m.s.word, drift: +m.drift.toFixed(2), landed: m.landed, at: where(m).toArray().map(v => +v.toFixed(2)), box: m.box ? [m.box.x0, m.box.y0, m.box.x1, m.box.y1].map(v => Math.round(v)) : null, tappable: !!m.box && !m.dim })); },
    /** (task P1-X, for tests) how the row stands beside Zip held sideways (data) */
    get rowSpec() { return ROW_BESIDE; },
    /** every word a tap can take now, for tests: its box on screen (CSS px; a tap within TAP_PAD of it takes it) */
    get targets() { return live().filter(m => m.box).map(m => ({ word: m.s.word, box: [m.box!.x0, m.box!.y0, m.box!.x1, m.box!.y1].map(v => Math.round(v)), tappable: !m.dim, pad: TAP_PAD })); },
    /** words on the wind, for tests: where each is, and how far it leans aside of Zip (task P1-V) */
    get windWords() { return live().filter(m => m.s.wind).map(m => ({ word: m.s.word, windT: +m.windT.toFixed(2), at: where(m).toArray().map(v => +v.toFixed(2)), lean: +m.lean.toFixed(2) })); },
    /** words Zip carries, in the order he found them */
    get carried() { return orbit.map(x => x.word); },
    get flying() { return !!flying; },
    enable(v = true) { enabled = v; root.visible = v; if (!v) g.label('echo-line', null); },
    /** show or hide the little orbit (hidden while the engine is open) */
    showOrbit(v: boolean) { orbitShown = v; },
    /** give Zip a word without a source (restoring a save, or a generated word) */
    carry(word: string) { if (orbit.some(x => x.word === word)) return; const m = glyph(word, { height: .14, color: MADE.has(word) ? HOLO.made : HOLO.found, backing: false }); root.add(m); orbit.push({ word, m, a: orbit.length * 1.3 }); },
    /** the wind drops: every word still on it fades where it is (none rise again) */
    calm() { for (const m of motes) if (m.s.wind && !m.taken) { if (m.grp.visible) fx.burst(where(m).clone(), 8, .9, HOLO.found); m.taken = true; m.grp.visible = m.shaft.mesh.visible = m.pillar.mesh.visible = false; } },
    markTaken(word: string) { for (const m of motes) if (m.s.word === word) { m.taken = true; m.grp.visible = m.shaft.mesh.visible = m.pillar.mesh.visible = false; } },
    /** a word comes into reach (its reach step has come): it lifts off whoever said it now and comes on the wind */
    release(word: string) {
      for (const m of motes) if (m.s.word === word && m.held) {
        m.held = false; m.grp.visible = true; m.pillar.mesh.visible = m.shaft.mesh.visible = true;
        if (m.s.drift) { if (gatherAt < 0) gatherAt = t; m.startAt = t + .2; }
      }
    },
    /** a tap that may be on a word (the engine passes its taps here first while it is open) */
    tap: tapAt,
    /** the word on offer right now, on screen (tests tap it like a player) */
    offerAt(): [number, number] | null {
      const m = live().find(x => !x.dim && (x.landed || (x.s.drift ? x.drift >= 1 : !x.s.drift && Math.hypot(where(x).x - o.zip().x, where(x).z - o.zip().z) < x.s.reach)));
      if (!m) return null;
      if (ECHO_OFFER.self && m.s.wind && m.box) return [Math.round((m.box.x0 + m.box.x1) / 2), Math.round((m.box.y0 + m.box.y1) / 2)];
      const p = where(m).clone().project(o.camera);
      return [Math.round((p.x + 1) / 2 * innerWidth), Math.round((1 - p.y) / 2 * innerHeight)];
    },
    /** the nearest unabsorbed source (for the goal beacon) */
    nearest(z: T.Vector3, only?: string[], awayOnly = false) {
      let best: T.Vector3 | null = null, bd = 1e9;
      for (const m of live()) { if ((only && !only.includes(m.s.word)) || (awayOnly && m.landed)) continue; const p = where(m), d = Math.hypot(p.x - z.x, p.z - z.z); if (d < bd) { bd = d; best = p.clone().setY(p.y - .6); } }
      return best;
    },
    /** the one-button action for a source in reach, if any */
    action(z: T.Vector3): { label: string; use: () => void; at: T.Vector3; action: string; snug?: { lift: () => number | null; short: string } } | null {
      if (!enabled || flying) { offered = null; return null; }
      // Of the words in reach, the one the player is looking at wins, then the nearest
      // (kit/target.ts; nearest alone made a decoy one step closer the only word E could take).
      o.camera.getWorldDirection(look);
      const cands = live().filter(m => !m.dim).map(m => { const p = where(m); return { item: m, x: p.x, z: p.z, r: m.landed ? Math.max(m.s.reach, Math.hypot(p.x - z.x, p.z - z.z) + .5) : m.s.reach }; }), want = o.prefer?.() ?? [];   // (a word that came to him is at hand wherever its row put it: task P1-W)
      const pool = want.length ? cands.filter(c => want.includes(c.item.s.word)) : cands, fy = o.facing?.();
      const near = (fy !== undefined ? pickFacing(pool, z, { face: { x: -Math.sin(fy), z: -Math.cos(fy) }, look, eye: o.camera.position, prev: offered as typeof motes[number] | null })?.item : aim.pick(pool, z, look, t)?.item) ?? null;
      // (task P1-Y4, blind run 54: the brackets framed "toward", the press took "sink": two words in one column beside Zip are almost the
      // same angle from where he faces, and the pick flipped between them under the thumb) the word on offer stays on offer until another
      // has been the better pick for OFFER_HOLD s, or it is out of reach
      let chosen = near; if (offered && near && near !== offered && pool.some(c => c.item === offered && Math.hypot(c.x - z.x, c.z - z.z) < c.r)) { if (rival !== near) { rival = near; rivalT = t; } if (t - rivalT < OFFER_HOLD) chosen = offered as typeof near; } else rival = null;
      const near2 = chosen; offered = near2;
      if (!near2) { g.label('echo-line', null); return null; }
      // a word at his side shows only itself and its button (run 33's phone screens stacked a Tap ring, the button, a
      // thought and the speaker's line over one word, and hid the word); its line was shown as it lifted off its speaker
      const p = where(near2); if ((near2.s.drift && near2.drift > 0) || motes.some(x => x.lineOn)) g.label('echo-line', null);   // (one speaker line at a time) else g.label('echo-line', near.s.line, tmp.copy(p).setY(p.y + .45));
      // (task P1-X) held sideways, the button of a word beside Zip is small and sits on the word's top edge: the band over the row stays
      // free for a callout
      const m = near2, snug = m.landed && innerWidth > innerHeight ? { lift: () => m.box ? (m.box.y1 - m.box.y0) / 2 + ROW_BESIDE.buttonGap : null, short: ROW_BESIDE.button } : undefined;
      return { label: `Catch “${m.s.word}”`,   /* one verb: the goal line says "Catch" too (review B 4) */ use: () => { take(m); }, at: m.grp.position, action: 'absorb.' + m.s.word, snug };
    },
    tick(dt: number) {
      t += dt; fx.tick(dt); flares.tick(dt);
      const z = o.zip(); chest.copy(z).setY(z.y + 1.0);
      // when Zip first comes near a speaker whose word drifts, the stop's words lift off one after another and come to him
      if (gatherAt < 0 && live().some(m => m.s.drift && Math.hypot(m.s.at[0] - z.x, m.s.at[1] - z.z) < GATHER_NEAR)) { gatherAt = t; sfx.whoosh(); }
      // each word on the wind lifts off in turn (one at a time: one speaker's line on screen at once)
      if (gatherAt >= 0) for (const m of live()) if (m.s.drift && m.startAt < 0) m.startAt = gatherAt + m.order * GATHER_GAP;
      const rest = o.restAt?.() ?? null;
      o.camera.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1); fwd.normalize(); side.set(-fwd.z, 0, fwd.x);
      let resting = 0; if (!rest && gatherAt >= 0) layRow(z);
      for (const m of motes) {
        if (m.taken || m.held) continue;
        if (m.s.wind && enabled) {
          // the word on offer hovers where it is while it is in reach (run 37: "vanished before I could press it")
          const w = m.s.wind, held = m === offered && m.windT > 1.6 && Math.hypot(where(m).x - z.x, where(m).z - z.z) < m.s.reach + .3;
          if (!held) m.windT += dt * (m.windT > 1.6 ? o.windPace?.(m.s.word) ?? 1 : 1);
          m.grp.visible = m.windT >= 0; m.pillar.mesh.visible = m.shaft.mesh.visible = false;
          if (m.windT < 0) continue;
          if (m.windT - dt < 0) { fx.burst(tmp.set(m.s.at[0], m.s.y + .3, m.s.at[1]), 10, 1.1, HOLO.found); sfx.bell((motes.indexOf(m) % 5) + 2, .25); }
          if (m.windT >= w.secs) { fx.burst(where(m).clone(), 12, 1.2, HOLO.made); o.onCaught?.(m.s.word, m.s); m.windT = -(w.again ?? 8); m.grp.visible = false; m.aside.set(0, 0, 0); continue; }
          // near him it swings out to his side of the view, clear of his head (task P1-V; the flow test's first word sat over
          // him at 844x390): seen from the lens, at least ASIDE of the view's width from the line through Zip, pushed along
          // the camera's side axis (a word deeper in the scene than Zip lines up with his head from a lens off to one side)
          { m.aside.set(0, 0, 0); const p = where(m), cp = o.camera.position, d = Math.hypot(p.x - z.x, p.z - z.z);
            const dW = (p.x - cp.x) * fwd.x + (p.z - cp.z) * fwd.z, dZ = Math.max(.5, (z.x - cp.x) * fwd.x + (z.z - cp.z) * fwd.z);
            const rel = (p.x - cp.x) * side.x + (p.z - cp.z) * side.z - ((z.x - cp.x) * side.x + (z.z - cp.z) * side.z) * dW / dZ;
            const cam = o.camera as T.PerspectiveCamera, want = ASIDE * 2 * Math.tan(T.MathUtils.degToRad((cam.fov ?? 50) / 2)) * (cam.aspect ?? 1) * Math.max(.5, dW);
            // (it is aside before it comes into reach: from 4 m out, fully by 0.5 m outside its reach)
            const k = T.MathUtils.smoothstep(m.s.reach + 4 - d, 0, 3.5), push = dW > .5 && Math.abs(rel) < want ? ((rel < 0 ? -1 : 1) * want - rel) * k : 0;
            m.lean = m.lean + (push - m.lean) * Math.min(1, dt * 5); m.aside.set(side.x * m.lean, 0, side.z * m.lean); }
        }
        if (m.s.drift && gatherAt >= 0) {
          // its place: a fan round him on the far side from the camera, like fireflies waiting to be caught: close, so
          // walls rarely hide them, and never between him and the lens (a full circle put a word and its labels over
          // him each time it came round; a row further ahead hid behind a gateway's beam)
          if (rest) want.copy(rest).setY(rest.y + resting++ * .6 + Math.sin(t * 1.3 + m.phase) * .06);   // beside his open engine, in sight
          else { const r = rowAt.get(m); if (r) want.copy(r); else want.set(z.x + fwd.x * RING_R, z.y + RISE, z.z + fwd.z * RING_R); want.y += Math.sin(t * 1.3 + m.phase) * .05; }   // (task P1-W: in the row across the view)
          // (task P1-X: held sideways a word that came to him keeps up with its place beside him, so a turn of the view or a new word
          // in the row never carries it off the screen for long)
          if (m.drift === 0) m.follow.copy(want); else m.follow.lerp(want, Math.min(1, dt * (m.landed && innerWidth > innerHeight ? ROW_BESIDE.settle : 2.2)));
          if (!m.landed) {
            const was = m.drift; m.drift = T.MathUtils.clamp((t - m.startAt) / GATHER_SECS, 0, 1);
            // as it lifts off, the sentence it came out of shows over whoever said it
            if (was === 0 && m.drift > 0) { fx.burst(tmp.set(m.s.at[0], m.s.y, m.s.at[1]), 12, 1.2, HOLO.found); g.label('echo-from-' + m.s.id, m.s.line, new T.Vector3(m.s.at[0], m.s.y + .45, m.s.at[1])); m.liftAt = t; m.lineOn = true; }
            if (m.drift >= 1) {
              m.landed = true; sfx.bell(m.order + 3, .4); fx.burst(where(m).clone(), 14, 1.3, HOLO.found);
              // at his side it is drawn over the world: posts and bells near him no longer hide it (run 34)
              for (const x of [m.word, m.halo]) { (x.material as T.Material).depthTest = false; x.renderOrder = 40; }
            }
          }
          // its speaker's line goes a moment after it lifts off (before the next one lifts)
          if (m.lineOn && t - m.liftAt >= LINE_SECS) { m.lineOn = false; g.label('echo-from-' + m.s.id, null); }
        }
        const p = where(m); m.grp.position.set(p.x, p.y + Math.sin(t * 1.6 + m.phase) * .07, p.z); faceCamera(m.grp, o.camera);
        m.halo.rotation.z = t * .6; m.halo.scale.setScalar(1 + .08 * Math.sin(t * 3 + m.phase));
        const d = Math.hypot(p.x - z.x, p.z - z.z), near = d < m.s.reach;
        // the first time Zip comes within earshot, the word calls out: a soft chime and a glint
        if (!m.called && d < CALL_OUT) { m.called = true; sfx.bell(motes.indexOf(m) + 2, .35); fx.burst(p, 10, 1.1, HOLO.found); }
        // with a short tap reach (a small test area), words out of reach stay small and dim, so the
        // ones here read as the ones to take (run 13 walked toward the bigger words across the gap)
        const beyond = !!o.reachTap && d > o.reachTap + 1.5;
        setHolo(m.word.material as T.Material, { intensity: m.dim ? .7 : near ? 2.4 : beyond ? 1.1 : 1.8, opacity: m.dim ? .45 : 1 });   // (a dimmed word is not tappable: task P1-W)
        // far words grow so they stay readable; near ones pulse to say "take me"
        // ...and step aside when the camera swings right up to them (a word filling the lens reads as a glitch)
        const lens = T.MathUtils.smoothstep(m.grp.position.distanceTo(o.camera.position), .9, 2.4);
        // (task P1-X) held sideways, a word that came to him is drawn at least ROW_BESIDE.minH px tall (as on an upright phone)
        let floor = 1; if (m.landed && innerWidth > innerHeight) { const cam = o.camera as T.PerspectiveCamera, dW = Math.max(.5, tmp.subVectors(m.grp.position, cam.position).dot(look.set(0, 0, -1).applyQuaternion(cam.quaternion))), ppm = innerHeight / (2 * Math.tan(T.MathUtils.degToRad((cam.fov ?? 50) / 2)) * dW);
          floor = Math.max(1, ROW_BESIDE.minH / ((m.word.geometry as T.PlaneGeometry).parameters.height * (m.s.size ?? 1) * ppm)); }
        m.grp.scale.setScalar(Math.max(floor > 1 ? floor * (m.s.size ?? 1) : 0, (beyond ? .8 : Math.max(floor, Math.min(2.2, d / 5))) * (m.s.size ?? 1) * (near ? 1 + .06 * Math.sin(t * 6) : 1)) * Math.max(.001, lens));   // (the pulse never takes it under the floor) m.grp.visible = lens > .02; if (m.landed && innerWidth > innerHeight) m.halo.scale.multiplyScalar(ROW_BESIDE.halo / floor);   // (the ring under it does not grow with the letters, and beside him it is small: a ring round his feet read as clutter)
        if (ECHO_OFFER.self && m === offered && !m.dim) { const ring = (t * ECHO_OFFER.ringHz) % 1;   // (its ring swells out and fades, again and again: it rings)
          setHolo(m.word.material as T.Material, { intensity: ECHO_OFFER.glow * (1 + .12 * Math.sin(t * 7)) }); m.halo.scale.multiplyScalar(1 + ring * ECHO_OFFER.ring); setHolo(m.halo.material as T.Material, { opacity: .9 * (1 - ring) + .15 });
          const zs = tmp.copy(z).project(o.camera).x, ws = where(m).clone().project(o.camera).x; m.grp.rotation.z += ((zs < ws ? 1 : -1) * ECHO_OFFER.lean - m.grp.rotation.z) * Math.min(1, dt * 6); }
        else if (ECHO_OFFER.self) { if (!m.dim) setHolo(m.halo.material as T.Material, { opacity: .7 }); m.grp.rotation.z *= 1 - Math.min(1, dt * 6); }
        if (ECHO_OFFER.self && m.s.wind && (m === offered || (!offered && near && o.prefer?.().includes(m.s.word)))) insetWindOffer(m);
        m.pillar.set(tmp.set(p.x, p.y + .3, p.z), new T.Vector3(p.x, p.y + 9, p.z), .03);
        // a gathered word keeps a thread back to whoever said it (it came out of their sentence)
        if (m.s.drift && m.drift > 0) m.shaft.set(tmp.set(p.x, p.y - .4, p.z), new T.Vector3(m.s.at[0], m.s.y - .2, m.s.at[1]), .008);
        else m.shaft.set(tmp.set(p.x, p.y - .4, p.z), new T.Vector3(p.x, m.s.on ? p.y - 1.4 : p.y - 2.0, p.z), .01);
      }
      if (flying) {
        flying.t = Math.min(1, flying.t + dt / flying.secs); const k = flying.t * flying.t * (3 - 2 * flying.t);
        flying.m.position.lerpVectors(flying.from, chest, k); flying.m.position.y += Math.sin(k * Math.PI) * .6; flying.m.scale.setScalar(1 - k * .6); faceCamera(flying.m, o.camera);
        reach.set(chest, flying.m.position, .03 * (1 - k * .5));
        if (flying.t >= 1) {
          if (flying.burst > 16) flares.flare(chest.clone(), HOLO.found, (o.first?.flash ?? 1) * 1.3, .7);
          root.remove(flying.m); reach.mesh.visible = false; fx.burst(chest, flying.burst, flying.burst > 16 ? 2.2 : 1.4, HOLO.found); sfx.catch(); sfx.chime();
          const done = flying; flying = null;
          if (!orbit.some(x => x.word === done.word)) { const m = glyph(done.word, { height: .14, color: HOLO.found, backing: false }); root.add(m); orbit.push({ word: done.word, m, a: orbit.length * 1.3 }); }   // two sources can share a word
          o.onAbsorbed?.(done.word, done.src);
        }
      }
      declutter();
      orbit.forEach((w, i) => {
        w.m.visible = orbitShown && root.visible;
        const a = t * .9 + i * (Math.PI * 2 / Math.max(1, orbit.length));
        w.m.position.set(z.x + Math.cos(a) * .62, z.y + 1.25 + Math.sin(t * 2 + i) * .06, z.z + Math.sin(a) * .62); faceCamera(w.m, o.camera);
      });
    },
    dispose() { untap(); },
  };
}
const MADE = new Set(['Blossom', 'Isle']);
