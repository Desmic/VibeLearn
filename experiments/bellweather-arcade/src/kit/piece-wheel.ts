import * as T from 'three';
import { glyph, setHolo, beam } from './holo';
import { drawGlyph } from './glyphs';
import type { Piece, PieceKind } from './gather-pieces';

// The wheel and the row (task AG1, second pass AG2; docs/THE-WHOLE-GAME.md 2.9): the ring in the speaker's chest opens as a
// wheel in the world, not a menu over it. Its pieces stand round his chest on the plane facing the eye, sized by the
// screen's short side (a picture can be told apart on a phone held sideways, and the wheel is as large in the frame on a
// laptop); each kind has its own shape as well as its colour (`shape`: a lettered tablet, a framed picture, a round moment
// with a light running round its rim), grouped by kind. It turns under a drag round its middle, the mouse wheel or keys:
// the pieces keep even spacing whatever the turn (each one's place is a function of the turn, never eased across the
// circle), and come to rest with one at the top. The piece at the top, or under the pointer, grows and shows its name.
// When more pieces are his than the circle holds they run on round it as a band, fading in and out at its foot.
// Picked pieces go into a row above the wheel, threads of light between them. The caller reads the row and stands a ghost
// of it in the world; a tap on his chest (the wheel's middle) makes it. The wheel's light is its own: nothing of it is drawn
// over him. Game-agnostic: pieces and kinds come in as data.

export type PieceShape = 'tablet' | 'frame' | 'round';
export interface WheelKind { kind: PieceKind; colour: string; shape?: PieceShape }
type Hit = { what: 'piece'; piece: Piece } | { what: 'row'; index: number } | { what: 'centre' } | { what: 'wheel' } | null;

const FACE = '"Caveat Brush", Georgia, serif';
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const texCache = new Map<string, T.CanvasTexture>();
function painted(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const hit = texCache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t); return t;
}
const rgba = (colour: string, k: number, a: number) => { const x = new T.Color(colour).multiplyScalar(k); return `rgba(${Math.min(255, x.r * 255) | 0},${Math.min(255, x.g * 255) | 0},${Math.min(255, x.b * 255) | 0},${a})`; };
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** a moment's rim: a brushed ring in the kind's colour, lighter and deeper streaks, a few invented glyphs on it, a soft dark
 *  shadow under it so it reads on a bright sky */
function roundRim(colour: string, seed: number) {
  return painted('round' + colour + seed, 256, 256, g => {
    g.translate(128, 128);
    const sh = g.createRadialGradient(0, 0, 80, 0, 0, 128); sh.addColorStop(0, 'rgba(8,10,28,.55)'); sh.addColorStop(1, 'rgba(8,10,28,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 128, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 26; i++) { const r0 = 98 + Math.sin(i * 7.1 + seed) * 6, w = 7 + (i % 5) * 2.2, a0 = i * .61 + seed, a1 = a0 + 1.4 + (i % 3) * .9;
      g.strokeStyle = i % 3 === 0 ? rgba(colour, 1.35, .6) : i % 3 === 1 ? rgba(colour, .7, .7) : rgba(colour, 1, .9); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r0, a0, a1); g.stroke(); }
    g.strokeStyle = rgba(colour, 1.6, .95); g.fillStyle = rgba(colour, 1.6, .95);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + seed * .3; drawGlyph(g, Math.cos(a) * 112, Math.sin(a) * 112, 13, seed * 31 + i); }
  });
}
/** a picture's frame: a square of brush strokes in the kind's colour, an invented glyph at each corner, a soft shadow */
function squareFrame(colour: string, seed: number) {
  return painted('frame' + colour + seed, 256, 256, g => {
    g.fillStyle = 'rgba(8,10,28,.5)'; g.filter = 'blur(6px)'; rr(g, 8, 8, 240, 240, 26); g.fill(); g.filter = 'none';
    g.clearRect(30, 30, 196, 196);
    let s = seed;
    for (let side = 0; side < 4; side++) for (let i = 0; i < 6; i++) { s = (s * 9301 + 49297) % 233280; const j = s / 233280;
      const w = 8 + (i % 3) * 3.5, off = 20 + j * 10, a = 26 + j * 30, b = 230 - (1 - j) * 30;
      g.strokeStyle = i % 3 === 0 ? rgba(colour, 1.35, .65) : i % 3 === 1 ? rgba(colour, .72, .75) : rgba(colour, 1, .92); g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
      if (side === 0) { g.moveTo(a, off); g.lineTo(b, off + (j - .5) * 4); } else if (side === 1) { g.moveTo(256 - off, a); g.lineTo(256 - off - (j - .5) * 4, b); }
      else if (side === 2) { g.moveTo(b, 256 - off); g.lineTo(a, 256 - off + (j - .5) * 4); } else { g.moveTo(off, b); g.lineTo(off + (j - .5) * 4, a); }
      g.stroke(); }
    g.strokeStyle = rgba(colour, 1.7, 1); g.fillStyle = rgba(colour, 1.7, 1);
    for (const [x, y] of [[22, 22], [234, 22], [234, 234], [22, 234]]) drawGlyph(g, x, y, 22, seed + x * 3 + y);
  });
}
/** a word's tablet: dark glass, rounded at the ends, a brushed edge in the kind's colour, the word lettered in the painted hand */
function tablet(word: string, colour: string) {
  return painted('tab' + colour + word, 320, 160, g => {
    g.fillStyle = 'rgba(8,10,28,.5)'; g.filter = 'blur(5px)'; rr(g, 6, 8, 308, 146, 66); g.fill(); g.filter = 'none';
    const gr = g.createLinearGradient(0, 14, 0, 146); gr.addColorStop(0, 'rgba(44,54,100,.97)'); gr.addColorStop(1, 'rgba(14,18,46,.97)');
    rr(g, 16, 18, 288, 124, 58); g.fillStyle = gr; g.fill();
    g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.strokeStyle = i === 0 ? rgba(colour, 1, .95) : i === 1 ? rgba(colour, 1.4, .55) : rgba(colour, .7, .6); g.lineWidth = 9 - i * 2.5; rr(g, 16 + i * 2, 18 + i * 1.5, 288 - i * 4, 124 - i * 3, 58); g.stroke(); }
    let px = 92; g.font = `400 ${px}px ${FACE}`; while (g.measureText(word).width > 236 && px > 36) { px -= 4; g.font = `400 ${px}px ${FACE}`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ffe9a8'; g.shadowBlur = 14; g.fillStyle = '#fff2c4'; g.fillText(word, 160, 84);
  });
}

/** sizes, as fractions of the screen's short side */
const LOOK = { piece: .14, radius: .34, grow: 1.6, row: .13, top: .06, wordK: .8 };

export function pieceWheel(o: { parent: T.Object3D; camera: T.Camera; host: HTMLElement; kinds: WheelKind[]; chest: () => T.Vector3; rowMax?: number; look?: Partial<typeof LOOK> }) {
  // (AG2) hidden until its first tick: the threads below are unit cylinders at the origin, and before anything ticked them (a
  // view drawn before the play's first frame) they stood at the court's middle as a 2 m bright drum
  const root = new T.Group(); root.name = 'piece-wheel'; root.visible = false; o.parent.add(root);
  const L = { ...LOOK, ...o.look }, MAX = o.rowMax ?? 3;
  const kindOf = (k: PieceKind) => o.kinds.find(x => x.kind === k);
  const colourOf = (k: PieceKind) => kindOf(k)?.colour ?? '#ffffff';
  const shapeOf = (k: PieceKind): PieceShape => kindOf(k)?.shape ?? 'round';
  /** a piece's footprint along the wheel (in piece sizes) */
  const foot = (p: Piece) => shapeOf(p.kind) === 'tablet' ? 1.38 * L.wordK : 1.24;
  type Card = { g: T.Group; mats: T.Material[]; geos: T.BufferGeometry[]; label: T.Mesh | null; sweep: T.Mesh | null; at: T.Vector3; seen: number; k: number; grow: number; sx: number; sy: number; rp: number; onWheel: boolean; move: number; fade: number };
  const cards = new Map<string, Card>();
  const basic = (tex: T.Texture | null, colour?: string, add = false) => new T.MeshBasicMaterial({ map: tex, color: colour ? new T.Color(colour).multiplyScalar(1.5) : 0xffffff, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: add ? T.AdditiveBlending : T.NormalBlending });
  function card(p: Piece): Card {
    const g = new T.Group(); g.name = 'piece-' + p.id; const shape = shapeOf(p.kind), col = colourOf(p.kind), seed = hash(p.word) % 97;
    const mats: T.Material[] = [], geos: T.BufferGeometry[] = [];
    const mesh = (geo: T.BufferGeometry, mat: T.Material, order: number) => { const m = new T.Mesh(geo, mat); m.renderOrder = order; mats.push(mat); geos.push(geo); g.add(m); return m; };
    let sweep: T.Mesh | null = null, labelY = -.8;
    if (shape === 'tablet') { mesh(new T.PlaneGeometry(1.75, .875), basic(tablet(p.word, col)), 1); labelY = 0; }
    else if (shape === 'frame') { mesh(new T.PlaneGeometry(.96, .96), basic(p.tex), 1); mesh(new T.PlaneGeometry(1.3, 1.3), basic(squareFrame(col, seed)), 2); labelY = -.86; }
    else {
      mesh(new T.CircleGeometry(.5, 40), basic(p.tex), 1); mesh(new T.PlaneGeometry(1.3, 1.3), basic(roundRim(col, seed)), 2);
      // a moment is time caught: a light runs round its rim
      sweep = mesh(new T.RingGeometry(.53, .62, 40, 1, 0, 1.2), basic(null, '#ffffff', true), 3); (sweep.material as T.MeshBasicMaterial).opacity = .8; labelY = -.86;
    }
    let label: T.Mesh | null = null;
    if (shape !== 'tablet') { label = glyph(p.word, { height: .3, color: col, intensity: 1.8, backing: true }); (label.material as T.Material).depthTest = false; label.renderOrder = 4; label.position.y = labelY; label.visible = false; g.add(label); }
    g.scale.setScalar(.001); root.add(g);
    return { g, mats, geos, label, sweep, at: o.chest().clone(), seen: 0, k: 0, grow: 1, sx: 0, sy: 0, rp: 0, onWheel: true, move: 1, fade: 1 };
  }
  let k = 0, open = false, scroll = 0, aim = 0, lastTurn = -9, clock = 0, frame = 0, glowK = 0, front: Piece | null = null, hoverId: string | null = null, perRad = 1;
  const row: Piece[] = [];
  const threads = [beam({ color: '#fff0c0', radius: .018, flow: true }), beam({ color: '#fff0c0', radius: .018, flow: true })];
  for (const b of threads) { b.mesh.visible = false; b.mesh.renderOrder = 39; (b.mesh.material as T.Material).depthTest = false; root.add(b.mesh); }
  // the wheel's own rim (a faint painted hoop through the pieces), and the chest ring's light while a moment can be held
  const hoopMat = new T.MeshBasicMaterial({ color: new T.Color('#ffe7a8').multiplyScalar(1.3), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false });
  const hoop = new T.Mesh(new T.TorusGeometry(1, .012, 6, 160), hoopMat); hoop.renderOrder = 38; root.add(hoop);
  const chestRing = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: new T.Color('#ffd9ee').multiplyScalar(1.5), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); chestRing.renderOrder = 37; root.add(chestRing);
  const camQ = new T.Quaternion(), right = new T.Vector3(), up = new T.Vector3(), fwd = new T.Vector3(), v = new T.Vector3();
  let pieces: Piece[] = [];
  // this frame's layout in page pixels: the chest on screen, the wheel's radius, a piece's size, world metres per pixel
  const lay = { cx: 0, cy: 0, r: 0, s: 0, wpp: .01, short: 400, left: 0, top: 0, w: 0, h: 0, rowY: 0, chestY: 0 };
  const angleOf = (s: number) => Math.PI / 2 - s / perRad;
  const api = {
    root, row,
    get isOpen() { return open; }, get openness() { return k; },
    /** the piece at the top of the wheel (in front of him) */
    get front() { return front; },
    /** the wheel's place on the page this frame (px): its middle, radius, a piece's size */
    get layout() { return { x: lay.left + lay.cx, y: lay.top + lay.cy, r: lay.r, piece: lay.s, wpp: lay.wpp, lift: lay.chestY - lay.cy }; },
    onRow: null as null | ((row: Piece[]) => void),
    open(on: boolean) { open = on; if (!on) hoverId = null; },
    /** the chest ring's own light, 0..1 (a moment can be held) */
    glow(x: number) { glowK = x; },
    /** turn it by an angle (radians, counter-clockwise as seen) */
    turn(d: number) { aim += d * perRad; lastTurn = clock; },
    /** the pointer is at (x, y) on the page (a mouse over the wheel): the piece under it grows and shows its name */
    hover(x: number, y: number) { const h = api.pick(x, y); hoverId = h?.what === 'piece' ? h.piece.id : null; },
    add(p: Piece) { if (row.length >= MAX || row.includes(p)) return false; row.push(p); api.onRow?.(row); return true; },
    removeAt(i: number) { row.splice(i, 1); api.onRow?.(row); },
    clear() { row.length = 0; api.onRow?.(row); },
    /** what a tap at (x, y) on the page is on */
    pick(x: number, y: number): Hit {
      if (k < .6) return null;
      const px = x - lay.left, py = y - lay.top;
      let best: Hit = null, bd = 1e9;
      for (const [id, c] of cards) { if (c.fade < .4) continue; const d = Math.hypot(px - c.sx, py - c.sy), lim = Math.max(22, c.rp * .62);
        if (d < lim && d < bd) { bd = d; const ri = row.findIndex(p => p.id === id); best = ri >= 0 ? { what: 'row', index: ri } : { what: 'piece', piece: pieces.find(p => p.id === id)! }; } }
      if (best) return best;
      const dc = Math.hypot(px - lay.cx, py - lay.cy);
      if (Math.hypot(px - lay.cx, py - lay.chestY) < Math.max(34, lay.s * .55)) return { what: 'centre' };   // (his chest, where things are made)
      if (dc < lay.r + lay.s) return { what: 'wheel' };
      return null;
    },
    /** draw it (call every frame); `list` the pieces he has */
    tick(dt: number, list: Piece[]) {
      frame++; clock += dt; pieces = list;
      k = Math.max(0, Math.min(1, k + (open ? dt * 3.2 : -dt * 4))); const ease = k * k * (3 - 2 * k);
      const cam = o.camera as T.PerspectiveCamera, c0 = o.chest();
      camQ.copy(cam.quaternion); right.set(1, 0, 0).applyQuaternion(camQ); up.set(0, 1, 0).applyQuaternion(camQ); cam.getWorldDirection(fwd);
      // the layout, in pixels of the page, by the short side
      const rect = o.host.getBoundingClientRect(); lay.left = rect.left; lay.top = rect.top; lay.w = rect.width; lay.h = rect.height; lay.short = Math.max(200, Math.min(rect.width, rect.height));
      const depth = Math.max(.3, v.copy(c0).sub(cam.position).dot(fwd)); lay.wpp = 2 * depth * Math.tan((cam.fov ?? 50) * Math.PI / 360) / Math.max(1, rect.height);
      v.copy(c0).project(cam); lay.cx = (v.x * .5 + .5) * rect.width; lay.chestY = (-v.y * .5 + .5) * rect.height;
      lay.s = L.piece * lay.short; const rowS = L.row * lay.short;
      // the wheel rings his chest; when his chest sits low in a short view (a phone), it rises (round his shoulders and head) so
      // the whole circle fits between the row's band at the top and the foot of the screen, never cut off at the bottom
      const R0 = L.radius * lay.short, topIn = L.top * lay.short + rowS * 1.32 + lay.s * L.grow * .5, footIn = rect.height - lay.s * .72;   // (a frame or a rim reaches .65 of a piece's size from its middle)
      lay.cy = Math.min(lay.chestY, Math.max(footIn - R0, (topIn + footIn) / 2));
      lay.rowY = Math.max(L.top * lay.short + rowS * .62, lay.cy - R0 - lay.s * L.grow * .5 - rowS * .75);
      const rTop = lay.cy - lay.rowY - rowS * .7 - lay.s * L.grow * .5, rFoot = footIn - lay.cy;
      lay.r = Math.max(lay.s * 1.5, Math.min(R0, rTop, rFoot));
      const W = lay.wpp, at = (px: number, py: number) => c0.clone().addScaledVector(right, (px - lay.cx) * W).addScaledVector(up, (lay.chestY - py) * W);
      // the hoop and the chest ring
      hoop.position.copy(at(lay.cx, lay.cy)); hoop.quaternion.copy(camQ); hoop.scale.setScalar(Math.max(.001, lay.r * W * (.4 + .6 * ease))); hoopMat.opacity = .32 * ease;
      const gk = open ? 0 : glowK; chestRing.position.copy(c0); chestRing.quaternion.copy(camQ);
      chestRing.scale.setScalar(lay.s * W * (.28 + .1 * gk + Math.sin(frame * .15) * .02 * gk)); (chestRing.material as T.MeshBasicMaterial).opacity = Math.min(.5, gk * .6);
      // on the wheel: by kind, in the kinds' order, a little gap between kinds; each piece's place is its offset along the band
      const onWheel = o.kinds.flatMap(kd => list.filter(p => p.kind === kd.kind && !row.includes(p)));
      const offs: number[] = []; let len = 0, last: PieceKind | null = null;
      for (const p of onWheel) { if (last !== null && p.kind !== last) len += .45; last = p.kind; offs.push(len + foot(p) / 2); len += foot(p); }
      if (onWheel.length && last !== null) len += .45;   // (the gap between the last kind and the first, round the back)
      const circ = 2 * Math.PI * lay.r / lay.s, band = len > circ * 1.04;   // (in piece sizes) the band runs on past the circle
      perRad = band ? lay.r / lay.s : len / (2 * Math.PI);
      // the turn eases toward its aim; at rest it settles with the nearest piece at the top
      if (clock - lastTurn > .28 && onWheel.length) { let bestS = 0, bd2 = 1e9; for (const off of offs) { const d = wrapS(off - aim, len); if (Math.abs(d) < bd2) { bd2 = Math.abs(d); bestS = d; } } aim += bestS * Math.min(1, dt * 7); }
      scroll += (aim - scroll) * Math.min(1, dt * 14);
      if (!open) { aim = scroll; }
      let frontD = 1e9, fr: Piece | null = null;
      const want = new Map<string, { x: number; y: number; s: number; label: boolean; fade: number; wheel: boolean }>();
      onWheel.forEach((p, i) => {
        const s0 = wrapS(offs[i] - scroll, len);
        // the grown piece at the top pushes its neighbours aside (a lens over the band), so it never sits on them
        const s = s0 + Math.sign(s0) * (L.grow - 1) * .62 * T.MathUtils.smoothstep(Math.abs(s0), 0, 1.1) * (band ? 1 : 1 - T.MathUtils.smoothstep(Math.abs(s0), len / 2 - 2, len / 2)), a = angleOf(s), r = lay.r * ease;
        // a band longer than the circle runs out of sight at the foot, leaving a gap there (never two ends on each other)
        const fade = band ? 1 - T.MathUtils.smoothstep(Math.abs(s), circ / 2 - 1.25, circ / 2 - .55) : 1;
        if (Math.abs(s0) < frontD) { frontD = Math.abs(s0); fr = p; }
        want.set(p.id, { x: lay.cx + Math.cos(a) * r, y: lay.cy - Math.sin(a) * r, s: shapeOf(p.kind) === 'tablet' ? L.wordK : 1, label: false, fade, wheel: true });
      });
      front = fr; const fp = fr as Piece | null;
      const big = hoverId && want.has(hoverId) ? hoverId : fp?.id;
      if (big && open) { const w = want.get(big)!; w.s *= L.grow; w.label = true; }
      if (fp && open && hoverId && hoverId !== fp.id) { const w = want.get(fp.id)!; w.s *= 1.18; }
      // the row: above the wheel, across the view, never over him
      row.forEach((p, i) => { const u = i - (row.length - 1) / 2, x = Math.max(rowS, Math.min(rect.width - rowS, lay.cx + u * rowS * 1.32));
        want.set(p.id, { x, y: lay.rowY, s: (shapeOf(p.kind) === 'tablet' ? L.wordK : 1) * L.row / L.piece, label: true, fade: 1, wheel: false }); });
      let rank = 0;
      for (const p of [...onWheel, ...row]) {
        let c = cards.get(p.id); if (!c) { c = card(p); cards.set(p.id, c); }
        const w = want.get(p.id)!; c.seen = frame;
        if (c.onWheel !== w.wheel) { c.onWheel = w.wheel; c.move = 0; }
        c.move = Math.min(1, c.move + dt * 4);
        const target = at(w.x, w.y);
        if (c.move < 1) c.at.lerp(target, Math.min(1, dt * 12)); else c.at.copy(target);   // (on the wheel: exactly on its circle)
        c.g.position.copy(c.at); c.g.quaternion.copy(camQ);
        c.grow += (w.s - c.grow) * Math.min(1, dt * 10); c.fade += (w.fade - c.fade) * Math.min(1, dt * 10);
        c.k += ((open ? 1 : 0) - c.k) * Math.min(1, dt * 8);
        const size = lay.s * W * c.grow * c.k * ease * (.6 + .4 * c.fade);
        c.g.scale.setScalar(Math.max(.001, size)); c.g.visible = c.fade > .02;
        for (const m of c.mats) (m as T.MeshBasicMaterial).opacity = (m === c.sweep?.material ? .8 : 1) * c.fade;
        if (c.label) c.label.visible = w.label && c.fade > .5;
        if (c.sweep) c.sweep.rotation.z = -clock * 2.4 + hash(p.id) % 7;
        const ord = 40 + (w.label ? 30 : 0) + (rank++ % 20); for (const ch of c.g.children) ch.renderOrder = ord * 5 + (ch === c.label ? 4 : (ch as T.Mesh).renderOrder % 5);
        v.copy(c.at).project(cam); c.sx = (v.x * .5 + .5) * rect.width; c.sy = (-v.y * .5 + .5) * rect.height; c.rp = lay.s * c.grow * ease;
      }
      for (const [id, c] of cards) if (c.seen !== frame) { c.g.removeFromParent(); for (const gg of c.geos) gg.dispose(); for (const m of c.mats) m.dispose(); if (c.label) { c.label.geometry.dispose(); (c.label.material as T.Material).dispose(); } cards.delete(id); }
      // threads of light between the pieces in the row
      threads.forEach((b, i) => { const a = row[i] && cards.get(row[i].id), z = row[i + 1] && cards.get(row[i + 1].id); b.mesh.visible = !!(a && z) && k > .2;
        if (a && z) { b.set(a.at, z.at, lay.s * W * .05 * (1 + Math.sin(frame * .2 + i) * .3)); setHolo(b.mesh.material as T.Material, { opacity: .6 * ease }); } });
      root.visible = k > .001 || glowK > .01;
    },
    dispose() { root.removeFromParent(); },
  };
  return api;
}
/** s wrapped into [-len/2, len/2) */
function wrapS(s: number, len: number) { if (len <= 0) return s; return ((s % len) + len * 1.5) % len - len / 2; }
export type PieceWheel = ReturnType<typeof pieceWheel>;
