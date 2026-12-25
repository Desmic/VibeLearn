import * as T from 'three';

// (task ST1) The court's channel carries whoever steps on it: a round of light opens under each foot as it comes down, spreads on the water and goes out.
// One instanced draw. Whose feet: Zip's and the townspeople's, found by their bones. Where the water is: the channel's own line and width (data).
export interface WaterSteps { line: [number, number][]; half: number; y: number; color: string; core: string; /** how long a round lasts (s), how wide it opens (m), how bright */ secs: number; wide: number; k: number; max: number }

interface Foot { bone: T.Object3D; low: number; down: boolean; at: T.Vector3 }
export function buildWaterSteps(scene: T.Scene, D: WaterSteps) {
  const geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), life = new T.InstancedBufferAttribute(new Float32Array(D.max).fill(9), 1); geo.setAttribute('aAge', life);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    uniforms: { uC: { value: new T.Color(D.color).multiplyScalar(D.k) }, uH: { value: new T.Color(D.core).multiplyScalar(D.k) } },
    vertexShader: 'attribute float aAge; varying float vA; varying vec2 vP; void main(){ vA = aAge; vP = position.xz * 2.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `varying float vA; varying vec2 vP; uniform vec3 uC, uH; void main(){ if (vA >= 1.) discard; float r = length(vP), e = 1. - pow(1. - vA, 2.2), R = .22 + .72 * e, w = .05 + .06 * vA;
      float ring = exp(-pow((r - R) / w, 2.)) + .45 * exp(-pow((r - R * .55) / (w * .8), 2.)), heart = exp(-r * r * 14.) * (1. - vA); float out1 = (1. - vA) * (1. - vA) * smoothstep(1., .9, r);
      gl_FragColor = vec4((uC * ring + uH * heart * 1.3) * out1, 1.); }` });
  const mesh = new T.InstancedMesh(geo, mat, D.max); mesh.name = 'water-steps'; mesh.frustumCulled = false; mesh.renderOrder = 4; scene.add(mesh);
  const M = new T.Matrix4(), v = new T.Vector3(), feet = new Map<T.Object3D, Foot[]>(); let next = 0, wait = 0, laid = 0, live = 0;
  const onWater = (x: number, z: number) => { for (let i = 1; i < D.line.length; i++) { const [ax, az] = D.line[i - 1], [bx, bz] = D.line[i], ux = bx - ax, uz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); if (Math.hypot(ax + ux * u - x, az + uz * u - z) < D.half) return true; } return false; };
  const find = () => scene.traverse(o => { if (!/^(Zip|Townsperson|Mira)$/.test(o.name) || (feet.get(o)?.length ?? 0) > 0) return; const f: Foot[] = []; o.traverse(b => { if ((b as T.Bone).isBone && /^(foot[LR]|(mixamorig:?)?(Left|Right)Foot)$/i.test(b.name)) f.push({ bone: b, low: 9, down: false, at: new T.Vector3() }); }); feet.set(o, f); });
  return {
    mesh, get laid() { return laid; }, get walkers() { return [...feet.values()].filter(f => f.length).length; }, onWater,
    tick(dt: number) {
      if ((wait -= dt) < 0) { wait = 3; find(); }
      if (live > 0 || laid) for (let i = 0; i < D.max; i++) if (life.array[i] < 1) life.setX(i, life.array[i] + dt / D.secs); life.needsUpdate = true;
      for (const [o, list] of feet) { if (!o.visible || !onWater(o.position.x, o.position.z) && !list.some(f => f.down)) continue;
        for (const f of list) { f.bone.getWorldPosition(v); const h = v.y; f.low = Math.min(f.low + dt * .02, h); const down = h < f.low + .035; const was = f.down; f.down = down;
          if (down && (!was || v.distanceTo(f.at) > .22) && onWater(v.x, v.z)) { f.at.copy(v); M.makeScale(D.wide, 1, D.wide).setPosition(v.x, D.y, v.z); mesh.setMatrixAt(next, M); mesh.instanceMatrix.needsUpdate = true; life.setX(next, 0); next = (next + 1) % D.max; laid++; live = 1; } } }
    },
  };
}
