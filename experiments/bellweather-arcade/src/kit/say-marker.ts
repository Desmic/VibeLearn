import * as T from 'three';
import { buildSpotRing } from './spot-ring';

// Where a word is said, marked in the world once the word is in hand (blind run 46: "I walked the wrong way looking for
// the outlook wind because nothing showed me where that was"). Each part is optional, all data (worlds/first-words-
// opening.ts SAY_SPOTS `marker`), readable on a phone held sideways:
//   ring   a soft glowing ring on the ground where to stand (kit/spot-ring.ts)
//   wind   ribbons of wind streaming from the place out to where the thing will be (a kite's sky)
//   glint  a star that glints on the thing waiting for it (a hook)
// The root is named `say-marker-<word>` (tests find it). Game-agnostic.

export interface SayMarkerSpec {
  ring?: { color: string; radius: number };
  /** to: where the ribbons stream to [x, y, z]; rise: metres over the place they start; width: metres */
  wind?: { color: string; count: number; to: [number, number, number]; rise: number; width: number };
  glint?: { color: string; size: number; every: number };
}

let bandTex: T.CanvasTexture | null = null;
const bands = () => {
  if (bandTex) return bandTex;
  const W = 256, H = 16, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d')!;
  // soft gusts along the ribbon (u) over a steady band (it reads as one ribbon, not dashes), fading at its edges (v)
  for (let i = 0; i < W; i++) { const a = .45 + .55 * Math.max(0, Math.sin(i / W * Math.PI * 2 * 2)) ** 1.5; for (let j = 0; j < H; j++) { const e = Math.sin(j / (H - 1) * Math.PI); x.fillStyle = `rgba(255,255,255,${(a * e).toFixed(3)})`; x.fillRect(i, j, 1, 1); } }
  bandTex = new T.CanvasTexture(cv); bandTex.wrapS = T.RepeatWrapping; bandTex.colorSpace = T.SRGBColorSpace; return bandTex;
};
let starTex: T.CanvasTexture | null = null;
const star = () => {
  if (starTex) return starTex;
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!;
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S); x.fillStyle = '#fff';
  for (const r of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const L = r % (Math.PI / 2) ? S * .3 : S / 2; x.save(); x.translate(S / 2, S / 2); x.rotate(r); x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -2, L, 0); x.quadraticCurveTo(0, 2, -L, 0); x.fill(); x.restore(); }
  starTex = new T.CanvasTexture(cv); starTex.colorSpace = T.SRGBColorSpace; return starTex;
};

export function buildSayMarker(scene: T.Scene, word: string, spec: SayMarkerSpec) {
  const root = new T.Group(); root.name = 'say-marker-' + word; root.visible = false; scene.add(root);
  const ring = spec.ring ? buildSpotRing(scene, { color: spec.ring.color, radius: spec.ring.radius, opacity: .85 }) : null;
  if (ring) { root.add(ring.root); }
  const place = new T.Vector3(), stand = new T.Vector3();
  let level = 0, on = false, t = 0;
  // wind ribbons: strips along a gentle curve from the place up and out to `to`, each twisting so it reads from any side
  const ribbons: { geo: T.BufferGeometry; ph: number; off: T.Vector3 }[] = []; let windMat: T.MeshBasicMaterial | null = null; const SEG = 32;
  if (spec.wind) {
    const w = spec.wind; windMat = new T.MeshBasicMaterial({ map: bands(), color: w.color, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false });   // (normal blending: additive white was lost on a pale sky)
    for (let i = 0; i < w.count; i++) {
      const geo = new T.BufferGeometry(), pos = new Float32Array((SEG + 1) * 2 * 3), uv = new Float32Array((SEG + 1) * 2 * 2), idx: number[] = [];
      for (let k = 0; k <= SEG; k++) { uv.set([k / SEG * 1.5 + i * .37, 0, k / SEG * 1.5 + i * .37, 1], k * 4); if (k < SEG) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
      const m = new T.Mesh(geo, windMat); m.frustumCulled = false; m.renderOrder = 6; root.add(m);
      const a = i / w.count * Math.PI * 2;
      ribbons.push({ geo, ph: i * 1.7, off: new T.Vector3(Math.cos(a) * .7, (i % 3) * .45, Math.sin(a) * .7) });
    }
  }
  const glintMat = spec.glint ? new T.SpriteMaterial({ map: star(), color: spec.glint.color, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }) : null;
  const glint = glintMat ? new T.Sprite(glintMat) : null; if (glint) { glint.renderOrder = 7; root.add(glint); }
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), up = new T.Vector3(), side = new T.Vector3(), dir = new T.Vector3(), mid = new T.Vector3();
  const writeRibbon = (r: typeof ribbons[number], w: NonNullable<SayMarkerSpec['wind']>) => {
    const p = r.geo.attributes.position as T.BufferAttribute;
    a.copy(place).add(r.off).setY(place.y + w.rise + r.off.y); c.set(...w.to).add(r.off);
    mid.lerpVectors(a, c, .5).setY(Math.max(a.y, c.y) + .6);
    dir.subVectors(c, a).normalize(); side.set(-dir.z, 0, dir.x).normalize(); up.crossVectors(side, dir).normalize();
    for (let k = 0; k <= SEG; k++) {
      const u = k / SEG, v = 1 - u;
      b.set(0, 0, 0).addScaledVector(a, v * v).addScaledVector(mid, 2 * v * u).addScaledVector(c, u * u);   // the curve
      b.addScaledVector(side, Math.sin(t * 1.3 + r.ph + u * 5) * .25 * u).addScaledVector(up, Math.sin(t * 1.7 + r.ph * 1.3 + u * 4) * .18 * u);   // it waves
      const tw = u * 3 + t * .9 + r.ph, half = w.width * .5 * (.35 + .65 * Math.sin(u * Math.PI));   // twisting, thin at both ends
      const ox = (Math.cos(tw) * up.x + Math.sin(tw) * side.x) * half, oy = (Math.cos(tw) * up.y + Math.sin(tw) * side.y) * half, oz = (Math.cos(tw) * up.z + Math.sin(tw) * side.z) * half;
      p.setXYZ(k * 2, b.x - ox, b.y - oy, b.z - oz); p.setXYZ(k * 2 + 1, b.x + ox, b.y + oy, b.z + oz);
    }
    p.needsUpdate = true;
  };
  return {
    root,
    /** where it stands: the place (the bed, the rail, the hook) and where Zip stands to say it */
    place(at: T.Vector3, from: T.Vector3 = at) { place.copy(at); stand.copy(from); ring?.set(stand); if (glint) glint.position.copy(place); },
    /** show it (the word is in hand) or take it away (said) */
    set(v: boolean) { on = v; if (v) root.visible = true; },
    get on() { return on; },
    get level() { return level; },
    tick(dt: number, reduced = false) {
      level = T.MathUtils.clamp(level + (on ? dt / .35 : -dt / .5), 0, 1);
      if (level <= 0) { root.visible = false; if (ring) ring.root.visible = false; return; }
      root.visible = true; t += dt;
      if (ring) { ring.set(stand); ring.root.scale.multiplyScalar(.6 + .4 * level); ring.tick(dt, reduced); }
      if (windMat && spec.wind) { windMat.opacity = .9 * level; (windMat.map as T.Texture).offset.x = reduced ? 0 : -t * .45; for (const r of ribbons) writeRibbon(r, spec.wind); }
      if (glint && glintMat && spec.glint) {
        const g = spec.glint, k = reduced ? .5 : (t % g.every) / g.every, flash = reduced ? 0 : Math.max(0, 1 - Math.abs(k - .12) / .1);
        glint.scale.setScalar(g.size * (.45 + .9 * flash)); glintMat.opacity = level * (.45 + .55 * flash); glintMat.rotation = t * .6;
      }
    },
  };
}
export type SayMarker = ReturnType<typeof buildSayMarker>;
