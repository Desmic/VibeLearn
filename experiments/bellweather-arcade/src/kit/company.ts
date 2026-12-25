import * as T from 'three';

// (task ST1) Things that keep somebody company. Two ways, both data:
//   tag      comes along like a duckling: low, at the walker's sides and a little ahead as the eye sees them (never between the eye and the walker),
//            each at its own pace, bobbing; now and then one rises to look at the walker's face. Many are a small flock.
//   shelter  hangs at its own place with its foot at hand height; whoever comes near is under it, and it leans over them. It opens with a pop.
// A thing that gives light lays a warm round of it on the ground under it (one instanced draw for all).
// Game-agnostic: which things, how high, how far and their colours come in from outside.

export interface Way {
  way: 'tag' | 'shelter';
  /** its foot over the ground (m) */ lift: number;
  /** how long after it was made it begins (s) */ after: number;
  /** tag: how far to the side the nearest go (m), and how far each further pair adds */ side?: number; more?: number;
  /** shelter: who is near enough (m from its home), how far it leans (rad), how far beside them its foot hangs (m) */ reach?: number; lean?: number; beside?: number;
  /** shelter: the part that opens, and when (s) */ opens?: string; opensAt?: number;
  /** the light it lays on the ground: colour, radius (m), strength */ pool?: { color: string; r: number; k: number };
}
export interface Kept { obj: T.Object3D; way: Way; /** seconds since it was made */ t: number; /** the colour a word gave it */ color?: string | null; /** (task ST4) shelter: the height of the ground it hangs over, when that is not the walker's */ ground?: number }

interface Mind { vel: T.Vector3; at: number; home: T.Vector3; phase: number; under: number; lean: T.Vector2; turn: number; k: number }
const DEPTH = [.25, .55, .95, -.1, .7, 1.35], RISE = [0, .2, .42, .75, .15, 1.0];   // (the nearest pair low; further out they climb, so many are a loose flock and no two bunches)

export function company(root: T.Object3D, o: { ground: () => number; onOpen?: (at: T.Vector3) => void }) {
  const minds = new WeakMap<T.Object3D, Mind>(), away = new T.Vector3(0, 0, -1), want = new T.Vector3(), v = new T.Vector3(), M = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), C = new T.Color(); let clock = 0, fresh = true, ids = 0;
  const MAX = 24, geo = new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 vP; varying vec3 vC; void main(){ vP = position.xz; vC = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vP; varying vec3 vC; void main(){ float d = length(vP), k = pow(max(0., 1. - d), 1.7); gl_FragColor = vec4(vC * k, 1.); }' });
  const pools = new T.InstancedMesh(geo, mat, MAX); pools.name = 'company-light'; pools.frustumCulled = false; pools.count = 0; pools.renderOrder = 3; pools.setColorAt(0, C.set('#000')); root.add(pools);
  const mind = (k: Kept): Mind => { let m = minds.get(k.obj); if (!m) minds.set(k.obj, m = { vel: new T.Vector3(), at: ids++, home: k.obj.position.clone(), phase: ids * 2.39996, under: 0, lean: new T.Vector2(), turn: k.obj.rotation.y, k: 0 }); return m; };
  return {
    pools,
    /** is it moved here now (else its owner's own rules hold)? */
    keeps: (k: Kept) => k.t >= k.way.after,
    tick(dt: number, all: Kept[], walker: T.Vector3, eye: T.Vector3, people: T.Vector3[], face = 1.75) {
      clock += dt; dt = Math.min(dt, .05); let n = 0, slot = 0; const dry = new Set<T.Vector3>();
      v.set(walker.x - eye.x, 0, walker.z - eye.z); if (v.lengthSq() > .04) { v.normalize(); if (fresh) { away.copy(v); fresh = false; } else away.lerp(v, 1 - Math.exp(-dt * 1.3)).normalize(); }
      const rx = -away.z, rz = away.x, g = o.ground();
      for (const k of all) {
        const m = mind(k), w = k.way, p = k.obj.position;
        if (w.opens) { const top = k.obj.getObjectByName(w.opens); if (top) { const u = Math.max(0, k.t - (w.opensAt ?? .6)); if (u > 0 && u - dt <= 0) o.onOpen?.(p); const e = u <= 0 ? 0 : 1 - Math.exp(-u * 9) * Math.cos(u * 19); top.scale.set(.13 + .87 * e, 1.25 - .25 * e, .13 + .87 * e); } }
        if (k.t >= w.after) {
          m.k = Math.min(1, m.k + dt * .8);
          if (w.way === 'tag') {
            const i = slot++, pair = Math.floor(i / 2), left = i % 2 ? -1 : 1, look = Math.max(0, Math.sin(clock * .43 + m.phase * 1.7) - .93) / .07;   // (one at a time, a second or two each)
            const side = left * ((w.side ?? .85) + pair * (w.more ?? .3)) * (1 - look * .25), deep = DEPTH[i % DEPTH.length] + Math.floor(i / 6) * .35;
            want.set(walker.x + rx * side + away.x * deep, g + w.lift + RISE[i % RISE.length] + look * (face - w.lift - .55) + Math.sin(clock * 2.1 + m.phase) * .055, walker.z + rz * side + away.z * deep);
            const close = 2.5 - want.distanceTo(eye); if (close > 0) want.addScaledVector(away, close * 1.2);   // (never large before the lens)
            const stiff = 9 + (m.at * 5 % 7), damp = 2 * Math.sqrt(stiff) * .62; v.copy(want).sub(p); const far = v.length(); if (far > 2.2) v.multiplyScalar(2.2 / far);
            m.vel.addScaledVector(v, stiff * dt).multiplyScalar(Math.exp(-damp * dt)); p.addScaledVector(m.vel, dt * m.k);
            const yaw = Math.atan2(-m.vel.z, m.vel.x); if (Math.hypot(m.vel.x, m.vel.z) > .4) { const d = yaw - k.obj.rotation.y; k.obj.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); }
            k.obj.rotation.z += (-Math.min(.42, Math.hypot(m.vel.x, m.vel.z) * .11) + Math.sin(clock * 1.7 + m.phase) * .05 - k.obj.rotation.z) * Math.min(1, dt * 5);
          } else {
            let best: T.Vector3 | null = null, bd = w.reach ?? 2; for (const a of people) { if (dry.has(a)) continue; const d = Math.hypot(a.x - m.home.x, a.z - m.home.z); if (d < bd) { bd = d; best = a; } } if (best) dry.add(best);   // (one is enough for anybody)
            m.under += ((best ? 1 : 0) - m.under) * Math.min(1, dt * 2.2);
            if (best) { v.set(m.home.x - best.x, 0, m.home.z - best.z); if (v.lengthSq() < .01) v.set(rx, 0, rz); v.normalize().multiplyScalar(w.beside ?? .4); want.set(best.x + v.x, 0, best.z + v.z); v.normalize(); m.lean.lerp(new T.Vector2(-v.x, -v.z).multiplyScalar(w.lean ?? .2), Math.min(1, dt * 2.5)); }
            else { want.copy(m.home); m.lean.multiplyScalar(Math.exp(-dt * 2)); }
            want.y = (k.ground ?? g) /* (task ST4) */ + w.lift + Math.sin(clock * 1.2 + m.phase) * .05;
            // (never between the eye and the walker: it hangs to the side of that line)
            { const ex = walker.x - eye.x, ez = walker.z - eye.z, L2 = ex * ex + ez * ez || 1, u = ((want.x - eye.x) * ex + (want.z - eye.z) * ez) / L2; if (u > 0 && u < .85) { const ox = want.x - eye.x - ex * u, oz = want.z - eye.z - ez * u, d = Math.hypot(ox, oz), L = Math.sqrt(L2), sx = d > .05 ? ox / d : -ez / L, sz = d > .05 ? oz / d : ex / L; if (d < 1.7) { want.x += sx * (1.7 - d); want.z += sz * (1.7 - d); } } }
            const e = Math.min(1, dt * 2.4) * m.k; p.x += (want.x - p.x) * e; p.z += (want.z - p.z) * e; p.y += (want.y - p.y) * e;
            // (the lean is in the world's own axes, whatever way it has turned)
            m.turn += dt * .06; const l = m.lean.length(); if (l > 1e-3) v.set(m.lean.y / l, 0, -m.lean.x / l); else v.set(1, 0, 0);
            k.obj.quaternion.setFromAxisAngle(v, l + Math.sin(clock * .9 + m.phase) * .03).multiply(q.setFromAxisAngle(s.set(0, 1, 0), m.turn));
          }
        }
        if (w.pool && n < MAX) { const f = k.ground ?? g /* (task ST4) */, h = Math.max(0, p.y - f), r = w.pool.r * (.8 + h * .35), k1 = w.pool.k / (1 + h * .8) * Math.min(1, k.t * 1.4) * (1 + Math.sin(clock * 3.1 + m.phase) * .05); M.compose(v.set(p.x, f + .012, p.z), q.identity(), s.set(r, 1, r)); pools.setMatrixAt(n, M); pools.setColorAt(n++, C.set(k.color ?? w.pool.color).multiplyScalar(k1)); }
      }
      pools.count = n; pools.instanceMatrix.needsUpdate = true; if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
    },
  };
}
