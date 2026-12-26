import * as T from 'three';

// (task ST1) Things that keep somebody company. Two ways, both data:
// (task ST1) One rule for both: whatever keeps somebody company is at their left or right IN THE PICTURE. When the eye turns it goes round with it, when the picture is cut it
// is there at once, and it is never drawn across them.
//   tag      comes along like a duckling: low, at the walker's sides and a little ahead as the eye sees them (never between the eye and the walker),
//            each at its own pace, bobbing; now and then one rises to look at the walker's face. Many are a small flock.
//   shelter  hangs with its foot at hand height and leans over somebody. The first that `follows` goes with the walker (task ST1): at the left or right of them as the eye sees it,
//            never across them, up with them when they leave the ground. Any other hangs at its own place, over whoever comes near. It opens with a pop.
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
export interface Kept { obj: T.Object3D; way: Way; /** seconds since it was made */ t: number; /** the colour a word gave it */ color?: string | null; /** (task ST4) shelter: the height of the ground it hangs over, when that is not the walker's */ ground?: number; /** (task ST1) shelter: it goes with the walker (one of them does, the others hang where they are) */ follows?: boolean }

interface Mind { vel: T.Vector3; at: number; home: T.Vector3; phase: number; under: number; lean: T.Vector2; turn: number; k: number; /** (task ST1) going with the walker: round them, how far, on which side, how high they were */ on: boolean; a: number; r: number; side: number; up: number }
const DEPTH = [.25, .55, .95, -.1, .7, 1.35], RISE = [0, .2, .42, .75, .15, 1.0];   // (the nearest pair low; further out they climb, so many are a loose flock and no two bunches)

export function company(root: T.Object3D, o: { ground: () => number; onOpen?: (at: T.Vector3) => void }) {
  const minds = new WeakMap<T.Object3D, Mind>(), away = new T.Vector3(0, 0, -1), want = new T.Vector3(), v = new T.Vector3(), M = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), C = new T.Color(); let clock = 0, fresh = true, ids = 0; const eyeWas = new T.Vector3(1e6, 0, 0), walkerWas = new T.Vector3(), LAG = .3 /* the most the company may be behind the eye's turn (rad) */, CLEAR = .55 /* and the least it stands to the side (m) */;   // (task ST1)
  const MAX = 24, geo = new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 vP; varying vec3 vC; void main(){ vP = position.xz; vC = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vP; varying vec3 vC; void main(){ float d = length(vP), k = pow(max(0., 1. - d), 1.7); gl_FragColor = vec4(vC * k, 1.); }' });
  const pools = new T.InstancedMesh(geo, mat, MAX); pools.name = 'company-light'; pools.frustumCulled = false; pools.count = 0; pools.renderOrder = 3; pools.setColorAt(0, C.set('#000')); root.add(pools);
  const mind = (k: Kept): Mind => { let m = minds.get(k.obj); if (!m) minds.set(k.obj, m = { vel: new T.Vector3(), at: ids++, home: k.obj.position.clone(), phase: ids * 2.39996, under: 0, lean: new T.Vector2(), turn: k.obj.rotation.y, k: 0, on: false, a: 0, r: 0, side: 1, up: 0 /* (task ST1) */ }); return m; };
  // (the lean is in the world's own axes, whatever way it has turned)
  function leans(obj: T.Object3D, m: Mind, dt: number) { m.turn += dt * .06; const l = m.lean.length(); if (l > 1e-3) v.set(m.lean.y / l, 0, -m.lean.x / l); else v.set(1, 0, 0); obj.quaternion.setFromAxisAngle(v, l + Math.sin(clock * .9 + m.phase) * .03).multiply(q.setFromAxisAngle(s.set(0, 1, 0), m.turn)); }
  return {
    pools,
    /** is it moved here now (else its owner's own rules hold)? */
    keeps: (k: Kept) => k.t >= k.way.after,
    tick(dt: number, all: Kept[], walker: T.Vector3, eye: T.Vector3, people: T.Vector3[], face = 1.75, /** (task ST1) how far the walker's feet are over the ground */ lifted = 0) {
      clock += dt; dt = Math.min(dt, .05); let n = 0; const dry = new Set<T.Vector3>();
      // (task ST1) which way the eye looks; `away` follows it softly, never more than LAG behind, and whoever is here already goes round the walker by as much
      const el = Math.hypot(walker.x - eye.x, walker.z - eye.z) || 1, ex1 = (walker.x - eye.x) / el, ez1 = (walker.z - eye.z) / el, cut = eyeWas.distanceTo(eye) > 1.2, wx = walker.x - walkerWas.x, wz = walker.z - walkerWas.z, put = !fresh && Math.hypot(wx, wz) > 1.2 /* (somebody has set the walker elsewhere: what is with them comes along at once) */; eyeWas.copy(eye); walkerWas.copy(walker); let led = false, round = 0;
      if (el > .2) { const now = Math.atan2(away.z, away.x), to = Math.atan2(ez1, ex1), d = Math.atan2(Math.sin(to - now), Math.cos(to - now)); if (fresh || cut) round = fresh ? 0 : d; else { const soft = d * (1 - Math.exp(-dt * 1.3)), left = d - soft; round = soft + Math.sign(left) * Math.max(0, Math.abs(left) - LAG); } const a = fresh ? to : now + round; away.set(Math.cos(a), 0, Math.sin(a)); fresh = false; }
      const rc = Math.cos(round), rs = Math.sin(round), sides = [0, 0];
      const rx = -away.z, rz = away.x, g = o.ground();
      for (const k of all) {
        const m = mind(k), w = k.way, p = k.obj.position;
        if (w.opens) { const top = k.obj.getObjectByName(w.opens); if (top) { const u = Math.max(0, k.t - (w.opensAt ?? .6)); if (u > 0 && u - dt <= 0) o.onOpen?.(p); const e = u <= 0 ? 0 : 1 - Math.exp(-u * 9) * Math.cos(u * 19); top.scale.set(.13 + .87 * e, 1.25 - .25 * e, .13 + .87 * e); } }
        if (k.t >= w.after) {
          m.k = Math.min(1, m.k + dt * .8);
          if (w.way === 'tag') {
            if (!m.on) { m.on = true; const lat = (p.x - walker.x) * -ez1 + (p.z - walker.z) * ex1, own = lat < 0 ? 0 : 1; m.side = sides[own] > sides[1 - own] ? 1 - own : own; }   // (task ST1) the side it was made on is its side, unless more are there already
            if (put) { p.x += wx; p.z += wz; } if (round) { const ox = p.x - walker.x, oz = p.z - walker.z, vx = m.vel.x, vz = m.vel.z; p.x = walker.x + ox * rc - oz * rs; p.z = walker.z + ox * rs + oz * rc; m.vel.x = vx * rc - vz * rs; m.vel.z = vx * rs + vz * rc; }   // (task ST1)
            const pair = sides[m.side]++, left = m.side ? 1 : -1, i = pair * 2 + (m.side ? 0 : 1), look = Math.max(0, Math.sin(clock * .43 + m.phase * 1.7) - .93) / .07;   // (one at a time, a second or two each)
            const side = left * ((w.side ?? .85) + pair * (w.more ?? .3)) * (1 - look * .25), deep = DEPTH[i % DEPTH.length] + Math.floor(i / 6) * .35;
            want.set(walker.x + rx * side + away.x * deep, g + w.lift + RISE[i % RISE.length] + look * (face - w.lift - .55) + Math.sin(clock * 2.1 + m.phase) * .055, walker.z + rz * side + away.z * deep);
            const close = 2.5 - want.distanceTo(eye); if (close > 0) want.addScaledVector(away, close * 1.2);   // (never large before the lens)
            const stiff = 9 + (m.at * 5 % 7), damp = 2 * Math.sqrt(stiff) * .62; v.copy(want).sub(p); const far = v.length(); if (far > 2.2) v.multiplyScalar(2.2 / far);
            m.vel.addScaledVector(v, stiff * dt).multiplyScalar(Math.exp(-damp * dt)); p.addScaledVector(m.vel, dt * m.k);
            { const lat = ((p.x - walker.x) * -ez1 + (p.z - walker.z) * ex1) * left, deep = Math.abs((p.x - walker.x) * ex1 + (p.z - walker.z) * ez1); if (lat < CLEAR && deep < 2.5) { const by = (CLEAR - lat) * left * (cut ? 1 : Math.min(1, dt * 14)) * m.k; p.x += -ez1 * by; p.z += ex1 * by; } }   // (task ST1) run past sideways, it does not hang across the walker
            const yaw = Math.atan2(-m.vel.z, m.vel.x); if (Math.hypot(m.vel.x, m.vel.z) > .4) { const d = yaw - k.obj.rotation.y; k.obj.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); }
            k.obj.rotation.z += (-Math.min(.42, Math.hypot(m.vel.x, m.vel.z) * .11) + Math.sin(clock * 1.7 + m.phase) * .05 - k.obj.rotation.z) * Math.min(1, dt * 5);
          } else if (k.follows && !led) {   // (task ST1) with the walker: beside them in the picture, wherever the eye goes
            led = true; dry.add(people[0] ?? walker); let ox = p.x - walker.x, oz = p.z - walker.z;
            if (!m.on) { m.on = true; m.a = Math.atan2(oz, ox); m.r = Math.hypot(ox, oz); m.side = ox * -ez1 + oz * ex1 < 0 ? -1 : 1; m.up = 0; }
            const wide = Math.cos(m.a) * -ez1 + Math.sin(m.a) * ex1; if (wide * m.side < -.35) m.side = -m.side;   // (the eye has gone round: its side of the picture is the other one now)
            const to = Math.atan2(ex1 * m.side, -ez1 * m.side), d = Math.atan2(Math.sin(to - m.a), Math.cos(to - m.a)); m.a += cut ? d : m.k < 1 ? d * Math.min(1, dt * 7 * m.k) : d - Math.max(-LAG, Math.min(LAG, d * (1 - Math.min(1, dt * 7)))); m.r += ((w.beside ?? .4) - m.r) * Math.min(1, dt * 2.6) * m.k; m.up += (lifted - m.up) * Math.min(1, dt * 14);
            ox = Math.cos(m.a) * m.r; oz = Math.sin(m.a) * m.r; p.x = walker.x + ox; p.z = walker.z + oz; const y = g + m.up + w.lift + Math.sin(clock * 1.2 + m.phase) * .05; p.y += (y - p.y) * (m.k < 1 ? Math.min(1, dt * 4) : Math.min(1, dt * 16));
            m.lean.lerp(new T.Vector2(-Math.cos(m.a), -Math.sin(m.a)).multiplyScalar(w.lean ?? .2), Math.min(1, dt * 5)); leans(k.obj, m, dt); m.home.copy(p);
          } else {
            m.on = false;   // (task ST1)
            let best: T.Vector3 | null = null, bd = w.reach ?? 2; for (const a of people) { if (dry.has(a)) continue; const d = Math.hypot(a.x - m.home.x, a.z - m.home.z); if (d < bd) { bd = d; best = a; } } if (best) dry.add(best);   // (one is enough for anybody)
            m.under += ((best ? 1 : 0) - m.under) * Math.min(1, dt * 2.2);
            if (best) { v.set(m.home.x - best.x, 0, m.home.z - best.z); if (v.lengthSq() < .01) v.set(rx, 0, rz); v.normalize().multiplyScalar(w.beside ?? .4); want.set(best.x + v.x, 0, best.z + v.z); v.normalize(); m.lean.lerp(new T.Vector2(-v.x, -v.z).multiplyScalar(w.lean ?? .2), Math.min(1, dt * 2.5)); }
            else { want.copy(m.home); m.lean.multiplyScalar(Math.exp(-dt * 2)); }
            want.y = (k.ground ?? g) /* (task ST4) */ + w.lift + Math.sin(clock * 1.2 + m.phase) * .05;
            // (never between the eye and the walker: it hangs to the side of that line)
            { const ex = walker.x - eye.x, ez = walker.z - eye.z, L2 = ex * ex + ez * ez || 1, u = ((want.x - eye.x) * ex + (want.z - eye.z) * ez) / L2; if (u > 0 && u < .85) { const ox = want.x - eye.x - ex * u, oz = want.z - eye.z - ez * u, d = Math.hypot(ox, oz), L = Math.sqrt(L2), sx = d > .05 ? ox / d : -ez / L, sz = d > .05 ? oz / d : ex / L; if (d < 1.7) { want.x += sx * (1.7 - d); want.z += sz * (1.7 - d); } } }
            const e = Math.min(1, dt * 2.4) * m.k; p.x += (want.x - p.x) * e; p.z += (want.z - p.z) * e; p.y += (want.y - p.y) * e;
            leans(k.obj, m, dt);
          }
        }
        if (w.pool && n < MAX) { const f = (m.on ? undefined : k.ground) /* (task ST1) */ ?? g /* (task ST4) */, h = Math.max(0, p.y - f), r = w.pool.r * (.8 + h * .35), k1 = w.pool.k / (1 + h * .8) * Math.min(1, k.t * 1.4) * (1 + Math.sin(clock * 3.1 + m.phase) * .05); M.compose(v.set(p.x, f + .012, p.z), q.identity(), s.set(r, 1, r)); pools.setMatrixAt(n, M); pools.setColorAt(n++, C.set(k.color ?? w.pool.color).multiplyScalar(k1)); }
      }
      pools.count = n; pools.instanceMatrix.needsUpdate = true; if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
    },
  };
}
