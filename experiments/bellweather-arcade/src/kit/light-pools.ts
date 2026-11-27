import * as T from 'three';

// Pools of lamplight on the ground (task G): under each lit lamp a soft disc of its colour lies on whatever is
// below it (found once by a ray straight down, laid along that surface), added to the light already there. They
// come up with the lamps (the mood's `lamps`, 0 … 1). One instanced draw for every lamp in the world; nothing
// scales with the tier (a lower tier draws the same pools).

export interface LampSpot { at: T.Vector3; color: string }

function poolTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(.7, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export function buildLightPools(scene: T.Scene, o: { /** pool radius per metre of lamp height, and its limits */ spread?: number; min?: number; max?: number; strength?: number; skip?: (o: T.Object3D) => boolean } = {}) {
  const spread = o.spread ?? .55, rMin = o.min ?? .7, rMax = o.max ?? 2.2, strength = o.strength ?? .9;
  const geo = new T.CircleGeometry(1, 20); geo.rotateX(-Math.PI / 2);
  const mat = new T.MeshBasicMaterial({ map: poolTexture(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.name = 'light-pools';
  let mesh: T.InstancedMesh | null = null;
  const rc = new T.Raycaster(), down = new T.Vector3(0, -1, 0), dm = new T.Object3D(), up = new T.Vector3(0, 1, 0), nrm = new T.Vector3(), q = new T.Quaternion();
  // what a pool can lie on: solid, visible, single meshes (not instanced grass, particles, glass or the pools)
  const ground = (root: T.Object3D) => {
    const out: T.Object3D[] = [];
    root.traverse(x => {
      const m = x as T.Mesh; if (!m.isMesh || (m as unknown as T.InstancedMesh).isInstancedMesh || m === mesh || o.skip?.(m)) return;
      for (let p: T.Object3D | null = m; p; p = p.parent) if (!p.visible) return;
      const mt = m.material as T.Material; if (Array.isArray(mt) || mt.transparent || (mt as T.ShaderMaterial).isShaderMaterial) return;
      out.push(m);
    });
    return out;
  };
  return {
    /** lay pools under these lamps (call when the lamps change); returns how many found ground */
    set(lamps: LampSpot[]) {
      if (mesh) { scene.remove(mesh); mesh.dispose(); mesh = null; }
      if (!lamps.length) return 0;
      const cands = ground(scene), hits: { m: T.Matrix4; c: T.Color }[] = [];
      for (const l of lamps) {
        rc.set(l.at, down); rc.far = 8;
        const h = rc.intersectObjects(cands, false)[0]; if (!h) continue;
        const r = Math.min(rMax, Math.max(rMin, (l.at.y - h.point.y) * spread));
        nrm.copy(h.face?.normal ?? up).transformDirection(h.object.matrixWorld); if (nrm.y < .5) continue;
        q.setFromUnitVectors(up, nrm);
        dm.position.copy(h.point).addScaledVector(nrm, .02); dm.quaternion.copy(q); dm.scale.setScalar(r); dm.updateMatrix();
        hits.push({ m: dm.matrix.clone(), c: new T.Color(l.color).multiplyScalar(strength) });
      }
      if (!hits.length) return 0;
      mesh = new T.InstancedMesh(geo, mat, hits.length); mesh.name = 'light-pools'; mesh.renderOrder = 3; mesh.frustumCulled = false;
      hits.forEach((h, i) => { mesh!.setMatrixAt(i, h.m); mesh!.setColorAt(i, h.c); });
      scene.add(mesh);
      return hits.length;
    },
    /** how lit the lamps are (0 … 1) */
    level(k: number) { mat.opacity = k; if (mesh) mesh.visible = k > .02; },
    get count() { return mesh?.count ?? 0; },
  };
}
export type LightPools = ReturnType<typeof buildLightPools>;
