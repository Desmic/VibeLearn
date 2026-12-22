import * as T from 'three';

// Ground that is walked on a level plane, under a model that has its own bumps (task CM1: the hero stood to the shins in a dune, because the
// walk is level and the island's top is not). Inside the walked circles the model's top is brought to the walking height, and eases
// back to its own shape outside them, so the dunes stay where nobody treads. Game-agnostic: the caller gives the model's place, the circles and the height.

export interface PressSpec {
  /** walked circles: x, z, radius (m, world) */ circles: readonly (readonly [number, number, number])[];
  /** the height the top is brought to (m, world) */ y: number;
  /** how far outside a circle the model is itself again (m) */ ease: number;
  /** what stands further than this above (m) is not the ground, and stays; a hollow deeper than `fill` is an edge, and stays */ most: number; fill: number;
  /** circles whose hollows are not filled (a pool): only what stands up is pressed there */ hollow?: readonly (readonly [number, number, number])[];
}

/** a copy of `geo` with its top pressed level where it is walked; `m` places the model in the world */
export function pressFlat(geo: T.BufferGeometry, m: T.Matrix4, s: PressSpec): T.BufferGeometry {
  const src = geo.getAttribute('position'), nrm = geo.getAttribute('normal'), n = src.count, out = geo.clone(), inv = m.clone().invert(), nm = new T.Matrix3().getNormalMatrix(m), upIn = new T.Vector3(0, 1, 0).applyMatrix3(new T.Matrix3().getNormalMatrix(inv)).normalize();
  const P = new Float32Array(n * 3), N = nrm ? new Float32Array(n * 3) : null, p = new T.Vector3(), v = new T.Vector3();
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(src, i).applyMatrix4(m); let w = 0;
    for (const [x, z, r] of s.circles) { const d = Math.hypot(p.x - x, p.z - z) - r; if (d < s.ease) w = Math.max(w, 1 - T.MathUtils.smoothstep(d, 0, s.ease)); }
    if (nrm) v.fromBufferAttribute(nrm, i);
    const dy = p.y - s.y, up = nrm ? v.clone().applyMatrix3(nm).normalize().y : 1;
    const ground = dy < s.most && dy > -s.fill && (dy > 0 || (up > .5 && !(s.hollow ?? []).some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r)));
    if (w > 0 && ground) { p.y -= dy * w; if (N && up > 0) v.lerp(upIn, w).normalize(); }
    p.applyMatrix4(inv); P.set([p.x, p.y, p.z], i * 3); if (N) N.set([v.x, v.y, v.z], i * 3);
  }
  out.setAttribute('position', new T.BufferAttribute(P, 3)); if (N) out.setAttribute('normal', new T.BufferAttribute(N, 3));
  out.computeBoundingBox(); out.computeBoundingSphere(); return out;
}
