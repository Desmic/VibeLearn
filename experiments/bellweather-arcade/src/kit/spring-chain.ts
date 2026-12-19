import * as T from 'three';

// Follow-through for hanging and standing pieces (locks of hair, scarf tails, ribbons): each chain of bones has a
// weight at its tip that is pulled toward where the tip would be at rest (sprung and damped), pushed by wind and
// gravity, kept at the chain's length and out of a few spheres (the body), and the chain is bent toward it, the
// bend shared along its bones. Because the weight lives in the world, a run trails the chain, a stop throws it
// forward and it settles, a turn swings it out, a landing bounces it. `lift` raises (or with a minus, lays down)
// where the tips rest. Bones are expected without a turn at rest (each bone's frame is its parent's at rest), as the
// rigs built from joint lists are. No allocation per frame.

export interface ChainSpec {
  /** root first; the tip is the last bone's end (`tip`, in the last bone's frame) */
  bones: T.Bone[]; tip: T.Vector3;
  /** spring (1/s2), damping (1/s), how much of the bend each bone takes (sums to 1), the most it bends (rad) */
  k: number; c: number; share: number[]; max: number;
  /** how much wind and gravity move it (m/s2 per unit), how far `lift` raises its resting tip (share of its length) */
  wind: number; gravity: number; lift: number;
}

export function createSpringChains(specs: ChainSpec[], colliders: { bone: T.Object3D; offset: T.Vector3; r: number }[] = []) {
  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), qp = new T.Quaternion(), q = new T.Quaternion(), ax = new T.Vector3();
  const cpos = colliders.map(() => new T.Vector3());
  const chains = specs.map(s => {
    // the rest tip in the root's parent frame, and the chain's length
    const tipRest = new T.Vector3().copy(s.tip);
    for (let i = s.bones.length - 1; i >= 1; i--) tipRest.add(s.bones[i].position);   // (bones without a turn at rest)
    const restLocal = tipRest.clone().add(s.bones[0].position);   // in the root's parent frame
    const len = tipRest.length();
    return { s, restLocal, len, p: new T.Vector3(), v: new T.Vector3(), rootW: new T.Vector3(), restW: new T.Vector3(), started: false, bend: 0 };
  });
  return {
    /** after the pose is set (clips, layers) and before drawing; `wind` in world m/s2 units, `lift` -1..1 */
    update(dt: number, wind: T.Vector3, lift = 0, gravity = 9.8) {
      if (dt <= 0) return;
      for (let i = 0; i < colliders.length; i++) { const C = colliders[i]; C.bone.updateWorldMatrix(true, false); cpos[i].copy(C.offset).applyMatrix4(C.bone.matrixWorld); }
      for (const C of chains) {
        const s = C.s, root = s.bones[0], parent = root.parent!;
        parent.updateWorldMatrix(true, false);
        C.rootW.copy(root.position).applyMatrix4(parent.matrixWorld);
        // where the tip would rest now (lifted: toward the parent's up)
        v1.copy(C.restLocal);
        if (lift) { v2.copy(root.position); v3.subVectors(v1, v2); v3.y += lift * s.lift * C.len; v3.setLength(C.len); v1.addVectors(v2, v3); }
        C.restW.copy(v1).applyMatrix4(parent.matrixWorld);
        if (!C.started) { C.p.copy(C.restW); C.v.set(0, 0, 0); C.started = true; }
        const n = Math.max(1, Math.ceil(dt / (1 / 90))), h = Math.min(dt, .1) / n;
        for (let j = 0; j < n; j++) {
          v2.subVectors(C.restW, C.p).multiplyScalar(s.k).addScaledVector(C.v, -s.c).addScaledVector(wind, s.wind);
          v2.y -= gravity * s.gravity;
          C.v.addScaledVector(v2, h); C.p.addScaledVector(C.v, h);
          // keep the length; keep out of the body
          v3.subVectors(C.p, C.rootW).setLength(C.len); C.p.addVectors(C.rootW, v3);
          for (let i = 0; i < colliders.length; i++) {
            v3.subVectors(C.p, cpos[i]); const d = v3.length(), r = colliders[i].r;
            if (d < r && d > 1e-5) { C.p.addScaledVector(v3, (r - d) / d); C.v.addScaledVector(v3, -C.v.dot(v3) / (d * d)); }
          }
        }
        // the bend: from the rest direction to the weight's, in the root parent's frame, shared along the chain
        parent.getWorldQuaternion(qp).invert();
        v1.subVectors(C.restW, C.rootW).applyQuaternion(qp).normalize();
        v2.subVectors(C.p, C.rootW).applyQuaternion(qp).normalize();
        ax.crossVectors(v1, v2); const sn = ax.length();
        if (sn < 1e-6) { C.bend = 0; continue; }
        ax.multiplyScalar(1 / sn);
        const ang = Math.min(Math.atan2(sn, v1.dot(v2)), s.max); C.bend = ang;
        // (rest-frame axis: the parent's frame; each later bone's frame is its parent's turned about the same axis)
        for (let i = 0; i < s.bones.length; i++) s.bones[i].quaternion.premultiply(q.setFromAxisAngle(ax, ang * s.share[i]));
      }
    },
    /** for tests: each chain's bend now (rad) */
    bends() { return chains.map(C => C.bend); },
  };
}
export type SpringChains = ReturnType<typeof createSpringChains>;
