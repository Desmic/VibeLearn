import * as T from 'three';
import { glyph, setHolo, beam } from './holo';
import { glowTexture } from './letter-creature';
import { drawGlyph } from './glyphs';
import type { Piece, PieceKind } from './gather-pieces';

// The wheel and the row (task AG1; docs/THE-WHOLE-GAME.md 2.9): the ring in the speaker's chest opens as a wheel in the
// world, not a menu over it. Its pieces are small painted roundels round him at the chest, grouped by kind (each kind its
// colour, its rim brushed with the town's invented glyphs), turning under a thumb's drag or the mouse wheel; the piece at
// the top is the one in front. Picked pieces go into a row in front of him and below, threads of light running between
// them. The caller reads the row and stands a ghost of it in the world; a tap on his chest (the ring's middle) makes it.
// No cards and no panels: everything is drawn in the world, over it, facing the eye. Game-agnostic: pieces come in as data.

export interface WheelKind { kind: PieceKind; colour: string }
type Hit = { what: 'piece'; piece: Piece } | { what: 'row'; index: number } | { what: 'centre' } | { what: 'wheel' } | null;

const FACE = '"Caveat Brush", Georgia, serif';
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rimCache = new Map<string, T.CanvasTexture>(), wordCache = new Map<string, T.CanvasTexture>();
/** a painted rim: a brushed ring in the kind's colour with lighter and deeper streaks and a few invented glyphs on it */
function rimTexture(colour: string, seed: number) {
  const key = colour + seed; const hit = rimCache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, col = new T.Color(colour);
  const css = (k: number, a: number) => { const x = col.clone().multiplyScalar(k); return `rgba(${Math.min(255, x.r * 255) | 0},${Math.min(255, x.g * 255) | 0},${Math.min(255, x.b * 255) | 0},${a})`; };
  g.translate(128, 128);
  for (let i = 0; i < 26; i++) { const r0 = 98 + Math.sin(i * 7.1 + seed) * 7, w = 7 + (i % 5) * 2.2, a0 = i * .61 + seed, a1 = a0 + 1.4 + (i % 3) * .9;
    g.strokeStyle = i % 3 === 0 ? css(1.35, .55) : i % 3 === 1 ? css(.7, .6) : css(1, .85); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r0, a0, a1); g.stroke(); }
  g.strokeStyle = css(1.6, .95); g.fillStyle = css(1.6, .95);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + seed * .3; drawGlyph(g, Math.cos(a) * 112, Math.sin(a) * 112, 13, seed * 31 + i); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; rimCache.set(key, t); return t;
}
/** a word's face: dark glass, the word lettered in the painted hand */
function wordTexture(word: string) {
  const hit = wordCache.get(word); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(96, 80, 10, 96, 96, 96); gr.addColorStop(0, 'rgba(40,52,96,.96)'); gr.addColorStop(1, 'rgba(14,18,46,.96)');
  g.fillStyle = gr; g.beginPath(); g.arc(96, 96, 95, 0, Math.PI * 2); g.fill();
  let px = 74; g.font = `400 ${px}px ${FACE}`; while (g.measureText(word).width > 160 && px > 30) { px -= 4; g.font = `400 ${px}px ${FACE}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ffe9a8'; g.shadowBlur = 12; g.fillStyle = '#fff2c4'; g.fillText(word, 96, 100);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; wordCache.set(word, t); return t;
}

export function pieceWheel(o: { parent: T.Object3D; camera: T.Camera; host: HTMLElement; kinds: WheelKind[]; chest: () => T.Vector3; radius?: number; size?: number; rowMax?: number }) {
  const root = new T.Group(); root.name = 'piece-wheel'; o.parent.add(root);
  const R = o.radius ?? 1.0, S = o.size ?? .34, MAX = o.rowMax ?? 3;
  const colourOf = (k: PieceKind) => o.kinds.find(x => x.kind === k)?.colour ?? '#ffffff';
  type Card = { g: T.Group; face: T.Mesh; rim: T.Mesh; label: T.Mesh; at: T.Vector3; seen: number; k: number };
  const cards = new Map<string, Card>();
  const faceMat = (tex: T.Texture) => new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  function card(p: Piece): Card {
    const g = new T.Group(); g.name = 'piece-' + p.id;
    const face = new T.Mesh(new T.CircleGeometry(.5, 40), faceMat(p.tex ?? wordTexture(p.word))); face.renderOrder = 41;
    const rim = new T.Mesh(new T.PlaneGeometry(1.28, 1.28), faceMat(rimTexture(colourOf(p.kind), hash(p.word) % 97))); rim.renderOrder = 42;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: colourOf(p.kind), transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, opacity: .35 })); halo.scale.setScalar(2.1); halo.renderOrder = 40;
    const label = glyph(p.word, { height: .3, color: colourOf(p.kind), intensity: 1.8, backing: true }); (label.material as T.Material).depthTest = false; label.renderOrder = 43; label.position.y = -.82; label.visible = p.kind !== 'word';
    g.add(halo, face, rim, label); g.scale.setScalar(.01); root.add(g);
    return { g, face, rim, label, at: o.chest().clone(), seen: 0, k: 0 };
  }
  let k = 0, open = false, spin = 0, spinV = 0, frame = 0, glowK = 0, front: Piece | null = null;
  const row: Piece[] = [];
  const threads = [beam({ color: '#fff0c0', radius: .018, flow: true }), beam({ color: '#fff0c0', radius: .018, flow: true })];
  for (const b of threads) { b.mesh.renderOrder = 39; (b.mesh.material as T.Material).depthTest = false; root.add(b.mesh); }
  // the hoop of the wheel, and the chest's own light (brightens while a moment can be held)
  const hoopMat = new T.MeshBasicMaterial({ color: new T.Color('#ffe7a8').multiplyScalar(1.4), transparent: true, opacity: 0, depthTest: false, toneMapped: false });
  const hoop = new T.Mesh(new T.TorusGeometry(R, .01, 6, 120), hoopMat); hoop.renderOrder = 38; root.add(hoop);
  const chestGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#ffd9ee', transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); chestGlow.renderOrder = 37; root.add(chestGlow);
  const camQ = new T.Quaternion(), right = new T.Vector3(), up = new T.Vector3(), toCam = new T.Vector3(), v = new T.Vector3();
  let pieces: Piece[] = [];
  const api = {
    root, row,
    get isOpen() { return open; }, get openness() { return k; },
    /** the piece at the top of the wheel (in front of him) */
    get front() { return front; },
    onRow: null as null | ((row: Piece[]) => void),
    open(on: boolean) { open = on; },
    /** the chest ring's own light, 0..1 */
    glow(x: number) { glowK = x; },
    turn(d: number) { spinV += d; },
    add(p: Piece) { if (row.length >= MAX || row.includes(p)) return false; row.push(p); api.onRow?.(row); return true; },
    removeAt(i: number) { row.splice(i, 1); api.onRow?.(row); },
    clear() { row.length = 0; api.onRow?.(row); },
    /** what a tap at (x, y) on the page is on */
    pick(x: number, y: number): Hit {
      if (k < .6) return null;
      const r = o.host.getBoundingClientRect(), px = (p: T.Vector3) => { v.copy(p).project(o.camera); return v.z > 1 ? null : [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; };
      const world = (m: number, at: T.Vector3) => { const d = Math.max(.1, at.distanceTo(o.camera.position)), f = (o.camera as T.PerspectiveCamera).fov ?? 50; return m / (2 * d * Math.tan(f * Math.PI / 360)) * r.height; };
      let best: Hit = null, bd = 1e9;
      for (const [id, c] of cards) { const s = px(c.at); if (!s) continue; const d = Math.hypot(x - s[0], y - s[1]), lim = Math.max(24, world(S * c.k * .62, c.at));
        if (d < lim && d < bd) { bd = d; const ri = row.findIndex(p => p.id === id); best = ri >= 0 ? { what: 'row', index: ri } : { what: 'piece', piece: pieces.find(p => p.id === id)! }; } }
      if (best) return best;
      const ch = px(o.chest()); if (ch && Math.hypot(x - ch[0], y - ch[1]) < Math.max(34, world(.34, o.chest()))) return { what: 'centre' };
      if (ch && Math.hypot(x - ch[0], y - ch[1]) < world(R * 1.5, o.chest())) return { what: 'wheel' };
      return null;
    },
    /** draw it (call every frame); `list` the pieces he has */
    tick(dt: number, list: Piece[]) {
      frame++; pieces = list;
      k = Math.max(0, Math.min(1, k + (open ? dt * 3.2 : -dt * 4))); const ease = k * k * (3 - 2 * k);
      spin += spinV; spinV *= Math.pow(.02, dt); if (!open) spinV = 0;
      const c0 = o.chest(); camQ.copy(o.camera.quaternion); right.set(1, 0, 0).applyQuaternion(camQ); up.set(0, 1, 0).applyQuaternion(camQ); toCam.copy(o.camera.position).sub(c0).normalize();
      hoop.position.copy(c0).addScaledVector(toCam, .15); hoop.quaternion.copy(camQ); hoop.scale.setScalar(.4 + .6 * ease); hoopMat.opacity = .45 * ease;
      chestGlow.position.copy(c0).addScaledVector(toCam, .2); const gk = Math.max(glowK, ease * .5); // (never a veil: smaller and fainter as the lens comes near his chest)
      const camNear = Math.min(1, Math.max(0, (o.camera.position.distanceTo(c0) - 1.2) / 3));
      chestGlow.scale.setScalar((.45 + gk * .9 + Math.sin(frame * .15) * .08 * glowK) * (.4 + .6 * camNear)); (chestGlow.material as T.SpriteMaterial).opacity = Math.min(.55, gk * .7) * camNear;
      // on the wheel: by kind, in the kinds' order, a gap between kinds; the one nearest the top is in front
      const onWheel = o.kinds.flatMap(kd => list.filter(p => p.kind === kd.kind && !row.includes(p)).slice(-8));
      const n = onWheel.length, groups = o.kinds.filter(kd => onWheel.some(p => p.kind === kd.kind)).length, slots = n + groups;
      let slot = 0, last: PieceKind | null = null, frontD = 9; front = null;
      const want = new Map<string, { at: T.Vector3; s: number; label: boolean }>();
      for (const p of onWheel) {
        if (last !== null && p.kind !== last) slot++; last = p.kind;
        const a = Math.PI / 2 + (slot++ / Math.max(1, slots)) * Math.PI * 2 + spin, top = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)));
        if (top < frontD) { frontD = top; front = p; }
        want.set(p.id, { at: c0.clone().addScaledVector(right, Math.cos(a) * R * ease).addScaledVector(up, Math.sin(a) * R * ease).addScaledVector(toCam, .15), s: 1, label: false });
      }
      if (front && open) { const w = want.get(front.id)!; w.s = 1.3; w.label = true; }
      // the row: in front of him, over the wheel, across the view (where nothing of the wheel or of him covers it)
      row.forEach((p, i) => { const u = i - (row.length - 1) / 2; want.set(p.id, { at: c0.clone().addScaledVector(up, R + .62).addScaledVector(right, u * .66).addScaledVector(toCam, .6), s: 1.15, label: true }); });
      for (const p of [...onWheel, ...row]) {
        let c = cards.get(p.id); if (!c) { c = card(p); cards.set(p.id, c); }
        const w = want.get(p.id)!; c.seen = frame;
        c.at.lerp(w.at, Math.min(1, dt * 9)); c.g.position.copy(c.at); c.g.quaternion.copy(camQ);
        c.k += ((open ? w.s : 0) - c.k) * Math.min(1, dt * 8); c.g.scale.setScalar(Math.max(.001, S * c.k * ease));
        c.label.visible = w.label || p.kind !== 'word' && row.includes(p);
        c.rim.rotation.z += dt * (row.includes(p) ? .9 : .15);
      }
      for (const [id, c] of cards) if (c.seen !== frame) { c.g.removeFromParent(); c.face.geometry.dispose(); (c.face.material as T.Material).dispose(); (c.rim.material as T.Material).dispose(); c.label.geometry.dispose(); (c.label.material as T.Material).dispose(); cards.delete(id); }
      // threads of light between the pieces in the row
      threads.forEach((b, i) => { const a = row[i] && cards.get(row[i].id), z = row[i + 1] && cards.get(row[i + 1].id); b.mesh.visible = !!(a && z) && k > .2;
        if (a && z) { b.set(a.at, z.at, .018 * (1 + Math.sin(frame * .2 + i) * .3)); setHolo(b.mesh.material as T.Material, { opacity: .6 * ease }); } });
      root.visible = k > .001 || glowK > .01;
    },
    dispose() { root.removeFromParent(); },
  };
  return api;
}
export type PieceWheel = ReturnType<typeof pieceWheel>;
