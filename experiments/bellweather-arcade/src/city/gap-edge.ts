import * as T from 'three';
import { sfx } from '../sfx';
import { glowTexture } from '../kit/letter-creature';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GAP_EDGE as E } from '../worlds/first-words-way-out';

// The ground ends, and you feel it (task PB1; BP1-D4: "no picture there shows that the ground ends"). Behind the door the paving breaks off;
// a grown bridge tip leans out over the air on this side and on the other, and closes over what he lays across (task ST2; the old posts and planks are gone); gulls turn far below and the mist comes up past them;
// the air can be heard. When he stops there the lens comes up over his shoulder and looks down past him: the drop, the far side, and how far
// it is. His first step takes the view back. Four draws, nothing solid (the ground's own edge stops him, src/facade.ts).

export interface GapEdgeNeeds {
  root: T.Object3D; tier: 'low' | 'medium' | 'high'; ground: () => number; zip: () => T.Vector3;
  /** the door is open and the gap not crossed yet: only then does the lens go there */ open: () => boolean;
  /** (task ST2) something lies across for him to walk on */ across: () => boolean;
  /** somebody else has the lens (a scene, a crossing, a ride) */ busy: () => boolean;
}

export function buildGapEdge(n: GapEdgeNeeds) {
  const g = n.ground(), root = new T.Group(); root.name = 'gap-edge'; root.position.y = g; n.root.add(root);
  let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const tinted = (geo: T.BufferGeometry, top: T.Color, low = top) => { const q = geo.index ? geo.toNonIndexed() : geo, p = q.attributes.position, c = new Float32Array(p.count * 3); q.computeVertexNormals(); const nn = q.attributes.normal;
    for (let i = 0; i < p.count; i++) (nn.getY(i) > .5 ? top : low).toArray(c, i * 3); q.setAttribute('color', new T.BufferAttribute(c, 3)); q.deleteAttribute('uv'); return q; };
  const col = (h: string) => new T.Color(h), C = E.colours, paint = new T.MeshLambertMaterial({ vertexColors: true });

  // the broken lip: paving stones of uneven length over the drop, each tipped a little, their undersides in shade
  const lip: T.BufferGeometry[] = []; let x = E.x[0] - .25;
  while (x < E.x[1] + .25) { const w = .3 + r() * .28, out = .16 + r() * .42, h = .16 + r() * .1, b = new T.BoxGeometry(w - .025, h, .5 + out), top = col(C.stone[Math.floor(r() * 4)]);
    b.rotateX(-.03 - r() * .1 * out); b.rotateY((r() - .5) * .08); b.translate(x + w / 2, -h / 2 - .005, E.edge + .5 - (.5 + out) / 2); lip.push(tinted(b, top, top.clone().lerp(col(C.under), .7))); x += w; }
  // ... and under them the broken bed they lay on
  for (let i = 0; i < 9; i++) { const s = .3 + r() * .4, b = new T.DodecahedronGeometry(s, 0); b.scale(1, .8, .7); b.translate(E.x[0] + r() * (E.x[1] - E.x[0]), -.35 - r() * .9, E.edge + .1 - r() * .12); lip.push(tinted(b, col(C.stone[1]).lerp(col(C.under), .45), col(C.under))); }
  const still = new T.Mesh(mergeGeometries(lip)!, paint); still.name = 'gap-edge-stone'; still.receiveShadow = true; still.castShadow = true; root.add(still);

  // (task ST2) the two grown tips: each a bridge's beginning, two rails and a braided floor, leaning to the other over the air. Two shapes of the one growth (asleep;
  // curled over what lies across), so one number moves it all: geometry and its morph
  const tip = (side: 1 | -1) => { const Q = E.tips, z0 = side > 0 ? E.edge : E.far, gs: T.BufferGeometry[] = [], V = T.Vector3, at = (x: number, y: number, out: number) => new V(x, y, -side * out);   // (local: from the lip, out over the air)
    const both = (a: T.BufferGeometry, b: T.BufferGeometry, c: T.Color, low: T.Color) => { const p = tinted(a, c, low), q = tinted(b, c, low); p.morphAttributes.position = [q.attributes.position]; p.morphAttributes.normal = [q.attributes.normal]; gs.push(p); };
    const stem = (rest: T.Vector3[], held: T.Vector3[], w: number, c: T.Color) => { const A = new T.CatmullRomCurve3(rest), B = new T.CatmullRomCurve3(held), taper = (k: T.CatmullRomCurve3) => { const G = new T.TubeGeometry(k, 18, w, 6), p = G.attributes.position; for (let i = 0; i <= 18; i++) { const m = k.getPointAt(i / 18), f = 1 - .72 * (i / 18) ** 1.6; for (let j = 0; j <= 6; j++) { const n = i * 7 + j; p.setXYZ(n, m.x + (p.getX(n) - m.x) * f, m.y + (p.getY(n) - m.y) * f, m.z + (p.getZ(n) - m.z) * f); } } return G; };
      both(taper(A), taper(B), c, c.clone().lerp(col(C.under), .45)); return [A, B] as const; };
    const bark = col(Q.bark), pale = col(Q.barkLight), rails: (readonly [T.CatmullRomCurve3, T.CatmullRomCurve3])[] = [], O = Q.out, H = Q.high;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = i * 2.09, wx = (u: number) => Math.cos(a + u * 7) * .055 * (1 - u * .6), wy = (u: number) => Math.sin(a + u * 7) * .055 * (1 - u * .6), X = s * Q.half;
      const P = (u: number, x: number, y: number, out: number) => at(x + wx(u), y + wy(u), out), end = 1 - i * .13;
      rails.push(stem([P(0, X * 1.04, -.45, -.02), P(.25, X, .25, -.12), P(.5, X * .98, H * .72, .12), P(.75, X * .94, H, O * .5), P(1, X * .84, H * (.98 + i * .1), O * end)],
        [P(0, X * 1.04, -.45, -.02), P(.25, X, .25, -.08), P(.5, X * .98, H * .62, .22), P(.75, X * .9, H * .6, O * .72), P(1, X * .7, .3 - i * .06, O * (1.05 + i * .1))], .062, i === 1 ? pale : bark)); }
    for (let i = 0; i < 6; i++) { const x0 = (i - 2.5) * .3, w = (u: number) => Math.sin(u * 5 + i * 2.1) * .11, l = O * (.62 + .3 * r()), P = (u: number, y: number, out: number) => at(x0 * (1 - u * .15) + w(u), y, out);
      stem([P(0, -.42, -.03), P(.3, -.12, .16), P(.65, -.07, l * .6), P(1, .12 + r() * .12, l)], [P(0, -.42, -.03), P(.3, -.16, .16), P(.65, -.13, l * .6), P(1, -.1, l * 1.1)], .06, i % 2 ? pale : bark); }
    for (let i = 0; i < Q.leaves; i++) { const R = rails[i % rails.length], u = .3 + r() * .7, big = .07 + r() * .07, turn = new T.Euler(r() * 3, r() * 6.3, r() * 3), off = new V((r() - .5) * .16, (r() - .3) * .16, (r() - .5) * .16), c = col(Q.leaf[i % Q.leaf.length]);
      const leaf = (k: T.CatmullRomCurve3) => { const L = new T.OctahedronGeometry(big, 0); L.scale(.55, 1.5, .2); L.rotateX(turn.x); L.rotateY(turn.y); L.rotateZ(turn.z); const p = k.getPointAt(u); L.translate(p.x + off.x, p.y + off.y, p.z + off.z); return L; }; both(leaf(R[0]), leaf(R[1]), c, c.clone().lerp(col(C.under), .25)); }
    const m = new T.Mesh(mergeGeometries(gs)!, paint); m.castShadow = true; m.position.set(E.mid, 0, z0); m.name = 'gap-edge-tip'; m.morphTargetInfluences = [0]; m.frustumCulled = false; root.add(m); return m; };
  const near = tip(1), far = tip(-1); let hold = 0, lain = 0;

  // gulls, far below: what flies under one's feet says how high this is
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.12, 0, 0, .16, -.62, .2, .1, 0, 0, .16, 0, 0, -.12, .62, .2, .1, 0, .01, -.3, .06, 0, .22, -.06, 0, .22], 3)); wing.computeVertexNormals();
  const gulls = new T.InstancedMesh(wing, new T.MeshBasicMaterial({ color: C.gull, side: T.DoubleSide }), E.gulls.n); gulls.frustumCulled = false; gulls.name = 'gap-edge-gulls'; root.add(gulls);
  const G = Array.from({ length: E.gulls.n }, (_, i) => ({ y: E.gulls.y[0] + (E.gulls.y[1] - E.gulls.y[0]) * i / Math.max(1, E.gulls.n - 1), r: E.gulls.r[0] + r() * (E.gulls.r[1] - E.gulls.r[0]), a: r() * 6.3, w: (.28 + r() * .16) * (i % 3 ? 1 : -1), p: r() * 6 }));
  // the mist: soft points that rise past the edge and thin out as they reach it
  const M = n.tier === 'low' ? Math.round(E.mist / 2) : E.mist, mp = new Float32Array(M * 3), mc = new Float32Array(M * 3), mist = new T.BufferGeometry(), mt = Array.from({ length: M }, () => ({ x: (r() - .5) * 5.2, z: r(), k: r(), v: .05 + r() * .05 }));
  mist.setAttribute('position', new T.BufferAttribute(mp, 3)); mist.setAttribute('color', new T.BufferAttribute(mc, 3));
  const fog = new T.Points(mist, new T.PointsMaterial({ map: glowTexture(), size: 2.6, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3 })); fog.frustumCulled = false; fog.name = 'gap-edge-mist'; root.add(fog);

  const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), white = col(C.mist);
  let clock = 0, stood = 0, k = 0, kick = 0, on = false, breath = 2, airs = 0; const was = new T.Vector3(1e6, 0, 0), eye = new T.Vector3(), look = new T.Vector3(), aim = new T.PerspectiveCamera();
  // (task SB3, G-LENS-1) a drag to look round takes the edge's picture off: it lay over the view and hid the drag, and his first step swung to where the drag had gone. It comes again once he has walked
  let freed = false, held: { id: number; x: number; y: number } | null = null;
  const press = (e: PointerEvent) => { held ??= { id: e.pointerId, x: e.clientX, y: e.clientY }; }, lift = (e: PointerEvent) => { if (held?.id === e.pointerId) held = null; };   // (task SB3, G-LENS-1)
  const pull = (e: PointerEvent) => { if (k > 0 && held?.id === e.pointerId && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) freed = true; };   // (task SB3, G-LENS-1)
  const hear: [string, (e: PointerEvent) => void][] = [['pointerdown', press], ['pointermove', pull], ['pointerup', lift], ['pointercancel', lift]]; for (const [n2, f] of hear) window.addEventListener(n2, f as EventListener, true);   // (task SB3, G-LENS-1)
  const atEdge = (z: T.Vector3) => z.x > E.x[0] - .1 && z.x < E.x[1] + .1 && z.z - E.edge < E.lens.at && z.z > E.edge - .2;
  return {
    root,
    /** (0..1) how far the lens has come over the edge */ get lens() { return k; }, get airs() { return airs; },
    /** something passes the edge (a thing thrown over, a solution): the grown tips stir */
    stir(by = 1) { kick = Math.max(kick, by); },
    tick(dt: number) {
      clock += dt; kick = Math.max(0, kick - dt * .5); const z = n.zip(), d = Math.hypot(z.x - E.mid, z.z - E.edge), sp = dt > 0 ? Math.hypot(z.x - was.x, z.z - was.z) / dt : 0; was.copy(z);
      root.visible = d < 30; if (!root.visible) return;
      lain = n.across() ? lain + dt : 0; hold = Math.max(0, Math.min(1, hold + (lain > E.tips.after ? dt / E.tips.wake : -dt / 2))); const h = hold * hold * (3 - 2 * hold), over = h + Math.sin(hold * Math.PI) * .12;   // (task ST2) they close over what lies there, a little past, and hold
      near.morphTargetInfluences![0] = over + (1 - h) * (Math.sin(clock * 1.15) * (.03 + kick * .16) + Math.sin(clock * 2.7) * .012); far.morphTargetInfluences![0] = over + (1 - h) * (Math.sin(clock * 1.02 + 1.4) * (.035 + kick * .12));
      G.forEach((b, i) => { b.a += b.w * dt; const flap = Math.sin(clock * 5 + b.p) * Math.max(0, Math.sin(clock * .5 + b.p)); e.set(0, -b.a + (b.w > 0 ? Math.PI : 0), (b.w > 0 ? 1 : -1) * .35, 'YXZ'); q.setFromEuler(e);
        gulls.setMatrixAt(i, mat.compose(v.set(E.mid + Math.cos(b.a) * b.r, b.y + Math.sin(clock * .4 + b.p) * .5, (E.edge + E.far) / 2 + Math.sin(b.a) * b.r * .7), q, s.set(1, .35 + flap * 1.6, 1))); }); gulls.instanceMatrix.needsUpdate = true;
      mt.forEach((b, i) => { b.k = (b.k + b.v * dt * (1 + kick * 2)) % 1; mp[i * 3] = E.mid + b.x + Math.sin(clock * .3 + i) * .4; mp[i * 3 + 1] = -9 + b.k * 8.4; mp[i * 3 + 2] = E.edge - .9 + (E.far - E.edge + 1.4) * b.z; const a = Math.sin(b.k * Math.PI) * .55; mc[i * 3] = white.r * a; mc[i * 3 + 1] = white.g * a; mc[i * 3 + 2] = white.b * a; });
      mist.attributes.position.needsUpdate = true; mist.attributes.color.needsUpdate = true;
      const open = n.open(); if (open && d < E.wind.near && (breath -= dt) < 0) { breath = E.wind.every[0] + Math.random() * (E.wind.every[1] - E.wind.every[0]); sfx.air(); sfx.swell(.8); airs++; }
      // he has stopped at the edge: the lens is asked for; his first step gives it back
      stood = sp < .12 ? stood + dt : sp > E.lens.walk ? 0 : stood; if (sp > E.lens.walk) freed = false; else if (k > 0 && performance.now() - ((window as { __vlLooked?: number }).__vlLooked ?? -1e9) < 100) freed = true; /* (task SB3, G-LENS-1) the turn keys and a pad's stick, as a drag */ on = open && !freed && !n.busy() && atEdge(z) && stood > E.lens.still;
      if (n.busy()) k = 0; else k = Math.max(0, Math.min(1, k + (on ? dt / E.lens.in : -dt / E.lens.out)));
    },
    /** once a frame, after the game's own camera: true while the edge's own picture lies over it. The far side stands high in it, his back low on one side, the drop between */
    frame(cam: T.PerspectiveCamera) {
      if (k <= 0 || n.busy()) return false; const L = E.lens, z = n.zip(), u = k * k * (3 - 2 * k);
      // (inside the opening: between the posts, under the lintel, whichever side of the doorway he stands on)
      const sd = z.x > E.mid ? -1 : 1; eye.set(T.MathUtils.clamp(z.x + sd * L.side, E.x[0] + .55, E.x[1] - .55), z.y + L.up, z.z + L.back); look.set(L.look[0], g + L.look[1], L.look[2]);
      aim.position.copy(eye); aim.lookAt(look); cam.position.lerp(eye, u); cam.quaternion.slerp(aim.quaternion, u); cam.updateMatrixWorld(); return true;
    },
    dispose() { for (const [n2, f] of hear) window.removeEventListener(n2, f as EventListener, true); /* (task SB3, G-LENS-1) */ root.removeFromParent(); },
  };
}
export type GapEdge = ReturnType<typeof buildGapEdge>;
