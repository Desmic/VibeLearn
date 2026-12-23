import * as T from 'three';

// (task HA1) A long cloth somebody carries in both hands and winds round somebody else's neck. It is a ribbon along a line of points worked out
// each frame from where the two hands are and how far it has gone round (nothing is simulated, so any moment can be sought): in the hands it sags
// between them and its ends hang; then its middle is laid to the throat and the two sides go round, their ends coming down where
// the caller's own tails hang. And a two-bone reach, so that hands are where the cloth is. Game-agnostic.

export interface SashOpts { color: T.ColorRepresentation; fill?: number; /** radius of the wound ring, its height, the two ends past it (m) */ radius: number; width: number; ends: [number, number]; /** the cloth between the hands (m) */ grip?: number; /** as carried: the cloth's width, how far each end hangs (m) */ carry?: { width: number; hang: number } }
export interface SashAt { left: T.Vector3; right: T.Vector3; neck: T.Vector3; /** from the neck toward whoever ties it (level) */ front: T.Vector3; /** 0 in the hands, 1 at the neck */ lay: number; /** 0 straight, 1 wound */ wind: number; /** 1 as it is, 0 drawn in to nothing */ body: number; t: number; /** where each end's cloth hangs at the last (world, from the knot down) */ tails?: (T.Vector3[] | null)[]; /** (task HA1) the limbs it lies on */ solids?: Solid[] }

const UP = new T.Vector3(0, 1, 0);
/** (task HA1) something the cloth cannot pass through: a rod from a to b, r thick (m) */
export interface Solid { a: T.Vector3; b: T.Vector3; r: number }
export function buildSash(parent: T.Object3D, o: SashOpts) {
  const N = 72, C = 9, ring = Math.PI * 2 * o.radius, grip = o.grip ?? .26, carry = o.carry ?? { width: .105, hang: .4 }, half = [ring / 2 + o.ends[0], ring / 2 + o.ends[1]], pos = new Float32Array(N * C * 3), ix: number[] = [], shade = new Float32Array(N * C * 3);
  for (let i = 0; i < N; i++) for (let c = 0; c < C; c++) { if (i < N - 1 && c < C - 1) { const a = i * C + c; ix.push(a, a + 1, a + C, a + 1, a + C + 1, a + C); } const e = c === 0 || c === C - 1 ? .66 : .84 + .3 * Math.sin(c * 2.6 + Math.sin(i * .13) * 1.6); shade.fill(e, (i * C + c) * 3, (i * C + c) * 3 + 3); }
  const geo = new T.BufferGeometry(); geo.setIndex(ix); geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * C * 3), 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('color', new T.BufferAttribute(shade, 3));
  const col = new T.Color(o.color), mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: o.fill ?? .2, vertexColors: true, side: T.DoubleSide })); mesh.name = 'sash'; mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; mesh.visible = false; mesh.raycast = () => {}; parent.add(mesh);
  const P = Array.from({ length: N }, () => new T.Vector3()), O = Array.from({ length: N }, () => new T.Vector3()), side = new T.Vector3(), h = new T.Vector3(), w = new T.Vector3(), a = new T.Vector3(), tan = new T.Vector3(), wide = new T.Vector3(), inv = new T.Matrix4(), v = new T.Vector3();
  const sideOf = (q: SashAt) => { side.set(-q.front.z, 0, q.front.x).normalize(); if (h.subVectors(q.right, q.left).dot(side) < 0) side.negate(); };
  /** where the cloth `s` m from its middle is when it is being wound; `n`: its outward side */
  const wound = (q: SashAt, s: number, out: T.Vector3, n?: T.Vector3) => {
    const R = o.radius / Math.max(.03, Math.pow(q.wind, .5)), e = Math.max(-ring / 2, Math.min(ring / 2, s)), g = e / R, x = Math.abs(s) - Math.abs(e);
    n?.copy(q.front).multiplyScalar(Math.cos(g)).addScaledVector(side, Math.sin(g));
    out.copy(q.neck).addScaledVector(q.front, o.radius - R + R * Math.cos(g)).addScaledVector(side, R * Math.sin(g));
    out.y -= (1 - q.wind) * .5 * s * s / Math.max(.2, ring);   // (until it is round him its two sides hang toward the hands)
    if (x > 0) { const turn = Math.sign(s) * 1.15 * T.MathUtils.smoothstep(x, 0, .3) * (1 - T.MathUtils.smoothstep(q.wind, .7, 1)); n?.applyAxisAngle(UP, turn);   // (a hanging end turns on itself)
      const T0 = q.tails?.[s < 0 ? 0 : 1], k = T.MathUtils.smoothstep(q.wind, .25, 1); /* (task HA1, HA1-R22) */ a.set(0, -x * T.MathUtils.lerp(.34, 1, T.MathUtils.smoothstep(q.wind, .6, 1)), 0);
      if (T0 && T0.length > 1 && k > 0) { const L = o.ends[s < 0 ? 0 : 1], f = Math.min(1, x / L) * (T0.length - 1), i = Math.min(T0.length - 2, Math.floor(f)); v.lerpVectors(T0[i], T0[i + 1], f - i).sub(out); a.lerp(v, k); }
      out.add(a); }
    return out; };
  return {
    mesh,
    /** the spot a hand holds (`right`: which) while it is wound */
    // (task HA1, HA1-R20) each hand goes round with its own side of it: from before the throat to the side of the neck; the palm is a little this side of the cloth
    hold(q: SashAt, right: boolean, out: T.Vector3) { sideOf(q); const R = o.radius / Math.max(.03, Math.pow(q.wind, .5)); return wound(q, (right ? 1 : -1) * Math.min(grip * .7, T.MathUtils.lerp(.6, 1.7, q.wind) * R), out).addScaledVector(q.front, .045).addScaledVector(side, (right ? 1 : -1) * .025 * q.wind); },
    set(q: SashAt | null) {
      mesh.visible = !!q && q.body > .01; if (!q || !mesh.visible) return; sideOf(q);
      for (let i = 0; i < N; i++) { const s = -half[0] + (half[0] + half[1]) * i / (N - 1), g = Math.abs(s) - grip / 2, end = half[s < 0 ? 0 : 1] - grip / 2;
        if (g < 0) { h.lerpVectors(q.left, q.right, s / grip + .5); h.y -= .085 * (1 - (2 * s / grip) ** 2); }
        else { const d = g / end; h.copy(s < 0 ? q.left : q.right); h.y -= carry.hang * d * (s < 0 ? 1 : .86); h.addScaledVector(side, Math.sin(q.t * 2.3 + d * 3 + (s < 0 ? 0 : 1.4)) * .035 * d).addScaledVector(q.front, -.03 * d + Math.sin(q.t * 1.9 - d * 4) * .02 * d); }
        wound(q, s, w, O[i]); P[i].lerpVectors(h, w, q.lay); }
      for (let k = 0; k < 5; k++) for (let i = 1; i < N - 1; i++) P[i].lerp(v.addVectors(P[i - 1], P[i + 1]).multiplyScalar(.5), .5);   // (cloth turns no corners)
      // (task HA1, HA1-R21) it lies on him: out of his arms and shoulders, then eased once more
      if (q.solids && q.lay > .05) for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < N; i++) for (const s of q.solids) { tan.subVectors(s.b, s.a); const u = T.MathUtils.clamp(v.subVectors(P[i], s.a).dot(tan) / Math.max(1e-6, tan.lengthSq()), 0, 1); a.copy(s.a).addScaledVector(tan, u); v.subVectors(P[i], a); const d = v.length(), r = s.r + .018; if (d < r && d > 1e-4) P[i].addScaledVector(v, (r / d - 1) * q.lay); }
        if (!pass) for (let i = 1; i < N - 1; i++) P[i].lerp(v.addVectors(P[i - 1], P[i + 1]).multiplyScalar(.5), .5); }
      inv.copy(parent.matrixWorld).invert(); const W = T.MathUtils.lerp(carry.width, o.width, q.lay * q.wind) * q.body, n = geo.getAttribute('position') as T.BufferAttribute;
      for (let i = 0; i < N; i++) { tan.subVectors(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(); wide.crossVectors(tan, O[i]); if (wide.lengthSq() < 1e-6) wide.copy(side); wide.normalize(); O[i].crossVectors(wide, tan).normalize();
        const past = Math.max(0, Math.abs(-half[0] + (half[0] + half[1]) * i / (N - 1)) - ring / 2) / Math.max(...o.ends), ww = W * (1 + past * .35) * (1 - .3 * Math.sin(Math.min(1, i / (N - 1) * 6) * Math.PI) * (1 - q.wind) * q.lay);
        const last = Math.min(i, N - 1 - i), nip = last < 5 ? .62 + .38 * last / 5 : 1;   // (task HA1, HA1-R23: gathered at its ends, and fringed)
        for (let c = 0; c < C; c++) { const u = c / (C - 1) - .5; v.copy(P[i]).addScaledVector(wide, u * ww * nip).addScaledVector(tan, last ? 0 : (i ? 1 : -1) * (c % 2 ? .03 : -.004)).addScaledVector(O[i], (.25 - u * u) * ww * .55 + Math.sin(u * 15 + i * .16) * ww * T.MathUtils.lerp(.17, .07, q.wind * q.lay)).applyMatrix4(inv); n.setXYZ(i * C + c, v.x, v.y, v.z); } }
      n.needsUpdate = true; geo.computeVertexNormals();
    },
    dispose() { mesh.removeFromParent(); geo.dispose(); (mesh.material as T.Material).dispose(); },
  };
}
export type Sash = ReturnType<typeof buildSash>;

const A = new T.Vector3(), B = new T.Vector3(), H = new T.Vector3(), d1 = new T.Vector3(), d2 = new T.Vector3(), ax = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), was = new T.Quaternion();
/** turn `bone` by `q` (world) about its own joint, by `k` */
const turnBone = (bone: T.Object3D, q: T.Quaternion, k: number) => { was.copy(bone.quaternion); bone.parent!.getWorldQuaternion(q0); bone.quaternion.premultiply(q0).premultiply(q).premultiply(q0.invert()); if (k < 1) bone.quaternion.slerpQuaternions(was, bone.quaternion.clone(), k); bone.updateWorldMatrix(false, true); };
/** put a hand at a place in the world: the elbow opens or closes in the plane it is already bent in, then the whole arm is turned to it */
export function reachHand(upper: T.Object3D, lower: T.Object3D, hand: T.Object3D, to: T.Vector3, k = 1) {
  if (k <= 0) return; upper.updateWorldMatrix(true, true); A.setFromMatrixPosition(upper.matrixWorld); B.setFromMatrixPosition(lower.matrixWorld); H.setFromMatrixPosition(hand.matrixWorld);
  const a = A.distanceTo(B), b = B.distanceTo(H), c = Math.min((a + b) * .985, Math.max(Math.abs(a - b) + .01, A.distanceTo(to)));
  d1.subVectors(A, B).normalize(); d2.subVectors(H, B).normalize(); ax.crossVectors(d1, d2); if (ax.lengthSq() < 1e-6) return; ax.normalize();
  turnBone(lower, q1.setFromAxisAngle(ax, Math.acos(T.MathUtils.clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1)) - d1.angleTo(d2)), k);
  H.setFromMatrixPosition(hand.matrixWorld); turnBone(upper, q1.setFromUnitVectors(d1.subVectors(H, A).normalize(), d2.subVectors(to, A).normalize()), k);
}
