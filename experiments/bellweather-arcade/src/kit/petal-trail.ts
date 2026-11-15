import * as T from 'three';

// A trail of petals on the ground, from one thing to the next ("read this, then that one"): it runs out from `from`
// toward `to` along the walkable ground, petals settling one after another, flutters a little, and fades once the
// player is there (or the trail is cleared). One instanced draw. Any game can use it for "the next one is this way".

export function buildPetalTrail(scene: T.Scene, o: { color?: string; count?: number; walkable?: (x: number, z: number) => boolean; y?: (x: number, z: number) => number }) {
  const N = o.count ?? 48;
  const g = new T.CircleGeometry(.15, 5); g.rotateX(-Math.PI / 2); g.scale(1, 1, .6);
  const mat = new T.MeshLambertMaterial({ color: o.color ?? '#ffb7cf', emissive: new T.Color(o.color ?? '#ffb7cf').multiplyScalar(.8), transparent: true, opacity: .95, side: T.DoubleSide, depthWrite: false });
  const mesh = new T.InstancedMesh(g, mat, N); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 2; mesh.name = 'petal-trail'; scene.add(mesh);
  const pts: { p: T.Vector3; born: number; spin: number }[] = [];
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), v = new T.Vector3();
  let t = 0, fade = 1, end: T.Vector3 | null = null;
  return {
    /** lay a trail from `from` to `to` (the ground between them; it bends round what is not walkable) */
    lay(from: T.Vector3, to: T.Vector3) {
      pts.length = 0; fade = 1; end = to.clone();
      const len = Math.hypot(to.x - from.x, to.z - from.z), n = Math.min(N, Math.max(6, Math.round(len / .42)));
      const side = new T.Vector3(-(to.z - from.z), 0, to.x - from.x).normalize();
      for (let i = 1; i < n; i++) {
        const k = i / n; v.lerpVectors(from, to, k);
        // a little sway, and a step aside where the straight line crosses something solid
        let off = Math.sin(k * Math.PI * 3 + len) * .22;
        if (o.walkable && !o.walkable(v.x + side.x * off, v.z + side.z * off)) for (const d of [.6, -.6, 1.1, -1.1]) if (o.walkable(v.x + side.x * d, v.z + side.z * d)) { off = d; break; }
        const p = v.clone().addScaledVector(side, off); p.y = (o.y?.(p.x, p.z) ?? from.y) + .03;
        pts.push({ p, born: t + k * Math.min(1.6, len / 6), spin: Math.random() * Math.PI * 2 });
      }
      mesh.visible = true;
    },
    clear() { fade = Math.min(fade, .99); },
    get active() { return mesh.visible; },
    /** `near`: where the player is (the trail fades once they reach its end) */
    tick(dt: number, near?: T.Vector3) {
      if (!mesh.visible) return; t += dt;
      if (end && near && Math.hypot(near.x - end.x, near.z - end.z) < 1.6) fade = Math.min(fade, .99);
      if (fade < 1) { fade -= dt * .8; if (fade <= 0) { mesh.visible = false; pts.length = 0; return; } }
      mesh.count = pts.length;
      pts.forEach((pt, i) => {
        const a = t - pt.born, k = a < 0 ? 0 : Math.min(1, a / .35), drop = a < 0 ? .5 : Math.max(0, .5 * (1 - a / .35));
        e.set(0, pt.spin + Math.sin(t * 1.3 + i) * .25, Math.sin(t * 2 + i) * .08); q.setFromEuler(e);
        s.setScalar(Math.max(.0001, k * Math.min(1, fade * 1.5))); v.copy(pt.p); v.y += drop;
        m4.compose(v, q, s); mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
